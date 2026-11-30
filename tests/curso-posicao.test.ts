// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { apresentar } from '../src/core/ensino';
import { seededRng } from '../src/core/rng';
import type { CardState } from '../src/core/srs';
import { kanaFeitos, LOTES_DO_MODULO, perguntasDoLote, perguntasDosKana } from '../src/curso/modulo0';
import { blocosDa, cartaDaPalavra, cartasDoKanji, itensAte, kanjiDoBloco, montarPergunta } from '../src/curso/motor';
import { deEscolher, montarProva } from '../src/curso/prova';

/**
 * Onde cai a resposta certa, contado por número de opções. Com a certa sempre na mesma posição,
 * dá para acertar sem saber. Cada posição tem de ficar perto de 1/n das vezes.
 */
function conferir(perguntas: readonly { opcoes: readonly string[]; certa: string }[], rotulo: string): void {
  const porN = new Map<number, number[]>();
  for (const p of perguntas) {
    const i = p.opcoes.indexOf(p.certa);
    expect(i, rotulo).toBeGreaterThanOrEqual(0);
    const conta = porN.get(p.opcoes.length) ?? new Array<number>(p.opcoes.length).fill(0);
    conta[i]!++;
    porN.set(p.opcoes.length, conta);
  }
  for (const [n, conta] of porN) {
    const total = conta.reduce((a, b) => a + b, 0);
    if (total < 60 * n) continue;
    for (const [i, c] of conta.entries()) expect(Math.abs(c / total - 1 / n), `${rotulo}: ${n} opções, posição ${i + 1}: ${c} de ${total}`).toBeLessThan(0.07);
  }
}

// O aluno do zero, segunda rodada: ninguém tinha conferido a posição da resposta certa.
describe('a resposta certa não tem posição preferida', () => {
  it('na prática das unidades', () => {
    const cards: Record<string, CardState> = {};
    for (const u of UNIDADES.slice(0, 6))
      for (const b of blocosDa(u)) apresentar(cards, [...(b.tipo === 'palavras' ? b.palavras.map(cartaDaPalavra) : []), ...kanjiDoBloco(b).flatMap(cartasDoKanji)], 0);
    const conhecidos = itensAte(UNIDADES[5]!.ordem);
    const ps = [];
    for (let s = 0; s < 4; s++) for (const item of conhecidos) ps.push(montarPergunta(item, [], conhecidos, cards, 3, seededRng(s * 1000 + ps.length)));
    conferir(ps, 'prática');
  });

  it('no treino de kana e na revisão de kana', () => {
    const ps = [];
    for (let s = 0; s < 10; s++) for (let pos = 0; pos < LOTES_DO_MODULO.length; pos++) ps.push(...perguntasDoLote(pos, seededRng(s * 100 + pos)));
    conferir(ps, 'treino de kana');
    const todos = kanaFeitos(LOTES_DO_MODULO.length);
    const rev = [];
    for (let s = 0; s < 20; s++) rev.push(...perguntasDosKana(todos, todos, seededRng(s)));
    conferir(rev, 'revisão de kana');
  });

  it('na prova das unidades', () => {
    const qs = [];
    for (const u of UNIDADES.slice(0, 10)) for (const semente of ['AAAA', 'BCDE', 'K7QH', 'ZZ22', 'M3N4']) qs.push(...montarProva(u, semente).questoes.filter(deEscolher));
    conferir(qs, 'prova');
  });
});
