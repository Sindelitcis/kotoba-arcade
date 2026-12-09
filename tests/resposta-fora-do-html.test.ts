// @vitest-environment node
/**
 * Avaliação cega de 08/12/2026, item 16: `data-certa` e `data-resposta` saíam no build de produção, e
 * bastava abrir o inspetor para ver a resposta da prova. Agora todo atributo que entrega a resposta
 * passa por `soNoTeste` (src/core/teste.ts): existe no dev, no Vitest e no build do e2e, e não no site.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? arquivos(p) : /\.tsx?$/u.test(n) ? [p] : [];
  });
}

describe('a resposta não sai no HTML do site', () => {
  it('todo data-certa, data-resposta e data-n das peças passa por soNoTeste', () => {
    const soltos: string[] = [];
    for (const p of arquivos('src')) {
      const linhas = readFileSync(p, 'utf8').split('\n');
      linhas.forEach((l, i) => {
        for (const m of l.matchAll(/(data-certa|data-resposta|data-n)=\{([^}]*)/gu)) {
          // data-n={q.n} é o número da questão, não a resposta.
          if (m[1] === 'data-n' && m[2] === 'q.n') continue;
          if (!m[2]!.startsWith('soNoTeste(')) soltos.push(`${p}:${i + 1}: ${m[0]}`);
        }
        if (/data-kana=\{e\.kana\}/u.test(l)) soltos.push(`${p}:${i + 1}: data-kana com a resposta`);
      });
    }
    expect(soltos).toEqual([]);
  });

  it('o modo de teste é o dev, o Vitest e o build do e2e, nunca o de produção', () => {
    const t = readFileSync('src/core/teste.ts', 'utf8');
    expect(t).toMatch(/MODE === 'e2e'/u);
    expect(t).not.toMatch(/production/u);
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string> };
    expect(pkg.scripts.e2e).toContain('--mode e2e --outDir dist-e2e');
    expect(pkg.scripts.build).not.toContain('--mode e2e');
    expect(readFileSync('playwright.config.ts', 'utf8')).toContain('--outDir dist-e2e');
  });
});
