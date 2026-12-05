// @vitest-environment node
/**
 * O aluno vê o que está fraco (P5-M10; auditoria de retenção, L6): no fim da revisão, a lista do que
 * mais escapou da memória e, no empate, do que venceu há mais tempo.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { apresentar, avaliar } from '../src/core/ensino';
import type { CardState } from '../src/core/srs';
import { detalheDoFraco, FRACOS_NA_LISTA, oQueEstaFraco } from '../src/curso/fracos';
import { LOTES_DO_MODULO } from '../src/curso/modulo0';
import { blocosDa, ensureCursoSave, itensAte, registrarProva } from '../src/curso/motor';

const DIA = 86_400_000;
const T0 = Date.UTC(2026, 10, 1, 12);

function cenario(ate: number) {
  const save = ensureCursoSave({});
  save.modulo0 = LOTES_DO_MODULO.length;
  for (const u of UNIDADES.filter((x) => x.ordem <= ate)) {
    save.feitos[u.id] = blocosDa(u).length;
    registrarProva(save, u.id, 1, true, T0);
  }
  const itens = itensAte(ate);
  const cards: Record<string, CardState> = {};
  apresentar(cards, itens.map((i) => i.carta), T0);
  for (const i of itens) avaliar(cards, i.carta, { correct: true }, T0);
  return { save, cards, itens };
}

describe('o que está fraco', () => {
  it('em várias filas, a lista traz os de mais lapsos e depois os mais atrasados, só do que foi visto', () => {
    for (const ate of [2, 6, 12, 25]) {
      const { save, cards, itens } = cenario(ate);
      const agora = T0 + 60 * DIA;
      // Cartas firmes que vencem no futuro, menos algumas com lapsos e atraso variados.
      itens.forEach((it, n) => {
        cards[it.carta] = { ...cards[it.carta]!, due: agora + 10 * DIA, lapses: 0 };
        if (n % 4 === 0) cards[it.carta] = { ...cards[it.carta]!, lapses: n % 7, due: agora - (n % 11) * DIA - 1000 };
      });
      const lista = oQueEstaFraco(save, cards, agora);
      expect(lista.length, `até ${ate}`).toBeGreaterThan(0);
      expect(lista.length).toBeLessThanOrEqual(FRACOS_NA_LISTA);
      // A lista é o topo da ordem (lapsos, depois atraso) entre todos os fracos.
      const todos = itens
        .filter((it, n, xs) => xs.findIndex((x) => x.carta === it.carta) === n)
        .map((it) => ({ carta: it.carta, lapsos: cards[it.carta]!.lapses, atraso: Math.max(0, Math.floor((agora - cards[it.carta]!.due) / DIA)) }))
        .filter((f) => f.lapsos > 0 || f.atraso > 0)
        .sort((a, b) => b.lapsos - a.lapsos || b.atraso - a.atraso);
      expect(lista.map((f) => [f.lapsos, f.atraso])).toEqual(todos.slice(0, FRACOS_NA_LISTA).map((f) => [f.lapsos, f.atraso]));
      for (const f of lista) expect(f.lapsos > 0 || f.atraso > 0).toBe(true);
    }
  });

  it('o que nunca foi visto e o que está em dia ficam fora', () => {
    const { save, cards, itens } = cenario(4);
    for (const it of itens) cards[it.carta] = { ...cards[it.carta]!, due: T0 + 30 * DIA, lapses: 0 };
    expect(oQueEstaFraco(save, cards, T0 + DIA)).toEqual([]);
    expect(oQueEstaFraco(ensureCursoSave({}), cards, T0 + DIA)).toEqual([]);
  });

  it('o detalhe em português', () => {
    const item = itensAte(1)[0]!;
    expect(detalheDoFraco({ item, lapsos: 3, atraso: 5 })).toBe('escapou 3 vezes · venceu há 5 dias');
    expect(detalheDoFraco({ item, lapsos: 1, atraso: 0 })).toBe('escapou 1 vez');
    expect(detalheDoFraco({ item, lapsos: 0, atraso: 1 })).toBe('venceu ontem');
  });

  it('a tela da revisão mostra a lista no fim da rodada', () => {
    const tela = readFileSync('src/curso/CursoTela.tsx', 'utf8');
    const fim = tela.slice(tela.indexOf('data-testid="cs-revisao-fim"'), tela.indexOf('function EscreverDaRevisao'));
    expect(fim).toContain('<OQueEstaFraco />');
    expect(tela).toMatch(/function OQueEstaFraco[\s\S]*oQueEstaFraco\(cursoSave\(\)[\s\S]*data-testid="cs-revisao-fracos"/);
  });
});
