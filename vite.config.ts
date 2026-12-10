import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import preact from '@preact/preset-vite';
import { gerarSw } from './src/offline/gerar-sw.ts';

/**
 * Publica o `sw.js` (estudar sem internet): o molde `src/offline/sw.js` com a lista dos
 * arquivos que este build gerou. Só no build; no `npm run dev` não existe service worker.
 */
function swDoSite(): Plugin {
  return {
    name: 'kotoba-sw',
    apply: 'build',
    generateBundle(_, bundle) {
      const molde = readFileSync(new URL('./src/offline/sw.js', import.meta.url), 'utf8');
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: gerarSw(molde, Object.keys(bundle)) });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [preact(), swDoSite()],
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
  test: {
    environment: 'happy-dom',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    // Os testes que percorrem o curso inteiro montam centenas de provas; com a bateria toda em
    // paralelo, passavam dos 20 s e falhavam por tempo, não por erro.
    testTimeout: 60_000,
  },
});
