/**
 * O recorte do curso nas lições em quadrinhos da Jornada e nas aulas do Ouvir (re-revisão de
 * 02/12/2026: com o progresso zerado, "Verbos na forma ます" abria e pedia 毎日コーヒーを飲みます).
 *
 * Uma lição abre quando o curso já ensinou o que ela usa:
 * - todo kana que aparece nela (o Módulo 0 feito, ou quem já lê kana);
 * - os pontos de gramática que ela explica ou pede (lições de gramática e situações);
 * - pelo menos metade dos kanji (lições de kanji) ou das palavras (lições de palavras); o resto a
 *   própria lição apresenta antes de perguntar, como a Aventura e a Cena Viva (`FRACAO_DA_CENA`).
 *
 * Com o curso todo aprovado, tudo abre.
 */
import { KANA_IMAGENS } from '../content/kana';
import { textoSimples } from '../content/escola/ruby';
import { cursoTerminado, ensinado, FRACAO_DA_CENA, recorteDaMissao, type Ensinado } from '../curso/ensinado';
import type { CursoSave } from '../curso/motor';
import { quandoAbre, type QuandoAbre } from '../curso/quando-abre';
import type { Missao } from './etapas';
import { acharLicao, GRUPOS_KANJI, PALAVRAS_DA_LICAO, type Licao } from './licoes';

/** Os pontos do curso (`content/curso`, campo `gramatica`) que cada lição pede. */
export const PONTOS_DA_LICAO: Readonly<Record<string, readonly string[]>> = {
  'gram:g-desu': ['desu', 'wa'],
  'gram:g-no-mo': ['no', 'mo'],
  'gram:g-kosoado': ['kosoado'],
  'gram:g-numeros': ['numeros', 'horas', 'ikura'],
  'gram:g-masu': ['masu', 'masu-negativo-passado'],
  'gram:g-particulas': ['wo', 'ni-tempo', 'he-ni-destino', 'de-lugar'],
  'gram:g-aru-iru': ['aru-iru'],
  'gram:g-adjetivos': ['adj-i', 'adj-na'],
  'gram:g-tai-mashou': ['tai', 'masenka', 'mashou'],
  'gram:g-te-kudasai': ['te-forma', 'te-kudasai'],
  'gram:g-temoii': ['temo-ii', 'tewa-ikenai'],
  'gram:g-teimasu': ['te-imasu'],
  'gram:g-kara-ga': ['kara-motivo', 'ga-contraste'],
  'gram:g-keigo': ['sonkeigo', 'kenjougo'],
  'sit:s-apresentacao': ['desu', 'masu-negativo-passado', 'kara-made'],
  'sit:s-saida': ['masu', 'deshita'],
  'sit:s-konbini': ['ikura', 'numeros'],
  'sit:s-restaurante': ['wo-kudasai', 'josuushi'],
  'sit:s-direcoes': ['doko', 'te-forma', 'tai'],
  'sit:s-telefone': ['sonkeigo', 'kenjougo', 'gozaimasu'],
  'sit:s-farmacia': ['aru-iru', 'adj-i', 'frequencia'],
  'sit:s-reuniao': ['kara-made', 'ageru-kureru-morau', 'kanoukei'],
};

/** Cada kana solto (あ, ゃ, っ, ア, ー) e o id dele no Módulo 0. */
const ID_DO_KANA = new Map(KANA_IMAGENS.filter((k) => [...k.char].length === 1).map((k) => [k.char, k.id]));

/** Todo o texto da lição, em português e em japonês, como se vê na tela. */
function textosDa(l: Licao): string[] {
  const out: string[] = [];
  for (const p of l.passos) {
    if (p.tipo === 'quadro') out.push(p.titulo ?? '', p.grande ?? '', p.jp ?? '', ...p.linhas, ...(p.exemplos ?? []).map((e) => e.jp));
    else if (p.tipo === 'pergunta') out.push(p.enunciado, p.frase ?? '', p.correta, ...p.erradas, p.explicacao ?? '');
    else out.push(p.enunciado, ...p.blocos, p.explicacao ?? '');
  }
  return out.map(textoSimples);
}

const kanaCache = new Map<string, readonly string[]>();

/** Os ids de kana que a lição mostra. */
export function kanaDaLicao(l: Licao): readonly string[] {
  let ids = kanaCache.get(l.id);
  if (!ids) {
    const set = new Set<string>();
    for (const t of textosDa(l)) for (const c of t) if (ID_DO_KANA.has(c)) set.add(ID_DO_KANA.get(c) as string);
    ids = [...set];
    kanaCache.set(l.id, ids);
  }
  return ids;
}

const fracao = (ids: readonly string[], tem: Set<string>): number => (ids.length === 0 ? 1 : ids.filter((i) => tem.has(i)).length / ids.length);

/** A lição abre com o que o curso já ensinou? */
export function licaoAbre(l: Licao, e: Ensinado): boolean {
  if (!kanaDaLicao(l).every((id) => e.kana.has(id))) return false;
  if (!(PONTOS_DA_LICAO[l.id] ?? []).every((p) => e.pontos.has(p))) return false;
  const grupo = /^kanji:(\d+)$/.exec(l.id);
  if (grupo) {
    const chars = (GRUPOS_KANJI[Number(grupo[1]) - 1] ?? []).map((k) => `k:${k.char}`);
    if (fracao(chars, e.kanji) < FRACAO_DA_CENA) return false;
  }
  const palavras = PALAVRAS_DA_LICAO.get(l.id);
  if (palavras) {
    const ids = palavras.flatMap((p) => (p.word ? [p.word.id] : []));
    if (fracao(ids, e.palavras) < FRACAO_DA_CENA) return false;
  }
  return true;
}

/** As lições abertas para este save, ou `null` quando tudo abre (curso terminado). */
export function licoesAbertas(save: CursoSave): ((id: string) => boolean) | null {
  if (cursoTerminado(save)) return null;
  const e = ensinado(save);
  const memo = new Map<string, boolean>();
  return (id) => {
    let v = memo.get(id);
    if (v === undefined) {
      const l = acharLicao(id);
      v = !l || licaoAbre(l, e);
      memo.set(id, v);
    }
    return v;
  };
}

const quando = new Map<string, QuandoAbre>();
const doCaminho = new WeakMap<CursoSave, Ensinado>();
/** `saveAte` devolve sempre o mesmo objeto para o mesmo n: o que ele ensinou se calcula uma vez. */
function ensinadoDoCaminho(s: CursoSave): Ensinado {
  let e = doCaminho.get(s);
  if (!e) {
    e = ensinado(s);
    doCaminho.set(s, e);
  }
  return e;
}

/** Em que ponto do curso a lição abre (para o cadeado dizer antes do clique). */
export function quandoAbreALicao(id: string): QuandoAbre {
  let q = quando.get(id);
  if (!q) {
    const l = acharLicao(id);
    q = l ? quandoAbre((s) => licaoAbre(l, ensinadoDoCaminho(s))) : { tipo: 'kana' };
    quando.set(id, q);
  }
  return q;
}


/** A missão abre? A lição pelo recorte acima; o jogo pelo mesmo recorte da missão no fliperama. */
export function missaoAbre(m: Missao, save: CursoSave, licoes = licoesAbertas(save)): boolean {
  if (!licoes) return true;
  if (m.acao.tipo === 'licao') return licoes(m.acao.licao);
  const r = recorteDaMissao(m.acao.tela, { missao: m.id, titulo: m.titulo, ...m.acao.foco }, save);
  return r.tem >= r.precisa;
}

const quandoMissao = new Map<string, QuandoAbre>();

/** Em que ponto do curso a missão abre. */
export function quandoAbreAMissao(m: Missao): QuandoAbre {
  if (m.acao.tipo === 'licao') return quandoAbreALicao(m.acao.licao);
  let q = quandoMissao.get(m.id);
  if (!q) {
    const { tela, foco } = m.acao;
    q = quandoAbre((s) => {
      const r = recorteDaMissao(tela, { missao: m.id, titulo: m.titulo, ...foco }, s);
      return r.tem >= r.precisa;
    });
    quandoMissao.set(m.id, q);
  }
  return q;
}
