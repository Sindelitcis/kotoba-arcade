/**
 * As tentativas de prova reprovadas, à parte do progresso (`games.cursoTentativas` no save):
 *
 * - **o que errou** (`errados`, chaves de `chaveDoErro`): antes da tentativa seguinte, a pessoa
 *   pratica cada coisa até acertar uma vez (`praticar`), e a prova nova volta a pelo menos metade
 *   delas em outro formato. Antes dava para refazer na hora, quantas vezes quisesse, até a sorte
 *   ajudar;
 * - **quantas vezes reprovou hoje** (`dia`, `reprovas`): na terceira, a prova seguinte fica para o
 *   dia seguinte. Não é castigo: cansado, a gente erra mais, e a prova do dia seguinte mede melhor.
 *
 * Save sem isto (todos os de antes) começa vazio: nada se perde e nenhuma aprovação muda.
 */
export const REPROVAS_POR_DIA = 3;

export interface Tentativa {
  errados: string[];
  /** Falta a prática do que errou antes de tentar de novo. */
  praticar: boolean;
  /** O dia (local, AAAA-MM-DD) das reprovações contadas em `reprovas`. */
  dia: string;
  reprovas: number;
}

export type TentativasSave = Record<string, Tentativa>;

/** O dia local de `ms`, como AAAA-MM-DD. */
export function diaDe(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function ensureTentativas(games: Record<string, unknown>): TentativasSave {
  const raw = games.cursoTentativas;
  const out: TentativasSave = {};
  if (raw && typeof raw === 'object')
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (!v || typeof v !== 'object') continue;
      const t = v as Partial<Tentativa>;
      const errados = Array.isArray(t.errados) ? t.errados.filter((x): x is string => typeof x === 'string').slice(0, 60) : [];
      const reprovas = typeof t.reprovas === 'number' && Number.isFinite(t.reprovas) ? Math.max(0, Math.floor(t.reprovas)) : 0;
      const dia = typeof t.dia === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.dia) ? t.dia : '';
      out[k] = { errados, praticar: t.praticar === true && errados.length > 0, dia, reprovas };
    }
  games.cursoTentativas = out;
  return out;
}

/** Reprovou: guarda o que errou, pede a prática e conta a reprovação do dia. */
export function registrarReprova(save: TentativasSave, unidade: string, errados: readonly string[], now: number): void {
  const hoje = diaDe(now);
  const antes = save[unidade];
  save[unidade] = { errados: [...new Set(errados)], praticar: errados.length > 0, dia: hoje, reprovas: antes?.dia === hoje ? antes.reprovas + 1 : 1 };
}

/** Passou: a unidade não deve mais nada. */
export function registrarAprovacao(save: TentativasSave, unidade: string): void {
  delete save[unidade];
}

/** A prática do que errou foi feita: a próxima tentativa abre (se ainda há tentativa hoje). */
export function praticou(save: TentativasSave, unidade: string): void {
  const t = save[unidade];
  if (t) t.praticar = false;
}

/** Já reprovou três vezes hoje nesta prova: a próxima tentativa fica para amanhã. */
export function esperaAmanha(save: TentativasSave, unidade: string, now: number): boolean {
  const t = save[unidade];
  return !!t && t.dia === diaDe(now) && t.reprovas >= REPROVAS_POR_DIA;
}

export function devePratica(save: TentativasSave, unidade: string): boolean {
  return save[unidade]?.praticar === true;
}
