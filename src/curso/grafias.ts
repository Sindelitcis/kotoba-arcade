/**
 * Outras grafias de uma palavra que o curso escreve em kana: as que o teclado japonês põe sozinho
 * (だいがく → 大学, あした → 明日, とって → 撮って). Sem elas, a frase digitada com o teclado japonês
 * dava errado, embora a tela diga "com ou sem kanji" (auditoria de prática, segunda rodada,
 * 03/12/2026: 14 de 46 respostas certas recusadas).
 *
 * A lista sai do JMdict (`npm run grafias`, `scripts/grafias.ts`): para cada peça em kana, as grafias
 * com kanji da palavra no sentido que o curso usa, conjugadas como a peça. Homófonos ficam de fora
 * (はし "hashi" aceita 箸, não 橋), pelo kanji que o curso usa ou pelo mapa `HOMOFONOS`.
 */
import dados from '../content/data/grafias.json';
import { kataToHira } from '../core/kana';

const GRAFIAS: Readonly<Record<string, readonly string[]>> = dados.grafias;

/** As grafias com kanji de uma peça ou palavra escrita em kana (a de kanji já tem a dela). */
export function grafiasDe(t: string): readonly string[] {
  return GRAFIAS[kataToHira(t)] ?? [];
}

/** A peça já entrou na lista (o teste de cobertura pede que toda peça do curso tenha entrado). */
export const temGrafias = (t: string): boolean => kataToHira(t) in GRAFIAS;

const DIGITO: Readonly<Record<string, number>> = { 〇: 0, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const ORDEM: Readonly<Record<string, number>> = { 十: 10, 百: 100, 千: 1000 };

/** O número em kanji do começo do texto (二十 → 20), com quantos caracteres ele ocupa. */
function numeroNoComeco(t: string): { valor: number; tamanho: number } | null {
  let total = 0;
  let atual = 0;
  let i = 0;
  for (; i < t.length; i++) {
    const c = t[i]!;
    if (c in DIGITO) atual = DIGITO[c]!;
    else if (c in ORDEM) {
      total += (atual || 1) * ORDEM[c]!;
      atual = 0;
    } else if (c === '万') {
      total = (total + atual) * 10000;
      atual = 0;
    } else break;
  }
  return i === 0 ? null : { valor: total + atual, tamanho: i };
}

/** A peça com o número em algarismos (九時 → 9時), como o teclado escreve horas e preços. */
export function comAlgarismos(t: string): string | null {
  const n = numeroNoComeco(t);
  return n ? `${n.valor}${t.slice(n.tamanho)}` : null;
}
