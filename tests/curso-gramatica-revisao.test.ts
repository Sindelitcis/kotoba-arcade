// @vitest-environment node
/**
 * A gramática da revisão cobra o ponto pela forma, pela peça ou digitando o trecho dele; montar fica
 * só para o ponto de ordem (P5-M2). Antes 89 dos 164 pontos voltavam por montar, inclusive てください,
 * てもいい, てはいけません e と思います (auditoria de retenção, rodadas 3 a 5, B6).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { seededRng } from '../src/core/rng';
import { exemplosDoPonto } from '../src/curso/exemplos';
import { TABELAS } from '../src/curso/formas';
import { gramaticaDoPonto, PONTOS_DE_ORDEM, trechoDoPonto } from '../src/curso/hoje';

const PONTOS = [...new Set(UNIDADES.flatMap((u) => u.gramatica))];
const SEMENTES = [1, 2, 3, 4, 5, 6, 7, 8];

describe('formato da gramática na revisão', () => {
  it('em todos os pontos e sementes: tabela vai pela forma, montar só no ponto de ordem', () => {
    expect(PONTOS.length).toBeGreaterThanOrEqual(164);
    const porMontar = new Set<string>();
    for (const p of PONTOS)
      for (const s of SEMENTES) {
        const g = gramaticaDoPonto(p, seededRng(s));
        expect(g, p).not.toBeNull();
        if (TABELAS[p]) expect(g!.tipo, p).toBe('forma');
        if (g!.tipo === 'montar') porMontar.add(p);
      }
    expect([...porMontar].filter((p) => !PONTOS_DE_ORDEM.has(p))).toEqual([]);
    // Antes: 89.
    expect(porMontar.size).toBeLessThanOrEqual(PONTOS_DE_ORDEM.size);
    expect(PONTOS_DE_ORDEM.size).toBeLessThanOrEqual(10);
  });

  it('o ponto de ordem não tem mesmo trecho para digitar em nenhum exemplo', () => {
    for (const p of PONTOS_DE_ORDEM) {
      expect(PONTOS, p).toContain(p);
      for (const e of exemplosDoPonto(p)) expect(trechoDoPonto(p, e), `${p}: ${e.jp}`).toBeNull();
    }
  });

  it('o trecho digitado é do próprio ponto, em kana, e sobra frase em volta', () => {
    let n = 0;
    for (const p of PONTOS)
      for (const s of SEMENTES) {
        const g = gramaticaDoPonto(p, seededRng(s));
        if (g?.tipo !== 'digitar') continue;
        n++;
        const { exemplo, inicio, fim, resposta, dica } = g.digitar;
        expect(exemplo.ponto).toBe(p);
        expect(fim - inicio).toBeGreaterThanOrEqual(1);
        expect(fim - inicio).toBeLessThanOrEqual(4);
        expect(exemplo.pecas.filter((x, i) => (i < inicio || i >= fim) && x.t !== '、').length, `${p}: ${exemplo.jp}`).toBeGreaterThan(0);
        expect(resposta).toBe(exemplo.pecas.slice(inicio, fim).map((x) => x.kana).join(''));
        expect(resposta).toMatch(/^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u);
        for (const d of dica) expect(exemplo.pecas.slice(inicio, fim).some((x) => x.base === d)).toBe(true);
      }
    expect(n).toBeGreaterThan(70 * SEMENTES.length);
  });

  it('os pontos de forma da auditoria voltam digitados, com a palavra de partida', () => {
    for (const p of ['te-kudasai', 'temo-ii', 'tewa-ikenai', 'naide-kudasai', 'ta-koto-ga-aru', 'to-omoimasu', 'sugiru', 'te-shimau'])
      for (const s of SEMENTES) {
        const g = gramaticaDoPonto(p, seededRng(s));
        expect(g?.tipo, `${p} ${s}`).toBe('digitar');
        if (g?.tipo === 'digitar' && p !== 'to-omoimasu') expect(g.digitar.dica.length, `${p} ${g.digitar.exemplo.jp}`).toBeGreaterThan(0);
      }
  });

  it('a tela da revisão tem a fase de digitar, que dá a nota do ponto', () => {
    const tela = readFileSync('src/curso/CursoTela.tsx', 'utf8');
    expect(tela).toMatch(/'formas', 'digitar', 'montar', 'frases', 'fim'/);
    expect(tela).toMatch(/function DigitarDaRevisao[\s\S]*?avaliarPonto\(app\.data\.cards, atual\.ponto, ok/);
  });
});
