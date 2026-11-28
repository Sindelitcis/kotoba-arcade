// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { LEITURAS } from '../src/content/curso/leituras';
import { DIALOGOS } from '../src/content/curso/dialogos';
import { dialogoDa, leituraDa, problemasDaLinha } from '../src/curso/exemplos';
import { blocosDa } from '../src/curso/motor';

const conteudo = UNIDADES.filter((u) => !u.revisao);

describe('leitura graduada', () => {
  it('toda unidade de conteúdo tem leitura, de 4 ou 5 frases', () => {
    for (const u of conteudo) {
      const l = leituraDa(u);
      expect(l, u.id).toBeDefined();
      expect(l!.frases.length).toBeGreaterThanOrEqual(4);
      expect(l!.frases.length).toBeLessThanOrEqual(5);
    }
  });

  // Leitura graduada: nada que a pessoa ainda não viu.
  it('só usa vocabulário, kanji e gramática já ensinados até a unidade', () => {
    for (const [id, l] of Object.entries(LEITURAS)) {
      const u = UNIDADES.find((x) => x.id === id)!;
      for (const f of l.frases) expect(problemasDaLinha(id, u.ordem, f)).toEqual([]);
    }
  });

  it('a leitura inteira de cada frase é só kana', () => {
    for (const u of conteudo) for (const f of leituraDa(u)!.frases) expect(f.kana, f.jp).toMatch(/^[ぁ-ゖァ-ヺー、。？]+$/u);
  });

  it('o problema aparece quando a frase usa o que vem depois', () => {
    expect(problemasDaLinha('x', 1, { pecas: ['パン', 'です'], pt: '' })).toEqual(['x: パン não foi ensinado até a unidade de ordem 1']);
  });

  it('a leitura vem depois do ditado e antes da cultura e do mini-teste', () => {
    for (const u of conteudo) {
      const tipos = blocosDa(u).map((b) => b.tipo);
      expect(tipos.indexOf('leitura'), u.id).toBe(tipos.indexOf('ditado') + 1);
      expect(tipos.indexOf('miniteste')).toBeGreaterThan(tipos.indexOf('leitura'));
    }
  });
});

// O diálogo da escola trazia と申します e keigo na unidade 1: o do curso só usa o que já foi ensinado.
describe('diálogo da unidade', () => {
  // Só 7 das 38 unidades com conteúdo tinham diálogo; o A2 não tinha nenhum.
  it('toda unidade com conteúdo novo tem diálogo', () => {
    for (const u of UNIDADES) if (!u.revisao) expect(DIALOGOS[u.id], u.id).toBeDefined();
  });

  // O diálogo só tinha a tradução embaixo de cada fala: nada conferia se a pessoa entendia sem ela.
  it('cada diálogo tem pergunta de compreensão com três respostas diferentes e a fala que responde', () => {
    for (const [id, d] of Object.entries(DIALOGOS)) {
      const q = d.pergunta;
      expect(q.pt, id).toMatch(/\?$/);
      expect(new Set([q.certa, ...q.erradas]).size, id).toBe(3);
      expect(Number.isInteger(q.fala) && q.fala >= 0 && q.fala < d.falas.length, id).toBe(true);
    }
  });

  it('só usa vocabulário, kanji e gramática já ensinados até a unidade', () => {
    for (const [id, d] of Object.entries(DIALOGOS)) {
      const u = UNIDADES.find((x) => x.id === id);
      expect(u, id).toBeDefined();
      for (const f of d.falas) expect(problemasDaLinha(`dialogo:${id}`, u!.ordem, f)).toEqual([]);
    }
  });

  it('cada fala tem quem fala, leitura só em kana e vem depois da leitura graduada', () => {
    for (const u of UNIDADES) {
      const d = dialogoDa(u);
      if (!d) continue;
      for (const f of d.falas) {
        expect(f.quem.length, f.jp).toBeGreaterThan(0);
        expect(f.kana, f.jp).toMatch(/^[ぁ-ゖァ-ヺー、。？]+$/u);
      }
      const tipos = blocosDa(u).map((b) => b.tipo);
      expect(tipos.indexOf('dialogo'), u.id).toBeGreaterThan(tipos.indexOf('leitura'));
    }
  });
});
