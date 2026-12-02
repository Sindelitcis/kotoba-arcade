// @vitest-environment node
/**
 * Re-revisão das provas e da retenção (02/12/2026): cada brecha medida pelo revisor vira um teste
 * com a medida dele (estratégia de chute, fuga, o que volta na refação).
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { classeDaPeca } from '../src/curso/exercicios';
import { deFrase, montarProva } from '../src/curso/prova';

const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const sementes = (n: number) => Array.from({ length: n }, (_, i) => `${LETRAS[i % 31]}${LETRAS[(i * 3) % 31]}KQ`);

describe('Crítico 1: a lacuna sem tradução não se resolve sem ler', () => {
  it('as erradas são partículas como a certa; "a única partícula" e "a classe diferente" ficam abaixo de 30%', () => {
    let n = 0;
    let unica = 0;
    let classeDiferente = 0;
    let provas = 0;
    for (const u of UNIDADES)
      for (const s of sementes(12)) {
        provas++;
        for (const q of montarProva(u, s).questoes) {
          if (!deFrase(q) || !q.semTraducao) continue;
          n++;
          const particulas = q.opcoes.filter((o) => classeDaPeca(o) === 0);
          if (particulas.length === 1 && particulas[0] === q.certa) unica++;
          const c = classeDaPeca(q.certa);
          if (q.opcoes.filter((o) => classeDaPeca(o) === c).length === 1) classeDiferente++;
        }
      }
    // A questão sem tradução continua existindo (era 0,95 por prova).
    expect(n / provas).toBeGreaterThan(0.6);
    expect(unica / n).toBeLessThan(0.3);
    expect(classeDiferente / n).toBeLessThan(0.3);
  });

  it('nunca põe como errada a partícula que troca com a certa nem と, より e o の antes de um nome', () => {
    for (const u of UNIDADES)
      for (const s of sementes(6))
        for (const q of montarProva(u, s).questoes) {
          if (!deFrase(q) || !q.semTraducao) continue;
          const erradas = q.opcoes.filter((o) => o !== q.certa);
          expect(erradas.some((o) => ['と', 'より', 'しか', 'ほど', 'ぐらい'].includes(o)), q.frase.jp).toBe(false);
          if (['は', 'が', 'も', 'を'].includes(q.certa)) expect(erradas.some((o) => ['は', 'が', 'も', 'を'].includes(o)), q.frase.jp).toBe(false);
          if (['に', 'へ'].includes(q.certa)) expect(erradas.some((o) => ['に', 'へ', 'は', 'も'].includes(o)), q.frase.jp).toBe(false);
        }
  });
});
