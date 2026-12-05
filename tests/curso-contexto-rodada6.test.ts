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

describe('P2-M5: no telefone, quem atende fala primeiro', () => {
  const ligacoes = () =>
    UNIDADES.flatMap((u) => {
      const cenas = [
        { onde: `${u.id} diálogo`, contexto: dialogoDa(u)?.contexto, falas: dialogoDa(u)?.falas },
        { onde: `${u.id} escuta`, contexto: escutaDa(u)?.tarefa?.contexto, falas: escutaDa(u)?.tarefa?.falas },
      ];
      return cenas.flatMap((c) => {
        const m = /(Rafael|Tanaka|Yamada)[^.]*?(liga|telefona)/u.exec(c.contexto ?? '');
        return m && c.falas ? [{ ...c, falas: c.falas, quemLiga: m[1] }] : [];
      });
    });

  it('acha os telefonemas do curso', () => {
    expect(ligacoes().map((c) => c.onde)).toEqual(expect.arrayContaining(['a1-13 diálogo', 'a2-07 escuta', 'a2-08 escuta', 'a2-17 diálogo']));
  });

  it('em todo telefonema, a primeira fala é de quem atende (はい ou もしもし)', () => {
    const ruins = ligacoes()
      .filter((c) => c.falas[0]!.quem === c.quemLiga || !/^(はい、|もしもし)/u.test(c.falas[0]!.jp))
      .map((c) => `${c.onde}: ${c.falas[0]!.quem} ${c.falas[0]!.jp}`);
    expect(ruins).toEqual([]);
  });

  it('quem atende uma loja ou empresa diz o nome do lugar (はい、〇〇です)', () => {
    for (const onde of ['a2-07 escuta', 'a2-08 escuta']) {
      const c = ligacoes().find((x) => x.onde === onde)!;
      expect(c.falas[0]!.jp, onde).toMatch(/^はい、.+(です|でございます)/u);
    }
  });

  it('na a2-08, o Rafael vai direto ao modelo formal: 私、〜と申しますが', () => {
    const c = ligacoes().find((x) => x.onde === 'a2-08 escuta')!;
    const dele = c.falas.find((f) => f.quem === 'Rafael')!;
    expect(dele.jp).toMatch(/^私、ラファエルと(申|もう)しますが/u);
    expect(dele.pecas[0]!.kana).toBe('わたくし');
  });
});
