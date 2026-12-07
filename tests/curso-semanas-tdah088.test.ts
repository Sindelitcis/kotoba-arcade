// @vitest-environment node
/**
 * O perfil TDAH com a memória pior (12% abaixo da do FSRS), nos dois calendários dos testes (P5-M1).
 * Este teste trava o que o curso mede hoje, para não piorar: o pior atraso de cada calendário e a
 * maior sequência de dias de estudo sem parte nova. Leva uns 20 minutos cada.
 *
 * Medido em 07/12/2026 (com a revisão digitada de 15% e o resto da frente de retenção):
 * - calendário 42: pior atraso 33 dias (w:いらっしゃいませ, dia 2835), 12 dias de estudo sem parte nova,
 *   fim do A2 no dia 3118;
 * - calendário 7: pior atraso 29 dias (w:東口, dia 2264), 14 dias de estudo sem parte nova, fim do A2
 *   no dia 3283.
 *
 * O alvo da auditoria (nada acima de 25 dias, nunca mais de 7 dias sem parte nova) fica em aberto.
 * Nenhuma das três tentativas chegou lá: a urgência em 7 dias para tudo, só pôr na frente da rodada
 * o que venceu há 7 dias, e uma rodada maior para os vencidos há 7+ dias. Com memória 0,88 e 10 a 20
 * minutos por dia, a fila passa da capacidade das rodadas, e o que a encurta tira tempo das partes
 * novas: a melhor tentativa deu 30 dias e fez o perfil 0,94 (tdah2) passar do teto do fim do A2.
 * Fechar o alvo pede mexer no ritmo do curso, o que o Rafael não quer. O perfil 0,94 continua com
 * nada acima de 30 dias (`curso-semanas-tdah`, `-tdah2`).
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { calendarioTdah, maiorSequenciaSemNovidade, simularAluno, type Simulacao } from './aluno-simulado';

const ULTIMA = Math.max(...UNIDADES.map((u) => u.ordem));

function conferir(sim: Simulacao, piorAtraso: number, semParteNova: number): void {
  expect(sim.dias.at(-1)!.ate).toBe(ULTIMA);
  const pior = sim.dias.reduce((a, b) => (b.piorAtraso > a.piorAtraso ? b : a));
  expect(pior.piorAtraso, `${pior.cartaMaisAtrasada} no dia ${pior.dia}`).toBeLessThanOrEqual(piorAtraso);
  expect(maiorSequenciaSemNovidade(sim, ULTIMA)).toBeLessThanOrEqual(semParteNova);
}

describe('TDAH com memória 0,88 até o fim do A2', () => {
  it('calendário 42: o pior atraso e os dias sem parte nova não pioram', () => {
    conferir(simularAluno({ dias: 3600, semente: 11, memoria: 0.88, ...calendarioTdah(42) }), 33, 12);
  }, 3_600_000);
  it('calendário 7: o pior atraso e os dias sem parte nova não pioram', () => {
    conferir(simularAluno({ dias: 3600, semente: 5, memoria: 0.88, ...calendarioTdah(7) }), 29, 14);
  }, 3_600_000);
});
