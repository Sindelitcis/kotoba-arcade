import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { GRAMATICA_EM_KANA } from '../src/content/curso/exemplos';
import { gramaticaAte } from '../src/curso/exercicios';
import { FRASES_DE_USO } from '../src/content/curso/frases-uso';
import { seededRng } from '../src/core/rng';
import { dialogoDa, exemplosDaUnidade, exemplosDoPonto, leituraDa, problemasDaLinha, usoDa, vocabularioAte } from '../src/curso/exemplos';
import { blocosDa, PALAVRAS_SEGUIDAS, perguntasDeUso, pistasDoUso, resolvePorUmaPalavra } from '../src/curso/motor';
import { mudadasDaFrase, variantesDaFrase } from '../src/curso/variantes';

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

  // Até a versão 9 das partes o Palavras em uso vinha todo no fim: seis partes de vocabulário
  // seguidas, sem usar nenhuma palavra numa frase. Agora cada frase vem logo depois do lote dela.
  it('cada frase vem depois das palavras e da gramática que usa, e antes do completar', () => {
    const erros: string[] = [];
    for (const u of UNIDADES) {
      const bs = blocosDa(u);
      const daUnidade = new Set(palavrasDa(u).map((p) => p.jp));
      const palavras = new Set<string>();
      // O さん não vira lacuna (gramaticaAte não o conta), mas é da unidade 1.
      const pecas = new Set([...gramaticaAte(u.ordem - 1), ...(u.ordem > 1 ? ['さん'] : [])]);
      const completar = bs.findIndex((b) => b.tipo === 'completar');
      bs.forEach((b, i) => {
        if (b.tipo === 'palavras') for (const p of b.palavras) palavras.add(p.jp);
        if (b.tipo === 'gramatica') for (const g of b.pontos) for (const p of exemplosDoPonto(g)[0]?.pecas ?? []) pecas.add(p.t);
        if (b.tipo === 'frases') for (const e of b.exemplos) for (const p of e.pecas) pecas.add(p.t);
        if (b.tipo !== 'uso') return;
        if (completar >= 0 && i > completar) erros.push(`${b.id} depois do completar`);
        for (const e of b.exemplos)
          for (const p of e.pecas) {
            for (const w of [p.t, p.base]) if (w !== undefined && daUnidade.has(w) && !palavras.has(w)) erros.push(`${b.id}: ${w} antes do cartão (${e.jp})`);
            // します e しています são o する, palavra do vocabulário desde a unidade 6.
            const doSuru = (p.t === 'します' || p.t === 'しています') && vocabularioAte(u.ordem).has('する') && (!daUnidade.has('する') || palavras.has('する'));
            if (GRAMATICA_EM_KANA.has(p.t) && p.t !== '、' && !pecas.has(p.t) && !palavras.has(p.t) && !doSuru) erros.push(`${b.id}: ${p.t} antes do cartão (${e.jp})`);
          }
      });
      expect(bs.filter((b) => b.tipo === 'uso').flatMap((b) => (b.tipo === 'uso' ? b.exemplos : [])).length, u.id).toBe(usoDa(u).length);
    }
    expect(erros).toEqual([]);
  });

  // O professor, avaliação final (29/11): até 6 partes de vocabulário em série, ruim para quem tem TDAH.
  it(`nunca mais de ${PALAVRAS_SEGUIDAS} partes de palavras seguidas sem uso, completar ou diálogo no meio`, () => {
    for (const u of UNIDADES) {
      let seguidas = 0;
      for (const b of blocosDa(u)) {
        if (b.tipo === 'uso' || b.tipo === 'completar' || b.tipo === 'dialogo') seguidas = 0;
        if (b.tipo === 'palavras') expect(++seguidas, b.id).toBeLessThanOrEqual(PALAVRAS_SEGUIDAS);
      }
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

  // Auditoria de 03/12/2026 (pilar 4): 90% das perguntas se resolviam reconhecendo uma palavra só,
  // porque as erradas eram de frases sem palavra em comum com a certa (medida: o sentido de uma palavra
  // da frase aparece na certa e em nenhuma errada).
  it('a maioria das perguntas pede a frase inteira: as erradas repetem as palavras da certa', () => {
    let total = 0;
    let porUma = 0;
    let comPista = 0;
    for (const u of UNIDADES) {
      const ex = usoDa(u);
      for (const q of perguntasDeUso(u, ex, seededRng(3))) {
        total++;
        if (pistasDoUso(q.exemplo).length > 0) comPista++;
        if (resolvePorUmaPalavra(q)) porUma++;
      }
    }
    expect(total).toBeGreaterThan(1000);
    // A medida enxerga a palavra na tradução em quase todas (sem isso o teste não mediria nada).
    expect(comPista / total).toBeGreaterThan(0.7);
    // Antes: 1.064 de 1.219 (87%); depois 43%; com as erradas feitas da própria frase, 10%.
    expect(porUma / total).toBeLessThan(0.2);
  });

  // Desde 05/12/2026 a errada também pode ser a própria frase com uma coisa trocada (variantes.ts),
  // sempre com palavra já ensinada (tests/curso-erradas-da-frase.test.ts).
  it('a errada é de frase do curso até esta unidade ou feita da própria frase', () => {
    for (const u of UNIDADES) {
      const vistasEx = UNIDADES.filter((x) => x.ordem <= u.ordem && !x.revisao).flatMap((x) => [...usoDa(x), ...exemplosDaUnidade(x), ...(leituraDa(x)?.frases ?? []), ...(dialogoDa(x)?.falas ?? [])]);
      const vistas = new Set(vistasEx.map((e) => e.pt));
      for (const q of perguntasDeUso(u, usoDa(u), seededRng(5))) {
        // Feitas da própria frase (uma coisa mudada ou duas) ou, para o par "X / Não X" sem a certa, de
        // uma frase já vista (sétima rodada da auditoria, M1).
        const feitas = new Set([...mudadasDaFrase(q.exemplo).map((v) => v.pt), ...[...vistasEx].flatMap((x) => variantesDaFrase(x).map((v) => v.pt))]);
        // A opção pode trazer o nome com o tratamento da certa ("A Kimura" por "A senhora Kimura", comTratamentoDa).
        const sem = (t: string) => t.replace(/(?<!\p{L})([OoAa]) senhora? (?=Tanaka|Yamada|Suzuki|Kimura|Rafael)/gu, '$1 ');
        const vistasSem = new Set([...vistas, ...feitas].map(sem));
        for (const o of q.opcoes) expect(vistas.has(o) || feitas.has(o) || vistasSem.has(sem(o)), `${u.id} ${o}`).toBe(true);
      }
    }
  });
});
