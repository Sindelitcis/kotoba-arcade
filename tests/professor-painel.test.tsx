/**
 * O painel da professora dentro do curso (src/professor/PorQueErrei.tsx): fechado até o clique, sem
 * sessão pede a senha ali mesmo (sem tirar o aluno da parte), e o campo dele segura as teclas do curso.
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { escrevendoNaProfessora, camadaAberta } from '../src/core/help/ajuda';
import { PorQueErrei } from '../src/professor/PorQueErrei';

const erro = { item: 'g:wa', exercicio: 'completar' as const, enunciado: 'Qual peça falta? わたし＿がくせいです', dada: 'の', certa: 'は', unidade: 'a1-01' };

afterEach(() => {
  vi.unstubAllGlobals();
  escrevendoNaProfessora.value = false;
});

const esperar = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));

describe('Por que errei?', () => {
  it('sem sessão: o botão abre o pedido de senha no próprio painel, e nada vai para a DeepSeek', async () => {
    const pedidos: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => {
      pedidos.push(String(url));
      return new Response(JSON.stringify({ erro: 'sessao' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    });
    const el = document.createElement('div');
    document.body.appendChild(el);
    render(<PorQueErrei erro={erro} />, el);
    const botao = el.querySelector('[data-testid="prof-por-que"]') as HTMLButtonElement;
    expect(botao.textContent).toBe('Por que errei?');
    expect(pedidos).toHaveLength(0);
    await act(async () => botao.click());
    await esperar();
    expect(el.querySelector('[data-testid="prof-por-que-senha"]')).not.toBeNull();
    expect(pedidos.every((p) => !p.includes('/professor'))).toBe(true);
    // Com o foco no campo da senha, as teclas do curso ficam paradas.
    const campo = el.querySelector('input[type="password"]') as HTMLInputElement;
    await act(async () => void campo.dispatchEvent(new FocusEvent('focus')));
    expect(camadaAberta.value).toBe(true);
    await act(async () => void campo.dispatchEvent(new FocusEvent('blur')));
    expect(camadaAberta.value).toBe(false);
    render(null, el);
    el.remove();
  });

  it('com sessão: manda o contexto local, sem o curso inteiro, e mostra a resposta', async () => {
    const corpos: Record<string, unknown>[] = [];
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      if (String(url).endsWith('/estado')) return new Response(JSON.stringify({ ok: true, nuvem: true, conversa: { ok: true }, fala: { ok: true }, voz: { ok: false } }), { headers: { 'Content-Type': 'application/json' } });
      corpos.push(JSON.parse(init?.body as string) as Record<string, unknown>);
      return new Response(JSON.stringify({ texto: 'Você trocou は por の. Qual vai em わたし＿がくせい?' }), { headers: { 'Content-Type': 'application/json' } });
    });
    const el = document.createElement('div');
    document.body.appendChild(el);
    render(<PorQueErrei erro={erro} />, el);
    await act(async () => (el.querySelector('[data-testid="prof-por-que"]') as HTMLButtonElement).click());
    await esperar();
    await esperar();
    expect(corpos).toHaveLength(1);
    expect(corpos[0]).toMatchObject({ modo: 'tutora', stream: true });
    expect(corpos[0]!.estrutura).toBeUndefined();
    expect(String(corpos[0]!.local)).toContain('marcou の; a certa é は');
    expect(el.querySelector('[data-testid="prof-momento-resposta"]')?.textContent).toContain('trocou');
    render(null, el);
    el.remove();
  });
});
