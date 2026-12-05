// @vitest-environment node
/**
 * Sexta rodada da auditoria dos 5 pilares (05/12/2026), pilar 4: o Escrever aceitava 偽客 por さくら.
 * 偽客 é a "sakura" de golpe (o cliente falso), não a cerejeira; quem escolhia esse kanji no teclado
 * escrevia outra palavra e ganhava o ponto.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { conferirFrase } from '../src/curso/escrever';
import { exemplosDaUnidade } from '../src/curso/exemplos';
import { grafiasDe } from '../src/curso/grafias';

const e = UNIDADES.flatMap(exemplosDaUnidade).find((x) => x.jp.replace(/[。]/gu, '') === 'さくらがさいたばかりです' || x.kana.replace(/[。]/gu, '') === 'さくらがさいたばかりです');

describe('さくら só com o kanji da cerejeira', () => {
  it('as grafias de さくら são 桜 e 櫻, sem 偽客', () => {
    expect(grafiasDe('さくら')).not.toContain('偽客');
    expect(grafiasDe('さくら')).toContain('桜');
  });
  it('o Escrever aceita 桜がさいたばかりです e recusa 偽客がさいたばかりです', () => {
    expect(e, 'a frase das cerejeiras sumiu do curso').toBeDefined();
    expect(conferirFrase('桜がさいたばかりです', e!)).not.toBeNull();
    expect(conferirFrase('偽客がさいたばかりです', e!)).toBeNull();
  });
});
