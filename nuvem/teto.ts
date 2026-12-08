/**
 * Teto de pedidos à professora sem sessão (enquanto a senha está desligada), guardado no KV
 * `TENTATIVAS`. Sem ele, a rota vira um proxy grátis da DeepSeek para qualquer um.
 *
 * Só há o teto do dia, para todos juntos: `GLOBAL` pedidos por dia (UTC). O teto por endereço (60) saiu
 * a pedido do Rafael, que batia nele estudando: quem usa o site é ele, e o saldo é dele.
 *
 * Cada pedido grava uma chave só. O plano gratuito do KV tem 1.000 gravações por dia na conta inteira
 * (a cópia do progresso também grava), então o teto fica abaixo disso, com folga. O KV demora alguns
 * segundos para espalhar a gravação e não garante contagem exata com pedidos simultâneos: passam uns
 * poucos a mais, o que basta aqui. Com sessão (senha), não há teto nenhum.
 */
import type { KV } from './tentativas';

export const TETO_PROFESSOR = { GLOBAL: 700 } as const;

const DIA_S = 24 * 60 * 60;

const diaUtc = (agoraMs: number) => new Date(agoraMs).toISOString().slice(0, 10);

const lerN = (bruto: string | null): number => {
  const n = Number(bruto ?? '0');
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export type Barrado = { motivo: 'global'; esperar: number } | null;

/**
 * Confere o teto e, se couber, já conta o pedido. Devolve `null` (pode seguir) ou quem barrou e
 * quantos segundos faltam para o dia virar.
 */
export async function contarPedido(kv: KV, _ip: string, agoraMs: number): Promise<Barrado> {
  const dia = diaUtc(agoraMs);
  const kTotal = `prof:total:${dia}`;
  const nTotal = lerN(await kv.get(kTotal));
  const esperar = Math.max(1, Math.ceil((Date.parse(`${dia}T00:00:00Z`) + DIA_S * 1000 - agoraMs) / 1000));
  if (nTotal >= TETO_PROFESSOR.GLOBAL) return { motivo: 'global', esperar };
  // O KV recusa mais de uma gravação por segundo na mesma chave: se a conta falhar, o pedido segue.
  await kv.put(kTotal, String(nTotal + 1), { expirationTtl: DIA_S + 3600 }).catch(() => undefined);
  return null;
}
