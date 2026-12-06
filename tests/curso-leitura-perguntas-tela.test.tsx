/** A leitura graduada na tela: as perguntas vêm antes da tradução (sétima rodada, pilar 4, M6). */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { LeituraView } from '../src/curso/BlocosAula';
import { leituraDa } from '../src/curso/exemplos';

it('sem tradução até responder as perguntas do texto; depois, tradução e shadowing', async () => {
  vi.stubGlobal('fetch', async () => new Response(null, { status: 404 }));
  const leitura = leituraDa(UNIDADES.find((u) => u.id === 'a1-03')!)!;
  const el = document.createElement('div');
  document.body.appendChild(el);
  const q = (t: string) => el.querySelector(`[data-testid="${t}"]`) as HTMLButtonElement | null;
  await act(async () => render(<LeituraView leitura={leitura} onFim={vi.fn()} />, el));
  expect(q('cs-traducao')).toBeNull();
  await act(async () => q('cs-seguir')!.click());
  let n = 0;
  while (q('cs-leitura-pergunta')) {
    n++;
    expect(q('cs-seguir')!.disabled).toBe(true);
    await act(async () => (el.querySelector('[data-testid="cs-opcao"]') as HTMLButtonElement).click());
    expect(q('cs-retorno')).not.toBeNull();
    await act(async () => q('cs-seguir')!.click());
  }
  expect(n).toBeGreaterThan(0);
  expect(q('cs-traducao')).not.toBeNull();
  await act(async () => q('cs-seguir')!.click());
  expect(q('cs-shadowing')).not.toBeNull();
  render(null, el);
  el.remove();
  vi.unstubAllGlobals();
});
