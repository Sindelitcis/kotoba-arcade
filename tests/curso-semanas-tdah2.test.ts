// @vitest-environment node
/**
 * O perfil TDAH com outro calendário de faltas e sumiços (`calendarioTdah(7)`): na quarta rodada da
 * auditoria de retenção (05/12/2026), foi nele que こそあど ficou 62 dias sem voltar. Mesmo critério de
 * `curso-semanas-tdah.test.ts`, olhando todos os dias. Leva uns 5 minutos.
 */
import { describe, expect, it } from 'vitest';
import { calendarioTdah, conferirRetencao, erroDaPrevisao, simularAluno } from './aluno-simulado';

describe('TDAH, outro calendário, até o fim do A2', () => {
  it('nada fica um mês sem voltar em dia nenhum e o curso nunca para semanas', () => {
    const sim = simularAluno({ dias: 2500, semente: 5, memoria: 0.94, ...calendarioTdah(7) });
    conferirRetencao(sim);
    // P5-M3 e M7: o fim do A2 não piora mais de 5% (1701 antes da recordação digitada).
    expect(sim.dias.at(-1)!.dia).toBeLessThanOrEqual(1786);
    // P5-M4: a previsão do mapa, todo dia depois do dia 60, contra o fim real. Medido: o fim do nível
    // erra no máximo 20,4% (dia 123) e fica abaixo de 15% a partir do dia 170; o do A2, no máximo
    // 23,3%, e abaixo de 15% a partir do dia 175 (por que 15% não fecha: curso-semanas-tdah.test.ts).
    const e = erroDaPrevisao(sim);
    expect(e.nivel).toBeLessThanOrEqual(0.21);
    expect(e.fechaNivel).toBeLessThanOrEqual(170);
    expect(e.a2).toBeLessThanOrEqual(0.24);
    expect(e.fechaA2).toBeLessThanOrEqual(175);
  }, 900_000);
});
