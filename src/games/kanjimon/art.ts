import type { Kanji } from '../../content';
import { FX_COR } from '../../core/fx';
import type { Rarity } from './engine';

/**
 * As artes das cartas, as mesmas do KanjiMon original, moram aqui em `src/assets/kanjimon/`
 * (`<n>_<raridade>.webp`). Até 09/12/2026 elas vinham do kanjimon.online, que passou a só
 * redirecionar para o Kotoba Arcade, e todas as cartas ficaram sem imagem. Agora vão no build e
 * abrem sem internet. `tests/kanjimon-arte.test.ts` confere que toda carta tem as quatro artes.
 */
const ARTES = import.meta.glob<string>('../../assets/kanjimon/*.webp', { eager: true, query: '?url', import: 'default' });

/** O nome do arquivo da arte: `12_sr.webp`. */
export const arquivoDaArte = (n: number, rarity: Rarity): string => `${n}_${rarity}.webp`;

export function artUrl(k: Kanji, rarity: Rarity): string | undefined {
  return ARTES[`../../assets/kanjimon/${arquivoDaArte(k.n, rarity)}`];
}

/** Faíscas de cada raridade: azul nas comuns, rosa e dourado nas raras. */
export const RARITY_COLORS: Record<Rarity, string[]> = {
  c: [FX_COR.marca, FX_COR.neutro],
  r: [FX_COR.marca, FX_COR.marca, FX_COR.bom],
  sr: [FX_COR.festa, FX_COR.marca],
  ur: [FX_COR.raro, FX_COR.festa, FX_COR.marca],
};
