/**
 * O que está fraco: as palavras e os kanji já vistos que mais escaparam da memória (lapsos do FSRS)
 * e, no empate, os que venceram há mais tempo. A tela da revisão mostra a lista no fim da rodada.
 * Antes o aluno não tinha como ver o que estava fraco (auditoria de retenção, L6 e M10).
 */
import { foiApresentado } from '../core/ensino';
import { State, type CardState } from '../core/srs';
import { ateOndeFoi } from './hoje';
import { itensAte, type CursoSave, type ItemPratica } from './motor';

/** Quantas entram na lista, no máximo. */
export const FRACOS_NA_LISTA = 8;

const DIA = 86_400_000;

export interface Fraco {
  item: ItemPratica;
  /** Quantas vezes escapou da memória. */
  lapsos: number;
  /** Dias desde que venceu (0 se ainda não venceu). */
  atraso: number;
}

/**
 * Fraco é o que já escapou pelo menos uma vez ou venceu e ainda não voltou. Ordem: mais lapsos
 * primeiro, depois o mais atrasado.
 */
export function oQueEstaFraco(save: CursoSave, cards: Readonly<Record<string, CardState>>, agora: number, n = FRACOS_NA_LISTA): Fraco[] {
  const ate = ateOndeFoi(save);
  if (ate === 0) return [];
  const vistos = new Set<string>();
  const out: Fraco[] = [];
  for (const item of itensAte(ate)) {
    if (vistos.has(item.carta)) continue;
    vistos.add(item.carta);
    const c = cards[item.carta];
    if (!c || !foiApresentado(cards, item.carta) || c.state === State.New) continue;
    const atraso = c.due < agora ? Math.floor((agora - c.due) / DIA) : 0;
    if (c.lapses === 0 && atraso === 0) continue;
    out.push({ item, lapsos: c.lapses, atraso });
  }
  return out.sort((a, b) => b.lapsos - a.lapsos || b.atraso - a.atraso).slice(0, n);
}

/** A linha de um fraco: "escapou 3 vezes · venceu há 5 dias". */
export function detalheDoFraco(f: Fraco): string {
  const partes: string[] = [];
  if (f.lapsos > 0) partes.push(f.lapsos === 1 ? 'escapou 1 vez' : `escapou ${f.lapsos} vezes`);
  if (f.atraso > 0) partes.push(f.atraso === 1 ? 'venceu ontem' : `venceu há ${f.atraso} dias`);
  return partes.join(' · ');
}
