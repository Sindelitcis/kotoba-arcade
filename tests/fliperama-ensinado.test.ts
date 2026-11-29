/**
 * C9 (auditoria de 29/11/2026): com o progresso zerado, o Memória mostrou 本 com 日本の車です antes de
 * o curso ensinar qualquer coisa. Os jogos do fliperama agora usam só o que o curso já ensinou.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { app, go, screen } from '../src/core/app';
import { foco, recortar } from '../src/core/foco';
import { emptySave } from '../src/core/save';
import { cursoTerminado, ensinado, JOGOS_DO_FLIPERAMA, recorteDoJogo } from '../src/curso/ensinado';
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

  it('jogo aberto por missão ou unidade continua com o foco dela', () => {
    app.data = emptySave(Date.UTC(2026, 10, 29));
    foco.value = { missao: 'm:x', titulo: 'Missão', palavras: ['w:本'] };
    go('memoria');
    expect(foco.value?.missao).toBe('m:x');
    expect(foraDoCurso.value).toBeNull();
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
