import { describe, expect, it } from 'vitest';
import { corpus } from './corpus-do-curso';

// Pedido da frente da professora (P3-C2, 05/12/2026): させました vinha com a base させる. A base de
// uma forma é a palavra do dicionário: させる, される e こさせる são formas de する e 来る.
const FORMAS_DE_SURU_KURU = new Set(['させる', 'される', 'させられる', 'こさせる', 'こられる', 'させてもらう']);

describe('a base de cada peça é a palavra do dicionário', () => {
  it('nenhuma peça tem como base uma forma de する ou 来る', () => {
    const ruins = corpus().flatMap(({ u, fonte, e }) =>
      e.pecas.filter((p) => p.base && FORMAS_DE_SURU_KURU.has(p.base)).map((p) => `${u.id} ${fonte}: ${p.t}<${p.base} em ${e.jp}`),
    );
    expect(ruins).toEqual([]);
  });
});
