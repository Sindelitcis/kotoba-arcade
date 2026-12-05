// @vitest-environment node
/**
 * Auditoria de prática, segunda rodada (03/12/2026): a frase e a palavra digitadas davam errado em
 * respostas certas. O teclado japonês põe kanji sozinho (大学, 明日, 撮って) e o curso escreve a palavra
 * em kana; に no lugar de へ com verbo de ir; を com 〜たい; 9時 em algarismo; "ke-ki" virava けき.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { romajiToHiragana } from '../src/core/kana';
import { conferirFrase, fraseCasual } from '../src/curso/escrever';
import { exemplosDaUnidade } from '../src/curso/exemplos';
import { conferirDitado, confereKana } from '../src/curso/exercicios';
import { entradasDasGrafias } from '../src/curso/grafias-entradas';
import { comAlgarismos, grafiasDe, temGrafias } from '../src/curso/grafias';

const TODAS = UNIDADES.flatMap(exemplosDaUnidade);
const sem = (s: string) => s.replace(/[。？！、]/gu, '');
function ex(jp: string) {
  const e = TODAS.find((x) => sem(x.jp) === sem(jp));
  if (!e) throw new Error(`exemplo ${jp} sumiu do curso`);
  return e;
}

describe('a frase digitada aceita o que é certo', () => {
  const certas: [string, string, string][] = [
    ['あなたは先生です', '貴方は先生です', 'あなた com o kanji do teclado'],
    ['あなたは先生です', 'せんせいです', 'sem あなたは'],
    ['わたしははたちです', '私ははたちです', 'わたし em kanji'],
    ['わたしははたちです', 'わたしは二十歳です', 'はたち em kanji'],
    ['ごぜん九時ですか', '午前九時ですか', 'ごぜん em kanji'],
    ['ごぜん九時ですか', 'ごぜん9時ですか', 'hora em algarismo'],
    ['ごぜん九時ですか', 'ごぜん９時ですか', 'algarismo de largura cheia'],
    ['だいがくへ行きます', 'だいがくにいきます', 'に no lugar de へ com 行く'],
    ['だいがくへ行きます', '大学へ行きます', 'だいがく em kanji'],
    ['おにぎりが食べたいです', 'おにぎりをたべたいです', 'を com 〜たい'],
    ['こうえんであそぶ', '公園で遊ぶ', 'kanji do teclado no verbo'],
    ['母はうちにいます', 'ははは家にいます', 'うち como 家'],
    ['あしたは雨でしょう', '明日は雨でしょう', 'あした como 明日'],
    ['しゃしんをとってもいいですか', '写真を撮ってもいいですか', 'verbo conjugado com kanji'],
  ];
  for (const [jp, digitado, caso] of certas)
    it(caso, () => {
      expect(conferirFrase(digitado, ex(jp))).not.toBeNull();
    });
});

describe('e continua recusando o errado', () => {
  const erradas: [string, string, string][] = [
    ['だいがくへ行きます', 'だいがくでいきます', 'で não é destino'],
    ['母はうちにいます', 'ははわうちわいます', 'に não se escreve わ'],
    ['あなたは先生です', 'あなたはせんせいだ', 'outra forma'],
    ['おにぎりが食べたいです', 'おにぎりにたべたいです', 'に com 〜たい'],
    ['こうえんであそぶ', '公園で遊', 'verbo sem a terminação'],
  ];
  for (const [jp, digitado, caso] of erradas)
    it(caso, () => {
      expect(conferirFrase(digitado, ex(jp))).toBeNull();
    });

  it('a partícula não vira kanji (は não aceita 葉)', () => {
    expect(conferirFrase('あなた葉せんせいです', ex('あなたは先生です'))).toBeNull();
  });
});

describe('o ditado e a palavra também', () => {
  it('ditado aceita o kanji do teclado', () => {
    expect(conferirDitado('貴方は先生です', ex('あなたは先生です'))).not.toBeNull();
  });
  it('a palavra que o curso escreve em kana aceita a grafia com kanji', () => {
    expect(confereKana('働く', 'はたらく', 'はたらく')).toBe(true);
    expect(confereKana('大学', 'だいがく', 'だいがく')).toBe(true);
    expect(confereKana('公園', 'こうえん')).toBe(true);
    expect(confereKana('学校', 'だいがく', 'だいがく')).toBe(false);
  });
});

describe('o traço do romaji é a vogal longa', () => {
  it('ke-ki vira けーき e confere com ケーキ', () => {
    expect(romajiToHiragana('ke-ki', true)).toBe('けーき');
    expect(romajiToHiragana('ko-hi-', true)).toBe('こーひー');
    expect(confereKana(romajiToHiragana('ke-ki', true), 'ケーキ', 'ケーキ')).toBe(true);
    expect(confereKana(romajiToHiragana('ra-men', true), 'ラーメン', 'ラーメン')).toBe(true);
    // Sem o traço, a vogal curta continua errada.
    expect(confereKana(romajiToHiragana('keki', true), 'ケーキ', 'ケーキ')).toBe(false);
  });
});

describe('números em algarismos', () => {
  it('o número em kanji do começo da peça vira algarismo', () => {
    expect(comAlgarismos('九時')).toBe('9時');
    expect(comAlgarismos('二十歳')).toBe('20歳');
    expect(comAlgarismos('三千五百円')).toBe('3500円');
    expect(comAlgarismos('一万円')).toBe('10000円');
    expect(comAlgarismos('時間')).toBeNull();
  });
});

describe('o enunciado diz quando a frase é casual', () => {
  it('casual sem です nem ます; educada não', () => {
    expect(fraseCasual(ex('こうえんであそぶ'))).toBe(true);
    expect(fraseCasual(ex('テレビは見ない'))).toBe(true);
    expect(fraseCasual(ex('だいがくへ行きます'))).toBe(false);
    expect(fraseCasual(ex('ごぜん九時ですか'))).toBe(false);
  });
});

// Como o furigana: texto novo pede `npm run grafias`, senão a palavra nova volta a recusar o kanji.
describe('grafias.json cobre o curso', () => {
  it('toda peça e toda palavra do curso passou pelo npm run grafias', () => {
    const faltam = entradasDasGrafias().filter((e) => !temGrafias(e.t, e.base)).map((e) => `${e.t}|${e.base ?? ''}`);
    expect(faltam, 'rode npm run grafias').toEqual([]);
  });
  it('as grafias de verbo trazem a terminação', () => {
    expect(grafiasDe('とっても')).toContain('撮っても');
    expect(grafiasDe('はたらく')).toContain('働く');
    expect(grafiasDe('あそぶ')).not.toContain('遊');
  });
  it('homófono só no sentido do curso', () => {
    expect(grafiasDe('はし')).toEqual(['箸']);
    expect(grafiasDe('かぜ')).toContain('風邪');
    expect(grafiasDe('かぜ')).not.toContain('風');
    expect(grafiasDe('だいがく')).toContain('大学');
    expect(grafiasDe('だいがく')).not.toContain('題額');
    expect(grafiasDe('あなた')).toContain('貴方');
  });
});
