// @vitest-environment node
/**
 * Avaliação cega de 08/12/2026, item 7: `fraseCasual` marcava como casual qualquer frase sem
 * です/ます, e o curso pedia "escreva na forma casual (de amigo)" para おはようございます、先生 e para
 * みなさん、はじめまして, a apresentação à turma na primeira aula. Cumprimento e frase feita não são
 * casuais; casual é a forma de dicionário, ない, た, だ, o adjetivo sem です, e ありがとう/ごめん.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { fraseCasual } from '../src/curso/escrever';
import { exemplosDaUnidade, usoDa } from '../src/curso/exemplos';

const frases = UNIDADES.flatMap((u) => [...exemplosDaUnidade(u), ...usoDa(u)]);
const frase = (jp: string) => {
  const e = frases.find((x) => x.jp === jp);
  if (!e) throw new Error(`a frase ${jp} sumiu do curso`);
  return e;
};

describe('o rótulo "casual"', () => {
  it('nenhuma frase com ございます, なさい ou ます é casual', () => {
    const erradas = frases.filter((e) => /(ございます|なさい|ます|ません|ました)/u.test(e.kana) && fraseCasual(e) && !/(って|かな)[。？]?$/u.test(e.kana));
    expect(erradas.map((e) => `${e.unidade.id} ${e.jp}`)).toEqual([]);
  });

  it('cumprimento e apresentação não são casuais', () => {
    for (const jp of ['おはようございます、先生。', 'こんばんは、たなか先生。', 'おやすみなさい、先生。', 'みなさん、はじめまして。', 'いいえ、どういたしまして。'])
      expect(fraseCasual(frase(jp)), jp).toBe(false);
  });

  it('antes da a1-16 (a forma casual), só ありがとう à família é casual', () => {
    const a116 = UNIDADES.find((u) => u.id === 'a1-16')!.ordem;
    const antes = frases.filter((e) => e.unidade.ordem < a116 && fraseCasual(e)).map((e) => e.jp);
    expect(antes).toEqual(['お父さん、ありがとう。']);
  });

  it('a fala de amigo continua casual', () => {
    for (const jp of ['こうえんであそぶ。', 'うん、たのしい。', 'お父さん、ありがとう。']) expect(fraseCasual(frase(jp)), jp).toBe(true);
    expect(frases.some((e) => e.unidade.id === 'a2-10' && fraseCasual(e) && e.jp.includes('すうな'))).toBe(true);
  });
});
