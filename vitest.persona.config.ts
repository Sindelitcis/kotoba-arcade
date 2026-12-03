// A avaliação da persona da professora (tests/professor-persona.eval.ts): só à mão, com a DeepSeek
// de verdade. O `npm test` não pega este arquivo (ele procura só *.test.ts).
import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';

export default defineConfig({
  plugins: [preact()],
  test: {
    // Node, não happy-dom: o fetch do happy-dom manda a própria origem e o site recusa (403).
    environment: 'node',
    include: ['tests/professor-persona.eval.ts'],
    testTimeout: 15 * 60_000,
  },
});
