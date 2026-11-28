/**
 * Texto em português com kana no meio (mnemônico, introdução de lição) virando fala: o português
 * vai para a voz em português, o kana para a voz japonesa. Assim nada com kana fica mudo.
 *
 * - O romaji entre aspas logo depois do kana que ele lê ("め, "me"") sai: a voz japonesa já disse.
 * - O romaji entre aspas que é a leitura de um kana ("ka" vira "ga") é dito em japonês.
 * - hiragana, katakana, tenten e maru, que a voz em português lê errado, são ditos em japonês.
 * - O que não soa sozinho (っ, ゃ, ー, ゛) não é falado: o português em volta já explica.
 */
import { kanaToRomaji } from '../core/kana';
import type { FalaJp, Trecho } from '../core/sequencia';
import { KANA_IMAGENS } from './kana';

const KANA_DO_ROMAJI: ReadonlyMap<string, string> = (() => {
  const m = new Map<string, string>();
  // Hiragana primeiro: o mesmo som em katakana é igual na voz.
  for (const k of [...KANA_IMAGENS].sort((a, b) => Number(a.escrita !== 'hiragana') - Number(b.escrita !== 'hiragana')))
    if (k.fala === k.char && !m.has(k.romaji)) m.set(k.romaji, k.char);
  return m;
})();

const PALAVRAS_EM_JAPONES: Readonly<Record<string, string>> = { hiragana: 'ひらがな', katakana: 'カタカナ', tenten: 'てんてん', maru: 'まる' };

/** Kana que não soa sozinho. */
const MUDO = /^[っッゃゅょャュョァィゥェォーぁぃぅぇぉ゛゜]+$/u;
/** O pequeno dito como o grande ("o ゃ" vira "o や pequeno"). */
const GRANDE: Readonly<Record<string, string>> = { っ: 'つ', ッ: 'ツ', ゃ: 'や', ゅ: 'ゆ', ょ: 'よ', ャ: 'ヤ', ュ: 'ユ', ョ: 'ヨ', ァ: 'ア', ィ: 'イ', ゥ: 'ウ', ェ: 'エ', ォ: 'オ', ぁ: 'あ', ぃ: 'い', ぅ: 'う', ぇ: 'え', ぉ: 'お' };

type Pedaco = { pt: string } | { jp: string; romaji?: boolean };

const romaji = (kana: string) => kanaToRomaji(kana).replace(/'/g, '').toLowerCase();

function pedacos(texto: string): Pedaco[] {
  const out: Pedaco[] = [];
  const re = /([\p{Script=Hiragana}\p{Script=Katakana}ー゛゜]+)|"([A-Za-z]+)"|\b(hiragana|katakana|tenten|maru)\b/giu;
  let ultimo = 0;
  for (const m of texto.matchAll(re)) {
    let antes = texto.slice(ultimo, m.index);
    ultimo = m.index + m[0].length;
    const [, kana, rom, palavra] = m;
    // "し é shi": o romaji sem aspas depois do kana que ele lê também sai.
    const anterior0 = out[out.length - 1];
    if (anterior0 && 'jp' in anterior0) {
      const e = antes.match(/^(\s*é\s+)([a-z]+)\b/);
      if (e && romaji(anterior0.jp) === e[2]) antes = antes.slice((e[0] as string).length);
    }
    if (kana) {
      out.push({ pt: antes });
      if (!MUDO.test(kana)) out.push({ jp: kana });
      else if (GRANDE[kana] && !/\(\s*$/.test(antes) && texto[ultimo] !== ')') {
        // O ゃ solto no meio da frase: a voz diz "や pequeno" (o "pequeno" do texto, se vier logo depois, basta).
        out.push({ jp: GRANDE[kana] as string });
        if (!/^\s*pequen/.test(texto.slice(ultimo))) out.push({ pt: ' pequeno' });
      }
    } else if (rom) {
      const r = rom.toLowerCase();
      // O kana que veio logo antes (só vírgula ou uma palavra curta no meio) já disse este som.
      const anterior = out[out.length - 1];
      if (anterior && 'jp' in anterior && !anterior.romaji && romaji(anterior.jp) === r && /^[\s,]*(soa|é)?[\s,]*$/u.test(antes)) continue;
      const k = KANA_DO_ROMAJI.get(r);
      out.push({ pt: antes });
      out.push(k ? { jp: k, romaji: true } : { pt: rom });
    } else if (palavra) {
      out.push({ pt: antes }, { jp: PALAVRAS_EM_JAPONES[palavra.toLowerCase()] as string });
    }
  }
  let resto = texto.slice(ultimo);
  const anterior = out[out.length - 1];
  if (anterior && 'jp' in anterior) {
    const e = resto.match(/^(\s*é\s+)([a-z]+)\b/);
    if (e && romaji(anterior.jp) === e[2]) resto = resto.slice((e[0] as string).length);
  }
  out.push({ pt: resto });
  return out;
}

const falaDoKana = (kana: string): FalaJp => ({ texto: kana, voz: 'palavra', kana });

/** As falas do texto, na ordem: português e japonês intercalados. */
export function trechosDoTextoMisto(texto: string): Trecho[] {
  const partes = pedacos(texto);
  // Junta português vizinho (um romaji que ficou em português cola no texto em volta).
  const juntas: Pedaco[] = [];
  for (const p of partes) {
    const a = juntas[juntas.length - 1];
    if ('pt' in p && a && 'pt' in a) a.pt += ('pt' in p && /^[A-Za-z]+$/.test(p.pt) ? `"${p.pt}"` : p.pt);
    else juntas.push('pt' in p ? { pt: p.pt } : p);
  }
  const out: Trecho[] = [];
  for (const [i, p] of juntas.entries()) {
    if ('jp' in p) {
      out.push({ tipo: 'jp', fala: falaDoKana(p.jp) });
      continue;
    }
    // "(siri)" vira ", siri,": entre vírgulas a voz lê como aposto; o parêntese vazio (do kana mudo) sai.
    let t = p.pt.replace(/\(\s*\)/g, '').replace(/\s*\(([^()]*)\)/g, ', $1,').replace(/[()]/g, '').replace(/\s+/g, ' ').trim().replace(/^[,.:;!?]\s*/, '').replace(/^"\s*/, '').replace(/\s*"$/, '');
    t = t.replace(/^,\s*/, '').replace(/\s+([,.:;!?])/g, '$1').replace(/([:;,])(\s*[,;])+/g, '$1').trim();
    if (!/[\p{L}\p{N}]/u.test(t)) continue;
    const temDepois = juntas.slice(i + 1).some((x) => 'jp' in x);
    if (!/[.!?:]$/.test(t)) t = temDepois ? `${t.replace(/[,;]$/, '')}:` : `${t.replace(/[,;]$/, '')}.`;
    out.push({ tipo: 'pt', texto: t });
  }
  return out;
}
