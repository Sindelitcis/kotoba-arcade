// @vitest-environment node
/**
 * Auditoria de retenção, terceira rodada (04/12/2026): a migração das cartas por par dava como firme
 * a leitura que entrou no curso depois (話 = はなし com 30 dias, 先 = さき com 59), copiando a carta do
 * kanji, e com a carta criada a parte pendente que ensinaria a leitura nunca vinha.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { apresentar } from '../src/core/ensino';
import type { CardState } from '../src/core/srs';
import { LOTES_DO_MODULO } from '../src/curso/modulo0';
import { blocosDa, cartaDaLeitura, ensureCursoSave, registrarBloco, registrarProva, type CursoSave } from '../src/curso/motor';
import { desfazerLeiturasCopiadas, LEITURAS_DEPOIS_DO_PAR, migrarLeiturasPorPar } from '../src/curso/leituras-por-par';
import { cartasQueApresenta, partePendente } from '../src/curso/pendentes';
import { marcarComoSabida } from '../src/curso/sabida';
import RETRATO from '../src/curso/retratos/leituras-antes-da-v13.json';

const ANTES = Date.parse('2026-11-30T12:00:00-03:00');
const AGORA = Date.parse('2026-12-08T12:00:00-03:00');
const PARES = new Set(UNIDADES.flatMap((u) => u.kanji.map(cartaDaLeitura)));

/** Quem pulou o curso todo com os kanji em `quando`: toda leitura de hoje ganha carta. */
function tudoSabido(quando: number): { save: CursoSave; cards: Record<string, CardState> } {
  const save = ensureCursoSave({});
  save.pulouKana = true;
  const cards: Record<string, CardState> = {};
  for (const u of UNIDADES) {
    marcarComoSabida(save, cards, u, true, quando);
    registrarProva(save, u.id, 1, true, quando);
  }
  return { save, cards };
}

describe('leituras que entraram depois das cartas por par', () => {
  it('a lista só tem pares que existem no curso', () => {
    for (const par of Object.keys(LEITURAS_DEPOIS_DO_PAR)) expect(PARES.has(par), par).toBe(true);
  });

  // Auditoria de retenção, quarta rodada (05/12/2026): a lista fixava 36 pares e deixou de fora
  // 運 = うん, que passou da unidade de 運転 (a2-16) para a de 運動 (a2-13), mais cedo. Agora ela é
  // conferida contra o retrato das leituras que existiam antes da versão 13, com a unidade de cada
  // uma (`retratos/leituras-antes-da-v13.json`): todo par de hoje que não estava lá, ou que agora
  // entra numa unidade anterior, é leitura nova para quem já tinha passado dela e tem de estar na lista.
  it('todo par que não existia antes da versão 13, ou que veio para mais cedo, está na lista das leituras novas', () => {
    const ordem = (id: string) => UNIDADES.find((u) => u.id === id)!.ordem;
    const agora = new Map<string, number>();
    for (const u of [...UNIDADES].sort((a, b) => b.ordem - a.ordem)) for (const k of u.kanji) agora.set(cartaDaLeitura(k), u.ordem);
    const antes = new Map(Object.entries(RETRATO as Record<string, string>).map(([p, u]) => [`k:${p}#reading`, ordem(u)]));
    expect(antes.size).toBeGreaterThan(300);
    const novas = [...agora].filter(([p, o]) => !antes.has(p) || o < antes.get(p)!).map(([p]) => p);
    expect(novas.filter((p) => !(p in LEITURAS_DEPOIS_DO_PAR))).toEqual([]);
    expect(Object.keys(LEITURAS_DEPOIS_DO_PAR).sort()).toEqual(novas.sort());
  });

  it('carta de leitura nova com notícia de antes de ela existir sai, e a parte pendente ensina a leitura', () => {
    const { save, cards } = tudoSabido(ANTES);
    const firmes = Object.keys(cards).filter((k) => PARES.has(k) && !(k in LEITURAS_DEPOIS_DO_PAR));
    migrarLeiturasPorPar(cards, save, AGORA);
    for (const par of Object.keys(LEITURAS_DEPOIS_DO_PAR)) expect(cards[par], par).toBeUndefined();
    for (const k of firmes) expect(cards[k], k).toBeDefined();
    // O Continuar traz, uma por uma, as partes com as leituras novas; feitas, nada mais fica pendente.
    let voltas = 0;
    for (let l = partePendente(save, cards); l; l = partePendente(save, cards)) {
      apresentar(cards, cartasQueApresenta(blocosDa(l.unidade)[l.bloco]!), AGORA);
      expect(++voltas).toBeLessThan(80);
    }
    expect(voltas).toBeGreaterThan(0);
    for (const par of Object.keys(LEITURAS_DEPOIS_DO_PAR)) expect(cards[par], par).toBeDefined();
    // E a carta que nasceu do ensino não é desfeita de novo ao abrir o site.
    expect(desfazerLeiturasCopiadas(cards)).toBe(0);
    migrarLeiturasPorPar(cards, save, AGORA + 1000);
    expect(partePendente(save, cards)).toBeNull();
  });

  it('quem pulou depois de a leitura existir não perde nada', () => {
    const { save, cards } = tudoSabido(AGORA);
    const antes = Object.keys(cards).length;
    migrarLeiturasPorPar(cards, save, AGORA + 1000);
    expect(Object.keys(cards)).toHaveLength(antes);
    expect(partePendente(save, cards)).toBeNull();
  });

  it('leitura futura de kanji já migrado não é copiada: vem como parte pendente', () => {
    const { save, cards } = tudoSabido(AGORA);
    // 人 = ひと faz o papel de uma leitura que ainda vai entrar: 人 já tem a carta de じん.
    const par = 'k:人:ひと#reading';
    delete cards[par];
    migrarLeiturasPorPar(cards, save, AGORA + 1000);
    expect(cards[par]).toBeUndefined();
    const l = partePendente(save, cards)!;
    expect(cartasQueApresenta(blocosDa(l.unidade)[l.bloco]!)).toContain(par);
  });

  it('save antigo, só com a carta do kanji: a migração ainda cria os pares de antes, mas não os novos', () => {
    const { save, cards } = tudoSabido(ANTES);
    for (const k of Object.keys(cards)) if (PARES.has(k)) delete cards[k];
    migrarLeiturasPorPar(cards, save, AGORA);
    expect(cards['k:人:ひと#reading']).toBeDefined();
    expect(cards['k:月:つき#reading']).toBeUndefined();
  });

  it('leitura nova numa parte já feita da unidade em andamento também volta pelo Continuar', () => {
    const save = ensureCursoSave({});
    save.modulo0 = LOTES_DO_MODULO.length;
    save.viuTeste = true;
    const cards: Record<string, CardState> = {};
    const u = UNIDADES.find((x) => x.kanji.some((k) => cartaDaLeitura(k) in LEITURAS_DEPOIS_DO_PAR))!;
    for (const v of UNIDADES.filter((x) => x.ordem < u.ordem)) {
      blocosDa(v).forEach((b, i) => {
        apresentar(cards, cartasQueApresenta(b), AGORA);
        registrarBloco(save, v, i);
      });
      registrarProva(save, v.id, 1, true, AGORA);
    }
    const blocos = blocosDa(u);
    blocos.forEach((b, i) => {
      apresentar(cards, cartasQueApresenta(b), AGORA);
      registrarBloco(save, u, i);
    });
    expect(partePendente(save, cards)).toBeNull();
    const bloco = blocos.findIndex((b) => cartasQueApresenta(b).some((k) => k in LEITURAS_DEPOIS_DO_PAR));
    const par = cartasQueApresenta(blocos[bloco]!).find((k) => k in LEITURAS_DEPOIS_DO_PAR)!;
    delete cards[par];
    expect(partePendente(save, cards)).toEqual({ unidade: u, bloco });
  });
});
