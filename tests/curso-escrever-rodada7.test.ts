// @vitest-environment node
/**
 * Sétima rodada da auditoria dos 5 pilares (05/12/2026), pilar 4, M8: duas sobras pequenas do Escrever.
 *
 * - `dzu` virava dず: quem escreve づ como dzu (tsudzuku, kodzutsumi, um jeito comum de separar づ de
 *   ず) tinha a palavra recusada. Agora dzu é づ, como du.
 * - 家の広さは大切です era recusado por 家の広さが大切です. Com o nome de qualidade feito com さ (広さ,
 *   さむさ) e um adjetivo no fim, は diz o mesmo que が e é até o mais comum.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { kanaToRomaji, lerRomaji } from '../src/core/kana';
import { conferirFrase } from '../src/curso/escrever';
import { exemplosDaUnidade } from '../src/curso/exemplos';
import { itensAte } from '../src/curso/motor';

const exemplos = UNIDADES.flatMap(exemplosDaUnidade);
const frase = (jp: string) => {
  const e = exemplos.find((x) => x.jp === jp);
  if (!e) throw new Error(`a frase ${jp} sumiu do curso`);
  return e;
};

describe('dzu é づ', () => {
  it('tsudzuku, kodzutsumi e kadzukeru', () => {
    expect(lerRomaji('tsudzuku')).toBe('つづく');
    expect(lerRomaji('kodzutsumi')).toBe('こづつみ');
    expect(lerRomaji('katadzukeru')).toBe('かたづける');
    expect(lerRomaji('mizu')).toBe('みず');
  });

  it('toda palavra do curso com づ passa escrita com dzu', () => {
    const comDzu = [...new Set(itensAte(Infinity).map((i) => i.kana).filter((k): k is string => !!k && /づ/u.test(k)))];
    expect(comDzu.length).toBeGreaterThan(3);
    const recusadas = comDzu.filter((k) => {
      const romaji = k.split('づ').map((t) => kanaToRomaji(t).replace(/'/g, '')).join('dzu');
      return lerRomaji(romaji, (x) => x === k) !== k;
    });
    expect(recusadas).toEqual([]);
  });
});

describe('は no lugar de が com o nome de qualidade em さ', () => {
  it('家の広さは大切です e 冬のさむさはにがてです valem', () => {
    expect(conferirFrase('家の広さは大切です', frase('家の広さが大切です。'))).not.toBeNull();
    expect(conferirFrase('いえのひろさはたいせつです', frase('家の広さが大切です。'))).not.toBeNull();
    expect(conferirFrase('冬のさむさはにがてです', frase('冬のさむさがにがてです。'))).not.toBeNull();
  });
  it('outra partícula continua errada', () => {
    expect(conferirFrase('家の広さを大切です', frase('家の広さが大切です。'))).toBeNull();
    expect(conferirFrase('家の広さで大切です', frase('家の広さが大切です。'))).toBeNull();
  });
});
