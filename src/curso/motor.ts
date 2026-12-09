/**
 * O motor do curso (docs/curso.md, fase 2), sem tela: como uma unidade vira lição, o
 * progresso salvo e o que libera a unidade seguinte.
 *
 * Uma unidade é percorrida em blocos curtos, de uns 5 minutos, que dá para parar e voltar:
 *
 *   objetivo    "Ao final, você consegue..." e uma revisão rápida da unidade anterior
 *   palavras    de 3 a 5 palavras: apresentação e, logo depois, prática com apoio
 *   kanji       os kanji das palavras que acabaram de entrar, com a leitura usada ali
 *   aula        a aula falada dos pontos que entram agora
 *   gramatica   os cartões desses pontos
 *   formas      transformar a forma (ます, て...), quando o ponto tem tabela
 *   frases      montar frases com os outros exemplos desses pontos (até 6 na parte, com 2 peças sobrando)
 *   uso         palavras em uso: frases com as palavras que acabaram de entrar, logo depois do lote
 *   notas       notas culturais já conferidas contra a fonte (as outras ficam de fora)
 *   contraste   a mesma frase com duas partículas para escolher (に × で, は × が), com o porquê
 *   aplicada    leitura aplicada do A2: um aviso, um e-mail ou um folheto, com perguntas (a do A1 vai
 *               dentro da parte de leitura)
 *   dialogo     a situação da unidade: escuta sem tradução, pergunta de compreensão e repetição
 *   escuta      escuta de tarefa (o que a pessoa vai fazer primeiro?) e resposta imediata
 *   escrever    do português para o japonês digitando (palavras e frases) e a escrita livre, pulável
 *   miniteste   小テスト: perguntas da unidade com todas as alternativas, sem perder nada
 *   revisao     unidade de revisão: prática com o que já foi visto no nível
 *
 * Depois dos blocos vem a prova da unidade (prova.ts): ela é que libera a seguinte.
 *
 * A gramática vem intercalada com as palavras: cada ponto entra logo depois do lote que traz a
 * última palavra (ou o último kanji) de que os exemplos, a tabela e a aula dele precisam, com a
 * aula, o cartão, as formas e o montar frases dele juntos. O "Palavras em uso" também: cada frase
 * entra logo depois do lote da última palavra dela (e da gramática que ela usa), e nunca há mais de
 * duas partes de palavras seguidas sem uma de uso no meio. Completar, ditado, leitura, notas e
 * diálogo vêm no fim, quando tudo já foi visto.
 */
import { GRAMATICA, nomeDaUnidade, palavrasDa, UNIDADES, type KanjiDaUnidade, type Nivel, type Nota, type Palavra, type Unidade } from '../content/curso';
import { cardKey } from '../content';
import { AULAS_DO_CURSO, type QuadroAula } from '../content/curso/aulas';
import { migrarModulo0, VERSAO_DO_MODULO0 } from './modulo0';
import { perguntasDeForma, tabelaDoPonto } from './formas';
import { dialogoDa, exemplosDaUnidade, exemplosDoPonto, leituraDa, partesDaFala, usoDa, vocabularioAte, type Dialogo, type Exemplo, type Leitura } from './exemplos';
import { GRAMATICA_EM_KANA } from '../content/curso/exemplos';
import { mudadasDaFrase, variantesDaFrase } from './variantes';
import { ditadoDa, gramaticaAte, lacunasDa } from './exercicios';
import { contrasteDa, escutaDa, leituraAplicadaDa, leituraMediaDa, type Contraste, type Escuta, type LeituraAplicada } from './partes-novas';
import { avaliar, emPratica, foiApresentado, itemDe, itensApresentados, notaDaPratica, registrarErro, type DetalheResposta } from '../core/ensino';
import { shuffle, type Rng } from '../core/rng';
import { retrievability, type CardState } from '../core/srs';
import RETRATO_V9 from './retratos/partes-v9.json';
import RETRATO_V10 from './retratos/partes-v10.json';
import RETRATO_V11 from './retratos/partes-v11.json';
import RETRATO_V12 from './retratos/partes-v12.json';
import RETRATO_V13 from './retratos/partes-v13.json';
import RETRATO_V14 from './retratos/partes-v14.json';
import RETRATO_V15 from './retratos/partes-v15.json';
import RETRATO_V16 from './retratos/partes-v16.json';
import RETRATO_V17 from './retratos/partes-v17.json';
import RETRATO_V18 from './retratos/partes-v18.json';
import ESCRITA_ANTES_DA_V11 from './retratos/escrita-antes-da-v11.json';

/* ───────── Blocos ───────── */

export type Bloco =
  | { tipo: 'objetivo'; id: string }
  /**
   * `kanji`: o kanji que é a própria palavra, com a mesma leitura (一, いち). Ele entra no cartão
   * da palavra, sem cartão repetido logo depois; a prática cobra a palavra e a leitura do kanji.
   */
  | { tipo: 'palavras'; id: string; palavras: readonly Palavra[]; kanji?: readonly KanjiDaUnidade[] }
  | { tipo: 'kanji'; id: string; kanji: readonly KanjiDaUnidade[] }
  | { tipo: 'aula'; id: string; quadros: readonly QuadroAula[] }
  | { tipo: 'gramatica'; id: string; pontos: readonly string[] }
  | { tipo: 'formas'; id: string; pontos: readonly string[] }
  | { tipo: 'frases'; id: string; exemplos: readonly Exemplo[] }
  | { tipo: 'uso'; id: string; exemplos: readonly Exemplo[] }
  /** Ouvir números e telefones (numeros.ts), na unidade que ensina os números. */
  | { tipo: 'numeros'; id: string }
  | { tipo: 'completar'; id: string }
  | { tipo: 'ditado'; id: string; exemplos: readonly Exemplo[] }
  /** No A1, `aplicada` é um texto da rua (cartaz, cardápio, placa) lido logo depois, na mesma parte. */
  | { tipo: 'leitura'; id: string; leitura: Leitura; aplicada?: LeituraAplicada }
  | { tipo: 'notas'; id: string; notas: readonly Nota[] }
  | { tipo: 'dialogo'; id: string; dialogo: Dialogo }
  | { tipo: 'contraste'; id: string; contraste: Contraste }
  | { tipo: 'aplicada'; id: string; leitura: LeituraAplicada }
  | { tipo: 'escuta'; id: string; escuta: Escuta }
  /** Do português para o japonês digitando, e a escrita livre (escrever.ts), antes do mini-teste. */
  | { tipo: 'escrever'; id: string }
  | { tipo: 'miniteste'; id: string }
  | { tipo: 'revisao'; id: string };

export type TipoBloco = Bloco['tipo'];

export const NOME_BLOCO: Readonly<Record<TipoBloco, string>> = {
  objetivo: 'Objetivo',
  palavras: 'Vocabulário',
  kanji: 'Kanji',
  aula: 'Aula',
  gramatica: 'Gramática',
  formas: 'Formas',
  frases: 'Montar frases',
  uso: 'Palavras em uso',
  numeros: 'Ouvir números',
  completar: 'Completar',
  ditado: 'Ditado',
  leitura: 'Leitura',
  notas: 'Cultura',
  dialogo: 'Diálogo',
  contraste: 'Contraste',
  aplicada: 'Leitura aplicada',
  escuta: 'Escuta',
  escrever: 'Escrever',
  miniteste: 'Mini-teste',
  revisao: 'Revisão',
};

/** Itens por apresentação: de 3 a 5, como em todo o site (docs/ensino.md). */
export const POR_LOTE = 5;

/**
 * Divide em lotes de no máximo `max`, do mesmo tamanho (ou quase): 21 vira 5, 4, 4, 4, 4,
 * e não 5, 5, 5, 5, 1.
 */
export function emLotes<T>(lista: readonly T[], max = POR_LOTE): T[][] {
  if (lista.length === 0) return [];
  const n = Math.ceil(lista.length / max);
  const base = Math.floor(lista.length / n);
  const sobra = lista.length % n;
  const out: T[][] = [];
  let i = 0;
  for (let l = 0; l < n; l++) {
    const tam = base + (l < sobra ? 1 : 0);
    out.push(lista.slice(i, i + tam));
    i += tam;
  }
  return out;
}

/**
 * Os quadros da aula: a abertura (os quadros antes do primeiro exemplo, que apresentam a unidade)
 * e os de cada ponto. O quadro sem exemplo fica com o ponto do quadro anterior (é a continuação
 * dele). Aula sem exemplo nenhum é toda abertura.
 */
export function quadrosPorPonto(u: Unidade): { abertura: QuadroAula[]; porPonto: Map<string, QuadroAula[]> } {
  const quadros = AULAS_DO_CURSO[u.id] ?? [];
  const abertura: QuadroAula[] = [];
  const porPonto = new Map<string, QuadroAula[]>();
  let atual: string | undefined;
  for (const q of quadros) {
    if (q.ex) atual = q.ex;
    if (atual === undefined) abertura.push(q);
    else porPonto.set(atual, [...(porPonto.get(atual) ?? []), q]);
  }
  return { abertura, porPonto };
}

const KANJI_RE = /[一-鿿々]/gu;

/**
 * Depois de quantos lotes de palavras o ponto pode entrar: todas as palavras e todos os kanji da
 * unidade que os exemplos, a tabela e a aula dele usam já foram apresentados. No mínimo um lote.
 */
/**
 * As palavras da unidade que o ponto usa: no exemplo do cartão e no primeiro de montar, na tabela e
 * na aula (o kanji conta pela palavra dele). Os outros exemplos não puxam o ponto para depois: o
 * montar só usa os que já cabem ali (`pronto`, em `montarBlocos`), e o resto fica para o completar e a prova.
 */
function palavrasDoPonto(u: Unidade, ponto: string, quadros: readonly QuadroAula[]): Set<string> {
  return palavrasUsadas(u, exemplosDoPonto(ponto).slice(0, 2), tabelaDoPonto(ponto, u)?.linhas ?? [], quadros);
}

function palavrasUsadas(
  u: Unidade,
  exemplos: readonly Exemplo[],
  linhas: NonNullable<ReturnType<typeof tabelaDoPonto>>['linhas'],
  quadros: readonly QuadroAula[],
): Set<string> {
  const daUnidade = new Set(palavrasDa(u).map((p) => p.jp));
  // O kanji entra pela primeira leitura dele na unidade (人 = じん, de 日本人, antes de 人 = ひと).
  const doKanji = new Map<string, string>();
  for (const k of u.kanji) if (!doKanji.has(k.k)) doKanji.set(k.k, k.em);
  const out = new Set<string>();
  const conta = (palavra: string | undefined) => {
    if (palavra !== undefined && daUnidade.has(palavra)) out.add(palavra);
  };
  const contaTexto = (t: string) => {
    conta(t);
    for (const c of t.match(KANJI_RE) ?? []) conta(doKanji.get(c));
  };
  for (const e of exemplos)
    for (const p of e.pecas) {
      contaTexto(p.t);
      conta(p.base);
    }
  for (const l of linhas) {
    conta(l.palavra.jp);
    for (const f of l.formas) contaTexto(f.jp);
  }
  for (const q of quadros) for (const p of partesDaFala(q.fala)) if ('jp' in p) contaTexto(p.jp);
  return out;
}

/** Depois de quantos lotes de palavras o ponto pode entrar. */
function lotesAntesDoPonto(u: Unidade, ponto: string, loteDe: ReadonlyMap<string, number>, quadros: readonly QuadroAula[]): number {
  let m = 0;
  for (const p of palavrasDoPonto(u, ponto, quadros)) m = Math.max(m, (loteDe.get(p) ?? -1) + 1);
  return Math.max(1, m);
}

/**
 * As palavras na ordem em que entram: primeiro as que o primeiro ponto de gramática usa, para a
 * primeira frase vir logo. Antes vinham três lotes (e 15 kanji) antes da primeira frase da unidade 1.
 */
function palavrasEmOrdem(u: Unidade): Palavra[] {
  const todas = palavrasDa(u);
  const g = u.gramatica[0];
  if (!g) return todas;
  const { abertura, porPonto } = quadrosPorPonto(u);
  const usa = palavrasDoPonto(u, g, [...abertura, ...(porPonto.get(g) ?? [])]);
  return [...todas.filter((p) => usa.has(p.jp)), ...todas.filter((p) => !usa.has(p.jp))];
}

/** Os blocos da unidade, na ordem. O kanji entra logo depois do lote em que a palavra dele apareceu. */
export function blocosDa(u: Unidade): Bloco[] {
  // O conteúdo não muda: monta uma vez por unidade (as leituras vistas pedem os blocos de todas).
  const pronto = blocosProntos.get(u);
  if (pronto) return pronto;
  const bs = montarBlocos(u, palavrasEmOrdem(u));
  blocosProntos.set(u, bs);
  return bs;
}
const blocosProntos = new WeakMap<Unidade, Bloco[]>();

/**
 * Quanto cabe numa parte. Na versão 7 não havia teto: a unidade 1 dava seis pontos de gramática de
 * uma vez (6 quadros de aula, 6 cartões, 6 frases para montar, sem pausa) e o Palavras em uso da
 * unidade 3 tinha 22 frases. O aluno do zero com TDAH, terceira rodada, travou nesses trechos.
 */
export interface TamanhoDasPartes {
  /** Pontos de gramática que entram juntos, no máximo (cada grupo com a aula, o cartão e o montar dele). */
  pontos: number;
  /** Frases do Palavras em uso por parte. */
  uso: number;
  /** Frases na parte de montar (o primeiro exemplo de cada ponto fica no cartão; os que sobram vão para o completar e a prova). */
  montar: number;
  /** Até a versão 9, o Palavras em uso vinha todo no fim, depois de todas as palavras. */
  usoNoFim?: true;
  /** Frases de uso que não existiam na versão refeita (a migração não as conta como feitas). */
  semUso?: ReadonlySet<string>;
}
export const TAMANHO_DAS_PARTES: TamanhoDasPartes = { pontos: 2, uso: 8, montar: 6 };
/** O tamanho das partes até a versão 7, para a migração refazer a ordem antiga. */
export const TAMANHO_ATE_V7: TamanhoDasPartes = { pontos: Infinity, uso: Infinity, montar: Infinity, usoNoFim: true };
/** Os exemplos de montar do ponto: os seguintes ao do cartão, no máximo `max`. */
export function paraMontarDo(ponto: string, max = TAMANHO_DAS_PARTES.montar): Exemplo[] {
  return exemplosDoPonto(ponto).slice(1, 1 + max);
}

/** Um de cada lista por vez, até `max`: [a1, a2], [b1] → a1, b1, a2. */
function alternados<T>(listas: readonly (readonly T[])[], max: number): T[] {
  const out: T[] = [];
  for (let i = 0; out.length < max && listas.some((l) => i < l.length); i++)
    for (const l of listas) if (i < l.length && out.length < max) out.push(l[i] as T);
  return out;
}

/** Partes de palavras seguidas, no máximo, sem uma de uso, completar ou diálogo no meio. */
export const PALAVRAS_SEGUIDAS = 2;

function emGrupos<T>(xs: readonly T[], n: number): T[][] {
  if (!Number.isFinite(n) || xs.length <= n) return xs.length > 0 ? [[...xs]] : [];
  // Grupos do mesmo tamanho, nenhum com um só: 5 pontos são 2 e 3, não 2, 2 e 1.
  const k = Math.ceil(xs.length / n);
  const out: T[][] = [];
  for (let i = 0, ini = 0; i < k; i++) {
    const fim = Math.round(((i + 1) * xs.length) / k);
    out.push(xs.slice(ini, fim));
    ini = fim;
  }
  return out;
}

/**
 * Depois de quantos lotes a frase do Palavras em uso pode entrar: as palavras da unidade que ela
 * usa já foram apresentadas, e a gramática nova da unidade que ela usa já teve o cartão.
 */
function trechoDoUso(u: Unidade, e: Exemplo, loteDe: ReadonlyMap<string, number>, quando: ReadonlyMap<string, number>): number {
  let k = 1;
  for (const p of e.pecas) for (const w of [p.t, p.base]) if (w !== undefined && loteDe.has(w)) k = Math.max(k, (loteDe.get(w) as number) + 1);
  const antes = gramaticaAte(u.ordem - 1);
  for (const p of e.pecas) {
    // A vírgula não é gramática; o さん, que não vira lacuna, é da unidade 1.
    if (!GRAMATICA_EM_KANA.has(p.t) || p.t === '、' || antes.has(p.t) || (p.t === 'さん' && u.ordem > 1)) continue;
    // O primeiro ponto da unidade que mostra a peça no cartão ou no primeiro montar (esses dois
    // exemplos a pessoa sempre vê; os outros podem ficar só para o completar e a prova).
    const g = u.gramatica.find((x) => exemplosDoPonto(x).slice(0, 2).some((ex) => ex.pecas.some((q) => q.t === p.t)));
    if (g !== undefined) k = Math.max(k, quando.get(g) ?? 1);
  }
  return k;
}

/** Os blocos com as palavras numa ordem dada (a da versão 6 das partes era a da lista da unidade). */
export function montarBlocos(u: Unidade, palavras: readonly Palavra[], tamanho: TamanhoDasPartes = TAMANHO_DAS_PARTES): Bloco[] {
  const out: Bloco[] = [{ tipo: 'objetivo', id: `${u.id}:objetivo` }];
  if (u.revisao) {
    out.push({ tipo: 'revisao', id: `${u.id}:revisao` });
    return out;
  }
  const lotes = emLotes(palavras);
  const loteDe = new Map<string, number>();
  lotes.forEach((l, i) => l.forEach((p) => loteDe.set(p.jp, i)));
  const { abertura, porPonto: quadros } = quadrosPorPonto(u);
  let semAbertura = abertura.length === 0;
  // Ponto → depois de quantos lotes ele entra (a abertura da aula vai com os primeiros). Nunca antes
  // do ponto anterior do currículo: a aula foi escrita em sequência e um quadro cita o de antes.
  const quando = new Map<string, number>();
  let anterior = 1;
  for (const g of u.gramatica) {
    anterior = Math.max(anterior, Math.min(lotes.length, lotesAntesDoPonto(u, g, loteDe, quadros.get(g) ?? [])));
    quando.set(g, anterior);
  }
  // A aula, o cartão, as formas e o montar frases dos pontos que entram juntos, em grupos pequenos.
  const gramatica = (juntos: readonly string[]) => {
    for (const g of emGrupos(juntos, tamanho.pontos)) grupo(g);
  };
  const grupo = (pontos: readonly string[]) => {
    if (pontos.length === 0) return;
    const chave = `${u.id}:${pontos[0]}`;
    const aula = [...(semAbertura ? [] : abertura), ...pontos.flatMap((g) => quadros.get(g) ?? [])];
    semAbertura = true;
    if (aula.length > 0) out.push({ tipo: 'aula', id: `${chave}:aula`, quadros: aula });
    out.push({ tipo: 'gramatica', id: `${chave}:gramatica`, pontos });
    // Logo depois do cartão com a tabela: transformar a forma, antes de usar na frase.
    if (perguntasDeForma(u, () => 0.5, 8, pontos).length > 0) out.push({ tipo: 'formas', id: `${chave}:formas`, pontos });
    // O primeiro exemplo de cada ponto está no cartão; o exercício usa os seguintes, um de cada
    // ponto por vez, no máximo `montar` na parte (eram seis de uma vez com dois pontos).
    // Peça de gramática não conta como palavra (o は partícula não espera o は "dente" da unidade 18).
    const pronto = (e: Exemplo) => [...palavrasUsadas(u, [{ ...e, pecas: e.pecas.filter((p) => !GRAMATICA_EM_KANA.has(p.t)) }], [], [])].every((w) => vistas.has(w));
    const paraMontar = alternados(pontos.map((g) => paraMontarDo(g, Infinity).filter(pronto)), tamanho.montar);
    if (paraMontar.length > 0) out.push({ tipo: 'frases', id: `${chave}:frases`, exemplos: paraMontar });
  };
  // Palavras em uso: cada frase vai para o fim do trecho (lote, kanji e gramática) depois do qual
  // tudo o que ela usa já foi apresentado. Até a versão 9 vinham todas no fim.
  const usoDepois = new Map<number, Exemplo[]>();
  for (const e of usoDa(u)) {
    if (tamanho.semUso?.has(e.jp)) continue;
    const k = tamanho.usoNoFim ? lotes.length : Math.max(1, Math.min(lotes.length, trechoDoUso(u, e, loteDe, quando)));
    usoDepois.set(k, [...(usoDepois.get(k) ?? []), e]);
  }
  const uso = (k: number) => {
    for (const exemplos of emGrupos(usoDepois.get(k) ?? [], tamanho.uso)) out.push({ tipo: 'uso', id: '', exemplos });
  };
  const restantes = [...u.kanji];
  const vistas = new Set<string>();
  lotes.forEach((lote, i) => {
    // O kanji que é a palavra inteira, com a mesma leitura, vai junto do cartão dela.
    const junto = restantes.filter((k) => k.em === k.k && lote.some((p) => p.jp === k.k && p.kana === k.leitura) && restantes.find((x) => x.k === k.k) === k);
    for (const k of junto) restantes.splice(restantes.indexOf(k), 1);
    out.push({ tipo: 'palavras', id: `${u.id}:palavras:${i + 1}`, palavras: lote, ...(junto.length > 0 ? { kanji: junto } : {}) });
    for (const p of lote) vistas.add(p.jp);
    // A segunda leitura de um kanji espera a primeira (日 = び de 月曜日 depois de 日 = にち de
    // 日曜日), mesmo que a palavra dela venha antes na lista.
    const daqui: KanjiDaUnidade[] = [];
    for (const k of restantes) {
      const primeira = restantes.find((x) => x.k === k.k);
      if (vistas.has(k.em) && (primeira === k || daqui.includes(primeira as KanjiDaUnidade))) daqui.push(k);
    }
    for (const k of daqui) restantes.splice(restantes.indexOf(k), 1);
    emLotes(daqui).forEach((kl, j) => out.push({ tipo: 'kanji', id: `${u.id}:kanji:${i + 1}.${j + 1}`, kanji: kl }));
    if (i < lotes.length - 1) {
      gramatica(u.gramatica.filter((g) => quando.get(g) === i + 1));
      uso(i + 1);
    }
  });
  // Kanji cuja palavra não está nas palavras (o teste do currículo não deixa, mas o motor não perde nada).
  emLotes(restantes).forEach((kl, j) => out.push({ tipo: 'kanji', id: `${u.id}:kanji:fim.${j + 1}`, kanji: kl }));
  // Unidade sem palavras: a gramática toda aqui. Com palavras, os pontos que precisam do último lote.
  gramatica(u.gramatica.filter((g) => lotes.length === 0 || quando.get(g) === lotes.length));
  // As frases que precisam do último lote (e, sem palavras, todas).
  uso(Math.max(1, lotes.length));
  if (u.gramatica.includes('numeros')) out.push({ tipo: 'numeros', id: `${u.id}:numeros` });
  // O contraste vem antes do completar: escolher entre duas partículas, com o porquê, antes de achar
  // a partícula entre quatro.
  const contraste = contrasteDa(u);
  if (contraste) out.push({ tipo: 'contraste', id: `${u.id}:contraste`, contraste });
  // Completar e ditado usam todos os exemplos (os do cartão também): ali a frase já foi vista.
  if (lacunasDa(u, () => 0.5).length > 0) out.push({ tipo: 'completar', id: `${u.id}:completar` });
  const ditado = ditadoDa(u);
  if (ditado.length > 0) out.push({ tipo: 'ditado', id: `${u.id}:ditado`, exemplos: ditado });
  const leitura = leituraDa(u);
  const aplicada = leituraAplicadaDa(u);
  // No A1 o texto da rua vai dentro da parte de leitura: a ordem das partes não muda.
  const junto = aplicada && leitura && u.nivel === 'A1' ? aplicada : undefined;
  if (leitura) out.push({ tipo: 'leitura', id: `${u.id}:leitura`, leitura, ...(junto ? { aplicada: junto } : {}) });
  if (aplicada && !junto) out.push({ tipo: 'aplicada', id: `${u.id}:aplicada`, leitura: aplicada });
  // A leitura média do A2 (unidades 10 a 19): um texto de 300 a 450 caracteres, numa parte só dela.
  const media = leituraMediaDa(u);
  if (media) out.push({ tipo: 'aplicada', id: `${u.id}:media`, leitura: media });
  const notas = u.notas.filter((n) => n.conferida);
  if (notas.length > 0) out.push({ tipo: 'notas', id: `${u.id}:notas`, notas });
  const dialogo = dialogoDa(u);
  if (dialogo) out.push({ tipo: 'dialogo', id: `${u.id}:dialogo`, dialogo });
  // A escuta de tarefa depois do diálogo: a mesma situação, agora sem texto nenhum até a resposta.
  const escuta = escutaDa(u);
  if (escuta) out.push({ tipo: 'escuta', id: `${u.id}:escuta`, escuta });
  // Logo antes da última parte: quem estava no meio da unidade não pula nada (`feitos` é uma
  // contagem, e a parte nova só entra antes da última, que conclui a unidade).
  if (exemplosDaUnidade(u).length > 0) out.push({ tipo: 'escrever', id: `${u.id}:escrever` });
  out.push({ tipo: 'miniteste', id: `${u.id}:miniteste` });
  return numerarUso(u, juntarUsoSozinho(out, tamanho.uso));
}

/** Partes de palavras seguidas, no pior trecho da unidade. */
export function palavrasSeguidas(bs: readonly Bloco[]): number {
  let n = 0;
  let pior = 0;
  for (const b of bs) {
    if (b.tipo === 'uso' || b.tipo === 'completar' || b.tipo === 'dialogo') n = 0;
    if (b.tipo === 'palavras') pior = Math.max(pior, ++n);
  }
  return pior;
}

/**
 * A parte de uso com uma frase só passa para a parte de uso seguinte, se couber lá e se não deixar
 * mais de `PALAVRAS_SEGUIDAS` partes de palavras em série (31 partes tinham uma pergunta só).
 */
function juntarUsoSozinho(bs: Bloco[], max: number): Bloco[] {
  let out = bs;
  for (let i = 0; i < out.length; i++) {
    const b = out[i]!;
    if (b.tipo !== 'uso' || b.exemplos.length !== 1) continue;
    const j = out.findIndex((x, k) => k > i && x.tipo === 'uso');
    const seguinte = out[j];
    if (!seguinte || seguinte.tipo !== 'uso' || seguinte.exemplos.length >= max) continue;
    const junto = out.map((x, k) => (k === j ? { ...seguinte, exemplos: [...b.exemplos, ...seguinte.exemplos] } : x)).filter((_, k) => k !== i);
    if (palavrasSeguidas(junto) > Math.max(PALAVRAS_SEGUIDAS, palavrasSeguidas(out))) continue;
    out = junto;
    i--;
  }
  return out;
}

/** Os ids das partes de uso, na ordem: `a1-01:uso`, `a1-01:uso:2`... */
function numerarUso(u: Unidade, bs: Bloco[]): Bloco[] {
  let n = 0;
  return bs.map((b) => (b.tipo === 'uso' ? { ...b, id: ++n === 1 ? `${u.id}:uso` : `${u.id}:uso:${n}` } : b));
}

export interface PerguntaDeUso {
  exemplo: Exemplo;
  /** Três traduções: a da frase e duas de outras frases já vistas. */
  opcoes: string[];
  /** Ao contrário: a pessoa vê o português e digita a frase em japonês (`usoDigitado`). */
  digitar?: boolean;
}

/** Em Palavras em uso, uma pergunta de cada 3 vem do português para o japonês, digitada. */
export const USO_DIGITADO_A_CADA = 3;
const pecasDaFrase = (e: Exemplo) => e.pecas.filter((p) => p.t !== '、').length;

/**
 * As frases da parte de uso que vêm digitadas, do português para o japonês: as mais curtas (até 6
 * peças), uma de cada 3. A produção era um quinto do caminho, e a frase traduzida do português menos
 * de 5% (sétima rodada da auditoria, pilar 4, M9); a parte fica do mesmo tamanho.
 */
export function usoDigitado(exemplos: readonly Exemplo[]): Set<Exemplo> {
  const quantas = Math.ceil(exemplos.length / USO_DIGITADO_A_CADA);
  return new Set(
    exemplos
      .filter((e) => pecasDaFrase(e) <= 6)
      .sort((a, b) => pecasDaFrase(a) - pecasDaFrase(b) || a.kana.length - b.kana.length)
      .slice(0, quantas),
  );
}

/** O sentido `s` aparece no português (palavra inteira, sem ligar para maiúscula). */
export function temSentido(pt: string, s: string): boolean {
  if (s.length < 3) return false;
  const t = pt.toLowerCase();
  for (let i = t.indexOf(s); i >= 0; i = t.indexOf(s, i + 1)) {
    const antes = t[i - 1];
    const depois = t[i + s.length];
    if ((antes === undefined || !/\p{L}/u.test(antes)) && (depois === undefined || !/\p{L}/u.test(depois))) return true;
  }
  return false;
}

/**
 * Os sentidos das palavras de conteúdo da frase que aparecem na tradução dela: são as palavras que,
 * sozinhas, entregariam a resposta se nenhuma errada as tivesse.
 */
export function pistasDoUso(e: Exemplo): string[] {
  const vocab = vocabularioAte(e.unidade.ordem);
  const out = new Set<string>();
  for (const p of e.pecas) {
    if (GRAMATICA_EM_KANA.has(p.t)) continue;
    const w = vocab.get(p.base ?? p.t) ?? vocab.get(p.t);
    if (w) for (const s of sentidosDe(w.pt)) if (temSentido(e.pt, s)) out.add(s);
  }
  return [...out];
}

/**
 * A pergunta se resolve reconhecendo uma palavra só: alguma palavra da frase tem o sentido na
 * certa e em nenhuma errada (a medida da auditoria de 03/12/2026: eram 90%).
 */
export function resolvePorUmaPalavra(q: PerguntaDeUso): boolean {
  const erradas = q.opcoes.filter((o) => o !== q.exemplo.pt);
  return pistasDoUso(q.exemplo).some((s) => !erradas.some((o) => temSentido(o, s)));
}

/** As frases até a unidade (exemplos, uso, leitura e diálogo das anteriores e desta): o banco das erradas. */
const bancoDoUso = new Map<number, Exemplo[]>();
function frasesVistasAte(u: Unidade): Exemplo[] {
  const pronto = bancoDoUso.get(u.ordem);
  if (pronto) return pronto;
  const out = UNIDADES.filter((x) => x.ordem <= u.ordem && !x.revisao).flatMap((x) => [...usoDa(x), ...exemplosDaUnidade(x), ...(leituraDa(x)?.frases ?? []), ...(dialogoDa(x)?.falas ?? [])]);
  bancoDoUso.set(u.ordem, out);
  return out;
}

const semPontos = (pt: string) => pt.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').trim();

const palavrasDoPt = (pt: string): string[] => pt.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Quantas palavras inserir, tirar ou trocar para ir de uma frase à outra. */
function distanciaEmPalavras(a: readonly string[], b: readonly string[]): number {
  let antes = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const agora = [i];
    for (let j = 1; j <= b.length; j++) agora[j] = Math.min(antes[j]! + 1, agora[j - 1]! + 1, antes[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    antes = agora;
  }
  return antes[b.length]!;
}

/** Quanto uma estratégia acerta numa pergunta: 1/k se a certa está entre as k empatadas. */
const parte = (valores: readonly number[], alvo: number): number => (valores[0] === alvo ? 1 / valores.filter((v) => v === alvo).length : 0);

/**
 * Palavras em uso: ouvir e ler a frase e escolher a tradução. As erradas são a própria frase mudada
 * (sem a negação, com uma palavra trocada, ou as duas coisas: `mudadasDaFrase`) e traduções de outras
 * frases já vistas com as mesmas palavras da certa, para que só a frase inteira desempate (antes quem
 * conhecia ねこ acertava 小さなねこがいます sem entender o resto).
 *
 * As duas erradas são escolhidas juntas, para nenhum jeito de olhar só as opções achar a certa. Antes
 * elas eram a certa negada e a certa com uma palavra trocada: a certa ficava no centro (a mais parecida
 * com as outras acertava 69%) e o par "X / Não X" sempre a continha (sétima rodada da auditoria,
 * 05/12/2026). Agora cada pergunta sorteia o papel da certa (a do meio, a da ponta ou nenhuma das
 * duas), quantas erradas ficam mais curtas que ela, e se o par "X / Não X" pode tê-la.
 */
const NOME_COM_ARTIGO = /(?<!\p{L})([OoAa]) (senhora? )?(Tanaka|Yamada|Suzuki|Kimura|Rafael)(?!\p{L})/gu;

/**
 * A errada com o mesmo tratamento da certa: "A senhora Yamada" ao lado de "A Yamada" separava as
 * opções pela forma do português (avaliação cega de 08/12/2026). Se a certa diz "o senhor"/"a
 * senhora", as erradas dizem também; se não diz, as erradas também não.
 */
export function comTratamentoDa(certa: string, pt: string): string {
  const comSenhor = [...certa.matchAll(NOME_COM_ARTIGO)].some((m) => !!m[2]);
  return pt.replace(NOME_COM_ARTIGO, (_, art: string, _s: string | undefined, nome: string) => `${art} ${comSenhor ? (art.toLowerCase() === 'a' ? 'senhora ' : 'senhor ') : ''}${nome}`);
}

export function perguntasDeUso(u: Unidade, exemplos: readonly Exemplo[], rng: Rng): PerguntaDeUso[] {
  const daUnidade = [...exemplos, ...exemplosDaUnidade(u)];
  const banco = [...daUnidade, ...frasesVistasAte(u)];
  const digitadas = usoDigitado(exemplos);
  return exemplos.map((e) => {
    const pistas = pistasDoUso(e);
    const vistas = new Set<string>([semPontos(e.pt)]);
    const pool: { pt: string; trocas: string[]; gramatica?: boolean }[] = [];
    for (const m of shuffle(rng, mudadasDaFrase(e))) {
      const mpt = comTratamentoDa(e.pt, m.pt);
      const k = semPontos(mpt);
      if (vistas.has(k)) continue;
      vistas.add(k);
      pool.push({ pt: mpt, trocas: m.mudancas.filter((x) => x.startsWith('substantivo:')).map((x) => x.split('>')[0]!), gramatica: m.mudancas.length === 1 && (m.mudancas[0] === 'negacao' || m.mudancas[0] === 'tempo') });
    }
    // Das outras frases, as que têm mais palavras da certa e o tamanho mais perto.
    const outras: string[] = [];
    // Com o tratamento da certa (o senhor Tanaka ou o Tanaka), para a forma não separar as opções.
    const porTexto = new Map<string, Exemplo>();
    for (const x of shuffle(rng, banco)) {
      const pt = comTratamentoDa(e.pt, x.pt);
      const k = semPontos(pt);
      if (vistas.has(k) || x.jp === e.jp) continue;
      vistas.add(k);
      outras.push(pt);
      porTexto.set(pt, x);
    }
    const nota = (pt: string) => pistas.filter((s) => temSentido(pt, s)).length * 100 - Math.abs(pt.length - e.pt.length);
    const ordenadas = outras.sort((a, b) => nota(b) - nota(a));
    // As 8 mais parecidas, e mais 3 mais curtas que a certa (a negação deixa as feitas da frase mais longas).
    const parecidas = [...ordenadas.slice(0, 8), ...ordenadas.slice(8).filter((pt) => pt.length < e.pt.length).slice(0, 3)];
    for (const pt of parecidas) pool.push({ pt, trocas: [] });
    // Das primeiras, também a frase negada (ou sem a negação): um par "X / Não X" que não tem a certa.
    for (const pt of parecidas.slice(0, 4)) {
      const f = porTexto.get(pt);
      const negada = f && variantesDaFrase(f).find((v) => v.troca === 'negacao');
      const neg = negada && comTratamentoDa(e.pt, negada.pt);
      if (neg && !vistas.has(semPontos(neg))) {
        vistas.add(semPontos(neg));
        pool.push({ pt: neg, trocas: [] });
      }
    }

    const ws = [e.pt, ...pool.map((c) => c.pt)].map(palavrasDoPt);
    const d = ws.map((a) => ws.map((b) => distanciaEmPalavras(a, b)));
    const sem = ws.map((w) => w.filter((x) => x !== 'não').join(' '));
    const comNao = ws.map((w) => w.includes('não'));
    const cobre = pool.map((c) => new Set(pistas.filter((s) => temSentido(c.pt, s))));
    const curta = pool.map((c) => c.pt.length < e.pt.length);
    // O sorteio de cada pergunta: o papel da certa (0 a do meio, 1 a da ponta, 2 nenhuma), quantas
    // erradas ficam mais curtas que ela (0, 1 ou 2) e se o par "X / Não X" pode tê-la.
    const papel = Math.floor(rng() * 3);
    const curtas = Math.floor(rng() * 3);
    const parLivre = rng() < 0.4;
    const sorte = pool.map(() => rng());
    let melhor: [number, number] | undefined;
    let maior = -Infinity;
    for (let a = 0; a < pool.length; a++)
      for (let b = a + 1; b < pool.length; b++) {
        // Uma palavra trocada por pergunta, no máximo (a mesma pode vir com e sem a negação).
        if (new Set([...pool[a]!.trocas, ...pool[b]!.trocas]).size > 1) continue;
        const ids = [0, a + 1, b + 1];
        const somas = ids.map((i) => ids.reduce((x, j) => x + d[i]![j]!, 0));
        const noMeio = parte(somas, Math.min(...somas));
        const naPonta = parte(somas, Math.max(...somas));
        let v = -300 * (Math.abs(noMeio - (papel === 0 ? 1 : 0)) + Math.abs(naPonta - (papel === 1 ? 1 : 0)));
        const comACerta = ids.some((i) => i !== 0 && sem[i] === sem[0] && comNao[i] !== comNao[0]);
        // Sem a certa, o par conta a favor: é o que faz o par deixar de apontá-la.
        const semACerta = [a + 1, b + 1].every((i) => sem[i] === sem[a + 1 === i ? b + 1 : a + 1]) && comNao[a + 1] !== comNao[b + 1];
        if (!parLivre && comACerta) v -= 300;
        if (!parLivre && semACerta) v += 300;
        // Toda palavra da certa aparece em alguma errada, senão uma palavra só resolvia.
        v -= 600 * pistas.filter((s) => !cobre[a]!.has(s) && !cobre[b]!.has(s)).length;
        // Uma errada pelo menos cobra a gramática (a negação ou o tempo), quando a frase deixa.
        if (pool[a]!.gramatica || pool[b]!.gramatica) v += 200;
        v -= 250 * Math.abs((curta[a] ? 1 : 0) + (curta[b] ? 1 : 0) - curtas);
        v += sorte[a]! + sorte[b]!;
        if (v > maior) {
          maior = v;
          melhor = [a, b];
        }
      }
    const erradas = melhor ? melhor.map((i) => pool[i]!.pt) : pool.slice(0, 2).map((c) => c.pt);
    return { exemplo: e, opcoes: shuffle(rng, [e.pt, ...erradas]), ...(digitadas.has(e) ? { digitar: true } : {}) };
  });
}

export function unidadePorId(id: string): Unidade | undefined {
  return UNIDADES.find((u) => u.id === id);
}

/* ───────── Cartas ───────── */

/** A carta da palavra: a mesma dos jogos (`w:<como se escreve>#meaning`). */
export const cartaDaPalavra = (p: Palavra): string => cardKey(`w:${p.jp}`, 'meaning');

/**
 * As cartas do kanji: a desta leitura (`k:人:ひと#reading`, uma por par kanji e leitura, a que o curso
 * cobra e agenda) e a do kanji (`k:人#reading`), que os jogos e a furigana dos Ajustes usam e que
 * acompanha a do par (`leituras-por-par.ts`). Antes era uma carta só por kanji: acertar じん contava
 * como saber ひと. A de significado (`#meaning`) o curso deixou de criar, porque nunca a cobrava.
 */
export const cartasDoKanji = (k: KanjiDaUnidade): string[] => [cartaDaLeitura(k), cardKey(`k:${k.k}`, 'reading')];
export const cartaDaLeitura = (k: KanjiDaUnidade): string => cardKey(`k:${k.k}:${k.leitura}`, 'reading');

/**
 * As outras leituras do kanji no curso e onde entram, para o cartão avisar:
 * "em 金曜日 se lê きん (unidade 3)".
 */
export interface OutraLeitura {
  leitura: string;
  em: string;
  unidade: string;
  nome: string;
  ordem: number;
}

export function outrasLeituras(k: KanjiDaUnidade): OutraLeitura[] {
  const out: OutraLeitura[] = [];
  for (const u of UNIDADES)
    for (const x of u.kanji)
      if (x.k === k.k && x.leitura !== k.leitura && !out.some((o) => o.leitura === x.leitura)) out.push({ leitura: x.leitura, em: x.em, unidade: u.id, nome: nomeDaUnidade(u), ordem: u.ordem });
  return out;
}

/** A unidade em que o kanji (esta entrada, com esta leitura) é ensinado. */
export function unidadeDoKanji(k: KanjiDaUnidade): Unidade | undefined {
  return UNIDADES.find((u) => u.kanji.includes(k));
}

/** A palavra do curso escrita assim (para mostrar a leitura e o significado da palavra do kanji). */
export function palavraDoCurso(jp: string): Palavra | undefined {
  for (const u of UNIDADES) for (const p of palavrasDa(u)) if (p.jp === jp) return p;
  return undefined;
}

/* ───────── Gramática ───────── */

/**
 * A carta do ponto de gramática no FSRS: nasce quando o cartão do ponto é apresentado, o completar
 * e o exercício de formas dão a nota, e a revisão de hoje traz o ponto de volta quando vence.
 */
export const cartaDoPonto = (ponto: string): string => `g:${ponto}#recall`;

/** Dá a nota da carta do ponto, se ele já foi apresentado (a frase da leitura não é de um ponto). */
export function avaliarPonto(cards: Record<string, CardState>, ponto: string, certa: boolean, now: number, detalhe?: DetalheResposta): void {
  const carta = cartaDoPonto(ponto);
  // Ponto ainda sem carta não ganha nota, mas o erro vai para a professora do mesmo jeito.
  if (!cards[carta]) {
    if (!certa && detalhe) registrarErro(carta, detalhe, now);
    return;
  }
  avaliar(cards, carta, emPratica(cards, carta) ? notaDaPratica(certa) : { correct: certa }, now, detalhe);
}

/** Ponto do N5 → ficha que já existe no site (Kumitate ou lição da escola), para a regra e o Aprofundar. */
export const FICHA_DA_GRAMATICA: Readonly<Record<string, string>> = {
  desu: 'g-desu',
  wa: 'wa',
  no: 'no',
  mo: 'mo',
  numeros: 'g-numeros',
  kosoado: 'g-kosoado',
  masu: 'masu',
  wo: 'wo',
  'to-ya': 'to',
  'masu-negativo-passado': 'mashita',
  'ni-tempo': 'ni',
  'de-lugar': 'de',
  'aru-iru': 'g-aru-iru',
  'ga-sujeito': 'ga',
  tai: 'tai',
  'te-forma': 'te',
  'te-imasu': 'teiru',
  'nai-kei': 'nai',
  'ta-kei': 'ta',
};

/** "horas e minutos: 〜じ, 〜ふん, はん" → o padrão grande e o que ele quer dizer. */
export function partesDoPonto(id: string): { grande: string; pt: string } {
  const d = GRAMATICA[id] ?? id;
  const i = d.indexOf(': ');
  if (i < 0) return { grande: d, pt: '' };
  const antes = d.slice(0, i);
  const depois = d.slice(i + 2);
  // O japonês fica grande; a explicação em português fica embaixo.
  return /[぀-ヿ一-鿿〜]/u.test(antes) ? { grande: antes, pt: depois } : { grande: depois, pt: antes };
}

/* ───────── Progresso ───────── */

export interface ProvaSave {
  /** Melhor nota, de 0 a 1. */
  melhor: number;
  aprovada: boolean;
  tentativas: number;
  /** Passou pelo nivelamento, sem fazer as partes. */
  nivelamento?: true;
  /** Quando passou pela primeira vez (ms). Vai no certificado do nível. */
  quando?: number;
}

export interface CursoSave {
  /** Unidade → quantos blocos já foram feitos, em ordem. Só cresce. */
  feitos: Record<string, number>;
  /** Unidade → quantas vezes os blocos foram feitos até o fim. */
  concluidas: Record<string, number>;
  /** Unidade → a prova. É ela que libera a unidade seguinte. */
  provas: Record<string, ProvaSave>;
  /** O nome que vai no certificado, como a pessoa escreveu. */
  nome?: string;
  /** Módulo 0: quantos lotes de kana já foram feitos, em ordem. */
  modulo0?: number;
  /** Melhor nota no teste do Módulo 0, de 0 a 1. */
  testeKana?: number;
  /** A pessoa disse que já lê kana ("Já sei ler kana"): o Módulo 0 sai do Continuar. */
  pulouKana?: true;
  /** Fez ou pulou o teste do Módulo 0 (ele aparece no Continuar uma vez, ao fim do módulo). */
  viuTeste?: true;
  /** Quando a última revisão de hoje terminou (ms): a seguinte espera `PAUSA_DA_REVISAO`. */
  revisouEm?: number;
  /** O dia (local, AAAA-MM-DD) do último nivelamento: um por dia, senão dava para refazer até a sorte ajudar. */
  nivelouEm?: string;
  /** O freio das palavras novas está ligado (hoje.ts, `FREIO_LIGA`): a fila de revisão passou de 60. */
  freio?: true;
  /** Os dias (AAAA-MM-DD) em que o freio segurou palavra nova; com `FREIO_DIAS` deles, uma parte por dia passa (hoje.ts). */
  freioDias?: string[];
  /** A parte nova que o freio deixou passar hoje (uma por dia, depois da revisão do dia). */
  freioLiberou?: { dia: string; unidade: string; bloco: number };
  /** Unidades puladas (nivelamento ou prova direta) sem acertar o kanji: os kanji delas não foram vistos. */
  semKanji?: string[];
  /**
   * Quantas partes novas foram feitas em cada dia (AAAA-MM-DD), nos últimos `DIAS_DO_RITMO` dias: a
   * previsão de fim do nível (`ritmo.ts`) sai daqui.
   */
  ritmo?: Record<string, number>;
  /**
   * O primeiro dia (AAAA-MM-DD) com parte nova do A1 ou do A2 e quantas partes do curso já estavam
   * feitas antes dele (`partesDoCursoFeitas`): a previsão (`ritmo.ts`) mede o ritmo desde aqui.
   */
  comecou?: { dia: string; partes: number };
  /** A ordem das partes com que `feitos` foi contado (VERSAO_DAS_PARTES). */
  partes?: number;
  /** A ordem dos lotes com que `modulo0` foi contado (VERSAO_DO_MODULO0). */
  modulo0Ordem?: number;
}

/**
 * Sobe quando a ordem das partes de uma unidade muda. `feitos` é uma contagem: com outra ordem,
 * quem estava no meio de uma unidade podia pular uma parte que passou para antes. Na troca, quem
 * estava no meio volta para a primeira parte que não é de palavras: revê algumas palavras, mas não
 * perde nada (as palavras e os kanji continuam na mesma ordem entre si).
 *
 * 2: a gramática passou a vir intercalada com as palavras.
 * 3: no máximo 45 palavras novas por unidade; as que sobravam foram para outra unidade do tema.
 * 4: a parte Palavras em uso, antes do completar.
 * 5: a segunda leitura de um kanji espera a primeira (日 = び depois de 日 = にち).
 * 6: o kanji que é a própria palavra (一, いち) entra no cartão dela, sem parte de kanji repetida;
 *    a unidade dos números ganha a parte Ouvir números.
 * 7: as palavras que o primeiro ponto de gramática usa vêm primeiro, e a primeira frase vem logo.
 * 8: no máximo 2 pontos de gramática juntos e 8 frases no Palavras em uso (TAMANHO_DAS_PARTES).
 * 9: frases novas no Palavras em uso da unidade 3 (a parte se dividiu em duas). Só entrou parte: quem
 *    estava no meio volta uma parte no máximo, sem pular nada, e `feitos` fica como está.
 * 10: o Palavras em uso entra logo depois do lote de cada palavra (nunca mais de 2 partes de palavras
 *    seguidas) e o montar tem até 3 frases. Quem estava no meio segue da primeira parte com algo que
 *    ainda não fez na ordem antiga, como na 7.
 * 11: a auditoria de 29/11 mudou o conteúdo (pontos novos, kanji que saíram das unidades 1 a 3, partes
 *    novas de contraste, escuta e leitura). Como o conteúdo antigo não existe mais para refazer a
 *    ordem, ela vem de um retrato gravado antes da mudança (`retratos/partes-v10.json`, e o da 9 para
 *    quem vem de lá): quem estava no meio segue da primeira parte com algo que ainda não fez.
 * 12: a re-revisão de 02/12 mudou o conteúdo de novo (palavras e pontos que trocaram de unidade, escuta
 *    nas unidades 1 a 10 do A1). Mesma migração da 11, com o retrato da 11 (`retratos/partes-v11.json`).
 * 13: a auditoria dos 5 pilares (03/12) pôs pontos novos (cumprimentos, casual no passado, frase que
 *    descreve um nome...), leituras de kanji e contrastes. Mesma migração, com o retrato da 12.
 * 14: a segunda rodada da auditoria dos 5 pilares (04/12) pôs os cartões das leituras de kanji que
 *    faltavam (話 はなし, 運動, 大切...) e palavras que só tinham sido vistas em kana voltam com kanji
 *    (大学, 電気, 着る...). Mesma migração, com o retrato da 13.
 * 15: as palavras do restaurante (なんめいさま, ごちゅうもん, おかいけい...) entraram na a1-05.
 *    Mesma migração, com o retrato da 14.
 * 16: a terceira rodada da auditoria dos 5 pilares (04/12) trouxe com kanji as palavras que só tinham
 *    sido vistas em kana (今日, 今年, 色々, 特急, 旅館...) e escreveu em kanji 花火, 月 e 仕方がない.
 *    Mesma migração, com o retrato da 15.
 * 17: a quarta rodada (05/12) trouxe com kanji as palavras que nunca saíam do kana (時々, 明日, 動物,
 *    水道, 大体...), com os cartões de leitura que faltavam (時 とき, 物 ぶつ, 道 どう...).
 *    Mesma migração, com o retrato da 16.
 * 18: as melhorias de 05/12 puseram pontos novos (〜がする na a2-12, 〜させていただく na a2-19) e
 *    cartões das reações e frases curtas da conversa (えっと, あのう, どういたしまして, へえ,
 *    そうなんですか, じゃん, お大事に, また今度); a a1-01 ficou com 6 pontos (o の foi para a
 *    a1-02) e cartões de kanji saíram das unidades cheias (人 = ひと na a1-04, 会社員 na a1-05,
 *    名前 na a1-06, 百 千 万 na a1-04, 車 くるま na a1-08, 入口 na a1-15, em kana até lá).
 *    No A2, 兄 e 弟 vieram para a a2-02, 大切 para a a2-05, 大体 para a a2-04 e 書 しょ (読書) para a a2-07.
 *    Palavras em uso ganharam frases para cada palavra com kanji aparecer em kanji em 3 frases (P1-M8).
 *    Mesma migração, com o retrato da 17.
 * 19: as unidades 10 a 19 do A2 ganharam a leitura média (leituras-medias.ts), uma parte depois da
 *    leitura aplicada. Mesma migração, com o retrato da 18.
 */
export const VERSAO_DAS_PARTES = 19;

/**
 * As chaves do retrato: o que cada parte apresenta ou exercita, como em `conteudoDo`, com a fala da
 * aula e cada chave resumidas por um hash curto (o retrato vai no site; sem hash seriam 90 kB por versão).
 */
function fnv(t: string): number {
  let x = 0x811c9dc5;
  for (const c of t) x = Math.imul(x ^ (c.codePointAt(0) as number), 0x01000193) >>> 0;
  return x;
}
export function chavesDoRetrato(b: Bloco, antigas: Readonly<Record<string, string>> = {}): string[] {
  const ks = b.tipo === 'aula' ? b.quadros.map((q) => `q:${fnv(q.fala).toString(16)}`) : conteudoDo(b);
  return ks.map((k) => fnv(antigas[k] ?? k).toString(36));
}

/**
 * Na versão 11, seis kanji das unidades 3, 8 e 12 (今 年 毎 半 午 後) passaram para a 17: antes dela,
 * a palavra e a frase de uso vão em kana. Para o retrato, é a mesma coisa que a pessoa já viu com kanji.
 */
const ESCRITA_ANTIGA: Readonly<Record<string, string>> = ESCRITA_ANTES_DA_V11;

/** O retrato da ordem das partes numa versão antiga: unidade → partes → chaves. */
const RETRATOS: Readonly<Record<number, Readonly<Record<string, string>>>> = { 8: RETRATO_V9, 9: RETRATO_V9, 10: RETRATO_V10, 11: RETRATO_V11, 12: RETRATO_V12, 13: RETRATO_V13, 14: RETRATO_V14, 15: RETRATO_V15, 16: RETRATO_V16, 17: RETRATO_V17, 18: RETRATO_V18 };
export function partesDoRetrato(versao: number, unidade: string): string[][] | undefined {
  return RETRATOS[versao]?.[unidade]?.split(',').map((b) => b.split(' '));
}

/**
 * Na versão 3, palavras do A2 que não cabiam na unidade delas foram para uma unidade anterior.
 * Quem já passou da parte em que elas entraram, sem ter feito a unidade de onde vieram, volta para
 * essa parte: senão nunca veria as palavras, e o simulado poderia cobrá-las.
 */
const VINDAS_DE_DEPOIS: readonly { para: string; de: string; palavras: readonly string[] }[] = [
  { para: 'a2-03', de: 'a2-18', palavras: ['うわさ', 'スマホ', 'びっくりする', 'おどろく'] },
  { para: 'a2-04', de: 'a2-16', palavras: ['めんきょ', 'けいさつ', 'こうつう'] },
  { para: 'a2-05', de: 'a2-18', palavras: ['けいざい', 'ゆにゅう', 'ゆしゅつ', 'ぼうえき', 'こくさい', 'アメリカ', 'アジア', 'アフリカ', 'インターネット'] },
  { para: 'a2-07', de: 'a2-16', palavras: ['ていきけん', 'おくれる', 'のりおくれる', 'じゅうたい', 'こむ'] },
  { para: 'a2-08', de: 'a2-13', palavras: ['ピアノ', 'まんが', 'じゅうどう'] },
  { para: 'a2-08', de: 'a2-14', palavras: ['すうがく', 'かがく', 'れきし', 'ちり', 'きょういく', 'がくぶ', 'こうぎ', 'けんきゅうしつ', 'そつぎょう'] },
  { para: 'a2-09', de: 'a2-18', palavras: ['さんせい', 'はんたい'] },
  { para: 'a2-10', de: 'a2-18', palavras: ['火事', '火'] },
  { para: 'a2-11', de: 'a2-13', palavras: ['運動'] },
];

/** A parte (índice) em que a primeira dessas palavras é apresentada na unidade. */
export function parteDasPalavras(u: Unidade, palavras: readonly string[]): number {
  return blocosDa(u).findIndex((b) => b.tipo === 'palavras' && b.palavras.some((p) => palavras.includes(p.jp)));
}

function migrarVindasDeDepois(feitos: Record<string, number>, concluidas: Record<string, number>): void {
  for (const v of VINDAS_DE_DEPOIS) {
    const u = unidadePorId(v.para);
    const f = feitos[v.para];
    if (!u || f === undefined || concluidas[v.de] || (feitos[v.de] ?? 0) > 0) continue;
    const i = parteDasPalavras(u, v.palavras);
    if (i >= 0 && f > i) feitos[v.para] = i;
  }
}

/**
 * O conteúdo de uma parte, como chaves comparáveis: o que ela apresenta ou exercita. Duas versões das
 * partes com o mesmo conteúdo em outra divisão dão as mesmas chaves.
 */
function conteudoDo(b: Bloco): string[] {
  switch (b.tipo) {
    case 'palavras':
    case 'kanji':
      return apresentaDo(b);
    case 'aula':
      return b.quadros.map((q) => `q:${q.fala}`);
    case 'gramatica':
      return b.pontos.map((p) => `g:${p}`);
    case 'formas':
      return b.pontos.map((p) => `f:${p}`);
    case 'frases':
      // Pelo ponto: o montar mudou de frases (da 9 para a 10), mas quem montou as do ponto já praticou.
      return [...new Set(b.exemplos.map((e) => `m:${e.ponto}`))];
    case 'uso':
      return b.exemplos.map((e) => `u:${e.jp}`);
    default:
      return [`b:${b.id}`];
  }
}

/** O que um bloco de palavras ou kanji apresenta, como chaves comparáveis. */
function apresentaDo(b: Bloco): string[] {
  if (b.tipo === 'palavras') return [...b.palavras.map((p) => `p:${p.jp}`), ...(b.kanji ?? []).map((k) => `k:${k.k}${k.leitura}`)];
  if (b.tipo === 'kanji') return b.kanji.map((k) => `k:${k.k}${k.leitura}`);
  return [];
}

function migrarPartes(feitos: Record<string, number>, concluidas: Record<string, number>, versao: number | undefined): void {
  for (const [id, f] of Object.entries(feitos)) {
    const u = unidadePorId(id);
    if (!u) continue;
    const bs = blocosDa(u);
    // Unidade concluída continua concluída: se ganhou partes, foi com palavras de uma unidade anterior, já vista.
    if (concluidas[id]) {
      feitos[id] = Math.max(f, bs.length);
      continue;
    }
    // Com o retrato, até quem tinha feito quase tudo de uma unidade que encolheu é conferido.
    if (f >= bs.length && !(versao !== undefined && RETRATOS[versao])) continue;
    // Da 8 à 11, a ordem antiga vem do retrato: a pessoa segue da primeira parte com algo que
    // ela ainda não fez nela (a gramática que faltava, a frase de uso que passou para antes, o ponto
    // novo, a parte nova). O kanji que saiu da unidade não segura ninguém: ele não está mais nas partes.
    const retrato = versao === undefined ? undefined : partesDoRetrato(versao, id);
    if (retrato) {
      const feito = new Set(retrato.slice(0, f).flat());
      // A escrita antiga (palavra que tinha kanji antes da 11) só vale para os retratos de antes da 11.
      const escrita = (versao as number) < 11 ? ESCRITA_ANTIGA : {};
      const nova = bs.findIndex((b, i) => i > 0 && chavesDoRetrato(b, escrita).some((x) => !feito.has(x)));
      feitos[id] = nova >= 0 ? nova : Math.min(f, bs.length);
      continue;
    }
    // Da 7 para a 8 as partes só foram divididas: o mesmo, com a ordem antiga refeita.
    if (versao === 7) {
      const antiga = montarBlocos(u, palavrasEmOrdem(u), TAMANHO_ATE_V7);
      const feito = new Set(antiga.slice(0, f).flatMap(conteudoDo));
      const nova = bs.findIndex((b, i) => i > 0 && conteudoDo(b).some((x) => !feito.has(x)));
      feitos[id] = nova >= 0 ? nova : Math.min(f, bs.length);
      continue;
    }
    const primeira = bs.findIndex((b) => b.tipo !== 'objetivo' && b.tipo !== 'palavras' && b.tipo !== 'kanji');
    let ate = primeira >= 0 ? Math.min(f, primeira) : f;
    // Da 6 para a 7 as palavras do primeiro ponto passaram para a frente: a pessoa volta para a
    // primeira parte com palavra ou kanji que ela ainda não viu na ordem antiga.
    if (versao === 6) {
      const vistas = new Set(montarBlocos(u, palavrasDa(u), TAMANHO_ATE_V7).slice(0, f).flatMap(apresentaDo));
      const nova = bs.findIndex((b, i) => i > 0 && apresentaDo(b).some((x) => !vistas.has(x)));
      if (nova >= 0) ate = Math.min(ate, nova);
    }
    feitos[id] = ate;
  }
}

export function ensureCursoSave(games: Record<string, unknown>): CursoSave {
  const raw = games.curso as Partial<CursoSave> | undefined;
  const limpar = (o: unknown): Record<string, number> => {
    const out: Record<string, number> = {};
    if (o && typeof o === 'object')
      for (const [k, v] of Object.entries(o)) if (unidadePorId(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) out[k] = Math.floor(v);
    return out;
  };
  const provas: Record<string, ProvaSave> = {};
  if (raw?.provas && typeof raw.provas === 'object')
    for (const [k, v] of Object.entries(raw.provas)) {
      if (!unidadePorId(k) || !v || typeof v !== 'object') continue;
      const p = v as Partial<ProvaSave>;
      const melhor = typeof p.melhor === 'number' && Number.isFinite(p.melhor) ? Math.min(1, Math.max(0, p.melhor)) : 0;
      const tentativas = typeof p.tentativas === 'number' && Number.isFinite(p.tentativas) ? Math.max(0, Math.floor(p.tentativas)) : 0;
      const quando = typeof p.quando === 'number' && Number.isFinite(p.quando) && p.quando > 0 ? p.quando : undefined;
      provas[k] = { melhor, aprovada: p.aprovada === true, tentativas, ...(p.nivelamento ? { nivelamento: true as const } : {}), ...(quando ? { quando } : {}) };
    }
  const nome = typeof raw?.nome === 'string' ? raw.nome.trim().slice(0, 60) : '';
  const m0lido = typeof raw?.modulo0 === 'number' && Number.isFinite(raw.modulo0) ? Math.max(0, Math.floor(raw.modulo0)) : 0;
  const m0 = m0lido > 0 && raw?.modulo0Ordem !== VERSAO_DO_MODULO0 ? migrarModulo0(m0lido) : m0lido;
  const feitos = limpar(raw?.feitos);
  const concluidas = limpar(raw?.concluidas);
  if (raw && raw.partes !== VERSAO_DAS_PARTES) migrarPartes(feitos, concluidas, raw.partes);
  if (raw && (raw.partes ?? 0) < 3) migrarVindasDeDepois(feitos, concluidas);
  const semKanji = Array.isArray(raw?.semKanji) ? [...new Set(raw.semKanji.filter((x): x is string => typeof x === 'string' && !!unidadePorId(x)))] : [];
  const revisouEm = typeof raw?.revisouEm === 'number' && Number.isFinite(raw.revisouEm) && raw.revisouEm > 0 ? raw.revisouEm : 0;
  const nivelouEm = typeof raw?.nivelouEm === 'string' && /^\d{4}-\d{2}-\d{2}$/u.test(raw.nivelouEm) ? raw.nivelouEm : '';
  const teste = typeof raw?.testeKana === 'number' && raw.testeKana > 0 ? Math.min(1, raw.testeKana) : 0;
  const dia = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/u.test(x);
  const freioDias = raw?.freio === true && Array.isArray(raw.freioDias) ? [...new Set(raw.freioDias.filter(dia))].slice(-7) : [];
  const lib = raw?.freioLiberou;
  const freioLiberou = raw?.freio === true && lib && dia(lib.dia) && unidadePorId(lib.unidade) && Number.isInteger(lib.bloco) && lib.bloco >= 0 ? { dia: lib.dia, unidade: lib.unidade, bloco: lib.bloco } : undefined;
  const ritmo: Record<string, number> = {};
  if (raw?.ritmo && typeof raw.ritmo === 'object')
    for (const [k, v] of Object.entries(raw.ritmo).filter(([k]) => dia(k)).sort(([a], [b]) => a.localeCompare(b)).slice(-DIAS_DO_RITMO))
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) ritmo[k] = Math.floor(v);
  const save: CursoSave = { feitos, concluidas, provas, ...(nome ? { nome } : {}), ...(m0 ? { modulo0: m0 } : {}), ...(teste ? { testeKana: teste } : {}), ...(raw?.pulouKana === true ? { pulouKana: true as const } : {}), ...(raw?.viuTeste === true ? { viuTeste: true as const } : {}), ...(revisouEm ? { revisouEm } : {}), ...(nivelouEm ? { nivelouEm } : {}), ...(semKanji.length > 0 ? { semKanji } : {}), ...(raw?.freio === true ? { freio: true as const } : {}), ...(freioDias.length > 0 ? { freioDias } : {}), ...(freioLiberou ? { freioLiberou } : {}), ...(Object.keys(ritmo).length ? { ritmo } : {}), partes: VERSAO_DAS_PARTES, modulo0Ordem: VERSAO_DO_MODULO0 };
  const comecou = raw?.comecou;
  if (comecou && dia(comecou.dia) && Number.isInteger(comecou.partes) && comecou.partes >= 0) save.comecou = { dia: comecou.dia, partes: comecou.partes };
  // O save de antes guardava só os últimos dias do ritmo: o começo é o mais antigo deles, com o que
  // já estava feito antes contado nas partes.
  else if (save.ritmo) save.comecou = { dia: Object.keys(save.ritmo)[0]!, partes: Math.max(0, partesDoCursoFeitas(save) - Object.values(save.ritmo).reduce((a, b) => a + b, 0)) };
  games.curso = save;
  return save;
}

/** As partes do A1 e do A2 já feitas, com a prova vencida contando como uma: a previsão (`ritmo.ts`) conta por elas. */
export function partesDoCursoFeitas(save: CursoSave): number {
  let n = 0;
  for (const u of UNIDADES) n += venceu(save, u.id) ? blocosDa(u).length + 1 : Math.min(blocosDa(u).length, save.feitos[u.id] ?? 0);
  return n;
}

/** Quantos dias o ritmo guarda: a previsão olha as últimas duas semanas, com folga. */
export const DIAS_DO_RITMO = 28;

/** O dia local de `ms`, como AAAA-MM-DD. */
const diaLocal = (ms: number): string => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Mais uma parte nova feita hoje, para a previsão de fim do nível. */
export function contarNoRitmo(save: CursoSave, agora: number): void {
  const r = { ...(save.ritmo ?? {}) };
  const d = diaLocal(agora);
  if (!save.comecou) save.comecou = { dia: d, partes: Math.max(0, partesDoCursoFeitas(save) - 1) };
  r[d] = (r[d] ?? 0) + 1;
  save.ritmo = Object.fromEntries(Object.entries(r).sort(([a], [b]) => a.localeCompare(b)).slice(-DIAS_DO_RITMO));
}

/** O ponto de liberação: a unidade conta como vencida quando a prova dela foi aprovada (80%). */
export function venceu(save: CursoSave, unidade: string): boolean {
  return save.provas[unidade]?.aprovada === true;
}

/** As partes foram feitas até o fim: a prova da unidade pode ser feita. */
export function concluiuBlocos(save: CursoSave, unidade: string): boolean {
  return (save.concluidas[unidade] ?? 0) > 0;
}

/** Guarda o resultado de uma prova. A aprovação não se perde com uma tentativa pior depois. */
export function registrarProva(save: CursoSave, unidade: string, nota: number, aprovada: boolean, agora = Date.now()): void {
  const antes = save.provas[unidade];
  const quando = antes?.quando ?? (aprovada ? agora : undefined);
  save.provas[unidade] = {
    melhor: Math.max(antes?.melhor ?? 0, nota),
    aprovada: aprovada || antes?.aprovada === true,
    tentativas: (antes?.tentativas ?? 0) + 1,
    ...(antes?.nivelamento ? { nivelamento: true as const } : {}),
    ...(quando ? { quando } : {}),
  };
}

/**
 * A primeira unidade é livre; cada outra só abre depois da prova da anterior. Unidade já começada
 * (de antes das provas existirem) continua aberta: progresso feito não se tranca.
 */
export function liberada(save: CursoSave, unidade: string): boolean {
  const i = UNIDADES.findIndex((u) => u.id === unidade);
  if (i < 0) return false;
  return i === 0 || venceu(save, (UNIDADES[i - 1] as Unidade).id) || (save.feitos[unidade] ?? 0) > 0;
}

export interface Lugar {
  unidade: Unidade;
  /** Índice do bloco onde continuar. */
  bloco: number;
  /** As partes estão feitas e falta a prova. */
  prova?: true;
}

/** De onde continuar uma unidade: o primeiro bloco não feito (ou o começo, se já foi toda feita). */
export function ondeContinuar(save: CursoSave, u: Unidade): number {
  const feitos = save.feitos[u.id] ?? 0;
  return feitos >= blocosDa(u).length ? 0 : feitos;
}

/** A próxima lição do curso: a primeira unidade liberada ainda não vencida. Com tudo vencido, nada. */
export function proximaLicao(save: CursoSave): Lugar | null {
  for (const u of UNIDADES) {
    if (!liberada(save, u.id)) return null;
    if (!venceu(save, u.id)) return concluiuBlocos(save, u.id) ? { unidade: u, bloco: 0, prova: true } : { unidade: u, bloco: ondeContinuar(save, u) };
  }
  return null;
}

/**
 * Registra o bloco feito. No último, a unidade fica concluída. Devolve `true` quando a unidade
 * acabou de ser concluída agora.
 */
export function registrarBloco(save: CursoSave, u: Unidade, bloco: number, agora = Date.now()): boolean {
  const total = blocosDa(u).length;
  const antes = save.feitos[u.id] ?? 0;
  save.feitos[u.id] = Math.max(antes, Math.min(total, bloco + 1));
  if (save.feitos[u.id]! > antes) contarNoRitmo(save, agora);
  if (bloco + 1 < total) return false;
  save.concluidas[u.id] = (save.concluidas[u.id] ?? 0) + 1;
  return true;
}

/** Como cada parte aparece na página da unidade: feita (dá para rever), a próxima, ou trancada. */
export type EstadoDaParte = 'feita' | 'proxima' | 'trancada';

/**
 * O estado de cada parte da unidade. As feitas abrem de novo quando a pessoa quiser; a seguinte é
 * a próxima; as outras esperam, para nada aparecer antes de ser ensinado. Unidade aprovada (até
 * pelo nivelamento) abre todas.
 */
export function estadoDasPartes(save: CursoSave, u: Unidade): EstadoDaParte[] {
  const blocos = blocosDa(u);
  const feitos = venceu(save, u.id) ? blocos.length : Math.min(save.feitos[u.id] ?? 0, blocos.length);
  return blocos.map((_, i) => (i < feitos ? 'feita' : i === feitos ? 'proxima' : 'trancada'));
}

/**
 * A parte já foi feita e está sendo revista: não conta de novo, nem dá moeda. A última só conta
 * como revista se a unidade já foi concluída (senão é ela que conclui).
 */
export function revendoParte(save: CursoSave, u: Unidade, bloco: number): boolean {
  // Unidade aprovada (até pelo nivelamento, com `feitos` 0): toda parte aberta é revista.
  if (venceu(save, u.id)) return true;
  const feitos = save.feitos[u.id] ?? 0;
  if (bloco >= feitos) return false;
  return bloco + 1 < blocosDa(u).length || concluiuBlocos(save, u.id);
}

/**
 * O que a parte tem, para a página da unidade: com 7 "Vocabulário" e 6 "Gramática" na lista, não
 * dava para achar a parte em que se errou (o aluno metódico, perfil 3). Só para parte já feita: a
 * que ainda não foi feita não mostra o que vai ensinar.
 */
export function resumoDaParte(b: Bloco): { jp: string; kana?: string }[] {
  const ate = <T,>(xs: readonly T[], n = 3): (T | { jp: string })[] => [...xs.slice(0, n), ...(xs.length > n ? [{ jp: '…' }] : [])];
  switch (b.tipo) {
    case 'palavras':
      return ate(b.palavras.map((p) => ({ jp: p.jp, kana: p.kana })));
    case 'kanji':
      return ate(b.kanji.map((k) => ({ jp: k.k, kana: k.leitura })), 5);
    case 'aula':
    case 'gramatica':
    case 'formas':
    case 'frases': {
      // A aula e o montar frases levam no id o primeiro ponto do grupo.
      const pontos = 'pontos' in b ? b.pontos : [b.id.split(':')[1] ?? ''];
      return pontos.filter((p) => GRAMATICA[p]).map((p) => ({ jp: partesDoPonto(p).grande }));
    }
    default:
      return [];
  }
}

/** Minutos de cada parte, em média (docs/curso.md, "A lição"). */
export const MINUTOS_POR_PARTE = 5;

/**
 * Quanto a unidade leva, dito a quem vai fazer: a doc prometia 20 a 30 minutos, e a unidade 1 leva
 * mais de duas horas. Com o tamanho certo, dá para planejar as sessões.
 */
export function duracaoDaUnidade(partes: number): string {
  const meias = Math.max(1, Math.round((partes * MINUTOS_POR_PARTE) / 30));
  const horas = Math.floor(meias / 2);
  const tempo = meias === 1 ? 'uns 30 minutos' : `umas ${horas === 1 ? 'uma hora' : `${horas} horas`}${meias % 2 ? ' e meia' : ''}`;
  return `${partes} partes de uns ${MINUTOS_POR_PARTE} minutos: ${tempo} no total. ${meias > 1 ? `Dá para fazer em ${meias} sessões de meia hora` : 'Cabe numa sessão'}; o curso guarda onde você parou.`;
}

/** Partes sem exercício: no caminho normal, a seguinte já abre, sem a tela de intervalo no meio. */
const SEM_EXERCICIO: ReadonlySet<TipoBloco> = new Set(['objetivo', 'aula', 'gramatica', 'notas']);

/** Depois desta parte vem a tela de intervalo? Revendo, sempre: é dela que se volta à unidade. */
export function pausaDepois(b: Bloco, revendo: boolean): boolean {
  return revendo || !SEM_EXERCICIO.has(b.tipo);
}

/* ───────── Prática ───────── */

export interface ItemPratica {
  /** Único na unidade. */
  id: string;
  tipo: 'palavra' | 'kanji';
  /** A carta que a resposta avalia. */
  carta: string;
  /** O que aparece na pergunta. */
  jp: string;
  kana: string;
  /** Kanji: o caractere em destaque dentro de `jp`. */
  destaque?: string;
  /** A resposta certa (significado da palavra ou leitura do kanji). */
  certa: string;
  /** Respostas que não podem ser alternativa errada (outra leitura do mesmo kanji, o mesmo sentido). */
  evitar: readonly string[];
}

/**
 * Todos os sentidos da palavra, sem o que está entre parênteses, para não pôr como errada uma
 * alternativa que quer dizer a mesma coisa. Antes só o primeiro contava, e はい ("sim") saía junto
 * de うん ("é, sim (casual)"), となり junto de そば ("pertinho, ao lado").
 */
export function sentidosDe(pt: string): string[] {
  const out: string[] = [];
  for (const parte of pt.split(/[,;](?![^(]*\))/)) {
    const sem = parte.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
    // A cabeça, antes do parêntese, também conta: させる ("fazer (alguém) fazer") saía como
    // errada de する ("fazer") na prática do português para o japonês.
    const cabeca = parte.split('(')[0]!.trim().toLowerCase();
    for (const x of [sem, cabeca]) if (x.length > 0 && !out.includes(x)) out.push(x);
  }
  return out;
}

/** Algum sentido de `pt` já está em `vistos`? */
export const algumSentidoEm = (pt: string, vistos: ReadonlySet<string>): boolean => sentidosDe(pt).some((s) => vistos.has(s));

export function itemDaPalavra(p: Palavra): ItemPratica {
  return { id: `w:${p.jp}`, tipo: 'palavra', carta: cartaDaPalavra(p), jp: p.jp, kana: p.kana, certa: p.pt, evitar: [] };
}

export function itemDoKanji(k: KanjiDaUnidade): ItemPratica {
  const p = palavraDoCurso(k.em);
  const todas = new Set<string>();
  for (const u of UNIDADES) for (const x of u.kanji) if (x.k === k.k) todas.add(x.leitura);
  return { id: `k:${k.k}:${k.leitura}`, tipo: 'kanji', carta: cartaDaLeitura(k), jp: k.em, kana: p?.kana ?? k.leitura, destaque: k.k, certa: k.leitura, evitar: [...todas] };
}

/**
 * Todos os itens de prática do curso até a unidade de ordem `ate` (inclusive), na ordem. Com
 * `nivel`, só os desse nível (a revisão e o simulado do A2 cobram o A2).
 */
const itensProntos = new Map<string, readonly ItemPratica[]>();

export function itensAte(ate: number, nivel?: Nivel): readonly ItemPratica[] {
  // Os dados não mudam: monta uma vez por corte (a prova e o simulado pedem o mesmo corte muitas vezes).
  const chave = `${ate}:${nivel ?? ''}`;
  const pronto = itensProntos.get(chave);
  if (pronto) return pronto;
  const out: ItemPratica[] = [];
  for (const u of UNIDADES) {
    if (u.ordem > ate) break;
    if (nivel && u.nivel !== nivel) continue;
    for (const p of palavrasDa(u)) out.push(itemDaPalavra(p));
    for (const k of u.kanji) out.push(itemDoKanji(k));
  }
  itensProntos.set(chave, out);
  return out;
}

/**
 * As leituras de kanji já ensinadas: as das partes feitas (e a da parte `agora`, que acabou de
 * apresentar), e todas as das unidades aprovadas, menos as puladas sem os kanji. A carta da leitura
 * era uma por kanji (k:人#reading servia a じん e a ひと; hoje cada par tem a sua): só pela carta, ひと caía como alternativa
 * errada antes do cartão de 人 = ひと (o aluno metódico, perfil 3).
 */
export function leiturasVistas(save: CursoSave, agora?: { unidade: Unidade; bloco: number }): Set<string> {
  const out = new Set<string>();
  for (const u of UNIDADES) {
    const ate = agora?.unidade.id === u.id ? Math.max(save.feitos[u.id] ?? 0, agora.bloco + 1) : (save.feitos[u.id] ?? 0);
    if (venceu(save, u.id) && !(save.semKanji ?? []).includes(u.id)) for (const k of u.kanji) out.add(itemDoKanji(k).id);
    else if (ate > 0) for (const b of blocosDa(u).slice(0, ate)) for (const k of kanjiDoBloco(b)) out.add(itemDoKanji(k).id);
  }
  return out;
}

/** Os itens conhecidos sem as leituras de kanji ainda não ensinadas. */
export function soOVisto(itens: readonly ItemPratica[], vistas: ReadonlySet<string>): ItemPratica[] {
  return itens.filter((i) => i.tipo !== 'kanji' || vistas.has(i.id));
}

/** No mini-teste, quantas perguntas da unidade. */
export const PERGUNTAS_DO_MINITESTE = 8;

/** Os itens do mini-teste: um sorteio dos itens da unidade, todos já apresentados nos blocos antes. */
export function itensDoMiniteste(u: Unidade, rng: Rng): ItemPratica[] {
  const daUnidade = [...palavrasDa(u).map(itemDaPalavra), ...u.kanji.map(itemDoKanji)];
  return shuffle(rng, daUnidade).slice(0, PERGUNTAS_DO_MINITESTE);
}

/** Os kanji que o bloco apresenta: os da parte de kanji e os que entram no cartão da palavra. */
export function kanjiDoBloco(b: Bloco): readonly KanjiDaUnidade[] {
  return b.tipo === 'kanji' ? b.kanji : b.tipo === 'palavras' ? (b.kanji ?? []) : [];
}

/** Itens do bloco que viram pergunta. */
export function itensDoBloco(b: Bloco): ItemPratica[] {
  if (b.tipo === 'palavras') return [...b.palavras.map(itemDaPalavra), ...(b.kanji ?? []).map(itemDoKanji)];
  if (b.tipo === 'kanji') return b.kanji.map(itemDoKanji);
  return [];
}

/** Na revisão de nível, quantas perguntas (do próprio nível). */
export const PERGUNTAS_DA_REVISAO = 10;

/** Os já apresentados, dos menos firmes para os mais firmes; empate em ordem sorteada. */
function maisFracos(itens: readonly ItemPratica[], cards: Readonly<Record<string, CardState>>, rng: Rng, n: number): ItemPratica[] {
  const vistos = itens.filter((i) => foiApresentado(cards, i.carta));
  const estab = (i: ItemPratica) => cards[i.carta]?.stability ?? 0;
  return shuffle(rng, vistos)
    .sort((a, b) => estab(a) - estab(b))
    .slice(0, n);
}

/** Os itens da revisão: os já apresentados, dos menos firmes para os mais firmes. */
export function itensDaRevisao(u: Unidade, cards: Readonly<Record<string, CardState>>, rng: Rng): ItemPratica[] {
  return maisFracos(itensAte(u.ordem - 1, u.nivel), cards, rng, PERGUNTAS_DA_REVISAO);
}

export const PERGUNTAS_DO_AQUECIMENTO = 3;

/**
 * O aquecimento antes da unidade: perguntas do que já foi visto nas unidades anteriores, das com
 * menor chance de lembrar agora (retrievability do FSRS). Antes era só a unidade anterior e pela
 * estabilidade: a palavra fraca da unidade 2 nunca voltava no aquecimento da 5.
 */
export function aquecimentoDa(u: Unidade, cards: Readonly<Record<string, CardState>>, rng: Rng, now = Date.now()): ItemPratica[] {
  if (u.ordem <= 1) return [];
  const vistos = itensAte(u.ordem - 1).filter((i) => foiApresentado(cards, i.carta));
  return shuffle(rng, vistos)
    .sort((a, b) => retrievability(cards[a.carta], now) - retrievability(cards[b.carta], now))
    .slice(0, PERGUNTAS_DO_AQUECIMENTO);
}

export interface Pergunta {
  item: ItemPratica;
  opcoes: string[];
  /** A opção certa: o sentido (japonês → português) ou, na inversa, a palavra em japonês. */
  certa: string;
  /** Português → japonês: mostra o sentido e as opções são palavras (o formato da prova). */
  inversa?: true;
  /** De onde veio cada alternativa errada: para explicar o erro ("essa é a de 〇〇"). */
  origem: Readonly<Record<string, ItemPratica>>;
}

/** O que mais pesa para uma alternativa errada parecer com a certa. */
export interface HistoricoDaPergunta {
  /** Itens (id) que a pessoa já marcou no lugar deste: voltam primeiro, nos dois sentidos. */
  confundidas?: readonly string[];
  /** Itens (id) que já apareceram como errada neste: perdem peso, para variar. */
  usadas?: readonly string[];
  /** Pergunta ao contrário: do português para a palavra japonesa (só palavra). */
  inversa?: boolean;
}

const KANJI = /[一-鿿々]/u;

/** Quanto `o` se parece com `item`, do ponto de vista de quem está aprendendo. */
export function parecenca(item: ItemPratica, o: ItemPratica): number {
  return medirParecenca(item)(o);
}

interface Tracos {
  /** Caracteres de `jp` (sem repetir), cada um com o peso: kanji pesa mais. */
  jp: Map<string, number>;
  kana: Set<string>;
  tamanhoKana: number;
  certa: Set<string>;
  tamanhoCerta: number;
}

const TRACOS = new WeakMap<ItemPratica, Tracos>();
function tracosDe(i: ItemPratica): Tracos {
  let t = TRACOS.get(i);
  if (!t) {
    t = {
      jp: new Map([...new Set(i.jp)].map((c) => [c, KANJI.test(c) ? 3 : 1])),
      kana: new Set(i.kana),
      tamanhoKana: [...i.kana].length,
      certa: new Set(i.certa),
      tamanhoCerta: [...i.certa].length,
    };
    TRACOS.set(i, t);
  }
  return t;
}

/** `parecenca` com o lado do item já calculado, para comparar com muitos de uma vez. */
function medirParecenca(item: ItemPratica): (o: ItemPratica) => number {
  const a = tracosDe(item);
  if (item.tipo === 'palavra')
    // A pergunta mostra a palavra: confunde mais a que tem o mesmo kanji, os mesmos kana, o mesmo tamanho.
    return (o) => {
      const b = tracosDe(o);
      let s = 0;
      for (const [c, peso] of b.jp) if (a.jp.has(c)) s += peso;
      for (const c of b.kana) if (a.kana.has(c)) s += 0.5;
      if (Math.abs(b.tamanhoKana - a.tamanhoKana) <= 1) s += 1;
      return s;
    };
  // A pergunta é a leitura: confunde mais a leitura com os mesmos kana e o mesmo tamanho (にち e にん).
  return (o) => {
    const b = tracosDe(o);
    let s = 0;
    for (const c of b.certa) if (a.certa.has(c)) s += 1.5;
    if (o.certa[0] === item.certa[0]) s += 1;
    if (b.tamanhoCerta === a.tamanhoCerta) s += 1;
    if (o.destaque && o.destaque === item.destaque) s += 1;
    return s;
  };
}

/**
 * Monta a pergunta do item. As alternativas erradas saem só de itens do mesmo tipo já
 * apresentados e nunca são outra resposta certa. Entre essas, vão as mais parecidas com a certa
 * (`parecenca`), as do bloco e as que a pessoa já confundiu; as que já apareceram perdem peso e um
 * pouco de sorte varia o resto. `n` é quantas opções no total (`opcoesPara` do core/ensino.ts).
 */
export function montarPergunta(
  item: ItemPratica,
  doBloco: readonly ItemPratica[],
  conhecidos: readonly ItemPratica[],
  cards: Readonly<Record<string, CardState>>,
  n: number,
  rng: Rng,
  historico: HistoricoDaPergunta = {},
): Pergunta {
  const inversa = !!historico.inversa && item.tipo === 'palavra';
  // Na inversa, a opção é a palavra japonesa; o resto (quem pode ser errada) é igual.
  const opcaoDe = (o: ItemPratica) => (inversa ? o.jp : o.certa);
  const proibidas = new Set([item.certa, ...item.evitar]);
  const noBloco = new Set(doBloco.map((o) => o.id));
  const confundidas = new Set(historico.confundidas ?? []);
  const usadas = new Set(historico.usadas ?? []);
  const medir = medirParecenca(item);
  // O tamanho perto do da certa, e mais curta ou mais longa por sorteio: marcar a palavra mais curta
  // acertava 63% da revisão de duas opções do português para o japonês (acaso 50%).
  const tamanho = (o: ItemPratica) => [...opcaoDe(o)].length;
  const daCerta = tamanho(item);
  const vistos = new Set<string>();
  const candidatos: { o: ItemPratica; peso: number; t: number }[] = [];
  for (const o of [...doBloco, ...conhecidos]) {
    if (vistos.has(o.id)) continue;
    vistos.add(o.id);
    if (o.tipo !== item.tipo || o.id === item.id || proibidas.has(o.certa)) continue;
    // Leitura de kanji: a errada nunca é de outro kanji da mesma palavra. Em 会社員, かい contra
    // いん e しゃ se resolvia por eliminação, olhando a leitura da palavra inteira.
    if (item.tipo === 'kanji' && o.jp === item.jp) continue;
    const t = tamanho(o);
    let peso = medir(o) + rng() * 2 - Math.min(2, 0.5 * Math.abs(t - daCerta));
    if (noBloco.has(o.id)) peso += 1.5;
    if (confundidas.has(o.id)) peso += 10;
    if (usadas.has(o.id)) peso -= 2;
    candidatos.push({ o, peso, t });
  }
  const sentidos = new Set(item.tipo === 'palavra' ? sentidosDe(item.certa) : []);
  const erradas: string[] = [];
  const origem: Record<string, ItemPratica> = {};
  // "Já apresentado" sem a carta exata varre as cartas: varre uma vez só, e só se precisar.
  let apresentados: Set<string> | null = null;
  const foiVisto = (carta: string) => !!cards[carta] || (apresentados ??= itensApresentados(cards)).has(itemDe(carta));
  // Tira sempre o de maior peso (são poucas as erradas: mais barato que ordenar tudo).
  // Leitura de kanji com duas opções era cara ou coroa: no mínimo três.
  const total = item.tipo === 'kanji' ? Math.max(3, n) : n;
  // Quantas erradas ficam mais curtas que a certa é sorteado: nem a mais curta, nem a do meio, nem a
  // mais longa se destacam.
  const curtas = Math.floor(rng() * total);
  let jaCurtas = 0;
  const ajuste = ({ o, t }: { o: ItemPratica; t: number }) => {
    // A que a pessoa já confundiu volta de qualquer tamanho.
    if (t === daCerta || confundidas.has(o.id)) return 0;
    const faltaCurta = jaCurtas < curtas;
    const faltaLonga = erradas.length - jaCurtas < total - 1 - curtas;
    return (t < daCerta ? faltaCurta : faltaLonga) ? 1.5 : -1.5;
  };
  while (erradas.length < total - 1 && candidatos.length > 0) {
    let m = 0;
    let melhor = candidatos[0]!.peso + ajuste(candidatos[0]!);
    for (let i = 1; i < candidatos.length; i++) {
      const v = candidatos[i]!.peso + ajuste(candidatos[i]!);
      if (v > melhor) {
        melhor = v;
        m = i;
      }
    }
    const { o } = candidatos[m]!;
    candidatos[m] = candidatos[candidatos.length - 1]!;
    candidatos.pop();
    if (erradas.includes(opcaoDe(o)) || opcaoDe(o) === opcaoDe(item)) continue;
    if (item.tipo === 'palavra' && algumSentidoEm(o.certa, sentidos)) continue;
    if (!foiVisto(o.carta)) continue;
    if (tamanho(o) < daCerta) jaCurtas++;
    erradas.push(opcaoDe(o));
    origem[opcaoDe(o)] = o;
    if (item.tipo === 'palavra') for (const s of sentidosDe(o.certa)) sentidos.add(s);
  }
  return { item, opcoes: shuffle(rng, [opcaoDe(item), ...erradas]), certa: opcaoDe(item), origem, ...(inversa ? { inversa: true as const } : {}) };
}

/** A frase que explica a alternativa errada marcada: o que ela é de verdade. */
export function explicacaoDoErro(p: Pergunta, escolhida: string): string | null {
  const o = p.origem[escolhida];
  if (!o) return null;
  if (o.tipo === 'palavra' && p.inversa) return `Você marcou ${o.jp === o.kana ? o.jp : `${o.jp} (${o.kana})`}, que quer dizer “${o.certa}”.`;
  if (o.tipo === 'palavra') return `Você marcou “${escolhida}”, que é ${o.jp === o.kana ? o.jp : `${o.jp} (${o.kana})`}.`;
  return o.jp === o.destaque ? `Você marcou ${escolhida}, que é a leitura de ${o.destaque}.` : `Você marcou ${escolhida}, que é a leitura de ${o.destaque} em ${o.jp} (${o.kana}).`;
}
