/**
 * A figura de uma palavra do curso, quando o site já tem uma (src/content/imagens.ts, as mesmas
 * da Memória e da Cena Viva). Vale a mesma escrita, ou o mesmo kana com o mesmo sentido: o kana
 * sozinho erraria (あめ é chuva no curso e bala na figura de 飴).
 */
import type { Palavra } from '../content/curso';
import { FIGURAS, type Figura } from '../content/imagens';

/** O primeiro sentido, sem detalhe: "chá (verde)" → "chá", "ouvir; perguntar" → "ouvir". */
export const primeiroSentido = (pt: string): string => (pt.split(/[,;/(]/)[0] ?? '').trim().toLowerCase();

/** Todos os sentidos, sem detalhe: "marmita, bentô" → ["marmita", "bentô"]. */
const sentidos = (pt: string): string[] =>
  pt
    .replace(/\([^)]*\)/g, '')
    .split(/[,;/]/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

const parecidos = (x: string, y: string) => x.length > 0 && y.length > 0 && (x.startsWith(y) || y.startsWith(x));
const mesmoSentido = (a: string, b: string) => sentidos(a).some((x) => sentidos(b).some((y) => parecidos(x, y)));

/** O お e o ご de educação não mudam a coisa: お水 é a figura de 水, おべんとう a de お弁当. */
const semEducacao = (kana: string) => kana.replace(/^[おご](?=.{2})/u, '');

/** A figura da palavra; `existe` diz se a imagem está no site (o padrão aceita qualquer uma). */
export function figuraDoCurso(p: Pick<Palavra, 'jp' | 'kana' | 'pt'>, existe: (img: string) => boolean = () => true): Figura | undefined {
  return (
    FIGURAS.find((f) => f.word.jp === p.jp && existe(f.img)) ??
    FIGURAS.find((f) => f.word.kana === p.kana && mesmoSentido(f.word.pt, p.pt) && existe(f.img)) ??
    FIGURAS.find((f) => semEducacao(f.word.kana) === semEducacao(p.kana) && mesmoSentido(f.word.pt, p.pt) && existe(f.img))
  );
}

/**
 * A palavra do curso que é outra palavra para a mesma coisa de uma figura do site: おまわりさん é o
 * policial, 駅 é o cenário da estação da Cena Viva (src/assets/lugares). Escrita do curso → imagem.
 */
export const MESMA_FIGURA: Readonly<Record<string, string>> = {
  男: 'otokonohito',
  女: 'onnanohito',
  おまわりさん: 'keisatsukan',
  けいかん: 'keisatsukan',
  じどうしゃ: 'kuruma-aka',
  しょうゆ: 'shoyu',
  ボールペン: 'pen',
  駅: 'eki',
  へや: 'heya',
  だいどころ: 'daidokoro',
  レストラン: 'resutoran',
  みち: 'michi',
  コンビニ: 'konbini',
  // a ação é a mesma, o curso só escreve de outro jeito (立つ, 乗る, 洗濯する...)
  たつ: 'tatsu',
  のる: 'noru',
  せんたく: 'sentaku',
  そうじ: 'souji',
  りょうり: 'ryouri',
  かける: 'denwasuru',
  ふる: 'ame-furu',
  はれる: 'hare',
  うち: 'ie',
  たてもの: 'birudingu',
  会社: 'jimusho',
  うわぎ: 'koto',
  おてあらい: 'toire',
  ペット: 'inu',
  せいと: 'gakusei',
};

/**
 * Figuras desenhadas só para o cartão do curso (estúdio: scripts/imagens/curso2, curso-gente e curso-acoes).
 * Não entram nos jogos: lugar, posição, hora do dia, cor, parente e ação que o jogo não usa.
 */
export const SO_NO_CURSO: Readonly<Record<string, string>> = {
  日本: 'nihon',
  ブラジル: 'burajiru',
  だいがく: 'daigaku',
  百円: 'hyakuen',
  レシート: 'reshiito',
  はがき: 'hagaki',
  あさごはん: 'asagohan',
  ひるごはん: 'hirugohan',
  ばんごはん: 'bangohan',
  食べもの: 'tabemono',
  飲みもの: 'nomimono',
  ぎゅうにく: 'gyuuniku',
  ぶたにく: 'butaniku',
  とりにく: 'toriniku',
  おふろ: 'ofuro',
  しんぶん: 'shinbun',
  ニュース: 'nyuusu',
  きっぷ: 'kippu',
  ちかてつ: 'chikatetsu',
  上: 'ue',
  下: 'shita',
  中: 'naka',
  まち: 'machi',
  こうさてん: 'kousaten',
  きょうしつ: 'kyoushitsu', クラス: 'kyoushitsu',
  どうぶつ: 'doubutsu',
  からい: 'karai',
  ふく: 'fuku', ようふく: 'fuku',
  えいがかん: 'eigakan', えいが: 'eigakan',
  としょかん: 'toshokan',
  ホテル: 'hoteru',
  きっさてん: 'kissaten',
  しょくどう: 'shokudou',
  たいしかん: 'taishikan',
  みせ: 'mise',
  げんかん: 'genkan',
  ろうか: 'rouka',
  ゴミ: 'gomi',
  おんがく: 'ongaku', うた: 'ongaku',
  スポーツ: 'supootsu',
  パーティー: 'paatii',
  たんじょうび: 'tanjoubi',
  そら: 'sora',
  いけ: 'ike',
  むら: 'mura',
  ひる: 'hiru',
  よる: 'yoru', ばん: 'yoru', こんばん: 'yoru',
  ゆうがた: 'yuugata',
  さく: 'saku',
  とぶ: 'tobu',
  なく: 'naku-inu',
  赤: 'iro-aka', 赤い: 'iro-aka',
  青: 'iro-ao', 青い: 'iro-ao',
  黒: 'iro-kuro', 黒い: 'iro-kuro',
  白: 'iro-shiro', 白い: 'iro-shiro',
  きいろ: 'iro-kiiro', きいろい: 'iro-kiiro',
  みどり: 'iro-midori',
  ちゃいろ: 'iro-chairo',
  色: 'iro', 何色: 'iro',
  父: 'chichi', お父さん: 'chichi',
  母: 'haha', お母さん: 'haha',
  あに: 'ani', おにいさん: 'ani',
  あね: 'ane', おねえさん: 'ane',
  おとうと: 'otouto',
  いもうと: 'imouto',
  おじさん: 'ojisan',
  おばさん: 'obasan',
  友だち: 'tomodachi',
  りょうしん: 'ryoushin',
  社長: 'shachou',
  りゅうがくせい: 'ryuugakusei',
  病気: 'byouki',
  かぜ: 'kaze',
  さむい: 'samui',
  こまる: 'komaru',
  かえる: 'kaeru',
  おりる: 'oriru',
  まつ: 'matsu',
  話す: 'hanasu',
  しめる: 'shimeru',
  つける: 'tsukeru',
  あびる: 'abiru',
  かう: 'kau-mono',
  かいもの: 'kaimono',
  会う: 'au',
  見せる: 'miseru',
  もつ: 'motsu',
  いれる: 'ireru',
  おく: 'oku',
  ひく: 'hiku-ropu',
  わたす: 'watasu',
  あげる: 'ageru',
  ならべる: 'naraberu',
  おしえる: 'oshieru',
  入る: 'hairu',
  出す: 'dasu',
  すう: 'suu',
  わたる: 'wataru',
  さす: 'sasu',
  はく: 'haku',
  かぶる: 'kaburu',
  さんぽ: 'sanpo',
  出かける: 'dekakeru',
  コピーする: 'kopii',
  しつもん: 'shitsumon',
};

/** A imagem da palavra no cartão do curso: a figura dela, ou a da mesma coisa, ou a feita só para o curso. */
export function imagemDoCurso(p: Pick<Palavra, 'jp' | 'kana' | 'pt'>, existe: (img: string) => boolean): string | undefined {
  for (const img of [MESMA_FIGURA[p.jp], SO_NO_CURSO[p.jp]]) if (img && existe(img)) return img;
  return figuraDoCurso(p, existe)?.img;
}
