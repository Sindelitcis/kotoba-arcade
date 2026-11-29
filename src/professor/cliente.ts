/**
 * O lado do navegador do professor: guarda a conversa no save, monta o pedido com o contexto e
 * chama `/api/professor`. A chave da DeepSeek nunca passa por aqui: ela só existe no servidor.
 */
import { NUVEM } from '../games/conversa/cliente';
import type { SaveData } from '../core/save';
import type { CursoSave } from '../curso/motor';
import { estruturaDoCurso, retratoDoAluno } from './contexto';
import { calcularRitmo, type Ritmo } from './ritmo';
import { ensureDiarioSave } from './diario';

export interface MensagemProf {
  role: 'user' | 'assistant';
  content: string;
  em: number;
  /** Pedido feito pela tela (ao abrir), não digitado: vai para a IA mas não aparece. */
  oculta?: true;
}

export interface ProfessorSave {
  mensagens: MensagemProf[];
  /** Falhas do curso que o professor apontou, para levar ao diretor. */
  diretor: { texto: string; em: number }[];
}

/** Mensagens guardadas e mandadas. A conversa velha sai; o retrato do aluno é que carrega a história. */
export const GUARDADAS = 80;
export const MANDADAS = 24;

/** Sempre o mesmo objeto enquanto o save não muda: a tela guarda a referência durante o pedido. */
const prontos = new WeakSet<object>();

export function ensureProfessorSave(games: Record<string, unknown>): ProfessorSave {
  const raw = games.professor as Partial<ProfessorSave> | undefined;
  if (raw && prontos.has(raw)) return raw as ProfessorSave;
  const mensagens = Array.isArray(raw?.mensagens)
    ? raw.mensagens.filter((m): m is MensagemProf => !!m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && typeof m.em === 'number')
    : [];
  const diretor = Array.isArray(raw?.diretor) ? raw.diretor.filter((d) => !!d && typeof d.texto === 'string' && typeof d.em === 'number') : [];
  const s: ProfessorSave = { mensagens: mensagens.slice(-GUARDADAS), diretor: diretor.slice(-50) };
  games.professor = s;
  prontos.add(s);
  return s;
}

export const MARCA_DIRETOR = '[[diretor]]';

/** Separa o recado para o diretor do resto da resposta. */
export function separarDiretor(texto: string): { texto: string; diretor: string | null } {
  const i = texto.indexOf(MARCA_DIRETOR);
  if (i < 0) return { texto, diretor: null };
  const diretor = texto.slice(i + MARCA_DIRETOR.length).trim();
  return { texto: texto.slice(0, i).trim(), diretor: diretor || null };
}

export function anotarResposta(s: ProfessorSave, texto: string, agora: number): void {
  s.mensagens.push({ role: 'assistant', content: texto, em: agora });
  const { diretor } = separarDiretor(texto);
  if (diretor && !s.diretor.some((d) => d.texto === diretor)) s.diretor.push({ texto: diretor, em: agora });
  s.mensagens = s.mensagens.slice(-GUARDADAS);
}

/** Abrir a conversa num dia sem resposta do professor: ele começa falando. */
export function precisaCumprimentar(s: ProfessorSave, agora: number): boolean {
  const ultima = [...s.mensagens].reverse().find((m) => m.role === 'assistant');
  return !ultima || new Date(ultima.em).toDateString() !== new Date(agora).toDateString();
}

export const PEDIDO_AO_ABRIR =
  '(O aluno acabou de abrir a conversa. Cumprimente, comente em uma ou duas frases como ele está indo com base no retrato, e diga o que ele deve fazer hoje. Se ele está sumido, cobre.)';

/** As mensagens que vão para a IA: as últimas, começando por uma do aluno. */
export function paraMandar(s: ProfessorSave): { role: 'user' | 'assistant'; content: string }[] {
  const ult = s.mensagens.slice(-MANDADAS);
  while (ult.length && ult[0]?.role !== 'user') ult.shift();
  return ult.map((m) => ({ role: m.role, content: m.content.slice(0, 4_000) }));
}

export type FalhaProf = 'sessao' | 'saldo' | 'limite' | 'configuracao' | 'rede' | 'ia';

export class ErroProfessor extends Error {
  constructor(readonly motivo: FalhaProf) {
    super(`professor: ${motivo}`);
  }
}

type Fetch = typeof fetch;

/** Pergunta sobre falhas do curso: a IA lê a estrutura com mais cuidado (e demora mais). */
export const pedeRevisaoDoCurso = (texto: string): boolean => /falha|errad[oa]|faltando|fora de ordem|diretor/i.test(texto);

export async function perguntarAoProfessor(save: SaveData, curso: CursoSave, s: ProfessorSave, agora: number, f: Fetch = fetch, base = NUVEM): Promise<string> {
  const ritmo: Ritmo = calcularRitmo(curso, ensureDiarioSave(save.games, agora), save.profile.daysPlayed, agora);
  const corpo = { estrutura: estruturaDoCurso(), retrato: retratoDoAluno(save, curso, agora, ritmo), mensagens: paraMandar(s), profundo: pedeRevisaoDoCurso(s.mensagens[s.mensagens.length - 1]?.content ?? '') };
  let r: Response;
  try {
    r = await f(`${base}/professor`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  } catch {
    throw new ErroProfessor('rede');
  }
  const d = (await r.json().catch(() => ({}))) as { texto?: string; erro?: string };
  if (r.ok && typeof d.texto === 'string') return d.texto;
  if (r.status === 401) throw new ErroProfessor('sessao');
  const e = d.erro;
  throw new ErroProfessor(e === 'saldo' || e === 'limite' || e === 'configuracao' ? e : 'ia');
}

export const AVISO_DA_FALHA: Readonly<Record<FalhaProf, string>> = {
  sessao: 'A sessão venceu. Digite a senha de novo.',
  saldo: 'A conta da DeepSeek ficou sem saldo. Põe crédito em platform.deepseek.com e tenta de novo.',
  limite: 'A DeepSeek pediu um tempo (muitos pedidos). Tenta de novo em um minuto.',
  configuracao: 'A chave da DeepSeek não está configurada na Cloudflare.',
  rede: 'Sem internet ou a nuvem não respondeu. Tenta de novo.',
  ia: 'A DeepSeek não respondeu direito. Tenta de novo.',
};
