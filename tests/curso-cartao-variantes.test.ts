// @vitest-environment node
/**
 * Avaliação cega de 08/12/2026, itens 4 e 5: o cartão da palavra diz que também vale (日本 também se
 * lê にっぽん, 何 vira なん, ええ é o sim mais solto), e o corretor recusava. E わたしは depois de
 * "Não," ("Não, não sou professor.") precisa valer.
 */
import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { conferirFrase } from '../src/curso/escrever';
import { exemplosDaUnidade } from '../src/curso/exemplos';
import { confereKana, outrasDoCartao } from '../src/curso/exercicios';

const exemplos = UNIDADES.flatMap(exemplosDaUnidade);
const frase = (jp: string) => {
  const e = exemplos.find((x) => x.jp === jp);
  if (!e) throw new Error(`a frase ${jp} sumiu do curso`);
  return e;
};
const palavras = UNIDADES.flatMap((u) => palavrasDa(u));

describe('o que o cartão declara vale', () => {
  const declaradas = palavras.flatMap((p) =>
    [...(p.nota ?? '').matchAll(/[Tt]ambém (?:se lê|existe) ([ぁ-ゖ]+)/gu)].map((m) => ({ p, x: m[1]! })),
  );

  it('o curso tem cartões com "também se lê" e "também existe"', () => {
    expect(declaradas.map((d) => d.x)).toEqual(expect.arrayContaining(['にっぽん', 'し', 'しち', 'く']));
  });

  it('toda leitura declarada vale na palavra sozinha (Escrever, mini-teste, revisão digitada e prova)', () => {
    for (const { p, x } of declaradas) expect(confereKana(x, p.kana, p.jp), `${p.jp} ${x}`).toBe(true);
  });

  it('e na frase, onde a palavra aparece como peça', () => {
    const e = exemplos.find((x) => x.pecas.some((q) => q.t === '日本' && q.kana === 'にほん') && x.pecas.length <= 6)!;
    expect(e).toBeDefined();
    expect(conferirFrase(e.kana.replace('にほん', 'にっぽん'), e)).not.toBeNull();
  });

  it('何 sozinho aceita なん, como o cartão ensina; na frase de なに, não', () => {
    expect(confereKana('なん', 'なに', '何')).toBe(true);
    const comNani = exemplos.find((x) => x.pecas.some((q) => q.t === '何' && q.kana === 'なに') && /何を/u.test(x.jp));
    if (comNani) expect(conferirFrase(comNani.kana.replace('なにを', 'なんを'), comNani)).toBeNull();
  });

  it('ええ no lugar de はい quando o português diz sim', () => {
    expect(conferirFrase('ええ、ラファエルです', frase('はい、ラファエルです。'))).not.toBeNull();
    expect(outrasDoCartao('はい', 'はい', false)).toContain('ええ');
  });

  it('o errado parecido continua recusado', () => {
    expect(confereKana('にっほん', 'にほん', '日本')).toBe(false);
    expect(confereKana('なね', 'なに', '何')).toBe(false);
    expect(conferirFrase('うん、ラファエルです', frase('はい、ラファエルです。'))).toBeNull();
    expect(conferirFrase('いいえ、ラファエルです', frase('はい、ラファエルです。'))).toBeNull();
    // ええ não vira はい: o cartão de ええ pede o jeito solto.
    expect(confereKana('はい', 'ええ', 'ええ')).toBe(false);
  });
});

describe('わたしは depois de "Não,"', () => {
  it('"Não, não sou professor." aceita いいえ、わたしは先生じゃありません', () => {
    const e = frase('いいえ、先生じゃありません。');
    expect(conferirFrase('いいえ、わたしはせんせいじゃありません', e)).not.toBeNull();
    expect(conferirFrase('いいえわたしはせんせいじゃありません', e)).not.toBeNull();
    expect(conferirFrase('いいえ、わたしは先生ではありません', e)).not.toBeNull();
  });

  it('com outra pessoa no lugar, continua recusada', () => {
    const e = frase('いいえ、先生じゃありません。');
    expect(conferirFrase('いいえ、あなたはせんせいじゃありません', e)).toBeNull();
    expect(conferirFrase('わたしは、いいえせんせいじゃありません', e)).toBeNull();
  });
});
