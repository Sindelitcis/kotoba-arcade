/**
 * O que cada parte do curso paga. Antes as moedas só vinham no fim da unidade inteira (umas 30
 * partes depois), e para quem tem TDAH a recompensa longe demais não conta (auditoria de 29/11/2026).
 * Agora toda parte feita dá XP e uma moeda; o fim da unidade continua com o bônus de sempre. Rever
 * uma parte já feita não paga de novo (`revendoParte`).
 */
import { MOEDAS_LICAO, XP_ACERTO, XP_LICAO } from '../jornada/andamento';

/** Moedas de cada parte feita. */
export const MOEDAS_PARTE = 1;

export interface Ganho {
  xp: number;
  moedas: number;
}

export function ganhoDaParte(revendo: boolean, concluiuUnidade: boolean, acertos: number): Ganho {
  if (revendo) return { xp: acertos * XP_ACERTO, moedas: 0 };
  return { xp: XP_LICAO + acertos * XP_ACERTO, moedas: MOEDAS_PARTE + (concluiuUnidade ? MOEDAS_LICAO : 0) };
}
