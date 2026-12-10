/**
 * Service worker do site: deixa estudar sem internet (no metrô, no avião, no celular sem sinal).
 *
 * Este arquivo é um molde. O build troca as três marcas abaixo (`src/offline/gerar-sw.ts`) e
 * publica o resultado como `sw.js`. Ele não passa pelo Vite: é JavaScript puro, sem import.
 *
 * - **A página** (index.html): rede primeiro, para a versão nova chegar sempre que houver
 *   internet; sem rede (ou com rede que não responde em 4 s), a última que veio.
 * - **Código e fontes** (`assets/*.js`, `.css`, `.woff2`): guardados na instalação. Os nomes têm
 *   hash, então o que está guardado nunca fica velho.
 * - **Figuras, músicas e efeitos** (o resto de `assets/`): guardados na primeira vez que tocam ou
 *   aparecem. Na troca de versão, sai o que a versão nova não usa mais.
 * - **Falas gravadas** (`vozes/`, `vozes-pt/`): guardadas na primeira vez que tocam. Os nomes
 *   também têm hash. O manifesto das vozes é rede primeiro, como a página.
 * - **`/api/`** (Conversa, Fuku-sensei, cópia na nuvem) e outros sites: passam direto, nunca
 *   guardados.
 *
 * Sem `skipWaiting`: a versão nova espera as abas da antiga fecharem, para não apagar um arquivo
 * que a aba aberta ainda vai pedir. Testes em `tests/offline-sw.test.ts`.
 */

const VERSAO = '__VERSAO__';
/** Código e fontes da versão, guardados na instalação (caminhos relativos ao site). */
const GUARDAR_NA_INSTALACAO = /*__GUARDAR__*/ [];
/** Todos os arquivos de `assets/` da versão: o que não está aqui sai do cache na troca. */
const ARQUIVOS_DA_VERSAO = /*__ATUAIS__*/ [];

const CACHE_PAGINA = 'kotoba-pagina';
const CACHE_ARQUIVOS = 'kotoba-arquivos';
const CACHE_VOZES = 'kotoba-vozes';
const CACHES_DO_SITE = [CACHE_PAGINA, CACHE_ARQUIVOS, CACHE_VOZES];
/** Com rede ruim, quanto esperar a página antes de abrir a guardada. */
const ESPERA_DA_PAGINA_MS = 4000;

const raiz = () => new URL('./', self.registration.scope);
const enderecoDaPagina = () => raiz().href;

/** O caminho dentro do site (`assets/x.js`, `vozes/a.mp3`), ou null se for de fora. */
function caminhoNoSite(url) {
  const base = raiz();
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return null;
  return url.pathname.slice(base.pathname.length);
}

/** Que tipo de pedido é, para escolher o jeito de responder. */
function tipoDoPedido(request) {
  if (request.method !== 'GET') return null;
  const url = new URL(request.url);
  const caminho = caminhoNoSite(url);
  if (caminho === null) return null;
  if (caminho === 'api' || caminho.startsWith('api/')) return null;
  if (caminho === 'sw.js') return null;
  if (request.mode === 'navigate') return 'pagina';
  if (caminho === 'vozes/manifesto.json' || caminho === 'vozes-pt/manifesto.json') return 'manifesto';
  if (caminho.startsWith('vozes/') || caminho.startsWith('vozes-pt/')) return 'voz';
  if (caminho.startsWith('assets/')) return 'arquivo';
  return null;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const arquivos = await caches.open(CACHE_ARQUIVOS);
      const faltam = [];
      for (const c of GUARDAR_NA_INSTALACAO) {
        const url = new URL(c, raiz()).href;
        if (!(await arquivos.match(url))) faltam.push(url);
      }
      await arquivos.addAll(faltam);
      const pagina = await caches.open(CACHE_PAGINA);
      const resposta = await fetch(enderecoDaPagina(), { cache: 'no-cache' });
      if (resposta.ok) await pagina.put(enderecoDaPagina(), resposta);
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const nome of await caches.keys()) {
        if (nome.startsWith('kotoba-') && !CACHES_DO_SITE.includes(nome)) await caches.delete(nome);
      }
      const atuais = new Set(ARQUIVOS_DA_VERSAO);
      const arquivos = await caches.open(CACHE_ARQUIVOS);
      for (const pedido of await arquivos.keys()) {
        const caminho = caminhoNoSite(new URL(pedido.url));
        if (caminho !== null && !atuais.has(caminho)) await arquivos.delete(pedido);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const tipo = tipoDoPedido(event.request);
  if (tipo === 'pagina') event.respondWith(daPagina(event.request));
  else if (tipo === 'manifesto') event.respondWith(redePrimeiro(event.request, CACHE_VOZES));
  else if (tipo === 'voz') event.respondWith(guardadoPrimeiro(event.request, CACHE_VOZES));
  else if (tipo === 'arquivo') event.respondWith(guardadoPrimeiro(event.request, CACHE_ARQUIVOS));
});

/** Responde em até `ms`; passado isso, rejeita (a rede continua e ainda atualiza o cache). */
function comPrazo(promessa, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('demorou')), ms);
    promessa.then(
      (r) => {
        clearTimeout(t);
        resolve(r);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}

/** A página: rede primeiro; sem rede, a guardada (qualquer endereço do site abre a mesma página). */
async function daPagina(request) {
  const cache = await caches.open(CACHE_PAGINA);
  const daRede = fetch(request).then(async (r) => {
    if (r.ok && r.type !== 'opaqueredirect' && !r.redirected) await cache.put(enderecoDaPagina(), r.clone());
    return r;
  });
  // Se a guardada já respondeu, a falha da rede depois não é erro de ninguém.
  daRede.catch(() => {});
  try {
    return await comPrazo(daRede, ESPERA_DA_PAGINA_MS);
  } catch {
    const guardada = await cache.match(enderecoDaPagina());
    if (guardada) return guardada;
    return daRede;
  }
}

/** Rede primeiro, guardando a resposta; sem rede, a última guardada. */
async function redePrimeiro(request, nomeDoCache) {
  const cache = await caches.open(nomeDoCache);
  try {
    const r = await fetch(request);
    if (r.ok) await cache.put(request.url, r.clone());
    return r;
  } catch (erro) {
    const guardada = await cache.match(request.url);
    if (guardada) return guardada;
    throw erro;
  }
}

/**
 * Guardado primeiro: o nome tem hash, então o guardado vale para sempre. O que ainda não está
 * guardado vem da rede inteiro (sem Range) e fica guardado. O `<audio>` pede pedaços (Range); o
 * Safari só toca se a resposta for 206 com o pedaço certo, então o pedaço sai do arquivo guardado.
 */
async function guardadoPrimeiro(request, nomeDoCache) {
  const cache = await caches.open(nomeDoCache);
  let resposta = await cache.match(request.url);
  if (!resposta) {
    const r = await fetch(request.url, { credentials: 'same-origin' });
    if (!r.ok) return r;
    await cache.put(request.url, r.clone());
    resposta = r;
  }
  const range = request.headers.get('range');
  return range ? pedaco(resposta, range) : resposta;
}

/** A resposta 206 com os bytes pedidos em `bytes=inicio-fim` (ou 416, se o pedido não cabe). */
async function pedaco(resposta, range) {
  const corpo = await resposta.arrayBuffer();
  const total = corpo.byteLength;
  const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  let inicio;
  let fim;
  if (m && m[1] !== '') {
    inicio = Number(m[1]);
    fim = m[2] !== '' ? Math.min(Number(m[2]), total - 1) : total - 1;
  } else if (m && m[2] !== '') {
    inicio = Math.max(total - Number(m[2]), 0);
    fim = total - 1;
  }
  if (inicio === undefined || fim === undefined || inicio > fim || inicio >= total) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${total}` } });
  }
  const headers = new Headers(resposta.headers);
  headers.set('Content-Range', `bytes ${inicio}-${fim}/${total}`);
  headers.set('Content-Length', String(fim - inicio + 1));
  headers.set('Accept-Ranges', 'bytes');
  return new Response(corpo.slice(inicio, fim + 1), { status: 206, statusText: 'Partial Content', headers });
}
