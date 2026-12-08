// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { seededRng } from '../src/core/rng';
import { exemplosDaUnidade, type Exemplo } from '../src/curso/exemplos';
import { comparaComModelo, conferirFrase, escreverDa, frasesParaEscrever, tarefaLivreDa } from '../src/curso/escrever';
import { blocosDa } from '../src/curso/motor';
import { ordensAceitas } from '../src/curso/prova';

// Auditoria de 03/12/2026 (pilar 4): nenhuma tradução do português para o japonês digitada no caminho
// obrigatório, e a escrita livre fora dele.
const conteudo = UNIDADES.filter((u) => !u.revisao);
const todas = conteudo.flatMap(exemplosDaUnidade);
const acha = (f: (e: Exemplo) => boolean) => todas.find(f)!;

describe('Escrever, no fim da unidade', () => {
  it('toda unidade de conteúdo tem a parte, logo antes do mini-teste, com palavras e pelo menos 5 frases', () => {
    for (const u of conteudo) {
      const tipos = blocosDa(u).map((b) => b.tipo);
      expect(tipos.indexOf('escrever'), u.id).toBe(tipos.length - 2);
      expect(tipos.at(-1)).toBe('miniteste');
      const its = escreverDa(u, seededRng(1));
      expect(its.filter((x) => x.tipo === 'frase').length, u.id).toBeGreaterThanOrEqual(5);
      expect(its.filter((x) => x.tipo === 'palavra').length, u.id).toBeGreaterThanOrEqual(1);
    }
    for (const u of UNIDADES.filter((x) => x.revisao)) expect(blocosDa(u).some((b) => b.tipo === 'escrever')).toBe(false);
  });

  it('entrou sem mudar a versão das partes: quem está no meio não pula nada', () => {
    for (const u of conteudo) {
      const novas = blocosDa(u);
      const antigas = novas.filter((b) => b.tipo !== 'escrever');
      // Quem fez f partes da ordem antiga (f < total, senão a unidade está concluída) continua na
      // mesma parte; só quem estava no mini-teste passa antes pelo Escrever.
      for (let f = 0; f < antigas.length; f++) {
        const seguinte = novas[f]!;
        if (f === antigas.length - 1) expect(seguinte.tipo).toBe('escrever');
        else expect(seguinte.id, `${u.id} ${f}`).toBe(antigas[f]!.id);
      }
    }
  });

  it('a frase da unidade vale como no exemplo, em kana e em qualquer ordem certa', () => {
    for (const u of conteudo)
      for (const e of frasesParaEscrever(u)) {
        expect(e.pecas.filter((p) => p.t !== '、').length).toBeLessThanOrEqual(8);
        expect(conferirFrase(e.jp, e), e.jp).not.toBeNull();
        expect(conferirFrase(e.kana, e), e.kana).not.toBeNull();
        for (const o of ordensAceitas(e)) expect(conferirFrase(o.replace(/ /g, ''), e), o).not.toBeNull();
        // Sem o fim (o verbo, o です) não vale.
        expect(conferirFrase(e.pecas.slice(0, -1).map((p) => p.t).join(''), e), e.jp).toBeNull();
      }
  });

  it('aceita sem わたしは, は no lugar de が com すき e de を no negativo; recusa partícula trocada', () => {
    const watashi = acha((e) => e.pecas[0]?.t === 'わたし' && e.pecas[1]?.t === 'は' && e.pecas.length > 3 && !e.pecas.some((p) => p.t === '、'));
    expect(conferirFrase(watashi.pecas.slice(2).map((p) => p.t).join(''), watashi), watashi.jp).not.toBeNull();
    // Sem わたし mas com o は sobrando, não.
    expect(conferirFrase(watashi.pecas.slice(1).map((p) => p.t).join(''), watashi), watashi.jp).toBeNull();
    const suki = acha((e) => e.pecas.some((p, i) => p.t === 'が' && /^(すき|好き)/u.test(e.pecas[i + 1]?.t ?? '')));
    expect(conferirFrase(suki.jp.replace('が', 'は'), suki), suki.jp).not.toBeNull();
    expect(conferirFrase(suki.jp.replace('が', 'を'), suki), suki.jp).toBeNull();
    const nega = acha((e) => e.pecas.some((p) => p.t === 'を') && /ません。$/u.test(e.jp) && !e.pecas.some((p) => p.t === 'は'));
    expect(conferirFrase(nega.jp.replace('を', 'は'), nega), nega.jp).not.toBeNull();
    const de = acha((e) => e.pecas.some((p) => p.t === 'で') && !e.pecas.some((p) => p.t === 'に') && !e.tambem);
    expect(conferirFrase(de.jp.replace('で', 'に'), de), de.jp).toBeNull();
    const ni = acha((e) => e.pecas.some((p) => p.t === 'に') && !e.pecas.some((p) => p.t === 'で') && !e.tambem);
    expect(conferirFrase(ni.jp.replace('に', 'で'), ni), ni.jp).toBeNull();
    // A partícula como se fala vale (com aviso), como no ditado.
    expect(conferirFrase(watashi.jp.replace('は', 'わ'), watashi)?.faladas).toEqual(['は']);
  });

  it('Sua vez: a tarefa com um jeito de responder, e a comparação mostra o que foi usado', () => {
    const comTarefa = conteudo.filter((u) => tarefaLivreDa(u));
    expect(comTarefa.length).toBeGreaterThan(conteudo.length * 0.8);
    const t = tarefaLivreDa(UNIDADES.find((u) => u.id === 'a1-01')!)!;
    expect(t.modelo.length).toBeGreaterThan(0);
    const c = comparaComModelo('わたしはらふぁえるです。ぶらじるじんです', t.modelo);
    expect(c.usou.map((p) => p.t)).toContain('ブラジル人');
    expect(c.faltou.map((p) => p.t)).toContain('かいしゃいん');
    // Peça de gramática não conta como palavra do modelo.
    expect([...c.usou, ...c.faltou].some((p) => p.t === 'は' || p.t === 'です')).toBe(false);
  });
});
