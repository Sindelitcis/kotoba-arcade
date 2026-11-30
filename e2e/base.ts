/**
 * O `test` de todos os testes de ponta a ponta. Além do de sempre, cada teste falha se a
 * página pedir uma fala sem gravação (a marca de `src/core/sem-gravacao.ts` no console):
 * o site não tem voz de reserva, então fala sem gravação é fala muda.
 *
 * Cada falta também vai para `test-results/sem-gravacao.txt`, para gravar tudo de uma vez.
 *
 * Do mesmo jeito, falha se algum kanji aparecer sem furigana (a marca de `src/core/leitura-jp.ts`):
 * rode `npm run furigana` e, se ainda faltar, passe a leitura para o `<Furigana>`.
 */
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { expect, test as base } from '@playwright/test';

const MARCA = '[voz] sem gravação';
const MARCA_FURIGANA = '[furigana] sem leitura';

/** As unidades do curso, lidas dos arquivos (o conteúdo não abre fora do Vite). */
const UNIDADES = ['a1', 'a2a', 'a2b', 'a2c', 'a2d'].flatMap((n) => [...readFileSync(`src/content/curso/${n}.ts`, 'utf8').matchAll(/^ {4}id: '(a[12]-\d\d)'/gm)].map((m) => m[1] as string));
const VERSAO_DAS_PARTES = Number(/VERSAO_DAS_PARTES = (\d+)/.exec(readFileSync('src/curso/motor.ts', 'utf8'))?.[1]);
export const SAVE_VERSION = Number(/export const SAVE_VERSION = (\d+);/.exec(readFileSync('src/core/save.ts', 'utf8'))?.[1]);

/** O curso todo aprovado, como fica no save: para testes que montam o próprio save ou contexto. */
export function cursoAprovado(): Record<string, unknown> {
  const provas: Record<string, unknown> = {};
  for (const u of UNIDADES) provas[u] = { melhor: 1, aprovada: true, tentativas: 1 };
  return { partes: VERSAO_DAS_PARTES, pulouKana: true, provas };
}

export const test = base.extend<{ semGravacao: void; cursoFeito: boolean; comCursoFeito: void }>({
  /**
   * Os jogos do fliperama usam só o que o curso já ensinou (src/curso/ensinado.ts); com o curso
   * todo aprovado, ficam livres. Os testes de cada jogo usam `test.use({ cursoFeito: true })`
   * para testar o jogo inteiro. O save só entra se ainda não houver um (recarregar não apaga nada).
   */
  cursoFeito: [false, { option: true }],
  comCursoFeito: [
    async ({ page, cursoFeito }, use) => {
      if (cursoFeito)
        await page.addInitScript(
          ({ curso, v }) => {
            const chave = 'kotoba-arcade:save';
            if (localStorage.getItem(chave)) return;
            localStorage.setItem(chave, JSON.stringify({ v, cards: {}, games: { curso } }));
          },
          { curso: cursoAprovado(), v: SAVE_VERSION },
        );
      await use();
    },
    { auto: true },
  ],
  semGravacao: [
    async ({ page }, use, info) => {
      const faltas: string[] = [];
      const semLeitura: string[] = [];
      page.on('console', (m) => {
        if (m.type() === 'warning' && m.text().startsWith(MARCA)) faltas.push(m.text());
        if (m.type() === 'warning' && m.text().startsWith(MARCA_FURIGANA)) semLeitura.push(m.text());
      });
      await use();
      if (faltas.length > 0) {
        mkdirSync('test-results', { recursive: true });
        appendFileSync('test-results/sem-gravacao.txt', faltas.map((f) => `${info.titlePath.join(' › ')}\t${f}\n`).join(''));
      }
      expect([...new Set(faltas)], 'fala sem gravação (rode `npm run vozes` ou `npm run vozes-pt`)').toEqual([]);
      expect([...new Set(semLeitura)], 'kanji sem furigana (rode `npm run furigana`)').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
export type { Page, Route } from '@playwright/test';
