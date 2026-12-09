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
import { cartaSabida, newCard, type CardState } from '../src/core/srs';
import { ATRASO_URGENTE, comAtrasados, freio, kanaDaRevisao, FREIO_DIAS, FREIO_TRAVA, PARTE_DOS_ATRASADOS, PAUSA_COM_FILA, PAUSA_DA_REVISAO, proximoPasso, revisaoDeHoje, TRAVA_DIAS } from '../src/curso/hoje';
import { LOTES_DO_MODULO } from '../src/curso/modulo0';
import { blocosDa, cartaDoPonto, ensureCursoSave, itensAte, registrarProva } from '../src/curso/motor';
import { cartasQueApresenta } from '../src/curso/pendentes';
import { atrasoDoDia } from './aluno-simulado';

const DIA = 86_400_000;
const T0 = Date.UTC(2026, 10, 1);

function vistas(chaves: readonly string[], em = T0): Record<string, CardState> {
  const cards: Record<string, CardState> = {};
  apresentar(cards, chaves, em);
  for (const c of chaves) avaliar(cards, c, { correct: true }, em);
  return cards;
}

/**
 * O resto do que as unidades antes de `u` apresentam, firme (vence daqui a um ano): elas foram feitas
 * pelo caminho, então nada fica pendente. Sem isto a parte pendente (que agora obedece ao freio, P5-M5)
 * entrava na frente da parte que o teste olha.
 */
function semPendentes(cards: Record<string, CardState>, u: (typeof UNIDADES)[number]): Record<string, CardState> {
  for (const x of UNIDADES.filter((y) => y.ordem < u.ordem)) for (const b of blocosDa(x)) for (const k of cartasQueApresenta(b)) cards[k] ??= cartaSabida(newCard(T0), T0, 365);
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
  // Auditoria de retenção, quarta rodada (05/12/2026): com a trava, o perfil TDAH ficava de 12 a 53
  // dias de estudo seguidos sem nada novo. Acima dela, uma parte passa a cada `TRAVA_DIAS` dias segurados.
  it('acima da trava, a parte nova de palavras espera, mas uma passa a cada poucos dias de estudo', () => {
    const { u, bloco, save, itens } = cenario();
    const cards = vistas(itens.slice(0, FREIO_TRAVA + 30));
    const dia = (n: number) => T0 + (60 + n) * DIA + 15 * 3600_000;
    for (let n = 1; n <= TRAVA_DIAS; n++) {
      save.revisouEm = dia(n) - 1000;
      expect(freio(save, cards, dia(n), { unidade: u, bloco }), `dia ${n}`).not.toBeNull();
    }
    // No dia seguinte, antes da revisão do dia, ainda espera; depois dela, a parte passa, uma só.
    const m = TRAVA_DIAS + 1;
    save.revisouEm = dia(m - 1);
    expect(freio(save, cards, dia(m), { unidade: u, bloco })).not.toBeNull();
    save.revisouEm = dia(m) - 1000;
    expect(freio(save, cards, dia(m), { unidade: u, bloco })).toBeNull();
    // A seguinte espera de novo os dias da trava.
    const proxima = blocosDa(u).findIndex((b, i) => i > bloco && (b.tipo === 'palavras' || b.tipo === 'kanji'));
    expect(proxima).toBeGreaterThan(bloco);
    const seguinte = { unidade: u, bloco: proxima };
    save.feitos[u.id] = proxima;
    for (let n = m + 1; n <= m + TRAVA_DIAS; n++) {
      save.revisouEm = dia(n) - 1000;
      expect(freio(save, cards, dia(n), seguinte), `dia ${n}`).not.toBeNull();
    }
    save.feitos[u.id] = bloco;
    // A fila baixou para perto da trava: a regra de uma parte por dia volta a valer.
    for (const c of itens.slice(0, 40)) cards[c]!.due = dia(30);
    const n = FREIO_DIAS + 6;
    save.revisouEm = dia(n) - 1000;
    expect(freio(save, cards, dia(n), { unidade: u, bloco })).toBeNull();
  });

  it('acima da trava, a revisão volta depois de uma parte, não depois de 3 horas', () => {
    const { u, save, itens } = cenario();
    // Parado antes de uma parte que o freio não segura (gramática): só a pausa decide. A fila venceu há
    // 5 dias, sem nada urgente (com algo urgente, a gramática nova também espera).
    const gram = blocosDa(u).findIndex((b, i) => i > 0 && b.tipo === 'gramatica');
    expect(gram).toBeGreaterThan(0);
    save.feitos[u.id] = gram;
    const agora = T0 + 60 * DIA;
    save.revisouEm = agora - PAUSA_COM_FILA - 1000;
    expect(proximoPasso(save, semPendentes(vistas(itens.slice(0, FREIO_TRAVA + 30), agora - 5 * DIA), u), agora)?.tipo).toBe('revisao');
    // Dentro da pausa curta, a parte segue.
    save.revisouEm = agora - PAUSA_COM_FILA + 60_000;
    expect(proximoPasso(save, semPendentes(vistas(itens.slice(0, FREIO_TRAVA + 30), agora - 5 * DIA), u), agora)?.tipo).toBe('unidade');
    // Abaixo da trava, a pausa é a de sempre.
    save.revisouEm = agora - PAUSA_COM_FILA - 1000;
    expect(proximoPasso(save, semPendentes(vistas(itens.slice(0, 40), agora - 5 * DIA), u), agora)?.tipo).toBe('unidade');
    expect(PAUSA_COM_FILA).toBeLessThan(PAUSA_DA_REVISAO);
    // A pausa conta do fim da rodada e cabe numa parte (uns 5 minutos): com 10, passavam duas partes
    // entre as rodadas, e no perfil TDAH de memória 0,88 uma palavra ficava 31 dias sem voltar
    // (avaliação cega de 08/12/2026).
    expect(PAUSA_COM_FILA).toBeLessThanOrEqual(5 * 60_000);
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

  // Auditoria de retenção, quarta rodada (05/12/2026): a parte dos 20% não bastava com a fila grande,
  // e a gramática nem tinha essa parte (teto fixo de 3, こそあど 62 dias sem voltar).
  it('o que venceu há mais de 10 dias passa na frente de tudo, até a rodada inteira', () => {
    const xs = Array.from({ length: 100 }, (_, i) => i);
    // Os 50 de número alto venceram há mais de 10 dias (venceuEm negativo, antes de -50).
    const out = comAtrasados(xs, 30, (x) => -x, -50);
    expect(out.slice(0, 30)).toEqual(Array.from({ length: 30 }, (_, i) => 99 - i));
    expect(new Set(out).size).toBe(100);
  });

  it('o ponto de gramática firme, vencido há semanas, entra na rodada mesmo com muitos pontos mais esquecidos', () => {
    const { u, save } = cenario();
    const agora = T0 + 400 * DIA;
    const pontos = UNIDADES.filter((x) => x.ordem < u.ordem).flatMap((x) => x.gramatica);
    // O cenário começa onde a fila passa de 2 vezes a trava; com palavras em kana antes do kanji
    // (P1-M4), isso chega uma unidade antes, com 27 pontos.
    expect(pontos.length).toBeGreaterThan(25);
    const firme = cartaDoPonto(pontos[0]!);
    const fracos = vistas(pontos.slice(1).map(cartaDoPonto), agora - 3 * DIA);
    const cards: Record<string, CardState> = { ...fracos, ...vistas([firme], T0) };
    cards[firme] = { ...cards[firme]!, stability: 2000, due: agora - 20 * DIA, last_review: agora - 300 * DIA };
    const r = revisaoDeHoje(save, cards, agora);
    expect(r.pontos).toContain(pontos[0]);
    expect(r.urgentes).toBe(1);
  });

  it('com algo vencido há mais de 10 dias, a revisão volta depois de uma parte, mesmo com a fila pequena', () => {
    const { u, save, itens } = cenario();
    const gram = blocosDa(u).findIndex((b, i) => i > 0 && b.tipo === 'gramatica');
    save.feitos[u.id] = gram;
    const agora = T0 + 60 * DIA;
    const cards = vistas(itens.slice(0, 20), agora - 5 * DIA);
    save.revisouEm = agora - PAUSA_COM_FILA - 1000;
    expect(proximoPasso(save, cards, agora)?.tipo).toBe('unidade');
    for (const c of itens.slice(0, 5)) cards[c] = { ...cards[c]!, due: agora - ATRASO_URGENTE - DIA };
    expect(proximoPasso(save, cards, agora)?.tipo).toBe('revisao');
  });
});

describe('a medida de atraso da simulação vê todo tipo de carta', () => {
  it('kana, palavra, kanji, leitura e ponto de gramática vencidos há 40 dias aparecem', () => {
    const { u, save, itens } = cenario();
    const agora = T0 + 400 * DIA;
    const ponto = cartaDoPonto(UNIDADES.find((x) => x.ordem < u.ordem && x.gramatica.length)!.gramatica[0]!);
    const leitura = itens.find((k) => /^k:.+:.+#reading$/.test(k))!;
    const palavra = itens.find((k) => k.startsWith('w:'))!;
    const kana = kanaDaRevisao(save, {})[0]!.carta;
    const cards = vistas([kana, palavra, leitura, ponto], T0);
    for (const k of [kana, palavra, leitura, ponto]) {
      cards[k] = { ...cards[k]!, due: agora - 40 * DIA };
      const a = atrasoDoDia(save, { [k]: cards[k]! }, agora);
      expect(a.cartaMaisAtrasada, k).toBe(k);
      expect(a.maisDe30).toBe(1);
    }
  });
});
