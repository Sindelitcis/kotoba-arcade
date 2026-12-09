// @vitest-environment node
/**
 * Avaliação cega de 08/12/2026, item 2: じゃありません e ではありません são a mesma coisa (a regra
 * `ja-arimasen` diz isso, e o curso usa では como modelo), mas o Escrever e o ditado recusavam 0 de 19
 * frases com a forma trocada, nos dois sentidos. いいえ、わたしはせんせいではありません era recusado
 * mesmo em kana. E "dewa", o では do Hepburn, virava でわ.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { lerRomaji } from '../src/core/kana';
import { conferirFrase } from '../src/curso/escrever';
import { exemplosDaUnidade } from '../src/curso/exemplos';
import { conferirDitado } from '../src/curso/exercicios';

const exemplos = UNIDADES.flatMap(exemplosDaUnidade);
const NEGATIVA = /(じゃ|では)(ありません(でした)?)/u;
const trocar = (s: string) => s.replace(NEGATIVA, (_, a: string, b: string) => `${a === 'じゃ' ? 'では' : 'じゃ'}${b}`);
const comNegativa = exemplos.filter((e) => NEGATIVA.test(e.kana));

describe('じゃありません × ではありません', () => {
  it('o curso tem frases com as duas formas', () => {
    expect(comNegativa.length).toBeGreaterThan(15);
    expect(comNegativa.some((e) => /では/u.test(e.kana))).toBe(true);
  });

  it('toda frase do curso aceita a outra forma no Escrever e no ditado, em kana e com kanji', () => {
    const recusadas: string[] = [];
    for (const e of comNegativa) {
      if (!conferirFrase(trocar(e.kana), e)) recusadas.push(`escrever kana: ${e.jp}`);
      if (!conferirFrase(trocar(e.jp), e)) recusadas.push(`escrever jp: ${e.jp}`);
      if (!conferirDitado(trocar(e.kana), e)) recusadas.push(`ditado kana: ${e.jp}`);
      if (!conferirDitado(trocar(e.jp), e)) recusadas.push(`ditado jp: ${e.jp}`);
    }
    console.info(`じゃ/では trocados: ${comNegativa.length * 4 - recusadas.length} de ${comNegativa.length * 4} aceitos`);
    expect(recusadas).toEqual([]);
  });

  it('o caso do site: いいえ、わたしはせんせいではありません', () => {
    const e = exemplos.find((x) => x.jp === 'いいえ、先生じゃありません。')!;
    expect(conferirFrase('いいえ、わたしはせんせいではありません', e)).not.toBeNull();
  });

  it('a negativa errada continua recusada', () => {
    const e = exemplos.find((x) => x.jp === 'わたしは先生じゃありません。')!;
    expect(conferirFrase('わたしはせんせいでわありません', e)).toBeNull();
    expect(conferirFrase('わたしはせんせいじゃないです', e)).toBeNull();
    expect(conferirFrase('わたしはせんせいではないありません', e)).toBeNull();
    expect(conferirFrase('わたしはせんせいでありません', e)).toBeNull();
  });
});

describe('dewa no romaji', () => {
  it('"iie, watashi wa sensei dewa arimasen" vira では', () => {
    const e = exemplos.find((x) => x.jp === 'いいえ、先生じゃありません。')!;
    const kana = lerRomaji('iie, watashi wa sensei dewa arimasen', (k) => conferirFrase(k, e) !== null);
    expect(conferirFrase(kana, e)).not.toBeNull();
  });

  it('dewa colado em arimasen também vira では', () => {
    const e = exemplos.find((x) => x.jp === 'わたしは先生じゃありません。')!;
    const kana = lerRomaji('watashiha senseidewaarimasen', (k) => conferirFrase(k, e) !== null);
    expect(kana).toBe('わたしはせんせいではありません');
  });

  it('dewa no meio da palavra continua でわ', () => {
    // でわ não existe em palavra do curso, mas o leitor só troca quando a frase pede.
    expect(lerRomaji('dewa')).toBe('でわ');
  });
});
