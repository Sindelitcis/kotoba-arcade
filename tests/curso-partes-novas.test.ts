// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { CONTRASTES, LACUNA } from '../src/content/curso/contrastes';
import { DIALOGOS } from '../src/content/curso/dialogos';
import { ESCUTAS } from '../src/content/curso/escutas';
import { LEITURAS_APLICADAS } from '../src/content/curso/leituras-aplicadas';
import { ESCUTAS_DO_SIMULADO, LEITURAS_DO_SIMULADO } from '../src/content/curso/leituras-simulado';
import { GRAMATICA_EM_KANA, type ExemploLinha } from '../src/content/curso/exemplos';
import { problemasDaLinha } from '../src/curso/exemplos';
import { gramaticaAte } from '../src/curso/exercicios';
import { blocosDa } from '../src/curso/motor';
import { contrasteDa, escutaDa, frasesDasPartesNovas, leituraAplicadaDa, opcoesDoItem, tamanhoDaLeitura } from '../src/curso/partes-novas';

const unidade = (id: string) => UNIDADES.find((u) => u.id === id)!;

/** As linhas (em peças) de cada parte nova, com a unidade em que aparecem. */
function linhas(): { id: string; rotulo: string; l: ExemploLinha }[] {
  const out: { id: string; rotulo: string; l: ExemploLinha }[] = [];
  for (const [id, c] of Object.entries(CONTRASTES))
    for (const it of c.itens) for (const o of opcoesDoItem(it).opcoes) out.push({ id, rotulo: `contraste ${id}`, l: { pecas: it.pecas.map((p) => (p === LACUNA ? o : p)), pt: it.pt } });
  for (const [id, e] of Object.entries(ESCUTAS)) {
    for (const f of e.tarefa?.falas ?? []) out.push({ id, rotulo: `escuta ${id}`, l: f });
    for (const i of e.imediatas) for (const l of [i.fala, ...i.respostas]) out.push({ id, rotulo: `imediata ${id}`, l });
  }
  for (const [id, a] of Object.entries(LEITURAS_APLICADAS)) for (const l of a.frases) out.push({ id, rotulo: `aplicada ${id}`, l });
  for (const [id, ts] of Object.entries(LEITURAS_DO_SIMULADO)) for (const t of ts) for (const l of t.frases) out.push({ id, rotulo: `simulado ${id}`, l });
  for (const [id, ls] of Object.entries(ESCUTAS_DO_SIMULADO)) for (const l of ls) out.push({ id, rotulo: `escuta do simulado ${id}`, l });
  return out;
}

describe('partes novas: contraste, escuta e leitura aplicada', () => {
  it('só usam palavra, kanji e forma já ensinados até a unidade', () => {
    const erros = linhas().flatMap(({ id, rotulo, l }) => problemasDaLinha(rotulo, unidade(id).ordem, l));
    expect(erros).toEqual([]);
  });

  it('só usam peça de gramática que algum exemplo já mostrou até a unidade', () => {
    const erros: string[] = [];
    for (const { id, rotulo, l } of linhas()) {
      const vistas = gramaticaAte(unidade(id).ordem);
      for (const p of l.pecas) {
        const t = p.split('=')[0]!.split('<')[0]!;
        if (GRAMATICA_EM_KANA.has(t) && t !== '、' && t !== 'さん' && !vistas.has(t)) erros.push(`${rotulo}: ${t}`);
      }
    }
    expect(erros).toEqual([]);
  });

  it('o contraste tem uma lacuna, opções diferentes e a certa entre elas', () => {
    for (const [id, c] of Object.entries(CONTRASTES)) {
      expect(c.itens.length, id).toBeGreaterThanOrEqual(5);
      for (const it of c.itens) {
        expect(it.pecas.filter((p) => p === LACUNA).length, it.pt).toBe(1);
        expect(new Set(it.opcoes).size, it.pt).toBe(it.opcoes.length);
        expect(it.opcoes.length, it.pt).toBeGreaterThanOrEqual(2);
        for (const x of it.certas) expect(it.opcoes, it.pt).toContain(x);
        expect(it.certas.length, it.pt).toBeLessThan(it.opcoes.length);
        expect(it.porque.length, it.pt).toBeGreaterThan(10);
      }
    }
  });

  // Auditoria de 03/12/2026 (pilar 4): 14 dos 15 itens tinham 2 opções (50% de chute).
  it('o contraste mostra 4 partículas da mesma família, e へ no destino aceita に', () => {
    for (const id of ['a1-08', 'a1-09'])
      for (const it of contrasteDa(unidade(id))!.itens) {
        expect(it.opcoes, it.pt).toHaveLength(4);
        expect(new Set(it.opcoes).size).toBe(4);
        for (const c of it.certas) expect(it.opcoes).toContain(c);
        expect(it.certas.length).toBeLessThan(4);
      }
    const volta = contrasteDa(unidade('a1-08'))!.itens.find((i) => i.pt.startsWith('Volto para casa'))!;
    expect([...volta.certas].sort()).toEqual(['に', 'へ']);
    const casa = contrasteDa(unidade('a1-08'))!.itens.find((i) => i.pt === 'Estou em casa.')!;
    expect(casa.certas).toEqual(['に']);
  });

  it('contraste de に × で na unidade 8 e de は × が na 9, antes do completar', () => {
    expect(contrasteDa(unidade('a1-08'))?.itens.some((i) => i.certas.includes('で'))).toBe(true);
    expect(contrasteDa(unidade('a1-09'))?.itens.some((i) => i.certas.includes('が'))).toBe(true);
    for (const id of ['a1-08', 'a1-09']) {
      const tipos = blocosDa(unidade(id)).map((b) => b.tipo);
      expect(tipos.indexOf('contraste'), id).toBeGreaterThan(0);
      expect(tipos.indexOf('contraste'), id).toBeLessThan(tipos.indexOf('completar'));
    }
  });

  it('toda unidade do A2 tem leitura aplicada de 150 a 450 caracteres, com 2 ou 3 perguntas', () => {
    for (const u of UNIDADES.filter((x) => x.nivel === 'A2' && !x.revisao)) {
      const l = leituraAplicadaDa(u);
      expect(l, u.id).toBeDefined();
      expect(tamanhoDaLeitura(l!), u.id).toBeGreaterThanOrEqual(150);
      expect(tamanhoDaLeitura(l!), u.id).toBeLessThanOrEqual(450);
      expect(l!.perguntas.length, u.id).toBeGreaterThanOrEqual(2);
      expect(l!.perguntas.length, u.id).toBeLessThanOrEqual(3);
      for (const q of l!.perguntas) expect(new Set([q.certa, ...q.erradas]).size, `${u.id} ${q.pt}`).toBe(3);
      expect(blocosDa(u).some((b) => b.tipo === 'aplicada'), u.id).toBe(true);
    }
  });

  it('toda unidade do A2 tem escuta de tarefa (6 a 10 falas) e resposta imediata', () => {
    for (const u of UNIDADES.filter((x) => x.nivel === 'A2' && !x.revisao)) {
      const e = escutaDa(u);
      expect(e?.tarefa, u.id).toBeDefined();
      expect(e!.tarefa!.falas.length, u.id).toBeGreaterThanOrEqual(6);
      expect(e!.tarefa!.falas.length, u.id).toBeLessThanOrEqual(10);
      expect(e!.tarefa!.pergunta.fala, u.id).toBeLessThan(e!.tarefa!.falas.length);
      expect(e!.imediatas.length, u.id).toBeGreaterThanOrEqual(2);
    }
    // No A1, a partir de onde há material.
    expect(UNIDADES.filter((u) => u.nivel === 'A1' && escutaDa(u)).length).toBeGreaterThanOrEqual(5);
  });

  it('resposta imediata: três respostas diferentes e o porquê', () => {
    for (const [id, e] of Object.entries(ESCUTAS))
      for (const i of e.imediatas) {
        const u = unidade(id);
        const js = escutaDa(u)!.imediatas.find((x) => x.fala.pt === i.fala.pt)!.respostas.map((r) => r.jp);
        expect(new Set(js).size, `${id} ${i.fala.pt}`).toBe(3);
        expect(i.porque.length).toBeGreaterThan(10);
      }
  });

  it('frases das partes novas montadas com leitura em kana', () => {
    for (const u of UNIDADES) for (const e of frasesDasPartesNovas(u)) expect(e.kana, e.jp).toMatch(/^[ぁ-ゖァ-ヺー、。？]+$/u);
  });

  // Auditoria de 03/12/2026 (pilar 4): a certa era a mais longa em 39% a 53% das perguntas (acaso: 33%),
  // e "marcar a mais longa" virava estratégia.
  it('a certa não é a mais longa mais do que o acaso nas perguntas de diálogo, escuta e leitura aplicada', () => {
    const mais = (ps: { certa: string; erradas: readonly string[] }[]) => ps.filter((p) => p.erradas.every((e) => [...p.certa].length > [...e].length)).length / ps.length;
    const dialogo = Object.values(DIALOGOS).map((d) => d.pergunta);
    const tarefa = Object.values(ESCUTAS).flatMap((e) => (e.tarefa ? [e.tarefa.pergunta] : []));
    const aplicada = Object.values(LEITURAS_APLICADAS).flatMap((a) => a.perguntas);
    for (const [nome, ps] of [['diálogo', dialogo], ['escuta de tarefa', tarefa], ['leitura aplicada', aplicada]] as const) {
      expect(ps.length, nome).toBeGreaterThan(15);
      expect(mais(ps), nome).toBeLessThanOrEqual(1 / 3);
    }
  });
});
