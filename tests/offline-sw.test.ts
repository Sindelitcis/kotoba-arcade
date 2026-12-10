// @vitest-environment node
/**
 * O service worker (src/offline/sw.js): estudar sem internet. Roda o sw.js de verdade, gerado como
 * no build, num service worker de mentira (cache e rede em memória).
 */
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { gerarSw, guardarNaInstalacao, versaoDaLista } from '../src/offline/gerar-sw';

const MOLDE = readFileSync('src/offline/sw.js', 'utf8');
const SITE = 'https://kotoba.test/';
const ARQUIVOS = ['index.html', 'assets/index-abc.js', 'assets/index-abc.css', 'assets/tracos-1.js', 'assets/Zen-1.woff2', 'assets/gato-1.webp', 'assets/hub-1.ogg'];

interface Pedido {
  url: string;
  method: string;
  mode: string;
  headers: Headers;
}
const pedido = (caminho: string, extra: Partial<Pedido> = {}): Pedido => ({ url: new URL(caminho, SITE).href, method: 'GET', mode: 'cors', headers: new Headers(), ...extra });

class CacheFalso {
  itens = new Map<string, Response>();
  constructor(private readonly rede: (u: string) => Promise<Response>) {}
  private chave(r: string | { url: string }): string {
    return typeof r === 'string' ? r : r.url;
  }
  async match(r: string | { url: string }) {
    return this.itens.get(this.chave(r))?.clone();
  }
  async put(r: string | { url: string }, resposta: Response) {
    this.itens.set(this.chave(r), resposta);
  }
  async addAll(urls: string[]) {
    for (const u of urls) {
      const r = await this.rede(u);
      if (!r.ok) throw new TypeError('addAll falhou');
      this.itens.set(u, r);
    }
  }
  async keys() {
    return [...this.itens.keys()].map((url) => ({ url }));
  }
  async delete(r: string | { url: string }) {
    return this.itens.delete(this.chave(r));
  }
}

/** Sobe o sw.js num ambiente de mentira. `online` liga e desliga a rede. */
function montar(arquivos = ARQUIVOS, cachesAntigos: string[] = []) {
  const estado = { online: true, pedidos: [] as string[], lenta: false };
  const conteudo = (u: string) => `conteudo de ${u}`;
  const rede = vi.fn(async (r: string | Pedido): Promise<Response> => {
    const url = typeof r === 'string' ? r : r.url;
    estado.pedidos.push(url);
    if (estado.lenta) return new Promise(() => {});
    if (!estado.online) throw new TypeError('Failed to fetch');
    if (url.includes('nao-existe')) return new Response('não achei', { status: 404 });
    return new Response(conteudo(url), { status: 200, headers: { 'Content-Type': 'text/plain' } });
  });
  const lojas = new Map<string, CacheFalso>();
  for (const n of cachesAntigos) lojas.set(n, new CacheFalso(rede));
  const caches = {
    open: async (n: string) => {
      if (!lojas.has(n)) lojas.set(n, new CacheFalso(rede));
      return lojas.get(n)!;
    },
    keys: async () => [...lojas.keys()],
    delete: async (n: string) => lojas.delete(n),
  };
  const ouvintes: Record<string, (e: unknown) => void> = {};
  const self = {
    registration: { scope: SITE },
    clients: { claim: vi.fn(async () => {}) },
    addEventListener: (tipo: string, f: (e: unknown) => void) => (ouvintes[tipo] = f),
  };
  new Function('self', 'caches', 'fetch', gerarSw(MOLDE, arquivos))(self, caches, rede);

  const esperar = async (tipo: string) => {
    let p: Promise<unknown> | undefined;
    ouvintes[tipo]!({ waitUntil: (x: Promise<unknown>) => (p = x) });
    await p;
  };
  /** O que o sw responde, ou undefined se ele deixa o pedido passar direto. */
  const pedir = (p: Pedido): Promise<Response> | undefined => {
    let resposta: Promise<Response> | undefined;
    ouvintes.fetch!({ request: p, respondWith: (r: Promise<Response>) => (resposta = r) });
    return resposta;
  };
  return { estado, rede, lojas, self, esperar, pedir, conteudo };
}

afterEach(() => {
  vi.useRealTimers();
});

describe('gerar o sw.js', () => {
  it('guarda na instalação só o código e as fontes', () => {
    expect(guardarNaInstalacao(ARQUIVOS)).toEqual(['assets/Zen-1.woff2', 'assets/index-abc.css', 'assets/index-abc.js', 'assets/tracos-1.js']);
  });

  it('a versão muda quando muda algum arquivo e não depende da ordem', () => {
    expect(versaoDaLista(['a', 'b'])).toBe(versaoDaLista(['b', 'a']));
    expect(versaoDaLista(['assets/index-abc.js'])).not.toBe(versaoDaLista(['assets/index-abd.js']));
    expect(gerarSw(MOLDE, ARQUIVOS)).not.toBe(gerarSw(MOLDE, [...ARQUIVOS, 'assets/novo-2.js']));
  });

  it('o molde sem uma das marcas não vira um sw.js que guarda nada', () => {
    expect(() => gerarSw(MOLDE.replace('/*__GUARDAR__*/ []', '[]'), ARQUIVOS)).toThrow(/marca/);
  });
});

describe('instalar e trocar de versão', () => {
  it('guarda o código, as fontes e a página na instalação', async () => {
    const sw = montar();
    await sw.esperar('install');
    const arquivos = [...sw.lojas.get('kotoba-arquivos')!.itens.keys()].sort();
    expect(arquivos).toEqual(guardarNaInstalacao(ARQUIVOS).map((a) => SITE + a).sort());
    expect([...sw.lojas.get('kotoba-pagina')!.itens.keys()]).toEqual([SITE]);
  });

  it('na troca, sai o que a versão nova não usa e os caches de fora do site ficam', async () => {
    const sw = montar(ARQUIVOS, ['kotoba-velho', 'outro-site']);
    const arquivos = new CacheFalso(sw.rede);
    sw.lojas.set('kotoba-arquivos', arquivos);
    await arquivos.put(SITE + 'assets/index-velho.js', new Response('velho'));
    await arquivos.put(SITE + 'assets/gato-1.webp', new Response('gato'));
    const vozes = new CacheFalso(sw.rede);
    sw.lojas.set('kotoba-vozes', vozes);
    await vozes.put(SITE + 'vozes/abc.mp3', new Response('voz'));

    await sw.esperar('activate');
    expect([...arquivos.itens.keys()]).toEqual([SITE + 'assets/gato-1.webp']);
    expect([...vozes.itens.keys()]).toEqual([SITE + 'vozes/abc.mp3']);
    expect([...sw.lojas.keys()]).not.toContain('kotoba-velho');
    expect([...sw.lojas.keys()]).toContain('outro-site');
    expect(sw.self.clients.claim).toHaveBeenCalled();
  });
});

describe('a página', () => {
  it('com internet vem da rede e fica guardada; sem internet abre a guardada, com qualquer endereço', async () => {
    const sw = montar();
    const online = await sw.pedir(pedido('./', { mode: 'navigate' }))!;
    expect(await online.text()).toBe(sw.conteudo(SITE));

    sw.estado.online = false;
    const offline = await sw.pedir(pedido('./?imprimir=kana', { mode: 'navigate' }))!;
    expect(offline.status).toBe(200);
    expect(await offline.text()).toBe(sw.conteudo(SITE));
  });

  it('com a rede pendurada, abre a guardada em 4 segundos', async () => {
    const sw = montar();
    await sw.esperar('install');
    vi.useFakeTimers();
    sw.estado.lenta = true;
    const resposta = sw.pedir(pedido('./', { mode: 'navigate' }))!;
    await vi.advanceTimersByTimeAsync(4000);
    expect(await (await resposta).text()).toBe(sw.conteudo(SITE));
  });

  it('sem internet e sem nada guardado, o erro é o do navegador', async () => {
    const sw = montar();
    sw.estado.online = false;
    await expect(sw.pedir(pedido('./', { mode: 'navigate' }))!).rejects.toThrow();
  });
});

describe('arquivos e falas', () => {
  it('a figura vem da rede uma vez e depois do guardado, também sem internet', async () => {
    const sw = montar();
    expect(await (await sw.pedir(pedido('assets/gato-1.webp'))!).text()).toBe(sw.conteudo(SITE + 'assets/gato-1.webp'));
    sw.estado.online = false;
    sw.estado.pedidos = [];
    expect(await (await sw.pedir(pedido('assets/gato-1.webp'))!).text()).toBe(sw.conteudo(SITE + 'assets/gato-1.webp'));
    expect(sw.estado.pedidos).toEqual([]);
  });

  it('a fala tocada fica guardada, e o pedaço que o <audio> pede sai certo (206)', async () => {
    const sw = montar();
    const url = SITE + 'vozes/abc.mp3';
    const inteiro = sw.conteudo(url);
    await sw.pedir(pedido('vozes/abc.mp3'))!;
    sw.estado.online = false;

    const parte = await sw.pedir(pedido('vozes/abc.mp3', { headers: new Headers({ Range: 'bytes=3-7' }) }))!;
    expect(parte.status).toBe(206);
    expect(parte.headers.get('Content-Range')).toBe(`bytes 3-7/${inteiro.length}`);
    expect(await parte.text()).toBe(inteiro.slice(3, 8));

    const doComeco = await sw.pedir(pedido('vozes/abc.mp3', { headers: new Headers({ Range: 'bytes=0-' }) }))!;
    expect(doComeco.status).toBe(206);
    expect(await doComeco.text()).toBe(inteiro);

    const fim = await sw.pedir(pedido('vozes/abc.mp3', { headers: new Headers({ Range: 'bytes=-4' }) }))!;
    expect(await fim.text()).toBe(inteiro.slice(-4));

    const fora = await sw.pedir(pedido('vozes/abc.mp3', { headers: new Headers({ Range: 'bytes=9999-' }) }))!;
    expect(fora.status).toBe(416);
  });

  it('a primeira vez com Range busca o arquivo inteiro na rede e guarda inteiro', async () => {
    const sw = montar();
    const url = SITE + 'vozes-pt/voz1/x.mp3';
    const parte = await sw.pedir(pedido('vozes-pt/voz1/x.mp3', { headers: new Headers({ Range: 'bytes=0-1' }) }))!;
    expect(parte.status).toBe(206);
    expect(await (await sw.lojas.get('kotoba-vozes')!.match(url))!.text()).toBe(sw.conteudo(url));
  });

  it('o que dá erro na rede não fica guardado', async () => {
    const sw = montar();
    const r = await sw.pedir(pedido('assets/nao-existe.png'))!;
    expect(r.status).toBe(404);
    expect(sw.lojas.get('kotoba-arquivos')!.itens.size).toBe(0);
  });

  it('o manifesto das vozes vem da rede quando dá, e sem internet o último', async () => {
    const sw = montar();
    await sw.pedir(pedido('vozes/manifesto.json'))!;
    sw.estado.online = false;
    expect(await (await sw.pedir(pedido('vozes/manifesto.json'))!).text()).toBe(sw.conteudo(SITE + 'vozes/manifesto.json'));
  });
});

describe('o que passa direto', () => {
  it('a nuvem (/api), outros sites, o próprio sw.js e pedidos que não são GET', () => {
    const sw = montar();
    expect(sw.pedir(pedido('api/professor'))).toBeUndefined();
    expect(sw.pedir(pedido('api/professor', { mode: 'navigate' }))).toBeUndefined();
    expect(sw.pedir(pedido('assets/x.js', { method: 'POST' }))).toBeUndefined();
    expect(sw.pedir(pedido('sw.js'))).toBeUndefined();
    expect(sw.pedir({ ...pedido('./'), url: 'https://cdn.outro.test/assets/x.js' })).toBeUndefined();
  });
});
