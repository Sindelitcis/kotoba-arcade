// @vitest-environment node
/**
 * Sétima rodada da auditoria dos 5 pilares (05/12/2026), pilar 4, M6: a primeira vez de cada palavra
 * era de escolher entre 2 (50% de chute). Agora são pelo menos 3, em toda palavra e kanji do curso.
 * A nota do FSRS não muda: com 2 ou 3 opções, acertar conta como difícil (nos passos de
 * aprendizagem, a dica vale bom), como antes.
 */
import { describe, expect, it } from 'vitest';
import { apresentar, notaDaPratica, OPCOES_PRIMEIRA, opcoesPara } from '../src/core/ensino';
import { avaliar } from '../src/core/ensino';
import type { CardState } from '../src/core/srs';
import { itensAte } from '../src/curso/motor';

const T0 = Date.UTC(2026, 11, 5, 12);

describe('a primeira vez de cada palavra', () => {
  it('tem pelo menos 3 opções, em toda palavra e kanji do curso', () => {
    expect(OPCOES_PRIMEIRA).toBeGreaterThanOrEqual(3);
    const itens = itensAte(Infinity);
    expect(itens.length).toBeGreaterThan(1000);
    const cards: Record<string, CardState> = {};
    const poucas = itens.filter((i) => {
      apresentar(cards, [i.carta], T0);
      return opcoesPara(cards, i.carta, 4) < 3;
    });
    expect(poucas.map((i) => i.carta)).toEqual([]);
  });

  it('a nota do FSRS é a mesma de antes: acertar entre 3 conta como entre 2', () => {
    expect(notaDaPratica(true, undefined, 3)).toEqual(notaDaPratica(true, undefined, 2));
    const a: Record<string, CardState> = {};
    const b: Record<string, CardState> = {};
    apresentar(a, ['x'], T0);
    apresentar(b, ['x'], T0);
    avaliar(a, 'x', notaDaPratica(true, undefined, 2), T0);
    avaliar(b, 'x', notaDaPratica(true, undefined, 3), T0);
    expect(b.x!.due).toBe(a.x!.due);
    expect(b.x!.state).toBe(a.x!.state);
  });
});
