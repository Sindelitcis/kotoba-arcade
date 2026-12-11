/**
 * A parte "No celular e sem internet" dos Ajustes (src/offline/AjustesSemInternet.tsx).
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AjustesSemInternet, TEXTO_SEM_INTERNET } from '../src/offline/AjustesSemInternet';
import { instalado, podeInstalar, progressoProtegido, semInternet } from '../src/offline/registrar';

const texto = (id: string) => document.querySelector(`[data-testid="${id}"]`)?.textContent ?? null;

describe('Ajustes: no celular e sem internet', () => {
  afterEach(() => {
    render(null, document.body);
    semInternet.value = 'desligado';
    podeInstalar.value = false;
    instalado.value = false;
    progressoProtegido.value = null;
    vi.unstubAllGlobals();
  });

  it('diz que está pronto e o que ainda precisa de internet', async () => {
    semInternet.value = 'pronto';
    await act(() => render(<AjustesSemInternet />, document.body));
    expect(texto('sem-internet')).toBe(TEXTO_SEM_INTERNET.pronto);
    expect(TEXTO_SEM_INTERNET.pronto).toMatch(/Conversa por voz e a Fuku-sensei sempre precisam/);
  });

  // Revisão de 11/12/2026: se o registro falhava no site publicado, a tela dizia "só liga no site
  // publicado", o que não era verdade ali.
  it('quando não deu para guardar o site, diz isso, e não que só liga no site publicado', async () => {
    semInternet.value = 'falhou';
    await act(() => render(<AjustesSemInternet />, document.body));
    expect(texto('sem-internet')).toBe(TEXTO_SEM_INTERNET.falhou);
    expect(TEXTO_SEM_INTERNET.falhou).not.toMatch(/site publicado/);
    expect(TEXTO_SEM_INTERNET.falhou).toMatch(/tenta de novo/);
  });

  it('o botão de instalar só aparece quando o navegador oferece, e some depois de instalado', async () => {
    await act(() => render(<AjustesSemInternet />, document.body));
    expect(document.querySelector('[data-testid="instalar-app"]')).toBeNull();
    await act(() => {
      podeInstalar.value = true;
    });
    expect(document.querySelector('[data-testid="instalar-app"]')).not.toBeNull();
    await act(() => {
      instalado.value = true;
    });
    expect(document.querySelector('[data-testid="instalar-app"]')).toBeNull();
  });

  it('pede para proteger o progresso e diz quando o navegador aceitou', async () => {
    const persist = vi.fn(async () => true);
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (X11; Linux x86_64)', maxTouchPoints: 0, storage: { persist, persisted: async () => false } });
    await act(() => render(<AjustesSemInternet />, document.body));
    const botao = document.querySelector<HTMLButtonElement>('[data-testid="proteger-progresso"]');
    expect(botao).not.toBeNull();
    await act(async () => {
      botao!.click();
      await Promise.resolve();
    });
    expect(persist).toHaveBeenCalledOnce();
    expect(texto('progresso-protegido')).toMatch(/backup continua valendo/);
    expect(document.querySelector('[data-testid="proteger-progresso"]')).toBeNull();
  });

  it('no iPhone, explica o Adicionar à Tela de Início', async () => {
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', maxTouchPoints: 5 });
    await act(() => render(<AjustesSemInternet />, document.body));
    expect(texto('instalar-ios')).toMatch(/Adicionar à Tela de Início/);
  });
});
