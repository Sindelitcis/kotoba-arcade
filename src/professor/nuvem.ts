/**
 * A cópia do progresso na nuvem (`/api/progresso`, nuvem/progresso.ts).
 *
 * - Ao abrir a página, lê a cópia. Se ela tem bem mais progresso que este navegador (navegador
 *   limpo, outro aparelho), nada é enviado e o professor oferece trazer a cópia (`copiaMelhor`).
 * - Depois, cada gravação manda o save, no máximo uma vez a cada `INTERVALO_MS`, e ao fechar a aba.
 * - Sem sessão (401), fica quieto até a pessoa entrar com a senha.
 */
import { signal } from '@preact/signals';
import { NUVEM } from '../games/conversa/cliente';
import { normalizeSave, type SaveData } from '../core/save';

export const INTERVALO_MS = 3 * 60_000;

type Fetch = typeof fetch;
type Estado = 'parado' | 'conferindo' | 'ligado' | 'sem-sessao' | 'segurando';

export const estadoDaCopia = signal<Estado>('parado');
/** A cópia da nuvem, quando ela tem mais progresso que este navegador. */
export const copiaMelhor = signal<{ save: SaveData; em: number } | null>(null);
export const ultimaCopia = signal<number | null>(null);

const cartas = (s: SaveData) => Object.keys(s.cards).length;

/** A cópia é bem mais completa que o local: não mandar por cima, oferecer trazer. */
export function copiaEhMelhor(local: SaveData, nuvem: SaveData): boolean {
  return cartas(nuvem) >= 20 && cartas(local) < cartas(nuvem) * 0.5;
}

let pendente: SaveData | null = null;
let ultimoEnvio = 0;
let timer: ReturnType<typeof setTimeout> | null = null;

export async function conferirCopia(local: SaveData, f: Fetch = fetch, base = NUVEM): Promise<void> {
  estadoDaCopia.value = 'conferindo';
  try {
    const r = await f(`${base}/progresso`, { credentials: 'same-origin' });
    if (r.status === 401) {
      estadoDaCopia.value = 'sem-sessao';
      return;
    }
    if (!r.ok) {
      estadoDaCopia.value = 'parado';
      return;
    }
    const d = (await r.json()) as { save: unknown; em?: number };
    if (d.save) {
      const nuvem = normalizeSave(d.save, Date.now());
      ultimaCopia.value = d.em ?? null;
      if (copiaEhMelhor(local, nuvem)) {
        copiaMelhor.value = { save: nuvem, em: d.em ?? 0 };
        estadoDaCopia.value = 'segurando';
        return;
      }
    }
    estadoDaCopia.value = 'ligado';
  } catch {
    estadoDaCopia.value = 'parado';
  }
}

export async function enviarCopia(save: SaveData, f: Fetch = fetch, base = NUVEM): Promise<boolean> {
  try {
    const r = await f(`${base}/progresso`, { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ save }), keepalive: JSON.stringify(save).length < 60_000 });
    if (r.status === 401) estadoDaCopia.value = 'sem-sessao';
    const d = (await r.json().catch(() => ({}))) as { ok?: boolean; em?: number; erro?: string };
    if (d.ok) {
      ultimaCopia.value = d.em ?? Date.now();
      return true;
    }
    if (d.erro === 'regride') estadoDaCopia.value = 'segurando';
    return false;
  } catch {
    return false;
  }
}

/** Chamado a cada gravação. Só manda quando a cópia está ligada, e espaçado. */
export function aoGravar(save: SaveData, agora: number): void {
  if (estadoDaCopia.value !== 'ligado') return;
  pendente = save;
  const falta = ultimoEnvio + INTERVALO_MS - agora;
  if (falta <= 0) {
    ultimoEnvio = agora;
    pendente = null;
    void enviarCopia(save);
  } else if (!timer) {
    timer = setTimeout(() => {
      timer = null;
      if (pendente) aoGravar(pendente, Date.now());
    }, falta);
  }
}

/** Ao sair da aba, o que estiver pendente vai na hora. */
export function enviarPendente(): void {
  if (estadoDaCopia.value !== 'ligado' || !pendente) return;
  ultimoEnvio = Date.now();
  const s = pendente;
  pendente = null;
  void enviarCopia(s);
}

/** Entrou com a senha agora: confere e liga. */
export async function religar(local: SaveData): Promise<void> {
  await conferirCopia(local);
  if (estadoDaCopia.value === 'ligado') {
    ultimoEnvio = Date.now();
    await enviarCopia(local);
  }
}
