// @vitest-environment node
/**
 * Auditoria de retenção, segunda rodada (03/12/2026): no fim do A2, depois dos 2 dias de freio, uma
 * parte nova de palavras por dia passava seja qual fosse a fila. Ela crescia sem limite (541 vencidos
 * com 15 min por dia, 1236 no perfil TDAH), e a rodada, sempre pelo mais esquecido, deixava a palavra
 * firme meses sem voltar (かた, 450 dias).
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { apresentar, avaliar } from '../src/core/ensino';
import type { CardState } from '../src/core/srs';
import { comAtrasados, freio, FREIO_DIAS, FREIO_TRAVA, PARTE_DOS_ATRASADOS, PAUSA_COM_FILA, PAUSA_DA_REVISAO, proximoPasso, revisaoDeHoje } from '../src/curso/hoje';
import { LOTES_DO_MODULO } from '../src/curso/modulo0';
import { blocosDa, ensureCursoSave, itensAte, registrarProva } from '../src/curso/motor';

const DIA = 86_400_000;
const T0 = Date.UTC(2026, 10, 1);

function vistas(chaves: readonly string[], em = T0): Record<string, CardState> {
  const cards: Record<string, CardState> = {};
  apresentar(cards, chaves, em);
  for (const c of chaves) avaliar(cards, c, { correct: true }, em);
  return cards;
}

/** Uma unidade adiantada, parada antes de uma parte de palavras, com tudo de antes aprovado. */
function cenario() {
  const u = UNIDADES.find((x) => !x.revisao && itensAte(x.ordem - 1).length > FREIO_TRAVA * 2 && blocosDa(x).some((b, i) => i > 0 && b.tipo === 'palavras'))!;
  const bloco = blocosDa(u).findIndex((b, i) => i > 0 && b.tipo === 'palavras');
  const save = ensureCursoSave({});
  save.modulo0 = LOTES_DO_MODULO.length;
  save.viuTeste = true;
  for (const x of UNIDADES.filter((y) => y.ordem < u.ordem)) {
    save.feitos[x.id] = blocosDa(x).length;
    registrarProva(save, x.id, 1, true, T0);
  }
  save.feitos[u.id] = bloco;
  return { u, bloco, save, itens: itensAte(u.ordem - 1).map((i) => i.carta) };
}

describe('a trava da fila', () => {
  it('acima da trava, a parte nova de palavras não passa nem depois dos dias de freio', () => {
    const { u, bloco, save, itens } = cenario();
    const cards = vistas(itens.slice(0, FREIO_TRAVA + 30));
    const dia = (n: number) => T0 + (60 + n) * DIA + 15 * 3600_000;
    for (let n = 1; n <= FREIO_DIAS + 5; n++) {
      save.revisouEm = dia(n) - 1000;
      expect(freio(save, cards, dia(n), { unidade: u, bloco }), `dia ${n}`).not.toBeNull();
    }
    // A fila baixou para perto da trava: a regra de uma parte por dia volta a valer.
    for (const c of itens.slice(0, 40)) cards[c]!.due = dia(30);
    const n = FREIO_DIAS + 6;
    save.revisouEm = dia(n) - 1000;
    expect(freio(save, cards, dia(n), { unidade: u, bloco })).toBeNull();
  });

  it('acima da trava, a revisão volta depois de uma parte, não depois de 3 horas', () => {
    const { u, save, itens } = cenario();
    // Parado antes de uma parte que o freio não segura (gramática): só a pausa decide.
    const gram = blocosDa(u).findIndex((b, i) => i > 0 && b.tipo === 'gramatica');
    expect(gram).toBeGreaterThan(0);
    save.feitos[u.id] = gram;
    const agora = T0 + 60 * DIA;
    save.revisouEm = agora - PAUSA_COM_FILA - 1000;
    expect(proximoPasso(save, vistas(itens.slice(0, FREIO_TRAVA + 30)), agora)?.tipo).toBe('revisao');
    // Dentro da pausa curta, a parte segue.
    save.revisouEm = agora - PAUSA_COM_FILA + 60_000;
    expect(proximoPasso(save, vistas(itens.slice(0, FREIO_TRAVA + 30)), agora)?.tipo).toBe('unidade');
    // Abaixo da trava, a pausa é a de sempre.
    save.revisouEm = agora - PAUSA_COM_FILA - 1000;
    expect(proximoPasso(save, vistas(itens.slice(0, 40)), agora)?.tipo).toBe('unidade');
    expect(PAUSA_COM_FILA).toBeLessThan(PAUSA_DA_REVISAO);
  });
});

describe('a rodada leva os que venceram há mais tempo', () => {
  it('comAtrasados põe na frente a parte garantida dos mais antigos e não perde ninguém', () => {
    const xs = Array.from({ length: 100 }, (_, i) => i);
    // Do mais esquecido (0) ao menos; os de número alto venceram há mais tempo.
    const out = comAtrasados(xs, 30, (x) => -x);
    expect(out).toHaveLength(100);
    expect(new Set(out).size).toBe(100);
    const garantidos = Math.floor(30 * PARTE_DOS_ATRASADOS);
    expect(out.slice(0, garantidos)).toEqual([99, 98, 97, 96, 95, 94].slice(0, garantidos));
    expect(out.slice(0, 30)).toEqual(expect.arrayContaining([0, 1, 2]));
    // Fila que cabe na rodada: nada muda.
    expect(comAtrasados(xs.slice(0, 20), 30, (x) => -x)).toEqual(xs.slice(0, 20));
  });

  it('a palavra firme vencida há meses entra na rodada mesmo com a fila cheia de esquecidas', () => {
    const { save, itens } = cenario();
    const agora = T0 + 400 * DIA;
    // Muitas cartas fracas, vencidas há pouco; uma firme, vencida há 200 dias.
    const fracas = vistas(itens.slice(1, 200), agora - 3 * DIA);
    const firme = itens[0]!;
    const cards: Record<string, CardState> = { ...fracas, ...vistas([firme], T0) };
    cards[firme] = { ...cards[firme]!, stability: 2000, due: agora - 200 * DIA, last_review: agora - 250 * DIA };
    const r = revisaoDeHoje(save, cards, agora);
    expect([...r.itens, ...r.escrever.map((e) => e.item)].some((i) => i.carta === firme)).toBe(true);
  });
});
