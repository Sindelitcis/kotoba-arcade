/**
 * O texto da professora na tela: negrito com **, quebras de linha, japonês com `lang="ja"` e a
 * leitura do jeito que a persona escreve, 学生(がくせい), vira furigana (ruby) em cima do kanji.
 * Nada de HTML vindo de fora: tudo vira texto ou elemento montado aqui.
 */
import type { ComponentChildren } from 'preact';
import { partesFurigana } from '../core/Furigana';

/** Um pedaço do texto: português, japonês solto, ou japonês com a leitura dada. */
export type Pedaco = { pt: string } | { jp: string; leitura?: string };

const JP = '\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}ー々〆ヶ、。・「」！？';
const KANJI = /[\p{Script=Han}々〆ヶ]/u;
const SO_KANA = /^[\p{Script=Hiragana}\p{Script=Katakana}ー・\s]+$/u;
/** Um trecho em japonês, com a leitura entre parênteses logo depois (normais ou japoneses). */
const TRECHO = new RegExp(`([${JP}]+)(?:[(（]([^()（）]+)[)）])?`, 'gu');

export function pedacosDe(linha: string): Pedaco[] {
  const out: Pedaco[] = [];
  let i = 0;
  for (const m of linha.matchAll(TRECHO)) {
    const ini = m.index ?? 0;
    if (ini > i) out.push({ pt: linha.slice(i, ini) });
    const jp = m[1] as string;
    const leitura = m[2]?.trim();
    // Só é leitura se for kana e o trecho tiver kanji; senão os parênteses voltam para o texto.
    if (leitura && KANJI.test(jp) && SO_KANA.test(leitura)) {
      const l = leitura.replace(/\s/g, '');
      // O trecho pode trazer kana e pontuação antes do kanji (o kana que sobrou da palavra anterior): a leitura é
      // só do pedaço que começa no kanji, a não ser que ela comece com esse kana (お茶(おちゃ)).
      const k = jp.search(KANJI);
      const antes = jp.slice(0, k);
      const soKana = antes.replace(/[^\p{Script=Hiragana}\p{Script=Katakana}ー]/gu, '');
      if (k > 0 && !(soKana && antes === soKana && l.startsWith(soKana))) {
        out.push({ jp: antes });
        out.push({ jp: jp.slice(k), leitura: l });
      } else out.push({ jp, leitura: l });
    } else {
      out.push({ jp });
      if (m[2] !== undefined) out.push({ pt: m[0].slice(jp.length) });
    }
    i = ini + m[0].length;
  }
  if (i < linha.length) out.push({ pt: linha.slice(i) });
  return out;
}

function Japones({ jp, leitura }: { jp: string; leitura?: string }) {
  if (!leitura) return <span lang="ja">{jp}</span>;
  const partes = partesFurigana(jp, leitura);
  // Alinhou: furigana só em cima do kanji. Não alinhou: a leitura inteira em cima do trecho.
  const alinhou = partes.every((p) => !KANJI.test(p.t) || !!p.r);
  return (
    <span lang="ja">
      {alinhou ? (
        partes.map((p, k) =>
          p.r ? (
            <ruby key={k}>
              {p.t}
              <rt>{p.r}</rt>
            </ruby>
          ) : (
            p.t
          ),
        )
      ) : (
        <ruby>
          {jp}
          <rt>{leitura}</rt>
        </ruby>
      )}
    </span>
  );
}

function Linha({ linha }: { linha: string }) {
  const out: ComponentChildren[] = [];
  linha.split(/(\*\*[^*]+\*\*)/g).forEach((p, j) => {
    const negrito = p.startsWith('**') && p.endsWith('**') && p.length > 4;
    const corpo = negrito ? p.slice(2, -2) : p;
    const filhos = pedacosDe(corpo).map((x, k) => ('pt' in x ? x.pt : <Japones key={k} jp={x.jp} leitura={x.leitura} />));
    out.push(negrito ? <b key={j}>{filhos}</b> : <span key={j}>{filhos}</span>);
  });
  return <p>{out}</p>;
}

export function TextoDaFuku({ texto }: { texto: string }) {
  return (
    <>
      {texto.split('\n').map((linha, i) => (
        <Linha key={i} linha={linha} />
      ))}
    </>
  );
}
