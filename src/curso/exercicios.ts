/**
 * Completar e ditado, a partir dos exemplos de gramática (exemplos.ts):
 * - completar: a frase com uma peça de gramática (partícula, です...) apagada e quatro opções;
 * - ditado: a frase só no áudio; a pessoa escreve em kana (no site, digitando em romaji).
 *
 * As opções erradas só usam o que já foi apresentado até a unidade, e nunca uma peça que também
 * caberia ali (は, が e も, por exemplo, se trocam em muitas frases). A tradução aparece junto e
 * desfaz o resto (電車で行きます é ir de trem; 電車が行きます, o trem que vai).
 */
import { GRAMATICA, UNIDADES, type Unidade } from '../content/curso';
import { GRAMATICA_EM_KANA } from '../content/curso/exemplos';
import { kataToHira } from '../core/kana';
import { shuffle, type Rng } from '../core/rng';
import { exemplosDaUnidade, type Exemplo, type Peca } from './exemplos';

/** Peças que se trocam sem a frase ficar errada (ou quase): uma nunca é opção errada da outra. */
const PARECIDAS: readonly (readonly string[])[] = [
  // を também vira は (コーヒーは飲みます: o café, eu tomo).
  ['は', 'が', 'も', 'を'],
  ['に', 'へ'],
  ['と', 'や'],
  // O fim da frase: おいしいです e おいしいね estão os dois certos.
  ['か', 'よ', 'ね', 'です', 'でした', 'じゃありません', 'じゃありませんでした', 'ではありません', 'じゃない', 'だった', 'じゃなかった', 'だ', 'かな'],
  // Razão: 安いので e 安いし cabem os dois em muitas frases.
  ['ので', 'し'],
  // Suposição: o sentido muda pouco, e a frase fica certa com qualquer uma.
  ['かもしれません', 'でしょう', 'はず'],
  ['ようです', 'みたい', 'そうです', 'らしい'],
  // 東京より大きくない e 東京ほど大きくない estão os dois certos.
  ['より', 'ほど'],
  ['ため', 'ように'],
  ['という', 'って'],
  ['とき', 'あいだ', 'うちに'],
];

/**
 * Opção errada que ficaria certa no lugar: の no fim (安いの。), よ e ね no meio (あしたね、), e は ou
 * も no lugar de uma partícula de lugar (日本は行きたいです e 日本も行きたいです também se dizem).
 */
export function cabeAli(x: string, noFim: boolean, resposta: string): boolean {
  if (noFim) return x === 'の';
  if (['に', 'へ', 'で'].includes(resposta) && (x === 'は' || x === 'も')) return true;
  return x === 'よ' || x === 'ね';
}

/** Peças que não viram lacuna: a vírgula e o さん (não é o que a unidade ensina). */
const NAO_APAGA = new Set(['、', 'さん']);

/** As peças que se trocam com `t` (ele mesmo incluído). */
export const grupoDe = (t: string): readonly string[] => PARECIDAS.find((g) => g.includes(t)) ?? [t];

/**
 * A classe da peça: partícula no meio da frase, fim de frase, ligação entre partes. A errada sai da
 * mesma classe da certa: antes します e いけません apareciam no lugar de uma partícula, e ninguém marcava.
 */
const CLASSES: readonly ReadonlySet<string>[] = [
  new Set(['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'や', 'より', 'しか', 'ほど', 'ぐらい', 'までに']),
  new Set(['か', 'よ', 'ね', 'かな', 'だ', 'です', 'でした', 'じゃありません', 'じゃありませんでした', 'ではありません', 'じゃない', 'だった', 'じゃなかった', 'んです', 'でしょう', 'かもしれません', 'はず', 'ようです', 'みたい', 'そうです', 'らしい', 'ございます', 'でございます', 'なりました', 'します', 'しています', 'いけません']),
  new Set(['し', 'ので', 'のに', 'ため', 'ように', 'という', 'って', 'かどうか', 'なら', 'とき', 'あいだ', 'うちに', 'まま', 'ところ', 'ばかり', 'こと', 'ほう', 'な']),
];
export const classeDaPeca = (t: string): number => CLASSES.findIndex((c) => c.has(t));

/** As peças de gramática já apresentadas até a unidade (estão em algum exemplo dela ou de antes). */
const jaVistas = new Map<number, ReadonlySet<string>>();

export function gramaticaAte(ordem: number): ReadonlySet<string> {
  const pronta = jaVistas.get(ordem);
  if (pronta) return pronta;
  const s = new Set<string>();
  for (const u of UNIDADES) if (u.ordem <= ordem) for (const e of exemplosDaUnidade(u)) for (const p of e.pecas) if (GRAMATICA_EM_KANA.has(p.t) && !NAO_APAGA.has(p.t)) s.add(p.t);
  jaVistas.set(ordem, s);
  return s;
}

export interface Lacuna {
  exemplo: Exemplo;
  antes: Peca[];
  resposta: Peca;
  depois: Peca[];
  /** As quatro opções (ou menos, se ainda não há tantas), já embaralhadas; a certa entre elas. */
  opcoes: string[];
}

/** A frase com uma lacuna. `null` se ela não tem peça de gramática que dê para apagar. */
export function lacunaDo(e: Exemplo, rng: Rng, conhecidas = gramaticaAte(e.unidade.ordem), preferir?: ReadonlySet<string>): Lacuna | null {
  const candidatas = e.pecas.map((p, i) => ({ p, i })).filter(({ p }) => GRAMATICA_EM_KANA.has(p.t) && !NAO_APAGA.has(p.t));
  // Com `preferir`, a peça preferida vai na frente (a prova cobra a gramática da própria unidade).
  const ordem = shuffle(rng, candidatas);
  if (preferir) ordem.sort((a, b) => Number(preferir.has(b.p.t)) - Number(preferir.has(a.p.t)));
  for (const { p, i } of ordem) {
    const grupo = grupoDe(p.t);
    const noFim = i === e.pecas.length - 1;
    const classe = classeDaPeca(p.t);
    const podem = [...conhecidas].filter((x) => !grupo.includes(x) && !cabeAli(x, noFim, p.t) && !e.tambem?.includes(x) && !e.pecas.some((q) => q.t === x));
    // Primeiro as da mesma classe; só no começo do curso, quando ainda há poucas, completa com outras.
    const erradas = [...shuffle(rng, podem.filter((x) => classeDaPeca(x) === classe)), ...shuffle(rng, podem.filter((x) => classeDaPeca(x) !== classe))].slice(0, 3);
    if (erradas.length < 2) continue;
    return { exemplo: e, antes: e.pecas.slice(0, i), resposta: p, depois: e.pecas.slice(i + 1), opcoes: shuffle(rng, [p.t, ...erradas]) };
  }
  return null;
}

/**
 * As peças de gramática que o ponto ensina, tiradas do nome dele (`は marca o assunto` → は;
 * `A は B です` → は, です). Serve para a prova preferir a gramática da unidade e para o erro numa
 * lacuna abrir o cartão da peça apagada.
 */
export function pecasDoPonto(ponto: string): string[] {
  const ps = (GRAMATICA[ponto] ?? '').split(/[\s・、,+〜:]+/u).filter((t) => GRAMATICA_EM_KANA.has(t));
  return [...ps, ...(PECAS_A_MAIS[ponto] ?? []).filter((t) => !ps.includes(t))];
}

/** Pontos cujo nome cola a partícula na palavra (`〜がすき`): a peça que ele ensina vai aqui. */
const PECAS_A_MAIS: Readonly<Record<string, readonly string[]>> = { 'ga-suki': ['が'] };

/**
 * O ponto que ensina a peça, até a unidade de ordem `ordem`: o de nome mais curto entre os que
 * a trazem (は é do ponto "は marca o assunto", não do "A は B です").
 */
export function pontoDaPeca(peca: string, ordem: number): string | undefined {
  let melhor: { ponto: string; n: number } | undefined;
  for (const u of UNIDADES)
    if (u.ordem <= ordem)
      for (const g of u.gramatica) {
        const ps = pecasDoPonto(g);
        if (ps.includes(peca) && (!melhor || ps.length < melhor.n)) melhor = { ponto: g, n: ps.length };
      }
  return melhor?.ponto;
}

/**
 * As lacunas da unidade: uma por exemplo que tenha peça para apagar, no máximo `max`, uma de cada
 * ponto por vez. Com 4 a 6 exemplos por ponto, as 6 primeiras eram todas dos dois primeiros pontos.
 */
export function lacunasDa(u: Unidade, rng: Rng, max = 6): Lacuna[] {
  const conhecidas = gramaticaAte(u.ordem);
  const porPonto = u.gramatica.map((g) => exemplosDaUnidade({ ...u, gramatica: [g] }));
  const out: Lacuna[] = [];
  for (let i = 0; out.length < max && porPonto.some((xs) => i < xs.length); i++)
    for (const xs of porPonto) {
      const e = xs[i];
      if (!e || out.length >= max) continue;
      const l = lacunaDo(e, rng, conhecidas);
      if (l) out.push(l);
    }
  return out;
}

/** As frases do ditado: as mais curtas da unidade (ditado longo cansa e não ensina mais). */
export function ditadoDa(u: Unidade, max = 3): Exemplo[] {
  return [...exemplosDaUnidade(u)].sort((a, b) => a.kana.length - b.kana.length || a.jp.localeCompare(b.jp)).slice(0, max);
}

/** Só o som: sem pontuação nem espaço, katakana como hiragana, を como お. */
const soSom = (s: string) => kataToHira(s).replace(/[\s、。，．,.？?！!「」・]/gu, '').replace(/を/g, 'お');

/** O que a pessoa pode escrever: como se escreve (は, へ) ou como se fala (わ, え). */
export function respostasDoDitado(e: Exemplo): string[] {
  const escrita = soSom(e.kana);
  const falada = soSom(e.pecas.map((p) => (p.t === 'は' ? 'わ' : p.t === 'へ' ? 'え' : p.kana)).join(''));
  return escrita === falada ? [escrita] : [escrita, falada];
}

export function confereDitado(digitado: string, e: Exemplo): boolean {
  const d = soSom(digitado);
  return d.length > 0 && respostasDoDitado(e).includes(d);
}

/** A palavra digitada em kana bate com `kana`, só pelo som (katakana como hiragana, sem pontuação). */
export function confereKana(digitado: string, kana: string): boolean {
  const d = soSom(digitado);
  return d.length > 0 && d === soSom(kana);
}
