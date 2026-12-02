/** O erro não aumenta o total na frente do aluno (auditoria de 29/11/2026): "1 de 10" não vira "1 de 11". */
import { describe, expect, it, vi } from 'vitest';
import { contador } from '../src/curso/contador';

describe('contador sem castigo', () => {
  it('sem erro, o de sempre', () => {
    expect(contador(0, 10, 10)).toBe('1 de 10');
  });
  it('a pergunta que voltou não muda o total: fica marcada à parte', () => {
    expect(contador(0, 11, 10)).toBe('1 de 10 · +1 para rever');
    expect(contador(9, 12, 10)).toBe('10 de 10 · +2 para rever');
  });
  it('depois das perguntas da vez, as que voltaram contam sozinhas', () => {
    expect(contador(10, 12, 10)).toBe('Revendo 1 de 2');
    expect(contador(11, 12, 10)).toBe('Revendo 2 de 2');
  });
});

/**
 * Re-revisão de 02/12/2026 (UI, Alto 3): a Prática, o Palavras em uso, o Ouvir números e o
 * Contraste ainda mostravam "faltam N", que subia de 5 para 6 no erro.
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { readFileSync } from 'node:fs';
import { UNIDADES } from '../src/content/curso';
import { apresentar } from '../src/core/ensino';
import { seededRng } from '../src/core/rng';
import type { CardState } from '../src/core/srs';
import { blocosDa, cartaDaPalavra, cartasDoKanji, itensAte, itensDoBloco, kanjiDoBloco, type Bloco } from '../src/curso/motor';
import { NumerosView } from '../src/curso/NumerosView';
import { Pratica } from '../src/curso/pratica';

/** As cartas que o bloco apresenta (o que a tela faz no fim da apresentação). */
const cartasDoBloco = (b: Bloco): string[] => [...(b.tipo === 'palavras' ? b.palavras.map(cartaDaPalavra) : []), ...kanjiDoBloco(b).flatMap(cartasDoKanji)];

// Sem áudio no teste.
vi.mock('../src/core/sequencia', async (original) => ({
  ...(await original<typeof import('../src/core/sequencia')>()),
  tocarSequencia: () => ({ parar: () => {}, fim: Promise.resolve(true) }),
}));

describe('o erro não aumenta o contador nas partes do curso', () => {
  it('Prática: errar mantém o total e marca a volta à parte', () => {
    const u = UNIDADES[0]!;
    const b = blocosDa(u).find((x) => x.tipo === 'palavras')!;
    const cards: Record<string, CardState> = {};
    apresentar(cards, cartasDoBloco(b), 0);
    const itens = itensDoBloco(b);
    const n = itens.length;
    const pr = new Pratica(itens, itensAte(1), { cards, now: () => 1000, rng: seededRng(1) });
    expect(pr.contador).toBe(`1 de ${n}`);
    pr.responder(pr.pergunta!.opcoes.find((o) => o !== pr.pergunta!.certa)!);
    expect(pr.contador).toBe(`1 de ${n} · +1 para rever`);
    pr.seguir();
    expect(pr.contador).toBe(`2 de ${n} · +1 para rever`);
    while (pr.feitas < n) {
      pr.responder(pr.pergunta!.certa);
      pr.seguir();
    }
    expect(pr.contador).toBe('Revendo 1 de 1');
  });

  it('Ouvir números: errar não muda o "de N"', async () => {
    const tag = () => document.querySelector('[data-testid="cs-numeros"] .gr-tag')?.textContent ?? '';
    // As opções vêm embaralhadas: abre de novo até a primeira ser uma errada.
    for (let tentativa = 0; tentativa < 40; tentativa++) {
      await act(() => render(<NumerosView onFim={() => {}} />, document.body));
      const total = /1 de (\d+)/.exec(tag())?.[1];
      expect(total).toBeDefined();
      const primeira = document.querySelector<HTMLButtonElement>('[data-testid="cs-opcao"]')!;
      await act(() => primeira.click());
      if (!primeira.classList.contains('certa')) {
        expect(tag()).toBe(`Ouvir números · 1 de ${total} · +1 para rever`);
        render(null, document.body);
        return;
      }
      render(null, document.body);
    }
    throw new Error('não deu para errar em 40 tentativas');
  });

  it('nenhuma tela do curso mostra "faltam" no rótulo da pergunta', () => {
    for (const f of ['CursoTela', 'NumerosView', 'PartesNovas']) {
      expect(readFileSync(`src/curso/${f}.tsx`, 'utf8'), f).not.toMatch(/· faltam \{/);
    }
  });
});
