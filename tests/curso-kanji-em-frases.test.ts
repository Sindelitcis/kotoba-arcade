/**
 * P1-M8 (auditoria dos 5 pilares, rodada 6, pilar 1): 動物園, 水道, 大体, 昼間, 屋上 e 見物 apareciam em
 * kanji numa frase só. Toda palavra ensinada com kanji aparece em kanji em pelo menos 3 frases do
 * corpus (exemplos, uso, diálogos, escutas, leituras, contrastes, modelos, provas e simulados), fora o
 * cartão. Conta a forma da palavra e as conjugadas (a peça com a palavra como base).
 *
 * Feito em lotes: FALTAM_NO_MAXIMO só desce, até 0.
 */
import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { corpus } from './corpus-do-curso';

const FALTAM_NO_MAXIMO = 148;
const KANJI = /\p{Script=Han}/u;

describe('P1-M8: palavra com kanji em pelo menos 3 frases', () => {
  it('toda palavra ensinada com kanji aparece em kanji em 3 frases ou mais', () => {
    const frases = new Map<string, Set<string>>();
    for (const f of corpus())
      for (const p of f.e.pecas)
        if (KANJI.test(p.t))
          for (const k of new Set([p.t, p.base ?? p.t])) {
            if (!frases.has(k)) frases.set(k, new Set());
            frases.get(k)!.add(f.e.jp);
          }
    const faltam: string[] = [];
    for (const u of UNIDADES)
      for (const w of palavrasDa(u)) {
        if (!KANJI.test(w.jp)) continue;
        const n = frases.get(w.jp)?.size ?? 0;
        if (n < 3) faltam.push(`${u.id} ${w.jp} (${n})`);
      }
    expect(faltam.length, faltam.join(', ')).toBeLessThanOrEqual(FALTAM_NO_MAXIMO);
  });
});
