// @vitest-environment node
/**
 * As frases de escuta (resposta imediata), os contrastes e as notas na repetição espaçada (P5-M8).
 * Antes elas apareciam uma vez, na parte, e nunca mais (auditoria de retenção, quinta rodada).
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { State, type CardState } from '../src/core/srs';
import { ATRASO_URGENTE, FRASES_URGENTES, revisaoDeHoje, tamanhoDaRodada } from '../src/curso/hoje';
import { FRASES_DE_HOJE, fraseDaCarta, frasesDaUnidade, frasesFeitas, semearFrases } from '../src/curso/frases-da-revisao';
import { blocosDa, ensureCursoSave, type CursoSave } from '../src/curso/motor';

const DIA = 24 * 3600 * 1000;
const T0 = Date.UTC(2026, 10, 1, 20);

/** O save com todas as partes de todas as unidades até `ordem` feitas. */
function feitoAte(ordem: number): CursoSave {
  const save = ensureCursoSave({});
  for (const u of UNIDADES) if (u.ordem <= ordem) save.feitos[u.id] = blocosDa(u).length;
  return save;
}

describe('as frases das partes viram cartas', () => {
  it('toda resposta imediata, todo item de contraste e toda nota das partes tem carta, em todas as unidades', () => {
    for (const u of UNIDADES) {
      const esperado = blocosDa(u).reduce((n, b) => n + (b.tipo === 'escuta' ? b.escuta.imediatas.length : b.tipo === 'contraste' ? b.contraste.itens.length : b.tipo === 'notas' ? b.notas.length : 0), 0);
      const fs = frasesDaUnidade(u);
      expect(fs.length, u.id).toBe(esperado);
      expect(new Set(fs.map((f) => f.carta)).size, u.id).toBe(fs.length);
      for (const f of fs) expect(fraseDaCarta(f.carta), f.carta).toBe(f);
    }
    const todas = UNIDADES.flatMap(frasesDaUnidade);
    expect(todas.filter((f) => f.tipo === 'imediata').length).toBeGreaterThan(50);
    expect(todas.filter((f) => f.tipo === 'contraste').length).toBeGreaterThan(10);
    expect(todas.filter((f) => f.tipo === 'nota').length).toBeGreaterThan(20);
  });

  it('só entram as frases das partes já feitas: a parte que falta e a unidade pulada não trazem as delas', () => {
    for (const u of UNIDADES) {
      const blocos = blocosDa(u);
      blocos.forEach((b, i) => {
        // A resposta imediata da escuta não volta na revisão (P5-M8, medido): só contraste e nota.
        if (b.tipo !== 'contraste' && b.tipo !== 'notas') return;
        const save = ensureCursoSave({});
        save.feitos[u.id] = i;
        expect(frasesFeitas(save).length, `${u.id} antes da parte ${i}`).toBe(frasesDaUnidade(u).filter((f) => f.tipo !== 'imediata' && blocos.findIndex((x) => x.tipo === tipoDoBloco(f.tipo)) < i).length);
        save.feitos[u.id] = i + 1;
        expect(frasesFeitas(save).some((f) => tipoDoBloco(f.tipo) === b.tipo), `${u.id} depois da parte ${i}`).toBe(true);
      });
    }
    const pulada = ensureCursoSave({});
    pulada.concluidas[UNIDADES[0]!.id] = 1;
    expect(frasesFeitas(pulada)).toEqual([]);
  });

  it('a carta nasce vencendo do dia seguinte em diante, espalhada, e semear de novo não muda nada', () => {
    const save = feitoAte(Math.max(...UNIDADES.map((u) => u.ordem)));
    const cards: Record<string, CardState> = {};
    const n = semearFrases(save, cards, T0);
    expect(n).toBe(frasesFeitas(save).length);
    for (const f of frasesFeitas(save)) {
      const c = cards[f.carta]!;
      expect(c.state, f.carta).toBe(State.Review);
      expect(c.due, f.carta).toBeGreaterThanOrEqual(T0 + DIA / 2);
    }
    const porDia = new Map<number, number>();
    for (const f of frasesFeitas(save)) {
      const d = Math.floor((cards[f.carta]!.due - T0) / DIA);
      porDia.set(d, (porDia.get(d) ?? 0) + 1);
    }
    // No máximo `CARTAS_POR_DIA` por dia (sabida.ts): umas 50 cartas ocupam pelo menos 3 dias.
    expect(porDia.size).toBeGreaterThanOrEqual(3);
    const antes = JSON.stringify(cards);
    expect(semearFrases(save, cards, T0 + DIA)).toBe(0);
    expect(JSON.stringify(cards)).toBe(antes);
  });
});

describe('a revisão de hoje leva as frases vencidas', () => {
  const save = feitoAte(20);
  const semeadas = (): Record<string, CardState> => {
    const cards: Record<string, CardState> = {};
    semearFrases(save, cards, T0);
    return cards;
  };

  it(`leva até ${FRASES_DE_HOJE} por rodada, sem contar no tamanho nem na fila`, () => {
    const cards = semeadas();
    const agora = T0 + 3 * DIA;
    for (const f of frasesFeitas(save)) cards[f.carta]!.due = agora - 2 * DIA;
    const rev = revisaoDeHoje(save, cards, agora);
    expect(rev.frases.length).toBe(FRASES_DE_HOJE);
    expect(tamanhoDaRodada(rev)).toBe(rev.kana.length + rev.itens.length + rev.escrever.length + rev.pontos.length);
    expect(rev.vencidos).toBe(0);
  });

  it(`as atrasadas há mais de ${ATRASO_URGENTE / DIA} dias vêm primeiro, até ${FRASES_URGENTES}`, () => {
    const cards = semeadas();
    const agora = T0 + 40 * DIA;
    const fs = frasesFeitas(save);
    expect(fs.length).toBeGreaterThan(FRASES_URGENTES + 2);
    fs.forEach((f, i) => (cards[f.carta]!.due = agora - (i < FRASES_URGENTES + 2 ? 20 : 1) * DIA - i));
    const rev = revisaoDeHoje(save, cards, agora);
    expect(rev.frases.length).toBe(FRASES_URGENTES);
    for (const f of rev.frases) expect(cards[f.carta]!.due).toBeLessThan(agora - ATRASO_URGENTE);
  });

  it('a frase que não venceu fica de fora', () => {
    const cards = semeadas();
    for (const f of frasesFeitas(save)) cards[f.carta]!.due = T0 + 10 * DIA;
    expect(revisaoDeHoje(save, cards, T0 + 2 * DIA).frases).toEqual([]);
  });
});

function tipoDoBloco(t: 'imediata' | 'contraste' | 'nota'): string {
  return t === 'imediata' ? 'escuta' : t === 'contraste' ? 'contraste' : 'notas';
}
