/**
 * Auditoria dos 5 pilares, quarta rodada (05/12/2026), pilar 4, B6 (grave): a escrita livre do fim
 * da unidade era pulável e ninguém lia o que a pessoa escrevia (só a comparação com um modelo).
 * Agora, com a professora no ar, não tem "pular": o texto vai para a Fuku pela rota /api/professor e
 * a correção aparece ali.
 *
 * Sétima rodada (M7): sem rede ela ainda era pulável, e com rede uma letra bastava para mandar. Agora
 * não tem pular em caso nenhum, e o envio pede 2 frases de japonês (10 caracteres ao todo); sem rede,
 * a pessoa compara com o modelo depois de escrever.
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { EscritaLivre } from '../src/curso/PartesNovas';
import { faltaNaEscritaLivre, tarefaLivreDa } from '../src/curso/escrever';

const u = UNIDADES.find((x) => x.id === 'a1-05')!;
const livre = tarefaLivreDa(u)!;
const esperar = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));

afterEach(() => vi.unstubAllGlobals());

async function abrir(onFim = vi.fn()) {
  const el = document.createElement('div');
  document.body.appendChild(el);
  render(<EscritaLivre unidade={u} livre={livre} onFim={onFim} />, el);
  await esperar();
  await esperar();
  return { el, onFim, fim: () => (render(null, el), el.remove()) };
}

async function escrever(el: HTMLElement, t: string) {
  const campo = el.querySelector('[data-testid="cs-escrever-texto"]') as HTMLTextAreaElement;
  campo.value = t;
  await act(async () => void campo.dispatchEvent(new Event('input')));
}

describe('escrita livre', () => {
  it('com a professora no ar: não tem pular, o texto vai para a Fuku e a correção aparece', async () => {
    const corpos: Record<string, unknown>[] = [];
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      if (String(url).endsWith('/estado')) return new Response(JSON.stringify({ ok: true, nuvem: true, conversa: { ok: true }, fala: { ok: true }, voz: { ok: false } }), { headers: { 'Content-Type': 'application/json' } });
      corpos.push(JSON.parse(init?.body as string) as Record<string, unknown>);
      return new Response(JSON.stringify({ texto: 'Ficou bom. Só um detalhe: すき leva が.' }), { headers: { 'Content-Type': 'application/json' } });
    });
    const { el, onFim, fim } = await abrir();
    expect(el.querySelector('[data-testid="cs-escrever-pular"]')).toBeNull();
    const mandar = el.querySelector('[data-testid="cs-escrever-fuku"]') as HTMLButtonElement;
    expect(mandar.disabled).toBe(true);
    // Uma letra ou uma frase só não bastam.
    await escrever(el, 'a');
    expect(mandar.disabled).toBe(true);
    await escrever(el, 'neko wo suki desu');
    expect(mandar.disabled).toBe(true);
    expect(el.querySelector('[data-testid="cs-escrever-falta"]')?.textContent).toContain('mais uma frase');
    await escrever(el, 'neko wo suki desu. inu mo suki desu.');
    expect(mandar.disabled).toBe(false);
    // Seguir só depois da correção.
    expect(el.querySelector('[data-testid="cs-seguir"]')).toBeNull();
    await act(async () => mandar.click());
    for (let k = 0; k < 4; k++) await esperar();
    expect(corpos).toHaveLength(1);
    expect(corpos[0]).toMatchObject({ modo: 'correcao' });
    const mensagens = JSON.stringify(corpos[0]!.mensagens ?? corpos[0]);
    expect(mensagens).toContain('ねこをすきです');
    expect(String(corpos[0]!.local)).toContain(livre.pedido.slice(0, 20));
    expect(el.querySelector('[data-testid="prof-momento-resposta"]')?.textContent).toContain('すき leva が');
    // O modelo aparece também, para comparar.
    expect(el.querySelector('[data-testid="cs-escrever-modelo"]')).not.toBeNull();
    const seguir = el.querySelector('[data-testid="cs-seguir"]') as HTMLButtonElement;
    await act(async () => seguir.click());
    expect(onFim).toHaveBeenCalled();
    fim();
  });

  it('sem rede: não tem pular; escreve 2 frases e só então compara com o modelo', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('sem rede');
    });
    const { el, fim } = await abrir();
    expect(el.querySelector('[data-testid="cs-escrever-fuku"]')).toBeNull();
    expect(el.querySelector('[data-testid="cs-escrever-pular"]')).toBeNull();
    const comparar = el.querySelector('[data-testid="cs-escrever-comparar"]') as HTMLButtonElement;
    expect(comparar.disabled).toBe(true);
    // O modelo só aparece depois de escrever o mínimo.
    expect(el.querySelector('[data-testid="cs-escrever-modelo"]')).toBeNull();
    await escrever(el, 'neko ga suki desu');
    expect(comparar.disabled).toBe(true);
    await escrever(el, 'neko ga suki desu\nsakana mo suki desu');
    expect(comparar.disabled).toBe(false);
    await act(async () => comparar.click());
    expect(el.querySelector('[data-testid="cs-escrever-modelo"]')?.textContent).toContain('Um jeito de responder');
    fim();
  });

  it('se a Fuku falhar depois de mandar, a pessoa vê o modelo e segue', async () => {
    vi.stubGlobal('fetch', async (url: string) => {
      if (String(url).endsWith('/estado')) return new Response(JSON.stringify({ ok: true, nuvem: true, conversa: { ok: true }, fala: { ok: true }, voz: { ok: false } }), { headers: { 'Content-Type': 'application/json' } });
      return new Response(JSON.stringify({ erro: 'ia' }), { status: 502, headers: { 'Content-Type': 'application/json' } });
    });
    const { el, onFim, fim } = await abrir();
    await escrever(el, 'neko ga suki desu。inu mo suki desu。');
    await act(async () => (el.querySelector('[data-testid="cs-escrever-fuku"]') as HTMLButtonElement).click());
    for (let k = 0; k < 4; k++) await esperar();
    expect(el.querySelector('[data-testid="cs-escrever-modelo"]')).not.toBeNull();
    await act(async () => (el.querySelector('[data-testid="cs-seguir"]') as HTMLButtonElement).click());
    expect(onFim).toHaveBeenCalled();
    fim();
  });

  it('o mínimo cabe em toda tarefa: o modelo de cada unidade passa, e só kana solto ou romaji sem japonês não', () => {
    for (const x of UNIDADES) {
      const t = tarefaLivreDa(x);
      if (t) expect(faltaNaEscritaLivre(t.modelo.map((e) => e.jp).join('\n'), t.modelo), x.id).toBe('');
      if (t && t.modelo.length >= 2) expect(faltaNaEscritaLivre(t.modelo[0]!.jp, t.modelo), x.id).not.toBe('');
    }
    expect(faltaNaEscritaLivre('a')).not.toBe('');
    expect(faltaNaEscritaLivre('ねこ。いぬ。')).not.toBe('');
    expect(faltaNaEscritaLivre('xyz qqq')).not.toBe('');
  });
});
