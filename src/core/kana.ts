/** Conversão entre romaji (Hepburn, com tolerância a kunrei) e kana. */

const ROWS: [string, string][] = [
  ['a', 'あ'], ['i', 'い'], ['u', 'う'], ['e', 'え'], ['o', 'お'],
  ['ka', 'か'], ['ki', 'き'], ['ku', 'く'], ['ke', 'け'], ['ko', 'こ'],
  ['sa', 'さ'], ['shi', 'し'], ['su', 'す'], ['se', 'せ'], ['so', 'そ'],
  ['ta', 'た'], ['chi', 'ち'], ['tsu', 'つ'], ['te', 'て'], ['to', 'と'],
  ['na', 'な'], ['ni', 'に'], ['nu', 'ぬ'], ['ne', 'ね'], ['no', 'の'],
  ['ha', 'は'], ['hi', 'ひ'], ['fu', 'ふ'], ['he', 'へ'], ['ho', 'ほ'],
  ['ma', 'ま'], ['mi', 'み'], ['mu', 'む'], ['me', 'め'], ['mo', 'も'],
  ['ya', 'や'], ['yu', 'ゆ'], ['yo', 'よ'],
  ['ra', 'ら'], ['ri', 'り'], ['ru', 'る'], ['re', 'れ'], ['ro', 'ろ'],
  ['wa', 'わ'], ['wo', 'を'], ['n', 'ん'],
  ['ga', 'が'], ['gi', 'ぎ'], ['gu', 'ぐ'], ['ge', 'げ'], ['go', 'ご'],
  ['za', 'ざ'], ['ji', 'じ'], ['zu', 'ず'], ['ze', 'ぜ'], ['zo', 'ぞ'],
  ['da', 'だ'], ['de', 'で'], ['do', 'ど'],
  ['ba', 'ば'], ['bi', 'び'], ['bu', 'ぶ'], ['be', 'べ'], ['bo', 'ぼ'],
  ['pa', 'ぱ'], ['pi', 'ぴ'], ['pu', 'ぷ'], ['pe', 'ぺ'], ['po', 'ぽ'],
  ['kya', 'きゃ'], ['kyu', 'きゅ'], ['kyo', 'きょ'],
  ['sha', 'しゃ'], ['shu', 'しゅ'], ['sho', 'しょ'],
  ['cha', 'ちゃ'], ['chu', 'ちゅ'], ['cho', 'ちょ'],
  ['nya', 'にゃ'], ['nyu', 'にゅ'], ['nyo', 'にょ'],
  ['hya', 'ひゃ'], ['hyu', 'ひゅ'], ['hyo', 'ひょ'],
  ['mya', 'みゃ'], ['myu', 'みゅ'], ['myo', 'みょ'],
  ['rya', 'りゃ'], ['ryu', 'りゅ'], ['ryo', 'りょ'],
  ['gya', 'ぎゃ'], ['gyu', 'ぎゅ'], ['gyo', 'ぎょ'],
  ['ja', 'じゃ'], ['ju', 'じゅ'], ['jo', 'じょ'],
  ['bya', 'びゃ'], ['byu', 'びゅ'], ['byo', 'びょ'],
  ['pya', 'ぴゃ'], ['pyu', 'ぴゅ'], ['pyo', 'ぴょ'],
];

/** Grafias alternativas que o jogador pode digitar (kunrei e teclado). */
const ALIASES: [string, string][] = [
  ['si', 'し'], ['ti', 'ち'], ['tu', 'つ'], ['hu', 'ふ'], ['zi', 'じ'], ['o', 'を'],
  ['di', 'ぢ'], ['du', 'づ'], ['dzu', 'づ'],
  ['sya', 'しゃ'], ['syu', 'しゅ'], ['syo', 'しょ'],
  ['tya', 'ちゃ'], ['tyu', 'ちゅ'], ['tyo', 'ちょ'],
  ['zya', 'じゃ'], ['zyu', 'じゅ'], ['zyo', 'じょ'],
  ['jya', 'じゃ'], ['jyu', 'じゅ'], ['jyo', 'じょ'],
];

/** Sons de palavras estrangeiras (ファイル, パーティー, シェフ). Ficam fora da tabela de kana do Kana Beat. */
const ESTRANGEIRAS: [string, string][] = [
  ['fa', 'ふぁ'], ['fi', 'ふぃ'], ['fe', 'ふぇ'], ['fo', 'ふぉ'],
  ['ti', 'てぃ'], ['di', 'でぃ'], ['tu', 'とぅ'], ['du', 'どぅ'],
  ['she', 'しぇ'], ['je', 'じぇ'], ['che', 'ちぇ'],
  ['wi', 'うぃ'], ['we', 'うぇ'], ['wo', 'うぉ'],
  ['va', 'ゔぁ'], ['vi', 'ゔぃ'], ['vu', 'ゔ'], ['ve', 'ゔぇ'], ['vo', 'ゔぉ'],
];
/** ti, di, tu, du e wo digitados continuam sendo ち, ぢ, つ, づ e を. */
const SO_LEITURA = new Set(['ti', 'di', 'tu', 'du', 'wo']);

const TO_KANA = new Map<string, string>();
for (const [r, k] of ALIASES) if (r !== 'o') TO_KANA.set(r, k);
for (const [r, k] of ESTRANGEIRAS) if (!SO_LEITURA.has(r)) TO_KANA.set(r, k);
for (const [r, k] of ROWS) TO_KANA.set(r, k);

const TO_ROMAJI = new Map<string, string>();
for (const [r, k] of ESTRANGEIRAS) TO_ROMAJI.set(k, r);
for (const [r, k] of ROWS) TO_ROMAJI.set(k, r);
TO_ROMAJI.set('ぢ', 'ji');
TO_ROMAJI.set('づ', 'zu');

const VOWELS = 'aiueo';

/** Tabela de kana básicos (46 + dakuten + combinações), na ordem de estudo. */
export const KANA_TABLE: readonly { romaji: string; hira: string; kata: string }[] = ROWS.map(([romaji, hira]) => ({
  romaji,
  hira,
  kata: hiraToKata(hira),
}));

export function kataToHira(s: string): string {
  return s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

export function hiraToKata(s: string): string {
  return s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
}

/** Letras e números de largura dupla (Ａ, ４) viram os comuns. */
export function toHalfWidth(s: string): string {
  return s.replace(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/　/g, ' ');
}

export function isKana(s: string): boolean {
  return s.length > 0 && /^[ぁ-ゖァ-ヺー]+$/.test(s);
}

export function hasKanji(s: string): boolean {
  return /[一-鿿々]/.test(s);
}

/**
 * O hífen depois de vogal é a vogal longa, como no teclado japonês (ke-ki → けーき); depois de
 * consoante ele só separa, como o apóstrofo (kin-youbi → きんようび, shin-ya → しんや). Antes ele
 * virava sempre ー, e kin-youbi dava きんーようび (auditoria dos 5 pilares, rodada 6, pilar 1, M9).
 */
function tracos(s: string): string {
  return s.replace(/-/g, (_, i: number) => (VOWELS.includes(s[i - 1] ?? '') ? 'ー' : "'"));
}

/**
 * "kin'youbi" → きんようび, "issho ni" → いっしょに, "shucchou" → しゅっちょう.
 * Com `imeNn`, "nn" sempre vira só ん, como no teclado japonês (kinnyoubi → きんようび).
 * O traço é a vogal longa, como no teclado japonês: "ke-ki" → けーき, que confere com ケーキ. Antes
 * ele sumia, e "ke-ki" virava けき (auditoria de prática, segunda rodada, 03/12/2026).
 */
export function romajiToHiragana(input: string, imeNn = false): string {
  const s = tracos(toHalfWidth(input).toLowerCase().replace(/[\s.]/g, ''));
  let out = '';
  let i = 0;
  while (i < s.length) {
    const c = s[i] as string;
    const next = s[i + 1];
    if (c === "'") {
      i++;
      continue;
    }
    if (c === 'n') {
      if (next === undefined || next === "'") {
        out += 'ん';
        i++;
        continue;
      }
      if (next === 'n') {
        // "nn" antes de vogal é ん + な行 (sannin); antes de consoante ou no fim é só ん
        out += 'ん';
        const after = s[i + 2];
        i += !imeNn && after !== undefined && (VOWELS.includes(after) || after === 'y') ? 1 : 2;
        continue;
      }
      if (!VOWELS.includes(next) && next !== 'y') {
        out += 'ん';
        i++;
        continue;
      }
    }
    // Hepburn tradicional: m antes de b, p e m é ん (shimbun, tempura, sampo).
    if (c === 'm' && (next === 'b' || next === 'p' || next === 'm')) {
      out += 'ん';
      i++;
      continue;
    }
    // consoante dobrada vira っ (kitte, gakkou, shucchou, matcha)
    if (next !== undefined && /[a-z]/.test(c) && !VOWELS.includes(c) && c !== 'n' && (c === next || (c === 't' && next === 'c'))) {
      out += 'っ';
      i++;
      continue;
    }
    let matched = false;
    for (const len of [3, 2, 1]) {
      const kana = TO_KANA.get(s.slice(i, i + len));
      if (kana) {
        out += kana;
        i += len;
        matched = true;
        break;
      }
    }
    if (!matched) {
      out += c;
      i++;
    }
  }
  return out;
}

/** O kana de uma sílaba, do jeito de costume (o n antes de vogal, zu, ji, ti, di, tu, du e wo têm outros). */
function silaba(s: string, i: number): [string, number] {
  const c = s[i] as string;
  const next = s[i + 1];
  if (c === 'm' && (next === 'b' || next === 'p' || next === 'm')) return ['ん', 1];
  if (next !== undefined && /[a-z]/.test(c) && !VOWELS.includes(c) && c !== 'n' && (c === next || (c === 't' && next === 'c'))) return ['っ', 1];
  for (const len of [3, 2, 1]) {
    const kana = i + len <= s.length ? TO_KANA.get(s.slice(i, i + len)) : undefined;
    if (kana) return [kana, len];
  }
  return [c, 1];
}

/**
 * As escolhas de um trecho sem espaço: cada uma é [kana, quanto anda, é o jeito de costume?]. O n
 * antes de vogal ou de y é な行 (Hepburn: kinen pode ser きねん) ou ん (きんえん, kin'en sem apóstrofo);
 * o "nn" antes de vogal é ん mais な行 (Hepburn: sannin) ou um ん só (teclado japonês: kinnyoubi).
 */
function escolhas(s: string, i: number): [string, number, boolean][] {
  const c = s[i] as string;
  const next = s[i + 1];
  if (c === "'") return [['', 1, true]];
  if (c === 'n') {
    const vem = (x: string | undefined) => x !== undefined && (VOWELS.includes(x) || x === 'y');
    if (next === 'n') return vem(s[i + 2]) ? [['ん', 1, true], ['ん', 2, false]] : [['ん', 2, true]];
    if (vem(next)) {
      const [k, len] = silaba(s, i);
      return [[k, len, true], ['ん', 1, false]];
    }
    return [['ん', 1, true]];
  }
  const [k, len] = silaba(s, i);
  // ti, di, tu, du e wo: ち, ぢ, つ, づ e を, ou os sons de palavra estrangeira (パーティー, ウォーター).
  const dois = s.slice(i, i + 2);
  if (len === 2 && SO_LEITURA.has(dois)) {
    const estrangeira = ESTRANGEIRAS.find(([r]) => r === dois)?.[1];
    if (estrangeira) return [[k, 2, true], [estrangeira, 2, false]];
  }
  // No Hepburn, づ é zu e ぢ é ji (つづく, かたづける, こづつみ).
  if (len === 2 && dois === 'zu') return [[k, 2, true], ['づ', 2, false]];
  if (len === 2 && dois === 'ji') return [[k, 2, true], ['ぢ', 2, false]];
  // E o は do fim de こんにちは e こんばんは se escreve wa (konnichiwa).
  if (len === 2 && dois === 'wa' && i + 2 === s.length) return [[k, 2, true], ['は', 2, false]];
  // では do Hepburn colado no resto: dewaarimasen, dewanai (avaliação cega de 08/12/2026).
  if (len === 2 && dois === 'wa' && s.slice(i - 2, i) === 'de' && /^(a|n)/u.test(s.slice(i + 2))) return [[k, 2, true], ['は', 2, false]];
  return [[k, len, true]];
}

/** As leituras de um trecho com exatamente `desvios` escolhas fora do costume. */
function leiturasDoTrecho(s: string, desvios: number, limite: number, memo: Map<string, string[]>, i = 0): string[] {
  if (i >= s.length) return desvios === 0 ? [''] : [];
  const chave = `${i}:${desvios}`;
  const ja = memo.get(chave);
  if (ja) return ja;
  const out: string[] = [];
  for (const [k, len, costume] of escolhas(s, i)) {
    const resto = desvios - (costume ? 0 : 1);
    if (resto < 0) continue;
    for (const r of leiturasDoTrecho(s, resto, limite, memo, i + len)) {
      if (out.length >= limite) break;
      out.push(k + r);
    }
  }
  memo.set(chave, out);
  return out;
}

/**
 * Todos os kana que o romaji digitado pode ser, o de costume primeiro e depois os com menos escolhas
 * fora dele. Quem digita em Hepburn escreve "konnichiwa", "minna" e "kinen" (きんえん); quem usa o
 * jeito do teclado japonês, "kinnyoubi" e "minnna". O espaço separa as palavras ("san no" é さんの).
 * Antes havia uma leitura só, e "konnichiwa" virava こんいちわ (auditoria dos 5 pilares, rodada 5).
 */
export function leiturasDoRomaji(input: string, limite = 512): string[] {
  const trechos = toHalfWidth(input).toLowerCase().split(/[\s.]+/).map(tracos).filter(Boolean);
  const porTrecho = trechos.map((t) => {
    const out: string[] = [];
    for (let d = 0; out.length < limite && d <= t.length; d++)
      for (const r of leiturasDoTrecho(t, d, limite, new Map())) if (out.length < limite && !out.includes(r)) out.push(r);
    return out;
  });
  // O de costume de cada trecho primeiro; os outros, trecho a trecho.
  let out = [''];
  for (const ls of porTrecho) {
    const prox: string[] = [];
    for (const l of ls) for (const o of out) if (prox.length < limite) prox.push(o + l);
    out = prox;
  }
  return [...new Set(out)];
}

/**
 * O romaji digitado em kana. Com `vale`, a primeira leitura possível que a conferência aceita (kinen
 * é きんえん se a resposta é きんえん); sem nenhuma, a de costume, que é a que a tela mostra.
 */
export function lerRomaji(input: string, vale?: (kana: string) => boolean): string {
  const ls = leiturasDoRomaji(input);
  return (vale ? ls.find(vale) : undefined) ?? ls[0] ?? '';
}

/** きんようび → kin'youbi (Hepburn). Aceita katakana. */
export function kanaToRomaji(input: string): string {
  const s = kataToHira(input);
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const two = TO_ROMAJI.get(s.slice(i, i + 2));
    if (two) {
      out += two;
      i++;
      continue;
    }
    const c = s[i] as string;
    if (c === 'っ') {
      const nextRomaji = TO_ROMAJI.get(s.slice(i + 1, i + 3)) ?? TO_ROMAJI.get(s[i + 1] ?? '');
      if (nextRomaji) out += nextRomaji.startsWith('ch') ? 't' : (nextRomaji[0] as string);
      continue;
    }
    if (c === 'ー') {
      out += out.slice(-1);
      continue;
    }
    if (c === 'ん') {
      const nextRomaji = TO_ROMAJI.get(s[i + 1] ?? '');
      out += nextRomaji && (VOWELS.includes(nextRomaji[0] as string) || nextRomaji[0] === 'y') ? "n'" : 'n';
      continue;
    }
    out += TO_ROMAJI.get(c) ?? c;
  }
  return out;
}

/** Qualquer coisa que o jogador digitar (romaji, hiragana, katakana) vira hiragana. */
export function toReadingKey(input: string): string {
  const s = kataToHira(toHalfWidth(input).trim());
  return romajiToHiragana(s).replace(/[\s。、.,!?！？]/g, '');
}

function collapseLong(kana: string): string {
  // おう/おお → お, うう → う, えい/ええ → え, ああ → あ, いい → い; ー some
  const romaji = kanaToRomaji(kana.replace(/ー/g, '')).replace(/'/g, '');
  return romaji.replace(/ou/g, 'o').replace(/ei/g, 'e').replace(/([aiueo])\1+/g, '$1');
}

export type ReadingMatch = 'exact' | 'close' | 'wrong';

/**
 * Compara a leitura digitada com a esperada (em kana).
 * 'close' = só errou o tamanho da vogal (kyu por kyuu): vale, mas a tela avisa.
 */
export function compareReading(input: string, expectedKana: string): ReadingMatch {
  const given = toReadingKey(input);
  const expected = toReadingKey(expectedKana);
  if (!given) return 'wrong';
  if (given === expected) return 'exact';
  const typed = toHalfWidth(input).toLowerCase().replace(/[\s\-.']/g, '');
  if (/^[a-z]+$/.test(typed)) {
    // Quem digita em romaji costuma escrever "kinyoubi" (sem apóstrofo) ou "kinnyoubi" (teclado japonês).
    if (typed === kanaToRomaji(expected).replace(/'/g, '')) return 'exact';
    if (romajiToHiragana(typed, true) === expected) return 'exact';
  }
  if (collapseLong(given) === collapseLong(expected)) return 'close';
  return 'wrong';
}

/** Compara texto em português sem ligar para acento, maiúscula ou espaço sobrando. */
export function normalizePt(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/* ───────── Digitação letra a letra (jogos de ritmo) ───────── */

const SPELLINGS = new Map<string, string[]>();
for (const [r, k] of [...ROWS, ...ALIASES, ...ESTRANGEIRAS]) {
  if (r === 'o' && k === 'を') continue;
  const list = SPELLINGS.get(k) ?? [];
  if (!list.includes(r)) list.push(r);
  SPELLINGS.set(k, list);
}

/**
 * Quebra uma leitura em kana nas unidades que o jogador digita, cada uma com
 * as grafias aceitas (Hepburn, kunrei, teclado japonês).
 */
export function typingUnits(kana: string): string[][] {
  const s = kataToHira(kana).replace(/[\s。、]/g, '');
  const raw: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const two = s.slice(i, i + 2);
    if (SPELLINGS.has(two)) {
      raw.push(two);
      i++;
    } else raw.push(s[i] as string);
  }
  const base = (u: string | undefined): string[] => (u === undefined ? [] : (SPELLINGS.get(u) ?? [u]));
  const units: string[][] = [];
  for (let i = 0; i < raw.length; i++) {
    const u = raw[i] as string;
    if (u === 'っ' && raw[i + 1] !== undefined && SPELLINGS.has(raw[i + 1] as string)) {
      const next = base(raw[i + 1]);
      const doubled = new Set<string>();
      for (const sp of next) {
        doubled.add((sp[0] as string) + sp);
        if (sp.startsWith('ch')) doubled.add('t' + sp);
      }
      units.push([...doubled]);
      i++;
    } else if (u === 'ん') {
      const next = base(raw[i + 1]);
      const ambiguous = next.some((sp) => VOWELS.includes(sp[0] as string) || sp[0] === 'y' || sp[0] === 'n');
      units.push(ambiguous ? ['nn', "n'", 'n'] : ['n', 'nn', "n'"]);
    } else if (u === 'ー') {
      const prev = units[units.length - 1]?.[0];
      units.push(prev ? ['-', prev.slice(-1)] : ['-']);
    } else {
      units.push(base(u));
    }
  }
  return units;
}

export type TypingMatch = 'complete' | 'prefix' | 'no';

function matchUnits(buf: string, i: number, units: string[][]): TypingMatch {
  if (i === units.length) return buf === '' ? 'complete' : 'no';
  if (buf === '') return 'prefix';
  let best: TypingMatch = 'no';
  for (const sp of units[i] as string[]) {
    if (buf.startsWith(sp)) {
      const rest = matchUnits(buf.slice(sp.length), i + 1, units);
      if (rest === 'complete') return 'complete';
      if (rest === 'prefix') best = 'prefix';
    } else if (sp.startsWith(buf)) {
      best = 'prefix';
    }
  }
  return best;
}

/** O que já foi digitado bate com a leitura? Completo, no caminho, ou errado. */
export function matchTyping(buffer: string, kana: string): TypingMatch {
  return matchUnits(toHalfWidth(buffer).toLowerCase(), 0, typingUnits(kana));
}
