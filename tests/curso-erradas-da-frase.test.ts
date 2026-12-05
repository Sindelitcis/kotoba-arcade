// @vitest-environment node
/**
 * Quarta rodada da auditoria dos 5 pilares (05/12/2026), pilar 4: Palavras em uso e a escuta da prova
 * ainda se resolviam pegando uma palavra só (42% em Palavras em uso, 46% na escuta da prova de unidade,
 * 50% no simulado), e nenhuma errada da escuta cobrava a gramática da frase (tempo, negação). As
 * erradas agora incluem a própria frase com uma coisa trocada (`src/curso/variantes.ts`).
 *
 * A medida é a do repositório (`resolvePorUmaPalavra`: alguma palavra da frase tem o sentido na certa
 * e em nenhuma errada) e uma mais dura, que também vê plural e verbo conjugado ("árvores", "plantei"
 * para "plantar"), como a auditoria mediu.
 */
import { describe, expect, it, vi } from 'vitest';
import { UNIDADES, type Unidade } from '../src/content/curso';
import { GRAMATICA_EM_KANA } from '../src/content/curso/exemplos';
import { seededRng } from '../src/core/rng';
import { dialogoDa, exemplosDaUnidade, leituraDa, usoDa, vocabularioAte, type Exemplo } from '../src/curso/exemplos';
import { perguntasDeUso, pistasDoUso, resolvePorUmaPalavra, sentidosDe } from '../src/curso/motor';
import { montarProva, type QuestaoDeFrase } from '../src/curso/prova';
import { generoDe, variantesDaFrase } from '../src/curso/variantes';

vi.setConfig({ testTimeout: 600_000 });

const tokens = (pt: string) => pt.toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);

/** As palavras de conteúdo da frase, cada uma pelo jeito como aparece no português (com flexão). */
function pistasComFlexao(e: Exemplo): string[][] {
  const vocab = vocabularioAte(e.unidade.ordem);
  const daCerta = tokens(e.pt);
  const out: string[][] = [];
  for (const p of e.pecas) {
    if (GRAMATICA_EM_KANA.has(p.t)) continue;
    const w = vocab.get(p.base ?? p.t) ?? vocab.get(p.t);
    if (!w) continue;
    const formas = new Set<string>();
    for (const s of sentidosDe(w.pt)) {
      const ts = tokens(s);
      if (ts.length !== 1) continue;
      const t = ts[0]!;
      if (t.length < 3) continue;
      // Plural e, no verbo, o radical (plantar → plantei, plantou, planto).
      const raiz = /(ar|er|ir)$/u.test(t) && t.length >= 5 ? t.slice(0, -2) : undefined;
      for (const c of daCerta) if (c === t || c === `${t}s` || c === `${t}es` || (raiz && c.startsWith(raiz) && c.length <= raiz.length + 4)) formas.add(c);
    }
    if (formas.size > 0) out.push([...formas]);
  }
  return out;
}

function porUmaComFlexao(e: Exemplo, opcoes: readonly string[]): boolean {
  const erradas = opcoes.filter((o) => o !== e.pt).map(tokens);
  return pistasComFlexao(e).some((formas) => !erradas.some((ts) => formas.some((f) => ts.includes(f))));
}

interface Medida {
  n: number;
  porUma: number;
  comFlexao: number;
  curta: number;
  longa: number;
  gramatica: number;
}

function medir(perguntas: Iterable<{ e: Exemplo; opcoes: readonly string[] }>): Medida {
  let n = 0;
  let porUma = 0;
  let comFlexao = 0;
  let curta = 0;
  let longa = 0;
  let gramatica = 0;
  for (const { e, opcoes } of perguntas) {
    n++;
    if (resolvePorUmaPalavra({ exemplo: e, opcoes: [...opcoes] })) porUma++;
    if (porUmaComFlexao(e, opcoes)) comFlexao++;
    const outras = opcoes.filter((o) => o !== e.pt).map((o) => o.length);
    if (e.pt.length < Math.min(...outras)) curta++;
    if (e.pt.length > Math.max(...outras)) longa++;
    const deGramatica = new Set(variantesDaFrase(e).filter((v) => v.troca === 'negacao' || v.troca === 'tempo').map((v) => v.pt));
    if (opcoes.some((o) => deGramatica.has(o))) gramatica++;
  }
  return { n, porUma: porUma / n, comFlexao: comFlexao / n, curta: curta / n, longa: longa / n, gramatica: gramatica / n };
}

function* deUso(): Generator<{ e: Exemplo; opcoes: readonly string[] }> {
  for (const semente of [3, 7, 11])
    for (const u of UNIDADES)
      for (const q of perguntasDeUso(u, usoDa(u), seededRng(semente))) yield { e: q.exemplo, opcoes: q.opcoes };
}

const SEMENTES = ['AQKQ', 'BTKQ', 'CWKQ', 'D2KQ', 'K7QH'];
function* deEscuta(us: readonly Unidade[]): Generator<{ e: Exemplo; opcoes: readonly string[] }> {
  for (const u of us)
    for (const s of SEMENTES)
      for (const q of montarProva(u, s).questoes) if (q.tipo === 'escuta') yield { e: (q as QuestaoDeFrase).frase, opcoes: q.opcoes };
}

describe('Palavras em uso pede a frase inteira', () => {
  const m = medir(deUso());
  it('uma palavra só resolve no máximo 20% das perguntas (eram 42%), e 30% vendo plural e verbo conjugado (eram 67%)', () => {
    expect(m.n).toBeGreaterThan(3000);
    expect(m.porUma).toBeLessThanOrEqual(0.2);
    expect(m.comFlexao).toBeLessThanOrEqual(0.3);
  });
  it('a certa não é a mais curta nem a mais longa mais do que o acaso (um terço) deixaria', () => {
    expect(m.curta).toBeLessThan(0.36);
    expect(m.longa).toBeLessThan(0.36);
  });
  it('em boa parte das perguntas uma errada é a mesma frase com outra gramática (negação ou tempo)', () => {
    expect(m.gramatica).toBeGreaterThan(0.4);
  });
});

describe('a escuta da prova pede a frase inteira', () => {
  it('prova de unidade (com o acumulado): uma palavra só resolve no máximo 20% (eram 46%), e a certa fica perto do acaso no tamanho', () => {
    const m = medir(deEscuta(UNIDADES.filter((u) => !u.revisao)));
    expect(m.n).toBeGreaterThan(500);
    expect(m.porUma).toBeLessThanOrEqual(0.2);
    expect(m.comFlexao).toBeLessThanOrEqual(0.3);
    expect(m.curta).toBeLessThan(0.3);
    expect(m.longa).toBeLessThan(0.3);
    expect(m.gramatica).toBeGreaterThan(0.4);
  });
  it('simulado: uma palavra só resolve no máximo 25% (eram 50%), e a certa não é a mais longa mais que o acaso', () => {
    const m = medir(deEscuta(UNIDADES.filter((u) => u.revisao)));
    // Desde que a escuta do simulado ganhou conversa e resposta imediata, são 4 frases soltas por prova.
    expect(m.n).toBeGreaterThan(30);
    expect(m.porUma).toBeLessThanOrEqual(0.25);
    expect(m.comFlexao).toBeLessThanOrEqual(0.3);
    expect(m.longa).toBeLessThan(0.32);
    expect(m.curta).toBeLessThan(0.32);
    expect(m.gramatica).toBeGreaterThan(0.4);
  });
});

describe('a errada feita da frase é português certo, com o que já foi ensinado', () => {
  const todas = UNIDADES.flatMap((u) => [...usoDa(u), ...exemplosDaUnidade(u), ...(leituraDa(u)?.frases ?? []), ...(dialogoDa(u)?.falas ?? [])]);
  it('nunca é igual à certa, e a negação muda exatamente um "não"', () => {
    const ruins: string[] = [];
    const naos = (s: string) => (s.match(/(^|[^\p{L}])não(?![\p{L}])/giu) ?? []).length;
    for (const e of todas)
      for (const v of variantesDaFrase(e)) {
        if (v.pt.toLowerCase() === e.pt.toLowerCase()) ruins.push(`${e.jp}: igual`);
        if (/\s{2}|^\s|\s$/u.test(v.pt) || !/^[\p{Lu}\d"“]/u.test(v.pt)) ruins.push(`${e.jp}: ${v.pt}`);
        if (v.troca === 'negacao' && Math.abs(naos(v.pt) - naos(e.pt)) !== 1) ruins.push(`${e.jp}: ${v.pt}`);
        if (v.jp !== '') ruins.push(`${e.jp}: a errada não pode virar japonês (${v.jp})`);
      }
    expect(ruins).toEqual([]);
  });

  it('a palavra trocada é do vocabulário ensinado até a unidade da frase, do mesmo gênero, e o artigo concorda', () => {
    const ruins: string[] = [];
    for (const e of todas) {
      const sentidos = new Set([...vocabularioAte(e.unidade.ordem).values()].flatMap((p) => sentidosDe(p.pt)));
      for (const v of variantesDaFrase(e)) {
        if (v.troca !== 'substantivo' && v.troca !== 'adjetivo') continue;
        const base = v.entra.endsWith('a') && !sentidos.has(v.entra) ? `${v.entra.slice(0, -1)}o` : v.entra;
        if (!sentidos.has(base)) ruins.push(`${e.unidade.id} ${e.jp}: ${v.entra} não foi ensinado`);
        if (v.troca === 'substantivo' && generoDe(v.entra) !== generoDe(v.sai)) ruins.push(`${e.jp}: ${v.sai} → ${v.entra}`);
        // Nada de "o o", "a a", "O o sol".
        if (/(^|\s)(o|um|uma)\s(o|a|um|uma)\s|(^|\s)a\s(o|a)\s/iu.test(v.pt)) ruins.push(`${e.jp}: ${v.pt}`);
      }
    }
    expect(ruins).toEqual([]);
  });

  it('a troca de substantivo é no máximo uma por pergunta: a outra errada é frase de verdade ou de gramática', () => {
    let ruins = 0;
    for (const { e, opcoes } of deUso()) {
      const trocas = new Set(variantesDaFrase(e).filter((v) => v.troca === 'substantivo').map((v) => v.pt));
      if (opcoes.filter((o) => trocas.has(o)).length > 1) ruins++;
    }
    for (const { e, opcoes } of deEscuta(UNIDADES.filter((u) => u.ordem % 5 === 0))) {
      const trocas = new Set(variantesDaFrase(e).filter((v) => v.troca === 'substantivo').map((v) => v.pt));
      if (opcoes.filter((o) => trocas.has(o)).length > 1) ruins++;
    }
    expect(ruins).toBe(0);
  });

  // Quinta rodada (05/12/2026, M2): trocas que o português já descarta sem ouvir nada.
  it('a troca de substantivo deixa a frase plausível: nada de "foi ao colírio" nem "ver um janeiro"', () => {
    const absurdas = /(?<!\p{L})(ao olho|ao colírio|um janeiro|ovo da manhã|custa este dinheiro|o pertinho|dia de sacada)(?!\p{L})/iu;
    const ruins = todas.flatMap((e) => variantesDaFrase(e).filter((v) => absurdas.test(v.pt)).map((v) => `${e.pt} → ${v.pt}`));
    expect(ruins).toEqual([]);
  });

  it('quase toda frase com pista tem a pista medida (sem isso o teste acima não mediria nada)', () => {
    const comPista = todas.filter((e) => pistasDoUso(e).length > 0).length;
    expect(comPista / todas.length).toBeGreaterThan(0.6);
  });
});
