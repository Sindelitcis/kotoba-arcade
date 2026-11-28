import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { explicacaoDoKanji } from '../src/curso/cartoes';
import { blocosDa } from '../src/curso/motor';

// Relatório do aluno do zero: leituras fora de ordem ou sem aviso.
describe('ordem e aviso das leituras do kanji', () => {
  it('a segunda leitura de um kanji na unidade vem depois da primeira (日 = にち antes de 日 = び)', () => {
    for (const u of UNIDADES) {
      const ordem = blocosDa(u).flatMap((b) => (b.tipo === 'kanji' ? b.kanji : []));
      for (const k of new Set(u.kanji.map((x) => x.k))) {
        const nosDados = u.kanji.filter((x) => x.k === k).map((x) => x.leitura);
        const naTela = ordem.filter((x) => x.k === k).map((x) => x.leitura);
        expect(naTela, `${u.id} ${k}`).toEqual(nosDados);
      }
    }
    const u3 = UNIDADES.find((u) => u.id === 'a1-03')!;
    const dias = blocosDa(u3).flatMap((b) => (b.tipo === 'kanji' ? b.kanji : [])).filter((k) => k.k === '日');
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
