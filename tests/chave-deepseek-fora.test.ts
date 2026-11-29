// @vitest-environment node
/**
 * A chave da DeepSeek só existe como segredo da Cloudflare (DEEPSEEK_CHAVE). Este teste procura
 * qualquer coisa com cara de chave da DeepSeek (`sk-` e 32 letras hexadecimais) nos arquivos
 * versionados e no dist, e confere que o código do navegador nem conhece o nome do segredo.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const RAIZ = join(__dirname, '..');
const CARA_DE_CHAVE = /sk-[0-9a-f]{32}/;

function arquivosDe(pasta: string): string[] {
  if (!existsSync(pasta)) return [];
  const out: string[] = [];
  for (const nome of readdirSync(pasta)) {
    const p = join(pasta, nome);
    if (statSync(p).isDirectory()) out.push(...arquivosDe(p));
    else out.push(p);
  }
  return out;
}

describe('a chave da DeepSeek não vaza', () => {
  it('nenhum arquivo versionado tem uma chave', { timeout: 120_000 }, () => {
    const versionados = execFileSync('git', ['ls-files', '-z'], { cwd: RAIZ, encoding: 'utf8' }).split('\0').filter(Boolean);
    const com = versionados.filter((f) => {
      const p = join(RAIZ, f);
      return existsSync(p) && statSync(p).size < 20_000_000 && CARA_DE_CHAVE.test(readFileSync(p, 'latin1'));
    });
    expect(com).toEqual([]);
  });

  it('o site publicado (dist) não tem chave nem o nome do segredo', () => {
    const com = arquivosDe(join(RAIZ, 'dist')).filter((f) => /\.(js|html|css|json|map)$/.test(f) && /sk-[0-9a-f]{32}|DEEPSEEK_CHAVE|api\.deepseek\.com/.test(readFileSync(f, 'utf8')));
    expect(com).toEqual([]);
  });

  it('o código do navegador nunca chama a DeepSeek direto', () => {
    const com = arquivosDe(join(RAIZ, 'src')).filter((f) => /\.(ts|tsx)$/.test(f) && /DEEPSEEK_CHAVE|api\.deepseek\.com/.test(readFileSync(f, 'utf8')));
    expect(com).toEqual([]);
  });
});
