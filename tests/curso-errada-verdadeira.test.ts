// @vitest-environment node
/**
 * Sexta rodada da auditoria dos 5 pilares (05/12/2026), pilar 4: em 8 de 1.424 questões de frase da
 * prova, uma errada era a certa com um pedaço a menos, e por isso também verdadeira: "Tomei o café da
 * manhã." para 七時にあさごはんを食べました, "Vou levar este." para この青いかさにします, "Vamos ver
 * um filme no domingo." para a frase que convida para o filme de domingo. Quem entendeu o japonês e
 * marcou a encurtada perdia o ponto.
 *
 * Nenhuma errada pode ter só palavras da certa, com menos palavras e a mesma negação.
 */
import { describe, expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { seededRng } from '../src/core/rng';
import { montarProva, novaSemente, praticaDosErros, type Questao } from '../src/curso/prova';

vi.setConfig({ testTimeout: 900_000 });

const palavras = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/u).filter(Boolean);
/** A errada que é a certa encurtada: todas as palavras dela estão na certa, e a negação é a mesma. */
function encurtada(q: Questao): string | undefined {
  const c = palavras(q.certa);
  return q.opcoes.find((o) => {
    if (o === q.certa) return false;
    const w = palavras(o);
    return w.length < c.length && w.every((x) => c.includes(x)) && w.includes('não') === c.includes('não');
  });
}
const deFrase = (q: Questao) => q.tipo === 'escuta' || q.tipo === 'texto';

describe('nenhuma errada de frase é a certa encurtada (e verdadeira)', () => {
  it('na escuta e na leitura das provas de unidade e dos simulados (eram 8 de 1.424)', () => {
    let n = 0;
    const achadas: string[] = [];
    for (const u of UNIDADES)
      for (let i = 0; i < 8; i++) {
        const p = montarProva(u, novaSemente(seededRng(100 + i)));
        const qs = [...p.questoes, ...praticaDosErros(u, p.questoes.flatMap((q) => (deFrase(q) && "frase" in q && q.frase ? [`f:${q.frase.jp}`] : [])), seededRng(i))];
        for (const q of qs) {
          if (!deFrase(q) || !q.opcoes) continue;
          n++;
          const e = encurtada(q);
          if (e) achadas.push(`${u.id}: "${e}" para "${q.certa}"`);
        }
      }
    expect(n).toBeGreaterThan(1400);
    expect(achadas).toEqual([]);
  });
});
