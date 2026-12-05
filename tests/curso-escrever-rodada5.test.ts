// @vitest-environment node
/**
 * Auditoria dos 5 pilares, quinta rodada (05/12/2026), pilar 4: o Escrever recusava 今帰った所です
 * (所 por ところ). O caso é de uma família: a gramática que o curso escreve em kana (ところ, ほう, こと,
 * あいだ...) o teclado japonês muitas vezes põe em kanji (飲んだ方がいい, 夏休みの間に), e a frase certa
 * dava errado. Conferido em toda a extensão: toda frase do Escrever e do ditado com uma dessas peças.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { conferirFrase, frasesParaEscrever } from '../src/curso/escrever';
import { conferirDitado, ditadoDa } from '../src/curso/exercicios';

/** A gramática em kana e o kanji que o teclado japonês põe nela. */
const COM_KANJI: Readonly<Record<string, string>> = { ところ: '所', ほう: '方', こと: '事', あいだ: '間', とき: '時', ほど: '程', はず: '筈', ため: '為' };

const escrever = UNIDADES.flatMap((u) => frasesParaEscrever(u));
const ditado = UNIDADES.flatMap((u) => ditadoDa(u));

describe('a gramática em kana também vale com o kanji do teclado', () => {
  it('no Escrever, toda frase com ところ, ほう, こと, あいだ... vale com 所, 方, 事, 間...', () => {
    const recusadas: string[] = [];
    let n = 0;
    for (const e of escrever)
      e.pecas.forEach((p, i) => {
        const k = COM_KANJI[p.t];
        if (!k) return;
        n++;
        const digitado = e.pecas.map((q, j) => (j === i ? k : q.t)).join('');
        if (!conferirFrase(digitado, e)) recusadas.push(`${e.unidade.id} ${digitado}`);
      });
    expect(n).toBeGreaterThan(15);
    expect(recusadas).toEqual([]);
  });

  it('no ditado também (a frase ouvida, escrita com o kanji, é a mesma frase)', () => {
    const recusadas: string[] = [];
    for (const e of ditado)
      e.pecas.forEach((p, i) => {
        const k = COM_KANJI[p.t];
        if (!k) return;
        const digitado = e.pecas.map((q, j) => (j === i ? k : q.t)).join('');
        if (!conferirDitado(digitado, e)) recusadas.push(`${e.unidade.id} ${digitado}`);
      });
    expect(recusadas).toEqual([]);
  });

  it('o kanji não abre a porta para outra coisa: 方 no lugar de outra gramática continua errado', () => {
    const e = escrever.find((x) => x.pecas.some((p) => p.t === 'ほう'))!;
    const i = e.pecas.findIndex((p) => p.t === 'ほう');
    expect(conferirFrase(e.pecas.map((q, j) => (j === i ? '所' : q.t)).join(''), e)).toBeNull();
  });
});
