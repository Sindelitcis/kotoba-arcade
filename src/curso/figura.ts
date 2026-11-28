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
};

/** A imagem da palavra no cartão do curso: a figura dela, ou a da mesma coisa. */
export function imagemDoCurso(p: Pick<Palavra, 'jp' | 'kana' | 'pt'>, existe: (img: string) => boolean): string | undefined {
  const igual = MESMA_FIGURA[p.jp];
  if (igual && existe(igual)) return igual;
  return figuraDoCurso(p, existe)?.img;
}
