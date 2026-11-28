import { afterEach, describe, expect, it } from 'vitest';
import { cardKey, KANJI } from '../src/content';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { app, cursoAberto, go, screen } from '../src/core/app';
import { foco } from '../src/core/foco';
import { seededRng } from '../src/core/rng';
import { emptySave } from '../src/core/save';
import { focoDaUnidade, jogosDaUnidade, MINIMO } from '../src/curso/praticar';
import { praticarNoJogo } from '../src/curso/PraticarUnidade';
import { COURSE } from '../src/games/gramatica/pontos';
import { emptyGramaticaSave, roundPoints } from '../src/games/gramatica/engine';
import { ensureKanaBeatSave, Stage } from '../src/games/kanabeat/engine';
import { emptyKanjimonSave, Hunt } from '../src/games/kanjimon/engine';
import { FIGURAS_MEMORIA } from '../src/games/memoria/engine';

const T0 = Date.UTC(2026, 0, 5, 12);
const semSkill = (k: string) => k.replace(/#.*/, '');

describe('praticar esta unidade num jogo', () => {
  afterEach(() => {
    foco.value = null;
    cursoAberto.value = null;
    screen.value = 'hub';
  });

  it('o foco da unidade só tem o que ela ensina', () => {
    for (const u of UNIDADES) {
      const f = focoDaUnidade(u);
      const palavras = new Set(palavrasDa(u).map((p) => `w:${p.jp}`));
      const kanji = new Set(u.kanji.map((k) => `k:${k.k}`));
      expect(f.unidade).toBe(u.id);
      for (const p of f.palavras ?? []) expect(palavras.has(p), `${u.id} ${p}`).toBe(true);
      for (const k of f.kanji ?? []) expect(kanji.has(k), `${u.id} ${k}`).toBe(true);
      for (const g of f.pontos ?? []) expect(u.gramatica, u.id).toContain(g);
    }
  });

  it('cada jogo oferecido acha bastante da unidade no próprio conteúdo (senão o recorte cairia no jogo inteiro)', () => {
    const kanji = new Set(KANJI.map((k) => k.id));
    const figuras = new Set(FIGURAS_MEMORIA.map((f) => f.word.id));
    const pontos = new Set(COURSE.points.map((p) => p.id));
    for (const u of UNIDADES) {
      const f = focoDaUnidade(u);
      for (const j of jogosDaUnidade(u)) {
        const dentro =
          j.tela === 'kanjimon'
            ? (f.kanji ?? []).filter((k) => kanji.has(k))
            : j.tela === 'memoria'
              ? (f.palavras ?? []).filter((p) => figuras.has(p))
              : j.tela === 'gramatica'
                ? (f.pontos ?? []).filter((p) => pontos.has(p))
                : (f.palavras ?? []);
        expect(dentro.length, `${u.id} ${j.tela}`).toBeGreaterThanOrEqual(MINIMO[j.tela]);
        expect(j.quantos).toBe(dentro.length);
      }
    }
  });

  it('toda unidade com conteúdo novo tem pelo menos um jogo para treinar', () => {
    for (const u of UNIDADES.filter((x) => !x.revisao)) expect(jogosDaUnidade(u).length, u.id).toBeGreaterThan(0);
  });

  it('o Kana Beat só traz palavras da unidade, mesmo as que só existem no curso', () => {
    const u = UNIDADES.find((x) => jogosDaUnidade(x).some((j) => j.tela === 'kanabeat'))!;
    foco.value = focoDaUnidade(u);
    const quer = new Set((foco.value.palavras ?? []).map((id) => cardKey(id, 'reading')));
    const data = emptySave(T0);
    const stage = new Stage({ cards: data.cards, profile: data.profile, save: ensureKanaBeatSave(data.games), rng: seededRng(1), now: () => T0 }, 'palavras', 60);
    expect(stage.notes.length).toBeGreaterThan(0);
    for (const n of stage.notes) expect(quer.has(n.card), n.card).toBe(true);
  });

  it('o KanjiMon só apresenta os kanji da unidade', () => {
    const u = UNIDADES.find((x) => jogosDaUnidade(x).some((j) => j.tela === 'kanjimon'))!;
    foco.value = focoDaUnidade(u);
    const quer = new Set(foco.value.kanji);
    const data = emptySave(T0);
    const hunt = new Hunt({ cards: data.cards, profile: data.profile, save: emptyKanjimonSave(), rng: seededRng(3), now: () => T0 });
    hunt.start();
    expect(hunt.apresentando.length).toBeGreaterThan(0);
    for (const k of hunt.apresentando) expect(quer.has(semSkill(k)), k).toBe(true);
  });

  it('o Kumitate só monta frases dos pontos da unidade', () => {
    const u = UNIDADES.find((x) => jogosDaUnidade(x).some((j) => j.tela === 'gramatica'))!;
    const pontos = focoDaUnidade(u).pontos!;
    expect(roundPoints(COURSE, emptyGramaticaSave(), pontos).map((p) => p.id).sort()).toEqual([...pontos].sort());
  });

  it('o botão abre o jogo com o foco e fecha a unidade; sair do jogo volta para o curso', () => {
    app.data = emptySave(T0);
    const u = UNIDADES[0]!;
    cursoAberto.value = { unidade: u.id, bloco: 3 };
    praticarNoJogo(u, 'kanabeat');
    expect(screen.value).toBe('kanabeat');
    expect(foco.value?.unidade).toBe(u.id);
    expect(cursoAberto.value).toBeNull();
    go('hub');
    expect(screen.value).toBe('curso');
    expect(foco.value).toBeNull();
  });
});

describe('aquecimento antes da unidade', () => {
  it('pergunta dos itens vistos da unidade anterior, os mais fracos primeiro', async () => {
    const { aquecimentoDa, PERGUNTAS_DO_AQUECIMENTO } = await import('../src/curso/motor');
    const u2 = UNIDADES[1]!;
    const anteriores = palavrasDa(UNIDADES[0]!);
    expect(aquecimentoDa(u2, {}, seededRng(1))).toEqual([]);
    expect(aquecimentoDa(UNIDADES[0]!, {}, seededRng(1))).toEqual([]);
    const data = emptySave(T0);
    const firme = { due: T0 + 9e9, stability: 50, difficulty: 5, elapsed_days: 2, scheduled_days: 30, learning_steps: 0, reps: 6, lapses: 0, state: 2, last_review: T0 };
    const fraca = { ...firme, stability: 0.5 };
    const vistas = anteriores.slice(0, 6);
    for (const [i, p] of vistas.entries()) data.cards[`w:${p.jp}#meaning`] = (i < 2 ? fraca : firme) as never;
    const itens = aquecimentoDa(u2, data.cards, seededRng(4));
    expect(itens).toHaveLength(PERGUNTAS_DO_AQUECIMENTO);
    for (const i of itens) expect(vistas.map((p) => `w:${p.jp}`)).toContain(i.id);
    // As duas fracas sempre entram.
    expect(itens.map((i) => i.id)).toEqual(expect.arrayContaining([`w:${vistas[0]!.jp}`, `w:${vistas[1]!.jp}`]));
    // Sorteio entre as firmes: não é sempre a mesma lista.
    const terceiras = new Set(Array.from({ length: 20 }, (_, s) => aquecimentoDa(u2, data.cards, seededRng(s + 1))[2]!.id));
    expect(terceiras.size).toBeGreaterThan(1);
  });
});
