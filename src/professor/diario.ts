/**
 * O diário de estudo: o que o professor precisa saber e o save das cartas não guarda.
 *
 * - por dia: respostas, acertos, minutos estudados e quantos passos do curso estavam feitos ao fim
 *   do dia (é daí que sai o ritmo e a previsão de término);
 * - por item (palavra, kanji, ponto de gramática): acertos, erros e as datas do último de cada;
 * - os erros recentes: um anel com os últimos `ERROS_GUARDADOS` erros do curso, com a pergunta, a
 *   resposta dada e a certa. É daí que a professora sabe por que o aluno errou.
 *
 * O FSRS diz quando rever; o diário diz o que aconteceu e quando. Funções puras sobre o save.
 */
import { itemDe, type DetalheResposta, type ExercicioDoCurso } from '../core/ensino';
import { dayKey } from '../core/progress';
import type { NotaDaSecao, Resultado, Secao } from '../curso/prova';

export interface DiaDeEstudo {
  respostas: number;
  certas: number;
  /** Minutos com atividade (respostas com menos de `PAUSA_MAX_MS` entre elas). */
  minutos: number;
  /** Passos do curso feitos ao fim do dia (`passosFeitos`), contando tudo de antes. */
  passos?: number;
}

export interface ItemDoDiario {
  /** Acertos. */
  c: number;
  /** Erros. */
  e: number;
  /** Última resposta (ms). */
  u: number;
  /** Último erro (ms). */
  ue?: number;
}

/** Um erro do curso, com o que foi perguntado. */
export interface ErroRecente {
  /** O item (`w:名前`, `k:山`, `g:desu`). */
  item: string;
  exercicio: ExercicioDoCurso;
  enunciado: string;
  dada: string;
  certa: string;
  unidade?: string;
  em: number;
}

export interface DiarioSave {
  dias: Record<string, DiaDeEstudo>;
  itens: Record<string, ItemDoDiario>;
  /** Os últimos erros, o mais velho primeiro (desde 29/11/2026; save de antes ganha a lista vazia). */
  erros: ErroRecente[];
  /** A última resposta (ms), para contar os minutos. */
  ultima?: number;
  /** Desde quando o diário existe (ms): antes disso não há respostas por dia. */
  desde: number;
  /** Passos do curso que já estavam feitos quando o diário começou. */
  base?: number;
  /** A última prova entregue: a nota e as seções, que o save do curso não guarda (só a melhor nota). */
  ultimaProva?: TentativaDeProva;
}

/** Uma prova entregue, do jeito que a professora precisa: nota, corte, seções e por que não passou. */
export interface TentativaDeProva {
  unidade: string;
  acertos: number;
  total: number;
  nota: number;
  corte: number;
  aprovada: boolean;
  secoes: Partial<Record<Secao, NotaDaSecao>>;
  motivos: string[];
  em: number;
}

/** Mais que isso entre duas respostas é pausa, não estudo. */
export const PAUSA_MAX_MS = 5 * 60_000;
/** Uma resposta sozinha (a primeira depois de uma pausa) conta este tanto. */
const RESPOSTA_SOLTA_MS = 20_000;
/** Dias guardados: um ano e meio dá para o curso inteiro com folga. */
export const DIAS_GUARDADOS = 550;
/** Tamanho do anel de erros recentes. */
export const ERROS_GUARDADOS = 20;
/** Corte de cada texto do erro: o enunciado de uma questão de leitura pode ser longo. */
export const MAX_TEXTO_DO_ERRO = 200;
const EXERCICIOS: readonly ExercicioDoCurso[] = ['pratica', 'completar', 'formas', 'montar', 'ditado', 'prova'];

const DIA = /^\d{4}-\d{2}-\d{2}$/;
const num = (x: unknown, min = 0): number => (typeof x === 'number' && Number.isFinite(x) ? Math.max(min, x) : min);

const prontos = new WeakSet<object>();
const texto = (x: unknown): string => (typeof x === 'string' ? x.slice(0, MAX_TEXTO_DO_ERRO) : '');

/** Lê os erros guardados, jogando fora o que não dá para ler. */
function lerErros(raw: unknown): ErroRecente[] {
  if (!Array.isArray(raw)) return [];
  const out: ErroRecente[] = [];
  for (const v of raw) {
    if (!v || typeof v !== 'object') continue;
    const x = v as Partial<ErroRecente>;
    if (typeof x.item !== 'string' || !x.item || !EXERCICIOS.includes(x.exercicio as ExercicioDoCurso) || typeof x.em !== 'number') continue;
    out.push({ item: texto(x.item), exercicio: x.exercicio as ExercicioDoCurso, enunciado: texto(x.enunciado), dada: texto(x.dada), certa: texto(x.certa), ...(typeof x.unidade === 'string' && x.unidade ? { unidade: texto(x.unidade) } : {}), em: num(x.em) });
  }
  return out.slice(-ERROS_GUARDADOS);
}

export function ensureDiarioSave(games: Record<string, unknown>, agora = Date.now()): DiarioSave {
  const raw = games.diario as Partial<DiarioSave> | undefined;
  if (raw && prontos.has(raw)) return raw as DiarioSave;
  if (raw && typeof raw === 'object' && raw.dias && raw.itens && typeof raw.desde === 'number') {
    // Diário de antes dos erros recentes (ou com a lista estragada): ganha a lista, o resto fica.
    raw.erros = lerErros(raw.erros);
    const t = lerTentativa(raw.ultimaProva);
    if (t) raw.ultimaProva = t;
    else delete raw.ultimaProva;
    prontos.add(raw);
    return raw as DiarioSave;
  }
  const d: DiarioSave = { dias: {}, itens: {}, erros: [], desde: agora };
  if (raw && typeof raw === 'object') {
    if (raw.dias && typeof raw.dias === 'object')
      for (const [k, v] of Object.entries(raw.dias)) {
        if (!DIA.test(k) || !v || typeof v !== 'object') continue;
        const x = v as Partial<DiaDeEstudo>;
        d.dias[k] = { respostas: num(x.respostas), certas: num(x.certas), minutos: num(x.minutos), ...(typeof x.passos === 'number' ? { passos: num(x.passos) } : {}) };
      }
    if (raw.itens && typeof raw.itens === 'object')
      for (const [k, v] of Object.entries(raw.itens)) {
        if (!v || typeof v !== 'object') continue;
        const x = v as Partial<ItemDoDiario>;
        d.itens[k] = { c: num(x.c), e: num(x.e), u: num(x.u), ...(typeof x.ue === 'number' ? { ue: num(x.ue) } : {}) };
      }
    d.erros = lerErros(raw.erros);
    if (typeof raw.desde === 'number') d.desde = raw.desde;
    if (typeof raw.base === 'number') d.base = num(raw.base);
    const t = lerTentativa(raw.ultimaProva);
    if (t) d.ultimaProva = t;
  }
  games.diario = d;
  prontos.add(d);
  return d;
}

function lerTentativa(raw: unknown): TentativaDeProva | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const x = raw as Partial<TentativaDeProva>;
  if (typeof x.unidade !== 'string' || typeof x.nota !== 'number' || typeof x.em !== 'number') return undefined;
  const secoes: Partial<Record<Secao, NotaDaSecao>> = {};
  for (const [k, v] of Object.entries(x.secoes ?? {})) {
    if (!v || typeof v !== 'object') continue;
    const n = v as Partial<NotaDaSecao>;
    secoes[k as Secao] = { acertos: num(n.acertos), total: num(n.total), minimo: num(n.minimo) };
  }
  return {
    unidade: texto(x.unidade),
    acertos: num(x.acertos),
    total: num(x.total),
    nota: num(x.nota),
    corte: num(x.corte),
    aprovada: x.aprovada === true,
    secoes,
    motivos: Array.isArray(x.motivos) ? x.motivos.filter((m): m is string => typeof m === 'string').slice(0, 8).map(texto) : [],
    em: num(x.em),
  };
}

/** Guarda a prova que acabou de ser entregue (só a última). */
export function anotarProva(d: DiarioSave, unidade: string, r: Resultado, agora: number): void {
  d.ultimaProva = { unidade, acertos: r.acertos, total: r.total, nota: r.nota, corte: r.corte, aprovada: r.aprovada, secoes: r.secoes, motivos: r.motivos.slice(0, 8), em: agora };
}

/** Guarda um erro do curso no anel: o mais velho sai quando passa de `ERROS_GUARDADOS`. */
export function anotarErro(d: DiarioSave, chave: string, x: DetalheResposta, agora: number): void {
  d.erros.push({
    item: itemDe(chave),
    exercicio: x.exercicio,
    enunciado: texto(x.enunciado),
    dada: texto(x.dada),
    certa: texto(x.certa),
    ...(x.unidade ? { unidade: x.unidade } : {}),
    em: agora,
  });
  if (d.erros.length > ERROS_GUARDADOS) d.erros.splice(0, d.erros.length - ERROS_GUARDADOS);
}

function dia(d: DiarioSave, agora: number): DiaDeEstudo {
  const k = dayKey(agora);
  return (d.dias[k] ??= { respostas: 0, certas: 0, minutos: 0 });
}

/** Uma resposta de qualquer parte do site (curso, prova, jogos), pela chave da carta. */
export function anotarResposta(d: DiarioSave, chave: string, certa: boolean, agora: number): void {
  const hoje = dia(d, agora);
  hoje.respostas++;
  if (certa) hoje.certas++;
  const desde = d.ultima !== undefined ? agora - d.ultima : Infinity;
  const gasto = desde >= 0 && desde < PAUSA_MAX_MS && dayKey(d.ultima ?? 0) === dayKey(agora) ? desde : RESPOSTA_SOLTA_MS;
  hoje.minutos += gasto / 60_000;
  d.ultima = agora;
  const item = itemDe(chave);
  const it = (d.itens[item] ??= { c: 0, e: 0, u: agora });
  if (certa) it.c++;
  else {
    it.e++;
    it.ue = agora;
  }
  it.u = agora;
}

/** Guarda quantos passos do curso estão feitos hoje. Só cresce dentro do dia. */
export function anotarPassos(d: DiarioSave, passos: number, agora: number): void {
  d.base ??= passos;
  const k = dayKey(agora);
  const hoje = d.dias[k];
  if (!hoje) {
    // Dia sem resposta nenhuma: só vale guardar se o curso andou (nivelamento, rever não conta).
    const antes = passosAte(d, k);
    if (passos === antes) return;
    d.dias[k] = { respostas: 0, certas: 0, minutos: 0, passos };
  } else hoje.passos = Math.max(hoje.passos ?? 0, passos);
  podar(d);
}

/** Passos feitos ao fim do último dia anterior a `k` que tem a conta. */
export function passosAte(d: DiarioSave, k: string): number {
  let melhor = '';
  let v = d.base ?? 0;
  for (const [dk, x] of Object.entries(d.dias)) if (dk < k && dk > melhor && x.passos !== undefined) [melhor, v] = [dk, x.passos];
  return v;
}

function podar(d: DiarioSave): void {
  const ks = Object.keys(d.dias).sort();
  for (const k of ks.slice(0, Math.max(0, ks.length - DIAS_GUARDADOS))) delete d.dias[k];
}
