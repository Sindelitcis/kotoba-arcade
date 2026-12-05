/**
 * As palavras do curso de que `npm run grafias` busca as outras grafias: cada peça escrita só em kana
 * (fora a gramática em kana) e cada palavra do vocabulário escrita em kana, com o lema (a forma de
 * dicionário, em kana) e a âncora do sentido. Fica fora de `grafias.ts` para a tela não carregar os
 * exemplos à toa.
 */
import { palavrasDa, UNIDADES } from '../content/curso';
import { GRAMATICA_EM_KANA } from '../content/curso/exemplos';
import { kataToHira } from '../core/kana';
import { exemplosDaUnidade } from './exemplos';

export interface EntradaDeGrafia {
  /** A peça (ou a palavra), em hiragana: é a chave em grafias.json. */
  t: string;
  /** O kana da forma de dicionário (たべる); vazio quando só a âncora sabe (o gerador acha). */
  lema: string;
  /** O kanji do sentido: o que o curso usa (行く) ou o do mapa de homófonos. Vazio: o gerador decide. */
  ancoras: string[];
  /** A base da peça no exemplo (起きる para おきます): separa おきます de 起きる da de 置く. */
  base?: string;
}

/**
 * A chave em grafias.json: a peça em hiragana e, quando o exemplo diz de que palavra ela é, a base.
 * Sem a base, おきます de 起きる aceitava 置きます (auditoria dos 5 pilares, terceira rodada).
 */
export const chaveDeGrafia = (t: string, base?: string): string => (base ? `${kataToHira(t)}|${base}` : kataToHira(t));

/**
 * Palavras que o curso escreve em kana e que têm homófono na lista do JLPT: o kanji de cada sentido
 * que o curso usa. Sem isto, はし aceitaria 橋 por "hashi" e かぜ aceitaria 風 por "resfriado".
 */
export const HOMOFONOS: Readonly<Record<string, readonly string[]>> = {
  // A lista do JLPT escreve estas em kana (o gerador as deixaria sem kanji) ou com outro sentido.
  あなた: ['貴方'],
  うち: ['家'],
  つける: ['付ける', '点ける'],
  こ: ['個'],
  ばん: ['晩'],
  はし: ['箸'],
  よる: ['夜'],
  かえる: ['帰る'],
  おりる: ['降りる', '下りる'],
  つく: ['着く'],
  とまる: ['止まる'],
  やさしい: ['優しい', '易しい'],
  はやい: ['早い', '速い'],
  ふく: ['服'],
  きる: ['着る'],
  しめる: ['閉める'],
  おく: ['置く'],
  ひく: ['引く'],
  いる: ['要る'],
  かみ: ['紙'],
  とる: ['撮る', '取る'],
  あく: ['開く', '空く'],
  かい: ['階'],
  かぜ: ['風邪'],
  は: ['歯'],
  あつい: ['暑い', '熱い'],
  はる: ['春'],
  はな: ['花'],
  なく: ['鳴く', '泣く'],
  なおる: ['治る', '直る'],
  たずねる: ['訪ねる'],
  しゅうかん: ['習慣'],
  なくなる: ['無くなる'],
  へん: ['変'],
};

/**
 * Grafias que o JMdict dá para a leitura mas são de outra palavra ou de outro sentido: つま com 夫 ou
 * 端 não é "esposa", むすこ com 息 não é "filho", 始めて é "começar", não "pela primeira vez", e 二十
 * sozinho é o número, não "vinte anos" (auditoria dos 5 pilares, terceira rodada, 04/12/2026).
 */
export const GRAFIAS_DE_OUTRA: Readonly<Record<string, readonly string[]>> = {
  つま: ['夫', '端'],
  むすこ: ['息'],
  はじめて: ['始めて'],
  はじめまして: ['始めまして'],
  はたち: ['二十'],
  // 偽客 é a "sakura" de golpe (o cliente falso), não a cerejeira (sexta rodada, 05/12/2026).
  さくら: ['偽客'],
};

const KANJI = /[\u4e00-\u9fff\u3005]/u;
const temHiragana = (s: string) => /[ぁ-ゖ]/u.test(s);
// Palavra em katakana (クラス, ボタン) não tem kanji: a de mesma leitura é outra (暮す, 牡丹).
const temKatakana = (s: string) => /[ァ-ヺ]/u.test(s);

export function entradasDasGrafias(): EntradaDeGrafia[] {
  // Palavra do curso com kanji, pela leitura e pela escrita (あめ → 雨, 行く → いく).
  const leitura = new Map<string, string>();
  const comKanji = new Map<string, Set<string>>();
  for (const u of UNIDADES)
    for (const p of palavrasDa(u)) {
      if (!leitura.has(p.jp)) leitura.set(p.jp, kataToHira(p.kana));
      if (KANJI.test(p.jp)) {
        const k = kataToHira(p.kana);
        if (!comKanji.has(k)) comKanji.set(k, new Set());
        comKanji.get(k)!.add(p.jp);
      }
    }
  const ancorasDe = (lema: string): string[] => {
    const h = HOMOFONOS[lema];
    if (h) return [...h];
    const c = comKanji.get(lema);
    return c && c.size === 1 ? [...c] : [];
  };
  const out = new Map<string, EntradaDeGrafia>();
  const por = (t: string, lema: string, ancoras: string[], base?: string) => {
    if (temKatakana(t)) return;
    const e: EntradaDeGrafia = { t, lema: kataToHira(lema), ancoras, ...(base ? { base } : {}) };
    if (!KANJI.test(e.t) && temHiragana(e.t)) out.set(`${e.t} ${e.lema} ${ancoras.join(',')} ${base ?? ''}`, e);
  };
  for (const u of UNIDADES) {
    for (const p of palavrasDa(u)) if (!KANJI.test(p.jp)) por(p.jp, p.kana, ancorasDe(kataToHira(p.kana)));
    for (const e of exemplosDaUnidade(u))
      for (const p of e.pecas) {
        if (GRAMATICA_EM_KANA.has(p.t) || p.t === '、') continue;
        if (!p.base) por(p.t, p.kana, ancorasDe(kataToHira(p.kana)));
        else if (KANJI.test(p.base)) por(p.t, leitura.get(p.base) ?? '', [p.base], p.base);
        else por(p.t, p.base, ancorasDe(kataToHira(p.base)), p.base);
      }
  }
  return [...out.values()].sort((a, b) => a.t.localeCompare(b.t) || a.lema.localeCompare(b.lema));
}
