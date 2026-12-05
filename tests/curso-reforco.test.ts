// @vitest-environment node
/**
 * A carta que o aluno erra sempre ganha reforço (P5-M6; auditoria de retenção, B9): na revisão de
 * hoje, a palavra ou o kanji com `LAPSOS_DE_REFORCO` lapsos ou mais volta primeiro com o cartão de
 * ensino e um aviso, antes das perguntas. Antes, 前 chegava a 24 lapsos e voltava sempre igual.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { apresentar, avaliar } from '../src/core/ensino';
import type { CardState } from '../src/core/srs';
import { avisoDoReforco } from '../src/curso/avisos';
import { LAPSOS_DE_REFORCO, revisaoDeHoje } from '../src/curso/hoje';
import { LOTES_DO_MODULO } from '../src/curso/modulo0';
import { blocosDa, ensureCursoSave, itensAte, registrarProva } from '../src/curso/motor';

const DIA = 86_400_000;
const T0 = Date.UTC(2026, 10, 1, 12);

function cenario(ate: number) {
  const save = ensureCursoSave({});
  save.modulo0 = LOTES_DO_MODULO.length;
  save.viuTeste = true;
  for (const u of UNIDADES.filter((x) => x.ordem <= ate)) {
    save.feitos[u.id] = blocosDa(u).length;
    registrarProva(save, u.id, 1, true, T0);
  }
  const itens = itensAte(ate);
  const cards: Record<string, CardState> = {};
  apresentar(cards, itens.map((i) => i.carta), T0);
  for (const i of itens) avaliar(cards, i.carta, { correct: true }, T0);
  return { save, cards, itens };
}

describe('reforço da carta que escapa sempre', () => {
  it('toda carta da rodada com lapsos demais, e só ela, ganha o cartão de reforço, em várias filas', () => {
    for (const ate of [3, 8, 15]) {
      const { save, cards, itens } = cenario(ate);
      const agora = T0 + 5 * DIA;
      // Uma em cada três venceu; dessas, uma em cada duas escapou muitas vezes; outras ficam logo abaixo.
      itens.forEach((it, n) => {
        if (n % 3) return;
        cards[it.carta] = { ...cards[it.carta]!, due: agora - DIA, lapses: n % 2 ? LAPSOS_DE_REFORCO + (n % 5) : LAPSOS_DE_REFORCO - 1 };
      });
      const rev = revisaoDeHoje(save, cards, agora);
      const naRodada = [...rev.itens, ...rev.escrever.map((e) => e.item)];
      const esperado = naRodada.filter((i) => cards[i.carta]!.lapses >= LAPSOS_DE_REFORCO).map((i) => i.carta);
      expect(esperado.length, `até ${ate}`).toBeGreaterThan(0);
      expect(rev.reforco.map((i) => i.carta).sort()).toEqual(esperado.sort());
      for (const i of rev.reforco) expect(naRodada).toContain(i);
    }
  });

  it('sem carta que escapa, nada de reforço', () => {
    const { save, cards, itens } = cenario(5);
    for (const it of itens) cards[it.carta] = { ...cards[it.carta]!, due: T0 + DIA, lapses: LAPSOS_DE_REFORCO - 1 };
    expect(revisaoDeHoje(save, cards, T0 + 3 * DIA).reforco).toEqual([]);
  });

  it('o aviso conta os lapsos pela constante', () => {
    expect(avisoDoReforco(1, 4)).toMatch(/^Esta escapou da memória quatro vezes ou mais\./);
    expect(avisoDoReforco(3, 6)).toMatch(/^Estas escaparam da memória seis vezes ou mais\./);
    expect(avisoDoReforco(2)).toContain(`escaparam da memória ${['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis'][LAPSOS_DE_REFORCO] ?? LAPSOS_DE_REFORCO} vezes`);
  });

  it('a tela da revisão mostra o cartão de reforço antes das perguntas, com o aviso', () => {
    const tela = readFileSync('src/curso/CursoTela.tsx', 'utf8');
    const rev = tela.slice(tela.indexOf('function RevisaoDeHojeTela'), tela.indexOf('function EscreverDaRevisao'));
    expect(rev).toMatch(/\['kana', 'reforco', 'itens'/);
    expect(rev).toMatch(/fase === 'reforco'[\s\S]*<Apresentacao[\s\S]*avisoDoReforco\(/);
  });
});
