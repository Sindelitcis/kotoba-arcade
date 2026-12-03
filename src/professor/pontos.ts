/**
 * Os pontos de gramática do curso para a conversa livre (tecla F) e para a consulta sem professora.
 *
 * - `pontosDaPergunta`: quais pontos uma pergunta cita (は e が, たら, "adjetivo", "condicional"...);
 * - `regrasEnsinadas`: a regra do curso (content/curso/regras.ts) de cada ponto já ensinado, na
 *   ordem do curso. Muda só quando o aluno troca de unidade, então vai antes do retrato e fica no
 *   cache da DeepSeek;
 * - `regrasDaPergunta`: os pontos que a pergunta cita, com um exemplo do curso; o ainda não ensinado
 *   vai com a unidade em que vem.
 *
 * Antes, o chat só recebia o nome dos pontos (auditoria de 03/12/2026, pilar 3, L5): a professora
 * explicava は e が com as palavras dela e podia contradizer a aula.
 */
import { GRAMATICA, nomeDaUnidade, UNIDADES, type Unidade } from '../content/curso';
import { REGRAS } from '../content/curso/regras';
import { exemplosDoPonto, unidadeDoPonto } from '../curso/exemplos';

const JAPONES = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー]+/gu;

/** Os trechos em japonês de um texto, sem o 〜. */
const trechos = (s: string): string[] => s.replace(/[〜~]/g, '').match(JAPONES) ?? [];

/** Formas que o aluno escreve e que a descrição do ponto não traz. */
const EXTRAS_JP: Readonly<Record<string, readonly string[]>> = {
  'te-imasu': ['ている', 'てる', 'ていた', 'ていません'],
  'adj-i': ['いい', 'よかった', 'よくない', 'よくなかった'],
  'adj-negativo-passado': ['よかった', 'かった', 'くない', 'くなかった', 'でした'],
  'adj-na': ['な'],
  'te-ageru': ['てくれる', 'てもらう', 'てあげる'],
  casual: ['だ', 'だった', 'じゃない'],
  'ja-arimasen': ['じゃない', 'ではありません'],
  kanoukei: ['られる'],
  ukemi: ['られる'],
};

/** Termos em português (ou romaji) que apontam para pontos. */
const EXTRAS_PT: readonly [RegExp, readonly string[]][] = [
  [/condicion|condição|condicao/i, ['tara', 'ba', 'to-condicao', 'nara']],
  [/adjetiv/i, ['adj-i', 'adj-na', 'adj-negativo-passado']],
  [/dar e receber|receber|ganh(ar|ei|ou)/i, ['ageru-kureru-morau', 'te-ageru']],
  [/passiv/i, ['ukemi']],
  [/causativ/i, ['shieki', 'shieki-ukemi']],
  [/potencial/i, ['kanoukei', 'koto-ga-dekiru']],
  [/keigo|respeito|humild/i, ['sonkeigo', 'kenjougo']],
  [/casual|informal|registro/i, ['casual']],
  [/forma\s*(て|te)\b/i, ['te-forma']],
  [/contador/i, ['josuushi', 'contador-nin']],
  [/volitiv/i, ['ikou']],
  [/andamento|em progresso|gerúndio/i, ['te-imasu']],
  [/\bte\s?iru\b/i, ['te-imasu']],
  [/\bwa\b/i, ['wa', 'wa-ga']],
  [/\bga\b/i, ['ga-sujeito', 'wa-ga']],
  [/\bwo\b/i, ['wo']],
  [/\bni\b/i, ['ni-tempo', 'he-ni-destino', 'contraste-ni-de']],
  [/\btara\b/i, ['tara']],
  [/\bnara\b/i, ['nara']],
  [/\b(ageru|kureru|morau)\b/i, ['ageru-kureru-morau']],
];

/** Formas curtas demais para achar dentro de palavra: れる (passiva) casava com くれる. */
const GENERICAS = new Set(['れる']);

let chaves: Map<string, string[]> | null = null;

/** As formas em japonês de cada ponto: as da descrição do N5/N4, as do `pt` da regra e as extras. */
export function chavesDosPontos(): ReadonlyMap<string, readonly string[]> {
  if (chaves) return chaves;
  chaves = new Map();
  for (const u of UNIDADES)
    for (const g of u.gramatica) {
      const ts = [...trechos(GRAMATICA[g] ?? ''), ...trechos(REGRAS[g]?.pt ?? ''), ...(EXTRAS_JP[g] ?? [])];
      chaves.set(g, [...new Set(ts)].filter((t) => !GENERICAS.has(t)));
    }
  return chaves;
}

/** Quantos pontos dividem cada forma: は aparece em vários e pesa pouco; たら só em um. */
function partilha(): Map<string, number> {
  const n = new Map<string, number>();
  for (const ts of chavesDosPontos().values()) for (const t of ts) n.set(t, (n.get(t) ?? 0) + 1);
  return n;
}

/**
 * Os pontos que o texto cita, do mais citado ao menos. Forma de um kana só (は, と, ば) só vale
 * sozinha ("は e が", "〜ば"); a de dois ou mais vale dentro da palavra (たべたら, たべている).
 */
export function pontosDaPergunta(texto: string, max = 8): string[] {
  const nossos = trechos(texto);
  const peso = new Map<string, number>();
  const n = partilha();
  for (const [g, ts] of chavesDosPontos())
    for (const t of ts) {
      const achou = nossos.some((x) => x === t || (t.length >= 2 && x.includes(t)));
      if (achou) peso.set(g, (peso.get(g) ?? 0) + 1 / (n.get(t) ?? 1));
    }
  for (const [re, gs] of EXTRAS_PT) if (re.test(texto)) for (const g of gs) peso.set(g, (peso.get(g) ?? 0) + 1);
  const ordem = (g: string) => UNIDADES.findIndex((u) => u.gramatica.includes(g));
  return [...peso.entries()]
    .sort((a, b) => b[1] - a[1] || ordem(a[0]) - ordem(b[0]))
    .slice(0, max)
    .map(([g]) => g);
}

const linhaDaRegra = (g: string): string => {
  const r = REGRAS[g];
  const u = unidadeDoPonto(g);
  return `- ${g} = ${r?.pt ?? GRAMATICA[g] ?? '?'}${u ? ` (${u.id})` : ''}${r ? `. ${r.regra}` : ''}`;
};

/** Os pontos das unidades até a `atual` (inclusive), na ordem do curso. */
export const pontosAte = (atual: Unidade): string[] => UNIDADES.filter((u) => u.ordem <= atual.ordem).flatMap((u) => u.gramatica);

export const TITULO_REGRAS = 'REGRAS DO CURSO (como o curso ensinou cada ponto já ensinado; explique com estas regras e estes termos)';

/**
 * A regra de cada ponto ensinado até a unidade atual, na ordem do curso. Passou do `max`, ficam as
 * mais novas: as mais velhas o aluno já praticou mais. Devolve também os pontos que entraram.
 */
export function regrasEnsinadas(atual: Unidade, max: number): { texto: string; pontos: Set<string> } {
  const pontos = pontosAte(atual);
  const linhas: string[] = [];
  let tamanho = TITULO_REGRAS.length + 200;
  const dentro = new Set<string>();
  for (let i = pontos.length - 1; i >= 0; i--) {
    const l = linhaDaRegra(pontos[i]!);
    if (tamanho + l.length + 1 > max) break;
    tamanho += l.length + 1;
    linhas.unshift(l);
    dentro.add(pontos[i]!);
  }
  const fora = pontos.length - dentro.size;
  const l = [TITULO_REGRAS, ...linhas];
  if (fora) l.push(`- (as regras dos ${fora} pontos mais antigos não couberam; os nomes estão no ENSINADO ATÉ AGORA)`);
  return { texto: l.join('\n'), pontos: dentro };
}

/**
 * Os pontos que a pergunta cita, com a regra (se ainda não foi acima) e um exemplo do curso. O
 * ainda não ensinado vai só com a regra e a unidade: sem exemplo, que traria palavra e kanji de depois.
 */
export function regrasDaPergunta(atual: Unidade, perguntas: readonly string[], jaMandadas: ReadonlySet<string>, max: number): string {
  const pontos = [...new Set(perguntas.flatMap((p) => pontosDaPergunta(p)))].slice(0, 8);
  if (!pontos.length) return '';
  const l = ['PONTOS QUE A PERGUNTA CITA (responda com a regra do curso)'];
  let tamanho = l[0]!.length;
  for (const g of pontos) {
    const u = unidadeDoPonto(g);
    const ensinado = !!u && u.ordem <= atual.ordem;
    const linhas: string[] = [];
    if (!ensinado) linhas.push(`${linhaDaRegra(g)}\n  · ainda não ensinado: vem na unidade ${u?.id ?? '?'}${u ? ` (${nomeDaUnidade(u)})` : ''}. Pode explicar em kana, sem cobrar.`);
    else {
      linhas.push(jaMandadas.has(g) ? `- ${g}: a regra está em REGRAS DO CURSO.` : linhaDaRegra(g));
      const ex = exemplosDoPonto(g)[0];
      if (ex) linhas.push(`  · exemplo do curso: ${ex.jp} (${ex.kana}) = ${ex.pt}`);
    }
    const bloco = linhas.join('\n');
    if (tamanho + bloco.length + 1 > max) break;
    tamanho += bloco.length + 1;
    l.push(bloco);
  }
  return l.length > 1 ? l.join('\n') : '';
}
