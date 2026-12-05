/**
 * O ん digitado em romaji (auditoria dos 5 pilares, rodada 5, pilar 1, B1). Quem digita em Hepburn
 * escreve "konnichiwa", "minna", "sannin", "kinen" (きんえん) e "yamada san no kuni": antes, o modo do
 * teclado japonês ("nn" é sempre um ん só) dava こんいちわ, みんあ, さんいん e きねん, e a resposta certa
 * era recusada no ditado, no Escrever, na revisão digitada e na produção da prova e do simulado.
 *
 * Agora a conferência aceita a resposta se alguma leitura possível do romaji bate com a certa
 * (`lerRomaji`), e o teste passa a romanização de Hepburn de toda resposta digitável do curso, com e
 * sem espaço.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { kanaToRomaji, leiturasDoRomaji, lerRomaji } from '../src/core/kana';
import { frasesParaEscrever } from '../src/curso/escrever';
import type { Exemplo } from '../src/curso/exemplos';
import { confereKana, conferirDitado, ditadoDa } from '../src/curso/exercicios';
import { itensAte } from '../src/curso/motor';
import { acertou, digitada, montarProva, type QuestaoDeProducao } from '../src/curso/prova';
import { conferirFrase } from '../src/curso/escrever';

/** Hepburn sem apóstrofo, como a pessoa digita (kin'en vira kinen). */
const hepburn = (kana: string) => kanaToRomaji(kana.replace(/[、。？！?!「」・〜～\s]/gu, '')).replace(/'/g, '');
/** A partícula como se fala, como no Hepburn (は wa, へ e, を o). */
const FALADA: Record<string, string> = { は: 'wa', へ: 'e', を: 'o' };
const pecasDe = (e: Exemplo, falada: boolean) => e.pecas.filter((p) => hepburn(p.kana) !== '').map((p) => (falada && FALADA[p.t] ? FALADA[p.t]! : hepburn(p.kana)));
const jeitos = (e: Exemplo) => [pecasDe(e, false), pecasDe(e, true)].flatMap((ps) => [ps.join(' '), ps.join('')]);

const unidades = UNIDADES.filter((u) => !u.revisao);

describe('o ん digitado em romaji', () => {
  it('leituras possíveis: n antes de vogal pode ser な行 ou ん', () => {
    expect(lerRomaji('kinen', (k) => k === 'きんえん')).toBe('きんえん');
    expect(lerRomaji('kinen', (k) => k === 'きねん')).toBe('きねん');
    expect(lerRomaji('honya', (k) => k === 'ほんや')).toBe('ほんや');
    // Sem conferência, sai o Hepburn: "nn" antes de vogal é ん mais な行.
    expect(lerRomaji('konnichiwa')).toBe('こんにちわ');
    expect(lerRomaji('minna')).toBe('みんな');
    expect(lerRomaji('sannin')).toBe('さんにん');
    expect(lerRomaji('yamada san no kuni wa nihon desu')).toBe('やまださんのくにわにほんです');
    // O teclado japonês continua valendo.
    expect(leiturasDoRomaji('kinnyoubi')).toContain('きんようび');
    expect(lerRomaji('minnna')).toBe('みんな');
    expect(lerRomaji('konnnichiha')).toBe('こんにちは');
    expect(lerRomaji("kin'en")).toBe('きんえん');
    // Kana e kanji do teclado japonês passam como estão.
    expect(lerRomaji('学生です')).toBe('学生です');
  });

  it('palavras: konnichiwa, minna, sannin, kinen, kinnyoubi e minnna passam', () => {
    const casos: [string, string][] = [
      ['konnichiwa', 'こんにちは'],
      ['konbanwa', 'こんばんは'],
      ['minna', 'みんな'],
      ['minnna', 'みんな'],
      ['sannin', 'さんにん'],
      ['kinen', 'きんえん'],
      ['kinnyoubi', 'きんようび'],
      ['kinyoubi', 'きんようび'],
      ['onna', 'おんな'],
      ['honya', 'ほんや'],
      ['gomennasai', 'ごめんなさい'],
    ];
    for (const [r, kana] of casos) expect(confereKana(lerRomaji(r, (k) => confereKana(k, kana)), kana), `${r} → ${kana}`).toBe(true);
    // E a errada continua errada.
    expect(confereKana(lerRomaji('kinen', (k) => confereKana(k, 'きんようび')), 'きんようび')).toBe(false);
    expect(confereKana(lerRomaji('mina', (k) => confereKana(k, 'みんな')), 'みんな')).toBe(false);
  });

  it('a frase da auditoria passa no ditado', () => {
    const e = UNIDADES.flatMap((u) => [...ditadoDa(u, 99), ...frasesParaEscrever(u, 99)]).find((x) => x.kana.replace(/[、。？]/gu, '').startsWith('やまださんの'));
    if (!e) return;
    for (const t of jeitos(e)) expect(conferirDitado(lerRomaji(t, (k) => conferirDitado(k, e) !== null), e), t).not.toBeNull();
  });

  it('ditado: toda frase, em Hepburn, com e sem espaço', () => {
    const falhas: string[] = [];
    for (const u of unidades)
      for (const e of ditadoDa(u))
        for (const t of jeitos(e)) if (!conferirDitado(lerRomaji(t, (k) => conferirDitado(k, e) !== null), e)) falhas.push(`${u.id} ${e.jp} ← ${t}`);
    expect(falhas).toEqual([]);
  });

  it('Escrever: toda frase, em Hepburn, com e sem espaço', () => {
    const falhas: string[] = [];
    for (const u of unidades)
      for (const e of frasesParaEscrever(u))
        for (const t of jeitos(e)) if (!conferirFrase(lerRomaji(t, (k) => conferirFrase(k, e) !== null), e)) falhas.push(`${u.id} ${e.jp} ← ${t}`);
    expect(falhas).toEqual([]);
  });

  it('palavras (Escrever, revisão digitada, mini-teste): todas, em Hepburn', () => {
    const falhas: string[] = [];
    const ultima = Math.max(...UNIDADES.map((u) => u.ordem));
    for (const i of itensAte(ultima)) {
      if (!/^[ぁ-ゖァ-ヺー]+$/u.test(i.kana)) continue;
      const r = hepburn(i.kana);
      if (!confereKana(lerRomaji(r, (k) => confereKana(k, i.kana, i.jp)), i.kana, i.jp)) falhas.push(`${i.kana} ← ${r}`);
    }
    expect(falhas).toEqual([]);
  });

  it('produção da prova e do simulado: toda digitada, em Hepburn', () => {
    const falhas: string[] = [];
    for (const u of UNIDADES)
      for (const s of ['a', 'b', 'c'])
        for (const q of montarProva(u, s).questoes.filter(digitada) as QuestaoDeProducao[]) {
          const kana = q.aceitas[0]!;
          const r = hepburn(kana);
          if (!acertou(q, lerRomaji(r, (k) => acertou(q, k)))) falhas.push(`${u.id} ${kana} ← ${r}`);
        }
    expect(falhas).toEqual([]);
  });

  it('as telas de digitar usam a leitura que confere, e não o modo do teclado japonês', () => {
    for (const arq of ['BlocosAula.tsx', 'CursoTela.tsx', 'PartesNovas.tsx', 'ProvaTela.tsx']) {
      const src = readFileSync(`src/curso/${arq}`, 'utf8');
      expect(src, arq).not.toMatch(/romajiToHiragana\(/);
    }
  });
});
