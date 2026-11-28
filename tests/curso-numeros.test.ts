import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { seededRng } from '../src/core/rng';
import { blocosDa } from '../src/curso/motor';
import { kanaDoNumero, kanaDoTelefone, NUMEROS_PARA_OUVIR, perguntaDeNumero, rodadaDeNumeros, TELEFONES_PARA_OUVIR } from '../src/curso/numeros';

// Relatório do aluno do zero: não havia escuta de número nem de telefone.
describe('ouvir números', () => {
  it('diz o número montado em peças, como a aula ensina', () => {
    expect(kanaDoNumero(0)).toBe('ゼロ');
    expect(kanaDoNumero(11)).toBe('じゅういち');
    expect(kanaDoNumero(14)).toBe('じゅうよん');
    expect(kanaDoNumero(20)).toBe('にじゅう');
    expect(kanaDoNumero(45)).toBe('よんじゅうご');
    expect(kanaDoNumero(79)).toBe('ななじゅうきゅう');
    expect(kanaDoNumero(100)).toBe('ひゃく');
    expect(() => kanaDoNumero(300)).toThrow();
  });

  it('o telefone vai algarismo por algarismo, com の entre os grupos (como no diálogo da unidade)', () => {
    expect(kanaDoTelefone('090-1234-5678')).toBe('ゼロきゅうゼロの、いちにさんよんの、ごろくななはち');
  });

  it('cada pergunta tem 4 opções diferentes, uma certa, todas no mesmo formato', () => {
    for (let s = 1; s <= 30; s++) {
      const rng = seededRng(s);
      for (const t of [...NUMEROS_PARA_OUVIR.map(String), ...TELEFONES_PARA_OUVIR]) {
        const q = perguntaDeNumero(t, rng);
        expect(new Set(q.opcoes).size, t).toBe(4);
        expect(q.opcoes.filter((o) => o === t)).toHaveLength(1);
        for (const o of q.opcoes) {
          if (t.includes('-')) expect(o.replace(/\d/g, '0'), `${t}: ${o}`).toBe(t.replace(/\d/g, '0'));
          else expect(Number(o), `${t}: ${o}`).toBeGreaterThanOrEqual(1);
          if (!t.includes('-')) expect(Number(o)).toBeLessThanOrEqual(100);
        }
      }
    }
  });

  it('as erradas confundem de verdade: 45 traz 54, 14 traz 40', () => {
    const tem = (t: string, x: string) => Array.from({ length: 40 }, (_, s) => perguntaDeNumero(t, seededRng(s + 1)).opcoes).some((o) => o.includes(x));
    expect(tem('45', '54')).toBe(true);
    expect(tem('14', '40')).toBe(true);
  });

  it('a rodada tem seis números e dois telefones', () => {
    const r = rodadaDeNumeros(seededRng(7));
    expect(r.filter((q) => q.certa.includes('-'))).toHaveLength(2);
    expect(r).toHaveLength(8);
  });

  it('a parte vem na unidade dos números, depois de todas as palavras e da gramática dos números', () => {
    const comNumeros = UNIDADES.filter((u) => blocosDa(u).some((b) => b.tipo === 'numeros'));
    expect(comNumeros.map((u) => u.id)).toEqual(['a1-02']);
    const bs = blocosDa(comNumeros[0]!);
    const i = bs.findIndex((b) => b.tipo === 'numeros');
    const ultimaPalavra = bs.map((b) => b.tipo).lastIndexOf('palavras');
    const gramatica = bs.findIndex((b) => b.tipo === 'gramatica' && b.pontos.includes('numeros'));
    expect(i).toBeGreaterThan(ultimaPalavra);
    expect(i).toBeGreaterThan(gramatica);
  });
});
