// @vitest-environment node
/**
 * O hífen no romaji (auditoria dos 5 pilares, rodada 6, pilar 1, M9). Ele virava sempre ー, e
 * `kin-youbi` dava きんーようび. Agora o hífen depois de vogal é a vogal longa, como no teclado
 * japonês (ke-ki é けーき, ko-hi- é こーひー); depois de consoante (kin-youbi, shin-ya) ele só separa,
 * como o apóstrofo de kin'youbi.
 */
import { describe, expect, it } from 'vitest';
import { kanaToRomaji, kataToHira, lerRomaji } from '../src/core/kana';
import { itensAte } from '../src/curso/motor';

const kanas = [...new Set(itensAte(Infinity).map((i) => i.kana).filter((k): k is string => !!k))];

describe('o hífen no romaji', () => {
  it('separa depois de consoante e alonga depois de vogal', () => {
    expect(lerRomaji('kin-youbi')).toBe('きんようび');
    expect(lerRomaji('shin-ya')).toBe('しんや');
    expect(lerRomaji('kin-en', (k) => k === 'きんえん')).toBe('きんえん');
    expect(lerRomaji('ke-ki')).toBe('けーき');
    expect(lerRomaji('ko-hi-')).toBe('こーひー');
    expect(lerRomaji('ha-i')).toBe('はーい');
  });

  it('toda palavra do curso com ん antes de vogal ou y passa com o hífen no lugar do apóstrofo', () => {
    const casos = kanas.filter((k) => kanaToRomaji(k).includes("'"));
    expect(casos.length).toBeGreaterThan(10);
    const recusadas = casos.filter((k) => lerRomaji(kanaToRomaji(k).replace(/'/g, '-'), (x) => x === kataToHira(k)) !== kataToHira(k));
    expect(recusadas).toEqual([]);
  });

  it('toda palavra do curso com ー passa com o hífen', () => {
    const casos = kanas.filter((k) => k.includes('ー'));
    expect(casos.length).toBeGreaterThan(10);
    const romaji = (k: string) => kanaToRomaji(k.replace(/ー/g, '#')).replace(/'/g, '').replace(/#/g, '-');
    const recusadas = casos.filter((k) => lerRomaji(romaji(k), (x) => x === kataToHira(k)) !== kataToHira(k));
    expect(recusadas).toEqual([]);
  });
});
