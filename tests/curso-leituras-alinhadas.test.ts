import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { UNIDADES, palavrasDa } from '../src/content/curso';
import type { Unidade } from '../src/content/curso/tipos';
import { dialogoDa, exemplosDaUnidade, leituraDa, usoDa } from '../src/curso/exemplos';
import { frasesDaEscuta } from '../src/curso/partes-novas';

// Segunda rodada da auditoria dos 5 pilares (04/12/2026): a lista fixa de 15 leituras deixava passar
// 話 como はなし, 運動, 大切, 回す, 開く e outras sem cartão. Aqui cada palavra com kanji (da lista de
// palavras, dos exemplos, do uso, do diálogo, da escuta e da leitura) é alinhada kanji por kanji com a
// leitura dela, e cada leitura precisa de um cartão até a unidade em que aparece.

const KANJIDIC = (JSON.parse(readFileSync(join(__dirname, '..', 'src', 'games', 'pecas', 'recorte.json'), 'utf8')) as {
  kanji: Record<string, { on?: string[]; kun?: string[] }>;
}).kanji;

const KAN = /[一-鿿々]/u;
const hira = (s: string) => s.replace(/[ァ-ヶ]/gu, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const DAK: Record<string, string> = { か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご', さ: 'ざ', し: 'じ', す: 'ず', せ: 'ぜ', そ: 'ぞ', た: 'だ', ち: 'ぢ', つ: 'づ', て: 'で', と: 'ど', は: 'ば', ひ: 'び', ふ: 'ぶ', へ: 'べ', ほ: 'ぼ' };
const HAN: Record<string, string> = { は: 'ぱ', ひ: 'ぴ', ふ: 'ぷ', へ: 'ぺ', ほ: 'ぽ' };

/** A leitura e o que ela vira junto de outro kanji: com os risquinhos (人 ひと → びと) ou com っ no fim (学 がく → がっ). */
function variantes(r: string): Set<string> {
  const out = new Set([r]);
  const c = r[0]!;
  if (DAK[c]) out.add(DAK[c] + r.slice(1));
  if (HAN[c]) out.add(HAN[c] + r.slice(1));
  if (c === 'ち') out.add('じ' + r.slice(1));
  if (c === 'つ') out.add('ず' + r.slice(1));
  for (const x of [...out]) if (/[つちくき]$/u.test(x) && x.length > 1) out.add(x.slice(0, -1) + 'っ');
  return out;
}

const cartoes = UNIDADES.flatMap((u) => u.kanji.map((k) => ({ k: k.k, r: hira(k.leitura), ordem: u.ordem })));

/** Leituras possíveis para o alinhamento: as dos cartões e as do KANJIDIC (sem a parte em kana). */
function leiturasPossiveis(k: string): Set<string> {
  const s = new Set(cartoes.filter((c) => c.k === k).map((c) => c.r));
  for (const x of [...(KANJIDIC[k]?.on ?? []), ...(KANJIDIC[k]?.kun ?? [])]) {
    const [a, ok] = hira(x).replace(/-/gu, '').split('.');
    if (a) s.add(a);
    if (a && ok) s.add(a + ok);
  }
  return s;
}

function alinhar(t: string, r: string): { k: string; r: string }[] | null {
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
const SEM_CARTAO = new Set([
  '一=ひと', '二=ふた', '三=みっ', '四=よ', '四=よっ', '四=し', '五=いつ', '六=むっ', '六=むい', '七=しち', '七=なの',
  '八=やっ', '八=よう', '九=く', '九=ここの', '十=じゅっ', '十=とお', '人=り', '日=か',
  '来=こ', '何=なん', '手=ず',
]);
/** Palavras de leitura especial, que não se dividem por kanji (a nota da palavra explica). */
const ESPECIAIS = new Set(['大人', '一日', '二日', '二十日', '時計', '切手', '大分']);

function palavrasComLeitura(u: Unidade): { t: string; kana: string }[] {
  const frases = [...exemplosDaUnidade(u), ...usoDa(u), ...(dialogoDa(u)?.falas ?? []), ...frasesDaEscuta(u), ...(leituraDa(u)?.frases ?? [])];
  return [
    ...palavrasDa(u).map((p) => ({ t: p.jp, kana: p.kana })),
    ...frases.flatMap((f) => (f.pecas ?? []).map((p) => ({ t: p.t, kana: p.kana }))),
  ].filter((x) => KAN.test(x.t) && x.kana);
}

describe('leituras de kanji', () => {
  it('cada kanji, na leitura em que aparece, tem cartão até a unidade (ou está na lista explicada)', () => {
    const faltas = new Set<string>();
    const semAlinhar = new Set<string>();
    for (const u of UNIDADES)
      for (const { t, kana } of palavrasComLeitura(u)) {
        if (ESPECIAIS.has(t)) continue;
        const a = alinhar(t, hira(kana));
        if (!a) {
          semAlinhar.add(`${u.id}: ${t} (${kana})`);
          continue;
        }
        for (const x of a) {
          if (SEM_CARTAO.has(`${x.k}=${x.r}`)) continue;
          const tem = cartoes.some((c) => c.k === x.k && c.ordem <= u.ordem && variantes(c.r).has(x.r));
          if (!tem) faltas.add(`${u.id}: ${x.k} ${x.r} em ${t}`);
        }
      }
    expect([...semAlinhar]).toEqual([]);
    expect([...faltas]).toEqual([]);
  });

  it('as palavras do N5 que só tinham sido vistas em kana voltam com kanji depois que ele é ensinado', () => {
    const comKanji = new Map<string, string>();
    for (const u of UNIDADES) for (const p of palavrasDa(u)) if (KAN.test(p.jp) && !comKanji.has(p.jp)) comKanji.set(p.jp, u.id);
    for (const w of ['大学', '電気', '時計', '上手', '毎朝', '兄弟', '着る', '自動車', '入れる', '先'])
      expect(comKanji.get(w), w).toBeDefined();
  });
});
