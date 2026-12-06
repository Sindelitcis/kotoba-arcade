/**
 * Sétima rodada da auditoria dos 5 pilares (05/12/2026), pilar 4, M9: em Palavras em uso, uma pergunta
 * de cada 3 vem do português para o japonês, digitada (`usoDigitado`), com a correção do Escrever.
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { kanaToRomaji } from '../src/core/kana';
import { seededRng } from '../src/core/rng';
import { blocosDa, perguntasDeUso, usoDigitado } from '../src/curso/motor';
import { FraseDigitada } from '../src/curso/PartesNovas';

const partes = UNIDADES.flatMap((u) => blocosDa(u).flatMap((b) => (b.tipo === 'uso' ? [{ u, exemplos: b.exemplos }] : [])));

describe('Palavras em uso com frase digitada', () => {
  it('uma de cada 3 perguntas (arredondado para cima) vem digitada, sem mudar o tamanho da parte', () => {
    const erros: string[] = [];
    for (const { u, exemplos } of partes) {
      const qs = perguntasDeUso(u, exemplos, seededRng(2));
      if (qs.length !== exemplos.length) erros.push(`${u.id}: ${qs.length} de ${exemplos.length}`);
      const d = qs.filter((q) => q.digitar).length;
      if (d !== usoDigitado(exemplos).size) erros.push(`${u.id}: ${d} digitadas`);
    }
    expect(erros).toEqual([]);
    const total = partes.reduce((n, p) => n + p.exemplos.length, 0);
    const digitadas = partes.reduce((n, p) => n + usoDigitado(p.exemplos).size, 0);
    expect(digitadas / total).toBeGreaterThan(0.3);
  });

  it('a tela aceita a frase em romaji e recusa a errada', async () => {
    const e = [...usoDigitado(partes.find((p) => p.u.id === 'a1-03')!.exemplos)][0]!;
    for (const [texto, certo] of [[kanaToRomaji(e.kana.replace(/[。？！、]/gu, '')).replace(/'/g, ''), true], ['zzz', false]] as const) {
      const onResposta = vi.fn();
      const el = document.createElement('div');
      document.body.appendChild(el);
      await act(async () => render(<FraseDigitada e={e} respondida={false} onResposta={onResposta} />, el));
      expect(el.textContent).toContain(e.pt);
      expect(el.textContent).not.toContain(e.jp);
      const campo = el.querySelector('[data-testid="cs-uso-texto"]') as HTMLInputElement;
      campo.value = texto;
      await act(async () => void campo.dispatchEvent(new Event('input')));
      await act(async () => (el.querySelector('[data-testid="cs-conferir"]') as HTMLButtonElement).click());
      expect(onResposta, texto).toHaveBeenCalledWith(certo, expect.any(String));
      render(null, el);
      el.remove();
    }
  });
});
