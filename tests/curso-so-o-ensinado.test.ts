// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { cartaoDaPalavra, cartaoDoKanji } from '../src/curso/cartoes';
import { kanjiAte } from '../src/curso/exemplos';

// 々 só repete o kanji de antes (時々): não é kanji a ensinar.
const KANJI = /[一-鿿]/gu;

/** Os kanji do texto que ainda não foram ensinados até a unidade de ordem `ordem`. */
function naoEnsinados(texto: string, ordem: number): string[] {
  const ensinados = kanjiAte(ordem);
  return [...new Set(texto.match(KANJI) ?? [])].filter((k) => !ensinados.has(k));
}

// O aluno do zero via お辞儀 numa nota da unidade 1, 弾く na nota de ひく e 図書館 no cartão de 図: com
// furigana dá para ler, mas é palavra que ninguém ensinou. Nota e cartão só escrevem com kanji o
// que já foi ensinado; o resto vai em kana.
describe('notas e cartões só com kanji já ensinados', () => {
  it('nota cultural', () => {
    const erros: string[] = [];
    for (const u of UNIDADES)
      for (const n of u.notas) for (const k of naoEnsinados(`${n.titulo} ${n.texto}`, u.ordem)) erros.push(`${u.id} "${n.titulo}": ${k}`);
    expect(erros).toEqual([]);
  });

  it('nota da palavra', () => {
    const erros: string[] = [];
    for (const u of UNIDADES)
      for (const p of palavrasDa(u)) for (const k of naoEnsinados(cartaoDaPalavra(p).explicacao ?? '', u.ordem)) erros.push(`${u.id} ${p.jp}: ${k}`);
    expect(erros).toEqual([]);
  });

  it('cartão do kanji (explicação e exemplo)', () => {
    const erros: string[] = [];
    for (const u of UNIDADES)
      for (const k of u.kanji) {
        const c = cartaoDoKanji(k, u.id);
        for (const x of naoEnsinados(`${c.explicacao ?? ''} ${c.exemplo?.jp ?? ''}`, u.ordem)) erros.push(`${u.id} ${k.k}: ${x}`);
      }
    expect(erros).toEqual([]);
  });
});
