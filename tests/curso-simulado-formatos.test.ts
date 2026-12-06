// @vitest-environment node
/**
 * Auditoria dos 5 pilares, quarta rodada (05/12/2026), pilar 1:
 * - G5: a escuta do simulado era só de frases soltas, sem conversa (課題理解, ポイント理解) nem
 *   resposta imediata (即時応答);
 * - N5: o texto longo do simulado ficava de fora em cerca de 6% das provas (embaralhava e pegava os
 *   primeiros);
 * - G4: o texto mais longo do curso tinha 313 caracteres, e o 中文 do N4 tem uns 400 a 450.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { deFrase, FORMATOS_JLPT_NO_SIMULADO, montarProva, novaSemente, SIMULADO } from '../src/curso/prova';
import { textosDoSimulado } from '../src/curso/leituras-do-simulado';
import { seededRng } from '../src/core/rng';

const SIMULADOS = UNIDADES.filter((u) => u.revisao);
const tamanho = (frases: readonly { jp: string }[]) => frases.map((f) => f.jp).join('').replace(/[\s、。？！「」]/gu, '').length;
const rng = seededRng(42);
const SEMENTES = Array.from({ length: 300 }, () => novaSemente(rng));

describe('leitura do simulado', () => {
  it('o simulado do N4 tem um texto de 400 caracteres ou mais (o 中文 do JLPT)', () => {
    const a2 = SIMULADOS.find((u) => u.nivel === 'A2')!;
    expect(Math.max(...textosDoSimulado(a2).map((x) => tamanho(x.t.frases)))).toBeGreaterThanOrEqual(400);
  });

  it('o texto mais longo do nível entra em todo simulado (300 sementes)', () => {
    for (const u of SIMULADOS) {
      const longo = [...textosDoSimulado(u)].sort((a, b) => tamanho(b.t.frases) - tamanho(a.t.frases))[0]!.t.titulo;
      const sem = SEMENTES.filter((s) => !montarProva(u, s).questoes.some((q) => deFrase(q) && q.texto?.titulo === longo));
      expect(sem.length, `${u.id}: ${sem.length} de 300 sem o texto longo`).toBe(0);
    }
  }, 400_000);
});

describe('escuta do simulado', () => {
  it('tem pelo menos 3 perguntas sobre conversa e 2 de resposta imediata, e o total da seção continua', () => {
    for (const u of SIMULADOS)
      for (const s of SEMENTES.slice(0, 40)) {
        const escuta = montarProva(u, s).questoes.filter((q) => q.secao === 'escuta');
        // O 発話表現 (P1-M7) vem além das outras.
        expect(escuta.length, `${u.id} ${s}`).toBe(SIMULADO.escuta + FORMATOS_JLPT_NO_SIMULADO.hatsuwa);
        expect(escuta.filter((q) => q.tipo === 'conversa').length, `${u.id} ${s}`).toBeGreaterThanOrEqual(3);
        expect(escuta.filter((q) => q.tipo === 'imediata').length, `${u.id} ${s}`).toBeGreaterThanOrEqual(2);
      }
  });

  it('a conversa traz as falas para tocar e a pergunta; a imediata, a fala e as respostas em japonês', () => {
    for (const u of SIMULADOS) {
      const p = montarProva(u, 'K7QH');
      for (const q of p.questoes) {
        if (!deFrase(q)) continue;
        if (q.tipo === 'conversa') {
          expect(q.falas?.length ?? 0).toBeGreaterThanOrEqual(3);
          expect(q.falas!.some((f) => f.jp === q.frase.jp)).toBe(true);
          expect(q.opcoes).toContain(q.certa);
        }
        if (q.tipo === 'imediata') {
          expect(q.opcoes.length).toBe(3);
          expect(q.opcoes).toContain(q.certa);
          for (const o of q.opcoes) expect(q.leituras?.[o], o).toBeTruthy();
        }
      }
    }
  });

  // Desde P1-M5 (melhorias de 05/12/2026), a conversa e a imediata são do próprio simulado (o do A2
  // pode trazer uma do simulado do A1), nunca de uma unidade (tests/curso-simulado-escutas-novas.test.ts).
  it('a conversa e a imediata são do simulado do nível (o A2 pode trazer do A1), nunca de depois', () => {
    for (const u of SIMULADOS) {
      const p = montarProva(u, 'ABCD');
      for (const q of p.questoes)
        if (deFrase(q) && (q.tipo === 'conversa' || q.tipo === 'imediata')) {
          expect(q.frase.unidade.ordem, q.frase.jp).toBeLessThanOrEqual(u.ordem);
          expect(q.frase.unidade.revisao, q.frase.jp).toBe(true);
        }
    }
  });
});
