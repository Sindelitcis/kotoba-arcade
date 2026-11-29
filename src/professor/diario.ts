/**
 * O diário de estudo: o que o professor precisa saber e o save das cartas não guarda.
 *
 * - por dia: respostas, acertos, minutos estudados e quantos passos do curso estavam feitos ao fim
 *   do dia (é daí que sai o ritmo e a previsão de término);
 * - por item (palavra, kanji, ponto de gramática): acertos, erros e as datas do último de cada.
 *
 * O FSRS diz quando rever; o diário diz o que aconteceu e quando. Funções puras sobre o save.
 */
import { itemDe } from '../core/ensino';
import { dayKey } from '../core/progress';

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

export interface DiarioSave {
  dias: Record<string, DiaDeEstudo>;
  itens: Record<string, ItemDoDiario>;
  /** A última resposta (ms), para contar os minutos. */
  ultima?: number;
  /** Desde quando o diário existe (ms): antes disso não há respostas por dia. */
  desde: number;
  /** Passos do curso que já estavam feitos quando o diário começou. */
  base?: number;
}

/** Mais que isso entre duas respostas é pausa, não estudo. */
export const PAUSA_MAX_MS = 5 * 60_000;
/** Uma resposta sozinha (a primeira depois de uma pausa) conta este tanto. */
const RESPOSTA_SOLTA_MS = 20_000;
/** Dias guardados: um ano e meio dá para o curso inteiro com folga. */
export const DIAS_GUARDADOS = 550;

const DIA = /^\d{4}-\d{2}-\d{2}$/;
const num = (x: unknown, min = 0): number => (typeof x === 'number' && Number.isFinite(x) ? Math.max(min, x) : min);

export function ensureDiarioSave(games: Record<string, unknown>, agora = Date.now()): DiarioSave {
  const raw = games.diario as Partial<DiarioSave> | undefined;
  if (raw && typeof raw === 'object' && raw.dias && raw.itens && typeof raw.desde === 'number') return raw as DiarioSave;
  const d: DiarioSave = { dias: {}, itens: {}, desde: agora };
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
    if (typeof raw.desde === 'number') d.desde = raw.desde;
    if (typeof raw.base === 'number') d.base = num(raw.base);
  }
  games.diario = d;
  return d;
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
