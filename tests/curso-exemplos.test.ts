// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { GRAMATICA, UNIDADES } from '../src/content/curso';
import { EXEMPLOS, GRAMATICA_EM_KANA } from '../src/content/curso/exemplos';
import { exemplosDaUnidade, exemplosDoPonto, problemasDoExemplo, vocabularioAte } from '../src/curso/exemplos';
import { pecasDoPonto } from '../src/curso/exercicios';

describe('exemplos de gramática do curso', () => {
  it('todo ponto do N5 e do N4 tem pelo menos quatro exemplos (um no cartão, os outros no montar, no completar e na prova)', () => {
    for (const id of Object.keys(GRAMATICA)) expect(EXEMPLOS[id]?.length ?? 0, id).toBeGreaterThanOrEqual(4);
  });

  // Com 4 a 6 frases por ponto, ficou fácil uma delas usar peça de um ponto que vem depois (でした
  // na unidade 3, ね antes da 16). A peça tem de ser do próprio ponto ou ter aparecido antes.
  it('cada exemplo só usa peça de gramática do próprio ponto ou de um ponto anterior', () => {
    const vistas = new Set<string>(['、']);
    const erros: string[] = [];
    for (const u of [...UNIDADES].sort((a, b) => a.ordem - b.ordem))
      for (const g of u.gramatica) {
        const exs = exemplosDoPonto(g);
        const vocab = vocabularioAte(u.ordem);
        for (const p of pecasDoPonto(g)) vistas.add(p);
        // O primeiro exemplo é o do cartão: ele apresenta as peças do ponto.
        for (const p of exs[0]?.pecas ?? []) vistas.add(p.t);
        for (const e of exs)
          for (const p of e.pecas) {
            if (!GRAMATICA_EM_KANA.has(p.t) || vistas.has(p.t) || vocab.has(p.t)) continue;
            if ((p.t === 'します' || p.t === 'しています') && vocab.has('する')) continue;
            erros.push(`${u.id} ${g}: ${p.t} em ${e.jp}`);
          }
        for (const e of exs) for (const p of e.pecas) if (GRAMATICA_EM_KANA.has(p.t)) vistas.add(p.t);
      }
    expect(erros).toEqual([]);
  });

  it('não há exemplo de ponto que não existe', () => {
    for (const id of Object.keys(EXEMPLOS)) expect(GRAMATICA[id], id).toBeDefined();
  });

  // A regra de ensinar antes de cobrar vale também para o exemplo: ele não pode trazer palavra nova.
  it('cada peça é palavra, kanji ou gramática já ensinados até a unidade do ponto', () => {
    const erros = Object.entries(EXEMPLOS).flatMap(([id, linhas]) => linhas.flatMap((l) => problemasDoExemplo(id, l)));
    expect(erros).toEqual([]);
  });

  it('a frase montada tem leitura toda em kana e termina com pontuação', () => {
    for (const u of UNIDADES)
      for (const e of exemplosDaUnidade(u)) {
        expect(e.kana, e.jp).toMatch(/^[ぁ-ゖァ-ヺー、。？]+$/u);
        expect(e.jp).toMatch(/[。？]$/u);
        expect(e.pt.length).toBeGreaterThan(3);
      }
  });

  it('a palavra que volta com outra leitura usa a da unidade (何人 é なんにん na unidade 9)', () => {
    const [e] = exemplosDoPonto('contador-nin');
    expect(e?.kana).toContain('なんにん');
    const [p] = exemplosDoPonto('ka').slice(1);
    expect(p?.kana).toContain('なにじん');
  });

  it('nenhum exemplo repete outro', () => {
    const todos = UNIDADES.flatMap(exemplosDaUnidade).map((e) => e.jp);
    expect(new Set(todos).size).toBe(todos.length);
  });
});
