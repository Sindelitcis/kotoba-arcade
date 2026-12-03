/**
 * Re-revisão de 02/12/2026 (UI, Médio 2): no zero, os 10 jogos e o "Jogar agora KanjiMon" pareciam
 * abertos e todos levavam ao aviso "abre mais adiante". O cadeado e quando abre agora vêm no cartão.
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { app } from '../src/core/app';
import { emptySave } from '../src/core/save';
import { saveAte } from '../src/curso/quando-abre';
import { Hub } from '../src/hub/Hub';
import { jogoAberto, quandoAbreOJogo } from '../src/hub/jogo-aberto';

const T0 = Date.UTC(2026, 11, 2);

describe('fliperama trancado antes do clique', () => {
  afterEach(() => render(null, document.body));

  it('no zero, todo jogo mostra cadeado e quando abre, e o "Jogar agora" não destaca jogo trancado', async () => {
    app.data = emptySave(T0);
    await act(() => render(<Hub />, document.body));
    const tiles = [...document.querySelectorAll('.tiles .tile')];
    expect(tiles.length).toBe(10);
    for (const t of tiles) {
      expect(t.getAttribute('data-trancado'), t.getAttribute('data-testid') ?? '').toBe('sim');
      expect(t.textContent).toMatch(/Abre depois d|Abre no fim/);
    }
    const agora = document.querySelector('[data-testid="play-now"]');
    expect(agora?.getAttribute('data-trancado')).toBe('sim');
    expect(agora?.textContent).not.toContain('Jogar agora');
    expect(agora?.textContent).toContain('Abrem com o curso');
  });

  it('com o curso todo aprovado, nada fica trancado', async () => {
    app.data = emptySave(T0);
    Object.assign(app.data.games, { curso: { ...saveAte(UNIDADES.length), provas: { ...saveAte(UNIDADES.length).provas } } });
    await act(() => render(<Hub />, document.body));
    expect(document.querySelectorAll('[data-trancado="sim"]')).toHaveLength(0);
    expect(document.querySelector('[data-testid="play-now"]')?.textContent).toContain('Jogar agora');
  });

  it('o kana abre o Kana em imagens; o KanjiMon espera kanji do curso', () => {
    expect(jogoAberto('kanaimagens', saveAte(0))).toBe(true);
    expect(quandoAbreOJogo('kanaimagens').tipo).toBe('kana');
    expect(quandoAbreOJogo('kanjimon').tipo).toBe('unidade');
  });
});
