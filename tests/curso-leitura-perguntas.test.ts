// @vitest-environment node
/**
 * Sétima rodada da auditoria dos 5 pilares (05/12/2026), pilar 4, M6: a leitura graduada das partes
 * era só de ler, sem pergunta. Agora toda leitura das partes tem "Qual destas frases o texto diz?",
 * feita do próprio texto, com as erradas no quadrado da frase (como na prova). Em todas as unidades e
 * 8 sementes.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { seededRng } from '../src/core/rng';
import { blocosDa } from '../src/curso/motor';
import { perguntasDaLeitura } from '../src/curso/partes-novas';

const leituras = UNIDADES.flatMap((u) => blocosDa(u).flatMap((b) => (b.tipo === 'leitura' ? [{ u, leitura: b.leitura }] : [])));
const chave = (pt: string) => pt.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').trim();

describe('toda leitura graduada das partes tem perguntas', () => {
  it('há leitura nas partes', () => expect(leituras.length).toBeGreaterThan(30));

  it('pelo menos uma pergunta, com 3 opções ou mais, a certa do texto e nenhuma errada que o texto diga', () => {
    const problemas: string[] = [];
    let n = 0;
    let quatro = 0;
    for (const { u, leitura } of leituras)
      for (let s = 0; s < 8; s++) {
        const qs = perguntasDaLeitura(leitura, seededRng(s));
        if (qs.length === 0) problemas.push(`${u.id} (${s}): sem pergunta`);
        const doTexto = new Set(leitura.frases.map((f) => chave(f.pt)));
        for (const q of qs) {
          n++;
          if (q.opcoes.length >= 4) quatro++;
          if (q.opcoes.length < 3 || new Set(q.opcoes).size !== q.opcoes.length) problemas.push(`${u.id}: opções ${q.opcoes.join(' | ')}`);
          if (!doTexto.has(chave(q.certa)) || !q.opcoes.includes(q.certa)) problemas.push(`${u.id}: certa fora do texto`);
          for (const o of q.opcoes) if (o !== q.certa && doTexto.has(chave(o))) problemas.push(`${u.id}: errada que o texto diz: ${o}`);
        }
      }
    expect(problemas).toEqual([]);
    console.log(`leitura graduada: ${n} perguntas, ${quatro} com 4 opções`);
  });
});
