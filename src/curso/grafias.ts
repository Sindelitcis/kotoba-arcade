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

const chave = (t: string, base?: string): string => (base ? `${kataToHira(t)}|${base}` : kataToHira(t));

/**
 * As grafias com kanji de uma peça ou palavra escrita em kana (a de kanji já tem a dela). Com a base
 * do exemplo, só as da palavra dela: おきます de 起きる não aceita 置きます.
 */
export function grafiasDe(t: string, base?: string): readonly string[] {
  return GRAFIAS[chave(t, base)] ?? (base ? [] : GRAFIAS[chave(t)] ?? DE_TODAS_AS_BASES.get(kataToHira(t))) ?? [];
}

/** Sem a base, as grafias da peça em todas as palavras de que ela é (para quem não sabe a base). */
const DE_TODAS_AS_BASES = new Map<string, string[]>();
for (const [k, gs] of Object.entries(GRAFIAS)) {
  const t = k.split('|')[0]!;
  if (t === k) continue;
  DE_TODAS_AS_BASES.set(t, [...new Set([...(DE_TODAS_AS_BASES.get(t) ?? []), ...gs])].sort());
}

/** A peça já entrou na lista (o teste de cobertura pede que toda peça do curso tenha entrado). */
export const temGrafias = (t: string, base?: string): boolean => chave(t, base) in GRAFIAS;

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

/**
 * O número com o contador em kanji ou em algarismos: 一こ também vale 一個, 1個 e 1こ (o teclado põe
 * 個 sozinho). Auditoria dos 5 pilares, terceira rodada: パンを1個ください era recusada.
 */
export function comContador(t: string): string[] {
  const n = numeroNoComeco(t);
  if (!n) return [];
  const resto = t.slice(n.tamanho);
  if (!resto) return [];
  const numeros = [t.slice(0, n.tamanho), String(n.valor)];
  const contadores = [resto, ...grafiasDe(resto)];
  return numeros.flatMap((a) => contadores.map((b) => a + b)).filter((x) => x !== t);
}

/**
 * Idades que têm outra forma certa: vinte anos é はたち, mas にじゅっさい (二十歳, 20歳) também se
 * diz (a1.ts explica isso), e o Escrever recusava.
 */
const OUTRAS_FORMAS: Readonly<Record<string, readonly string[]>> = {
  はたち: ['にじゅっさい', 'にじっさい', '二十さい', '20さい', '20歳', '二十歳'],
};

export const outrasFormas = (t: string): readonly string[] => OUTRAS_FORMAS[kataToHira(t)] ?? [];
