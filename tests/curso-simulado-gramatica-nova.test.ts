// @vitest-environment node
/**
 * Avaliação cega de 08/12/2026, item 14: a gramática do simulado vinha dos exemplos estudados
 * (exemplosDoPonto), e metade das questões trazia a tradução. Quem decorou a frase da aula acertava
 * sem saber o ponto. Agora as frases são só do simulado (gramatica-do-simulado.ts), uma por ponto, só
 * com o que o nível ensinou, e toda questão que pode ficar sem a tradução fica.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { GRAMATICA_DO_SIMULADO } from '../src/content/curso/gramatica-do-simulado';
import { seededRng } from '../src/core/rng';
import { exemplosDoPonto, problemasDaLinha } from '../src/curso/exemplos';
import { gramaticaDoSimulado } from '../src/curso/leituras-do-simulado';
import { deFrase, montarProva, novaSemente } from '../src/curso/prova';
import { corpus } from './corpus-do-curso';

const SIMULADOS = UNIDADES.filter((u) => u.revisao);
const rng = seededRng(1408);
const SEMENTES = Array.from({ length: 120 }, () => novaSemente(rng));

/** Todas as frases que alguma parte do curso mostra (aulas, diálogos, leituras, escutas). */
const ESTUDADAS = new Set(corpus().filter((f) => f.fonte !== 'simulado-gramatica').map((f) => f.e.jp));

describe('gramática do simulado com frases novas', () => {
  it('cada ponto de cada nível tem frase própria do simulado, só com o que o nível ensinou', () => {
    for (const rev of SIMULADOS) {
      for (const g of UNIDADES.filter((u) => u.nivel === rev.nivel).flatMap((u) => u.gramatica)) {
        const linhas = GRAMATICA_DO_SIMULADO[g];
        expect(linhas?.length, g).toBeGreaterThan(0);
        for (const l of linhas!) expect(problemasDaLinha(g, rev.ordem, l), g).toEqual([]);
      }
    }
  });

  it('nenhuma frase de gramática do simulado aparece em aula, diálogo, leitura ou escuta', () => {
    const repetidas = SIMULADOS.flatMap((u) => UNIDADES.filter((x) => x.nivel === u.nivel).flatMap((x) => x.gramatica))
      .flatMap(gramaticaDoSimulado)
      .filter((e) => ESTUDADAS.has(e.jp))
      .map((e) => e.jp);
    expect(repetidas).toEqual([]);
  });

  it('o completar do simulado nunca usa um exemplo estudado do ponto', () => {
    for (const u of SIMULADOS) {
      let usadas = 0;
      for (const s of SEMENTES) {
        for (const q of montarProva(u, s).questoes) {
          if (!deFrase(q) || q.secao !== 'gramatica' || q.tipo !== 'completar') continue;
          usadas++;
          expect(exemplosDoPonto(q.frase.ponto).some((e) => e.jp === q.frase.jp), `${u.id} ${s}: ${q.frase.jp}`).toBe(false);
          expect(ESTUDADAS.has(q.frase.jp), `${u.id} ${s}: ${q.frase.jp}`).toBe(false);
        }
      }
      expect(usadas, u.id).toBeGreaterThan(SEMENTES.length * 6);
    }
  }, 600_000);

  it('no máximo 40% do completar do simulado vem com a tradução (antes, 63%)', () => {
    for (const u of SIMULADOS) {
      let com = 0;
      let todas = 0;
      for (const s of SEMENTES) {
        for (const q of montarProva(u, s).questoes) {
          if (!deFrase(q) || q.secao !== 'gramatica' || q.tipo !== 'completar') continue;
          todas++;
          if (!q.semTraducao) com++;
        }
      }
      expect(com / todas, `${u.id}: ${com}/${todas} com tradução`).toBeLessThanOrEqual(0.4);
    }
  }, 600_000);
});
