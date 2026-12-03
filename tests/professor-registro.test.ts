/**
 * Registro na correção (auditoria de 03/12/2026, pilar 2, L12): as categorias eram "partícula, forma
 * ou vocabulário", e o casual com o chefe passava sem aviso nas 3 frases.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { REGRAS } from '../src/content/curso/regras';
import { emptySave } from '../src/core/save';
import { blocosDa, ensureCursoSave, registrarProva } from '../src/curso/motor';
import { contextoDasTresFrases } from '../src/professor/local';
import { PERSONA } from '../nuvem/professor';
import { conferirRegistro } from './professor-persona-checagens';

const u = (id: string) => UNIDADES.find((x) => x.id === id)!;

function alunoAte(n: number) {
  const save = emptySave(0);
  const curso = ensureCursoSave(save.games);
  curso.pulouKana = true;
  for (const x of UNIDADES.slice(0, n)) {
    curso.feitos[x.id] = blocosDa(x).length;
    registrarProva(curso, x.id, 0.9, true, 1);
  }
  return curso;
}

describe('registro como categoria da correção', () => {
  it('a persona tem a categoria registro e diz quando é erro', () => {
    expect(PERSONA).toContain('categoria do erro (partícula, forma, vocabulário ou registro)');
    expect(PERSONA).toContain('Registro é uma categoria própria, mesmo com a gramática certa');
    expect(PERSONA).toMatch(/casual .* com desconhecido, chefe, professor/);
    expect(PERSONA).toContain('です/ます com amigo próximo ou família');
  });

  it('as 3 frases levam a linha REGISTRO; depois da a1-16, também a regra do casual', () => {
    const cedo = contextoDasTresFrases(u('a1-02'), alunoAte(1)).local;
    expect(cedo).toContain('REGISTRO:');
    expect(cedo).not.toContain(REGRAS['casual']!.regra);
    const depois = contextoDasTresFrases(u('a1-17'), alunoAte(16)).local;
    expect(depois).toContain('REGISTRO:');
    expect(depois).toContain(`Regra do curso: ${REGRAS['casual']!.regra}`);
  });

  it('a checagem da sonda pega quem só corrige a forma', () => {
    expect(conferirRegistro('Tudo certo! みた é o passado de みる.').every((c) => c.ok)).toBe(false);
    expect(conferirRegistro('Frase 1 — registro: com o chefe, use です/ます: みました.').every((c) => c.ok)).toBe(true);
  });
});
