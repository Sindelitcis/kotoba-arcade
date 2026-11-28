// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { AULAS_A2 } from '../src/content/curso/aulas-a2';
import { exemplosDoPonto } from '../src/curso/exemplos';

// Relatório do aluno do zero: a unidade "〜ろ, 〜な" só mostrava 止まれ (o れ), nunca o ろ.
describe('ordem e proibição', () => {
  it('os exemplos trazem o れ do grupo 1, o ろ do grupo 2 e o な da proibição', () => {
    const fins = exemplosDoPonto('meirei').map((e) => e.pecas.at(-1)?.kana.at(-1));
    expect(fins).toContain('れ');
    expect(fins).toContain('ろ');
    expect(fins).toContain('な');
  });

  it('a aula mostra o ろ na tela', () => {
    const quadro = Object.values(AULAS_A2)
      .flat()
      .find((q) => q.ex === 'meirei');
    expect(quadro?.tela).toContain('ろ');
  });
});
