import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { figuraDoCurso, imagemDoCurso, MESMA_FIGURA, primeiroSentido } from '../src/curso/figura';
import { temFigura } from '../src/core/figuras';

const palavra = (jp: string) => UNIDADES.flatMap(palavrasDa).find((p) => p.jp === jp)!;

describe('figura no cartão de vocabulário', () => {
  it('acha pela escrita, ou pelo kana com o mesmo sentido', () => {
    expect(figuraDoCurso(palavra('学生'))?.img).toBe('gakusei');
    expect(figuraDoCurso(palavra('ねこ'))?.word.jp).toBe('猫');
    expect(figuraDoCurso(palavra('おちゃ'))?.img).toBe('ocha');
  });

  // あめ é chuva no curso; a outra figura de あめ no site é 飴, bala.
  it('o mesmo kana com outro sentido não vira figura', () => {
    expect(figuraDoCurso(palavra('雨'))?.img).toBe('ame-furu');
    expect(figuraDoCurso({ jp: 'あめ', kana: 'あめ', pt: 'chuva' }, (i) => i !== 'ame-furu')?.word.jp).not.toBe('飴');
  });

  // O aluno do zero: só umas 55 palavras tinham figura. お水 não achava a de 水, nem おべんとう a de お弁当.
  it('o お e o ご de educação não separam a palavra da figura, e qualquer sentido em comum vale', () => {
    expect(figuraDoCurso(palavra('お水'))?.img).toBe('mizu');
    expect(figuraDoCurso(palavra('おべんとう'))?.img).toBe('bento');
  });

  it('palavra que é outro nome da mesma coisa usa a figura dela, e toda imagem dessas existe', () => {
    const doCurso = new Set(UNIDADES.flatMap(palavrasDa).map((p) => p.jp));
    for (const [jp, img] of Object.entries(MESMA_FIGURA)) {
      expect(doCurso.has(jp), jp).toBe(true);
      expect(temFigura(img), img).toBe(true);
    }
    expect(imagemDoCurso(palavra('おまわりさん'), temFigura)).toBe('keisatsukan');
    expect(imagemDoCurso(palavra('駅'), temFigura)).toBe('eki');
  });

  it('o primeiro sentido tira o detalhe', () => {
    expect(primeiroSentido('chá (verde)')).toBe('chá');
    expect(primeiroSentido('ouvir; perguntar')).toBe('ouvir');
    expect(primeiroSentido('bolsa, mochila')).toBe('bolsa');
  });

  it('boa parte do vocabulário concreto do A1 tem figura, e toda figura achada existe no site', () => {
    const achadas = UNIDADES.flatMap(palavrasDa).map((p) => figuraDoCurso(p, temFigura)).filter(Boolean);
    expect(achadas.length).toBeGreaterThanOrEqual(230);
    for (const f of achadas) expect(temFigura(f!.img), f!.img).toBe(true);
  });
});
