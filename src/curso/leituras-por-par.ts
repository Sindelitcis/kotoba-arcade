/**
 * Uma carta de leitura por par kanji e leitura (`k:人:ひと#reading`, `cartaDaLeitura` em motor.ts).
 *
 * - **Migração:** os saves de antes têm só a carta do kanji (`k:人#reading`), uma para todas as
 *   leituras. Cada par já ensinado (`leiturasVistas`) que ainda não tem carta ganha uma: cópia da
 *   carta do kanji quando ele só tem essa leitura (ninguém perde o que já tinha firmado); quando o
 *   kanji tem duas leituras ou mais, a carta só dizia que uma delas saía, então o par entra como
 *   "difícil", vencendo espalhado (no máximo 20 por dia). Antes a leitura secundária herdava a
 *   estabilidade da principal. É idempotente; roda ao abrir o site.
 * - **Espelho:** a carta do kanji continua existindo para os jogos e para a furigana dos Ajustes
 *   (`jaLe`), e cada resposta da carta do par vale para ela com a mesma nota (antes, sempre "bom").
 */
import { UNIDADES } from '../content/curso';
import { cartaSabida, newCard, review, type CardState, type Outcome } from '../core/srs';
import { diasDasSabidas } from './sabida';
import { cartaDaLeitura, itemDoKanji, leiturasVistas, type CursoSave } from './motor';

const DO_PAR = /^k:(.+):[^:#]+#reading$/u;

/** A carta do kanji que acompanha a do par: `k:人:ひと#reading` → `k:人#reading`. */
export function cartaDoKanjiDoPar(chave: string): string | null {
  const m = DO_PAR.exec(chave);
  return m ? `k:${m[1]}#reading` : null;
}

export function migrarLeiturasPorPar(cards: Record<string, CardState>, save: CursoSave, agora = Date.now()): number {
  const vistas = leiturasVistas(save);
  const novos: { par: string; doKanji: CardState; k: string }[] = [];
  for (const u of UNIDADES)
    for (const k of u.kanji) {
      const par = cartaDaLeitura(k);
      const doKanji = cards[`k:${k.k}#reading`];
      if (cards[par] || !doKanji || !vistas.has(itemDoKanji(k).id) || novos.some((x) => x.par === par)) continue;
      novos.push({ par, doKanji, k: k.k });
    }
  const leituras = new Map<string, number>();
  for (const x of novos) leituras.set(x.k, (leituras.get(x.k) ?? 0) + 1);
  const varias = novos.filter((x) => (leituras.get(x.k) ?? 0) > 1).map((x) => x.par);
  const dias = diasDasSabidas(cards, varias, agora);
  for (const x of novos) cards[x.par] = dias.has(x.par) ? cartaSabida(newCard(agora), agora, dias.get(x.par)!) : { ...x.doKanji };
  return novos.length;
}

/** Depois de uma resposta na carta do par, a do kanji recebe a mesma resposta, com a mesma nota (se existe). */
export function espelharLeitura(cards: Record<string, CardState>, chave: string, outcome: Outcome, now: number): void {
  const doKanji = cartaDoKanjiDoPar(chave);
  const c = doKanji ? cards[doKanji] : undefined;
  if (doKanji && c) cards[doKanji] = review(c, outcome, now);
}
