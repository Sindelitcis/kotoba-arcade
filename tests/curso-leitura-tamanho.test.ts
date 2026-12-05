// @vitest-environment node
/**
 * Depois da sexta rodada da auditoria (05/12/2026), pilar 4: nas perguntas de compreensão da leitura
 * (escritas à mão em `compreensao.ts` e `leituras-simulado.ts`), a certa quase nunca era a opção mais
 * longa nem a mais curta. Na prova da unidade, marcar a segunda mais longa acertava 42% (acaso 25%), e
 * quem sabia tudo menos a leitura e fazia isso passava em 31% das provas; no simulado, a mais longa
 * acertava 37%.
 *
 * A medida: ordenar as opções pelo tamanho e marcar a de uma posição (a mais curta, a segunda, a
 * terceira, a mais longa); o empate divide.
 */
import { describe, expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { seededRng } from '../src/core/rng';
import { corrigir, montarProva, novaSemente, type Prova, type Questao } from '../src/curso/prova';

vi.setConfig({ testTimeout: 900_000 });

const tamanho = (s: string) => [...s].length;
/** Quanto marcar a opção na posição `r` (0 = a mais curta) acerta, com o empate dividido. */
function acertoDaPosicao(q: Questao, r: number): number {
  const c = tamanho(q.certa);
  const menores = q.opcoes.filter((o) => tamanho(o) < c).length;
  const iguais = q.opcoes.filter((o) => tamanho(o) === c).length;
  return r >= menores && r < menores + iguais ? 1 / iguais : 0;
}
/** A que o perfil marca: a da posição `r` na ordem por tamanho (o empate fica na ordem da tela). */
const naPosicao = (q: Questao, r: number) => [...q.opcoes].sort((a, b) => tamanho(a) - tamanho(b))[r]!;

const unidades: Prova[] = [];
const simulados: Prova[] = [];
for (const u of UNIDADES)
  for (let i = 0; i < (u.revisao ? 40 : 8); i++) (u.revisao ? simulados : unidades).push(montarProva(u, novaSemente(seededRng(100 + i))));
const daLeitura = (q: Questao) => q.secao === 'leitura' && (q.tipo === 'compreensao' || q.tipo === 'texto');

describe('a leitura não se resolve pelo tamanho das opções', () => {
  for (const [nome, provas] of [
    ['prova da unidade', unidades],
    ['simulado', simulados],
  ] as const) {
    it(`${nome}: marcar a opção de uma posição pelo tamanho acerta no máximo 35% (era 42% na unidade e 37% no simulado)`, () => {
      const qs = provas.flatMap((p) => p.questoes.filter(daLeitura));
      expect(qs.length).toBeGreaterThan(150);
      for (let r = 0; r < 4; r++) {
        const acerto = qs.reduce((t, q) => t + acertoDaPosicao(q, r), 0) / qs.length;
        expect(acerto, `posição ${r}`).toBeLessThanOrEqual(0.35);
      }
    });

    it(`${nome}: quem sabe tudo menos a leitura e marca pela posição do tamanho passa em no máximo 20% (era 31% na unidade)`, () => {
      for (let r = 0; r < 4; r++) {
        const passou = provas.filter((p) => corrigir(p, p.questoes.map((q) => (daLeitura(q) ? naPosicao(q, r) : q.certa))).aprovada).length;
        expect(passou / provas.length, `posição ${r}`).toBeLessThanOrEqual(0.2);
      }
    });
  }
});
