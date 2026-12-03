/**
 * A consulta de gramática sem a professora (auditoria de 03/12/2026, pilar 3, L18): antes, sem ela,
 * só havia o Aprofundar, com ficha para 19 dos 149 pontos.
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { REGRAS } from '../src/content/curso/regras';
import { emptySave } from '../src/core/save';
import { blocosDa, ensureCursoSave, registrarProva } from '../src/curso/motor';
import { buscarNaConsulta, consultaAberta, itensDaConsulta } from '../src/professor/consulta';
import { ConsultaTela } from '../src/professor/ConsultaTela';
import { escrevendoNaProfessora } from '../src/core/help/ajuda';

function cursoAte(n: number) {
  const save = emptySave(0);
  const curso = ensureCursoSave(save.games);
  curso.pulouKana = true;
  for (const u of UNIDADES.slice(0, n)) {
    curso.feitos[u.id] = blocosDa(u).length;
    registrarProva(curso, u.id, 0.9, true, 1);
  }
  return curso;
}

const TODOS = UNIDADES.flatMap((u) => u.gramatica);

describe('consulta de gramática', () => {
  it('tem todos os pontos do curso; com o curso feito, todos com a regra do cartão', () => {
    const itens = itensDaConsulta(cursoAte(UNIDADES.length));
    expect(itens.map((i) => i.ponto)).toEqual(TODOS);
    expect(itens.length).toBeGreaterThan(140);
    for (const i of itens) {
      expect(i.ensinado, i.ponto).toBe(true);
      expect(i.regra, i.ponto).toBe(REGRAS[i.ponto]!.regra);
    }
  });

  it('o ponto ainda não ensinado mostra só o nome e a unidade, sem a regra', () => {
    const itens = itensDaConsulta(cursoAte(1));
    const wa = itens.find((i) => i.ponto === 'wa')!;
    expect(wa.ensinado).toBe(true);
    expect(wa.exemplo?.jp).toBeTruthy();
    const tara = itens.find((i) => i.ponto === 'tara')!;
    expect(tara.ensinado).toBe(false);
    expect(tara.regra).toBeUndefined();
    expect(tara.exemplo).toBeUndefined();
  });

  it('a busca acha por japonês, por português sem acento e pelo id', () => {
    const itens = itensDaConsulta(cursoAte(UNIDADES.length));
    expect(buscarNaConsulta(itens, 'は e が')[0]!.ponto).toBe('wa-ga');
    expect(buscarNaConsulta(itens, 'condicional').map((i) => i.ponto)).toEqual(expect.arrayContaining(['tara', 'ba', 'to-condicao', 'nara']));
    expect(buscarNaConsulta(itens, 'condicao').map((i) => i.ponto)).toContain('ba');
    expect(buscarNaConsulta(itens, 'ている').map((i) => i.ponto)).toContain('te-imasu');
    expect(buscarNaConsulta(itens, 'te-kudasai').map((i) => i.ponto)).toContain('te-kudasai');
    expect(buscarNaConsulta(itens, '')).toHaveLength(itens.length);
  });

  it('a regra de um ponto que ainda vem não é achada pela busca', () => {
    // Um trecho só da regra de たら (A2): quem está na a1-02 não acha; quem fez o curso acha.
    const trecho = REGRAS['tara']!.regra.replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter((p) => p.length >= 5).slice(0, 4).join(' ');
    expect(buscarNaConsulta(itensDaConsulta(cursoAte(1)), trecho).map((i) => i.ponto)).not.toContain('tara');
    expect(buscarNaConsulta(itensDaConsulta(cursoAte(UNIDADES.length)), trecho).map((i) => i.ponto)).toContain('tara');
  });

  it('a tela lista os ensinados, segura as teclas do curso no campo e fecha com Esc', async () => {
    consultaAberta.value = true;
    const el = document.createElement('div');
    document.body.appendChild(el);
    await act(async () => render(<ConsultaTela />, el));
    expect(el.querySelector('[data-testid="cs-consulta-total"]')!.textContent).toMatch(/pontos? ensinados?/);
    const campo = el.querySelector('[data-testid="cs-consulta-campo"]') as HTMLInputElement;
    await act(async () => void campo.dispatchEvent(new FocusEvent('focus')));
    expect(escrevendoNaProfessora.value).toBe(true);
    await act(async () => void dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
    expect(consultaAberta.value).toBe(false);
    expect(escrevendoNaProfessora.value).toBe(false);
    render(null, el);
  });
});
