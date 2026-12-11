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
 * - **Falas gravadas** (`vozes/`, `vozes-pt/voz1/`): guardadas na primeira vez que tocam. O nome
 *   vem do texto e da voz, não do som: regravar (corrigir um acento) mantém o nome. Por isso a fala
 *   guardada toca na hora e, se faz mais de um dia que foi conferida, o sw pergunta ao servidor em
 *   segundo plano se ela mudou (If-None-Match: sem mudança é um 304 de poucos bytes); a regravada
 *   toca da próxima vez. Na troca de versão, sai a fala que nenhum manifesto usa mais.
 * - **Manifestos das vozes** (`vozes/manifesto.json`, `vozes-pt/voz1/manifesto.json`): rede
 *   primeiro, como a página.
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
/** De quanto em quanto tempo uma fala guardada é conferida com o servidor (pode ter sido regravada). */
const CONFERIR_FALA_MS = 24 * 60 * 60 * 1000;
/** Quando a fala guardada foi conferida pela última vez (ms), num cabeçalho da cópia guardada. */
const CONFERIDA_EM = 'X-Kotoba-Conferida';
/** Na troca de versão, quanto esperar cada manifesto antes de desistir de limpar as falas. */
const ESPERA_DO_MANIFESTO_MS = 10000;

const raiz = () => new URL('./', self.registration.scope);
const enderecoDaPagina = () => raiz().href;

/** O caminho dentro do site (`assets/x.js`, `vozes/a.mp3`), ou null se for de fora. */
function caminhoNoSite(url) {
  const base = raiz();
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return null;
  return url.pathname.slice(base.pathname.length);
}

const ehDasVozes = (caminho) => caminho.startsWith('vozes/') || caminho.startsWith('vozes-pt/');
/** `vozes/manifesto.json` e o de cada voz em português (`vozes-pt/voz1/manifesto.json`). */
const ehManifesto = (caminho) => caminho === 'manifesto.json' || caminho.endsWith('/manifesto.json');

/** Que tipo de pedido é, para escolher o jeito de responder. */
function tipoDoPedido(request) {
  if (request.method !== 'GET') return null;
  const url = new URL(request.url);
  const caminho = caminhoNoSite(url);
  if (caminho === null) return null;
  if (caminho === 'api' || caminho.startsWith('api/')) return null;
  if (caminho === 'sw.js') return null;
  if (request.mode === 'navigate') return 'pagina';
  if (ehDasVozes(caminho)) return ehManifesto(caminho) ? 'manifesto' : 'voz';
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
      await limparFalas();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const tipo = tipoDoPedido(event.request);
  if (tipo === 'pagina') event.respondWith(daPagina(event.request));
  else if (tipo === 'manifesto') event.respondWith(redePrimeiro(event.request, CACHE_VOZES));
  else if (tipo === 'voz') event.respondWith(daFala(event));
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

/** Falas que estão sendo conferidas agora: o `<audio>` pede vários pedaços da mesma de uma vez. */
const conferindo = new Set();

/**
 * Uma fala gravada: guardada primeiro, como os outros arquivos, mas com a conferida de cada dia
 * (ver o comentário do topo). A primeira vez vem da rede inteira e fica guardada já conferida.
 */
async function daFala(event) {
  const request = event.request;
  const cache = await caches.open(CACHE_VOZES);
  let resposta = await cache.match(request.url);
  if (!resposta) {
    const r = await fetch(request.url, { credentials: 'same-origin' });
    if (!r.ok) return r;
    resposta = await conferida(r);
    await cache.put(request.url, resposta.clone());
  } else if (!conferindo.has(request.url) && Date.now() - Number(resposta.headers.get(CONFERIDA_EM) ?? 0) >= CONFERIR_FALA_MS) {
    conferindo.add(request.url);
    event.waitUntil(conferirFala(cache, request.url, resposta.headers.get('ETag')).finally(() => conferindo.delete(request.url)));
  }
  const range = request.headers.get('range');
  return range ? pedaco(resposta, range) : resposta;
}

/** A resposta com o carimbo de agora: a próxima conferida só daqui a `CONFERIR_FALA_MS`. */
async function conferida(r) {
  const headers = new Headers(r.headers);
  // O corpo aqui já vem aberto: o tamanho e a compressão da rede não valem mais para ele.
  headers.delete('Content-Encoding');
  headers.delete('Content-Length');
  headers.set(CONFERIDA_EM, String(Date.now()));
  return new Response(await r.arrayBuffer(), { status: 200, statusText: 'OK', headers });
}

/** Pergunta ao servidor se a fala mudou. Igual (304): só renova o carimbo. Outra: troca a guardada. */
async function conferirFala(cache, url, etag) {
  try {
    const headers = etag ? { 'If-None-Match': etag } : {};
    const r = await fetch(url, { headers, cache: 'no-store', credentials: 'same-origin' });
    if (r.status === 304) {
      const guardada = await cache.match(url);
      if (guardada) await cache.put(url, await conferida(guardada));
    } else if (r.ok) {
      await cache.put(url, await conferida(r));
    }
  } catch {
    // Sem internet: a guardada continua valendo e a conferida fica para a próxima vez.
  }
}

/**
 * Tira do cache as falas que nenhum manifesto usa mais (regravadas com outra voz, texto que saiu
 * do curso). Cada pasta de falas tem o seu manifesto (`vozes/`, `vozes-pt/voz1/`). Sem internet,
 * ou com manifesto que não dá para ler, aquela pasta fica como está.
 */
async function limparFalas() {
  const vozes = await caches.open(CACHE_VOZES);
  const usadasPorPasta = new Map();
  for (const pedido of await vozes.keys()) {
    const caminho = caminhoNoSite(new URL(pedido.url));
    if (caminho === null || !ehDasVozes(caminho) || ehManifesto(caminho)) continue;
    const pasta = caminho.slice(0, caminho.lastIndexOf('/') + 1);
    if (!usadasPorPasta.has(pasta)) usadasPorPasta.set(pasta, await falasDoManifesto(vozes, pasta));
    const usadas = usadasPorPasta.get(pasta);
    if (usadas && !usadas.has(caminho.slice(pasta.length))) await vozes.delete(pedido);
  }
}

/** Os arquivos que o manifesto da pasta usa, ou null se não deu para saber (aí nada sai). */
async function falasDoManifesto(vozes, pasta) {
  try {
    const url = new URL(pasta + 'manifesto.json', raiz()).href;
    const r = await comPrazo(fetch(url, { cache: 'no-cache', credentials: 'same-origin' }), ESPERA_DO_MANIFESTO_MS);
    if (!r.ok) return null;
    const texto = await r.text();
    const falas = JSON.parse(texto).falas;
    if (typeof falas !== 'object' || falas === null) return null;
    const usadas = new Set();
    for (const f of Object.values(falas)) {
      if (typeof f === 'string') usadas.add(f);
      else if (typeof f === 'object' && f !== null) for (const a of Object.values(f)) if (typeof a === 'string') usadas.add(a);
    }
    if (usadas.size === 0) return null;
    // O manifesto que veio agora também fica guardado, para abrir sem internet já certo.
    await vozes.put(url, new Response(texto, { status: 200, headers: { 'Content-Type': 'application/json' } }));
    return usadas;
  } catch {
    return null;
  }
}
