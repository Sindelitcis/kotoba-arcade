import { existsSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { KANJI } from '../src/content';
import { artUrl, arquivoDaArte } from '../src/games/kanjimon/art';
import type { Rarity } from '../src/games/kanjimon/engine';

const RARIDADES: Rarity[] = ['c', 'r', 'sr', 'ur'];

describe('artes do KanjiMon', () => {
  // Em 09/12/2026 o kanjimon.online passou a só redirecionar para o Kotoba Arcade, e todas as cartas
  // ficaram sem imagem, porque a arte vinha de lá. Agora ela mora no repositório e vai no build.
  it('toda carta tem as quatro artes no repositório', () => {
    const faltando = KANJI.flatMap((k) =>
      RARIDADES.filter((r) => !existsSync(`src/assets/kanjimon/${arquivoDaArte(k.n, r)}`)).map((r) => `${k.n}_${r}`),
    );
    expect(faltando).toEqual([]);
  });

  it('nenhuma arte depende de outro site', () => {
    for (const k of KANJI) {
      for (const r of RARIDADES) {
        const url = artUrl(k, r);
        expect(url, `${k.n}_${r}`).toBeTruthy();
        expect(url, `${k.n}_${r}`).not.toMatch(/^https?:/);
      }
    }
  });

  it('cada arte é leve para o celular (menos de 160 KB)', () => {
    const pesadas = KANJI.flatMap((k) =>
      RARIDADES.map((r) => `src/assets/kanjimon/${arquivoDaArte(k.n, r)}`).filter((f) => existsSync(f) && statSync(f).size >= 160_000),
    );
    expect(pesadas).toEqual([]);
  });
});
