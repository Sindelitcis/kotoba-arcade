// @vitest-environment node
/**
 * Melhorias de 05/12/2026, P4-M4 (auditoria, rodada 7, pilar 4, M4): sobravam atalhos de tamanho nas
 * provas. A mais curta acertava 43% no vocabulário do simulado, 40% no completar, 38% na leitura do
 * kanji, 34% a 36% no vocabulário, no acumulado e na forma da prova da unidade (acaso 25%), e a "do
 * meio" acertava 42,9% na conversa do simulado (acaso 33%).
 *
 * A medida: ordenar as opções pelo tamanho e marcar a de uma posição (a mais curta, as do meio, a mais
 * longa; o empate divide), e a "do meio" pela distância de edição em palavras (a da auditoria). Em
 * cada lugar, nenhuma acerta mais que o acaso + 10 pontos. Na escuta solta do simulado, a do meio fica
 * no acaso + 5 (pedido da frente conteudo, para caber escuta nova sem passar do limite).
 */
import { describe, expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { seededRng } from '../src/core/rng';
import { deProducao, montarProva, novaSemente, type Prova, type Questao } from '../src/curso/prova';

vi.setConfig({ testTimeout: 900_000 });

const tamanho = (s: string) => [...s].length;
function acertoDaPosicao(q: Questao, r: number): number {
  const c = tamanho(q.certa);
  const menores = q.opcoes.filter((o) => tamanho(o) < c).length;
  const iguais = q.opcoes.filter((o) => tamanho(o) === c).length;
  return r >= menores && r < menores + iguais ? 1 / iguais : 0;
}
const palavras = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/u).filter(Boolean);
function distancia(a: readonly string[], b: readonly string[]): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length]![b.length]!;
}
function acertoDoMeio(q: Questao): number {
  const ws = q.opcoes.map(palavras);
  const s = ws.map((a, i) => ws.reduce((t, b, j) => t + (i === j ? 0 : distancia(a, b)), 0));
  const min = Math.min(...s);
  const ganham = q.opcoes.filter((_, i) => s[i] === min);
  return ganham.includes(q.certa) ? 1 / ganham.length : 0;
}

const provas: Prova[] = [];
for (const u of UNIDADES) for (let i = 0; i < (u.revisao ? 40 : 8); i++) provas.push(montarProva(u, novaSemente(seededRng(300 + i))));

/** O lugar da questão, como na tabela da auditoria. */
function lugarDe(p: Prova, q: Questao): string | undefined {
  if (deProducao(q) || q.opcoes.length < 2) return undefined;
  const onde = p.unidade.revisao ? 'simulado' : q.secao === 'acumulado' ? 'acumulado' : 'unidade';
  // Os lugares da tabela da auditoria. A escuta de frase solta (erradas feitas da própria frase, em
  // erradasSemCentro) fica no curso-escuta-centro e no curso-escuta-atalhos.
  if (q.tipo === 'significado' || q.tipo === 'palavra' || q.tipo === 'leitura' || q.tipo === 'completar' || q.tipo === 'forma' || q.tipo === 'conversa' || q.tipo === 'imediata')
    return `${onde}, ${q.tipo}`;
  return undefined;
}

const grupos = new Map<string, Questao[]>();
for (const p of provas)
  for (const q of p.questoes) {
    const g = lugarDe(p, q);
    if (g) grupos.set(g, [...(grupos.get(g) ?? []), q]);
  }

describe('as provas não se resolvem pelo tamanho das opções nem pela do meio', () => {
  it('em cada lugar, a mais curta, as do meio e a mais longa acertam no máximo o acaso + 10 pontos', () => {
    const acima: string[] = [];
    for (const [g, qs] of grupos) {
      if (qs.length < 30) continue;
      const n = qs[0]!.opcoes.length;
      for (let r = 0; r < n; r++) {
        const a = qs.reduce((t, q) => t + acertoDaPosicao(q, r), 0) / qs.length;
        if (a > 1 / n + 0.1) acima.push(`${g}, posição ${r} de ${n}: ${(100 * a).toFixed(1)}% (n = ${qs.length})`);
      }
    }
    expect(acima, acima.join('\n')).toEqual([]);
  });

  it('em cada lugar, a do meio (pelas palavras) acerta no máximo o acaso + 10 pontos', () => {
    const acima: string[] = [];
    for (const [g, qs] of grupos) {
      if (qs.length < 30) continue;
      const n = qs[0]!.opcoes.length;
      const a = qs.reduce((t, q) => t + acertoDoMeio(q), 0) / qs.length;
      if (a > 1 / n + 0.1) acima.push(`${g}: ${(100 * a).toFixed(1)}% (n = ${qs.length})`);
    }
    expect(acima, acima.join('\n')).toEqual([]);
  });

  it('na escuta solta do simulado, a do meio fica no acaso + 5 pontos', () => {
    const qs = provas.filter((p) => p.unidade.revisao).flatMap((p) => p.questoes.filter((q) => q.tipo === 'escuta'));
    const a = qs.reduce((t, q) => t + acertoDoMeio(q), 0) / qs.length;
    expect(a).toBeLessThanOrEqual(0.3);
  });
});
