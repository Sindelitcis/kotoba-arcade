/**
 * O lado do navegador do professor: guarda a conversa no save, monta o pedido com o contexto e
 * chama `/api/professor`. A chave da DeepSeek nunca passa por aqui: ela só existe no servidor.
 *
 * Dois pedidos: a conversa da tela (curso inteiro + retrato) e o local, de um momento do curso
 * (`local.ts`). Os dois pedem a resposta aos pedaços (`stream`) e guardam o uso de cada resposta no
 * contador de custo do dia (`games.professor.custo`).
 */
import { NUVEM } from '../games/conversa/cliente';
import { UNIDADES } from '../content/curso';
import { dayKey } from '../core/progress';
import type { SaveData } from '../core/save';
import type { CursoSave } from '../curso/motor';
import { estruturaDoCurso, retratoParaOChat } from './contexto';
import { calcularRitmo, type Ritmo } from './ritmo';
import { ensureDiarioSave } from './diario';
import type { PedidoLocal } from './local';

export interface MensagemProf {
  role: 'user' | 'assistant';
  content: string;
  em: number;
  /** Pedido feito pela tela (ao abrir), não digitado: vai para a IA mas não aparece. */
  oculta?: true;
}

/** O que as respostas de um dia gastaram (tokens da DeepSeek e tempo de espera). */
export interface CustoDoDia {
  respostas: number;
  entrada: number;
  cache: number;
  saida: number;
  raciocinio: number;
  ms: number;
}

export interface ProfessorSave {
  mensagens: MensagemProf[];
  /** Falhas do curso que o professor apontou e o aluno confirmou, para levar ao diretor. */
  diretor: { texto: string; em: number }[];
  /** Custo por dia (AAAA-MM-DD). Desde 29/11/2026; save de antes ganha o contador vazio. */
  custo: Record<string, CustoDoDia>;
}

/** Mensagens guardadas e mandadas. A conversa velha sai; o retrato do aluno é que carrega a história. */
export const GUARDADAS = 80;
export const MANDADAS = 24;
export const DIAS_DE_CUSTO = 60;

/**
 * Preço da DeepSeek por 1M de tokens no horário de pico (docs/professor.md, conferido em 29/11/2026).
 * Fora do pico é metade: a conta da tela é o teto.
 */
export const PRECO_POR_MILHAO = { cache: 0.006, entrada: 0.3, saida: 1.2 } as const;

/** Sempre o mesmo objeto enquanto o save não muda: a tela guarda a referência durante o pedido. */
const prontos = new WeakSet<object>();
const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? Math.max(0, x) : 0);

function lerCusto(raw: unknown): Record<string, CustoDoDia> {
  const out: Record<string, CustoDoDia> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !v || typeof v !== 'object') continue;
    const x = v as Partial<CustoDoDia>;
    out[k] = { respostas: num(x.respostas), entrada: num(x.entrada), cache: num(x.cache), saida: num(x.saida), raciocinio: num(x.raciocinio), ms: num(x.ms) };
  }
  return out;
}

export function ensureProfessorSave(games: Record<string, unknown>): ProfessorSave {
  const raw = games.professor as Partial<ProfessorSave> | undefined;
  if (raw && prontos.has(raw)) return raw as ProfessorSave;
  const mensagens = Array.isArray(raw?.mensagens)
    ? raw.mensagens.filter((m): m is MensagemProf => !!m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && typeof m.em === 'number')
    : [];
  const diretor = Array.isArray(raw?.diretor) ? raw.diretor.filter((d) => !!d && typeof d.texto === 'string' && typeof d.em === 'number') : [];
  const s: ProfessorSave = { mensagens: mensagens.slice(-GUARDADAS), diretor: diretor.slice(-50), custo: lerCusto(raw?.custo) };
  games.professor = s;
  prontos.add(s);
  return s;
}

/* ───────── Recado para o diretor ───────── */

export const MARCA_DIRETOR = '[[diretor]]';
const ID_DE_UNIDADE = /\b(a[12]-\d{2})\b/;

export interface Recado {
  texto: string;
  /** O recado, se tem uma unidade que existe. Sem unidade válida, não vira recado. */
  diretor: string | null;
  unidade?: string;
}

/** Separa o recado para o diretor do resto da resposta. Só vale recado que cita unidade existente. */
export function separarDiretor(texto: string): Recado {
  const i = texto.indexOf(MARCA_DIRETOR);
  if (i < 0) return { texto, diretor: null };
  const diretor = texto.slice(i + MARCA_DIRETOR.length).trim();
  const corpo = texto.slice(0, i).trim();
  const id = ID_DE_UNIDADE.exec(diretor)?.[1];
  if (!diretor || !id || !UNIDADES.some((u) => u.id === id)) return { texto: corpo, diretor: null };
  return { texto: corpo, diretor, unidade: id };
}

/** O aluno confirmou: o recado vai para a lista do diretor (uma vez só). */
export function guardarRecado(s: ProfessorSave, diretor: string, agora: number): boolean {
  if (s.diretor.some((d) => d.texto === diretor)) return false;
  s.diretor.push({ texto: diretor, em: agora });
  s.diretor = s.diretor.slice(-50);
  return true;
}

export const recadoGuardado = (s: ProfessorSave, diretor: string) => s.diretor.some((d) => d.texto === diretor);

/* ───────── Conversa ───────── */

export function anotarResposta(s: ProfessorSave, texto: string, agora: number): void {
  s.mensagens.push({ role: 'assistant', content: texto, em: agora });
  s.mensagens = s.mensagens.slice(-GUARDADAS);
}

/** Abrir a conversa num dia sem resposta do professor: ele começa falando. */
export function precisaCumprimentar(s: ProfessorSave, agora: number): boolean {
  const ultima = [...s.mensagens].reverse().find((m) => m.role === 'assistant');
  return !ultima || new Date(ultima.em).toDateString() !== new Date(agora).toDateString();
}

export const PEDIDO_AO_ABRIR =
  '(O aluno acabou de abrir a conversa. Cumprimente, comente em uma ou duas frases como ele está indo com base no retrato, e diga o que ele deve fazer hoje. Se ele está sumido, cobre.)';

/** A partir de quantos dias sem estudar a abertura vira a sessão de volta de 10 minutos. */
export const DIAS_PARA_VOLTA = 3;

/**
 * As mensagens que vão para a IA: as últimas, começando por uma do aluno. O pedido escondido do
 * cumprimento só vale no dia dele: depois, sai (a resposta fica). Duas seguidas do mesmo lado viram
 * uma só.
 */
export function paraMandar(s: ProfessorSave, agora = Date.now()): { role: 'user' | 'assistant'; content: string }[] {
  const hoje = dayKey(agora);
  const ult = s.mensagens.slice(-MANDADAS).filter((m) => !m.oculta || dayKey(m.em) === hoje);
  while (ult.length && ult[0]?.role !== 'user') ult.shift();
  const out: { role: 'user' | 'assistant'; content: string }[] = [];
  for (const m of ult) {
    const ant = out[out.length - 1];
    if (ant && ant.role === m.role) ant.content = `${ant.content}\n\n${m.content}`.slice(0, 4_000);
    else out.push({ role: m.role, content: m.content.slice(0, 4_000) });
  }
  return out;
}

export type FalhaProf = 'sessao' | 'saldo' | 'limite' | 'teto' | 'origem' | 'configuracao' | 'rede' | 'ia';

export class ErroProfessor extends Error {
  constructor(readonly motivo: FalhaProf) {
    super(`professor: ${motivo}`);
  }
}

type Fetch = typeof fetch;

/** O atalho e a regra do modo profundo moram no servidor, que decide; a tela só usa para o aviso de espera. */
export { ATALHO_FALHA, pedeRevisaoDoCurso } from '../../nuvem/professor';

/* ───────── Custo ───────── */

export interface Uso {
  entrada: number;
  cache: number;
  saida: number;
  raciocinio: number;
}

/** Soma uma resposta no contador do dia. Antes o `uso` que a rota devolve era jogado fora. */
export function registrarUso(s: ProfessorSave, uso: Partial<Uso> | undefined, ms: number | undefined, agora: number): void {
  const k = dayKey(agora);
  const c = (s.custo[k] ??= { respostas: 0, entrada: 0, cache: 0, saida: 0, raciocinio: 0, ms: 0 });
  c.respostas++;
  c.entrada += num(uso?.entrada);
  c.cache += num(uso?.cache);
  c.saida += num(uso?.saida);
  c.raciocinio += num(uso?.raciocinio);
  c.ms += num(ms);
  const dias = Object.keys(s.custo).sort();
  for (const d of dias.slice(0, Math.max(0, dias.length - DIAS_DE_CUSTO))) delete s.custo[d];
}

/** Quanto o dia custou, em dólares, no preço de pico. */
export function dolaresDo(c: CustoDoDia): number {
  const semCache = Math.max(0, c.entrada - c.cache);
  return (c.cache * PRECO_POR_MILHAO.cache + semCache * PRECO_POR_MILHAO.entrada + c.saida * PRECO_POR_MILHAO.saida) / 1_000_000;
}

/* ───────── Pedido ───────── */

export interface OpcoesDoPedido {
  /** O texto até agora, a cada pedaço que chega. */
  aoReceber?: (texto: string) => void;
  f?: Fetch;
  base?: string;
}

/** Manda o corpo e lê a resposta, aos pedaços (NDJSON) ou inteira (JSON). Guarda o custo. */
async function pedir(corpo: Record<string, unknown>, s: ProfessorSave, agora: number, op: OpcoesDoPedido): Promise<string> {
  const f = op.f ?? fetch;
  let r: Response;
  try {
    r = await f(`${op.base ?? NUVEM}/professor`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...corpo, stream: true }) });
  } catch {
    throw new ErroProfessor('rede');
  }
  if (r.status === 401) throw new ErroProfessor('sessao');
  if (r.ok && (r.headers.get('Content-Type') ?? '').includes('ndjson') && r.body) return lerPedacos(r.body, s, agora, op.aoReceber);
  const d = (await r.json().catch(() => ({}))) as { texto?: string; erro?: string; uso?: Partial<Uso>; ms?: number };
  if (r.ok && typeof d.texto === 'string') {
    registrarUso(s, d.uso, d.ms, agora);
    op.aoReceber?.(d.texto);
    return d.texto;
  }
  const e = d.erro;
  throw new ErroProfessor(e === 'saldo' || e === 'limite' || e === 'teto' || e === 'origem' || e === 'configuracao' ? e : 'ia');
}

interface Fim {
  uso?: Partial<Uso>;
  ms?: number;
}

async function lerPedacos(corpo: ReadableStream<Uint8Array>, s: ProfessorSave, agora: number, aoReceber?: (t: string) => void): Promise<string> {
  const leitor = corpo.getReader();
  const dec = new TextDecoder();
  let resto = '';
  let texto = '';
  const estado: { fim: Fim | null } = { fim: null };
  const linha = (l: string) => {
    if (!l.trim()) return;
    let j: { t?: unknown; troca?: unknown; fim?: unknown; erro?: unknown; uso?: Partial<Uso>; ms?: number };
    try {
      j = JSON.parse(l) as typeof j;
    } catch {
      return;
    }
    if (typeof j.erro === 'string') throw new ErroProfessor('ia');
    if (typeof j.t === 'string') {
      texto += j.t;
      aoReceber?.(texto);
    }
    // A conferência da nuvem (nuvem/conferir.ts) trocou a resposta: vale a nova, inteira.
    if (typeof j.troca === 'string' && j.troca.trim()) {
      texto = j.troca;
      aoReceber?.(texto);
    }
    if (j.fim === true) estado.fim = { ...(j.uso ? { uso: j.uso } : {}), ...(typeof j.ms === 'number' ? { ms: j.ms } : {}) };
  };
  try {
    for (;;) {
      const { done, value } = await leitor.read();
      if (done) break;
      resto += dec.decode(value, { stream: true });
      const ls = resto.split('\n');
      resto = ls.pop() ?? '';
      for (const l of ls) linha(l);
    }
    linha(resto);
  } catch (e) {
    if (e instanceof ErroProfessor) throw e;
    throw new ErroProfessor('rede');
  }
  if (!estado.fim || !texto.trim()) throw new ErroProfessor('ia');
  registrarUso(s, estado.fim.uso, estado.fim.ms, agora);
  return texto.trim();
}

/** A conversa da tela: curso inteiro, retrato e as regras do curso (as ensinadas e as que a pergunta cita). */
export async function perguntarAoProfessor(save: SaveData, curso: CursoSave, s: ProfessorSave, agora: number, op: OpcoesDoPedido = {}): Promise<string> {
  const ritmo: Ritmo = calcularRitmo(curso, ensureDiarioSave(save.games, agora), save.profile.daysPlayed, agora);
  const mensagens = paraMandar(s, agora);
  // As duas últimas falas do aluno dizem quais pontos a pergunta cita (a regra deles vai junto).
  const perguntas = mensagens.filter((m) => m.role === 'user').slice(-2).map((m) => m.content);
  const corpo = { estrutura: estruturaDoCurso(), retrato: retratoParaOChat(save, curso, agora, perguntas, ritmo), mensagens };
  return pedir(corpo, s, agora, op);
}

/** Um momento do curso: só o contexto local, sempre com esforço baixo. */
export async function perguntarNoMomento(p: PedidoLocal, mensagens: readonly { role: 'user' | 'assistant'; content: string }[], s: ProfessorSave, agora: number, op: OpcoesDoPedido = {}): Promise<string> {
  const corpo = { local: p.local, modo: p.modo, mensagens: mensagens.slice(-MANDADAS).map((m) => ({ role: m.role, content: m.content.slice(0, 4_000) })) };
  return pedir(corpo, s, agora, op);
}

export const AVISO_DA_FALHA: Readonly<Record<FalhaProf, string>> = {
  sessao: 'A sessão venceu. Digite a senha de novo.',
  saldo: 'A conta da DeepSeek ficou sem saldo. Põe crédito em platform.deepseek.com e tenta de novo.',
  limite: 'A DeepSeek pediu um tempo (muitos pedidos). Tenta de novo em um minuto.',
  teto: 'A professora já respondeu o máximo de hoje. Amanhã ela volta.',
  origem: 'A professora só responde pelo próprio site.',
  configuracao: 'A chave da DeepSeek não está configurada na Cloudflare.',
  rede: 'Sem internet ou a nuvem não respondeu. Tenta de novo.',
  ia: 'A DeepSeek não respondeu direito. Tenta de novo.',
};
