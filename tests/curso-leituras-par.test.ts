/**
 * Kanji de duas leituras ou mais com uma carta por par (P5-M9, auditoria de retenção, rodadas 2 a 5,
 * B8): errar uma leitura não derruba as outras leituras do mesmo kanji, e o kanji não perde intervalo
 * por ter várias cartas, nem no espelho (a carta do kanji, que a furigana e os jogos usam) nem na
 * migração dos saves de carta única.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { newCard, review, State, type CardState, type Outcome } from '../src/core/srs';
import { espelharLeitura, migrarLeiturasPorPar } from '../src/curso/leituras-por-par';
import { cartaDaLeitura, ensureCursoSave, registrarProva } from '../src/curso/motor';

const DIA = 86_400_000;
const T0 = Date.UTC(2026, 11, 1, 12);

/** Os kanji do curso com duas leituras ou mais, com as cartas de cada par. */
const porKanji = new Map<string, Set<string>>();
for (const u of UNIDADES) for (const k of u.kanji) porKanji.set(k.k, (porKanji.get(k.k) ?? new Set()).add(cartaDaLeitura(k)));
const VARIAS = [...porKanji].filter(([, s]) => s.size > 1).map(([k, s]) => ({ k, pares: [...s] }));
const UMA = [...porKanji].filter(([, s]) => s.size === 1).map(([k, s]) => ({ k, pares: [...s] }));

/** Responder a carta do par como a tela faz: a nota no par e, pelo ouvinte, o espelho no kanji. */
function responder(cards: Record<string, CardState>, par: string, o: Outcome, agora: number): void {
  cards[par] = review(cards[par]!, o, agora);
  espelharLeitura(cards, par, o, agora);
}

/** Um par firme: três acertos espaçados. */
function firme(desde: number): CardState {
  let c = newCard(desde);
  for (const d of [0, 3, 12, 40]) c = review(c, { correct: true }, desde + d * DIA);
  return c;
}

describe('kanji de várias leituras com uma carta por par', () => {
  it('há kanji de várias leituras para conferir', () => {
    expect(VARIAS.length).toBeGreaterThan(20);
  });

  it('errar uma leitura não derruba as outras nem a carta do kanji, em todo kanji de várias leituras', () => {
    for (const { k, pares } of VARIAS) {
      const cards: Record<string, CardState> = {};
      for (const p of pares) cards[p] = firme(T0 - 100 * DIA);
      cards[`k:${k}#reading`] = firme(T0 - 100 * DIA);
      const antes = structuredClone(cards);
      const agora = T0;
      responder(cards, pares[0]!, { correct: false }, agora);
      for (const p of pares.slice(1)) expect(cards[p], `${k}: ${p}`).toEqual(antes[p]);
      const doKanji = cards[`k:${k}#reading`]!;
      expect(doKanji.lapses, k).toBe(antes[`k:${k}#reading`]!.lapses);
      expect(doKanji.state, k).toBe(State.Review);
      expect(doKanji.due, k).toBe(antes[`k:${k}#reading`]!.due);
    }
  });

  it('o kanji de várias leituras não fica com intervalo menor que o de uma leitura só', () => {
    // Um ano, cada par respondido na data dele. A leitura principal sempre sai; a outra falha uma vez,
    // na primeira cobrança depois do dia 100. O espelho de um kanji de várias leituras recebia a nota
    // de cada par: a falha da outra leitura derrubava a carta do kanji para o começo.
    const seguir = (pares: readonly string[], doKanji: string) => {
      const cards: Record<string, CardState> = {};
      for (const p of [...pares, doKanji]) cards[p] = newCard(T0);
      for (const p of pares) responder(cards, p, { correct: true }, T0);
      let agora = T0;
      let errou = false;
      while (agora < T0 + 365 * DIA) {
        agora += DIA;
        for (const [i, p] of pares.entries()) {
          if (cards[p]!.due > agora) continue;
          const erra = i > 0 && !errou && agora > T0 + 100 * DIA;
          if (erra) errou = true;
          responder(cards, p, { correct: !erra }, agora);
        }
      }
      return cards[doKanji]!;
    };
    for (const { k, pares } of VARIAS) {
      const sV = seguir(pares, `k:${k}#reading`).stability;
      const sU = seguir([pares[0]!], `k:${k}#reading`).stability;
      expect(sV, `${k}: ${sV.toFixed(1)} contra ${sU.toFixed(1)}`).toBeGreaterThanOrEqual(sU * 0.9);
    }
  });

  it('o kanji de uma leitura só segue com o espelho de sempre', () => {
    const { k, pares } = UMA[0]!;
    const cards: Record<string, CardState> = { [pares[0]!]: firme(T0 - 100 * DIA), [`k:${k}#reading`]: firme(T0 - 100 * DIA) };
    const antes = cards[`k:${k}#reading`]!;
    const agora = Math.max(cards[pares[0]!]!.due, antes.due);
    responder(cards, pares[0]!, { correct: false }, agora);
    expect(cards[`k:${k}#reading`]).toEqual(review(antes, { correct: false }, agora));
  });

  it('na migração, os pares do kanji de várias leituras guardam a firmeza do kanji e vencem até o vencimento dele', () => {
    for (const { k } of VARIAS.slice(0, 10)) {
      const onde = UNIDADES.filter((u) => u.kanji.some((x) => x.k === k));
      const save = ensureCursoSave({});
      for (const u of UNIDADES.filter((x) => x.ordem <= Math.max(...onde.map((o) => o.ordem)))) registrarProva(save, u.id, 1, true, T0);
      const doKanji = firme(T0 - 100 * DIA);
      const cards: Record<string, CardState> = { [`k:${k}#reading`]: doKanji };
      migrarLeiturasPorPar(cards, save, T0);
      const pares = Object.keys(cards).filter((c) => c.startsWith(`k:${k}:`));
      if (pares.length < 2) continue;
      for (const p of pares) {
        expect(cards[p]!.stability, `${k} ${p}`).toBe(doKanji.stability);
        expect(cards[p]!.state, `${k} ${p}`).toBe(State.Review);
        expect(cards[p]!.due, `${k} ${p}`).toBeGreaterThan(T0);
        expect(cards[p]!.due, `${k} ${p}`).toBeLessThanOrEqual(Math.max(doKanji.due, T0 + DIA));
      }
    }
  });
});
