/**
 * Uma carta de leitura por par kanji e leitura (`k:人:ひと#reading`, `cartaDaLeitura` em motor.ts).
 *
 * - **Migração:** os saves de antes têm só a carta do kanji (`k:人#reading`), uma para todas as
 *   leituras. Cada par já ensinado (`leiturasVistas`) que ainda não tem carta ganha uma cópia dela:
 *   ninguém perde o que já tinha firmado. É idempotente; roda ao abrir o site.
 * - **Espelho:** a carta do kanji continua existindo para os jogos e para a furigana dos Ajustes
 *   (`jaLe`), e cada resposta da carta do par também vale para ela.
 */
import { UNIDADES } from '../content/curso';
import { review, type CardState } from '../core/srs';
import { cartaDaLeitura, itemDoKanji, leiturasVistas, type CursoSave } from './motor';

const DO_PAR = /^k:(.+):[^:#]+#reading$/u;

/** A carta do kanji que acompanha a do par: `k:人:ひと#reading` → `k:人#reading`. */
export function cartaDoKanjiDoPar(chave: string): string | null {
  const m = DO_PAR.exec(chave);
  return m ? `k:${m[1]}#reading` : null;
}

export function migrarLeiturasPorPar(cards: Record<string, CardState>, save: CursoSave): number {
  const vistas = leiturasVistas(save);
  let n = 0;
  for (const u of UNIDADES)
    for (const k of u.kanji) {
      const par = cartaDaLeitura(k);
      const doKanji = cards[`k:${k.k}#reading`];
      if (cards[par] || !doKanji || !vistas.has(itemDoKanji(k).id)) continue;
      cards[par] = { ...doKanji };
      n++;
    }
  return n;
}

/** Depois de uma resposta na carta do par, a do kanji recebe a mesma resposta (se existe). */
export function espelharLeitura(cards: Record<string, CardState>, chave: string, certa: boolean, now: number): void {
  const doKanji = cartaDoKanjiDoPar(chave);
  const c = doKanji ? cards[doKanji] : undefined;
  if (doKanji && c) cards[doKanji] = review(c, { correct: certa }, now);
}
