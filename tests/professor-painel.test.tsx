/**
 * O painel da professora dentro do curso (src/professor/PorQueErrei.tsx): fechado até o clique, sem
 * sessão pede a senha ali mesmo (sem tirar o aluno da parte), e o campo dele segura as teclas do curso.
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { escrevendoNaProfessora, camadaAberta } from '../src/core/help/ajuda';
import { PorQueErrei } from '../src/professor/PorQueErrei';
import { MontarView } from '../src/curso/BlocosAula';
import { exemplosDoPonto } from '../src/curso/exemplos';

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

// Revisor 1: o "Por que errei?" continuava na tela depois de a frase do montar ficar certa.
// Auditoria dos 5 pilares, segunda rodada (pilar 4): a peça errada não entrava, então a frase sempre
// terminava certa. Agora entra, e a frase é conferida no fim.
describe('Por que errei? no montar', () => {
  const e = exemplosDoPonto('desu').find((x) => x.pecas.filter((p) => p.t !== '、').length >= 3)!;
  const montar = async (ordem: 'certa' | 'invertida') => {
    vi.stubGlobal('fetch', async () => new Response(null, { status: 404 }));
    const el = document.createElement('div');
    document.body.appendChild(el);
    let fim: number | null = null;
    render(<MontarView exemplos={[e]} onFim={(a) => (fim = a)} />, el);
    const botoes = () => [...el.querySelectorAll<HTMLButtonElement>('[data-testid="cs-peca"]')];
    const total = botoes().length;
    for (let k = 0; k < total; k++) {
      const ns = botoes().map((b) => Number(b.dataset.n));
      const n = ordem === 'certa' ? Math.min(...ns) : Math.max(...ns);
      await act(async () => botoes().find((b) => Number(b.dataset.n) === n)!.click());
    }
    expect(el.querySelector('[data-testid="cs-retorno"]')).toBeNull();
    await act(async () => (el.querySelector('[data-testid="cs-conferir"]') as HTMLButtonElement).click());
    return { el, fim: () => fim, sair: () => (render(null, el), el.remove()) };
  };

  it('a frase fora de ordem entra inteira, e no fim mostra a certa e o Por que errei?', async () => {
    const m = await montar('invertida');
    expect(m.el.querySelector('[data-testid="cs-retorno"]')?.textContent).toContain('volta no fim');
    expect(m.el.querySelector('[data-testid="cs-montar-certa"]')?.textContent).toContain(e.pecas[0]!.t);
    expect(m.el.querySelector('[data-testid="prof-por-que"]')).not.toBeNull();
    // A errada volta: seguir não termina a parte.
    await act(async () => (m.el.querySelector('[data-testid="cs-seguir"]') as HTMLButtonElement).click());
    expect(m.fim()).toBeNull();
    expect(m.el.textContent).toContain('de novo');
    m.sair();
  });

  it('na ordem certa, conta o acerto e não abre o Por que errei?', async () => {
    const m = await montar('certa');
    expect(m.el.querySelector('[data-testid="cs-retorno"]')?.textContent).toContain('Isso');
    expect(m.el.querySelector('[data-testid="prof-por-que"]')).toBeNull();
    await act(async () => (m.el.querySelector('[data-testid="cs-seguir"]') as HTMLButtonElement).click());
    expect(m.fim()).toBe(1);
    m.sair();
  });
});

// Revisor 4, Médio: no painel do curso, o "[[diretor]]" aparecia cru.
describe('recado para o diretor no painel', () => {
  it('a linha [[diretor]] sai do texto e vira o quadro de confirmar', async () => {
    vi.stubGlobal('fetch', async (url: string) => {
      if (String(url).endsWith('/estado')) return new Response(JSON.stringify({ ok: true, nuvem: true, conversa: { ok: true }, fala: { ok: true }, voz: { ok: false } }), { headers: { 'Content-Type': 'application/json' } });
      return new Response(JSON.stringify({ texto: 'O exemplo está fora de ordem.\n[[diretor]] [a1-02] O exemplo usa um contador antes da aula dele.' }), { headers: { 'Content-Type': 'application/json' } });
    });
    const el = document.createElement('div');
    document.body.appendChild(el);
    render(<PorQueErrei erro={erro} />, el);
    await act(async () => (el.querySelector('[data-testid="prof-por-que"]') as HTMLButtonElement).click());
    await esperar();
    await esperar();
    const resp = el.querySelector('[data-testid="prof-momento-resposta"]')!;
    expect(resp.textContent).toContain('fora de ordem');
    expect(resp.textContent).not.toContain('[[diretor]]');
    expect(el.querySelector('[data-testid="prof-diretor"]')?.textContent).toContain('[a1-02]');
    await act(async () => (el.querySelector('[data-testid="prof-diretor-confirmar"]') as HTMLButtonElement).click());
    expect(el.querySelector('[data-testid="prof-diretor-guardado"]')).not.toBeNull();
    render(null, el);
    el.remove();
  });
});
