import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { pedidoDoEndereco } from '../src/curso/Impresso';

// Relatório do aluno do zero: a folha de escrita só existia para kanji.
describe('folha de escrita do kana', () => {
  it('a folha de escrita tem a ordem dos traços dos 46 hiragana e dos 46 katakana', () => {
    expect(pedidoDoEndereco('?imprimir=kana&escrita=katakana')).toEqual({ tipo: 'kana', escrita: 'katakana' });
    expect(pedidoDoEndereco('?imprimir=kana')).toEqual({ tipo: 'kana', escrita: 'hiragana' });
    const tracos = JSON.parse(readFileSync(join(__dirname, '../src/curso/kana-tracos.json'), 'utf8')) as Record<string, string[]>;
    expect(Object.keys(tracos)).toHaveLength(92);
    expect(tracos['あ']).toHaveLength(3);
    expect(tracos['い']).toHaveLength(2);
    expect(tracos['ン']).toHaveLength(2);
  });
});
