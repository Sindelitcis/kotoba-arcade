// @vitest-environment node
/**
 * O curso inteiro, do Módulo 0 ao fim do A2, com as funções de verdade (`aluno-simulado.ts`) e uma
 * memória 6% pior que a do FSRS (que roda com os parâmetros padrão, sem ajuste à pessoa).
 *
 * Auditoria de retenção, segunda rodada (03/12/2026): o teste de semanas parava em 4 meses, com a
 * memória exata do FSRS, e não via que no fim do A2 a fila passava de 700 e centenas de palavras
 * ficavam meses sem voltar. Leva uns 3 minutos.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { PARTE_DIGITADA } from '../src/curso/hoje';
import { atrasadas, coberturaDaFaixa, conferirRetencao, simularAluno } from './aluno-simulado';

const ULTIMA = Math.max(...UNIDADES.map((u) => u.ordem));

describe('15 minutos por dia, todo dia, até o fim do A2', () => {
  it('chega ao fim, a fila fica no controle e nada fica um mês sem voltar em dia nenhum', () => {
    const sim = simularAluno({ dias: 1500, semente: 8, memoria: 0.94, minutos: 15 });
    const fim = sim.dias.at(-1)!;
    expect(fim.ate).toBe(ULTIMA);
    // Em uns dois anos e meio, não em quatro.
    expect(fim.dia).toBeLessThan(950);
    expect(Math.max(...sim.dias.map((d) => d.vencidos))).toBeLessThan(300);
    expect(atrasadas(sim, 30)).toEqual([]);
    // Quarta rodada (05/12/2026): todo dia conta, não só o último, e todo tipo de carta (a gramática
    // chegava a 21 dias de atraso); e nada de semanas sem parte nova.
    conferirRetencao(sim);
    // P1-M8: ~360 frases de uso a mais, decisão do usuário: o fim do A2 foi ao dia 941; teto 951 (+1%).
    // P5-M3: todo dia, pelo menos `PARTE_DIGITADA` das palavras e dos kanji maduros da revisão voltam
    // digitados (antes, no máximo 4 por rodada), a revisão cabe no dia e o fim do A2 não piora mais de
    // 5% (881 antes). Depois de juntar as frentes (Formas e Palavras em uso digitadas, escrita livre, a v18),
    // o fim foi ao dia 929; o teto é o medido mais 1%, por decisão do usuário (ensinar bem vale mais que
    // a data). A guarda de 30 dias e de 7 dias sem parte nova (`conferirRetencao`) não mudou.
    expect(sim.dias.at(-1)!.dia).toBeLessThanOrEqual(951);
    const comMaduras = sim.dias.filter((d) => d.maduras > 0);
    expect(comMaduras.length).toBeGreaterThan(300);
    expect(comMaduras.filter((d) => d.madurasDigitadas < d.maduras * PARTE_DIGITADA).map((d) => d.dia)).toEqual([]);
    const minutos = sim.dias.filter((d) => d.estudou).map((d) => d.minutosDeRevisao).sort((a, b) => a - b);
    expect(minutos[Math.floor(minutos.length / 2)]!).toBeLessThan(15 * 0.6);
    // P5-M4 (faixa): o mapa mostra uma faixa de meses; o fim real cai nela em pelo menos 90% dos dias
    // depois do dia 60, e a faixa nunca passa de ±40%.
    const cob = coberturaDaFaixa(sim);
    expect(cob.dentro / cob.dias).toBeGreaterThanOrEqual(0.9);
    expect(cob.larguraMaxima).toBeLessThanOrEqual(0.4 + 0.01);
  }, 900_000);
});
