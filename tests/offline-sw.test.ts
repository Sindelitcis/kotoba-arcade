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
  /** `corpos` troca o que o servidor devolve num endereço (uma fala regravada, um manifesto). */
  const estado = { online: true, pedidos: [] as string[], lenta: false, corpos: {} as Record<string, string> };
  const conteudo = (u: string) => estado.corpos[u] ?? `conteudo de ${u}`;
  /** Como a Cloudflare: cada conteúdo tem a sua ETag, e If-None-Match com a mesma dá 304. */
  const etagDe = (corpo: string) => `"${Buffer.from(corpo).toString('hex')}"`;
  const rede = vi.fn(async (r: string | Pedido, init?: { headers?: HeadersInit }): Promise<Response> => {
    const url = typeof r === 'string' ? r : r.url;
    estado.pedidos.push(url);
    if (estado.lenta) return new Promise(() => {});
    if (!estado.online) throw new TypeError('Failed to fetch');
    if (url.includes('nao-existe')) return new Response('não achei', { status: 404 });
    const corpo = conteudo(url);
    const etag = etagDe(corpo);
    if (new Headers(init?.headers).get('If-None-Match') === etag) return new Response(null, { status: 304, headers: { ETag: etag } });
    return new Response(corpo, { status: 200, headers: { 'Content-Type': 'text/plain', ETag: etag } });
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
  const pendentes: Promise<unknown>[] = [];
  const pedir = (p: Pedido): Promise<Response> | undefined => {
    let resposta: Promise<Response> | undefined;
    ouvintes.fetch!({ request: p, respondWith: (r: Promise<Response>) => (resposta = r), waitUntil: (x: Promise<unknown>) => pendentes.push(x) });
    return resposta;
  };
  /** Espera o que o sw deixou rodando depois de responder (a conferida das falas). */
  const terminar = async () => {
    while (pendentes.length) await pendentes.shift();
  };
  return { estado, rede, lojas, self, esperar, pedir, terminar, conteudo };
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

  // Revisão de 11/12/2026: o manifesto do português mora em vozes-pt/voz1/, e o sw só reconhecia
  // vozes-pt/manifesto.json. Ele era guardado como uma fala e nunca mais vinha da rede, então fala
  // nova em português não tocava para quem já tinha aberto o site.
  it('o manifesto das falas em português (vozes-pt/voz1/) também vem da rede quando dá', async () => {
    const sw = montar();
    const url = SITE + 'vozes-pt/voz1/manifesto.json';
    await sw.pedir(pedido('vozes-pt/voz1/manifesto.json'))!;
    sw.estado.corpos[url] = '{"falas":{"nova":"n.mp3"}}';
    expect(await (await sw.pedir(pedido('vozes-pt/voz1/manifesto.json'))!).text()).toBe('{"falas":{"nova":"n.mp3"}}');
    sw.estado.online = false;
    expect(await (await sw.pedir(pedido('vozes-pt/voz1/manifesto.json'))!).text()).toBe('{"falas":{"nova":"n.mp3"}}');
  });
});

// Revisão de 11/12/2026: o nome da fala vem do texto e da voz, não do som. Regravar (o --refazer
// do gravar_vozes.py, que corrige acento) troca o som e mantém o nome, e a fala guardada valia
// para sempre: a pronúncia corrigida não chegava a quem já tinha ouvido a errada.
describe('fala regravada com o mesmo nome', () => {
  const DIA = 24 * 60 * 60 * 1000;
  const FALA = SITE + 'vozes/abc.mp3';

  it('no mesmo dia, a guardada toca sem ir à rede', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-11T10:00:00Z') });
    const sw = montar();
    await sw.pedir(pedido('vozes/abc.mp3'))!;
    const antes = sw.estado.pedidos.length;
    vi.setSystemTime(new Date('2026-12-11T20:00:00Z'));
    expect(await (await sw.pedir(pedido('vozes/abc.mp3'))!).text()).toBe(`conteudo de ${FALA}`);
    await sw.terminar();
    expect(sw.estado.pedidos.length).toBe(antes);
  });

  it('passado um dia, toca a guardada na hora e confere em segundo plano; a regravada vem na próxima vez', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-11T10:00:00Z') });
    const sw = montar();
    await sw.pedir(pedido('vozes/abc.mp3'))!;
    sw.estado.corpos[FALA] = 'regravada';
    vi.setSystemTime(Date.now() + DIA + 1);
    expect(await (await sw.pedir(pedido('vozes/abc.mp3'))!).text()).toBe(`conteudo de ${FALA}`);
    await sw.terminar();
    expect(await (await sw.pedir(pedido('vozes/abc.mp3'))!).text()).toBe('regravada');
    const parte = await sw.pedir(pedido('vozes/abc.mp3', { headers: new Headers({ Range: 'bytes=0-2' }) }))!;
    expect(parte.status).toBe(206);
    expect(await parte.text()).toBe('reg');
  });

  it('a que não mudou custa só um 304, e a conferida seguinte espera mais um dia', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-11T10:00:00Z') });
    const sw = montar();
    await sw.pedir(pedido('vozes-pt/voz1/x.mp3'))!;
    vi.setSystemTime(Date.now() + DIA + 1);
    await sw.pedir(pedido('vozes-pt/voz1/x.mp3'))!;
    await sw.terminar();
    expect(await sw.rede.mock.results.at(-1)!.value).toHaveProperty('status', 304);
    const antes = sw.estado.pedidos.length;
    vi.setSystemTime(Date.now() + DIA / 2);
    expect(await (await sw.pedir(pedido('vozes-pt/voz1/x.mp3'))!).text()).toBe(sw.conteudo(SITE + 'vozes-pt/voz1/x.mp3'));
    await sw.terminar();
    expect(sw.estado.pedidos.length).toBe(antes);
  });

  it('a cópia guardada não leva o tamanho nem a compressão da rede, que não valem para o corpo já aberto', async () => {
    const sw = montar();
    sw.rede.mockImplementationOnce(async () => new Response('fala', { headers: { 'Content-Encoding': 'gzip', 'Content-Length': '99', ETag: '"x"' } }));
    await sw.pedir(pedido('vozes/abc.mp3'))!;
    const guardada = (await sw.lojas.get('kotoba-vozes')!.match(FALA))!;
    expect(guardada.headers.get('Content-Encoding')).toBeNull();
    expect(guardada.headers.get('Content-Length')).toBeNull();
    expect(guardada.headers.get('ETag')).toBe('"x"');
    expect(await guardada.text()).toBe('fala');
  });

  it('o <audio> pede pedaços várias vezes: a conferida vai à rede uma vez só', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-11T10:00:00Z') });
    const sw = montar();
    await sw.pedir(pedido('vozes/abc.mp3'))!;
    vi.setSystemTime(Date.now() + DIA + 1);
    const antes = sw.estado.pedidos.length;
    await Promise.all([0, 1, 2].map(() => sw.pedir(pedido('vozes/abc.mp3', { headers: new Headers({ Range: 'bytes=0-' }) }))!));
    await sw.terminar();
    expect(sw.estado.pedidos.length).toBe(antes + 1);
  });

  it('sem internet, a conferida falha quieta e a guardada continua tocando', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-11T10:00:00Z') });
    const sw = montar();
    await sw.pedir(pedido('vozes/abc.mp3'))!;
    sw.estado.online = false;
    vi.setSystemTime(Date.now() + DIA + 1);
    expect(await (await sw.pedir(pedido('vozes/abc.mp3'))!).text()).toBe(`conteudo de ${FALA}`);
    await sw.terminar();
    expect(await (await sw.pedir(pedido('vozes/abc.mp3'))!).text()).toBe(`conteudo de ${FALA}`);
  });
});

// Revisão de 11/12/2026: as falas guardadas nunca saíam, nem as que os manifestos não usam mais.
describe('falas que os manifestos não usam mais', () => {
  const MANIFESTO_JP = JSON.stringify({ versao: 2, falas: { 'あ': { metan: 'a.mp3' }, 'い': { metan: 'i.mp3', mao: 'i2.mp3' } } });
  const MANIFESTO_PT = JSON.stringify({ versao: 1, voz: 'voz1', falas: { 'Oi': 'b.mp3' } });

  async function comFalasGuardadas() {
    const sw = montar();
    const vozes = new CacheFalso(sw.rede);
    sw.lojas.set('kotoba-vozes', vozes);
    for (const c of ['vozes/a.mp3', 'vozes/i2.mp3', 'vozes/velha.mp3', 'vozes/manifesto.json', 'vozes-pt/voz1/b.mp3', 'vozes-pt/voz1/velha.mp3', 'vozes-pt/voz1/manifesto.json']) {
      await vozes.put(SITE + c, new Response('guardado'));
    }
    return { sw, vozes, chaves: () => [...vozes.itens.keys()].map((u) => u.slice(SITE.length)).sort() };
  }

  it('saem na troca de versão; as que os manifestos usam e os próprios manifestos ficam', async () => {
    const { sw, chaves } = await comFalasGuardadas();
    sw.estado.corpos[SITE + 'vozes/manifesto.json'] = MANIFESTO_JP;
    sw.estado.corpos[SITE + 'vozes-pt/voz1/manifesto.json'] = MANIFESTO_PT;
    await sw.esperar('activate');
    expect(chaves()).toEqual(['vozes-pt/voz1/b.mp3', 'vozes-pt/voz1/manifesto.json', 'vozes/a.mp3', 'vozes/i2.mp3', 'vozes/manifesto.json']);
  });

  it('sem internet, ou com manifesto que não dá para ler, nada sai', async () => {
    const { sw, chaves } = await comFalasGuardadas();
    const tudo = chaves();
    sw.estado.corpos[SITE + 'vozes/manifesto.json'] = 'não é json';
    sw.estado.corpos[SITE + 'vozes-pt/voz1/manifesto.json'] = JSON.stringify({ falas: {} });
    await sw.esperar('activate');
    expect(chaves()).toEqual(tudo);

    const outro = await comFalasGuardadas();
    outro.sw.estado.online = false;
    await outro.sw.esperar('activate');
    expect(outro.chaves()).toEqual(tudo);
    expect(outro.sw.self.clients.claim).toHaveBeenCalled();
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
