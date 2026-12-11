/**
 * Liga o service worker (`src/offline/sw.js`, publicado como `sw.js`) e guarda o que os Ajustes
 * mostram sobre usar sem internet, instalar como app e proteger o progresso.
 *
 * Só no site publicado. No `npm run dev` não há `sw.js`, e no build do e2e ele fica desligado
 * para os testes não guardarem nada entre si, a não ser no teste que pede `?sw=1`.
 */
import { signal } from '@preact/signals';

/** Em que pé está o uso sem internet neste aparelho. */
/** `falhou`: o site publicado tentou guardar e não conseguiu; tenta de novo na próxima vez que abrir. */
export type EstadoSemInternet = 'sem-suporte' | 'desligado' | 'preparando' | 'pronto' | 'falhou';

export const semInternet = signal<EstadoSemInternet>('desligado');
/** O navegador ofereceu instalar (Chrome, Edge, Android). No iPhone isso nunca vem. */
export const podeInstalar = signal(false);
/** Já abriu como app instalado. */
export const instalado = signal(false);
/** O navegador prometeu não apagar o progresso sozinho (`navigator.storage.persist`). */
export const progressoProtegido = signal<boolean | null>(null);

interface PedidoDeInstalar extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
let pedidoDeInstalar: PedidoDeInstalar | null = null;

/** Se este build liga o service worker: o publicado sempre; o do e2e só com `?sw=1`. */
export function deveRegistrar(env: { PROD: boolean; MODE: string }, busca: string): boolean {
  if (!env.PROD) return false;
  if (env.MODE === 'e2e') return new URLSearchParams(busca).get('sw') === '1';
  return true;
}

/** iPhone e iPad: lá não existe botão de instalar, é pelo Compartilhar do Safari. */
export function ehIos(userAgent: string, toque: number): boolean {
  return /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && toque > 1);
}

export function ligarSemInternet(): void {
  if (typeof window === 'undefined') return;
  instalado.value = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
  void lerProtecao();

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    pedidoDeInstalar = e as PedidoDeInstalar;
    podeInstalar.value = true;
  });
  window.addEventListener('appinstalled', () => {
    pedidoDeInstalar = null;
    podeInstalar.value = false;
    instalado.value = true;
    void lerProtecao();
  });

  if (!('serviceWorker' in navigator)) {
    semInternet.value = 'sem-suporte';
    return;
  }
  if (!deveRegistrar(import.meta.env, location.search)) return;
  semInternet.value = 'preparando';
  const registrar = () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then(() => {
        semInternet.value = 'pronto';
      })
      .catch(() => {
        semInternet.value = 'falhou';
      });
  };
  // Depois da página carregar: guardar o código não disputa a rede com a primeira tela.
  if (document.readyState === 'complete') registrar();
  else window.addEventListener('load', registrar, { once: true });
}

async function lerProtecao(): Promise<void> {
  try {
    progressoProtegido.value = navigator.storage?.persisted ? await navigator.storage.persisted() : null;
  } catch {
    progressoProtegido.value = null;
  }
}

/** Abre o pedido de instalar do navegador. Instalado, também pede para proteger o progresso. */
export async function instalar(): Promise<void> {
  const pedido = pedidoDeInstalar;
  if (!pedido) return;
  await pedido.prompt();
  const { outcome } = await pedido.userChoice;
  pedidoDeInstalar = null;
  podeInstalar.value = false;
  if (outcome === 'accepted') await protegerProgresso();
}

/** Pede ao navegador para não apagar o progresso sozinho quando faltar espaço. */
export async function protegerProgresso(): Promise<boolean> {
  try {
    if (navigator.storage?.persist) progressoProtegido.value = await navigator.storage.persist();
  } catch {
    // Sem a API, fica como estava: o backup continua sendo o caminho.
  }
  return progressoProtegido.value === true;
}
