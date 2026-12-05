import { describe, expect, it } from 'vitest';
import { corpus } from './corpus-do-curso';

// Melhorias do pilar 2 (contexto de uso) da rodada 6 da auditoria dos 5 pilares (05/12/2026).
const texto = (pecas: readonly { t: string }[]) => pecas.map((p) => p.t).join('');

describe('P2-M1: o turno do Rafael na konbini é de manhã', () => {
  it('nenhuma frase põe o Rafael no turno da madrugada', () => {
    const ruins = corpus()
      .filter(({ e }) => e.pecas.some((p) => p.t === 'シフト') && /しんや|深夜/u.test(e.jp) && !/ありません|ない/u.test(e.jp))
      .map(({ u, fonte, e }) => `${u.id} ${fonte}: ${e.jp}`);
    expect(ruins).toEqual([]);
  });

  it('a konbini abre 24 horas: ninguém guarda a chave da loja', () => {
    const ruins = corpus()
      .filter(({ e }) => /店の(かぎ|鍵)/u.test(texto(e.pecas)))
      .map(({ u, fonte, e }) => `${u.id} ${fonte}: ${e.jp}`);
    expect(ruins).toEqual([]);
  });
});
