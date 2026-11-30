/**
 * C9 (auditoria de 29/11/2026): com o progresso zerado, o Memória mostrou 本 com 日本の車です antes de
 * o curso ensinar qualquer coisa. Os jogos do fliperama agora usam só o que o curso já ensinou.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { app, go, screen } from '../src/core/app';
import { foco, recortar } from '../src/core/foco';
import { emptySave } from '../src/core/save';
import { cursoTerminado, ensinado, etapasEnsinadas, JOGOS_DO_FLIPERAMA, recorteDaMissao, recorteDoJogo } from '../src/curso/ensinado';
import { CenaRound, emptyCenaSave, ETAPAS as ETAPAS_CENA } from '../src/games/cena/engine';
import { LUGARES } from '../src/games/cena/lugares';
import { emptyKanaImagensSave, TesteEntrada } from '../src/games/kanaimagens/engine';
import { blocosDa, ensureCursoSave, kanjiDoBloco, type CursoSave } from '../src/curso/motor';
import { FIGURAS_MEMORIA } from '../src/games/memoria/engine';
import { foraDoCurso, ligarRecorteDoCurso } from '../src/hub/AindaNoCurso';

const zerado = (): CursoSave => ensureCursoSave({});

ligarRecorteDoCurso();

describe('fliperama só com o que o curso ensinou', () => {
  afterEach(() => {
    foco.value = null;
    foraDoCurso.value = null;
    screen.value = 'hub';
  });

  it('com o progresso zerado nenhum jogo tem palavra, kanji ou ponto de gramática', () => {
    const e = ensinado(zerado());
    expect(e.palavras.size).toBe(0);
    expect(e.kanji.size).toBe(0);
    expect(e.pontos.size).toBe(0);
    expect(e.kana.size).toBe(0);
    for (const j of JOGOS_DO_FLIPERAMA) {
      const r = recorteDoJogo(j, zerado());
      expect(r.tem, j).toBeLessThan(r.precisa);
    }
  });

  it('o Memória do primeiro acesso não abre e não mostra 本 (o caso da auditoria)', () => {
    app.data = emptySave(Date.UTC(2026, 10, 29));
    go('memoria');
    expect(foco.value?.ensinado).toBe(true);
    expect(foraDoCurso.value?.tela).toBe('memoria');
    const figuras = recortar(FIGURAS_MEMORIA, foco.value?.palavras, (f) => f.word.id);
    expect(figuras.map((f) => f.word.id)).not.toContain('w:本');
    expect(figuras).toHaveLength(0);
    // A volta ao fliperama solta o recorte.
    go('hub');
    expect(foco.value).toBeNull();
    expect(foraDoCurso.value).toBeNull();
  });

  it('a unidade em andamento só conta as partes feitas', () => {
    const u = UNIDADES[0]!;
    const save = zerado();
    const blocos = blocosDa(u);
    const ate = blocos.findIndex((b) => b.tipo === 'palavras') + 1;
    save.feitos[u.id] = ate;
    const e = ensinado(save);
    const vistas = new Set(blocos.slice(0, ate).flatMap((b) => (b.tipo === 'palavras' ? b.palavras.map((p) => `w:${p.jp}`) : [])));
    expect(vistas.size).toBeGreaterThan(0);
    expect([...e.palavras].sort()).toEqual([...vistas].sort());
    const kanji = new Set(blocos.slice(0, ate).flatMap((b) => kanjiDoBloco(b).map((k) => `k:${k.k}`)));
    expect([...e.kanji].sort()).toEqual([...kanji].sort());
  });

  it('unidade aprovada entra inteira; pulada sem os kanji, sem eles', () => {
    const u = UNIDADES[0]!;
    const save = zerado();
    save.provas[u.id] = { melhor: 1, aprovada: true, tentativas: 1 };
    save.semKanji = [u.id];
    const e = ensinado(save);
    for (const p of palavrasDa(u)) expect(e.palavras.has(`w:${p.jp}`)).toBe(true);
    expect(e.kanji.size).toBe(0);
    // Passou numa prova: lê kana.
    expect(e.kana.size).toBeGreaterThan(0);
  });

  it('jogo aberto por unidade continua com o foco dela', () => {
    app.data = emptySave(Date.UTC(2026, 10, 29));
    foco.value = { unidade: 'a1-01', titulo: 'Unidade', palavras: ['w:本'] };
    go('memoria');
    expect(foco.value?.unidade).toBe('a1-01');
    expect(foraDoCurso.value).toBeNull();
  });

  it('missão da Jornada com algo ainda não ensinado mostra "abre mais adiante" e guarda o foco dela', () => {
    app.data = emptySave(Date.UTC(2026, 10, 29));
    foco.value = { missao: 'm:x', titulo: 'Missão', palavras: ['w:本', 'w:車', 'w:水', 'w:日本'] };
    go('memoria');
    expect(foco.value?.missao).toBe('m:x');
    expect(foco.value?.titulo).toBe('Missão');
    expect(foco.value?.palavras).toEqual([]);
    expect(foraDoCurso.value?.tela).toBe('memoria');
  });

  it('missão da Jornada fica só com o que o curso ensinou, dentro do foco dela', () => {
    const u = UNIDADES[0]!;
    app.data = emptySave(Date.UTC(2026, 10, 29));
    const save = ensureCursoSave(app.data.games);
    save.provas[u.id] = { melhor: 1, aprovada: true, tentativas: 1 };
    const ensinadas = palavrasDa(u).map((p) => `w:${p.jp}`);
    const missao = [...ensinadas.slice(0, 8), 'w:ラーメン屋さん'];
    foco.value = { missao: 'm:y', titulo: 'Missão', palavras: missao };
    go('roguelike');
    expect(foco.value?.missao).toBe('m:y');
    expect(foco.value?.palavras).toEqual(ensinadas.slice(0, 8));
    expect(foraDoCurso.value).toBeNull();
  });

  it('missão do Kumitate abre só depois de o curso ensinar o ponto (nome do Kumitate ou do curso)', () => {
    const r0 = recorteDaMissao('gramatica', { missao: 'm:kumitate:nai', titulo: 'ない', pontos: ['nai'] }, zerado());
    expect(r0.tem).toBeLessThan(r0.precisa);
    const save = zerado();
    for (const u of UNIDADES) if (u.gramatica.includes('nai-kei')) save.provas[u.id] = { melhor: 1, aprovada: true, tentativas: 1 };
    const r1 = recorteDaMissao('gramatica', { missao: 'm:kumitate:nai', titulo: 'ない', pontos: ['nai'] }, save);
    expect(r1.tem).toBeGreaterThanOrEqual(r1.precisa);
    expect(r1.foco.pontos).toEqual(['nai']);
  });

  it('missão de kana usa só os kana que o Módulo 0 já ensinou, da escrita dela', () => {
    const save = zerado();
    save.modulo0 = 2;
    const r = recorteDaMissao('kanaimagens', { missao: 'm:kanaimagens:hiragana', titulo: 'hiragana', kana: 'hiragana' }, save);
    expect(r.foco.kana).toBe('hiragana');
    expect(r.foco.kanaIds!.length).toBeGreaterThan(0);
    expect(r.foco.kanaIds!.every((id) => id.startsWith('a:'))).toBe(true);
    expect(r.foco.kanaIds!.every((id) => ensinado(save).kana.has(id))).toBe(true);
    const k = recorteDaMissao('kanaimagens', { missao: 'm:kanaimagens:katakana', titulo: 'katakana', kana: 'katakana' }, save);
    expect(k.tem).toBeLessThan(k.precisa);
  });

  it('Cena Viva: só entram as etapas cuja gramática o curso já ensinou', () => {
    const save = zerado();
    save.provas[UNIDADES[0]!.id] = { melhor: 1, aprovada: true, tentativas: 1 };
    const etapas = etapasEnsinadas(ensinado(save));
    expect(etapas).toContain('nome');
    expect(etapas).not.toContain('acao');
    expect(etapas).not.toContain('cor');
    const lugar = LUGARES[0]!;
    const data = emptySave(Date.UTC(2026, 10, 29));
    const cena = emptyCenaSave();
    cena.etapas = ETAPAS_CENA.length;
    const r = new CenaRound({ lugar, cards: data.cards, profile: data.profile, save: cena, now: () => 0, rng: () => 0.5, so: etapas });
    for (const e of r.etapasAbertas) expect(etapas).toContain(e);
    expect(r.etapasAbertas).toContain('nome');
  });

  it('Cena Viva no fliperama recebe as etapas do curso no foco', () => {
    const save = zerado();
    save.provas[UNIDADES[0]!.id] = { melhor: 1, aprovada: true, tentativas: 1 };
    const r = recorteDoJogo('cena', save);
    expect(r.foco.etapasCena).toEqual(etapasEnsinadas(ensinado(save)));
  });

  it('o teste de entrada do Kana em imagens só mostra kana já ensinados e para no bloco pela metade', () => {
    const save = zerado();
    save.modulo0 = 1;
    const so = [...ensinado(save).kana];
    expect(so.length).toBeGreaterThan(0);
    const data = emptySave(Date.UTC(2026, 10, 29));
    const ki = emptyKanaImagensSave();
    const t = new TesteEntrada({ cards: data.cards, profile: data.profile, save: ki, rng: () => 0.3, now: () => 0, so });
    let res = null;
    for (let n = 0; n < 50 && !res; n++) {
      expect(so).toContain(t.atual.alvo!.id);
      t.responder(t.atual.certa);
      res = t.seguir();
    }
    expect(res?.sabe).toHaveLength(1);
    // Só os kana ensinados viram "sabidos".
    for (const id of Object.keys(ki.acertos)) expect(so).toContain(id);
  });

  it('o teste de entrada sem nenhum kana do curso acaba antes de começar', () => {
    const data = emptySave(Date.UTC(2026, 10, 29));
    const t = new TesteEntrada({ cards: data.cards, profile: data.profile, save: emptyKanaImagensSave(), rng: () => 0.3, now: () => 0, so: [] });
    expect(t.fim).toBe(true);
    expect(t.parar().sabe).toEqual([]);
  });

  it('com o curso todo aprovado o fliperama fica livre', () => {
    app.data = emptySave(Date.UTC(2026, 10, 29));
    const save = ensureCursoSave(app.data.games);
    for (const u of UNIDADES) save.provas[u.id] = { melhor: 1, aprovada: true, tentativas: 1 };
    expect(cursoTerminado(save)).toBe(true);
    go('memoria');
    expect(foco.value).toBeNull();
    expect(foraDoCurso.value).toBeNull();
  });

  it('com o curso todo aprovado todo jogo teria o bastante', () => {
    const save = zerado();
    for (const u of UNIDADES) save.provas[u.id] = { melhor: 1, aprovada: true, tentativas: 1 };
    for (const j of JOGOS_DO_FLIPERAMA) {
      const r = recorteDoJogo(j, save);
      expect(r.tem, j).toBeGreaterThanOrEqual(r.precisa);
    }
  });
});
