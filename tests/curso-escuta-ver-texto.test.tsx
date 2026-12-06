/**
 * Sétima rodada da auditoria dos 5 pilares (05/12/2026), pilar 4, M6: na escuta das partes, "Travou?
 * Ver o texto" mostrava a conversa antes da resposta, e a pessoa marcava a certa lendo, com acerto.
 * Agora o texto só aparece depois de responder; "Não entendi: ver o texto" é uma resposta, e conta
 * como erro. Em todas as unidades com escuta.
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { EscutaView } from '../src/curso/PartesNovas';
import { escutaDa } from '../src/curso/partes-novas';

vi.setConfig({ testTimeout: 300_000 });

const comEscuta = UNIDADES.filter((u) => escutaDa(u));
const texto = (el: HTMLElement) => el.querySelector('[data-testid="cs-escuta-texto"], [data-testid="cs-escuta-fala"]');

describe('o texto da escuta só depois de responder, e ver o texto conta como erro', () => {
  it('há escuta em várias unidades', () => expect(comEscuta.length).toBeGreaterThan(10));

  it('em toda escuta: sem texto antes da resposta; "não entendi" mostra o texto e não vale acerto', async () => {
    // O áudio não toca no teste.
    vi.stubGlobal('fetch', async () => new Response(null, { status: 404 }));
    for (const u of comEscuta) {
      const escuta = escutaDa(u)!;
      const onFim = vi.fn();
      const el = document.createElement('div');
      document.body.appendChild(el);
      await act(async () => render(<EscutaView escuta={escuta} onFim={onFim} />, el));
      const passos = (escuta.tarefa ? 1 : 0) + escuta.imediatas.length;
      for (let n = 0; n < passos; n++) {
        expect(texto(el), `${u.id} ${n}: texto antes de responder`).toBeNull();
        expect((el.querySelector('[data-testid="cs-seguir"]') as HTMLButtonElement).disabled).toBe(true);
        await act(async () => (el.querySelector('[data-testid="cs-escuta-ver-texto"]') as HTMLButtonElement).click());
        expect(texto(el), `${u.id} ${n}: texto depois de "não entendi"`).not.toBeNull();
        expect(el.querySelector('[data-testid="cs-escuta-ver-texto"]')).toBeNull();
        await act(async () => (el.querySelector('[data-testid="cs-seguir"]') as HTMLButtonElement).click());
      }
      expect(onFim, u.id).toHaveBeenCalledWith(0);
      render(null, el);
      el.remove();
    }
    vi.unstubAllGlobals();
  });
});
