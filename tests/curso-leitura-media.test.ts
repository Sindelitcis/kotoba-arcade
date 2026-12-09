// @vitest-environment node
/**
 * Avaliação cega de 08/12/2026, item 15: o A2 só tinha textos curtos, e o N4 pede ler um texto médio
 * até o fim. As unidades 10 a 19 ganharam a leitura média (leituras-medias.ts), numa parte só dela:
 * de 300 a 450 caracteres, 3 perguntas de compreensão, só com o que foi ensinado até a unidade e com a
 * mesma história do curso.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { LEITURAS_MEDIAS } from '../src/content/curso/leituras-medias';
import { problemasDaLinha } from '../src/curso/exemplos';
import { blocosDa } from '../src/curso/motor';
import { leituraAplicadaDa, leituraMediaDa, tamanhoDaLeitura } from '../src/curso/partes-novas';
import { corpus } from './corpus-do-curso';

const MEDIAS = UNIDADES.filter((u) => u.nivel === 'A2' && u.numero >= 10 && u.numero <= 19);

describe('leitura média do A2', () => {
  it('as unidades 10 a 19 do A2 têm um texto de 300 a 450 caracteres, com 3 perguntas, numa parte própria', () => {
    expect(MEDIAS).toHaveLength(10);
    for (const u of MEDIAS) {
      const l = leituraMediaDa(u);
      expect(l, u.id).toBeDefined();
      expect(tamanhoDaLeitura(l!), u.id).toBeGreaterThanOrEqual(300);
      expect(tamanhoDaLeitura(l!), u.id).toBeLessThanOrEqual(450);
      expect(l!.perguntas, u.id).toHaveLength(3);
      for (const q of l!.perguntas) expect(new Set([q.certa, ...q.erradas]).size, `${u.id} ${q.pt}`).toBe(3);
      const bs = blocosDa(u);
      const i = bs.findIndex((b) => b.id === `${u.id}:media`);
      expect(i, u.id).toBeGreaterThan(bs.findIndex((b) => b.id === `${u.id}:aplicada`));
    }
    // Nenhuma outra unidade ganhou a parte.
    for (const u of UNIDADES.filter((x) => !MEDIAS.includes(x))) expect(leituraMediaDa(u), u.id).toBeUndefined();
  });

  it('o texto só usa o que foi ensinado até a unidade', () => {
    for (const u of MEDIAS) for (const f of LEITURAS_MEDIAS[u.id]!.frases) expect(problemasDaLinha(u.id, u.ordem, f), u.id).toEqual([]);
  });

  it('é texto novo: nenhuma frase repete a leitura, a leitura aplicada ou outra parte do curso', () => {
    const delas = new Set(MEDIAS.flatMap((u) => leituraMediaDa(u)!.frases.map((f) => f.jp)));
    const outras = new Set(corpus().filter((f) => !(f.fonte === 'aplicada' && delas.has(f.e.jp))).map((f) => f.e.jp));
    for (const u of MEDIAS) {
      const aplicada = new Set(leituraAplicadaDa(u)!.frases.map((f) => f.jp));
      for (const f of leituraMediaDa(u)!.frases) {
        expect(aplicada.has(f.jp), `${u.id}: ${f.jp}`).toBe(false);
        expect(outras.has(f.jp), `${u.id}: ${f.jp}`).toBe(false);
      }
    }
  });

  it('a história é a do curso: a Yamada é colega, o Tanaka é professor, a konbini é o trabalho', () => {
    for (const u of MEDIAS) {
      const texto = leituraMediaDa(u)!.frases.map((f) => f.jp).join('');
      expect(texto, u.id).not.toMatch(/やまだ(さん)?(は|が)(先生|店長|せんぱい)|たなか(さん)?(は|が)(学生|店長)|会社員|けっこん/u);
      expect(texto, u.id).not.toMatch(/日本[にへ](行った|行く|行きたい|旅行)/u);
    }
  });
});
