/**
 * Teto de pedidos à professora sem sessão (enquanto a senha está desligada), guardado no KV
 * `TENTATIVAS`. Sem ele, a rota vira um proxy grátis da DeepSeek para qualquer um.
 *
 * - por endereço: `POR_IP` pedidos por dia (UTC);
 * - no total: `GLOBAL` pedidos por dia, de qualquer lugar.
 *
 * Cada pedido grava duas chaves; o plano gratuito do KV tem 1.000 gravações por dia, então o teto
 * global fica bem abaixo disso. O KV demora alguns segundos para espalhar a gravação e não garante
 * contagem exata com pedidos simultâneos: passam uns poucos a mais, o que basta aqui.
 */
import type { KV } from './tentativas';

export const TETO_PROFESSOR = { POR_IP: 60, GLOBAL: 300 } as const;

const DIA_S = 24 * 60 * 60;

const diaUtc = (agoraMs: number) => new Date(agoraMs).toISOString().slice(0, 10);

const lerN = (bruto: string | null): number => {
  const n = Number(bruto ?? '0');
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export type Barrado = { motivo: 'ip' | 'global'; esperar: number } | null;

/**
 * Confere o teto e, se couber, já conta o pedido. Devolve `null` (pode seguir) ou quem barrou e
 * quantos segundos faltam para o dia virar.
 */
export async function contarPedido(kv: KV, ip: string, agoraMs: number): Promise<Barrado> {
  const dia = diaUtc(agoraMs);
  const kIp = `prof:ip:${dia}:${ip}`;
  const kTotal = `prof:total:${dia}`;
  const [a, b] = await Promise.all([kv.get(kIp), kv.get(kTotal)]);
  const nIp = lerN(a);
  const nTotal = lerN(b);
  const esperar = Math.max(1, Math.ceil((Date.parse(`${dia}T00:00:00Z`) + DIA_S * 1000 - agoraMs) / 1000));
  if (nTotal >= TETO_PROFESSOR.GLOBAL) return { motivo: 'global', esperar };
  if (nIp >= TETO_PROFESSOR.POR_IP) return { motivo: 'ip', esperar };
  // O KV recusa mais de uma gravação por segundo na mesma chave: se a conta falhar, o pedido segue.
  await Promise.all([
    kv.put(kIp, String(nIp + 1), { expirationTtl: DIA_S + 3600 }).catch(() => undefined),
    kv.put(kTotal, String(nTotal + 1), { expirationTtl: DIA_S + 3600 }).catch(() => undefined),
  ]);
  return null;
}
