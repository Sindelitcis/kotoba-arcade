/**
 * Completar e ditado, a partir dos exemplos de gramática (exemplos.ts):
 * - completar: a frase com uma peça de gramática (partícula, です...) apagada e quatro opções;
 * - ditado: a frase só no áudio; a pessoa escreve em kana (no site, digitando em romaji).
 *
 * As opções erradas só usam o que já foi apresentado até a unidade, e nunca uma peça que também
 * caberia ali (は, が e も, por exemplo, se trocam em muitas frases). A tradução aparece junto e
 * desfaz o resto (電車で行きます é ir de trem; 電車が行きます, o trem que vai).
 */
import { GRAMATICA, palavrasDa, UNIDADES, type Unidade } from '../content/curso';
import { GRAMATICA_EM_KANA } from '../content/curso/exemplos';
import { kataToHira } from '../core/kana';
import { comAlgarismos, comContador, grafiasDe, semGrafiaDeOutroSentido } from './grafias';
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
  /** Contraste (に×へ×で, は×が): as que ficam certas (に e へ no destino) e o porquê. */
  certas?: string[];
  porque?: string;
}

/** As peças que valem na lacuna: a do exemplo e, no contraste, as outras certas. */
export const certasDa = (l: Lacuna): readonly string[] => l.certas ?? [l.resposta.t];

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
    // No começo do curso quase toda peça está no grupo do fim da frase: aí a tradução decide entre
    // です, か e じゃありません (o "não" e o "?" do português), e elas viram erradas umas das outras.
    if (podem.length < 2) podem.push(...fimQueATraducaoDecide(e, p.t, conhecidas).filter((x) => !podem.includes(x)));
    // Primeiro as da mesma classe; só no começo do curso, quando ainda há poucas, completa com outras.
    const erradas = [...shuffle(rng, podem.filter((x) => classeDaPeca(x) === classe)), ...shuffle(rng, podem.filter((x) => classeDaPeca(x) !== classe))].slice(0, 3);
    if (erradas.length < 2) continue;
    return { exemplo: e, antes: e.pecas.slice(0, i), resposta: p, depois: e.pecas.slice(i + 1), opcoes: shuffle(rng, [p.t, ...erradas]) };
  }
  return null;
}

/** O fim da frase que a tradução separa: afirmação, pergunta (?) e negação (não). */
const FIM_PELA_TRADUCAO = ['です', 'か', 'じゃありません', 'ではありません'] as const;

/**
 * As erradas do fim da frase que a tradução desfaz: com "não" no português, です e か estão erradas;
 * com "?", です e じゃありません; sem nenhum dos dois, か e じゃありません. Sem isto, a lacuna da a1-01
 * era sempre は (avaliação cega de 08/12/2026: 6 de 6 no completar).
 */
export function fimQueATraducaoDecide(e: Exemplo, resposta: string, conhecidas: ReadonlySet<string>): string[] {
  if (!(FIM_PELA_TRADUCAO as readonly string[]).includes(resposta)) return [];
  const nega = /(^|[^\p{L}])não([^\p{L}]|$)/iu.test(e.pt);
  const pergunta = e.pt.includes('?');
  const certa = (x: string) => (x === 'か' ? pergunta : x === 'です' ? !nega && !pergunta : nega);
  if (!certa(resposta)) return [];
  // Uma só das negativas (じゃ e では são a mesma), e nada que já esteja na frase.
  const negativa = conhecidas.has('じゃありません') ? 'じゃありません' : 'ではありません';
  return ['です', 'か', negativa].filter((x) => x !== resposta && conhecidas.has(x) && !certa(x) && !e.pecas.some((q) => q.t === x));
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
  // A peça que ainda não foi resposta vai na frente: com は em toda frase, eram 6 lacunas de は.
  const ainda = () => new Set([...conhecidas].filter((x) => !out.some((l) => l.resposta.t === x)));
  for (let i = 0; out.length < max && porPonto.some((xs) => i < xs.length); i++)
    for (const xs of porPonto) {
      const e = xs[i];
      if (!e || out.length >= max) continue;
      const l = lacunaDo(e, rng, conhecidas, ainda());
      if (l) out.push(l);
    }
  return out;
}

/* ───────── Contraste depois da a1-09 ───────── */

const PERGUNTA: ReadonlySet<string> = new Set(['だれ', 'どなた', 'なに', 'なん', '何', 'どれ', 'どこ', 'いつ', 'どちら', 'どっち']);
const VAI_PARA: ReadonlySet<string> = new Set(['行く', 'いく', '来る', 'くる', '帰る', 'かえる', 'もどる', '戻る']);
const ESTA_EM: ReadonlySet<string> = new Set(['いる', 'ある', '住む', 'すむ']);
/** Verbos de passar por um lugar: com eles o lugar leva を (公園をさんぽする), e o contraste confundiria.
 * Kanji só como o conteúdo escreve: palavra com kanji fora dele pede furigana e fonte novas. */
const PASSA_POR: ReadonlySet<string> = new Set(['さんぽする', '散歩', 'あるく', '歩く', 'はしる', '走る', 'わたる', 'とおる', '通る', 'でる', '出る', 'およぐ', '泳ぐ']);
const EXISTENCIA = /^(い|あり)(ます|ません|ました|ませんでした)$/u;
const TEMPO_MARCADO = /(時|分|曜日|ようび|[一二三四五六七八九十]月)$/u;
const FAMILIA_LUGAR = ['に', 'へ', 'で', 'を'] as const;
const FAMILIA_ASSUNTO = ['は', 'が', 'を', 'に'] as const;

/** A unidade em que は × が foi ensinado em contraste: depois dela, o completar volta a cobrar. */
export const CONTRASTE_DESDE = 'a1-09';

const nome = (p: Peca | undefined): boolean => !!p && !p.base && !GRAMATICA_EM_KANA.has(p.t) && p.t !== '、';

/**
 * A lacuna de contraste da frase, se ela tem um caso claro: に de estar, de hora ou de destino; へ de
 * destino; で de ação; が depois de palavra de pergunta; は antes de "palavra de pergunta + です".
 * Os outros usos (に de 会う, de あげる...) ficam de fora: lá へ ou で às vezes também se dizem. As
 * quatro opções são da mesma família (に, へ, で, を ou は, が, を, に), e a tradução fica na tela.
 */
export function lacunaDeContraste(e: Exemplo, rng: Rng, conhecidas = gramaticaAte(e.unidade.ordem)): Lacuna | null {
  const casos: { i: number; certas: string[]; porque: string; familia: readonly string[] }[] = [];
  e.pecas.forEach((p, i) => {
    const antes = e.pecas[i - 1];
    const depois = e.pecas[i + 1];
    if (!antes || !depois || depois.t === '、' || depois.t === 'は' || depois.t === 'も') return;
    const j = e.pecas.findIndex((q, k) => k > i && (q.base || EXISTENCIA.test(q.t)));
    const verbo = e.pecas[j];
    // Entre a partícula e o verbo, outra de lugar (兄に日本へ来てほしい) ou um "passar por" (さんぽ):
    // a lacuna seria de outra coisa, ou を também caberia.
    const meio = j < 0 ? [] : e.pecas.slice(i + 1, j);
    const limpo = !meio.some((q) => ['に', 'へ', 'で'].includes(q.t) || PASSA_POR.has(q.t) || PASSA_POR.has(`${q.t}する`)) && depois.t !== 'いい';
    const base = verbo && limpo ? (verbo.base ?? (verbo.t.startsWith('あ') ? 'ある' : 'いる')) : undefined;
    if (p.t === 'が' && PERGUNTA.has(antes.t)) casos.push({ i, certas: ['が'], porque: 'Logo depois da palavra de pergunta (だれ, 何, どれ, どこ) vem が, não は: o foco está nela. O assunto, antes dela, é que leva は (あの人は だれですか).', familia: FAMILIA_ASSUNTO });
    if (p.t === 'は' && nome(antes) && PERGUNTA.has(depois.t) && /^(です|でした|だ)$/u.test(e.pecas[i + 2]?.t ?? ''))
      casos.push({ i, certas: ['は'], porque: 'O assunto vem com は, e a pergunta vem depois dele: 〜はどこですか.', familia: FAMILIA_ASSUNTO });
    if (!nome(antes) || !base) return;
    if (p.t === 'で' && !PASSA_POR.has(base)) casos.push({ i, certas: ['で'], porque: 'で marca onde a ação acontece, ou com o quê ela é feita.', familia: FAMILIA_LUGAR });
    if (p.t === 'へ') casos.push({ i, certas: ['へ', 'に'], porque: 'Para onde se vai: へ ou に, as duas servem.', familia: FAMILIA_LUGAR });
    if (p.t === 'に') {
      if (TEMPO_MARCADO.test(antes.t)) casos.push({ i, certas: ['に'], porque: 'Hora, dia da semana e mês marcados levam に.', familia: FAMILIA_LUGAR });
      else if (VAI_PARA.has(base)) casos.push({ i, certas: ['に', 'へ'], porque: 'Para onde se vai: に ou へ, as duas servem.', familia: FAMILIA_LUGAR });
      else if (ESTA_EM.has(base)) casos.push({ i, certas: ['に'], porque: 'Estar, existir e morar (います, あります, 住む) levam o lugar com に.', familia: FAMILIA_LUGAR });
    }
  });
  for (const c of shuffle(rng, casos)) {
    const certas = [...c.certas, ...(e.tambem ?? []).filter((x) => c.familia.includes(x) && !c.certas.includes(x))];
    const opcoes = c.familia.filter((x) => certas.includes(x) || conhecidas.has(x));
    if (opcoes.length < 4) continue;
    const p = e.pecas[c.i]!;
    return { exemplo: e, antes: e.pecas.slice(0, c.i), resposta: p, depois: e.pecas.slice(c.i + 1), opcoes: shuffle(rng, opcoes), certas: certas.filter((x) => opcoes.includes(x)), porque: c.porque };
  }
  return null;
}

/**
 * Até `max` lacunas de contraste para a unidade (uma de lugar e uma de は × が, quando há): primeiro
 * das frases dela, depois das anteriores desde a a1-08 (revisão espaçada do contraste). Antes da
 * a1-09 e depois, nada: era só nas partes de contraste da a1-08 e da a1-09, e nunca mais.
 */
export function contrastesDa(u: Unidade, rng: Rng, max = 2): Lacuna[] {
  const desde = UNIDADES.find((x) => x.id === CONTRASTE_DESDE)?.ordem ?? Infinity;
  if (u.ordem <= desde || u.revisao) return [];
  const conhecidas = gramaticaAte(u.ordem);
  const anteriores = UNIDADES.filter((x) => x.ordem >= desde - 1 && x.ordem < u.ordem && !x.revisao).flatMap(exemplosDaUnidade);
  const out: Lacuna[] = [];
  const familias = new Set<string>();
  for (const e of [...shuffle(rng, exemplosDaUnidade(u)), ...shuffle(rng, anteriores)]) {
    if (out.length >= max) break;
    const l = lacunaDeContraste(e, rng, conhecidas);
    if (!l) continue;
    const f = l.resposta.t === 'は' || l.resposta.t === 'が' ? 'assunto' : 'lugar';
    if (familias.has(f)) continue;
    familias.add(f);
    out.push(l);
  }
  return out;
}

/** O completar da unidade: as lacunas de gramática e, depois da a1-09, duas de contraste no meio, seis ao todo. */
export function completarDa(u: Unidade, rng: Rng, max = 6): Lacuna[] {
  const cs = contrastesDa(u, rng);
  const ls = lacunasDa(u, rng, max - cs.length);
  return [...ls.slice(0, 2), ...cs.slice(0, 1), ...ls.slice(2, 4), ...cs.slice(1), ...ls.slice(4)];
}

/** As frases do ditado: as mais curtas da unidade (ditado longo cansa e não ensina mais). */
export function ditadoDa(u: Unidade, max = 6): Exemplo[] {
  return [...exemplosDaUnidade(u)].sort((a, b) => a.kana.length - b.kana.length || a.jp.localeCompare(b.jp)).slice(0, max);
}

/* ───────── Conferir o que foi digitado ───────── */

const PONTUACAO = /[\s、。，．,.？?！!「」『』・〜～]/gu;

/** A vogal de cada kana, para o ー (コーヒー digitado como こおひい). */
const VOGAL = new Map<string, string>();
for (const [v, ks] of [
  ['あ', 'あかさたなはまやらわがざだばぱぁゃゎ'],
  ['い', 'いきしちにひみりぎじぢびぴぃ'],
  ['う', 'うくすつぬふむゆるぐずづぶぷぅゅゔ'],
  ['え', 'えけせてねへめれげぜでべぺぇ'],
  ['お', 'おこそとのほもよろをごぞどぼぽぉょ'],
] as const)
  for (const k of ks) VOGAL.set(k, v);

/**
 * Para comparar: katakana como hiragana (o romaji só dá hiragana), sem pontuação nem espaço, e o ー
 * como a vogal de antes (ラーメン e らあめん são a mesma coisa digitada). Kanji fica como está.
 */
export function normalizar(s: string): string {
  let out = '';
  // Algarismo de largura cheia (９) é o mesmo que o comum (9): o teclado japonês põe os dois.
  const t = kataToHira(s).replace(/[０-９]/gu, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0));
  for (const c of t.replace(PONTUACAO, '')) out += c === 'ー' ? (VOGAL.get(out.slice(-1)) ?? c) : c;
  return out;
}

/** Um jeito de escrever uma peça: como no exemplo (com kanji), em kana, ou a partícula como se fala. */
export interface Escrita {
  t: string;
  /** A partícula escrita como se fala (わ por は): vale, mas a tela avisa como se escreve. */
  falada?: string;
}

/** Cada vaga da frase com os jeitos que valem; a vaga com `''` pode ficar vazia. */
export type Molde = readonly (readonly Escrita[])[];

const SOM_DA_PARTICULA: Readonly<Record<string, string>> = { は: 'わ', へ: 'え', を: 'お' };

/** Os jeitos de escrever a peça: com kanji ou em kana (o teclado japonês converte, o romaji não). */
/** A gramática que o curso escreve em kana e o kanji da mesma palavra. */
const KANJI_DA_GRAMATICA: Readonly<Record<string, string>> = { とき: '時', ところ: '所', ほう: '方', こと: '事', あいだ: '間', ほど: '程', はず: '筈', ため: '為' };

export function escritasDa(p: { t: string; kana: string; base?: string }): Escrita[] {
  const out: Escrita[] = [];
  // Com kanji, em kana, com outra grafia que o teclado japonês põe (だいがく → 大学, `grafias.ts`) e
  // com o número em algarismos (九時 → 9時). A gramática em kana fica só em kana: は não vira 葉.
  const outras = GRAMATICA_EM_KANA.has(p.t) ? [] : [...grafiasDe(p.t, p.base), comAlgarismos(p.t) ?? '', ...comContador(p.t)];
  for (const t of [normalizar(p.t), normalizar(p.kana), ...outras.map(normalizar)]) if (t && !out.some((x) => x.t === t)) out.push({ t });
  // A gramática em kana que o teclado japonês põe em kanji (ひまな時は, 飲んだ方がいい, 夏休みの間に,
  // 帰った所です): é a mesma palavra, e a frase certa dava errado (quinta rodada da auditoria).
  const kanji = KANJI_DA_GRAMATICA[p.t];
  if (kanji) out.push({ t: kanji });
  // じゃありません e ではありません são a mesma negativa (a regra ja-arimasen ensina as duas): antes o
  // corretor recusava a troca em todas as frases do curso (avaliação cega de 08/12/2026).
  const negativa = /^(じゃ|では)(ありません(でした)?)$/u.exec(p.t);
  if (negativa) out.push({ t: `${negativa[1] === 'じゃ' ? 'では' : 'じゃ'}${negativa[2]}` });
  const som = SOM_DA_PARTICULA[p.t];
  if (som) out.push({ t: som, falada: p.t });
  return out;
}

/** O molde de uma frase: uma vaga por peça, na ordem dela. */
export const moldeDe = (pecas: readonly { t: string; kana: string; base?: string }[]): Escrita[][] => pecas.filter((p) => normalizar(p.t) !== '').map((p) => semGrafiaDeOutroSentido(escritasDa(p), p, pecas));

export interface Conferencia {
  /** As partículas escritas como se falam (は escrita わ), para o aviso. */
  faladas: string[];
  /** As palavras em katakana que vieram em hiragana (こーひー por コーヒー): valem, com aviso. */
  katakana?: string[];
  /** Veio com わたしは (ou わたしの) que o modelo deixa de fora: vale, com aviso. */
  quemFala?: boolean;
}

/**
 * As palavras em katakana da frase que a pessoa escreveu de outro jeito (em hiragana: o romaji só dá
 * hiragana). Valem, mas a tela avisa como se escrevem (quarta rodada da auditoria, 05/12/2026).
 */
export function katakanaEmHiragana(digitado: string, pecas: readonly { t: string }[]): string[] {
  const d = digitado.replace(/[\s　]/gu, '');
  const modelo = pecas.map((p) => p.t).join('');
  const vezes = (em: string, t: string) => em.split(t).length - 1;
  // O katakana de dentro da peça também conta: ブラジル em ブラジル人 (ぶらじるじん passava sem aviso,
  // avaliação cega de 08/12/2026). Pela contagem: em ざいりゅうカードというカード, a segunda カード em
  // hiragana também avisa.
  const trechos = pecas.flatMap((p) => p.t.match(/[ァ-ヺ][ァ-ヺー・]*/gu) ?? []);
  return [...new Set(trechos.filter((t) => vezes(d, t) < vezes(modelo, t)))];
}

/** A palavra sozinha com katakana digitada em hiragana: o aviso (vale, mas se escreve em katakana). */
export function avisoDoKatakana(digitado: string, jp: string): string {
  return avisoDasFaladas({ faladas: [], katakana: katakanaEmHiragana(digitado, [{ t: jp }]) });
}

/**
 * O texto digitado cabe no molde? Cada vaga aceita qualquer um dos seus jeitos, então kanji e kana
 * se misturam como o teclado japonês deixar (学生 ou がくせい, 食べます ou たべます). Devolve `null`
 * se não cabe; se cabe, as partículas escritas como se fala (o caminho com menos delas).
 */
export function casar(digitado: string, molde: Molde): Conferencia | null {
  const d = normalizar(digitado);
  if (d.length === 0) return null;
  let estados = new Map<number, string[]>([[0, []]]);
  for (const vaga of molde) {
    const prox = new Map<number, string[]>();
    for (const [pos, faladas] of estados)
      for (const e of vaga) {
        if (!d.startsWith(e.t, pos)) continue;
        const f = e.falada ? [...faladas, e.falada] : faladas;
        const n = pos + e.t.length;
        const ja = prox.get(n);
        if (!ja || f.length < ja.length) prox.set(n, f);
      }
    if (prox.size === 0) return null;
    estados = prox;
  }
  const f = estados.get(d.length);
  return f ? { faladas: f } : null;
}

/**
 * O ditado: vale a frase como no exemplo, com kanji ou em kana (peça por peça), e a partícula como
 * se fala (わ, え, お), com aviso. Antes só o som contava: わたしは学生です, digitada com o teclado
 * japonês que a tela sugere, dava errado.
 */
export function conferirDitado(digitado: string, e: Exemplo): Conferencia | null {
  const c = casar(digitado, moldeDe(e.pecas));
  if (!c) return null;
  const k = katakanaEmHiragana(digitado, e.pecas);
  return k.length > 0 ? { ...c, katakana: k } : c;
}

export const confereDitado = (digitado: string, e: Exemplo): boolean => conferirDitado(digitado, e) !== null;

/**
 * As outras leituras que o cartão da palavra declara: "Também se lê にっぽん" (日本), "Também existe
 * しち" (七). Valem na palavra sozinha e na frase. A avaliação cega de 08/12/2026 achou o cartão
 * dizendo que にっぽん vale e o corretor recusando.
 */
const LEITURAS_DO_CARTAO = /[Tt]ambém (?:se lê|existe) ([ぁ-ゖ]+)/gu;
/** Só na palavra sozinha: "vira なん" (何 é なに, mas o cartão ensina なん também). Na frase, depende do som de depois. */
const LEITURA_QUE_VIRA = /[Vv]ira ([ぁ-ゖ]+)/gu;
/** Sinônimo que o curso ensina no lugar da palavra: ええ é o "sim" mais solto e vale onde se pede はい. */
const SINONIMOS: Readonly<Record<string, readonly string[]>> = { はい: ['ええ'] };

const doCartao = new Map<string, { frase: string[]; sozinha: string[] }>();
for (const u of UNIDADES)
  for (const p of palavrasDa(u)) {
    const chave = `${p.jp}|${p.kana}`;
    if (doCartao.has(chave)) continue;
    const frase = [...(p.nota ?? '').matchAll(LEITURAS_DO_CARTAO)].map((m) => m[1]!).filter((k) => k !== p.kana);
    const sozinha = [...frase, ...[...(p.nota ?? '').matchAll(LEITURA_QUE_VIRA)].map((m) => m[1]!).filter((k) => k !== p.kana)];
    if (sozinha.length > 0) doCartao.set(chave, { frase, sozinha });
  }

/** O que o cartão da palavra (`jp` lida `kana`) declara que também vale; `sozinha` é a palavra solta, não na frase. */
export function outrasDoCartao(jp: string, kana: string, sozinha: boolean): string[] {
  const c = doCartao.get(`${jp}|${kana}`);
  return [...((sozinha ? c?.sozinha : c?.frase) ?? []), ...(SINONIMOS[jp] ?? [])];
}

/** A palavra digitada bate com o kana dela ou com a escrita com kanji (`jp`), sem ligar para katakana nem pontuação. */
export function confereKana(digitado: string, kana: string, jp?: string): boolean {
  const d = normalizar(digitado);
  if (d.length === 0) return false;
  if (escritasDa({ t: jp ?? kana, kana }).some((e) => e.t === d)) return true;
  return outrasDoCartao(jp ?? kana, kana, true).some((x) => normalizar(x) === d);
}

/** Quantas trocas de letra (inserir, tirar, trocar) levam de `a` a `b`. */
export function distancia(a: string, b: string): number {
  const xs = [...a];
  const ys = [...b];
  let antes = ys.map((_, j) => j + 1);
  antes.unshift(0);
  for (let i = 1; i <= xs.length; i++) {
    const agora = [i];
    for (let j = 1; j <= ys.length; j++) agora[j] = Math.min(antes[j]! + 1, agora[j - 1]! + 1, antes[j - 1]! + (xs[i - 1] === ys[j - 1] ? 0 : 1));
    antes = agora;
  }
  return antes[ys.length]!;
}

/**
 * A resposta errada chegou perto de alguma das certas (uma peça, uma partícula, um kana trocado)?
 * Só aí a tela diz "Quase". Antes dizia "Quase" para qualquer coisa, até わたしわがくせいです no
 * lugar de だれですか (avaliação cega de 08/12/2026). Tudo comparado em kana normalizado.
 */
export function chegouPerto(dada: string, certas: readonly string[]): boolean {
  const d = normalizar(dada);
  if (!d) return false;
  return certas.some((c) => {
    const n = normalizar(c);
    return distancia(d, n) <= Math.max(2, Math.ceil([...n].length * 0.25));
  });
}

/** O aviso de quando a partícula foi escrita como se fala: vale, mas a escrita é outra. */
export function avisoDasFaladas(c: Conferencia | null): string {
  if (!c) return '';
  let out = '';
  const ps = [...new Set(c.faladas)];
  if (ps.length > 0) out += ` Só um detalhe: a partícula se escreve ${ps.map((p) => `${p} (soa ${SOM_DA_PARTICULA[p]})`).join(' e ')}.`;
  const k = c.katakana ?? [];
  if (k.length > 0) out += ` ${k.join(' e ')} se ${k.length > 1 ? 'escrevem' : 'escreve'} em katakana.`;
  if (c.quemFala) out += ' わたしは pode sair: em japonês quase sempre se deixa de fora.';
  return out;
}
