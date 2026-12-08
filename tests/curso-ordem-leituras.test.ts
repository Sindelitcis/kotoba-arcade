import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { cartaoDaPalavra, cartaoDaPalavraComKanji, explicacaoDoKanji, historiaDoKanji, textoDoKanji } from '../src/curso/cartoes';
import { kanjiAte } from '../src/curso/exemplos';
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
    expect(explicacaoDoKanji(um)).toContain('em 一つ, com outra leitura');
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
    expect(cartao.explicacao).toContain('一つ, com outra leitura');
    // A furigana do 一つ vem da lista de leituras do cartão.
    expect(cartao.leituras?.['一つ']).toBe('ひとつ');
  });

  it('kanji com outra leitura que a palavra sozinha continua com cartão próprio (人 じん em 日本人)', () => {
    const u1 = UNIDADES.find((u) => u.id === 'a1-01')!;
    const doKanji = blocosDa(u1).flatMap((b) => (b.tipo === 'kanji' ? b.kanji.map((k) => k.k + k.leitura) : []));
    expect(doKanji).toContain('人じん');
  });
});

// Relatório do aluno do zero: o cartão de kanji vinha carregado, sem a historinha do Kanji em peças.
describe('cartão do kanji em duas camadas', () => {
  const doKanji = (u: string, k: string, leitura?: string) => UNIDADES.find((x) => x.id === u)!.kanji.find((x) => x.k === k && (!leitura || x.leitura === leitura))!;

  it('na frente, a leitura de agora; o que já foi visto e o que vem depois ficam em "ver mais"', () => {
    const kin = textoDoKanji(doKanji('a1-03', '金', 'きん'));
    expect(kin.explicacao).toContain('きん');
    expect(kin.explicacao).not.toContain('Mais adiante');
    expect(kin.mais).toMatch(/Mais adiante, 金 também se lê かね/);
    const mizu = textoDoKanji(doKanji('a1-04', '水', 'みず'));
    expect(mizu.explicacao).not.toContain('Você já viu');
    expect(mizu.mais).toContain('Você já viu');
  });

  it('a historinha do Kanji em peças entra na primeira vez do kanji, só com kanji já ensinados', () => {
    expect(historiaDoKanji(doKanji('a1-01', '生'))).toMatch(/plantinha/);
    expect(textoDoKanji(doKanji('a1-01', '生')).explicacao).toMatch(/plantinha/);
    // 人 = ひと é a segunda vez do 人: a história já veio no primeiro cartão.
    expect(historiaDoKanji(doKanji('a1-04', '人', 'ひと'))).toBeUndefined();
    for (const u of UNIDADES)
      for (const k of u.kanji) {
        const h = historiaDoKanji(k);
        if (!h) continue;
        const ensinados = kanjiAte(u.ordem - 1);
        for (const c of h.match(/[一-鿿々]/gu) ?? []) expect(c === k.k || ensinados.has(c), `${u.id} ${k.k}: ${c}`).toBe(true);
      }
  });

  // O terceiro aluno: o cartão de 分 vinha sem historinha (分 não está no Kanji em peças).
  it('todo kanji tem historinha na primeira vez que aparece', () => {
    const vistos = new Set<string>();
    const faltam: string[] = [];
    for (const u of [...UNIDADES].sort((a, b) => a.ordem - b.ordem))
      for (const k of u.kanji) {
        if (vistos.has(k.k)) continue;
        vistos.add(k.k);
        if (!historiaDoKanji(k)) faltam.push(`${u.id} ${k.k}`);
      }
    expect(faltam).toEqual([]);
  });

  // O aluno do zero, segunda rodada: a historinha inteira sumia porque citava uma peça ainda não vista.
  it('peça ainda não ensinada sai do parêntese, e a historinha fica', () => {
    for (const [u, k] of [['a1-01', '本'], ['a1-06', '名'], ['a1-06', '前'], ['a1-01', '学'], ['a1-01', '語'], ['a1-05', '会']] as const) {
      const h = historiaDoKanji(doKanji(u, k));
      expect(h, k).toBeTruthy();
      expect(h, k).not.toMatch(/\(\s*\)|\s{2}/);
    }
    expect(historiaDoKanji(doKanji('a1-01', '本'))).toMatch(/^Uma árvore com uma marca/);
  });

  it('a palavra citada não leva a leitura entre parênteses: a furigana já mostra', () => {
    for (const u of UNIDADES)
      for (const k of u.kanji) {
        const { explicacao, mais } = textoDoKanji(k);
        for (const t of [explicacao, mais ?? '']) for (const p of palavrasDa(u)) if (p.jp !== p.kana) expect(t, `${u.id} ${k.k}`).not.toContain(`${p.jp} (${p.kana})`);
      }
  });
});
