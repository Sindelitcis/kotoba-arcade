// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { REGRAS } from '../src/content/curso/regras';
import { exemplosDoPonto } from '../src/curso/exemplos';

const unidade = (id: string) => UNIDADES.find((u) => u.id === id)!;
const palavra = (id: string, jp: string) => palavrasDa(unidade(id)).find((p) => p.jp === jp);

// Auditoria dos 5 pilares (03/12/2026). Cada caso é uma lacuna que os relatórios acharam.
describe('auditoria dos 5 pilares: progressão e dúvidas', () => {
  // Pilar 3, L17: こんにちは, おはよう e さようなら não estavam no curso (só na Jornada).
  it('os cumprimentos do dia são ensinados na unidade 1, com quando e com quem', () => {
    const u = unidade('a1-01');
    expect(u.gramatica).toContain('aisatsu');
    for (const jp of ['おはようございます', 'こんにちは', 'こんばんは', 'おやすみなさい', 'さようなら', 'ありがとうございます', 'すみません']) {
      const p = palavra('a1-01', jp);
      expect(p, jp).toBeDefined();
      expect(p!.nota, jp).toBeTruthy();
    }
    expect(REGRAS.aisatsu!.regra).toMatch(/は de こんにちは e こんばんは se fala わ/);
    expect(exemplosDoPonto('aisatsu').length).toBeGreaterThanOrEqual(4);
  });

  it('os de casa (sair, voltar, desculpa, obrigado entre próximos) vêm com a família, na unidade 9', () => {
    expect(unidade('a1-09').gramatica).toContain('aisatsu-ie');
    for (const jp of ['いってきます', 'いってらっしゃい', 'ただいま', 'おかえりなさい', 'ごめんなさい', 'ありがとう']) expect(palavra('a1-09', jp)?.nota, jp).toBeTruthy();
    for (const par of ['いってらっしゃい', 'おかえりなさい', 'いただきます']) expect(REGRAS['aisatsu-ie']!.regra).toContain(par);
  });
});
