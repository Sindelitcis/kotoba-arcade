import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { dialogoDa, leituraDa } from '../src/curso/exemplos';
import { escutaDa } from '../src/curso/partes-novas';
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

describe('P2-M2: a a2-07 diz por que o Rafael procura outro bico', () => {
  it('o contexto e a leitura lembram o bico da loja (a1-14) e dão o motivo', () => {
    const u = UNIDADES.find((x) => x.id === 'a2-07')!;
    expect(dialogoDa(u)?.contexto).toMatch(/bico na loja paga pouco/u);
    expect(escutaDa(u)?.tarefa?.contexto).toMatch(/bico na loja paga pouco/u);
    const leitura = (leituraDa(u)?.frases ?? []).map((f) => f.jp);
    const motivo = leitura.findIndex((jp) => /店はじきゅうが安い/u.test(jp));
    const procura = leitura.findIndex((jp) => /アルバイトをさがして/u.test(jp));
    expect(motivo).toBeGreaterThanOrEqual(0);
    expect(procura).toBeGreaterThan(motivo);
    // A a1-14 é a origem do bico na loja.
    const a114 = UNIDADES.find((x) => x.id === 'a1-14')!;
    expect((leituraDa(a114)?.frases ?? []).some((f) => /アルバイト/u.test(f.jp))).toBe(true);
  });
});
