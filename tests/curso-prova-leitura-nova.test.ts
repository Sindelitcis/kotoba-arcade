// @vitest-environment node
/**
 * Melhorias de 05/12/2026, P4-M2 (auditoria, rodada 7, pilar 4, M2): a leitura da prova da unidade
 * usava o mesmo texto da parte de leitura, que a pessoa já tinha lido com "Ver a tradução". Quem
 * lembrava a tradução acertava 68,8% do "o que o texto diz" sem ler o japonês.
 *
 * Agora cada unidade tem um texto novo na prova (content/curso/leituras-da-prova.ts): outra história,
 * com as mesmas pessoas, só com o que foi ensinado até a unidade, e perguntas de compreensão com a
 * frase de apoio conferida (curso-compreensao-texto). A medida de quem lembra a tradução: marca a
 * opção mais parecida (pelas palavras) com a tradução do texto da parte e com as respostas das
 * perguntas de lá; tem de ficar no acaso + 10 pontos.
 */
import { describe, expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { GRAMATICA_EM_KANA } from '../src/content/curso/exemplos';
import { LEITURAS_DA_PROVA } from '../src/content/curso/leituras-da-prova';
import { compreensaoDo } from '../src/curso/compreensao';
import { leituraDa, problemasDaLinha } from '../src/curso/exemplos';
import { gramaticaAte } from '../src/curso/exercicios';
import { leituraDaProva } from '../src/curso/leituras-do-simulado';
import { deFrase, montarProva, type QuestaoDeFrase } from '../src/curso/prova';

vi.setConfig({ testTimeout: 400_000 });

/** Os níveis que já têm os textos novos (todos). */
const NIVEIS = new Set(['A1', 'A2']);
const CONTEUDO = UNIDADES.filter((u) => !u.revisao && NIVEIS.has(u.nivel));
const SEMENTES = Array.from({ length: 12 }, (_, i) => `L${i}Q${i * 7}`);

const palavras = (s: string) => new Set(s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/u).filter((w) => w.length > 2));
/** Quanto a opção se parece com o que a pessoa lembra (a fração das palavras dela que estão lá). */
function parecida(o: string, lembra: readonly Set<string>[]): number {
  const w = [...palavras(o)];
  if (!w.length) return 0;
  return Math.max(0, ...lembra.map((l) => w.filter((x) => l.has(x)).length / w.length));
}
/** O acerto de quem marca a opção mais parecida com o que lembra (o empate divide). */
function acertoDeQuemLembra(q: QuestaoDeFrase, lembra: readonly Set<string>[]): number {
  const s = q.opcoes.map((o) => parecida(o, lembra));
  const max = Math.max(...s);
  const ganham = q.opcoes.filter((_, i) => s[i] === max);
  return ganham.includes(q.certa) ? 1 / ganham.length : 0;
}

describe('a prova da unidade lê um texto novo', () => {
  it('cada unidade tem o texto, e a prova lê ele (não o da parte)', () => {
    const faltam: string[] = [];
    for (const u of CONTEUDO) {
      const novo = leituraDaProva(u);
      if (!novo) {
        faltam.push(u.id);
        continue;
      }
      expect(novo.perguntas.length, u.id).toBeGreaterThanOrEqual(2);
      for (const p of novo.perguntas) expect(novo.t.frases[p.apoio], `${u.id}: ${p.pergunta}`).toBeDefined();
      const daParte = new Set((leituraDa(u)?.frases ?? []).map((f) => f.jp));
      // As fórmulas de uma peça só (はじめまして, よろしくおねがいします) podem repetir.
      expect(novo.t.frases.filter((f) => f.pecas.length > 1 && daParte.has(f.jp)).length, `${u.id}: frase igual à do texto da parte`).toBeLessThanOrEqual(1);
      // A primeira prova (e a 3ª, a 5ª...) lê o texto novo; a refeita lê o da parte (curso-prova-refeita.test.ts).
      for (const s of SEMENTES.slice(0, 3))
        for (const q of montarProva(u, s).questoes) if (q.secao === 'leitura' && deFrase(q)) expect(q.texto?.frases, `${u.id} ${s}`).toBe(novo.t.frases);
    }
    expect(faltam).toEqual([]);
  });

  it('o texto só usa palavra, kanji e gramática já ensinados até a unidade', () => {
    const erros: string[] = [];
    for (const [id, t] of Object.entries(LEITURAS_DA_PROVA)) {
      const u = UNIDADES.find((x) => x.id === id)!;
      const vistas = gramaticaAte(u.ordem);
      for (const l of t.frases) {
        erros.push(...problemasDaLinha(`prova-leitura ${id}`, u.ordem, l));
        for (const p of l.pecas) {
          const x = p.split('=')[0]!.split('<')[0]!;
          if (GRAMATICA_EM_KANA.has(x) && x !== '、' && x !== 'さん' && !vistas.has(x)) erros.push(`prova-leitura ${id}: ${x}`);
        }
      }
    }
    expect(erros).toEqual([]);
  });

  it('quem lembra a tradução do texto da parte acerta no máximo o acaso + 10 pontos', () => {
    let n = 0;
    let a = 0;
    for (const u of CONTEUDO) {
      const t = leituraDa(u);
      const lembra = [...(t?.frases ?? []).map((f) => palavras(f.pt)), ...compreensaoDo(u.id).map((p) => palavras(`${p.pergunta} ${p.certa}`))];
      for (const s of SEMENTES)
        for (const q of montarProva(u, s).questoes) {
          if (q.secao !== 'leitura' || !deFrase(q)) continue;
          n++;
          a += acertoDeQuemLembra(q, lembra);
        }
    }
    const acerto = a / n;
    expect(acerto, `${(100 * acerto).toFixed(1)}% (n = ${n})`).toBeLessThanOrEqual(0.35);
  });
});
