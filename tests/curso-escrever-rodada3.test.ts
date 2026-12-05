// @vitest-environment node
/**
 * Auditoria dos 5 pilares, terceira rodada (04/12/2026), pilar 4: o Escrever ainda recusava respostas
 * certas (日本へ, 1個, 田中, から, ordem do advérbio, を com o verbo negativo, にじゅっさい) e aceitava o
 * kanji de outra palavra (置きます por 起きます, 始めて por "pela primeira vez", 夫 por "esposa"). O
 * aviso de frase casual errava para os dois lados (かな e って sem aviso, なさい "de amigo").
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { conferirFrase, fraseCasual } from '../src/curso/escrever';
import { exemplosDaUnidade } from '../src/curso/exemplos';
import { conferirDitado } from '../src/curso/exercicios';
import { grafiasDe } from '../src/curso/grafias';

const TODAS = UNIDADES.flatMap(exemplosDaUnidade);
const sem = (s: string) => s.replace(/[。？！、]/gu, '');
function ex(jp: string) {
  const e = TODAS.find((x) => sem(x.jp) === sem(jp));
  if (!e) throw new Error(`exemplo ${jp} sumiu do curso`);
  return e;
}

describe('o Escrever aceita as respostas certas que recusava', () => {
  const certas: [string, string, string][] = [
    ['日本に来たばかりです', '日本へ来たばかりです', '日本 não é palavra de tempo'],
    ['パンを一こください', 'パンを1個ください', 'algarismo e contador em kanji'],
    ['パンを一こください', 'パンを一個ください', 'contador em kanji'],
    ['パンを一こください', 'パンを1こください', 'algarismo'],
    ['わたしははたちです', 'わたしは20歳です', 'vinte anos em algarismo'],
    ['わたしははたちです', 'わたしはにじゅっさいです', 'にじゅっさい'],
    ['わたしははたちです', '20さいです', 'sem わたしは'],
    ['たなかさん、きょう来ないって', '田中さんきょう来ないって', 'sobrenome em kanji'],
    ['たなかさんは来るかな', '田中さんは来るかな', 'sobrenome em kanji'],
    ['東口を出ます', '東口から出ます', 'から com 出る'],
    ['だれにもらいましたか', 'だれからもらいましたか', 'から com もらう'],
    ['すみません、その人はしりません', 'すみません、その人をしりません', 'を com o verbo negativo'],
    ['テレビは見ない', 'テレビを見ない', 'を com o verbo negativo'],
    ['もうごはんを食べましたか', 'ごはんをもう食べましたか', 'advérbio em outro lugar'],
  ];
  for (const [modelo, digitado, porque] of certas)
    it(`${digitado} vale para ${modelo} (${porque})`, () => {
      expect(conferirFrase(digitado, ex(modelo))).not.toBeNull();
    });
});

describe('e continua recusando as erradas', () => {
  const erradas: [string, string, string][] = [
    ['日本に来たばかりです', '日本で来たばかりです', 'で não é destino'],
    ['たなかさんは来るかな', '田中さんを来るかな', 'を com verbo sem objeto'],
    ['わたしははたちです', 'わたしは二十です', '二十 sozinho é o número'],
    ['東口を出ます', '東口に出ます', 'に não troca com を aqui'],
  ];
  for (const [modelo, digitado, porque] of erradas)
    it(`${digitado} não vale para ${modelo} (${porque})`, () => {
      expect(conferirFrase(digitado, ex(modelo))).toBeNull();
    });

  it('o ditado de はたち não aceita にじゅっさい (a pessoa ouviu はたち)', () => {
    const e = ex('わたしははたちです');
    expect(conferirDitado('わたしはにじゅっさいです', e)).toBeNull();
  });
});

describe('o kanji de outra palavra não vale', () => {
  it('おきます de 起きる não aceita 置きます', () => {
    expect(grafiasDe('おきます', 'おきる')).toEqual(['起きます']);
    expect(grafiasDe('おきます', 'おく')).toEqual(['置きます']);
  });
  it('つま, むすこ e はじめて só com o kanji do sentido', () => {
    expect(grafiasDe('つま')).toEqual(['妻']);
    expect(grafiasDe('むすこ')).toEqual(['息子']);
    expect(grafiasDe('はじめて')).toEqual(['初めて']);
  });
  it('a frase com 起きる recusa 置きます', () => {
    const e = TODAS.find((x) => x.pecas.some((p) => p.t === 'おきます' && p.base === 'おきる'));
    if (!e) return;
    const certa = e.pecas.map((p) => (p.t === 'おきます' ? '起きます' : p.t)).join('');
    const errada = e.pecas.map((p) => (p.t === 'おきます' ? '置きます' : p.t)).join('');
    expect(conferirFrase(certa, e)).not.toBeNull();
    expect(conferirFrase(errada, e)).toBeNull();
  });
});

describe('o aviso de frase casual', () => {
  it('かな e って são de amigo', () => {
    expect(fraseCasual(ex('あしたは雨かな'))).toBe(true);
    expect(fraseCasual(ex('たなかさん、きょう来ないって'))).toBe(true);
    expect(fraseCasual(ex('あしたは休みだって'))).toBe(true);
  });
  it('なさい não é de amigo', () => {
    expect(fraseCasual(ex('テキストを開きなさい'))).toBe(false);
    expect(fraseCasual(ex('しゅくだいをしなさい'))).toBe(false);
  });
});
