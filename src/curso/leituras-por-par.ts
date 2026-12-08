/**
 * Uma carta de leitura por par kanji e leitura (`k:人:ひと#reading`, `cartaDaLeitura` em motor.ts).
 *
 * - **Migração:** os saves de antes têm só a carta do kanji (`k:人#reading`), uma para todas as
 *   leituras. Cada par já ensinado (`leiturasVistas`) que ainda não tem carta ganha uma: cópia da
 *   carta do kanji (ninguém perde o que já tinha firmado); quando o kanji tem duas leituras ou mais,
 *   a carta só dizia que uma delas saía, então cada par vence espalhado (no máximo 20 por dia) até o
 *   vencimento do kanji, para cada leitura ser conferida. É idempotente; roda ao abrir o site.
 * - **Espelho:** a carta do kanji continua existindo para os jogos e para a furigana dos Ajustes
 *   (`jaLe`), e a resposta da carta do par vale para ela com a mesma nota (antes, sempre "bom"),
 *   menos no kanji de várias leituras quando isso o derrubaria ou contaria antes da hora (`espelharLeitura`).
 */
import { UNIDADES } from '../content/curso';
import { review, State, type CardState, type Outcome } from '../core/srs';
import { diasDasSabidas } from './sabida';
import { cartaDaLeitura, itemDoKanji, leiturasVistas, type CursoSave } from './motor';

const DO_PAR = /^k:(.+):[^:#]+#reading$/u;

/** A carta do kanji que acompanha a do par: `k:人:ひと#reading` → `k:人#reading`. */
export function cartaDoKanjiDoPar(chave: string): string | null {
  const m = DO_PAR.exec(chave);
  return m ? `k:${m[1]}#reading` : null;
}

/**
 * As leituras que entraram no curso depois das cartas por par (29/11/2026), com a hora em que
 * chegaram ao site. Elas nunca existiram nos saves de carta única: a migração não pode dá-las como
 * vistas. Até a terceira rodada da auditoria, dava: `leiturasVistas` conta toda leitura de unidade
 * vencida, e o par novo nascia como cópia firme da carta do kanji (話 = はなし com 30 dias, 先 = さき
 * com 59). Com a carta já criada, a parte pendente que ensinaria a leitura nunca vinha.
 */
const NA_V13 = Date.parse('2026-12-03T16:55:00-03:00');
const NA_V15 = Date.parse('2026-12-04T13:55:00-03:00');
const NA_V17 = Date.parse('2026-12-05T04:57:00-03:00');
/** A v18 (P1-M4): leituras que vieram para antes do último terço do A2. */
const NA_V18 = Date.parse('2026-12-07T23:00:00-03:00');
export const LEITURAS_DEPOIS_DO_PAR: Readonly<Record<string, number>> = Object.fromEntries([
  ...['小:しょう', '話:わ', '会:あ', '行:おこな', '火:ひ', '上:じょう', '高:こう', '分:わ', '聞:ぶん', '生:う', '口:くち', '港:みなと', '口:こう', '上:あ', '安:あん'].map((p) => [`k:${p}#reading`, NA_V13]),
  ...['兄:きょう', '空:す', '入:い', '弟:だい', '大:たい', '西:せい', '下:か', '回:まわ', '月:つき', '先:さき', '話:はなし', '着:き', '止:や', '建:たて', '開:ひら', '運:うん', '動:どう', '手:しゅ', '生:い', '下:さ', '小:こ', '写:うつ'].map((p) => [`k:${p}#reading`, NA_V15]),
  ...['時:とき', '上:うわ', '真:ま', '屋:おく', '多:た', '足:た', '品:ひん', '物:ぶつ', '間:ま', '使:し', '海:かい', '道:どう', '体:たい', '別:わか'].map((p) => [`k:${p}#reading`, NA_V17]),
  ...['書:しょ', '読:どく', '切:せつ', '兄:あに', '兄:にい', '弟:おとうと'].map((p) => [`k:${p}#reading`, NA_V18]),
]);

/** O kanji já tem carta de algum par: o save já passou pela migração, e par novo dele é leitura nova. */
const temPar = (cards: Readonly<Record<string, CardState>>, kanji: string): boolean => {
  const prefixo = `k:${kanji}:`;
  for (const c in cards) if (c.startsWith(prefixo)) return true;
  return false;
};

/**
 * Desfaz a cópia que a migração fez de leitura nova (`LEITURAS_DEPOIS_DO_PAR`): a carta do par cuja
 * última notícia (a última resposta, ou o nascimento da carta nunca respondida) é de antes de a
 * leitura existir não veio de ensino. Sem ela, a parte pendente traz o cartão da leitura.
 */
export function desfazerLeiturasCopiadas(cards: Record<string, CardState>): number {
  let n = 0;
  for (const [par, chegou] of Object.entries(LEITURAS_DEPOIS_DO_PAR)) {
    const c = cards[par];
    if (!c) continue;
    const desde = c.last_review ?? c.due;
    if (desde < chegou) {
      delete cards[par];
      n++;
    }
  }
  return n;
}

export function migrarLeiturasPorPar(cards: Record<string, CardState>, save: CursoSave, agora = Date.now()): number {
  desfazerLeiturasCopiadas(cards);
  const vistas = leiturasVistas(save);
  const novos: { par: string; doKanji: CardState; k: string }[] = [];
  const jaMigrados = new Set<string>();
  for (const u of UNIDADES) for (const k of u.kanji) if (!jaMigrados.has(k.k) && temPar(cards, k.k)) jaMigrados.add(k.k);
  for (const u of UNIDADES)
    for (const k of u.kanji) {
      const par = cartaDaLeitura(k);
      const doKanji = cards[`k:${k.k}#reading`];
      if (cards[par] || !doKanji || jaMigrados.has(k.k) || par in LEITURAS_DEPOIS_DO_PAR || !vistas.has(itemDoKanji(k).id) || novos.some((x) => x.par === par)) continue;
      novos.push({ par, doKanji, k: k.k });
    }
  const leituras = new Map<string, number>();
  for (const x of novos) leituras.set(x.k, (leituras.get(x.k) ?? 0) + 1);
  const varias = novos.filter((x) => (leituras.get(x.k) ?? 0) > 1).map((x) => x.par);
  const dias = diasDasSabidas(cards, varias, agora);
  for (const x of novos) {
    const d = dias.get(x.par);
    // Kanji de várias leituras: o par guarda a firmeza da carta do kanji e vence até o vencimento
    // dela, espalhado (no máximo 20 por dia), para cada leitura ser conferida. Antes o par nascia
    // "difícil", com estabilidade de 1 ou 2 dias: quem já lia 人 bem voltava a vê-lo como novo.
    cards[x.par] = d === undefined ? { ...x.doKanji } : { ...x.doKanji, due: Math.min(Math.max(x.doKanji.due, agora + DIA), agora + d * DIA) };
  }
  return novos.length;
}

const DIA = 86_400_000;

/** As cartas dos outros pares do mesmo kanji. */
function outrosPares(cards: Readonly<Record<string, CardState>>, chave: string): CardState[] {
  const m = DO_PAR.exec(chave);
  if (!m) return [];
  const prefixo = `k:${m[1]}:`;
  const out: CardState[] = [];
  for (const [k, c] of Object.entries(cards)) if (k !== chave && k.startsWith(prefixo) && k.endsWith('#reading')) out.push(c);
  return out;
}

/** Firme: em revisão, aguentando pelo menos uma semana. */
const firme = (c: CardState): boolean => c.state === State.Review && c.stability >= 7;

/**
 * Depois de uma resposta na carta do par, a do kanji recebe a mesma resposta, com a mesma nota (se
 * existe). No kanji de várias leituras, a carta do kanji quer dizer "lê este kanji", então:
 * - o erro numa leitura não a derruba enquanto outra leitura do kanji está firme;
 * - o acerto antes de ela vencer não conta de novo: cada par dava uma revisão antes da hora, e o
 *   kanji de várias leituras firmava mais devagar que o de uma só.
 * Antes, errar じん levava o 人 inteiro de volta ao começo (auditoria de retenção, B8 e M9).
 */
export function espelharLeitura(cards: Record<string, CardState>, chave: string, outcome: Outcome, now: number): void {
  const doKanji = cartaDoKanjiDoPar(chave);
  const c = doKanji ? cards[doKanji] : undefined;
  if (!doKanji || !c) return;
  const outros = outrosPares(cards, chave);
  if (outros.length > 0 && c.state === State.Review) {
    if (!outcome.correct && outros.some(firme)) return;
    if (outcome.correct && c.due > now) return;
  }
  cards[doKanji] = review(c, outcome, now);
}
