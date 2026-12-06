// @vitest-environment node
/**
 * O perfil TDAH com outro calendário de faltas e sumiços (`calendarioTdah(7)`): na quarta rodada da
 * auditoria de retenção (05/12/2026), foi nele que こそあど ficou 62 dias sem voltar. Mesmo critério de
 * `curso-semanas-tdah.test.ts`, olhando todos os dias. Leva uns 5 minutos.
 */
import { describe, expect, it } from 'vitest';
import { calendarioTdah, conferirRetencao, simularAluno } from './aluno-simulado';

describe('TDAH, outro calendário, até o fim do A2', () => {
  it('nada fica um mês sem voltar em dia nenhum e o curso nunca para semanas', () => {
    const sim = simularAluno({ dias: 2500, semente: 5, memoria: 0.94, ...calendarioTdah(7) });
    conferirRetencao(sim);
    // P5-M3 e M7: o fim do A2 não piora mais de 5% (1701 antes da recordação digitada).
    expect(sim.dias.at(-1)!.dia).toBeLessThanOrEqual(1786);
  }, 900_000);
});
