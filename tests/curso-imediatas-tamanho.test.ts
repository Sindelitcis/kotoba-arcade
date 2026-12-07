import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { escutaDa } from '../src/curso/partes-novas';

// P4-M4 (rodada 7 do pilar 4, 05/12/2026): nas respostas imediatas das partes, a certa era a mais
// longa em 47,4% das 78 imediatas (acaso 33%). A tela mostra as 3 respostas fixas, só embaralhadas,
// então a medida não depende da semente. Quem marca sempre a mais longa, a mais curta ou a do meio
// acerta no máximo o acaso + 10 pontos.
const tam = (jp: string) => jp.replace(/[。？！、]/gu, '').length;

function posicoes() {
  let n = 0;
  const soma = { longa: 0, curta: 0, meio: 0 };
  for (const u of UNIDADES)
    for (const i of escutaDa(u)?.imediatas ?? []) {
      if (i.respostas.length !== 3) continue;
      n++;
      const ts = i.respostas.map((r) => tam(r.jp));
      const c = ts[0]!;
      const max = Math.max(...ts);
      const min = Math.min(...ts);
      const ordenados = [...ts].sort((a, b) => a - b);
      const meio = ordenados[1]!;
      const empate = (v: number) => ts.filter((t) => t === v).length;
      if (c === max) soma.longa += 1 / empate(max);
      if (c === min) soma.curta += 1 / empate(min);
      if (c === meio && max !== min) soma.meio += 1 / empate(meio);
    }
  return { n, longa: soma.longa / n, curta: soma.curta / n, meio: soma.meio / n };
}

describe('respostas imediatas sem atalho pelo tamanho', () => {
  it('a mais longa, a mais curta e a do meio acertam no máximo o acaso + 10 pontos', () => {
    const p = posicoes();
    expect(p.n).toBeGreaterThan(70);
    const teto = 1 / 3 + 0.1;
    expect(p.longa, 'a mais longa').toBeLessThanOrEqual(teto);
    expect(p.curta, 'a mais curta').toBeLessThanOrEqual(teto);
    expect(p.meio, 'a do meio').toBeLessThanOrEqual(teto);
  });
});
