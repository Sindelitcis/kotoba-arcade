import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { cartaoDaPalavra, cartaoDaPalavraComKanji, explicacaoDoKanji } from '../src/curso/cartoes';
import { blocosDa, cartaDaPalavra, itensDoBloco, kanjiDoBloco } from '../src/curso/motor';

// Relatório do aluno do zero: leituras fora de ordem ou sem aviso.
describe('ordem e aviso das leituras do kanji', () => {
  it('a segunda leitura de um kanji na unidade vem depois da primeira (日 = にち antes de 日 = び)', () => {
    for (const u of UNIDADES) {
      const ordem = blocosDa(u).flatMap(kanjiDoBloco);
      for (const k of new Set(u.kanji.map((x) => x.k))) {
        const nosDados = u.kanji.filter((x) => x.k === k).map((x) => x.leitura);
        const naTela = ordem.filter((x) => x.k === k).map((x) => x.leitura);
        expect(naTela, `${u.id} ${k}`).toEqual(nosDados);
      }
    }
    const u3 = UNIDADES.find((u) => u.id === 'a1-03')!;
    const dias = blocosDa(u3).flatMap(kanjiDoBloco).filter((k) => k.k === '日');
    expect(dias.map((k) => k.leitura)).toEqual(['にち', 'び']);
  });

  it('o kanji que "sozinho se lê" avisa da palavra da mesma unidade com outra leitura (一 e 一つ)', () => {
    const u2 = UNIDADES.find((u) => u.id === 'a1-02')!;
    const um = u2.kanji.find((k) => k.k === '一')!;
    expect(explicacaoDoKanji(um)).toContain('一つ (ひとつ), com outra leitura');
    // O aviso não repete leitura que o cartão já explica (火曜日 é び, igual a 月曜日).
    const nichi = UNIDADES.find((u) => u.id === 'a1-03')!.kanji.find((k) => k.k === '日' && k.leitura === 'にち')!;
    expect(explicacaoDoKanji(nichi)).not.toContain('火曜日');
  });

  it('a nota de uma palavra não dá a outra palavra da mesma unidade com leitura diferente (何人 é なにじん na unidade 1)', () => {
    const erradas: string[] = [];
    for (const u of UNIDADES) {
      const kana = new Map(palavrasDa(u).map((p) => [p.jp, p.kana]));
      for (const p of palavrasDa(u))
        for (const m of (p.nota ?? '').matchAll(/([一-鿿々ぁ-んァ-ヶー]+) \(([ぁ-んァ-ヶー]+)\)/gu)) {
          const [, jp, leitura] = m as unknown as [string, string, string];
          const certa = kana.get(jp);
          if (certa && certa !== leitura && !p.nota?.includes('unidade')) erradas.push(`${u.id} ${p.jp}: ${jp} (${leitura}), mas é ${certa}`);
        }
    }
    expect(erradas).toEqual([]);
  });
});

// Relatório do aluno do zero: 一 aparecia como palavra (いち) e logo depois como kanji (いち), igual.
describe('número que é palavra e kanji', () => {
  it('o kanji que é a própria palavra, com a mesma leitura, entra no cartão dela e não ganha parte de kanji', () => {
    const u2 = UNIDADES.find((u) => u.id === 'a1-02')!;
    const bs = blocosDa(u2);
    const doKanji = bs.flatMap((b) => (b.tipo === 'kanji' ? b.kanji.map((k) => k.k) : []));
    for (const n of ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '百', '千']) expect(doKanji, n).not.toContain(n);
    const comUm = bs.find((b) => b.tipo === 'palavras' && b.palavras.some((p) => p.jp === '一'))!;
    expect(kanjiDoBloco(comUm).map((k) => k.k)).toContain('一');
    // A prática cobra a palavra e a leitura do kanji.
    expect(itensDoBloco(comUm).map((i) => i.id)).toEqual(expect.arrayContaining(['w:一', 'k:一:いち']));
    const um = palavrasDa(u2).find((p) => p.jp === '一')!;
    const cartao = cartaoDaPalavraComKanji(cartaoDaPalavra(um), u2.kanji.find((k) => k.k === '一')!, u2.id);
    expect(cartao.chaves).toEqual([cartaDaPalavra(um), 'curso:a1-02:一:いち']);
    expect(cartao.explicacao).toContain('一つ (ひとつ)');
  });

  it('kanji com outra leitura que a palavra sozinha continua com cartão próprio (人 じん em 日本人)', () => {
    const u1 = UNIDADES.find((u) => u.id === 'a1-01')!;
    const doKanji = blocosDa(u1).flatMap((b) => (b.tipo === 'kanji' ? b.kanji.map((k) => k.k + k.leitura) : []));
    expect(doKanji).toContain('人じん');
  });
});
