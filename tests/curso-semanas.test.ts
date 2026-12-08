// @vitest-environment node
/**
 * Semanas de uso real, com as funções de verdade (`aluno-simulado.ts`). Auditoria de retenção de
 * 03/12/2026: acertar com 2 ou 3 opções valia "difícil", e "difícil" nos passos de aprendizagem do
 * FSRS repete o passo. A palavra nunca se formava, voltava em toda revisão, a fila passava de 60 e o
 * freio trancava o curso na unidade 3 para sempre.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { apresentar, avaliar, notaDaPratica, opcoesPara } from '../src/core/ensino';
import { State, type CardState } from '../src/core/srs';
import { FREIO_LIGA, venceuParaRevisao } from '../src/curso/hoje';
import { LOTES_DO_MODULO } from '../src/curso/modulo0';
import { simularAluno } from './aluno-simulado';

const DIA = 86_400_000;
const T0 = Date.UTC(2027, 0, 4, 20);
const ordemDe = (id: string) => UNIDADES.find((u) => u.id === id)!.ordem;
const mediana = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor((xs.length - 1) / 2)] ?? 0;

describe('acerto na prática forma a carta', () => {
  it('a palavra acertada entre 3 na primeira vez e na revisão sai da aprendizagem em poucos dias', () => {
    const cards: Record<string, CardState> = {};
    const k = 'w:本#meaning';
    apresentar(cards, [k], T0);
    // A parte de palavras: primeira vez, 3 opções (eram 2 até a sétima rodada da auditoria).
    expect(opcoesPara(cards, k, 4)).toBe(3);
    avaliar(cards, k, notaDaPratica(true, undefined, 3), T0);
    let dias = 0;
    for (let d = 1; d <= 6 && cards[k]!.state !== State.Review; d++) {
      const now = T0 + d * DIA;
      expect(venceuParaRevisao(cards[k], now)).toBe(true);
      // A revisão de hoje: 3 opções enquanto aprende.
      expect(opcoesPara(cards, k, 4)).toBe(3);
      avaliar(cards, k, notaDaPratica(true, undefined, 3), now);
      dias = d;
    }
    expect(cards[k]!.state).toBe(State.Review);
    expect(dias).toBeLessThanOrEqual(2);
    // Formada, ela vai para a cobrança, com 4 opções, e não vence amanhã.
    expect(opcoesPara(cards, k, 4)).toBe(4);
    expect(venceuParaRevisao(cards[k], T0 + (dias + 1) * DIA)).toBe(false);
  });

  it('o primeiro acerto com poucas opções ainda rende menos que o de 4', () => {
    const duas: Record<string, CardState> = {};
    const quatro: Record<string, CardState> = {};
    apresentar(duas, ['w:a#meaning'], T0);
    apresentar(quatro, ['w:a#meaning'], T0);
    avaliar(duas, 'w:a#meaning', notaDaPratica(true, undefined, 2), T0);
    avaliar(quatro, 'w:a#meaning', notaDaPratica(true, undefined, 4), T0);
    expect(duas['w:a#meaning']!.stability).toBeLessThan(quatro['w:a#meaning']!.stability);
  });
});

describe('quem só aperta Continuar passa da unidade 3 e a fila fica estável', () => {
  const sim = simularAluno({ dias: 120 });
  const depoisDoComeco = sim.dias.filter((d) => d.dia >= 45);

  it('em 4 meses, 15 min por dia, chega à unidade 6 do A1', () => {
    expect(sim.dias.at(-1)!.ate).toBeGreaterThanOrEqual(ordemDe('a1-06'));
  });

  it('a fila não cresce: vencidos e perguntas de revisão por dia ficam baixos depois do começo', () => {
    expect(mediana(depoisDoComeco.map((d) => d.vencidos))).toBeLessThan(FREIO_LIGA);
    expect(Math.max(...depoisDoComeco.slice(-30).map((d) => d.vencidos))).toBeLessThan(FREIO_LIGA * 1.5);
    expect(mediana(depoisDoComeco.map((d) => d.perguntasDeRevisao))).toBeLessThan(40);
    // O freio pode ligar de vez em quando, mas não fica ligado.
    expect(depoisDoComeco.filter((d) => d.freio).length).toBeLessThan(depoisDoComeco.length / 4);
  });

  // Auditoria de retenção, 03/12/2026: com 6 kana por rodada, a fila de kana passava de 150 no fim
  // do Módulo 0, e o freio das palavras ligava já na unidade 1.
  it('o kana do Módulo 0 não enche a fila nem liga o freio das palavras na entrada do A1', () => {
    const comeco = sim.dias.filter((d) => d.ate <= 1);
    expect(comeco.some((d) => d.ate === 1)).toBe(true);
    expect(Math.max(...comeco.map((d) => d.vencidos))).toBeLessThan(FREIO_LIGA * 1.5);
    expect(comeco.filter((d) => d.freioDasPalavras)).toEqual([]);
    // O Módulo 0 inteiro em duas semanas, mesmo com a lição esperando a fila de kana baixar.
    expect(sim.dias.findIndex((d) => d.modulo0 >= LOTES_DO_MODULO.length)).toBeLessThan(15);
  });

  it('quase toda palavra e kanji visto já se formou', () => {
    const chaves = Object.keys(sim.cards).filter((k) => k.startsWith('w:') || /^k:.+:.+#reading$/.test(k));
    const aprendendo = chaves.filter((k) => sim.cards[k]!.state !== State.Review);
    expect(chaves.length).toBeGreaterThan(100);
    expect(aprendendo.length).toBeLessThan(chaves.length * 0.15);
  });
});

// Auditoria de retenção, 03/12/2026: na volta de 8 a 15 dias parado, a fila passava de 100 e o freio
// ficava semanas ligado, sem nenhuma palavra nova (perfil TDAH).
describe('volta depois de duas semanas parado', () => {
  const PARADO = { de: 70, ate: 84 };
  const sim = simularAluno({ dias: 130, falta: (d) => d >= PARADO.de && d < PARADO.ate });
  const volta = sim.dias.filter((d) => d.dia >= PARADO.ate);

  it('a fila acumulada é grande na volta (o cenário é de verdade)', () => {
    expect(volta[0]!.vencidos).toBeGreaterThan(FREIO_LIGA);
  });

  it('palavra nova volta em poucos dias, não em semanas', () => {
    const primeira = volta.findIndex((d) => d.partesDePalavras > 0);
    expect(primeira).toBeGreaterThanOrEqual(0);
    // Com a fila acima da trava (`FREIO_TRAVA`), a palavra nova espera ela baixar: uns 5 dias de
    // estudo, com a gramática e a leitura seguindo. Uma semana, no máximo; antes da trava eram 3,
    // mas a fila do fim do A2 crescia sem limite (curso-semanas-a2 e curso-semanas-tdah).
    // Depois de juntar as frentes (Formas e Palavras em uso digitadas, escrita livre, a v18) a revisão
    // dura mais por dia e a primeira parte nova vem no oitavo dia de estudo: teto 8.
    expect(primeira).toBeLessThanOrEqual(8);
    // O freio das palavras fica ligado poucos dias, não semanas (com a trava, uns 4).
    expect(volta.slice(0, 30).filter((d) => d.freioDasPalavras).length).toBeLessThanOrEqual(7);
  });

  it('e a fila baixa em vez de crescer', () => {
    expect(mediana(volta.slice(-20).map((d) => d.vencidos))).toBeLessThan(FREIO_LIGA);
  });
});
