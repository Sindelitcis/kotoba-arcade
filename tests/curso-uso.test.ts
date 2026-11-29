import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { GRAMATICA_EM_KANA } from '../src/content/curso/exemplos';
import { FRASES_DE_USO } from '../src/content/curso/frases-uso';
import { seededRng } from '../src/core/rng';
import { dialogoDa, exemplosDaUnidade, leituraDa, problemasDaLinha, usoDa, vocabularioAte } from '../src/curso/exemplos';
import { blocosDa, perguntasDeUso } from '../src/curso/motor';

// 1238 palavras só apareciam sozinhas, no cartão: nenhum exemplo, leitura ou diálogo da unidade usava.
describe('palavras em uso', () => {
  it('toda palavra aparece numa frase da própria unidade', () => {
    const faltam: string[] = [];
    for (const u of UNIDADES) {
      if (u.revisao) continue;
      const usadas = new Set<string>();
      const frases = [...exemplosDaUnidade(u), ...(leituraDa(u)?.frases ?? []), ...(dialogoDa(u)?.falas ?? []), ...usoDa(u)];
      for (const e of frases) for (const p of e.pecas) {
        usadas.add(p.t);
        if (p.base) usadas.add(p.base);
      }
      for (const p of palavrasDa(u)) if (!usadas.has(p.jp)) faltam.push(`${u.id} ${p.jp}`);
    }
    expect(faltam).toEqual([]);
  });

  it('as frases só usam vocabulário e kanji ensinados até a unidade, e cada uma tem tradução', () => {
    for (const [id, linhas] of Object.entries(FRASES_DE_USO)) {
      const u = UNIDADES.find((x) => x.id === id);
      expect(u, id).toBeDefined();
      for (const l of linhas) {
        expect(problemasDaLinha(`uso:${id}`, u!.ordem, l)).toEqual([]);
        expect(l.pt.length, l.pecas.join('')).toBeGreaterThan(0);
      }
      // A tradução é a resposta: duas frases com a mesma tradução deixariam duas opções certas.
      const pts = linhas.map((l) => l.pt);
      expect(new Set(pts).size, id).toBe(pts.length);
    }
  });

  // でした na leitura da unidade 3 e で na 5: peças de gramática que os exemplos só mostram depois.
  // Leitura, uso e diálogo só usam a gramática que algum exemplo já mostrou até a unidade (ou que é
  // palavra do vocabulário, como ところ; します é o する, que é palavra desde cedo).
  it('leitura, uso e diálogo só usam peças de gramática já mostradas nos exemplos', () => {
    const vistas = new Set<string>();
    const erros: string[] = [];
    for (const u of [...UNIDADES].sort((a, b) => a.ordem - b.ordem)) {
      for (const e of exemplosDaUnidade(u)) for (const p of e.pecas) if (GRAMATICA_EM_KANA.has(p.t)) vistas.add(p.t);
      const vocab = vocabularioAte(u.ordem);
      const frases = [...(leituraDa(u)?.frases ?? []), ...usoDa(u), ...(dialogoDa(u)?.falas ?? [])];
      for (const e of frases)
        for (const p of e.pecas) {
          if (!GRAMATICA_EM_KANA.has(p.t) || vistas.has(p.t) || vocab.has(p.t)) continue;
          if (p.t === 'します' && vocab.has('する')) continue;
          erros.push(`${u.id}: ${p.t} em ${e.pecas.map((x) => x.t).join('')}`);
        }
    }
    expect(erros).toEqual([]);
  });

  // 三かい=さんがい: o か escrito não batia com o が da leitura e o furigana não tinha onde ficar.
  it('o kana escrito no fim da peça é o mesmo do fim da leitura', () => {
    const ruins: string[] = [];
    for (const u of UNIDADES)
      for (const e of usoDa(u))
        for (const p of e.pecas) {
          const fim = p.t.match(/[ぁ-ゖー]+$/)?.[0];
          if (fim && /[一-鿿]/.test(p.t) && !p.kana.endsWith(fim)) ruins.push(`${u.id} ${p.t}=${p.kana}`);
        }
    expect(ruins).toEqual([]);
  });

  it('a parte vem depois de todas as palavras e da gramática, antes do completar', () => {
    for (const u of UNIDADES) {
      const tipos = blocosDa(u).map((b) => b.tipo);
      const i = tipos.indexOf('uso');
      if (usoDa(u).length === 0) {
        expect(i, u.id).toBe(-1);
        continue;
      }
      for (const t of ['palavras', 'kanji', 'gramatica', 'aula', 'formas', 'frases'] as const) expect(tipos.lastIndexOf(t), `${u.id} ${t}`).toBeLessThan(i);
      if (tipos.includes('completar')) expect(tipos.indexOf('completar'), u.id).toBeGreaterThan(i);
    }
  });

  it('cada pergunta tem três traduções diferentes, uma delas a da frase', () => {
    for (const u of UNIDADES) {
      const ex = usoDa(u);
      for (const q of perguntasDeUso(u, ex, seededRng(3))) {
        expect(q.opcoes).toHaveLength(3);
        expect(new Set(q.opcoes).size).toBe(3);
        expect(q.opcoes).toContain(q.exemplo.pt);
      }
    }
  });
});
