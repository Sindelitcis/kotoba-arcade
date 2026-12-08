// @vitest-environment node
/**
 * O perfil TDAH com outro calendário de faltas e sumiços (`calendarioTdah(7)`): na quarta rodada da
 * auditoria de retenção (05/12/2026), foi nele que こそあど ficou 62 dias sem voltar. Mesmo critério de
 * `curso-semanas-tdah.test.ts`, olhando todos os dias. Leva uns 5 minutos.
 */
import { describe, expect, it } from 'vitest';
import { calendarioTdah, coberturaDaFaixa, conferirRetencao, erroDaPrevisao, simularAluno } from './aluno-simulado';

describe('TDAH, outro calendário, até o fim do A2', () => {
  it('nada fica um mês sem voltar em dia nenhum e o curso nunca para semanas', () => {
    const sim = simularAluno({ dias: 2500, semente: 5, memoria: 0.94, ...calendarioTdah(7) });
    conferirRetencao(sim);
    // P5-M3 e M7: o fim do A2 não piora mais de 5% (1701 antes da recordação digitada). P5-M8, decisão
    // do usuário: ensinar bem vale mais que a data. As frases de contraste e de nota na revisão levaram
    // o fim ao dia 1994; o teto é o medido mais 1%.
    // P1-M8: ~360 frases de uso a mais, decisão do usuário: o fim do A2 foi ao dia 2102; teto 2123 (+1%).
    expect(sim.dias.at(-1)!.dia).toBeLessThanOrEqual(2123);
    // P5-M4: a previsão do mapa, todo dia depois do dia 60, contra o fim real. Medido (P5-M8, com as
    // frases na revisão): o fim do nível erra no máximo 20,7% e fica abaixo de 15% a partir do dia 167;
    // o do A2, no máximo 27,5%, a partir do dia 251 (P5-M8, decisão do usuário: ensinar bem vale mais
    // que a data; por que 15% não fecha: curso-semanas-tdah.test.ts).
    // Depois de juntar as frentes (Formas e Palavras em uso digitadas, escrita livre, a v18) o fim do
    // A2 ficou no dia 1964 (melhor que 1994), mas o ritmo do começo diverge mais do ritmo do fim: o
    // nível erra no máximo 23,3% (a partir do dia 174) e o A2, 31,0% (a partir do dia 258). Tetos: o
    // medido mais 1%, pela mesma decisão do usuário. Pior atraso 26 d, 7 dias sem parte nova.
    // P1-M8: ~360 frases de uso a mais, decisão do usuário: medido nível 22,3% (teto igual ao anterior, 23,5%), a2 34,9%, e os dois só fecham 15% a partir do dia 639; tetos +1%.
    const e = erroDaPrevisao(sim);
    expect(e.nivel).toBeLessThanOrEqual(0.235);
    expect(e.fechaNivel).toBeLessThanOrEqual(646);
    expect(e.a2).toBeLessThanOrEqual(0.352);
    expect(e.fechaA2).toBeLessThanOrEqual(646);
    // P5-M4 (faixa): o mapa mostra uma faixa de meses; o fim real cai nela em pelo menos 90% dos dias
    // depois do dia 60, e a faixa nunca passa de ±40%.
    const cob = coberturaDaFaixa(sim);
    expect(cob.dentro / cob.dias).toBeGreaterThanOrEqual(0.9);
    expect(cob.larguraMaxima).toBeLessThanOrEqual(0.4 + 0.01);
  }, 900_000);
});
