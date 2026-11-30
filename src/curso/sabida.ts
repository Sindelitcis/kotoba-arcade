/**
 * A unidade pulada (nivelamento ou prova direta): as palavras e os pontos de gramática entram como
 * vistos e já agendados na revisão; os kanji só quando a pessoa mostrou que lê (senão `semKanji`, e
 * o aquecimento da unidade seguinte não cobra 国 e 何 de quem nunca viu um kanji).
 *
 * Antes as cartas nasciam no estado New, que `isDue` ignora: a tela prometia que tudo entrava na
 * revisão diária, e nada voltava nunca. Agora cada carta nova recebe uma nota "difícil" e vence
 * entre 1 e 7 dias depois (espalhado pela chave, para não cair tudo no mesmo dia).
 */
import { palavrasDa, type Unidade } from '../content/curso';
import { apresentar } from '../core/ensino';
import { hashString } from '../core/rng';
import { cartaSabida, State, type CardState } from '../core/srs';
import { cartaDaPalavra, cartaDoPonto, cartasDoKanji, type CursoSave } from './motor';

/** Entre 1 e 7 dias, sempre o mesmo para a mesma carta. */
export const diasDaSabida = (chave: string): number => 1 + (Math.abs(hashString(chave)) % 7);

export function marcarComoSabida(save: CursoSave, cards: Record<string, CardState>, u: Unidade, comKanji: boolean, agora: number): void {
  const chaves = [...palavrasDa(u).map(cartaDaPalavra), ...u.gramatica.map(cartaDoPonto), ...(comKanji ? u.kanji.flatMap(cartasDoKanji) : [])];
  apresentar(cards, chaves, agora);
  for (const k of chaves) {
    const c = cards[k]!;
    if (c.state === State.New) cards[k] = cartaSabida(c, agora, diasDaSabida(k));
  }
  const sem = new Set(save.semKanji ?? []);
  if (comKanji || u.kanji.length === 0) sem.delete(u.id);
  else sem.add(u.id);
  if (sem.size > 0) save.semKanji = [...sem];
  else delete save.semKanji;
  // Quem passa numa unidade lê kana: o Continuar não volta ao Módulo 0.
  save.pulouKana = true;
}
