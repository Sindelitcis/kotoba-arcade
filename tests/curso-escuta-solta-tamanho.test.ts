// @vitest-environment node
/**
 * Rodada 8, pilar 4, M3: a escuta solta (a frase só no áudio, quatro sentidos em português) tinha
 * atalho pelo tamanho das opções: no simulado a 2ª mais longa acertava 44% e, na prova da unidade e
 * no acumulado, a 2ª mais curta acertava 35% a 41% (acaso 25%).
 *
 * A medida é a do `curso-prova-tamanho`: ordenar as opções pelo tamanho e marcar a de uma posição (o
 * empate divide). Em todas as unidades e com várias sementes, nenhuma posição passa do acaso + 10.
 */
import { describe, expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { seededRng } from '../src/core/rng';
import { montarProva, novaSemente, type Questao } from '../src/curso/prova';

vi.setConfig({ testTimeout: 900_000 });

const tamanho = (s: string) => [...s].length;
function acertoDaPosicao(q: Questao, r: number): number {
  const c = tamanho(q.certa);
  const menores = q.opcoes.filter((o) => tamanho(o) < c).length;
  const iguais = q.opcoes.filter((o) => tamanho(o) === c).length;
  return r >= menores && r < menores + iguais ? 1 / iguais : 0;
}

const grupos = new Map<string, Questao[]>();
for (const u of UNIDADES)
  for (let i = 0; i < (u.revisao ? 40 : 10); i++)
    for (const q of montarProva(u, novaSemente(seededRng(700 + i))).questoes) {
      if (q.tipo !== 'escuta' || q.opcoes.length < 2) continue;
      const g = `${u.revisao ? 'simulado' : q.secao === 'acumulado' ? 'acumulado' : 'unidade'}, escuta`;
      grupos.set(g, [...(grupos.get(g) ?? []), q]);
    }

describe('a escuta solta não se resolve pelo tamanho das opções', () => {
  it('há escutas soltas nos três lugares', () => {
    for (const g of ['simulado, escuta', 'acumulado, escuta', 'unidade, escuta']) expect(grupos.get(g)?.length ?? 0, g).toBeGreaterThan(100);
  });

  it('em cada lugar, nenhuma posição pelo tamanho acerta mais que o acaso + 10 pontos', () => {
    const acima: string[] = [];
    const todas: string[] = [];
    for (const [g, qs] of grupos) {
      const n = qs[0]!.opcoes.length;
      const taxas = Array.from({ length: n }, (_, r) => qs.reduce((t, q) => t + acertoDaPosicao(q, r), 0) / qs.length);
      todas.push(`${g} (n = ${qs.length}): ${taxas.map((a) => (100 * a).toFixed(0)).join('/')}`);
      taxas.forEach((a, r) => {
        if (a > 1 / n + 0.1) acima.push(`${g}, posição ${r} de ${n}: ${(100 * a).toFixed(1)}%`);
      });
    }
    console.log(todas.join('\n'));
    expect(acima, acima.join('\n')).toEqual([]);
  });
});
