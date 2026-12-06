// @vitest-environment node
/**
 * Sétima rodada da auditoria dos 5 pilares (05/12/2026), pilar 4, M6: a parte Formas era toda de
 * escolher. Agora cada ponto da parte tem uma pergunta digitada, sem opções, conferida em romaji, kana
 * ou com o kanji do teclado. Em todas as unidades e 8 sementes.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { kanaToRomaji } from '../src/core/kana';
import { seededRng } from '../src/core/rng';
import { confereForma, perguntasDeForma } from '../src/curso/formas';
import { blocosDa } from '../src/curso/motor';

const partes = UNIDADES.flatMap((u) => blocosDa(u).flatMap((b) => (b.tipo === 'formas' ? [{ u, pontos: b.pontos }] : [])));

describe('Formas tem item digitado em todo ponto', () => {
  it('cada ponto da parte com pergunta tem uma digitada (8 sementes)', () => {
    expect(partes.length).toBeGreaterThan(20);
    const faltam: string[] = [];
    for (const { u, pontos } of partes)
      for (let s = 0; s < 8; s++) {
        const qs = perguntasDeForma(u, seededRng(s), 8, pontos, true);
        for (const p of new Set(qs.map((q) => q.ponto))) if (!qs.some((q) => q.ponto === p && q.digitar)) faltam.push(`${u.id} ${p} (${s})`);
      }
    expect(faltam).toEqual([]);
  });

  it('a digitada aceita a certa em romaji, kana e kanji, e recusa as erradas das opções', () => {
    const problemas: string[] = [];
    for (const { u, pontos } of partes)
      for (const q of perguntasDeForma(u, seededRng(1), 8, pontos, true)) {
        if (!q.digitar) continue;
        const romaji = kanaToRomaji(q.para.kana).replace(/'/g, '');
        if (!confereForma(romaji, q)) problemas.push(`${u.id}: ${romaji} recusado`);
        if (!confereForma(q.para.kana, q)) problemas.push(`${u.id}: ${q.para.kana} recusado`);
        if (!confereForma(q.para.jp, q)) problemas.push(`${u.id}: ${q.para.jp} recusado`);
        for (const o of q.opcoes) if (o !== q.para.kana && confereForma(o, q)) problemas.push(`${u.id}: ${o} aceito por ${q.para.kana}`);
      }
    expect(problemas).toEqual([]);
  });
});
