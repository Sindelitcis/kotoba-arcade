/**
 * A unidade pulada (nivelamento ou prova direta): as palavras e os pontos de gramática entram como
 * vistos e já agendados na revisão; os kanji só quando a pessoa mostrou que lê (senão `semKanji`, e
 * o aquecimento da unidade seguinte não cobra 国 e 何 de quem nunca viu um kanji).
 *
 * Antes as cartas nasciam no estado New, que `isDue` ignora: a tela prometia que tudo entrava na
 * revisão diária, e nada voltava nunca. Agora cada carta nova recebe uma nota "difícil" e vence a
 * partir do dia seguinte, no máximo `CARTAS_POR_DIA` por dia contando o que já vence em cada dia.
 * Com os 1 a 7 dias fixos de antes, o nivelamento de 8 unidades deixava 420 cartas vencidas no 7º dia.
 */
import { palavrasDa, type Unidade } from '../content/curso';
import { apresentar } from '../core/ensino';
import { hashString } from '../core/rng';
import { cartaSabida, State, type CardState } from '../core/srs';
import { cartaDaPalavra, cartaDoPonto, cartasDoKanji, type CursoSave } from './motor';

/** Quantas cartas puladas vencem no mesmo dia, no máximo (somadas às que já venciam nele). */
export const CARTAS_POR_DIA = 20;
const DIA = 86_400_000;

/**
 * O dia (1, 2, 3...) de cada carta nova: o primeiro dia com menos de `CARTAS_POR_DIA` vencendo. A
 * ordem das chaves é embaralhada pela própria chave, para a unidade não vencer toda junta.
 */
export function diasDasSabidas(cards: Readonly<Record<string, CardState>>, chaves: readonly string[], agora: number): Map<string, number> {
  const carga = new Map<number, number>();
  for (const c of Object.values(cards)) {
    if (c.state === State.New || c.due <= agora) continue;
    const d = Math.ceil((c.due - agora) / DIA);
    carga.set(d, (carga.get(d) ?? 0) + 1);
  }
  const out = new Map<string, number>();
  const ordem = [...chaves].sort((a, b) => hashString(a) - hashString(b) || a.localeCompare(b));
  let d = 1;
  for (const k of ordem) {
    while ((carga.get(d) ?? 0) >= CARTAS_POR_DIA) d++;
    out.set(k, d);
    carga.set(d, (carga.get(d) ?? 0) + 1);
  }
  return out;
}

export function marcarComoSabida(save: CursoSave, cards: Record<string, CardState>, u: Unidade, comKanji: boolean, agora: number): void {
  const chaves = [...palavrasDa(u).map(cartaDaPalavra), ...u.gramatica.map(cartaDoPonto), ...(comKanji ? u.kanji.flatMap(cartasDoKanji) : [])];
  apresentar(cards, chaves, agora);
  const novas = chaves.filter((k) => cards[k]!.state === State.New);
  const dias = diasDasSabidas(cards, novas, agora);
  for (const k of novas) cards[k] = cartaSabida(cards[k]!, agora, dias.get(k)!);
  const sem = new Set(save.semKanji ?? []);
  if (comKanji || u.kanji.length === 0) sem.delete(u.id);
  else sem.add(u.id);
  if (sem.size > 0) save.semKanji = [...sem];
  else delete save.semKanji;
  // Quem passa numa unidade lê kana: o Continuar não volta ao Módulo 0.
  save.pulouKana = true;
}
