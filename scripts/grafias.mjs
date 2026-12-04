/**
 * Gera as grafias com kanji das palavras do curso (src/content/data/grafias.json).
 *
 *   npm run grafias
 *
 * Carrega scripts/grafias.ts pelo Vite (que entende TypeScript), como o de furigana. Precisa de
 * Python (padrão: o do ambiente de IA, D:\KotobaArcade\ia\venv) e do JMdict e das listas do JLPT em
 * D:\KotobaArcade\dados\brutos (ou na pasta de DADOS_BRUTOS).
 */
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const raiz = fileURLToPath(new URL('..', import.meta.url));
process.chdir(raiz);
const vite = await createServer({ root: raiz, configFile: false, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
try {
  const { gerarGrafias } = await vite.ssrLoadModule('/scripts/grafias.ts');
  gerarGrafias();
} finally {
  await vite.close();
}
