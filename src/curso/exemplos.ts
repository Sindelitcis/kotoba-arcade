/**
 * Os exemplos de gramática do curso (dados em content/curso/exemplos.ts), montados: a frase, a
 * leitura inteira (para o furigana e a voz) e as peças (para o exercício de montar a frase).
 */
import { palavrasDa, UNIDADES, type Palavra, type Unidade } from '../content/curso';
import { shuffle, type Rng } from '../core/rng';
import type { Trecho } from '../core/sequencia';
import { EXEMPLOS, GRAMATICA_EM_KANA, NOMES, type ExemploLinha } from '../content/curso/exemplos';
import { LEITURAS } from '../content/curso/leituras';
import { DIALOGOS, type PerguntaDoDialogo } from '../content/curso/dialogos';
import { FRASES_DE_USO } from '../content/curso/frases-uso';

const KANJI = /[一-鿿々]/u;

export interface Peca {
  t: string;
  kana: string;
  /** A palavra do vocabulário de que esta forma vem (食べます ← 食べる). */
  base?: string;
}

export interface Exemplo {
  ponto: string;
  unidade: Unidade;
  jp: string;
  kana: string;
  pt: string;
  pecas: Peca[];
  /** Comentário de quem ensina (ExemploLinha.nota): aparece com o exemplo, nunca como opção. */
  nota?: string;
  /** Peças que também caberiam na frase (ExemploLinha.tambem). */
  tambem?: readonly string[];
}

/** 'jp', 'jp=kana', 'jp<base' ou 'jp=kana<base'. */
export function lerPeca(s: string): { t: string; r?: string; base?: string } {
  const [antes, base] = s.split('<') as [string, string | undefined];
  const [t, r] = antes.split('=') as [string, string | undefined];
  return { t, ...(r ? { r } : {}), ...(base ? { base } : {}) };
}

/** O vocabulário até a unidade; a palavra que volta com outra leitura fica com a mais recente (何人). */
const vocabularios = new Map<number, ReadonlyMap<string, Palavra>>();

export function vocabularioAte(ordem: number): ReadonlyMap<string, Palavra> {
  const pronto = vocabularios.get(ordem);
  if (pronto) return pronto;
  const m = new Map<string, Palavra>();
  for (const u of UNIDADES) if (u.ordem <= ordem) for (const p of palavrasDa(u)) m.set(p.jp, p);
  vocabularios.set(ordem, m);
  return m;
}

const kanjis = new Map<number, ReadonlySet<string>>();

export function kanjiAte(ordem: number): ReadonlySet<string> {
  const pronto = kanjis.get(ordem);
  if (pronto) return pronto;
  const s = new Set(UNIDADES.filter((u) => u.ordem <= ordem).flatMap((u) => u.kanji.map((k) => k.k)));
  kanjis.set(ordem, s);
  return s;
}

export function unidadeDoPonto(ponto: string): Unidade | undefined {
  return UNIDADES.find((u) => u.gramatica.includes(ponto));
}

function montar(ponto: string, u: Unidade, linha: ExemploLinha, vocab: ReadonlyMap<string, Palavra>): Exemplo {
  const pecas: Peca[] = linha.pecas.map((s) => {
    const { t, r, base } = lerPeca(s);
    const kana = r ?? (base ? undefined : vocab.get(t)?.kana) ?? t;
    return { t, kana, ...(base ? { base } : {}) };
  });
  const fim = linha.fim ?? '。';
  return {
    ponto,
    unidade: u,
    jp: pecas.map((p) => p.t).join('') + fim,
    kana: pecas.map((p) => p.kana).join('') + fim,
    pt: linha.pt,
    pecas,
    ...(linha.nota ? { nota: linha.nota } : {}),
    ...(linha.tambem ? { tambem: linha.tambem } : {}),
  };
}

/** Uma frase de outra parte (contraste, escuta, leitura aplicada), montada com o vocabulário até a unidade. */
export function montarLinha(rotulo: string, u: Unidade, linha: ExemploLinha): Exemplo {
  return montar(rotulo, u, linha, vocabularioAte(u.ordem));
}

/** Os exemplos de um ponto, montados com o vocabulário da unidade dele. */
const montados = new Map<string, Exemplo[]>();

export function exemplosDoPonto(ponto: string): Exemplo[] {
  const pronto = montados.get(ponto);
  if (pronto) return pronto;
  const u = unidadeDoPonto(ponto);
  const linhas = EXEMPLOS[ponto];
  if (!u || !linhas) return [];
  const vocab = vocabularioAte(u.ordem);
  const out = linhas.map((l) => montar(ponto, u, l, vocab));
  // Os dados não mudam: monta uma vez (a prova e o simulado pedem os mesmos exemplos muitas vezes).
  montados.set(ponto, out);
  return out;
}

/** Todos os exemplos da unidade, na ordem da gramática dela. */
export function exemplosDaUnidade(u: Unidade): Exemplo[] {
  return u.gramatica.flatMap(exemplosDoPonto);
}

/** O que está errado num exemplo: peça não ensinada, kanji não ensinado, leitura que falta. */
export function problemasDoExemplo(ponto: string, linha: ExemploLinha): string[] {
  const u = unidadeDoPonto(ponto);
  if (!u) return [`${ponto}: ponto sem unidade`];
  return problemasDaLinha(ponto, u.ordem, linha);
}

/** O mesmo, para uma frase que só pode usar o que foi ensinado até a unidade de ordem `ordem`. */
export function problemasDaLinha(rotulo: string, ordem: number, linha: ExemploLinha): string[] {
  const vocab = vocabularioAte(ordem);
  const kanji = kanjiAte(ordem);
  const erros: string[] = [];
  for (const s of linha.pecas) {
    const { t, r, base } = lerPeca(s);
    for (const c of t) if (KANJI.test(c) && c.charCodeAt(0) !== 0x3005 /* a marca de repetição (時時 escrito curto) */ && !kanji.has(c)) erros.push(`${rotulo}: kanji ${c} ainda não ensinado (em ${t})`);
    if (base) {
      if (!vocab.has(base)) erros.push(`${rotulo}: a base ${base} de ${t} não é do vocabulário até a unidade de ordem ${ordem}`);
      if (KANJI.test(t) && !r) erros.push(`${rotulo}: ${t} tem kanji e precisa da leitura`);
    } else if (!vocab.has(t) && !GRAMATICA_EM_KANA.has(t) && !NOMES.has(t)) {
      erros.push(`${rotulo}: ${t} não foi ensinado até a unidade de ordem ${ordem}`);
    }
    if (r && /[^ぁ-ゖー]/u.test(r)) erros.push(`${rotulo}: a leitura de ${t} tem de ser em hiragana`);
  }
  return erros;
}

/* ───────── Leitura graduada ───────── */

export interface Leitura {
  titulo: string;
  frases: Exemplo[];
}

/** O texto da leitura da unidade, montado com o vocabulário dela. */
export function leituraDa(u: Unidade): Leitura | undefined {
  const l = LEITURAS[u.id];
  if (!l) return undefined;
  const vocab = vocabularioAte(u.ordem);
  return { titulo: l.titulo, frases: l.frases.map((f) => montar(`leitura:${u.id}`, u, f, vocab)) };
}

/* ───────── Palavras em uso ───────── */

/** As frases de uso da unidade (content/curso/frases-uso.ts), montadas com o vocabulário dela. */
export function usoDa(u: Unidade): Exemplo[] {
  const vocab = vocabularioAte(u.ordem);
  return (FRASES_DE_USO[u.id] ?? []).map((f) => montar(`uso:${u.id}`, u, f, vocab));
}

/* ───────── Diálogo ───────── */

export interface FalaDoDialogoMontada extends Exemplo {
  quem: string;
}

export interface Dialogo {
  titulo: string;
  contexto: string;
  falas: FalaDoDialogoMontada[];
  pergunta: PerguntaDoDialogo;
}

/** O diálogo da unidade (content/curso/dialogos.ts), montado com o vocabulário dela. */
export function dialogoDa(u: Unidade): Dialogo | undefined {
  const d = DIALOGOS[u.id];
  if (!d) return undefined;
  const vocab = vocabularioAte(u.ordem);
  return {
    titulo: d.titulo,
    contexto: d.contexto,
    falas: d.falas.map((f) => ({ ...montar(`dialogo:${u.id}`, u, f, vocab), quem: f.quem })),
    pergunta: d.pergunta,
  };
}

/* ───────── Falas e exercício ───────── */

export const falaDoExemplo = (e: Exemplo): Trecho => ({ tipo: 'jp', fala: { texto: e.jp, voz: 'frase', kana: e.kana } });

export type ParteDaFala = { pt: string } | { jp: string; kana: string };

/**
 * A fala do professor em pedaços: o português da Voz 1 e, entre chaves, o japonês da voz
 * japonesa (`{です}` ou `{食べます|たべます}`). Pedaço de português só com pontuação some.
 */
export function partesDaFala(fala: string): ParteDaFala[] {
  const out: ParteDaFala[] = [];
  for (const [i, pedaco] of fala.split(/[{}]/).entries()) {
    if (i % 2 === 1) {
      const [jp, kana] = pedaco.split('|') as [string, string | undefined];
      out.push({ jp, kana: kana ?? jp });
    } else {
      const t = pedaco.trim().replace(/^[,.:;]\s*/, '');
      // Cortado antes da palavra japonesa, o trecho termina em dois-pontos: a voz anuncia a palavra.
      if (/[\p{L}\p{N}]/u.test(t)) out.push({ pt: /[.!?:]$/.test(t) ? t : `${t.replace(/[,;]$/, '')}:` });
    }
  }
  return out;
}

/** A fala como aparece escrita: o japonês no lugar das chaves. */
export const falaEscrita = (fala: string): string => fala.replace(/\{([^}|]+)(\|[^}]*)?\}/g, '$1');

/** O que o quadro fala: o professor e, se houver, o exemplo com a pausa para repetir. */
export function trechosDoQuadro(fala: string, ex?: Exemplo): Trecho[] {
  const t: Trecho[] = partesDaFala(fala).map((p): Trecho => ('pt' in p ? { tipo: 'pt', texto: p.pt } : { tipo: 'jp', fala: { texto: p.kana, voz: 'palavra', kana: p.kana } }));
  if (ex) t.push(falaDoExemplo(ex), { tipo: 'pausa', vezes: 1.5 }, falaDoExemplo(ex));
  return t;
}

/** As peças do exercício: sem a vírgula (ela entra sozinha) e embaralhadas, nunca já na ordem certa. */
export function pecasParaMontar(e: Exemplo, rng: Rng): { t: string; kana: string; n: number }[] {
  const pecas = e.pecas.filter((p) => p.t !== '、').map((p, n) => ({ t: p.t, kana: p.kana, n }));
  if (pecas.length < 2) return pecas;
  for (let tent = 0; tent < 20; tent++) {
    const s = shuffle(rng, pecas);
    if (s.some((p, i) => p.n !== i)) return s;
  }
  return [...pecas].reverse();
}
