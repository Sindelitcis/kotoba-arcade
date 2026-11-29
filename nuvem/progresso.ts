/**
 * A cópia do progresso na nuvem (Workers KV, binding PROGRESSO). O site é de uma pessoa só, então
 * há um save só, atrás da mesma senha da Conversa.
 *
 * - `save`: a cópia mais recente;
 * - `save:AAAA-MM-DD`: a primeira cópia de cada dia, guardada por 60 dias, para desfazer um estrago.
 *
 * Um save com bem menos cartas que o guardado (navegador limpo, outro aparelho) não passa por cima:
 * a resposta é `regride`, e a tela oferece trazer a cópia da nuvem.
 */
import type { KV } from './tentativas';

export const MAX_PROGRESSO = 6_000_000;
const DIARIA_TTL_S = 60 * 24 * 60 * 60;

const cartas = (s: unknown): number => {
  const c = (s as { cards?: unknown } | null)?.cards;
  return c && typeof c === 'object' ? Object.keys(c).length : 0;
};

export async function lerProgresso(kv: KV): Promise<{ save: unknown; em?: number }> {
  const bruto = await kv.get('save');
  if (!bruto) return { save: null };
  try {
    return JSON.parse(bruto) as { save: unknown; em: number };
  } catch {
    return { save: null };
  }
}

export async function salvarProgresso(kv: KV, save: object, agora: number): Promise<{ ok: true; em: number } | { ok: false; erro: 'regride'; cartas: number }> {
  const antes = await lerProgresso(kv);
  const guardadas = cartas(antes.save);
  if (guardadas >= 20 && cartas(save) < guardadas * 0.5) return { ok: false, erro: 'regride', cartas: guardadas };
  const valor = JSON.stringify({ save, em: agora });
  const dia = new Date(agora).toISOString().slice(0, 10);
  if (!(await kv.get(`save:${dia}`))) await kv.put(`save:${dia}`, valor, { expirationTtl: DIARIA_TTL_S });
  await kv.put('save', valor);
  return { ok: true, em: agora };
}
