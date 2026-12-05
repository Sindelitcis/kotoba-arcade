// @vitest-environment node
/**
 * Terceira rodada da auditoria dos 5 pilares (04/12/2026), pilar 4: a escuta da prova se resolvia
 * pegando uma palavra só (as erradas eram frases sorteadas: 87% na prova de unidade, 100% no
 * simulado), e no simulado a certa era a mais longa em 58% das vezes (o acaso daria 25%).
 */
import { describe, expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { resolvePorUmaPalavra } from '../src/curso/motor';
import { montarProva, type QuestaoDeFrase } from '../src/curso/prova';

vi.setConfig({ testTimeout: 180_000 });

const sementes = ['AQKQ', 'BTKQ', 'CWKQ', 'D2KQ'];

function medir(simulado: boolean) {
  let n = 0;
  let porUma = 0;
  let longa = 0;
  let curta = 0;
  for (const u of UNIDADES.filter((x) => !!x.revisao === simulado))
    for (const s of sementes)
      for (const q of montarProva(u, s).questoes) {
        if (q.tipo !== 'escuta') continue;
        const e = (q as QuestaoDeFrase).frase;
        n++;
        if (resolvePorUmaPalavra({ exemplo: e, opcoes: q.opcoes })) porUma++;
        const outras = q.opcoes.filter((o) => o !== q.certa).map((o) => o.length);
        if (q.certa.length > Math.max(...outras)) longa++;
        if (q.certa.length < Math.min(...outras)) curta++;
      }
  return { n, porUma: porUma / n, longa: longa / n, curta: curta / n };
}

describe('a escuta da prova não se resolve por atalho', () => {
  // Medido em 04/12/2026: uma palavra só resolvia 90% (agora 43%); a mais longa, 23% (o acaso é 25%).
  // O que sobra é o banco: não há frase vista com aquela palavra para servir de errada.
  it('prova de unidade: uma palavra só resolve menos de um quinto, e a mais longa ou a mais curta ficam perto do acaso', () => {
    const m = medir(false);
    expect(m.n).toBeGreaterThan(100);
    // Quarta rodada (05/12/2026): com as erradas feitas da própria frase, 15%.
    expect(m.porUma).toBeLessThan(0.2);
    expect(m.longa).toBeLessThan(0.33);
    expect(m.curta).toBeLessThan(0.33);
  });

  // Simulado: uma palavra só resolvia 99% (agora 55%), e a mais longa era a certa em 59% (agora 30%).
  it('simulado: a certa não é a mais longa mais do que o acaso deixaria, e uma palavra só resolve bem menos', () => {
    const m = medir(true);
    expect(m.n).toBeGreaterThan(10);
    expect(m.porUma).toBeLessThanOrEqual(0.25);
    expect(m.longa).toBeLessThan(0.36);
    expect(m.curta).toBeLessThan(0.36);
  });
});
