// @vitest-environment node
/**
 * Avaliação cega de 08/12/2026, itens 9 e 10:
 * - o ditado e o Escrever diziam "Quase" para uma frase totalmente diferente (わたしわがくせいです no
 *   lugar de だれですか). "Quase" agora é só para a resposta perto da certa;
 * - ぶらじる passava sem o aviso de katakana: na palavra sozinha não havia aviso, e na frase a peça
 *   ブラジル人 (katakana com kanji) não era olhada.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { exemplosDaUnidade } from '../src/curso/exemplos';
import { avisoDasFaladas, avisoDoKatakana, chegouPerto, conferirDitado, confereKana, distancia } from '../src/curso/exercicios';
import { conferirFrase } from '../src/curso/escrever';

const exemplos = UNIDADES.flatMap(exemplosDaUnidade);
const frase = (jp: string) => {
  const e = exemplos.find((x) => x.jp === jp);
  if (!e) throw new Error(`a frase ${jp} sumiu do curso`);
  return e;
};

describe('"Quase" só quando chegou perto', () => {
  it('a distância conta as trocas', () => {
    expect(distancia('がくせい', 'がくせい')).toBe(0);
    expect(distancia('わたしわ', 'わたしは')).toBe(1);
    expect(distancia('', 'あい')).toBe(2);
  });

  it('frase totalmente diferente não é quase', () => {
    const e = frase('だれですか。');
    expect(chegouPerto('わたしわがくせいです', [e.kana, e.jp])).toBe(false);
  });

  it('uma partícula, um kana ou uma peça trocada é quase', () => {
    const e = frase('わたしは学生です。');
    expect(chegouPerto('わたしが学生です', [e.kana, e.jp])).toBe(true);
    expect(chegouPerto('わたしはがくせえです', [e.kana, e.jp])).toBe(true);
    expect(chegouPerto('わたしはせんせいです', [e.kana, e.jp])).toBe(true);
    expect(chegouPerto('', [e.kana])).toBe(false);
  });
});

describe('aviso do katakana digitado em hiragana', () => {
  it('na palavra sozinha: ぶらじる vale, com aviso', () => {
    expect(confereKana('ぶらじる', 'ブラジル', 'ブラジル')).toBe(true);
    expect(avisoDoKatakana('ぶらじる', 'ブラジル')).toContain('ブラジル se escreve em katakana');
    expect(avisoDoKatakana('ブラジル', 'ブラジル')).toBe('');
    expect(avisoDoKatakana('がくせい', '学生')).toBe('');
  });

  it('na frase, o katakana dentro da peça (ブラジル人) também avisa, no Escrever e no ditado', () => {
    const e = frase('わたしはブラジル人です。');
    const escrever = conferirFrase('わたしはぶらじるじんです', e);
    expect(escrever).not.toBeNull();
    expect(avisoDasFaladas(escrever)).toContain('ブラジル se escreve em katakana');
    const ditado = conferirDitado('わたしはぶらじるじんです', e);
    expect(avisoDasFaladas(ditado)).toContain('ブラジル se escreve em katakana');
    expect(avisoDasFaladas(conferirDitado('わたしはブラジル人です', e))).toBe('');
  });

  it('o errado parecido continua recusado', () => {
    expect(confereKana('ぶらじり', 'ブラジル', 'ブラジル')).toBe(false);
    expect(conferirFrase('わたしはぶらじるです', frase('わたしはブラジル人です。'))).toBeNull();
  });
});
