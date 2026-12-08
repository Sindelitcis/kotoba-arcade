/**
 * Sexta rodada da auditoria dos 5 pilares (05/12/2026), pilar 1, M4: picos de carga. A a1-01 tinha 7
 * pontos e 15 cartões de kanji, a a1-02 e a a1-07 tinham 14 (a mediana do A1 é 6), e cartões de kanji
 * do A1 (大 たい, 小 こ) só vinham no fim do A2.
 *
 * Aqui: nenhuma unidade passa de 1,5 vez a mediana do seu nível em palavras novas, cartões de kanji ou
 * pontos de gramática; a a1-01 tem no máximo 5 pontos; e o kanji ensinado no A1 só deixa cartão de
 * leitura nova para o último terço do A2 (unidade 14 em diante) com o motivo registrado abaixo.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';

const mediana = (xs: readonly number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length / 2;
  return s.length % 2 ? s[Math.floor(m)]! : (s[m - 1]! + s[m]!) / 2;
};

/** Leitura de kanji do A1 que só tem uso numa palavra do fim do A2, com o motivo. */
const LEITURA_TARDIA_COM_MOTIVO: Readonly<Record<string, string>> = {};

/**
 * Kanji sem cartão no A1 cuja palavra o A1 já ensina (あに e おとうと, na família): o cartão deles não
 * pode ficar para o fim do A2, como ficava (cinco cartões na a2-15).
 */
const FAMILIA_DO_A1 = ['兄', '弟'];

describe('carga das unidades', () => {
  for (const nivel of ['A1', 'A2'] as const) {
    const us = UNIDADES.filter((u) => u.nivel === nivel && !u.revisao);
    for (const [nome, de] of [
      ['palavras novas', (u: (typeof us)[number]) => u.palavras.length],
      ['cartões de kanji', (u: (typeof us)[number]) => u.kanji.length],
      ['pontos de gramática', (u: (typeof us)[number]) => u.gramatica.length],
    ] as const) {
      it(`${nivel}: nenhuma unidade passa de 1,5 vez a mediana em ${nome}`, () => {
        const teto = 1.5 * mediana(us.map(de));
        expect(us.filter((u) => de(u) > teto).map((u) => `${u.id}: ${de(u)} (teto ${teto})`)).toEqual([]);
      });
    }
  }

  it('a a1-01 tem no máximo 5 pontos de gramática', () => {
    expect(UNIDADES.find((u) => u.id === 'a1-01')!.gramatica.length).toBeLessThanOrEqual(5);
  });

  it('kanji do A1 não deixa cartão de leitura para o último terço do A2 sem motivo', () => {
    const doA1 = new Set([...UNIDADES.filter((u) => u.nivel === 'A1').flatMap((u) => u.kanji.map((k) => k.k)), ...FAMILIA_DO_A1]);
    const tardias = UNIDADES.filter((u) => u.nivel === 'A2' && u.numero >= 14)
      .flatMap((u) => u.kanji.filter((k) => doA1.has(k.k)).map((k) => `${k.k}=${k.leitura}`))
      .filter((x) => !LEITURA_TARDIA_COM_MOTIVO[x]);
    expect(tardias).toEqual([]);
  });
});
