/** O erro não aumenta o total na frente do aluno (auditoria de 29/11/2026): "1 de 10" não vira "1 de 11". */
import { describe, expect, it } from 'vitest';
import { contador } from '../src/curso/contador';

describe('contador sem castigo', () => {
  it('sem erro, o de sempre', () => {
    expect(contador(0, 10, 10)).toBe('1 de 10');
  });
  it('a pergunta que voltou não muda o total: fica marcada à parte', () => {
    expect(contador(0, 11, 10)).toBe('1 de 10 · +1 para rever');
    expect(contador(9, 12, 10)).toBe('10 de 10 · +2 para rever');
  });
  it('depois das perguntas da vez, as que voltaram contam sozinhas', () => {
    expect(contador(10, 12, 10)).toBe('Revendo 1 de 2');
    expect(contador(11, 12, 10)).toBe('Revendo 2 de 2');
  });
});
