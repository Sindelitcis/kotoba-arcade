// @vitest-environment node
/**
 * Sétima rodada da auditoria dos 5 pilares (05/12/2026), pilar 4, M1: em Palavras em uso, a opção "do
 * meio" (a mais parecida com as outras) acertava 69% (acaso 33%), e o par "X / Não X" tinha a certa
 * em todas as 796 perguntas em que aparecia. As erradas eram a certa negada e a certa com uma palavra
 * trocada: a certa ficava sempre no centro.
 *
 * Em todas as unidades e 8 sementes: a do meio, a da ponta, a mais longa e a mais curta acertam no
 * máximo o acaso + 10 pontos, e a certa está no par "X / Não X" em no máximo 70% das perguntas com par.
 */
import { describe, expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { seededRng } from '../src/core/rng';
import { blocosDa, perguntasDeUso, type PerguntaDeUso } from '../src/curso/motor';

vi.setConfig({ testTimeout: 900_000 });

const palavras = (s: string) => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
function distancia(a: readonly string[], b: readonly string[]): number {
  let antes = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const agora = [i];
    for (let j = 1; j <= b.length; j++) agora[j] = Math.min(antes[j]! + 1, agora[j - 1]! + 1, antes[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    antes = agora;
  }
  return antes[b.length]!;
}
/** Quanto a estratégia acerta: 1/k se a certa está entre as k empatadas na escolha. */
const pelo = (valores: number[], certa: number, maior: boolean) => {
  const alvo = maior ? Math.max(...valores) : Math.min(...valores);
  return valores[certa] === alvo ? 1 / valores.filter((v) => v === alvo).length : 0;
};

const perguntas: PerguntaDeUso[] = [];
for (const u of UNIDADES)
  if (!u.revisao)
    for (let s = 0; s < 8; s++)
      for (const b of blocosDa(u)) if (b.tipo === 'uso') perguntas.push(...perguntasDeUso(u, b.exemplos, seededRng(1000 * s + u.ordem)));

describe('Palavras em uso sem atalho pelas opções', () => {
  it('há perguntas em todas as unidades', () => {
    expect(perguntas.length).toBeGreaterThan(5000);
    expect(perguntas.every((q) => q.opcoes.length === 3 && q.opcoes.includes(q.exemplo.pt))).toBe(true);
  });

  it('a do meio, a da ponta, a mais longa e a mais curta acertam no máximo o acaso + 10', () => {
    const soma = { meio: 0, ponta: 0, longa: 0, curta: 0 };
    for (const q of perguntas) {
      const ws = q.opcoes.map(palavras);
      const somas = ws.map((a) => ws.reduce((x, b) => x + distancia(a, b), 0));
      const c = q.opcoes.indexOf(q.exemplo.pt);
      soma.meio += pelo(somas, c, false);
      soma.ponta += pelo(somas, c, true);
      const tam = q.opcoes.map((o) => o.length);
      soma.longa += pelo(tam, c, true);
      soma.curta += pelo(tam, c, false);
    }
    const taxa = Object.fromEntries(Object.entries(soma).map(([k, v]) => [k, Math.round((1000 * v) / perguntas.length) / 10]));
    console.log('Palavras em uso, acerto por estratégia (%):', taxa);
    for (const v of Object.values(taxa)) expect(v).toBeLessThanOrEqual(100 / 3 + 10);
  });

  it('a certa está no par "X / Não X" em no máximo 70% das perguntas com par', () => {
    let comPar = 0;
    let comACerta = 0;
    for (const q of perguntas) {
      const sem = q.opcoes.map((o) => palavras(o).filter((w) => w !== 'não').join(' '));
      const nao = q.opcoes.map((o) => palavras(o).includes('não'));
      const pares = q.opcoes.flatMap((_, i) => q.opcoes.flatMap((__, j) => (i < j && sem[i] === sem[j] && nao[i] !== nao[j] ? [[i, j]] : [])));
      if (pares.length === 0) continue;
      comPar++;
      const c = q.opcoes.indexOf(q.exemplo.pt);
      if (pares.some(([i, j]) => i === c || j === c)) comACerta++;
    }
    console.log(`par "X / Não X": ${comACerta} de ${comPar}`);
    expect(comPar).toBeGreaterThan(100);
    expect(comACerta / comPar).toBeLessThanOrEqual(0.7);
  });
});
