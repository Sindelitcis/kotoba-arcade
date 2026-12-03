// @vitest-environment node
/**
 * O perfil para quem o curso é feito: TDAH, falta 1 dia em 4, para de 5 a 10 dias de vez em quando,
 * estuda de 10 a 20 minutos, com uma memória 6% pior que a do FSRS. Do Módulo 0 ao fim do A2.
 *
 * Auditoria de retenção, segunda rodada (03/12/2026): a fila chegava a 1236 vencidos e 945 cartas
 * ficavam mais de 30 dias sem voltar (かた, 450 dias), porque depois de 2 dias de freio uma parte
 * nova por dia passava fosse qual fosse a fila. Leva uns 4 minutos.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { atrasadas, calendarioTdah, simularAluno } from './aluno-simulado';

const ULTIMA = Math.max(...UNIDADES.map((u) => u.ordem));

describe('TDAH até o fim do A2', () => {
  it('chega ao fim, a fila volta depois das pausas e nada fica um mês sem voltar', () => {
    const sim = simularAluno({ dias: 2500, semente: 11, memoria: 0.94, ...calendarioTdah(42) });
    const fim = sim.dias.at(-1)!;
    expect(fim.ate).toBe(ULTIMA);
    expect(Math.max(...sim.dias.map((d) => d.vencidos))).toBeLessThan(600);
    expect(atrasadas(sim, 30)).toEqual([]);
    // Palavra nova não some: nenhum trecho de 30 dias de estudo sem parte nova de palavras.
    const estudou = sim.dias.filter((d) => d.estudou && d.ate < ULTIMA - 1);
    let semNova = 0;
    let pior = 0;
    for (const d of estudou) {
      semNova = d.partesDePalavras > 0 ? 0 : semNova + 1;
      pior = Math.max(pior, semNova);
    }
    expect(pior).toBeLessThan(30);
  }, 900_000);
});
