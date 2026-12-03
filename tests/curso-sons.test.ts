import { describe, expect, it } from 'vitest';
import { seededRng } from '../src/core/rng';
import { palavrasDosSons, perguntasDosPares, SONS_TROCADOS } from '../src/curso/sons';

describe('Módulo 0: sons que o brasileiro troca', () => {
  it('cobre a vogal longa, o っ, o ん, o e/o no fim e o つ, com ao menos dois pares cada', () => {
    expect(SONS_TROCADOS.map((s) => s.id)).toEqual(['longa', 'tsu-pequeno', 'n', 'e-o-final', 'r-inicial', 'tsu']);
    for (const s of SONS_TROCADOS) {
      expect(s.pares.length, s.id).toBeGreaterThanOrEqual(2);
      expect(s.explica.length, s.id).toBeGreaterThan(40);
    }
  });

  it('cada par é de duas palavras diferentes, só em hiragana, com tradução', () => {
    for (const s of SONS_TROCADOS)
      for (const [a, b] of s.pares) {
        expect(a.kana, s.id).not.toBe(b.kana);
        for (const w of [a, b]) {
          expect(w.kana).toMatch(/^[ぁ-ゖー]+$/u);
          expect(w.pt.length).toBeGreaterThan(1);
        }
      }
    const todas = palavrasDosSons().map((w) => w.kana);
    expect(new Set(todas).size).toBe(todas.length);
  });

  it('o par muda só no som da lição', () => {
    const conta = (kana: string, c: string) => [...kana].filter((x) => x === c).length;
    for (const [a, b] of SONS_TROCADOS.find((s) => s.id === 'tsu-pequeno')!.pares) expect(conta(b.kana, 'っ') - conta(a.kana, 'っ')).toBe(1);
    for (const [a, b] of SONS_TROCADOS.find((s) => s.id === 'longa')!.pares) expect(b.kana.length - a.kana.length).toBe(1);
    for (const [a, b] of SONS_TROCADOS.find((s) => s.id === 'n')!.pares) expect(conta(b.kana, 'ん') - conta(a.kana, 'ん')).toBe(1);
    for (const [a, b] of [...SONS_TROCADOS.find((s) => s.id === 'e-o-final')!.pares, ...SONS_TROCADOS.find((s) => s.id === 'r-inicial')!.pares, ...SONS_TROCADOS.find((s) => s.id === 'tsu')!.pares]) {
      expect(a.kana.length).toBe(b.kana.length);
      expect([...a.kana].filter((x, i) => x !== b.kana[i]).length).toBe(1);
    }
  });

  // Re-revisão de 02/12: faltavam o R no começo da palavra (ラーメン como "hamen") e o "tchi" do て no fim.
  it('tem o R do começo (れい × へい) e o て do fim (まち × まて)', () => {
    const pares = SONS_TROCADOS.flatMap((s) => s.pares.map(([a, b]) => `${a.kana}/${b.kana}`));
    expect(pares).toContain('れい/へい');
    expect(pares).toContain('まち/まて');
  });

  it('o treino toca cada par uma vez, com a certa entre as duas opções, sem o mesmo som em seguida', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const qs = perguntasDosPares(seededRng(seed));
      expect(qs.length).toBe(SONS_TROCADOS.reduce((n, s) => n + s.pares.length, 0));
      for (const q of qs) expect(q.opcoes.map((o) => o.kana)).toContain(q.certa.kana);
      for (let i = 1; i < qs.length; i++) {
        // Só pode repetir o som quando não sobrou outro.
        if (qs[i]!.som.id === qs[i - 1]!.som.id) expect(qs.slice(i).every((q) => q.som.id === qs[i]!.som.id)).toBe(true);
      }
    }
  });
});
