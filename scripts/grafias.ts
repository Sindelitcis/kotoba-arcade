/**
 * Gera src/content/data/grafias.json (as grafias com kanji das palavras do curso, `src/curso/grafias.ts`).
 * Roda pelo `npm run grafias`, que carrega este arquivo pelo Vite.
 *
 * Para cada peça em kana, as grafias do lema no sentido certo (do JMdict, `grafias_jmdict.py`)
 * viram grafias da peça pela parte com kanji: 撮る (と + る) dá 撮って para とって; 大学 dá 大学 para
 * だいがく.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chaveDeGrafia, entradasDasGrafias, GRAFIAS_DE_OUTRA } from '../src/curso/grafias-entradas';

const RAIZ = process.cwd();
const ARQUIVO = join(RAIZ, 'src/content/data/grafias.json');
const python = process.env.IA_PYTHON ?? 'D:/KotobaArcade/ia/venv/Scripts/python.exe';
const BRUTOS = process.env.DADOS_BRUTOS ?? 'D:/KotobaArcade/dados/brutos';
// JMdict (EDRDG, CC BY-SA 4.0) e as listas do JLPT: ficam fora do repositório, só para gerar.
const JMDICT = join(BRUTOS, 'JMdict_e');
const LISTAS = [join(BRUTOS, 'n5-vocabulario.txt'), join(BRUTOS, 'n4-vocabulario.txt')];
const KANJI = /[\u4e00-\u9fff\u3005]/u;

/** A grafia do lema aplicada à peça: a parte até o último kanji troca a leitura dela no começo da peça. */
export function grafiaDaPeca(kana: string, lema: string, grafia: string, conjuga = false): string | null {
  let fim = 0;
  for (let i = 0; i < grafia.length; i++) if (KANJI.test(grafia[i]!)) fim = i + 1;
  const comKanji = grafia.slice(0, fim);
  const okuri = grafia.slice(fim);
  // Verbo e adjetivo se escrevem com a terminação em kana: 遊 sozinho não é あそぶ.
  if (conjuga && okuri.length === 0) return null;
  if (!lema.endsWith(okuri)) return null;
  const leitura = lema.slice(0, lema.length - okuri.length);
  if (leitura.length === 0 || !kana.startsWith(leitura)) return null;
  return comKanji + kana.slice(leitura.length);
}

export function gerarGrafias(): void {
  const entradas = entradasDasGrafias();
  const pedidos = entradas.map((e, i) => ({ id: String(i), lema: e.lema, ancoras: e.ancoras }));
  const args = ['-I', join(RAIZ, 'scripts/grafias_jmdict.py'), JMDICT, ...LISTAS];
  const saida = execFileSync(python, args, { input: JSON.stringify(pedidos), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const doPedido = JSON.parse(saida) as Record<string, { lema: string; grafias: [string, boolean][] }>;
  const grafias: Record<string, string[]> = {};
  entradas.forEach((e, i) => {
    const r = doPedido[String(i)]!;
    const chave = chaveDeGrafia(e.t, e.base);
    const lista = new Set(grafias[chave] ?? []);
    // Se o lema é verbo ou adjetivo em alguma entrada, nenhuma grafia dele perde a terminação.
    const conjuga = r.grafias.some(([, c]) => c);
    for (const [g] of r.grafias) {
      const daPeca = r.lema ? grafiaDaPeca(e.t, r.lema, g, conjuga) : null;
      if (daPeca && daPeca !== e.t && !GRAFIAS_DE_OUTRA[e.t]?.includes(daPeca)) lista.add(daPeca);
    }
    grafias[chave] = [...lista].sort();
  });
  const ordenado = Object.fromEntries(Object.entries(grafias).sort(([a], [b]) => a.localeCompare(b)));
  const novo = `${JSON.stringify({ versao: 1, grafias: ordenado }, null, 0)}\n`;
  const antes = (() => {
    try {
      return readFileSync(ARQUIVO, 'utf8');
    } catch {
      return '';
    }
  })();
  if (antes !== novo) writeFileSync(ARQUIVO, novo);
  const com = Object.values(grafias).filter((g) => g.length > 0).length;
  console.log(`${Object.keys(grafias).length} palavras, ${com} com grafia em kanji.`);
}
