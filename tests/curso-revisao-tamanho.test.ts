// @vitest-environment node
/**
 * Depois da sexta rodada da auditoria (05/12/2026), pilar 4: na revisão (`montarPergunta`), na
 * pergunta do português para a palavra japonesa, a opção mais curta acertava 63% com 2 opções, 43% com
 * 3 e 33% com 4 (acaso 50%, 33% e 25%). A revisão dá a nota da carta no FSRS: quem marcava a palavra
 * mais curta sem saber japonês subia a carta.
 *
 * A medida: ordenar as opções pelo tamanho e marcar a de uma posição (a mais curta, a mais longa e as
 * do meio), com o empate dividido. Nenhuma passa do acaso mais 10 pontos, nas duas direções, em todas
 * as cartas de todas as unidades e com 2, 3 e 4 opções.
 */
import { describe, expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import type { CardState } from '../src/core/srs';
import { seededRng } from '../src/core/rng';
import { itensAte, montarPergunta, type Pergunta } from '../src/curso/motor';

vi.setConfig({ testTimeout: 900_000 });

const tamanho = (s: string) => [...s].length;
function acertoDaPosicao(p: Pergunta, r: number): number {
  const c = tamanho(p.certa);
  const menores = p.opcoes.filter((o) => tamanho(o) < c).length;
  const iguais = p.opcoes.filter((o) => tamanho(o) === c).length;
  return r >= menores && r < menores + iguais ? 1 / iguais : 0;
}

/** Por direção e número de opções: quantas perguntas e o acerto de cada posição pelo tamanho. */
const medida = new Map<string, { n: number; pos: number[] }>();
const rng = seededRng(11);
for (const u of UNIDADES) {
  if (u.revisao) continue;
  const ate = itensAte(u.ordem);
  const antes = new Set(itensAte(u.ordem - 1).map((i) => i.id));
  const daUnidade = ate.filter((i) => !antes.has(i.id));
  // Todas as cartas até a unidade já vistas: as erradas podem vir de qualquer uma.
  const cards = Object.fromEntries(ate.map((i) => [i.carta, {} as CardState]));
  for (const item of daUnidade)
    for (const inversa of [false, true]) {
      if (inversa && item.tipo !== 'palavra') continue;
      for (const n of [2, 3, 4]) {
        const p = montarPergunta(item, daUnidade, ate, cards, n, rng, { inversa });
        const k = p.opcoes.length;
        if (k < 2) continue;
        const chave = `${inversa ? 'português → japonês' : 'japonês → português'}, ${item.tipo}, ${k} opções`;
        const m = medida.get(chave) ?? { n: 0, pos: Array<number>(k).fill(0) };
        m.n++;
        for (let r = 0; r < k; r++) m.pos[r]! += acertoDaPosicao(p, r);
        medida.set(chave, m);
      }
    }
}

describe('a revisão não se resolve pelo tamanho das opções', () => {
  it('há perguntas nas duas direções com 2, 3 e 4 opções', () => {
    for (const d of ['português → japonês', 'japonês → português']) for (const k of [2, 3, 4]) expect(medida.get(`${d}, palavra, ${k} opções`)?.n ?? 0).toBeGreaterThan(500);
  });
  it('nenhuma posição pelo tamanho acerta mais que o acaso + 10 pontos (a mais curta na inversa: 63%, 43% e 33%)', () => {
    const acima: string[] = [];
    for (const [chave, m] of medida) {
      if (m.n < 100) continue;
      const k = m.pos.length;
      m.pos.forEach((a, r) => {
        if (a / m.n > 1 / k + 0.1) acima.push(`${chave}: posição ${r} acerta ${((100 * a) / m.n).toFixed(1)}% (acaso ${(100 / k).toFixed(0)}%)`);
      });
    }
    expect(acima).toEqual([]);
  });
});
