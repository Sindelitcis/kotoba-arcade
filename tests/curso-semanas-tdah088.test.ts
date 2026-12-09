// @vitest-environment node
/**
 * O perfil TDAH com a memória pior (12% abaixo da do FSRS), nos dois calendários dos testes (P5-M1).
 * Este teste trava o que o curso mede hoje, para não piorar: o pior atraso de cada calendário e a
 * maior sequência de dias de estudo sem parte nova. Leva uns 20 minutos cada.
 *
 * Medido em 07/12/2026 (com a revisão digitada de 15%, o resto da frente de retenção e as frases do
 * contraste e das notas na revisão, P5-M8):
 * - calendário 42: pior atraso 35 dias, 15 dias de estudo sem parte nova, fim do A2 no dia 3223;
 * - calendário 7: pior atraso 27 dias, 23 dias de estudo sem parte nova, fim do A2 no dia 3346.
 * (Antes do P5-M8: 33 d e 12 dias; 29 d e 14 dias.) P5-M8, decisão do usuário: ensinar bem vale mais
 * que a data; as frases novas na revisão tiram tempo das partes novas, e este perfil, que já não
 * cabia, pagou o preço.
 *
 * O alvo da auditoria (nada acima de 25 dias, nunca mais de 7 dias sem parte nova) fica em aberto.
 * Nenhuma das quatro tentativas chegou lá (a última, de P5-M1 depois do P5-M8: pôr na frente da rodada o que venceu há 7 dias, com a rodada crescendo até 40, baixou o pior atraso a 30 e 25 dias, mas deixou 17 e 21 dias sem parte nova e 12 no tdah2, acima da guarda de 7): a urgência em 7 dias para tudo, só pôr na frente da rodada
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
    // P1-M8: ~360 frases de uso a mais, decisão do usuário: 19 dias sem parte nova medidos (15 antes), teto 20 (+1%, arredondado para cima).
  it('calendário 42: o pior atraso e os dias sem parte nova não pioram', () => {
    conferir(simularAluno({ dias: 3600, semente: 11, memoria: 0.88, ...calendarioTdah(42) }), 35, 20);
  }, 3_600_000);
  it('calendário 7: o pior atraso e os dias sem parte nova não pioram', () => {
    // Avaliação cega (08/12/2026): o simulador passou a gravar o fim da rodada, como a tela, e não o
    // começo. A medida antiga era otimista: com a pausa da fila em 10 minutos, o pior atraso real era
    // 31 dias; com 5, 29 (まいつき). Com a leitura média do A2, decisão do usuário, o teto é o medido
    // (29) e fica abaixo dos 30 da garantia dos perfis 0,94.
    conferir(simularAluno({ dias: 3600, semente: 5, memoria: 0.88, ...calendarioTdah(7) }), 29, 23);
  }, 3_600_000);
});
