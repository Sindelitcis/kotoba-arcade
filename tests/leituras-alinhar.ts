/**
 * Alinhamento kanji por kanji de uma palavra com a leitura dela, e as listas de leituras e palavras
 * que ficam de fora com motivo. Usado por tests/curso-leituras-alinhadas.test.ts e
 * tests/curso-kanji-sem-volta.test.ts.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { UNIDADES } from '../src/content/curso';

export const KANJIDIC = (JSON.parse(readFileSync(join(__dirname, '..', 'src', 'games', 'pecas', 'recorte.json'), 'utf8')) as {
  kanji: Record<string, { on?: string[]; kun?: string[] }>;
}).kanji;

export const KAN = /[一-鿿々]/u;
export const hira = (s: string) => s.replace(/[ァ-ヶ]/gu, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
export const DAK: Record<string, string> = { か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご', さ: 'ざ', し: 'じ', す: 'ず', せ: 'ぜ', そ: 'ぞ', た: 'だ', ち: 'ぢ', つ: 'づ', て: 'で', と: 'ど', は: 'ば', ひ: 'び', ふ: 'ぶ', へ: 'べ', ほ: 'ぼ' };
export const HAN: Record<string, string> = { は: 'ぱ', ひ: 'ぴ', ふ: 'ぷ', へ: 'ぺ', ほ: 'ぽ' };

/** A leitura e o que ela vira junto de outro kanji: com os risquinhos (人 ひと → びと) ou com っ no fim (学 がく → がっ). */
export function variantes(r: string): Set<string> {
  const out = new Set([r]);
  const c = r[0]!;
  if (DAK[c]) out.add(DAK[c] + r.slice(1));
  if (HAN[c]) out.add(HAN[c] + r.slice(1));
  if (c === 'ち') out.add('じ' + r.slice(1));
  if (c === 'つ') out.add('ず' + r.slice(1));
  for (const x of [...out]) if (/[つちくき]$/u.test(x) && x.length > 1) out.add(x.slice(0, -1) + 'っ');
  return out;
}

export const cartoes = UNIDADES.flatMap((u) => u.kanji.map((k) => ({ k: k.k, r: hira(k.leitura), ordem: u.ordem })));

/** Leituras possíveis para o alinhamento: as dos cartões e as do KANJIDIC (sem a parte em kana). */
export function leiturasPossiveis(k: string): Set<string> {
  const s = new Set(cartoes.filter((c) => c.k === k).map((c) => c.r));
  for (const x of [...(KANJIDIC[k]?.on ?? []), ...(KANJIDIC[k]?.kun ?? [])]) {
    const [a, ok] = hira(x).replace(/-/gu, '').split('.');
    if (a) s.add(a);
    if (a && ok) s.add(a + ok);
  }
  return s;
}

export function alinhar(t: string, r: string): { k: string; r: string }[] | null {
  const res: { k: string; r: string }[] = [];
  const dfs = (i: number, j: number): boolean => {
    if (i === t.length) return j === r.length;
    const c = t[i]!;
    if (!KAN.test(c)) return hira(c) === r[j] && dfs(i + 1, j + 1);
    const k = c === '々' ? t[i - 1]! : c;
    const cands = new Set<string>();
    for (const l of leiturasPossiveis(k)) for (const v of variantes(l)) cands.add(v);
    for (const v of [...cands].sort((a, b) => b.length - a.length)) {
      if (!r.startsWith(v, j)) continue;
      res.push({ k, r: v });
      if (dfs(i + 1, j + v.length)) return true;
      res.pop();
    }
    return false;
  };
  return dfs(0, 0) ? res : null;
}

/**
 * Leituras sem cartão próprio, cada uma com o motivo:
 * - números e dias do mês: a contagem japonesa (ひとつ, ふたり, みっか) e as leituras de número
 *   (九 く, 四 よ, 七 しち, 十 じゅっ) são ensinadas nas notas e na gramática de contadores;
 * - 来 こ: as formas irregulares de 来る (こない, こられる) vêm na tabela de formas;
 * - 何 なん na a1-01: a nota da palavra 何 explica que vira なん antes de です; o cartão vem na a1-02;
 * - 上手 e 時計 são leituras especiais, ditas na nota da palavra.
 */
export const SEM_CARTAO = new Set([
  '一=ひと', '二=ふた', '三=みっ', '四=よ', '四=よっ', '四=し', '五=いつ', '六=むっ', '六=むい', '七=しち', '七=なの',
  '八=やっ', '八=よう', '九=く', '九=ここの', '十=じゅっ', '十=とお', '人=り', '日=か',
  '来=こ', '何=なん', '手=ず',
  // わたくし: o 私 da fala bem formal (telefonema da a2-08). A nota da palavra 私 na a2-08 explica.
  '私=わたくし',
]);
/** Palavras de leitura especial, que não se dividem por kanji (a nota da palavra explica). */
export const ESPECIAIS = new Set(['大人', '一日', '二日', '二十日', '時計', '切手', '大分', '今日', '今年', '明日', '明後日', '今朝', '下手']);

/** Palavras do dia a dia de leitura especial: valem quando os kanji dela já foram ensinados. */
export const ESPECIAIS_DO_DIA = new Set(['今日', '今年', '明日', '明後日', '今朝', '切手', '下手']);

/**
 * Palavras que se escrevem em kana no dia a dia, embora tenham kanji: o curso não as cobra em kanji.
 * Cumprimentos e expressões (こんにちは, ください, ただいま, いってきます), e as de kanji raro ou de outro
 * sentido (まるい 円い, おりる 下りる, おくれる 後れる, しまう 終う, おじさん 小父さん, なかなか 中々).
 */
export const EM_KANA = new Set([
  'こんにちは', 'おやすみなさい', 'ください', 'いってきます', 'いってらっしゃい', 'ただいま', 'おじさん', 'まるい', 'おりる', 'おくれる',
  'しまう', 'なかなか', 'したく', 'てつだう', 'てぶくろ', 'たいてい',
  // 間に合う: 合 não é ensinado.
  'まにあう',
  // 色々 pede o 々, que o curso não ensina como kanji; いろいろ em kana é tão comum quanto.
  'いろいろ',
]);


/** A grafia com kanji `g` (lida `kana`) já pode ser lida pelo aluno na unidade de ordem `ate`: cada kanji tem cartão com a leitura dela. */
export function grafiaEnsinada(g: string, kana: string, ate: number): boolean {
  if (ESPECIAIS_DO_DIA.has(g)) return [...g].filter((c) => KAN.test(c)).every((c) => cartoes.some((x) => x.k === c && x.ordem <= ate));
  const a = alinhar(g, hira(kana));
  return !!a && a.every((x) => SEM_CARTAO.has(`${x.k}=${x.r}`) || cartoes.some((c) => c.k === x.k && c.ordem <= ate && variantes(c.r).has(x.r)));
}
