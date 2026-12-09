/**
 * Provas do curso (docs/curso.md, fase 3), sem tela.
 *
 * - **Prova de unidade:** no fim de cada unidade. Passa com 80% no total e com o mínimo em cada
 *   seção que mede o objetivo da unidade (gramática, escuta e produção, 2/3 de cada): antes só o
 *   total contava, e dava para zerar a gramática e passar. Quem não passa revê e pratica o que
 *   errou e refaz com outra prova (outra semente), que volta ao que errou em outro formato.
 * - **Código:** cada prova tem um código (U04-K7QH) que guarda a unidade e a semente. O mesmo código
 *   gera sempre a mesma prova, então a folha impressa e o gabarito no site batem, em qualquer
 *   aparelho e para qualquer pessoa. Na tela, a revisão pega o que está mais fraco na memória e a
 *   prova volta ao que a pessoa errou (`PlanoDaProva`): esses ids de itens vão no próprio código,
 *   depois da semente (U04-K7QH-B3KA-…), e o código continua gerando a prova inteira sozinho.
 * - **Nivelamento:** quem já sabe algo responde poucas questões por unidade, com "Não sei", e começa
 *   da primeira unidade em que não passou. É a única cobrança de algo não apresentado no curso, e é
 *   pedida pela pessoa (docs/ensino.md, exceções).
 *
 * As alternativas erradas saem só de itens do curso até a unidade da prova, todas já ensinadas a
 * quem chegou ali pelo caminho normal, e nunca são outra resposta certa.
 */
import { jlptDo, palavrasDa, UNIDADES, type Unidade } from '../content/curso';
import { GRAMATICA_EM_KANA, NOMES } from '../content/curso/exemplos';
import { foiApresentado } from '../core/ensino';
import { hashString, seededRng, shuffle, type Rng } from '../core/rng';
import { retrievability, type CardState } from '../core/srs';
import { exemplosDaUnidade, exemplosDoPonto, leituraDa, unidadeDoPonto, type Exemplo, type FalaDoDialogoMontada, type Leitura, type Peca } from './exemplos';
import { cabeAli, classeDaPeca, confereKana, gramaticaAte, grupoDe, lacunaDo, pecasDoPonto, pontoDaPeca, type Lacuna } from './exercicios';
import { perguntasDeForma, type PerguntaDeForma } from './formas';
import { compreensaoDo, type PerguntaDeCompreensao } from './compreensao';
import { ENUNCIADOS_JLPT } from '../content/curso/formatos-jlpt';
import { conversasDoSimulado, formatosDoSimulado, gramaticaDoSimulado, type FormatosDoSimulado, escutaDoSimulado, escutaDoSimuladoAte, leituraDaProva, textosDoSimulado, textosDoSimuladoAte } from './leituras-do-simulado';
import { escutaDa, type Escuta, type ImediataMontada } from './partes-novas';
import { mudadasDaFrase, variantesDaFrase } from './variantes';
import { algumSentidoEm, explicacaoDoErro, itemDoKanji, itensAte, parecenca, pistasDoUso, sentidosDe, temSentido, type ItemPratica } from './motor';

export const NOTA_MINIMA = 0.8;
/** A prova direta (sem ter feito as partes) pede mais: ela vale como a unidade inteira. */
export const NOTA_MINIMA_DIRETA = 0.9;
/** Mínimo em cada seção que conta (gramática, escuta e produção) na prova da unidade. */
export const MINIMO_DA_SECAO = 2 / 3;
/** Mínimo em cada parte do simulado. */
export const MINIMO_DA_PARTE = 0.6;
/** Na prova direta, os kanji só entram como vistos com pelo menos isto das leituras certas. */
export const LEITURAS_PARA_KANJI = 0.75;
/** Alternativas por questão na prova (a prática usa 2 ou 3). */
export const OPCOES_PROVA = 4;
/** Questões de vocabulário da própria unidade e de revisão das anteriores. */
export const QUESTOES_DA_UNIDADE = 12;
export const QUESTOES_DE_REVISAO = 4;
/**
 * Frases da unidade na prova dela: gramática (uma por ponto, até 6, duas de transformar a forma
 * quando o ponto tem tabela), entender ouvindo e produzir (uma palavra ditada, uma do português para
 * o japonês e uma frase para montar). Sem isso a prova só cobrava escolher.
 */
/**
 * Produção da prova: ditado, escrever e duas frases montadas. Com uma frase só, um falso negativo do
 * corretor reprovava a prova inteira (avaliação cega de 08/12/2026: 96% e reprovado).
 */
export const FRASES_DA_UNIDADE = { gramatica: 6, escuta: 3, producao: 4 } as const;
export const PRODUCAO_DA_UNIDADE: readonly ('ditado' | 'escrever' | 'montar')[] = ['ditado', 'escrever', 'montar', 'montar'];
/** Das questões de gramática, quantas são de transformar a forma (quando há tabela). */
export const FORMAS_NA_PROVA = 2;
/**
 * O simulado do nível, na unidade de revisão, nas partes do JLPT: vocabulário (文字・語彙),
 * gramática (文法), leitura (読解) e escuta (聴解). A produção não existe no JLPT, mas o curso cobra:
 * escolher entre quatro não mostra que a pessoa sabe escrever.
 */
/**
 * Na prova da unidade, as perguntas sobre o texto da unidade (a leitura graduada): as duas de
 * compreensão e uma de "o que o texto diz". Auditoria de 05/12/2026 (pilar 4, B7): a prova da
 * unidade não tinha leitura, e quem lia mal passava.
 */
export const LEITURA_DA_UNIDADE = 3;
/** Na escuta do simulado: perguntas sobre conversa (課題理解, ポイント理解) e de resposta imediata (即時応答). */
export const CONVERSAS_DO_SIMULADO = 3;
export const IMEDIATAS_DO_SIMULADO = 3;
/** Os formatos do JLPT novos (P1-M7, FORMATOS_JLPT_NO_SIMULADO) vêm além destes: 表記, 言い換え e 用法 no vocabulário e 発話表現 na escuta. */
export const SIMULADO = { vocabulario: 16, gramatica: 12, leitura: 8, escuta: 10, producao: 4 } as const;
/**
 * Quantas questões de completar do simulado podem vir com a tradução embaixo. Antes eram dois terços; o
 * JLPT não traduz, e a tradução deixava achar a peça pelo sentido (avaliação cega de 08/12/2026, item 14).
 */
export const COM_TRADUCAO_NO_SIMULADO = 3;
/** Nas unidades 5, 10 e 15 de cada nível, a prova ganha uma revisão de tudo o que o nível já ensinou. */
export const UNIDADES_COM_ACUMULADO: readonly number[] = [5, 10, 15];
export const ACUMULADO = 20;

export type Secao = 'vocabulario' | 'gramatica' | 'leitura' | 'escuta' | 'producao' | 'acumulado';
export const SECOES: readonly Secao[] = ['vocabulario', 'gramatica', 'leitura', 'escuta', 'producao', 'acumulado'];
export const NOME_SECAO: Readonly<Record<Secao, string>> = {
  vocabulario: 'Vocabulário · 文字・語彙',
  gramatica: 'Gramática · 文法',
  leitura: 'Leitura · 読解',
  escuta: 'Escuta · 聴解',
  producao: 'Produção · escrever e montar',
  acumulado: 'Revisão do nível até aqui',
};

/** hyouki: 表記 do JLPT, a palavra em kana e as grafias em kanji (só no simulado). */
export type TipoQuestao = 'significado' | 'palavra' | 'leitura' | 'hyouki';

interface QuestaoBase {
  n: number;
  secao: Secao;
  enunciado: string;
  /** As alternativas. Vazio nas questões de digitar e de montar. */
  opcoes: string[];
  certa: string;
}

/** Questão de uma palavra ou de um kanji do curso. */
export interface QuestaoDeItem extends QuestaoBase {
  tipo: TipoQuestao;
  item: ItemPratica;
  /** De onde veio cada alternativa errada, para explicar o erro ("você marcou X, que é Y"). */
  origem?: Readonly<Record<string, ItemPratica>>;
}

/**
 * Questão de frase (na prova da unidade e no simulado):
 * - completar: a frase com a lacuna; as opções são peças em japonês (`leituras` tem o kana delas);
 * - texto: um texto da leitura graduada; as opções dizem o que ele conta, em português;
 * - compreensao: um texto e uma pergunta sobre ele (quem, onde, por quê), escrita à mão;
 * - escuta: a frase só no áudio; as opções são o sentido, em português.
 */
export interface QuestaoDeFrase extends QuestaoBase {
  tipo: 'completar' | 'texto' | 'compreensao' | 'escuta' | 'conversa' | 'imediata' | 'iikae' | 'youhou' | 'hatsuwa';
  /** No 用法: a palavra cuja melhor frase se escolhe. */
  palavra?: { t: string; kana: string; pt: string };
  /** Na conversa: as falas que tocam (a `frase` é a que responde) e a situação, em português. */
  falas?: FalaDoDialogoMontada[];
  contexto?: string;
  frase: Exemplo;
  antes?: Peca[];
  depois?: Peca[];
  leituras?: Record<string, string>;
  texto?: Leitura;
  /** Completar sem a tradução embaixo: as erradas são partículas que ali não cabem (lacunaSemTraducao). */
  semTraducao?: true;
  /** No 発話表現: a fala de cada alternativa (pelo texto dela); as três tocam e nenhuma aparece escrita antes de responder. */
  faladasDasOpcoes?: Readonly<Record<string, Exemplo>>;
  /** Na escuta, a frase de cada alternativa errada. */
  origemFrase?: Readonly<Record<string, Exemplo>>;
  /** No simulado, os kanji que ficam sem furigana (os já ensinados, como no JLPT). */
  semFurigana?: readonly string[];
}

/** Transformar a forma (食べる → 食べます), como na parte Formas da unidade. */
export interface QuestaoDeForma extends QuestaoBase {
  tipo: 'forma';
  forma: PerguntaDeForma;
}

/**
 * Produzir em vez de escolher:
 * - ditado: a palavra só no áudio; a pessoa digita em kana;
 * - escrever: o sentido em português; a pessoa digita a palavra em kana;
 * - montar: a frase em português e as peças embaralhadas, com duas sobrando.
 */
export interface QuestaoDeProducao extends QuestaoBase {
  tipo: 'ditado' | 'escrever' | 'montar';
  /** A palavra do ditado e do escrever. */
  alvo?: ItemPratica;
  /** A frase do montar. */
  frase?: Exemplo;
  /** As peças do montar, embaralhadas (as da frase e as duas que sobram). */
  pecas?: { t: string; kana: string }[];
  /** As respostas que valem (no montar, as ordens em que a frase continua certa). */
  aceitas: string[];
}

export type Questao = QuestaoDeItem | QuestaoDeFrase | QuestaoDeForma | QuestaoDeProducao;

export const deItem = (q: Questao): q is QuestaoDeItem => 'item' in q;
export const deFrase = (q: Questao): q is QuestaoDeFrase => q.tipo === 'completar' || q.tipo === 'texto' || q.tipo === 'compreensao' || q.tipo === 'escuta' || q.tipo === 'conversa' || q.tipo === 'imediata' || q.tipo === 'iikae' || q.tipo === 'youhou' || q.tipo === 'hatsuwa';
/** Questão que só se ouve (a frase, a conversa ou a fala da resposta imediata). */
export const deOuvir = (q: Questao): q is QuestaoDeFrase => q.tipo === 'escuta' || q.tipo === 'conversa' || q.tipo === 'imediata' || q.tipo === 'hatsuwa';
/** O que toca na questão de ouvir: a frase, a fala ou as falas da conversa. */
export const audioDaQuestao = (q: Questao): readonly Exemplo[] =>
  !deOuvir(q) ? [] : q.tipo === 'hatsuwa' && q.faladasDasOpcoes ? q.opcoes.map((o) => q.faladasDasOpcoes![o]!) : q.tipo === 'conversa' && q.falas ? q.falas : [q.frase];
export const deForma = (q: Questao): q is QuestaoDeForma => q.tipo === 'forma';
export const deProducao = (q: Questao): q is QuestaoDeProducao => q.tipo === 'ditado' || q.tipo === 'escrever' || q.tipo === 'montar';
/** A resposta é digitada (ditado e escrever). */
export const digitada = (q: Questao): boolean => q.tipo === 'ditado' || q.tipo === 'escrever';
/** Questão de escolher entre alternativas. */
export const deEscolher = (q: Questao): q is Exclude<Questao, QuestaoDeProducao> => !deProducao(q);

/** Os números das peças (contando de 1) que montam a resposta, na ordem; peça repetida usa a próxima. */
export function numerosDasPecas(pecas: readonly { t: string }[], resposta: string): number[] {
  const usadas = new Set<number>();
  return resposta.split(' ').map((t) => {
    const i = pecas.findIndex((p, j) => p.t === t && !usadas.has(j));
    usadas.add(i);
    return i + 1;
  });
}

/** As peças escolhidas no montar viram uma resposta só, nesta forma. */
export const juntarPecas = (pecas: readonly string[]): string => pecas.join(' ');

/** A resposta vale? Na de escolher, a alternativa certa; na digitada, a palavra em kana ou com kanji; no montar, uma ordem certa. */
export function acertou(q: Questao, resposta: string | undefined): boolean {
  if (resposta === undefined) return false;
  if (deProducao(q)) return digitada(q) ? q.aceitas.some((a) => confereKana(resposta, a, q.alvo?.jp)) : q.aceitas.includes(resposta);
  return resposta === q.certa;
}

export interface Prova {
  codigo: string;
  unidade: Unidade;
  questoes: Questao[];
}

/* ───────── Código ───────── */

// Sem 0/O, 1/I/L: o código é digitado à mão a partir da folha.
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const TAM_SEMENTE = 4;

export function novaSemente(rng: Rng = Math.random): string {
  let s = '';
  for (let i = 0; i < TAM_SEMENTE; i++) s += LETRAS[Math.floor(rng() * LETRAS.length)];
  return s;
}

/**
 * O que a tela sabe pelo save e entra na prova: os itens mais fracos na memória, para a revisão
 * (`fracos`, ids), e o que a pessoa errou na tentativa anterior (`voltar`, `chave@formato` de
 * `chaveDoErro`), para a prova voltar a isso em outro formato. Vai dentro do código, como índices de
 * uma lista fixa da unidade: sem isso, a folha impressa de dentro da prova e o gabarito pelo código
 * saíam diferentes da prova da tela. Só ids de itens do curso, nada da pessoa. `semKanji`: as
 * unidades puladas sem os kanji (`CursoSave.semKanji`): a revisão e as erradas não usam esses kanji,
 * que a pessoa não viu.
 */
export interface PlanoDaProva {
  fracos: readonly string[];
  voltar: readonly string[];
  semKanji?: readonly string[];
  /**
   * A prova de número par (a 2ª, a 4ª...): usa o outro texto de leitura e prefere a outra metade das
   * frases no montar e na escuta. A prova refeita repetia o texto e as frases de montar da anterior
   * (avaliação cega de 08/12/2026); só o que errou deve voltar.
   */
  outra?: true;
}

/** A metade das frases que a prova prefere: as de um lado do hash numa prova, as do outro na seguinte. */
const daMetade = (plano: PlanoDaProva) => (e: Exemplo): boolean => (Math.abs(hashString(e.jp)) % 2 === 1) === !!plano.outra;
/** As frases da metade desta prova primeiro, cada lado embaralhado. */
const metadeAntes = (rng: Rng, frases: readonly Exemplo[], metade: (e: Exemplo) => boolean): Exemplo[] => [...shuffle(rng, frases.filter(metade)), ...shuffle(rng, frases.filter((e) => !metade(e)))];

/** Os itens de kanji das unidades em `semKanji`, que a prova não cobra nem usa como errada. */
function kanjiNaoVistos(plano: PlanoDaProva): ReadonlySet<string> {
  return new Set(UNIDADES.filter((x) => plano.semKanji?.includes(x.id)).flatMap((x) => x.kanji.map((k) => itemDoKanji(k).id)));
}

/**
 * Quantas coisas erradas da última vez o código carrega (na ordem de `errosParaVoltar`: primeiro as
 * das seções que reprovaram). Com 12, na ordem da prova, só voltava o vocabulário.
 */
export const VOLTAR_NO_MAXIMO = 30;
const FORMATOS = ['significado', 'palavra', 'leitura', 'completar', 'forma', 'montar', 'escuta', 'ditado', 'escrever', 'texto', 'compreensao', 'conversa', 'imediata', 'hyouki', 'iikae', 'youhou', 'hatsuwa'] as const;
const BASE = LETRAS.length;
const DIGITOS_DO_INDICE = 3;

/** Tudo o que um plano pode citar até a unidade, sempre na mesma ordem: itens, pontos de gramática e frases. */
const universos = new Map<string, { lista: readonly string[]; indice: ReadonlyMap<string, number> }>();
function universoDo(u: Unidade) {
  let x = universos.get(u.id);
  if (!x) {
    const ate = UNIDADES.filter((y) => y.ordem <= u.ordem);
    const lista = [...new Set([...itensAte(u.ordem).map((i) => i.id), ...ate.flatMap((y) => y.gramatica.map((g) => `g:${g}`)), ...ate.flatMap(exemplosDaUnidade).map((e) => `f:${e.jp}`), ...frasesDeLeituraAte(u).map((e) => `f:${e.jp}`)])];
    x = { lista, indice: new Map(lista.map((id, i) => [id, i])) };
    universos.set(u.id, x);
  }
  return x;
}

/** As frases dos textos de leitura até a unidade (no fim da lista, para os códigos antigos valerem). */
const frasesDeLeituraAte = (u: Unidade): Exemplo[] => [
  ...UNIDADES.filter((y) => y.ordem <= u.ordem).flatMap((y) => leituraDa(y)?.frases ?? []),
  ...textosDoSimuladoAte(u).flatMap((x) => x.t.frases),
  ...escutaDoSimuladoAte(u),
  // A conversa e a resposta imediata do simulado (pela frase que responde), no fim: os códigos antigos valem.
  ...UNIDADES.filter((y) => y.ordem <= u.ordem).flatMap((y) => {
    const e = escutaDa(y);
    return e ? [...(e.tarefa ? [e.tarefa.falas[e.tarefa.pergunta.fala]!] : []), ...e.imediatas.map((i) => i.fala)] : [];
  }),
];

const anterioresDo = (u: Unidade): readonly ItemPratica[] => (u.revisao ? itensAte(u.ordem - 1, u.nivel) : itensAte(u.ordem - 1));

/** O plano só com o que a prova da unidade pode usar, sem repetição e no tamanho que o código carrega. */
export function normalizarPlano(u: Unidade, plano: Partial<PlanoDaProva>): PlanoDaProva {
  const { indice } = universoDo(u);
  const anteriores = new Set(anterioresDo(u).map((i) => i.id));
  const fracos = u.revisao || temAcumulado(u) ? [] : [...new Set(plano.fracos ?? [])].filter((id) => anteriores.has(id)).slice(0, QUESTOES_DE_REVISAO);
  const vistos = new Set<string>();
  const voltar: string[] = [];
  for (const c of plano.voltar ?? []) {
    const id = semFormato(c);
    if (voltar.length >= VOLTAR_NO_MAXIMO || vistos.has(id) || !indice.has(id) || !(FORMATOS as readonly string[]).includes(formatoDe(c))) continue;
    vistos.add(id);
    voltar.push(c);
  }
  const sem = UNIDADES.filter((x) => x.ordem < u.ordem && x.kanji.length > 0 && plano.semKanji?.includes(x.id)).map((x) => x.id);
  return { fracos, voltar, ...(sem.length > 0 ? { semKanji: sem.slice(0, BASE - 1) } : {}), ...(plano.outra ? { outra: true as const } : {}) };
}

/**
 * O plano da prova da tela: os mais fracos das unidades anteriores (menor chance de lembrar agora;
 * empate na ordem do curso) e o que errou da última vez.
 */
export function planoDaProva(u: Unidade, ctx: { cards?: Cards; now?: number; reaproveitar?: readonly string[]; semKanji?: readonly string[]; tentativas?: number }): PlanoDaProva {
  const now = ctx.now ?? Date.now();
  const cards = ctx.cards;
  const fracos = cards
    ? anterioresDo(u)
        .map((i, n) => ({ i, n, r: foiApresentado(cards, i.carta) ? retrievability(cards[i.carta], now) : null }))
        .filter((x): x is { i: ItemPratica; n: number; r: number } => x.r !== null)
        .sort((a, b) => a.r - b.r || a.n - b.n)
        .map((x) => x.i.id)
    : [];
  // Já fez um número ímpar de provas: esta é a 2ª, a 4ª... e usa a outra metade (`outra`).
  return normalizarPlano(u, { fracos, voltar: ctx.reaproveitar ?? [], semKanji: ctx.semKanji ?? [], ...((ctx.tentativas ?? 0) % 2 === 1 ? { outra: true as const } : {}) });
}

function numeroEmLetras(n: number, digitos: number): string {
  let out = '';
  for (let d = 0; d < digitos; d++) {
    out = LETRAS[n % BASE]! + out;
    n = Math.floor(n / BASE);
  }
  return out;
}

function letrasEmNumero(t: string): number {
  let n = 0;
  for (const c of t) {
    const v = LETRAS.indexOf(c);
    if (v < 0) return Number.NaN;
    n = n * BASE + v;
  }
  return n;
}

/**
 * O plano em letras do código: quantos fracos, os fracos, quantas unidades sem kanji e a ordem de
 * cada uma (2 letras) e, para cada coisa a voltar, o índice e o formato.
 */
function planoEmLetras(u: Unidade, plano: PlanoDaProva): string {
  const sem = plano.semKanji ?? [];
  if (plano.fracos.length === 0 && plano.voltar.length === 0 && sem.length === 0 && !plano.outra) return '';
  const { indice } = universoDo(u);
  // A prova da outra metade soma COM_OUTRA à primeira letra (os códigos de antes valem como estão).
  let t = numeroEmLetras(plano.fracos.length + (plano.outra ? COM_OUTRA : 0), 1);
  for (const id of plano.fracos) t += numeroEmLetras(indice.get(id)!, DIGITOS_DO_INDICE);
  t += numeroEmLetras(sem.length, 1);
  for (const id of sem) t += numeroEmLetras(UNIDADES.find((x) => x.id === id)!.ordem, 2);
  for (const c of plano.voltar) t += numeroEmLetras(indice.get(semFormato(c))!, DIGITOS_DO_INDICE) + numeroEmLetras(FORMATOS.indexOf(formatoDe(c) as (typeof FORMATOS)[number]), 1);
  return t;
}

/** Somado à primeira letra do plano, diz que a prova é da outra metade (`outra`). */
const COM_OUTRA = QUESTOES_DE_REVISAO + 1;

function letrasEmPlano(u: Unidade, t: string): PlanoDaProva | null {
  if (t === '') return { fracos: [], voltar: [] };
  const { lista } = universoDo(u);
  const primeira = letrasEmNumero(t[0]!);
  const outra = primeira >= COM_OUTRA;
  const nFracos = outra ? primeira - COM_OUTRA : primeira;
  if (!(nFracos >= 0 && nFracos <= QUESTOES_DE_REVISAO) || t.length < 2 + nFracos * DIGITOS_DO_INDICE) return null;
  const posSem = 1 + nFracos * DIGITOS_DO_INDICE;
  const nSem = letrasEmNumero(t[posSem]!);
  if (!(nSem >= 0) || t.length < posSem + 1 + nSem * 2) return null;
  const semKanji: string[] = [];
  for (let k = 0; k < nSem; k++) {
    const ordem = letrasEmNumero(t.slice(posSem + 1 + k * 2, posSem + 3 + k * 2));
    const x = UNIDADES.find((y) => y.ordem === ordem);
    if (!x) return null;
    semKanji.push(x.id);
  }
  const resto = t.slice(posSem + 1 + nSem * 2);
  if (resto.length % (DIGITOS_DO_INDICE + 1) !== 0) return null;
  const fracos: string[] = [];
  for (let k = 0; k < nFracos; k++) {
    const id = lista[letrasEmNumero(t.slice(1 + k * DIGITOS_DO_INDICE, 1 + (k + 1) * DIGITOS_DO_INDICE))];
    if (!id) return null;
    fracos.push(id);
  }
  const voltar: string[] = [];
  for (let k = 0; k < resto.length; k += DIGITOS_DO_INDICE + 1) {
    const id = lista[letrasEmNumero(resto.slice(k, k + DIGITOS_DO_INDICE))];
    const formato = FORMATOS[letrasEmNumero(resto[k + DIGITOS_DO_INDICE]!)];
    if (!id || !formato) return null;
    voltar.push(`${id}@${formato}`);
  }
  const plano = { fracos, voltar, ...(semKanji.length > 0 ? { semKanji } : {}), ...(outra ? { outra: true as const } : {}) };
  // Só vale o plano que a própria prova geraria: assim cada prova tem um código só.
  return planoEmLetras(u, normalizarPlano(u, plano)) === t ? plano : null;
}

/**
 * Duas letras de conferência no fim do plano: trocar uma letra dele abria outra prova válida (54%
 * das trocas eram aceitas). Com a conferência, quase toda letra errada vira "código não existe".
 */
const conferencia = (u: Unidade, semente: string, t: string): string => numeroEmLetras(Math.abs(hashString(`${u.ordem}:${semente}:${t}`)) % (BASE * BASE), 2);

export function codigoDaProva(u: Unidade, semente: string, plano: PlanoDaProva = { fracos: [], voltar: [] }): string {
  const t = planoEmLetras(u, plano);
  const extra = t ? `${t}${conferencia(u, semente, t)}`.match(/.{1,4}/gu)! : [];
  return [`U${String(u.ordem).padStart(2, '0')}`, semente, ...extra].join('-');
}

/** Na folha impressa, o plano leva no máximo isto (fracos e o que volta): o código é digitado à mão. */
export const PLANO_IMPRESSO_MAXIMO = 6;
export function planoParaImprimir(plano: PlanoDaProva): PlanoDaProva {
  const fracos = plano.fracos.slice(0, PLANO_IMPRESSO_MAXIMO);
  return { ...plano, fracos, voltar: plano.voltar.slice(0, PLANO_IMPRESSO_MAXIMO - fracos.length) };
}

/** "u04-k7qh", com espaço ou sem traço, também vale; o plano, se houver, vem depois da semente. */
export function lerCodigo(texto: string): { unidade: Unidade; semente: string; plano: PlanoDaProva } | null {
  const m = /^U?(\d{1,2})[\s-]*([A-Z0-9]{4})([A-Z0-9\s-]*)$/.exec(texto.trim().toUpperCase());
  if (!m) return null;
  const unidade = UNIDADES.find((u) => u.ordem === Number(m[1]));
  const semente = m[2] as string;
  if (!unidade || [...semente].some((c) => !LETRAS.includes(c))) return null;
  const resto = (m[3] ?? '').replace(/[\s-]/gu, '');
  if (resto !== '' && (resto.length < 3 || conferencia(unidade, semente, resto.slice(0, -2)) !== resto.slice(-2))) return null;
  const plano = letrasEmPlano(unidade, resto.slice(0, -2));
  return plano ? { unidade, semente, plano } : null;
}

/* ───────── Montagem ───────── */

function enunciadoDe(tipo: TipoQuestao, item: ItemPratica): string {
  if (tipo === 'leitura') return item.jp === item.destaque ? `Como se lê ${item.destaque}?` : `Em ${item.jp}, como se lê ${item.destaque}?`;
  if (tipo === 'palavra') return `Qual é "${item.certa}"?`;
  if (tipo === 'hyouki') return `Como se escreve ${item.kana} (${item.certa})?`;
  // O japonês aparece em destaque, com a leitura em cima; no enunciado ficaria sem furigana.
  return 'O que quer dizer?';
}

/** O que a questão pede como resposta, para cada item. */
function respostaDe(tipo: TipoQuestao, item: ItemPratica): string {
  return tipo === 'palavra' || tipo === 'hyouki' ? item.jp : item.certa;
}

/**
 * As erradas: uma parecida com a certa (`parecenca`), uma sorteada e uma parecida com a sorteada.
 * Antes eram as três mais parecidas com a certa, e a certa virava a "do meio": marcar a opção que
 * mais divide letras com as outras acertava 54% das vezes. Com dois pares parecidos, nenhuma se
 * destaca. Com `daUnidade`, as erradas saem da própria unidade enquanto há (e só depois das
 * anteriores): antes, em mais da metade das questões, só a certa era da unidade, e a prova se
 * resolvia pela recência.
 */
function erradasPara(tipo: TipoQuestao, item: ItemPratica, pool: readonly ItemPratica[], rng: Rng, daUnidade?: ReadonlySet<string>): ItemPratica[] {
  const certa = respostaDe(tipo, item);
  const proibidas = new Set([certa, ...item.evitar]);
  const sentidos = new Set(sentidosDe(item.certa));
  const out: ItemPratica[] = [];
  const cabe = (o: ItemPratica): boolean => {
    if (o.tipo !== item.tipo || o.id === item.id) return false;
    const r = respostaDe(tipo, o);
    if (proibidas.has(r) || out.some((x) => respostaDe(tipo, x) === r)) return false;
    // Duas palavras com o mesmo sentido não podem estar juntas: as duas seriam certas.
    if (item.tipo === 'palavra' && algumSentidoEm(o.certa, sentidos)) return false;
    if (tipo === 'palavra' && o.jp === item.jp) return false;
    // Leitura: nunca a de outro kanji da mesma palavra (会社員: かい contra しゃ se resolvia olhando).
    if (item.tipo === 'kanji' && o.jp === item.jp) return false;
    return true;
  };
  const por = (o: ItemPratica) => {
    out.push(o);
    for (const s of sentidosDe(o.certa)) sentidos.add(s);
  };
  const falta = OPCOES_PROVA - 1;
  // Primeiro da unidade (quando pedido), depois de qualquer lugar do pool.
  const filtros: ((o: ItemPratica) => boolean)[] = daUnidade ? [(o) => daUnidade.has(o.id), () => true] : [() => true];
  const sorteados = shuffle(rng, pool);
  const parecidaCom = (ref: ItemPratica): ItemPratica | undefined => {
    for (const f of filtros) {
      let melhor: { o: ItemPratica; peso: number } | undefined;
      for (const o of pool) {
        if (!f(o) || !cabe(o)) continue;
        const peso = parecenca(ref, o) + rng() * 2;
        if (!melhor || peso > melhor.peso) melhor = { o, peso };
      }
      if (melhor) return melhor.o;
    }
    return undefined;
  };
  const sorteada = (): ItemPratica | undefined => {
    for (const f of filtros) {
      const o = sorteados.find((x) => f(x) && cabe(x));
      if (o) return o;
    }
    return undefined;
  };
  const parecida = parecidaCom(item);
  if (parecida) por(parecida);
  const outra = sorteada();
  if (outra) por(outra);
  const par = outra && parecidaCom(outra);
  if (par) por(par);
  while (out.length < falta) {
    const o = sorteada();
    if (!o) break;
    por(o);
  }
  return out;
}

/**
 * Melhorias de 05/12/2026, P4-M4: a posição da certa pelo tamanho é sorteada. Sorteia a posição (da mais
 * curta à mais longa) e gera as erradas algumas vezes, até a certa cair nela (o empate conta); fica a
 * que chegou mais perto. Antes a mais curta acertava 34% a 43% no vocabulário, no acumulado e no
 * completar (acaso 25%), e a segunda mais curta 39% na escuta da unidade.
 */
const TENTATIVAS_DO_TAMANHO = 4;
function comPosicaoSorteada<T>(gerar: () => T | null, opcoesDe: (x: T) => { opcoes: readonly string[]; certa: string }, rng: Rng, tentativas = TENTATIVAS_DO_TAMANHO): T | null {
  const alvo = rng();
  let melhor: T | null = null;
  let longe = Infinity;
  for (let i = 0; i < tentativas && longe > 0; i++) {
    const x = gerar();
    if (x === null) {
      if (i === 0) return null;
      continue;
    }
    const { opcoes, certa } = opcoesDe(x);
    const r = Math.floor(alvo * opcoes.length);
    const c = [...certa].length;
    const de = opcoes.filter((o) => [...o].length < c).length;
    const ate = de + opcoes.filter((o) => [...o].length === c).length - 1;
    const d = r < de ? de - r : r > ate ? r - ate : 0;
    if (d < longe) {
      longe = d;
      melhor = x;
    }
  }
  return melhor;
}

function questaoDeItem(item: ItemPratica, tipo: TipoQuestao, pool: readonly ItemPratica[], rng: Rng, secao: Secao, daUnidade?: ReadonlySet<string>): QuestaoDeItem | null {
  const resposta = respostaDe(tipo, item);
  const erradas = comPosicaoSorteada(
    () => erradasPara(tipo, item, pool, rng, daUnidade),
    (es) => ({ opcoes: [resposta, ...es.map((o) => respostaDe(tipo, o))], certa: resposta }),
    rng,
  );
  if (!erradas) return null;
  if (erradas.length < OPCOES_PROVA - 1) return null;
  const certa = respostaDe(tipo, item);
  const origem = Object.fromEntries(erradas.map((o) => [respostaDe(tipo, o), o]));
  return { n: 0, secao, tipo, item, origem, enunciado: enunciadoDe(tipo, item), opcoes: shuffle(rng, [certa, ...erradas.map((o) => respostaDe(tipo, o))]), certa };
}

type Cards = Readonly<Record<string, CardState>>;

/** A chave do que a questão cobra, com o formato em que foi cobrado: `w:水@significado`, `g:wa@completar`. */
export function chaveDoErro(q: Questao): string {
  if (deItem(q)) return `${q.item.id}@${q.tipo}`;
  if (deForma(q)) return `g:${q.forma.ponto}@forma`;
  if (deProducao(q)) return q.alvo ? `${q.alvo.id}@${q.tipo}` : `g:${q.frase!.ponto}@montar`;
  if (q.tipo === 'completar') return `g:${pontoDaPeca(q.certa, q.frase.unidade.ordem) ?? q.frase.ponto}@completar`;
  return `f:${q.frase.jp}@${q.tipo}`;
}

export const semFormato = (chave: string): string => chave.split('@')[0]!;
const formatoDe = (chave: string): string => chave.split('@')[1] ?? '';

/** Outro formato para o item que voltou: quem errou o sentido agora acha a palavra, e o contrário. */
function outroFormato(item: ItemPratica, antes: string, rng: Rng): TipoQuestao {
  if (item.tipo === 'kanji') return 'leitura';
  if (antes === 'significado') return 'palavra';
  if (antes === 'palavra') return 'significado';
  return rng() < 0.5 ? 'significado' : 'palavra';
}

const tipoSorteado = (item: ItemPratica, rng: Rng): TipoQuestao => (item.tipo === 'kanji' ? 'leitura' : rng() < 0.5 ? 'significado' : 'palavra');

export const temAcumulado = (u: Unidade): boolean => !u.revisao && UNIDADES_COM_ACUMULADO.includes(u.numero);

/** A prova da semente e do plano (`planoDaProva`, na tela). O código dela gera esta mesma prova. */
export function montarProva(u: Unidade, semente: string, planoPedido: Partial<PlanoDaProva> = {}): Prova {
  const rng = seededRng(hashString(`${u.id}:${semente}`));
  const plano = normalizarPlano(u, planoPedido);
  const codigo = codigoDaProva(u, semente, plano);
  if (u.revisao) return { codigo, unidade: u, questoes: questoesDoSimulado(u, rng, plano, seededRng(hashString(`${u.id}:${semente}:formatos`))) };
  // O kanji de unidade pulada sem os kanji não entra nem como certa nem como errada.
  const naoVistos = kanjiNaoVistos(plano);
  const ate = itensAte(u.ordem).filter((i) => !naoVistos.has(i.id));
  const todasAnteriores = itensAte(u.ordem - 1);
  const idsAnteriores = new Set(todasAnteriores.map((x) => x.id));
  const anteriores = todasAnteriores.filter((i) => !naoVistos.has(i.id));
  const daUnidade = ate.filter((i) => !idsAnteriores.has(i.id));
  const idsDaUnidade = new Set(daUnidade.map((i) => i.id));
  const voltar = new Map(plano.voltar.map((c) => [semFormato(c), formatoDe(c)]));

  // Vocabulário: o que errou da última vez vem primeiro, em outro formato; o resto, sorteado.
  // Pelo menos duas leituras de kanji da unidade (quando há), para a prova direta saber se os kanji contam.
  const sorteadas = shuffle(rng, daUnidade.filter((i) => !voltar.has(i.id)));
  const duasLeituras = sorteadas.filter((i) => i.tipo === 'kanji').slice(0, LEITURAS_MINIMAS);
  const daqui = [...daUnidade.filter((i) => voltar.has(i.id)), ...duasLeituras, ...sorteadas.filter((i) => !duasLeituras.includes(i))];
  const vocab: QuestaoDeItem[] = [];
  // A palavra errada no ditado ou no escrever volta na produção (o outro dos dois), não aqui: sobram
  // vagas para ela sair do vocabulário sem a seção encolher.
  const digitadas = new Set([...voltar].filter(([, f]) => f === 'ditado' || f === 'escrever').map(([id]) => id));
  for (const item of daqui) {
    if (vocab.length >= QUESTOES_DA_UNIDADE + digitadas.size) break;
    const antes = voltar.get(item.id);
    const q = questaoDeItem(item, antes !== undefined ? outroFormato(item, antes, rng) : tipoSorteado(item, rng), ate, rng, 'vocabulario', idsDaUnidade);
    if (q) vocab.push(q);
  }
  // Revisão: na tela, o que está mais fraco na memória; no papel, sorteado. As erradas são das
  // unidades anteriores, como a certa: nenhuma alternativa se destaca por ser recente.
  const acumulado = temAcumulado(u);
  const revisao: QuestaoDeItem[] = [];
  if (!acumulado) {
    const porId = new Map(anteriores.map((i) => [i.id, i]));
    const fracos = plano.fracos.flatMap((id) => porId.get(id) ?? []);
    const usados = new Set<string>();
    for (const item of [...anteriores.filter((i) => voltar.has(i.id)), ...fracos, ...shuffle(rng, anteriores)]) {
      if (revisao.length >= QUESTOES_DE_REVISAO) break;
      if (usados.has(item.id)) continue;
      usados.add(item.id);
      const antes = voltar.get(item.id);
      const q = questaoDeItem(item, antes !== undefined ? outroFormato(item, antes, rng) : tipoSorteado(item, rng), anteriores, rng, 'vocabulario');
      if (q) revisao.push(q);
    }
  }

  // Leitura: o texto novo da prova (outra história com as mesmas pessoas, leituras-da-prova.ts; sem
  // ele, o da parte de leitura), com sorteio próprio (as outras seções saem como antes). Nenhuma
  // outra questão usa frase do texto, e a palavra do ditado e do escrever não aparece nele.
  // A prova da outra metade lê o texto da parte de leitura (com as perguntas dela), quando ele tem
  // perguntas: a refeita não repete o texto da anterior.
  const daParte = leituraDa(u);
  const outroTexto = !!plano.outra && !!daParte && compreensaoDo(u.id).length >= 2;
  const daProva = outroTexto ? undefined : leituraDaProva(u);
  const texto = daProva?.t ?? daParte;
  const noTexto = texto ? texto.frases.map((f) => f.jp) : [];
  const foraDoTexto = naoEstaEscrita(noTexto);
  const textoSem = semPontuacao(noTexto.join(''));
  const textoKana = semPontuacao(texto ? texto.frases.map((f) => f.kana).join('') : '');
  const naoNoTexto = (i: ItemPratica) => !textoSem.includes(i.jp) && !textoKana.includes(i.kana);
  const frasesDaqui = exemplosDaUnidade(u).filter(foraDoTexto);
  const doNivel = UNIDADES.filter((x) => x.nivel === u.nivel && x.ordem <= u.ordem && !x.revisao).flatMap(exemplosDaUnidade);
  const gramatica = questoesDeGramatica(u, rng, voltar, foraDoTexto);
  const escritasNaGramatica = gramatica.flatMap((q) => fraseDe(q) ?? []);
  const usadas = new Set(escritasNaGramatica);
  const ouvir = frasesDaqui.filter(naoEstaEscrita(escritasNaGramatica));
  const escutaAntes = ouvir.filter((e) => voltar.has(`f:${e.jp}`) && !usadas.has(e.jp));
  const metade = daMetade(plano);
  const escuta = questoesDeEscuta([...escutaAntes, ...metadeAntes(rng, ouvir.filter((e) => !escutaAntes.includes(e)), metade)], frasesDaqui, doNivel, usadas, FRASES_DA_UNIDADE.escuta, rng, false);
  const producao = questoesDeProducao(daUnidade.filter(naoNoTexto), ate, frasesDaqui, gramaticaAte(u.ordem), PRODUCAO_DA_UNIDADE, rng, usadas, voltar, escuta.map((q) => q.frase.jp), doNivel.filter((e) => e.unidade.ordem < u.ordem && foraDoTexto(e)), metade);
  const naProducao = new Set(producao.flatMap((q) => (q.alvo && digitadas.has(q.alvo.id) ? [q.alvo.id] : [])));
  const vocabulario = vocab.filter((q) => !naProducao.has(q.item.id)).slice(0, QUESTOES_DA_UNIDADE);
  const extra = acumulado ? questoesDoAcumulado(u, rng, usadas, new Set(vocabulario.map((q) => q.item.id)), new Set(gramatica.map((q) => q.certa)), voltar, naoVistos, foraDoTexto) : [];
  // Sem furigana no texto, só o kanji cuja leitura a prova pergunta (senão o texto dava a resposta).
  const perguntados = [...vocabulario, ...revisao, ...extra].flatMap((q) => (deItem(q) && q.tipo === 'leitura' ? [...q.item.jp].filter((c) => /\p{Script=Han}/u.test(c)) : []));
  const leitura = texto ? questoesDaLeituraDaUnidade(u, texto, daProva?.perguntas ?? compreensaoDo(u.id), seededRng(hashString(`${u.id}:${semente}:leitura`)), voltar, [...new Set(perguntados)]) : [];
  return { codigo, unidade: u, questoes: numerar([...vocabulario, ...revisao, ...gramatica, ...leitura, ...escuta, ...producao, ...extra]) };
}

/**
 * As perguntas da leitura na prova da unidade: as de compreensão escritas à mão (`compreensao.ts`) e
 * "o que o texto diz", com as erradas feitas da própria frase (negada, com outra palavra), que só
 * quem lê descarta. A pergunta que errou da última vez vem primeiro.
 */
function questoesDaLeituraDaUnidade(u: Unidade, t: Leitura, perguntas: readonly PerguntaDeCompreensao[], rng: Rng, voltar: ReadonlyMap<string, string>, sem: readonly string[]): QuestaoDeFrase[] {
  const errou = (jp: string | undefined) => jp !== undefined && voltar.has(`f:${jp}`);
  const ps = shuffle(rng, perguntas);
  const out: QuestaoDeFrase[] = [...ps.filter((p) => errou(t.frases[p.apoio]?.jp)), ...ps.filter((p) => !errou(t.frases[p.apoio]?.jp))]
    .slice(0, LEITURA_DA_UNIDADE - 1)
    .map((p) => questaoDeCompreensao(t, p, rng, sem));
  const apoios = new Set(out.map((q) => q.frase.jp));
  const candidatas = shuffle(rng, t.frases.filter((f) => fraseQueConta(f) && !apoios.has(f.jp)));
  for (const certa of [...candidatas.filter((f) => errou(f.jp)), ...candidatas.filter((f) => !errou(f.jp))]) {
    if (out.length >= LEITURA_DA_UNIDADE) break;
    const q = questaoDoTextoDiz(u, t, certa, rng, sem);
    if (q) out.push(q);
  }
  return out;
}

/** As palavras dos sentidos em português das palavras da unidade: o assunto dela. */
const assuntos = new Map<string, ReadonlySet<string>>();
function palavrasDoAssunto(u: Unidade): ReadonlySet<string> {
  let s = assuntos.get(u.id);
  if (!s) assuntos.set(u.id, (s = new Set(palavrasDa(u).flatMap((p) => palavrasDoPt(sentidosDe(p.pt).join(' '))).filter((w) => !PEQUENAS.has(w)))));
  return s;
}

/** Palavras pequenas que não contam para dizer se duas frases falam da mesma coisa. */
const PEQUENAS: ReadonlySet<string> = new Set('o a os as um uma de do da dos das em no na nos nas num numa ao aos à e é eu você ele ela que com para por se me'.split(' '));

/**
 * "Qual destas frases o texto diz?" sobre a frase `certa` do texto `t` da unidade `u`. As erradas são
 * do mesmo assunto, para só quem lê descartar: a própria frase mudada (o quadrado de
 * `erradasSemCentro`), as outras frases do texto mudadas (também falsas pelo texto) e frases das aulas
 * da unidade que o texto não diz (menos da metade das palavras dela aparece no texto). Antes
 * vinham também frases dos textos das unidades de antes, sobre outro assunto, e marcar a opção com
 * mais palavras da unidade acertava 49% (sexta rodada da auditoria, 05/12/2026).
 */
function questaoDoTextoDiz(u: Unidade, t: Leitura, certa: Exemplo, rng: Rng, sem: readonly string[]): QuestaoDeFrase | null {
  const doTexto = new Set(t.frases.map((f) => f.pt));
  const conteudo = (pt: string) => palavrasDoPt(pt).filter((w) => !PEQUENAS.has(w));
  const doTextoEmPalavras = new Set(t.frases.flatMap((f) => conteudo(f.pt)));
  // A frase da aula com a maior parte das palavras no texto pode ser verdade por ele ("Amanhã vou ver
  // um filme" num texto que marca o filme para amanhã): fica de fora.
  const textoNaoDiz = (pt: string) => {
    const w = conteudo(pt);
    return w.length > 0 && w.filter((x) => doTextoEmPalavras.has(x)).length * 2 < w.length;
  };
  const pode = (pt: string) => !doTexto.has(pt) && pt.length >= 14;
  const doOutro = shuffle(rng, t.frases.filter((f) => f !== certa)).flatMap((f) => mudadasDaFrase(f).map((m) => ({ pt: m.pt, mudancas: [], daUnidade: true })));
  const daAula = shuffle(rng, exemplosDaUnidade(u).map((e) => e.pt))
    .filter((pt) => pode(pt) && textoNaoDiz(pt))
    .slice(0, 8)
    .map((pt) => ({ pt, mudancas: [], daUnidade: false }));
  const doTextoMudado = [...candidatasDaFrase(certa, [], pode), ...doOutro.filter((c) => pode(c.pt)).slice(0, 8)];
  // A leitura não precisa da negação em toda pergunta: com o texto quase todo afirmativo, a negada
  // era sempre errada e "marcar uma sem 'não'" virava atalho. As frases da aula só entram quando o
  // texto mudado não dá três erradas (quem lembra a tradução do texto as descarta).
  const erradas = erradasSemCentro(certa, [...doTextoMudado, ...daAula], [], rng, true, 0, palavrasDoAssunto(u));
  if (!erradas) return null;
  return { n: 0, secao: 'leitura', tipo: 'texto', enunciado: 'Qual destas frases o texto diz?', frase: certa, texto: t, semFurigana: sem, opcoes: shuffle(rng, [certa.pt, ...erradas.map((x) => x.pt)]), certa: certa.pt };
}

/** As palavras de um texto em português, sem acento nem pontuação, para comparar. */
const palavrasSoltas = (pt: string): string[] =>
  pt.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').split(/[^a-z0-9-]+/u).filter((w) => w.length >= 4 && !PEQUENAS.has(w));

/**
 * O título do texto entrega a resposta de uma pergunta dele? Uma palavra do título que está na certa
 * e em nenhuma errada ("O professor se apresenta" e "O que o Tanaka faz? É professor"). Avaliação
 * cega de 08/12/2026.
 */
export function tituloEntrega(titulo: string, perguntas: readonly { certa: string; opcoes: readonly string[] }[]): boolean {
  const doTitulo = new Set(palavrasSoltas(titulo));
  return perguntas.some((q) => {
    const erradas = new Set(q.opcoes.filter((o) => o !== q.certa).flatMap(palavrasSoltas));
    return palavrasSoltas(q.certa).some((w) => doTitulo.has(w) && !erradas.has(w));
  });
}

/** Numera as questões e tira o título do texto que entrega a resposta de alguma pergunta dele. */
const numerar = (qs: readonly Questao[]): Questao[] => {
  const textos = new Map<Leitura, Questao[]>();
  for (const q of qs) if (deFrase(q) && q.texto) textos.set(q.texto, [...(textos.get(q.texto) ?? []), q]);
  const semTitulo = new Map<Leitura, Leitura>();
  for (const [t, dele] of textos) if (t.titulo && tituloEntrega(t.titulo, dele)) semTitulo.set(t, { ...t, titulo: '' });
  return qs.map((q, i) => ({ ...q, n: i + 1, ...(deFrase(q) && q.texto && semTitulo.has(q.texto) ? { texto: semTitulo.get(q.texto)! } : {}) }));
};

/** A frase em japonês que a questão mostra (completar, montar), se houver. */
const fraseDe = (q: Questao): string | undefined => (deFrase(q) ? q.frase.jp : deProducao(q) ? q.frase?.jp : undefined);

/* ───────── Gramática ───────── */

function leiturasDasOpcoes(opcoes: readonly string[], frases: readonly Exemplo[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of frases) for (const p of f.pecas) if (opcoes.includes(p.t)) out[p.t] ??= p.kana;
  return out;
}

let todasAsFrases: Exemplo[] | null = null;
const frasesDoCurso = () => (todasAsFrases ??= UNIDADES.flatMap(exemplosDaUnidade));

/** Os pares de peças vizinhas em todas as frases do curso (電車|で, で|行きます), para saber o que já se disse junto. */
let paresDoCurso: Set<string> | null = null;
function juntas(a: string, b: string): boolean {
  if (!paresDoCurso) {
    paresDoCurso = new Set();
    for (const f of frasesDoCurso()) for (let i = 0; i + 1 < f.pecas.length; i++) paresDoCurso.add(`${f.pecas[i]!.t}|${f.pecas[i + 1]!.t}`);
  }
  return paresDoCurso.has(`${a}|${b}`);
}

/** Partículas que cabem depois de quase tudo (と "com", より, しか, ほど, ぐらい): sem tradução, nunca são a errada. */
const CABEM_QUASE_SEMPRE: ReadonlySet<string> = new Set(['と', 'より', 'しか', 'ほど', 'ぐらい']);
/** Ligam um nome ao seguinte (へやの ねこ, へややねこ): sem tradução, não são a errada antes de um nome. */
const LIGAM_NOMES: ReadonlySet<string> = new Set(['の', 'や']);
/** As partículas que podem ser a lacuna sem tradução. */
const SEM_TRADUCAO_CERTA: ReadonlySet<string> = new Set(['は', 'が', 'を', 'に', 'で', 'へ', 'も', 'までに']);

/**
 * A lacuna sem a tradução embaixo: só de partícula no meio da frase, e as erradas também são
 * partículas já vistas (antes eram です e でしょう, que no meio não cabem, e marcar a única partícula
 * acertava sempre). Sem o sentido, outra partícula poderia caber (電車で e 電車が), então fica de
 * fora a que troca com a certa (`grupoDe`), a que cabe ali (は ou も no lugar de に), a que o exemplo
 * diz que também vale (`tambem`), a que o curso já usou entre as duas palavras vizinhas, a que cabe
 * depois de quase tudo (と, より) e, antes de um nome, の e や. A lacuna é só de partícula de caso
 * (は, が, を, に, で, へ, も), antes de uma palavra (não de uma vírgula). Sem três erradas assim, a
 * questão leva a tradução.
 */
function lacunaSemTraducao(l: Lacuna, conhecidas: ReadonlySet<string>, rng: Rng): string[] | null {
  const certa = l.resposta.t;
  const antes = l.antes[l.antes.length - 1]?.t;
  const seguinte = l.depois[0];
  // Só a partícula de caso: com と, や, の ou より na lacuna, は e が também fecham a frase (たなかさんは ごはんを).
  if (!SEM_TRADUCAO_CERTA.has(certa) || !antes || !seguinte || seguinte.t === '、') return null;
  const depois = seguinte.t;
  const nomeDepois = !seguinte.base && !GRAMATICA_EM_KANA.has(depois);
  const grupo = grupoDe(certa);
  const fica = (x: string) =>
    classeDaPeca(x) === 0 &&
    !grupo.includes(x) &&
    !CABEM_QUASE_SEMPRE.has(x) &&
    !(nomeDepois && LIGAM_NOMES.has(x)) &&
    !cabeAli(x, false, certa) &&
    !l.exemplo.tambem?.includes(x) &&
    !l.exemplo.pecas.some((p) => p.t === x) &&
    !(juntas(antes, x) && juntas(x, depois));
  // Do mesmo tamanho da certa primeiro (P4-M4): com は na lacuna e まで entre as erradas, a mais curta acertava.
  const cabem = [...conhecidas].filter(fica);
  const mesmo = cabem.filter((x) => [...x].length === [...certa].length);
  const erradas = [...shuffle(rng, mesmo), ...shuffle(rng, cabem.filter((x) => !mesmo.includes(x)))].slice(0, OPCOES_PROVA - 1);
  return erradas.length < OPCOES_PROVA - 1 ? null : shuffle(rng, [certa, ...erradas]);
}

function questaoDeCompletar(e: Exemplo, rng: Rng, conhecidas: ReadonlySet<string>, preferir: ReadonlySet<string>, semTraducao: boolean): QuestaoDeFrase | null {
  // P4-M4: no fim da frase, a certa curta (か, よ, です) contra erradas longas (しています, いけません)
  // fazia a mais curta acertar 39% do completar do simulado. Junta as erradas que a mesma lacuna aceita
  // em algumas tentativas e escolhe três com a posição da certa pelo tamanho sorteada.
  const primeira = completarUmaVez(e, rng, conhecidas, preferir, semTraducao);
  if (!primeira) return null;
  const mesma = (q: QuestaoDeFrase) => q.certa === primeira.certa && (q.antes?.length ?? 0) === (primeira.antes?.length ?? 0) && !!q.semTraducao === !!primeira.semTraducao;
  const erradas = new Set(primeira.opcoes.filter((o) => o !== primeira.certa));
  for (let i = 0; i < 8; i++) {
    const q = completarUmaVez(e, rng, conhecidas, preferir, semTraducao);
    if (q && mesma(q)) for (const o of q.opcoes) if (o !== q.certa) erradas.add(o);
  }
  const t = [...primeira.certa].length;
  const todas = shuffle(rng, [...erradas]);
  const curtas = todas.filter((o) => [...o].length < t);
  const longas = todas.filter((o) => [...o].length > t);
  const iguais = todas.filter((o) => [...o].length === t);
  // Quando há errada mais curta, a certa não fica como a mais curta: a certa curta (か, よ) sem errada
  // mais curta já faz esse papel em boa parte das questões.
  const querCurtas = curtas.length > 0 ? 1 + Math.floor(rng() * (OPCOES_PROVA - 1)) : Math.floor(rng() * OPCOES_PROVA);
  // As curtas sorteadas; o que faltar delas vira empate (do mesmo tamanho), e o resto, mais longas.
  const escolhidas = curtas.slice(0, querCurtas);
  const faltam = querCurtas - escolhidas.length;
  escolhidas.push(...iguais.slice(0, faltam));
  for (const o of [...longas, ...iguais, ...curtas]) if (escolhidas.length < OPCOES_PROVA - 1 && !escolhidas.includes(o)) escolhidas.push(o);
  const opcoes = shuffle(rng, [primeira.certa, ...escolhidas.slice(0, OPCOES_PROVA - 1)]);
  return { ...primeira, opcoes, leituras: leiturasDasOpcoes(opcoes, frasesDoCurso()) };
}

function completarUmaVez(e: Exemplo, rng: Rng, conhecidas: ReadonlySet<string>, preferir: ReadonlySet<string>, semTraducao: boolean): QuestaoDeFrase | null {
  const l = lacunaDo(e, rng, conhecidas, preferir);
  if (!l || l.opcoes.length < OPCOES_PROVA) return null;
  const sem = semTraducao ? lacunaSemTraducao(l, conhecidas, rng) : null;
  const opcoes = sem ?? l.opcoes;
  return {
    n: 0,
    secao: 'gramatica',
    tipo: 'completar',
    enunciado: sem ? 'Qual peça completa a frase? Desta vez, sem a tradução.' : 'Qual peça completa a frase?',
    frase: e,
    antes: l.antes,
    depois: l.depois,
    leituras: leiturasDasOpcoes(opcoes, frasesDoCurso()),
    opcoes,
    certa: l.resposta.t,
    ...(sem ? { semTraducao: true as const } : {}),
  };
}

function questaoDeForma(f: PerguntaDeForma): QuestaoDeForma {
  return { n: 0, secao: 'gramatica', tipo: 'forma', enunciado: 'Passe para a outra forma:', forma: f, opcoes: f.opcoes, certa: f.para.kana };
}

/**
 * A gramática da prova: uma questão por ponto da unidade (até 6), duas delas de transformar a forma
 * quando o ponto tem tabela, e metade sem a tradução (a de forma já não tem frase para traduzir).
 * O ponto errado da última vez entra primeiro, e no outro formato quando há.
 */
function questoesDeGramatica(u: Unidade, rng: Rng, voltar: ReadonlyMap<string, string>, cabe: (e: Exemplo) => boolean = () => true): (QuestaoDeFrase | QuestaoDeForma | QuestaoDeProducao)[] {
  const conhecidas = gramaticaAte(u.ordem);
  const max = FRASES_DA_UNIDADE.gramatica;
  const pontos = [...u.gramatica.filter((g) => voltar.has(`g:${g}`)), ...shuffle(rng, u.gramatica.filter((g) => !voltar.has(`g:${g}`)))].slice(0, max);
  const formas = new Map<string, PerguntaDeForma>();
  for (const g of pontos) {
    const f = perguntasDeForma(u, rng, 1, [g])[0];
    if (f) formas.set(g, f);
  }
  const comForma = [...formas.keys()].sort((a, b) => Number(voltar.get(`g:${b}`) === 'completar') - Number(voltar.get(`g:${a}`) === 'completar'));
  const viraForma = new Set(comForma.slice(0, FORMAS_NA_PROVA));
  const out: (QuestaoDeFrase | QuestaoDeForma | QuestaoDeProducao)[] = [];
  let semTraducao = Math.max(0, Math.floor(pontos.length / 2) - viraForma.size);
  for (const g of pontos) {
    const f = formas.get(g);
    if (f && viraForma.has(g)) {
      out.push(questaoDeForma(f));
      continue;
    }
    const preferir = new Set(pecasDoPonto(g));
    let q: QuestaoDeFrase | null = null;
    // Faltando lacuna sem tradução, procura primeiro uma frase em que ela dá certo; senão, qualquer uma.
    const exemplos = shuffle(rng, exemplosDoPonto(g)).filter(cabe);
    for (const so of semTraducao > 0 ? [true, false] : [false]) {
      for (const e of exemplos) {
        if (out.some((x) => fraseDe(x) === e.jp)) continue;
        const t = questaoDeCompletar(e, rng, conhecidas, preferir, so);
        // A mesma peça não cai duas vezes (a unidade 8 tinha três lacunas de が).
        if (!t || (so && !t.semTraducao) || out.some((x) => deFrase(x) && x.certa === t.certa)) continue;
        q = t;
        break;
      }
      if (q) break;
    }
    if (q) {
      if (q.semTraducao) semTraducao--;
      out.push(q);
    } else if (f) out.push(questaoDeForma(f));
    else if (!montarDoPonto(g)) {
      // Nem montar: a lacuna com a peça que já caiu, para o ponto não ficar sem questão.
      for (const e of exemplos) {
        if (out.some((x) => fraseDe(x) === e.jp)) continue;
        const t = questaoDeCompletar(e, rng, conhecidas, preferir, false);
        if (t) {
          out.push(t);
          break;
        }
      }
    }
  }
  /** Sem lacuna nem forma (a unidade 1 tinha 7 pontos e 3 questões): o ponto vira uma frase para montar. */
  function montarDoPonto(g: string): boolean {
    for (const e of shuffle(rng, exemplosDoPonto(g))) {
      if (out.some((x) => fraseDe(x) === e.jp) || !cabe(e)) continue;
      const m = questaoDeMontar(e, conhecidas, rng);
      if (m) {
        out.push({ ...m, secao: 'gramatica' });
        return true;
      }
    }
    return false;
  }
  completarAte(out, Math.min(3, max), exemplosDaUnidade(u).filter(cabe), u, conhecidas, rng);
  return out;
}

/**
 * Unidade com poucos pontos (ou com as lacunas todas na mesma peça): completa até `n` lacunas com
 * outras frases da unidade. Peça repetida só quando não há outra (a unidade 1 é quase toda です).
 */
function completarAte<T extends Questao>(out: (T | QuestaoDeFrase)[], n: number, frases: readonly Exemplo[], u: Unidade, conhecidas: ReadonlySet<string>, rng: Rng): void {
  const embaralhadas = shuffle(rng, frases);
  for (const repetir of [false, true])
    for (const e of embaralhadas) {
      if (out.length >= n) return;
      if (out.some((x) => fraseDe(x) === e.jp)) continue;
      const q = questaoDeCompletar(e, rng, conhecidas, new Set(u.gramatica.flatMap(pecasDoPonto)), false);
      if (q && (repetir || !out.some((x) => x.certa === q.certa))) out.push(q);
    }
}

/* ───────── Escuta ───────── */

const semPontuacao = (s: string): string => s.replace(/[。、？！?!「」\s]/gu, '');

/**
 * A frase da escuta não pode estar escrita em outro lugar da mesma prova: 日本語の先生です。 ia para
 * a escuta do simulado com 母は日本語の先生です。 no texto da leitura, e a resposta estava na folha.
 */
function naoEstaEscrita(escritas: readonly string[]): (e: Exemplo) => boolean {
  const textos = escritas.map(semPontuacao);
  return (e) => {
    const jp = semPontuacao(e.jp);
    return !textos.some((t) => t.includes(jp));
  };
}

/** Frase que diz algo (não "Obrigado."), para a pergunta de leitura, a escuta e as opções erradas. */
const fraseQueConta = (e: Exemplo) => e.pt.length >= 14;

/** Uma opção errada possível: o português, o que mudou da certa (vazio se é outra frase) e a frase de onde veio. */
interface Candidata {
  pt: string;
  mudancas: readonly string[];
  /** A frase de verdade, quando a errada é outra frase do curso (para explicar o erro). */
  frase?: Exemplo;
  /** Da própria unidade (a frase, a certa mudada ou outra frase da unidade). */
  daUnidade: boolean;
}

const palavrasDoPt = (s: string): string[] => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/u).filter(Boolean);

/** Distância de edição contada em palavras: "Fui ao banco." e "Não fui ao banco." estão a 1. */
function distanciaEmPalavras(a: readonly string[], b: readonly string[]): number {
  let antes = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const agora = [i];
    for (let j = 1; j <= b.length; j++) agora[j] = Math.min(antes[j]! + 1, agora[j - 1]! + 1, antes[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    antes = agora;
  }
  return antes[b.length]!;
}

const tamanhoDe = (s: string) => [...s].length;
const TAMANHO_SORTEADO = 400;

/**
 * As erradas de uma questão de frase (escuta, "o que o texto diz"), escolhidas juntas entre as
 * `candidatas`, para que nenhum jeito de olhar só as opções ache a certa:
 * - a certa não é a "do meio" nem a "da ponta": somando a distância (em palavras) de cada opção às
 *   outras, ela não fica sozinha com a menor nem com a maior soma. Antes as erradas eram a certa com
 *   uma coisa mudada cada uma, e marcar a mais parecida com as outras acertava 68% da escuta da prova
 *   e 59% da leitura (quinta rodada da auditoria, 05/12/2026). O jeito natural de chegar lá é o
 *   quadrado de `mudadasDaFrase`: a certa, a negada, a com a palavra trocada e a com as duas;
 * - toda palavra da certa (`pistas`) aparece em alguma errada, senão uma palavra só resolvia;
 * - quantas erradas são mais curtas que a certa é sorteado, para o tamanho não entregar;
 * - uma errada pelo menos cobra a gramática (a negação ou o tempo), quando a frase deixa;
 * - no máximo uma palavra trocada por questão (a mesma pode vir com e sem a negação);
 * - nenhuma é a certa com um pedaço a menos e a mesma negação, que também seria verdade.
 */
function erradasSemCentro(e: Exemplo, candidatas: readonly Candidata[], pistas: readonly string[], rng: Rng, comUnidade: boolean, pesoDaGramatica = 300, assunto?: ReadonlySet<string>): Candidata[] | undefined {
  // Nem a certa encurtada ("Tomei o café da manhã." para a que diz às sete): também é verdade.
  const daCerta = palavrasDoPt(e.pt);
  const encurtada = (pt: string) => {
    const w = palavrasDoPt(pt);
    return w.length < daCerta.length && w.every((x) => daCerta.includes(x)) && w.includes('não') === daCerta.includes('não');
  };
  const pool = candidatas.filter((c, i) => c.pt !== e.pt && !encurtada(c.pt) && candidatas.findIndex((x) => x.pt === c.pt) === i);
  if (pool.length < OPCOES_PROVA - 1) return undefined;
  const ws = [e.pt, ...pool.map((c) => c.pt)].map(palavrasDoPt);
  const d = ws.map((a) => ws.map((b) => distanciaEmPalavras(a, b)));
  const sem = ws.map((w) => w.filter((x) => x !== 'não').join(' '));
  const comNao = ws.map((w) => w.includes('não'));
  const conjuntos = ws.map((w) => new Set(w));
  // Quantas erradas são mais curtas que a certa. A mais longa quase nunca cabe (as erradas feitas da
  // própria frase são mais curtas), então ela sai um pouco mais no sorteio, para as do meio não
  // acertarem mais que o acaso.
  const sorteio = rng();
  const curtas = sorteio < 0.25 ? 0 : sorteio < 0.43 ? 1 : sorteio < 0.62 ? 2 : 3;
  const cobre = pool.map((c) => new Set(pistas.filter((s) => temSentido(c.pt, s))));
  const trocas = pool.map((c) => c.mudancas.filter((m) => /^substantivo:/u.test(m)));
  const deGramatica = pool.map((c) => c.mudancas.some((m) => m === 'negacao' || m === 'tempo'));
  const sorte = pool.map(() => rng());
  const doAssunto = assunto ? ws.map((w) => w.filter((x) => assunto.has(x)).length) : undefined;
  // Longe do acaso (um quarto): acima pesa mais, que é a vantagem de quem chuta.
  const longe = (p: number) => (p > 0.25 ? 500 : 300) * Math.abs(p - 0.25);
  let melhor: number[] | undefined;
  let nota = -Infinity;
  const n = pool.length;
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++)
      for (let c = b + 1; c < n; c++) {
        const t = [a, b, c];
        if (new Set(t.flatMap((i) => trocas[i]!)).size > 1) continue;
        const ids = [0, a + 1, b + 1, c + 1];
        const somas = ids.map((i) => ids.reduce((x, j) => x + d[i]![j]!, 0));
        const menor = Math.min(...somas);
        const maior = Math.max(...somas);
        const noMeio = somas[0] === menor ? 1 / somas.filter((x) => x === menor).length : 0;
        const naPonta = somas[0] === maior ? 1 / somas.filter((x) => x === maior).length : 0;
        // O melhor é o empate de todas (o quadrado): a certa no meio ou na ponta tanto quanto as outras.
        let v = -longe(noMeio) - longe(naPonta);
        // O par "X / Não X" não pode ter sempre a certa: com um par só, que ele tenha a certa só às vezes.
        const pares = ids.flatMap((i) => ids.filter((j) => i !== j && sem[i] === sem[j] && ws[i]!.length !== ws[j]!.length).map((j) => [i, j] as const));
        if (pares.length > 0) v -= 150 * Math.max(0, pares.filter(([i, j]) => i === 0 || j === 0).length / pares.length - 0.5);
        // Nem a única com (ou sem) "não", nem uma de duas: "marcar a afirmativa" não pode valer.
        v -= longe(1 / ids.filter((i) => comNao[i] === comNao[0]).length);
        // Nem a que tem mais palavras do assunto da unidade (quem não lê descartava as de outro assunto).
        if (doAssunto) {
          const aMax = Math.max(...ids.map((i) => doAssunto[i]!));
          v -= longe(doAssunto[0] === aMax ? 1 / ids.filter((i) => doAssunto[i] === aMax).length : 0);
        }
        // Pela outra conta do "mais parecido": quantas das outras opções têm cada palavra dela.
        const comuns = ids.map((i) => ws[i]!.reduce((x, w) => x + ids.filter((j) => j !== i && conjuntos[j]!.has(w)).length, 0) / Math.max(1, ws[i]!.length));
        const cMax = Math.max(...comuns);
        const cMin = Math.min(...comuns);
        v -= 200 * Math.abs((comuns[0] === cMax ? 1 / comuns.filter((x) => x === cMax).length : 0) - 0.25);
        v -= 200 * Math.abs((comuns[0] === cMin ? 1 / comuns.filter((x) => x === cMin).length : 0) - 0.25);
        v -= 600 * pistas.filter((s) => !t.some((i) => cobre[i]!.has(s))).length;
        // Quantas são mais curtas que a certa é o que se sorteou (o empate conta meio): senão a 2ª mais
        // curta ou a 2ª mais longa acertava de 35% a 49% (acaso 25%, rodada 8, M3).
        const menores = t.filter((i) => tamanhoDe(pool[i]!.pt) < tamanhoDe(e.pt)).length + t.filter((i) => tamanhoDe(pool[i]!.pt) === tamanhoDe(e.pt)).length / 2;
        v -= TAMANHO_SORTEADO * Math.abs(menores - curtas);
        if (t.some((i) => deGramatica[i])) v += pesoDaGramatica;
        if (comUnidade && t.filter((i) => pool[i]!.daUnidade).length < 2) v -= 40;
        v += t.reduce((x, i) => x + sorte[i]!, 0);
        if (v > nota) {
          nota = v;
          melhor = t;
        }
      }
  return melhor?.map((i) => pool[i]!);
}

/** As outras frases que servem de errada: as que têm mais palavras da certa e o tamanho mais perto. */
function maisParecidas(e: Exemplo, frases: readonly Exemplo[], pistas: readonly string[], quantas: number): Exemplo[] {
  const nota = (f: Exemplo) => pistas.filter((s) => temSentido(f.pt, s)).length * 100 - Math.abs(f.pt.length - e.pt.length);
  return [...frases].sort((a, b) => nota(b) - nota(a)).slice(0, quantas);
}

/** As candidatas a errada da frase `e`: ela mudada (uma coisa ou duas) e outras frases, com as mudadas delas. */
function candidatasDaFrase(e: Exemplo, outras: readonly { f: Exemplo; daUnidade: boolean }[], pode: (pt: string) => boolean): Candidata[] {
  const out: Candidata[] = mudadasDaFrase(e)
    .filter((m) => pode(m.pt))
    .map((m) => ({ pt: m.pt, mudancas: m.mudancas, daUnidade: true }));
  outras.forEach(({ f, daUnidade }, i) => {
    if (pode(f.pt)) out.push({ pt: f.pt, mudancas: [], frase: f, daUnidade });
    // Das primeiras, também a frase mudada: um par "X / Não X" que não tem a certa.
    if (i < 4) for (const m of variantesDaFrase(f).slice(0, 2)) if (pode(m.pt)) out.push({ pt: m.pt, mudancas: [], daUnidade });
  });
  return out;
}

/**
 * A frase só no áudio; qual é o sentido. As erradas (`erradasSemCentro`) são a própria frase mudada
 * (a negação, o tempo, uma palavra) e outras frases parecidas com a certa: com `recentes`, pelo menos
 * duas da própria unidade (quando há) e o resto das anteriores, para a recência não entregar a certa.
 */
function questoesDeEscuta(frases: readonly Exemplo[], recentes: readonly Exemplo[], todas: readonly Exemplo[], usadas: Set<string>, max: number, rng: Rng, embaralhar = true): QuestaoDeFrase[] {
  const out: QuestaoDeFrase[] = [];
  const daqui = new Set(recentes.map((e) => e.jp));
  for (const e of embaralhar ? shuffle(rng, frases) : frases) {
    if (out.length >= max) break;
    if (usadas.has(e.jp) || !fraseQueConta(e)) continue;
    const pode = (f: Exemplo) => f.jp !== e.jp && f.pt !== e.pt && fraseQueConta(f);
    const pistas = pistasDoUso(e);
    const daUnidade = maisParecidas(e, shuffle(rng, recentes.filter(pode)), pistas, 5);
    const deFora = maisParecidas(e, shuffle(rng, todas.filter((f) => pode(f) && !daqui.has(f.jp))), pistas, 5);
    const outras = [...daUnidade.map((f) => ({ f, daUnidade: true })), ...deFora.map((f) => ({ f, daUnidade: false }))];
    const candidatas = candidatasDaFrase(e, outras, (pt) => pt !== e.pt && pt.length >= 14);
    const erradas = erradasSemCentro(e, candidatas, pistas, rng, recentes.length > 0);
    if (!erradas) continue;
    usadas.add(e.jp);
    out.push({
      n: 0,
      secao: 'escuta',
      tipo: 'escuta',
      enunciado: 'Ouça a frase. O que ela quer dizer?',
      frase: e,
      opcoes: shuffle(rng, [e.pt, ...erradas.map((f) => f.pt)]),
      certa: e.pt,
      origemFrase: Object.fromEntries(erradas.flatMap((f) => (f.frase ? [[f.pt, f.frase]] : []))),
    });
  }
  return out;
}

/* ───────── Produção ───────── */

/** Quantas palavras do curso (até ali) têm cada som e cada sentido; montado uma vez por lista. */
const indices = new WeakMap<readonly ItemPratica[], { sons: Map<string, number>; sentidos: Map<string, number> }>();
function indiceDe(ate: readonly ItemPratica[]) {
  let i = indices.get(ate);
  if (!i) {
    i = { sons: new Map(), sentidos: new Map() };
    for (const o of ate) {
      if (o.tipo !== 'palavra') continue;
      i.sons.set(o.kana, (i.sons.get(o.kana) ?? 0) + 1);
      for (const s of new Set(sentidosDe(o.certa))) i.sentidos.set(s, (i.sentidos.get(s) ?? 0) + 1);
    }
    indices.set(ate, i);
  }
  return i;
}

/** Palavra boa de ditar ou de escrever: curta, em kana, sem outra palavra do curso com o mesmo som ou sentido. */
export function boaParaProduzir(i: ItemPratica, ate: readonly ItemPratica[]): boolean {
  if (i.tipo !== 'palavra') return false;
  const n = [...i.kana].length;
  if (n < 2 || n > 6 || !/^[぀-ゟ゠-ヿー]+$/u.test(i.kana)) return false;
  const { sons, sentidos } = indiceDe(ate);
  return (sons.get(i.kana) ?? 0) <= 1 && [...new Set(sentidosDe(i.certa))].every((s) => (sentidos.get(s) ?? 0) <= 1);
}

/** Os pedaços da frase que podem trocar de lugar: cada um termina numa partícula de caso. */
const FECHA_PEDACO: ReadonlySet<string> = new Set(['は', 'が', 'を', 'に', 'で', 'へ', 'も']);
/** Dentro de um pedaço que troca de lugar, só nome: estas peças de gramática podem ficar nele (わたしの本を, たなかさんが). */
const CABE_NO_PEDACO: ReadonlySet<string> = new Set(['の', 'さん', 'と', 'や']);
/** Peças que ligam uma parte da frase à outra (razão, tempo, limite): com elas, só a ordem do exemplo vale. */
const LIGA: ReadonlySet<string> = new Set(['から', 'まで', 'けど', 'ながら', 'たり', 'まえ', 'あと', 'ために']);
/** Palavras de tempo que vão sem partícula (きょう 学校に 行きます): viram um pedaço sozinhas. */
export const TEMPO_SEM_PARTICULA: ReadonlySet<string> = new Set([
  'きょう', '今日', 'あした', '明日', 'きのう', '昨日', 'けさ', '今朝', 'こんばん', '今晩', 'まいにち', '毎日', 'まいあさ', '毎朝', 'まいばん',
  'まいしゅう', '毎週', 'まいつき', '毎月', 'まいとし', '毎年', 'いま', '今', 'こんしゅう', '今週', 'らいしゅう', '来週', 'せんしゅう', '先週',
  'こんげつ', '今月', 'らいげつ', '来月', 'せんげつ', '先月', 'ことし', '今年', 'らいねん', '来年', 'きょねん', '去年', 'いつも', 'ときどき', 'よく',
]);

/**
 * Advérbios que andam pela frase como a palavra de tempo: もうごはんを食べました e ごはんをもう食べました
 * valem os dois (auditoria dos 5 pilares, terceira rodada: só a ordem do modelo valia).
 */
const ADVERBIO_SOLTO: ReadonlySet<string> = new Set(['もう', 'まだ', 'ぜんぜん', '全然', 'あまり', 'たいてい', 'また']);

/** Cumprimentos e frases feitas que andam com um chamamento antes ou depois (こんばんは、先生 ou 先生、こんばんは). */
export const FRASES_FEITAS: ReadonlySet<string> = new Set([
  'おはようございます', 'おはよう', 'こんにちは', 'こんばんは', 'さようなら', 'おやすみなさい', 'おやすみ', 'はじめまして',
  'ありがとうございます', 'ありがとう', 'すみません', 'ごめんなさい', 'ごめん', 'いってきます', 'いってらっしゃい', 'ただいま',
  'おかえりなさい', 'おかえり', 'いただきます', 'ごちそうさまでした', 'おめでとうございます', 'おめでとう', 'しつれいします',
  'よろしくおねがいします', 'どうぞよろしく', 'おつかれさまでした', 'じゃあね', 'またね', 'バイバイ',
  'どういたしまして', 'こちらこそ', 'どうも', 'おじゃまします', 'いらっしゃいませ',
]);
/** Quem se chama: o título sozinho ou depois do nome (たなか先生), e o parente. */
const CHAMAMENTO: ReadonlySet<string> = new Set(['先生', 'みなさん', 'お母さん', 'お父さん', 'お兄さん', 'お姉さん', 'おばあさん', 'おじいさん']);

/**
 * O chamamento troca de lado com o cumprimento: こんばんは、たなか先生 e たなか先生、こんばんは estão
 * certas as duas. Devolve a outra ordem, ou `undefined` se a frase não é "chamamento、frase feita".
 * Antes só valia a ordem do modelo, e a prova da a1-01 reprovou quem montou たなか先生、こんばんは
 * (avaliação cega de 08/12/2026). Dentro do chamamento a ordem não muda (先生たなか continua errado).
 */
export function vocativoTrocado(e: Exemplo): string | undefined {
  const ts = e.pecas.map((p) => p.t);
  const k = ts.indexOf('、');
  if (k < 0 || ts.lastIndexOf('、') !== k) return undefined;
  const lados = [ts.slice(0, k), ts.slice(k + 1)];
  const chamamento = (l: readonly string[]) =>
    l.length >= 1 && l.length <= 2 && (CHAMAMENTO.has(l[l.length - 1]!) || (l.length === 2 && l[1] === 'さん')) && (l.length === 1 || NOMES.has(l[0]!));
  const feita = (l: readonly string[]) => l.length === 1 && FRASES_FEITAS.has(l[0]!);
  if (!(chamamento(lados[0]!) && feita(lados[1]!)) && !(feita(lados[0]!) && chamamento(lados[1]!))) return undefined;
  return juntarPecas([...lados[1]!, ...lados[0]!]);
}

/** Peça que só pode estar num pedaço móvel: nome (sem forma de verbo ou adjetivo) ou の, さん, と, や. */
const nominal = (p: Peca): boolean => !p.base && !LIGA.has(p.t) && (!GRAMATICA_EM_KANA.has(p.t) || CABE_NO_PEDACO.has(p.t));

/**
 * As ordens em que a frase montada continua certa. Só troca de lugar quando a frase é simples: sem
 * vírgula, sem peça de ligação (て, から, ので, こと, ほう, に de finalidade) e com cada pedaço sendo um
 * nome fechado por は, が, を, に, で, へ ou も (学校に きょう 行きます também vale). A palavra de
 * tempo sem partícula é um pedaço sozinho. Antes, qualquer pedaço fechado por partícula trocava, e
 * passavam ordens erradas como 見に電車を行きます e 飲んだほうが薬をいいです.
 */
export function ordensAceitas(e: Exemplo): string[] {
  const certa = juntarPecas(e.pecas.filter((p) => p.t !== '、').map((p) => p.t));
  const comVocativo = vocativoTrocado(e);
  if (comVocativo) return [certa, comVocativo];
  if (e.pecas.some((p) => p.t === '、' || LIGA.has(p.t) || classeDaPeca(p.t) === 2)) return [certa];
  const pedacos: string[][] = [];
  let atual: Peca[] = [];
  for (const [i, p] of e.pecas.entries()) {
    const seguinte = e.pecas[i + 1];
    if (atual.length === 0 && (TEMPO_SEM_PARTICULA.has(p.t) || ADVERBIO_SOLTO.has(p.t)) && seguinte && !GRAMATICA_EM_KANA.has(seguinte.t)) {
      pedacos.push([p.t]);
      continue;
    }
    if (FECHA_PEDACO.has(p.t)) {
      // O pedaço só troca de lugar se for um nome; senão (見に, 行ったことが), a frase fica na ordem dela.
      if (atual.length === 0 || !atual.every(nominal) || CABE_NO_PEDACO.has(atual[atual.length - 1]!.t)) return [certa];
      pedacos.push([...atual.map((x) => x.t), p.t]);
      atual = [];
      continue;
    }
    atual.push(p);
  }
  const resto = atual.map((p) => p.t);
  // と no fim é citação (ないと言いました): o que está dentro dela não sai para fora.
  if (resto.includes('と')) return [certa];
  if (pedacos.length < 2 || pedacos.length > 4 || resto.length === 0) return [certa];
  const out = new Set<string>([certa]);
  const permutar = (feitos: string[][], sobra: string[][]) => {
    if (sobra.length === 0) {
      out.add(juntarPecas([...feitos.flat(), ...resto]));
      return;
    }
    sobra.forEach((p, i) => permutar([...feitos, p], [...sobra.slice(0, i), ...sobra.slice(i + 1)]));
  };
  permutar([], pedacos);
  return [...out];
}

function questaoDeMontar(e: Exemplo, conhecidas: ReadonlySet<string>, rng: Rng): QuestaoDeProducao | null {
  const pecas = e.pecas.filter((p) => p.t !== '、').map((p) => ({ t: p.t, kana: p.kana }));
  if (pecas.length < 3 || pecas.length > 7) return null;
  // As duas que sobram: peças de gramática já vistas, que não estão na frase e não trocam com nenhuma dela.
  const sobra = sobrasDoMontar(e, conhecidas, rng, 2);
  // Na primeira unidade quase toda gramática troca com a da frase: completa com palavra dos cartões,
  // como na prática (sem isso, a a1-01 só tinha uma frase para montar na produção).
  if (sobra.length < 2) sobra.push(...shuffle(rng, palavrasDosCartoes(e)).slice(0, 2 - sobra.length));
  if (sobra.length < 2) return null;
  const leituras = leiturasDasOpcoes(sobra, frasesDoCurso());
  const banco = shuffle(rng, [...pecas, ...sobra.map((t) => ({ t, kana: leituras[t] ?? t }))]);
  const aceitas = ordensAceitas(e);
  return { n: 0, secao: 'producao', tipo: 'montar', enunciado: 'Monte a frase em japonês. Duas peças sobram.', frase: e, pecas: banco, opcoes: [], certa: aceitas[0]!, aceitas };
}

function questaoDeDigitar(tipo: 'ditado' | 'escrever', item: ItemPratica): QuestaoDeProducao {
  const enunciado = tipo === 'ditado' ? 'Ouça a palavra e escreva em kana.' : `Escreva em japonês, em kana: “${item.certa}”.`;
  return { n: 0, secao: 'producao', tipo, enunciado, alvo: item, opcoes: [], certa: item.kana, aceitas: [item.kana] };
}

function questoesDeProducao(
  daUnidade: readonly ItemPratica[],
  ate: readonly ItemPratica[],
  frases: readonly Exemplo[],
  conhecidas: ReadonlySet<string>,
  tipos: readonly QuestaoDeProducao['tipo'][],
  rng: Rng,
  usadas: Set<string>,
  voltar: ReadonlyMap<string, string> = new Map(),
  ouvidas: readonly string[] = [],
  reserva: readonly Exemplo[] = [],
  metade: (e: Exemplo) => boolean = () => true,
): QuestaoDeProducao[] {
  // As peças do montar ficam escritas na tela: a frase não pode conter uma da escuta da mesma prova.
  const ouvidasSem = ouvidas.map(semPontuacao);
  const contemOuvida = (e: Exemplo) => ouvidasSem.some((o) => semPontuacao(e.jp).includes(o));
  const palavras = [...daUnidade.filter((i) => voltar.has(i.id)), ...shuffle(rng, daUnidade.filter((i) => !voltar.has(i.id)))];
  const out: QuestaoDeProducao[] = [];
  const usadasPalavras = new Set<string>();
  for (const tipo of tipos) {
    if (tipo === 'montar') {
      // O ponto errado volta a ser montado (também o que errou no montar: produção volta como produção).
      const voltou = frases.filter((e) => voltar.has(`g:${e.ponto}`));
      // A unidade com poucas frases (a a1-14 tem 6) completa com as das unidades de antes.
      for (const e of [...shuffle(rng, voltou), ...metadeAntes(rng, frases, metade), ...shuffle(rng, reserva)]) {
        if (usadas.has(e.jp) || contemOuvida(e)) continue;
        const q = questaoDeMontar(e, conhecidas, rng);
        if (!q) continue;
        usadas.add(e.jp);
        out.push(q);
        break;
      }
      continue;
    }
    const item = palavras.find((i) => !usadasPalavras.has(i.id) && voltar.get(i.id) !== tipo && boaParaProduzir(i, ate));
    if (!item) continue;
    usadasPalavras.add(item.id);
    out.push(questaoDeDigitar(tipo, item));
  }
  return out;
}

/* ───────── Mini-simulado das unidades 5, 10 e 15 ───────── */

/**
 * A revisão do nível até aqui: 20 questões de todas as unidades do nível até esta (14 de palavra e
 * kanji, um pouco de cada unidade, 3 de completar e 3 de escuta). Substitui as 4 de revisão da prova.
 */
/**
 * A revisão do nível (unidades 5, 10 e 15), no lugar das 4 de revisão. O que a pessoa errou da última
 * vez (`voltar`) vem antes, em outro formato: antes ela não olhava para isso, e a prova nova dessas
 * unidades voltava a menos da metade do que tinha errado.
 */
function questoesDoAcumulado(u: Unidade, rng: Rng, frasesUsadas: Set<string>, itensUsados: ReadonlySet<string>, certasUsadas: ReadonlySet<string>, voltar: ReadonlyMap<string, string>, naoVistos: ReadonlySet<string>, foraDoTexto: (e: Exemplo) => boolean = () => true): Questao[] {
  const doNivel = itensAte(u.ordem, u.nivel).filter((i) => !naoVistos.has(i.id));
  // No A2, o nível de antes também volta (MISTURA_DO_NIVEL_ANTERIOR): o mesmo que o simulado.
  const deAntes = itensDeAntesDoNivel(u, naoVistos);
  const pool = deAntes.length ? [...deAntes, ...doNivel] : doNivel;
  const unidades = UNIDADES.filter((x) => x.nivel === u.nivel && x.ordem <= u.ordem && !x.revisao);
  const itens: QuestaoDeItem[] = [];
  const jaVieram = new Set(itensUsados);
  for (const item of pool) {
    const antes = voltar.get(item.id);
    if (antes === undefined || jaVieram.has(item.id) || itens.length >= 14) continue;
    const q = questaoDeItem(item, outroFormato(item, antes, rng), pool, rng, 'acumulado');
    if (q) {
      itens.push(q);
      jaVieram.add(item.id);
    }
  }
  for (const item of deAntes.length ? shuffle(rng, deAntes.filter((i) => !jaVieram.has(i.id))) : []) {
    if (itens.filter((q) => !doNivel.includes(q.item)).length >= Math.round(14 * MISTURA_DO_NIVEL_ANTERIOR)) break;
    const q = questaoDeItem(item, tipoSorteado(item, rng), pool, rng, 'acumulado');
    if (q) {
      itens.push(q);
      jaVieram.add(item.id);
    }
  }
  const porUnidade = unidades.map((x) => {
    const antes = new Set(itensAte(x.ordem - 1).map((y) => y.id));
    const ate = new Set(itensAte(x.ordem).map((y) => y.id));
    return shuffle(rng, doNivel.filter((i) => ate.has(i.id) && !antes.has(i.id) && !jaVieram.has(i.id)));
  });
  for (let r = 0; itens.length < 14 && porUnidade.some((xs) => xs.length > r); r++)
    for (const xs of porUnidade) {
      const item = xs[r];
      if (!item || itens.length >= 14) continue;
      const q = questaoDeItem(item, tipoSorteado(item, rng), pool, rng, 'acumulado');
      if (q) itens.push(q);
    }
  // Nenhuma frase do texto da leitura (やまださんは？ caía no completar com o texto dizendo やまださんは…).
  const frases = unidades.flatMap(exemplosDaUnidade).filter((e) => !frasesUsadas.has(e.jp) && foraDoTexto(e));
  const conhecidas = gramaticaAte(u.ordem);
  const completar: QuestaoDeFrase[] = [];
  // Um ponto do nível de antes, cobrado pela peça dele.
  for (const g of shuffle(rng, pontosDeAntesDoNivel(u))) {
    const dele = new Set(pecasDoPonto(g));
    const q = shuffle(rng, exemplosDoPonto(g))
      .filter((e) => !frasesUsadas.has(e.jp) && foraDoTexto(e))
      .map((e) => questaoDeCompletar(e, rng, conhecidas, dele, false))
      .find((x) => x && dele.has(x.certa) && !certasUsadas.has(x.certa));
    if (q) {
      completar.push({ ...q, secao: 'acumulado' });
      frasesUsadas.add(q.frase.jp);
      break;
    }
  }
  // O ponto errado da última vez primeiro; a peça que já caiu na gramática desta prova só volta se não houver outra.
  const doPonto = (e: Exemplo) => voltar.has(`g:${e.ponto}`);
  const embaralhadas = [...shuffle(rng, frases.filter(doPonto)), ...shuffle(rng, frases.filter((e) => !doPonto(e)))];
  for (const repetir of [false, true])
    for (const e of embaralhadas) {
      if (completar.length >= 3) break;
      if (frasesUsadas.has(e.jp)) continue;
      const q = questaoDeCompletar(e, rng, conhecidas, new Set(doPonto(e) ? pecasDoPonto(e.ponto) : []), false);
      if (q && !completar.some((x) => x.certa === q.certa) && (repetir || !certasUsadas.has(q.certa))) {
        completar.push({ ...q, secao: 'acumulado' });
        frasesUsadas.add(e.jp);
      }
    }
  // A frase que se ouve não pode estar escrita no texto da leitura da prova (せいふくを着なければなりません
  // caía na escuta com 中ではせいふくを着なければなりません no texto da a2-10).
  // Nem dentro de uma frase já usada na prova (何さいですか。 caía na escuta com たなかさんは何さいですか。
  // no completar do acumulado da a1-05).
  const foraDasUsadas = naoEstaEscrita([...frasesUsadas]);
  const ouvir = frases.filter((e) => foraDoTexto(e) && foraDasUsadas(e));
  const ouvirAntes = ouvir.filter((e) => voltar.has(`f:${e.jp}`));
  const escuta = questoesDeEscuta([...shuffle(rng, ouvirAntes), ...shuffle(rng, ouvir.filter((e) => !ouvirAntes.includes(e)))], [], frases, frasesUsadas, 3, rng, false).map((q) => ({ ...q, secao: 'acumulado' as const }));
  return [...itens, ...completar, ...escuta].slice(0, ACUMULADO);
}

/* ───────── Simulado ───────── */

/** Os kanji ensinados até a unidade: no simulado, ficam sem furigana (o JLPT só dá a leitura do kanji acima do nível). */
export function kanjiAte(ordem: number): string[] {
  return [...new Set(UNIDADES.filter((x) => x.ordem <= ordem).flatMap((x) => x.kanji.map((k) => k.k)))];
}

/**
 * Quanto do nível de antes volta no simulado e no mini-simulado do nível seguinte: o N4 de verdade
 * pressupõe o N5, e o simulado do A2 não tinha nada do A1 (auditoria de retenção, 03/12/2026).
 */
export const MISTURA_DO_NIVEL_ANTERIOR = 0.25;

/** Os itens dos níveis anteriores ao da unidade (vazio no A1). */
const itensDeAntesDoNivel = (u: Unidade, naoVistos: ReadonlySet<string>): ItemPratica[] => {
  const doNivel = new Set(itensAte(u.ordem, u.nivel).map((i) => i.id));
  return itensAte(u.ordem - 1).filter((i) => !doNivel.has(i.id) && !naoVistos.has(i.id));
};

/**
 * Os pontos de gramática dos níveis anteriores ao da unidade (vazio no A1) que a prova consegue
 * cobrar pelo próprio ponto: com tabela de formas ou com lacuna da peça dele.
 */
const pontosDeAntesDoNivel = (u: Unidade): string[] => UNIDADES.filter((x) => x.ordem < u.ordem && x.nivel !== u.nivel).flatMap((x) => x.gramatica.filter((g) => cobravelPeloPonto(g, x)));

const cobraveis = new Map<string, boolean>();
function cobravelPeloPonto(g: string, dono: Unidade): boolean {
  let ok = cobraveis.get(g);
  if (ok === undefined) {
    // Sorteio próprio: conferir não pode mexer no sorteio da prova (o código gera a mesma prova).
    const rng = seededRng(1);
    const dele = new Set(pecasDoPonto(g));
    ok = perguntasDeForma(dono, rng, 1, [g]).length > 0 || exemplosDoPonto(g).some((e) => dele.has(lacunaDo(e, rng, gramaticaAte(dono.ordem), dele)?.resposta.t ?? ''));
    cobraveis.set(g, ok);
  }
  return ok;
}

/** `doNivel` com um de `deAntes` a cada `cada` posições (o 4º, o 8º...), até acabar `deAntes`. */
function intercalar<T>(doNivel: readonly T[], deAntes: readonly T[], cada: number): T[] {
  const out: T[] = [];
  let a = 0;
  for (const x of doNivel) {
    if (a < deAntes.length && out.length % cada === cada - 1) out.push(deAntes[a++] as T);
    out.push(x);
  }
  return [...out, ...deAntes.slice(a)];
}

function questoesDoSimulado(u: Unidade, rng: Rng, plano: PlanoDaProva, rngF: Rng): Questao[] {
  const nivel = UNIDADES.filter((x) => x.nivel === u.nivel && x.ordem < u.ordem && !x.revisao);
  const naoVistos = kanjiNaoVistos(plano);
  const anteriores = itensAte(u.ordem - 1, u.nivel).filter((i) => !naoVistos.has(i.id));
  const voltar = new Map(plano.voltar.map((c) => [semFormato(c), formatoDe(c)]));
  // No A2, um quarto do vocabulário e da gramática vem do A1, espalhado entre as do nível.
  const deAntes = itensDeAntesDoNivel(u, naoVistos);
  const cada = Math.round(1 / MISTURA_DO_NIVEL_ANTERIOR);
  const todos = deAntes.length ? [...deAntes, ...anteriores] : anteriores;
  const doNivel = (i: ItemPratica) => !deAntes.length || anteriores.includes(i);
  const sorteados = deAntes.length ? intercalar(shuffle(rng, anteriores), shuffle(rng, deAntes).slice(0, Math.round(SIMULADO.vocabulario * MISTURA_DO_NIVEL_ANTERIOR)), cada) : shuffle(rng, anteriores);
  // Os formatos do JLPT que o curso não tinha (P1-M7): 表記 e 言い換え no vocabulário (e 用法 no N4) e
  // 発話表現 na escuta, além das outras, com sorteio próprio (o resto da prova sai como antes).
  const semKanji = [...new Set(UNIDADES.filter((x) => x.ordem < u.ordem && !plano.semKanji?.includes(x.id)).flatMap((x) => x.kanji.map((k) => k.k)))];
  const errouAntes = <T,>(xs: readonly T[], jp: (x: T) => string) => [...xs.filter((x) => voltar.has(`f:${jp(x)}`)), ...xs.filter((x) => !voltar.has(`f:${jp(x)}`))];
  const doSimulado = formatosDoSimulado(u);
  const hyouki = questoesDeHyouki(anteriores, itensAte(u.ordem - 1), FORMATOS_JLPT_NO_SIMULADO.hyouki, rngF, (i) => voltar.has(i.id));
  const iikae = errouAntes(shuffle(rngF, doSimulado.iikae), (x) => x.frase.jp).slice(0, FORMATOS_JLPT_NO_SIMULADO.iikae).map((x) => questaoDeIikae(x, rngF, semKanji));
  const youhou = errouAntes(shuffle(rngF, doSimulado.youhou), (x) => x.opcoes[0]!.jp).slice(0, FORMATOS_JLPT_NO_SIMULADO.youhou).map((x) => questaoDeYouhou(x, rngF, semKanji));
  const hatsuwa = errouAntes(shuffle(rngF, doSimulado.hatsuwa), (x) => x.opcoes[0]!.jp).slice(0, FORMATOS_JLPT_NO_SIMULADO.hatsuwa).map((x) => questaoDeHatsuwa(x, rngF));
  const noHyouki = new Set(hyouki.map((q) => q.item.id));
  const vocab: QuestaoDeItem[] = [];
  for (const item of [...todos.filter((i) => voltar.has(i.id)), ...sorteados]) {
    if (vocab.length >= SIMULADO.vocabulario) break;
    if (vocab.some((q) => q.item.id === item.id) || noHyouki.has(item.id)) continue;
    const antes = voltar.get(item.id);
    const q = questaoDeItem(item, antes !== undefined ? outroFormato(item, antes, rng) : tipoSorteado(item, rng), doNivel(item) ? anteriores : todos, rng, 'vocabulario');
    if (q) vocab.push(q);
  }

  // Gramática: um ponto por questão, três de transformar a forma. As frases são só do simulado
  // (gramatica-do-simulado.ts): antes vinham dos exemplos estudados, e quem decorou a frase acertava sem
  // saber o ponto. Toda questão que pode ficar sem a tradução fica (avaliação cega de 08/12/2026, item 14).
  const conhecidas = gramaticaAte(u.ordem);
  // O ponto errado da última vez vem primeiro (antes o simulado novo não olhava para isso).
  const pontosDeAntes = pontosDeAntesDoNivel(u);
  const todosPontos = pontosDeAntes.length
    ? intercalar(shuffle(rng, nivel.flatMap((x) => x.gramatica)), shuffle(rng, pontosDeAntes).slice(0, Math.round(SIMULADO.gramatica * MISTURA_DO_NIVEL_ANTERIOR)), cada)
    : shuffle(rng, nivel.flatMap((x) => x.gramatica));
  const pontos = [...[...pontosDeAntes, ...nivel.flatMap((x) => x.gramatica)].filter((g) => voltar.has(`g:${g}`)), ...todosPontos.filter((g) => !voltar.has(`g:${g}`))];
  const gramatica: (QuestaoDeFrase | QuestaoDeForma)[] = [];
  let formas = 0;
  let semTraducao: number = SIMULADO.gramatica;
  // Só a lacuna de partícula fica sem a tradução (lacunaSemTraducao). O resto pede a tradução para não
  // ter duas certas: no máximo COM_TRADUCAO_NO_SIMULADO delas, e as outras só completam o que faltar.
  let comTraducao = 0;
  const adiadas: QuestaoDeFrase[] = [];
  // A lacuna leva a chave do ponto que ensina a peça (に → ni-tempo, do A1). Esse ponto não é do
  // nível, então não estava em `pontos` e a refação não o trazia de volta: agora volta pela peça.
  // Os pontos que `pontos` já traz de volta (os do nível e os do A1 misturados no A2).
  const pontosDaProva = new Set([...pontosDeAntes, ...nivel.flatMap((x) => x.gramatica)]);
  // O erro de antes volta numa frase do simulado; só sem nenhuma que tenha a peça, num exemplo estudado.
  const frasesDoNivel = [...shuffle(rng, todosPontos.flatMap(gramaticaDoSimulado)), ...shuffle(rng, todosPontos.flatMap((g) => exemplosDoPonto(g)))];
  for (const c of plano.voltar) {
    const alvo = semFormato(c).slice(2);
    if (!c.startsWith('g:') || formatoDe(c) !== 'completar' || pontosDaProva.has(alvo) || gramatica.length >= SIMULADO.gramatica / 2) continue;
    for (const e of frasesDoNivel) {
      const peca = e.pecas.find((p) => pontoDaPeca(p.t, u.ordem) === alvo)?.t;
      if (!peca) continue;
      const q = questaoDeCompletar(e, rng, conhecidas, new Set([peca]), semTraducao > 0);
      if (!q || semFormato(chaveDoErro(q)) !== semFormato(c) || gramatica.some((x) => deFrase(x) && (x.certa === q.certa || x.frase.jp === e.jp))) continue;
      if (q.semTraducao) semTraducao--;
      else comTraducao++;
      gramatica.push(q);
      break;
    }
  }
  for (const g of pontos) {
    if (gramatica.length >= SIMULADO.gramatica) break;
    const dono = UNIDADES.find((x) => x.gramatica.includes(g))!;
    const f = formas < 3 ? perguntasDeForma(dono, rng, 1, [g])[0] : undefined;
    if (f) {
      formas++;
      gramatica.push(questaoDeForma(f));
      continue;
    }
    const dele = new Set(pecasDoPonto(g));
    // P4-M4: a questão em que a certa é a única mais curta fica de reserva metade das vezes (a do fim
    // da frase, か contra しています, fazia a mais curta acertar 36% mesmo com o sorteio do tamanho).
    let reserva: QuestaoDeFrase | undefined;
    for (const e of shuffle(rng, gramaticaDoSimulado(g))) {
      const q = questaoDeCompletar(e, rng, conhecidas, dele, semTraducao > 0);
      if (!q || gramatica.some((x) => deFrase(x) && x.certa === q.certa)) continue;
      // O ponto do nível de antes só entra se a lacuna é dele (senão a questão não cobra o A1).
      if (dono.nivel !== u.nivel && !dele.has(q.certa)) continue;
      if (q.opcoes.every((o) => o === q.certa || [...o].length > [...q.certa].length) && hashString(`:${e.jp}`) % 2 === 0) {
        reserva ??= q;
        continue;
      }
      reserva = q;
      break;
    }
    if (reserva && !reserva.semTraducao && comTraducao >= COM_TRADUCAO_NO_SIMULADO) adiadas.push(reserva);
    else if (reserva) {
      if (reserva.semTraducao) semTraducao--;
      else comTraducao++;
      gramatica.push(reserva);
    }
  }
  for (const q of adiadas) if (gramatica.length < SIMULADO.gramatica && !gramatica.some((x) => deFrase(x) && x.certa === q.certa)) gramatica.push(q);

  // Leitura: textos novos, que nenhuma unidade mostrou (leituras-simulado.ts; sem eles, os do nível),
  // duas perguntas de compreensão em cada (quem, onde, por quê), sem furigana no kanji já ensinado.
  // Texto sem perguntas escritas cai no "qual destas frases o texto diz".
  const sem = [...new Set(UNIDADES.filter((x) => x.ordem < u.ordem && !plano.semKanji?.includes(x.id)).flatMap((x) => x.kanji.map((k) => k.k)))];
  const novos = textosDoSimulado(u);
  const textos = novos.length > 0 ? novos : nivel.flatMap((x) => { const t = leituraDa(x); return t ? [{ t, perguntas: compreensaoDo(x.id) }] : []; });
  const leitura: QuestaoDeFrase[] = [];
  // O texto de que errou alguma coisa da última vez vem primeiro, com a pergunta que errou.
  const errouNo = (t: Leitura) => t.frases.some((f) => voltar.has(`f:${f.jp}`));
  // O texto mais longo do nível entra sempre (quarta rodada da auditoria: ficava de fora em 6% das
  // provas); depois, o de que errou alguma coisa e o resto.
  const tamanhoDe = (t: Leitura) => semPontuacao(t.frases.map((f) => f.jp).join('')).length;
  const longo = [...textos].sort((a, b) => tamanhoDe(b.t) - tamanhoDe(a.t))[0];
  const embaralhados = shuffle(rng, textos).filter((x) => x !== longo);
  for (const { t, perguntas } of [...(longo ? [longo] : []), ...embaralhados.filter((x) => errouNo(x.t)), ...embaralhados.filter((x) => !errouNo(x.t))]) {
    if (leitura.length >= SIMULADO.leitura) break;
    if (perguntas.length >= 2) {
      const errou = (p: PerguntaDeCompreensao) => voltar.has(`f:${t.frases[p.apoio]?.jp}`);
      const ps = shuffle(rng, perguntas);
      for (const p of [...ps.filter(errou), ...ps.filter((x) => !errou(x))].slice(0, 2)) leitura.push(questaoDeCompreensao(t, p, rng, sem));
      continue;
    }
    const certa = shuffle(rng, t.frases.filter(fraseQueConta))[0];
    if (!certa) continue;
    const doTexto = new Set(t.frases.map((f) => f.pt));
    const outras = textos.filter((x) => x.t !== t).flatMap((x) => x.t.frases.filter(fraseQueConta).map((f) => f.pt));
    const erradas = [...new Set(shuffle(rng, outras))].filter((pt) => !doTexto.has(pt)).slice(0, OPCOES_PROVA - 1);
    if (erradas.length < OPCOES_PROVA - 1) continue;
    leitura.push({ n: 0, secao: 'leitura', tipo: 'texto', enunciado: 'Qual destas frases o texto diz?', frase: certa, texto: t, semFurigana: sem, opcoes: shuffle(rng, [certa.pt, ...erradas]), certa: certa.pt });
  }

  const frases = nivel.flatMap(exemplosDaUnidade);
  const usadas = new Set(gramatica.filter(deFrase).map((q) => q.frase.jp));
  const lidas = leitura.slice(0, SIMULADO.leitura);
  const escritas = [
    ...gramatica.filter(deFrase).map((q) => q.frase.jp),
    ...lidas.flatMap((q) => (q.texto ? q.texto.frases.map((f) => f.jp) : [q.frase.jp])),
    ...[...iikae, ...youhou, ...hatsuwa].flatMap((q) => [q.frase.jp, ...q.opcoes]),
  ];
  // Escuta: primeiro as frases novas (leituras-simulado.ts), que nenhuma unidade mostrou; as estudadas
  // só completam. A que errou da última vez vem antes de tudo.
  const novas = shuffle(rng, escutaDoSimulado(u).filter(naoEstaEscrita(escritas)));
  const ouvir = [...novas, ...shuffle(rng, frases.filter(naoEstaEscrita(escritas)))];
  // Conversa e resposta imediata, das escutas das unidades (do nível e, no A2, também do A1), como
  // no JLPT: a escuta era só de frases soltas (quarta rodada da auditoria, pilar 1).
  const deOuvirNoNivel = conversasEImediatas(u, rng, voltar);
  const frasesSoltas = questoesDeEscuta([...ouvir.filter((e) => voltar.has(`f:${e.jp}`)), ...ouvir.filter((e) => !voltar.has(`f:${e.jp}`))], [], [...novas, ...frases], usadas, SIMULADO.escuta - deOuvirNoNivel.length, rng, false);
  const escuta = [...frasesSoltas, ...deOuvirNoNivel, ...hatsuwa];
  const producao = questoesDeProducao(anteriores, anteriores, frases, conhecidas, ['ditado', 'escrever', 'montar', 'escrever'], rng, usadas, voltar, frasesSoltas.map((q) => q.frase.jp));
  return numerar([...vocab, ...hyouki, ...iikae, ...youhou, ...gramatica, ...lidas, ...escuta, ...producao]);
}

/**
 * As perguntas de conversa (a pergunta da escuta de tarefa de uma unidade, com as falas para tocar) e
 * de resposta imediata (ouve a fala e escolhe a resposta, em japonês) do simulado `u`. A que errou
 * da última vez vem primeiro.
 */
function conversasEImediatas(u: Unidade, rng: Rng, voltar: ReadonlyMap<string, string>): QuestaoDeFrase[] {
  // Só as escutas próprias dos simulados (escutas-do-simulado-novas.ts): antes eram as das unidades,
  // com a mesma pergunta, e quem lembrava a resposta acertava sem ouvir (melhorias de 05/12/2026, P1-M5).
  const simulados = UNIDADES.filter((x) => x.ordem <= u.ordem && x.revisao);
  const doNivel = simulados.filter((x) => x.nivel === u.nivel);
  const primeiro = <T,>(xs: readonly T[], jp: (x: T) => string) => [...xs.filter((x) => voltar.has(`f:${jp(x)}`)), ...xs.filter((x) => !voltar.has(`f:${jp(x)}`))];
  const tarefas = primeiro(
    shuffle(rng, doNivel.flatMap((x) => conversasDoSimulado(x).tarefas)),
    (t) => t.falas[t.pergunta.fala]?.jp ?? '',
  ).slice(0, CONVERSAS_DO_SIMULADO);
  const conversas = tarefas.map((t) => questaoDeConversa(t, rng));
  // No A2, uma das imediatas vem do simulado do A1 (um quarto do simulado do A2 é do A1).
  const imediatasDe = (us: readonly Unidade[]) => shuffle(rng, us.flatMap((x) => conversasDoSimulado(x).imediatas));
  const doA1 = u.nivel === 'A2' ? imediatasDe(simulados.filter((x) => x.nivel !== u.nivel)).slice(0, 1) : [];
  const imediatas = primeiro([...imediatasDe(doNivel), ...doA1], (i) => i.fala.jp)
    .slice(0, IMEDIATAS_DO_SIMULADO - doA1.length)
    .concat(doA1)
    .map((i) => questaoDeImediata(i, rng));
  return [...conversas, ...imediatas];
}

/** Quantas questões de cada formato do JLPT que o curso não tinha entram no simulado (P1-M7). */
export const FORMATOS_JLPT_NO_SIMULADO = { hyouki: 2, iikae: 2, youhou: 2, hatsuwa: 2 } as const;

/** Quantas questões cada parte do simulado da unidade tem, com os formatos do JLPT novos. */
export function partesDoSimulado(u: Unidade): Record<keyof typeof SIMULADO, number> {
  const f = FORMATOS_JLPT_NO_SIMULADO;
  return { ...SIMULADO, vocabulario: SIMULADO.vocabulario + f.hyouki + f.iikae + (u.nivel === 'A2' ? f.youhou : 0), escuta: SIMULADO.escuta + f.hatsuwa };
}

/** O enunciado do JLPT da questão, em japonês (kana) e traduzido; no simulado, em cima de cada questão. */
export function enunciadoJlpt(q: Questao): { jp: string; pt: string } | undefined {
  return deProducao(q) ? undefined : ENUNCIADOS_JLPT[q.tipo];
}

/**
 * 表記: a palavra em kana e quatro grafias em kanji, a do curso e três com um kanji trocado (na mesma
 * posição, por um kanji ensinado de mesma leitura quando há). Nenhuma errada é palavra do curso, e as
 * quatro têm o mesmo tamanho.
 */
function questoesDeHyouki(pool: readonly ItemPratica[], todos: readonly ItemPratica[], n: number, rng: Rng, primeiro: (i: ItemPratica) => boolean): QuestaoDeItem[] {
  const han = (c: string) => /\p{Script=Han}/u.test(c);
  const leiturasDoKanji = new Map<string, Set<string>>();
  const porLeitura = new Map<string, Set<string>>();
  for (const k of todos)
    if (k.tipo === 'kanji')
      for (const c of k.destaque ?? k.jp)
        if (han(c)) {
          if (!leiturasDoKanji.has(c)) leiturasDoKanji.set(c, new Set());
          leiturasDoKanji.get(c)!.add(k.certa);
          if (!porLeitura.has(k.certa)) porLeitura.set(k.certa, new Set());
          porLeitura.get(k.certa)!.add(c);
        }
  const ensinados = [...leiturasDoKanji.keys()];
  const palavras = new Set(todos.map((i) => i.jp));
  const out: QuestaoDeItem[] = [];
  const candidatos = shuffle(rng, pool.filter((i) => i.tipo === 'palavra' && i.kana !== i.jp && [...i.jp].some(han) && [...i.jp].every((c) => !han(c) || leiturasDoKanji.has(c))));
  for (const item of [...candidatos.filter(primeiro), ...candidatos.filter((i) => !primeiro(i))]) {
    if (out.length >= n) break;
    const chars = [...item.jp];
    const pos = chars.flatMap((c, i) => (han(c) ? [i] : []));
    const p = pos[Math.floor(rng() * pos.length)]!;
    const c = chars[p]!;
    const homofonos = [...(leiturasDoKanji.get(c) ?? [])].flatMap((r) => [...(porLeitura.get(r) ?? [])]);
    const erradas: string[] = [];
    for (const x of new Set([...shuffle(rng, homofonos), ...shuffle(rng, ensinados)])) {
      if (x === c) continue;
      const v = chars.map((y, i) => (i === p ? x : y)).join('');
      if (palavras.has(v) || erradas.includes(v)) continue;
      erradas.push(v);
      if (erradas.length >= OPCOES_PROVA - 1) break;
    }
    if (erradas.length < OPCOES_PROVA - 1) continue;
    out.push({ n: 0, secao: 'vocabulario', tipo: 'hyouki', item, enunciado: enunciadoDe('hyouki', item), opcoes: shuffle(rng, [item.jp, ...erradas]), certa: item.jp });
  }
  return out;
}

const kanaDas = (es: readonly Exemplo[]): Record<string, string> => Object.fromEntries(es.map((e) => [e.jp, e.kana]));

function questaoDeIikae(x: FormatosDoSimulado['iikae'][number], rng: Rng, sem: readonly string[]): QuestaoDeFrase {
  return { n: 0, secao: 'vocabulario', tipo: 'iikae', enunciado: 'Qual frase quer dizer quase o mesmo que a de cima?', frase: x.frase, semFurigana: sem, opcoes: shuffle(rng, x.opcoes.map((o) => o.jp)), leituras: kanaDas(x.opcoes), certa: x.opcoes[0]!.jp };
}

function questaoDeYouhou(x: FormatosDoSimulado['youhou'][number], rng: Rng, sem: readonly string[]): QuestaoDeFrase {
  return {
    n: 0,
    secao: 'vocabulario',
    tipo: 'youhou',
    enunciado: `Em qual frase ${x.palavra} (${x.pt}) está bem usada?`,
    palavra: { t: x.palavra, kana: x.kana, pt: x.pt },
    frase: x.opcoes[0]!,
    semFurigana: sem,
    opcoes: shuffle(rng, x.opcoes.map((o) => o.jp)),
    leituras: kanaDas(x.opcoes),
    certa: x.opcoes[0]!.jp,
  };
}

function questaoDeHatsuwa(x: FormatosDoSimulado['hatsuwa'][number], rng: Rng): QuestaoDeFrase {
  return { n: 0, secao: 'escuta', tipo: 'hatsuwa', enunciado: 'O que se diz nesta situação?', contexto: x.situacao, frase: x.opcoes[0]!, opcoes: shuffle(rng, x.opcoes.map((o) => o.jp)), leituras: kanaDas(x.opcoes), faladasDasOpcoes: Object.fromEntries(x.opcoes.map((o) => [o.jp, o])), certa: x.opcoes[0]!.jp };
}

/** O 言い換え, o 用法 ou o 発話表現 de novo, na prática do que errou (pela frase da chave). */
function praticaDoFormato(u: Unidade, jp: string, formato: string, rng: Rng): QuestaoDeFrase | null {
  for (const x of UNIDADES.filter((y) => y.ordem <= u.ordem && y.revisao)) {
    const f = formatosDoSimulado(x);
    const sem = kanjiAte(x.ordem - 1);
    if (formato === 'iikae') for (const q of f.iikae) if (q.frase.jp === jp) return questaoDeIikae(q, rng, sem);
    if (formato === 'youhou') for (const q of f.youhou) if (q.opcoes[0]!.jp === jp) return questaoDeYouhou(q, rng, sem);
    if (formato === 'hatsuwa') for (const q of f.hatsuwa) if (q.opcoes[0]!.jp === jp) return questaoDeHatsuwa(q, rng);
  }
  return null;
}

function questaoDeConversa(t: NonNullable<Escuta['tarefa']>, rng: Rng): QuestaoDeFrase {
  return {
    n: 0,
    secao: 'escuta',
    tipo: 'conversa',
    enunciado: t.pergunta.pt,
    contexto: t.contexto,
    falas: t.falas,
    frase: t.falas[t.pergunta.fala] ?? t.falas[0]!,
    opcoes: shuffle(rng, [t.pergunta.certa, ...t.pergunta.erradas]),
    certa: t.pergunta.certa,
  };
}

function questaoDeImediata(i: ImediataMontada, rng: Rng): QuestaoDeFrase {
  return {
    n: 0,
    secao: 'escuta',
    tipo: 'imediata',
    enunciado: 'Ouça a fala. Qual é a resposta certa?',
    frase: i.fala,
    opcoes: shuffle(rng, i.respostas.map((x) => x.jp)),
    leituras: Object.fromEntries(i.respostas.map((x) => [x.jp, x.kana])),
    certa: i.respostas[0]!.jp,
  };
}

/** A conversa ou a resposta imediata de novo, na prática do que errou (pela frase que responde). */
function praticaDaEscuta(u: Unidade, jp: string, rng: Rng): QuestaoDeFrase | null {
  for (const x of UNIDADES.filter((y) => y.ordem <= u.ordem)) {
    const e = escutaDa(x);
    const s = conversasDoSimulado(x);
    const tarefas = [...(e?.tarefa ? [e.tarefa] : []), ...s.tarefas];
    const t = tarefas.find((y) => y.falas[y.pergunta.fala]?.jp === jp);
    if (t) return questaoDeConversa(t, rng);
    const i = [...(e?.imediatas ?? []), ...s.imediatas].find((y) => y.fala.jp === jp);
    if (i) return questaoDeImediata(i, rng);
  }
  return null;
}

function questaoDeCompreensao(t: Leitura, p: PerguntaDeCompreensao, rng: Rng, sem: readonly string[]): QuestaoDeFrase {
  const frase = t.frases[p.apoio] ?? t.frases[0]!;
  return { n: 0, secao: 'leitura', tipo: 'compreensao', enunciado: p.pergunta, frase, texto: t, semFurigana: sem, opcoes: shuffle(rng, [p.certa, ...p.erradas]), certa: p.certa };
}

export interface NotaJlpt {
  /** Vocabulário, gramática e leitura juntos, de 0 a 120 (o N5 e o N4 pedem ao menos 38). */
  conhecimento: number;
  /** Escuta, de 0 a 60 (o N5 e o N4 pedem ao menos 19). */
  escuta: number;
  /** De 0 a 180 (o N5 pede ao menos 80; o N4, 90). */
  total: number;
  /** Acertos por parte. */
  partes: Record<Secao, { acertos: number; total: number }>;
}

/**
 * A nota do simulado na escala do JLPT. É proporcional aos acertos (a escala oficial é
 * equalizada), então serve de referência. A produção fica de fora: o JLPT não tem.
 */
export function notaJlpt(p: Prova, respostas: readonly (string | undefined)[]): NotaJlpt {
  const partes = Object.fromEntries(SECOES.map((s) => [s, { acertos: 0, total: 0 }])) as NotaJlpt['partes'];
  p.questoes.forEach((q, i) => {
    partes[q.secao].total++;
    if (acertou(q, respostas[i])) partes[q.secao].acertos++;
  });
  const fracao = (...ss: Secao[]) => {
    const t = ss.reduce((a, s) => a + partes[s].total, 0);
    return t === 0 ? 0 : ss.reduce((a, s) => a + partes[s].acertos, 0) / t;
  };
  const conhecimento = Math.round(fracao('vocabulario', 'gramatica', 'leitura') * 120);
  const escuta = Math.round(fracao('escuta') * 60);
  return { conhecimento, escuta, total: conhecimento + escuta, partes };
}

/**
 * Os mínimos de cada nível do JLPT (jlpt.jp, "Scoring"): no N5, 80 de 180 no total; no N4, 90.
 * Nos dois, 38 em conhecimento e leitura e 19 em escuta.
 */
export const MINIMOS_JLPT: Readonly<Record<'N5' | 'N4', { total: number; conhecimento: number; escuta: number }>> = {
  N5: { total: 80, conhecimento: 38, escuta: 19 },
  N4: { total: 90, conhecimento: 38, escuta: 19 },
};

export const passariaNoJlpt = (n: NotaJlpt, jlpt: 'N5' | 'N4'): boolean => {
  const m = MINIMOS_JLPT[jlpt];
  return n.total >= m.total && n.conhecimento >= m.conhecimento && n.escuta >= m.escuta;
};

export function provaDoCodigo(codigo: string): Prova | null {
  const c = lerCodigo(codigo);
  return c ? montarProva(c.unidade, c.semente, c.plano) : null;
}

/* ───────── Correção ───────── */

export interface NotaDaSecao {
  acertos: number;
  total: number;
  /** Acertos que a seção pede (0: só conta no total). */
  minimo: number;
}

export interface Resultado {
  acertos: number;
  total: number;
  nota: number;
  aprovada: boolean;
  erradas: Questao[];
  /** A nota de cada seção que a prova tem. */
  secoes: Partial<Record<Secao, NotaDaSecao>>;
  /** Por que não passou, em frases para a tela (vazio se passou). */
  motivos: string[];
  /** A nota mínima no total (80%, ou 90% na prova direta). */
  corte: number;
}

/** O nome curto da seção, para as frases do resultado. */
export const NOME_CURTO: Readonly<Record<Secao, string>> = {
  vocabulario: 'o vocabulário',
  gramatica: 'a gramática',
  leitura: 'a leitura',
  escuta: 'a escuta',
  producao: 'a produção',
  acumulado: 'a revisão do nível',
};

/** Quantos acertos a seção pede: 2/3 da gramática, da leitura, da escuta e da produção; 60% de cada parte do simulado. */
export function minimoDaSecao(u: Unidade, secao: Secao, total: number): number {
  if (total === 0) return 0;
  if (u.revisao) return Math.ceil(total * MINIMO_DA_PARTE - 1e-9);
  if (secao === 'gramatica' || secao === 'leitura' || secao === 'escuta' || secao === 'producao') return Math.ceil(total * MINIMO_DA_SECAO - 1e-9);
  return 0;
}

/** O motivo de quando a produção não teve nenhuma frase certa. */
export const FRASE_DA_PRODUCAO = 'Na produção, as frases montadas ficaram erradas: para passar, pelo menos uma frase precisa estar certa.';

const pctTexto = (n: number) => `${Math.round(n * 100)}%`;

/**
 * `respostas[i]` é a resposta da questão i (ou `undefined`, em branco). Passa com o total
 * (`NOTA_MINIMA`, ou `NOTA_MINIMA_DIRETA` com `direta`) e o mínimo de cada seção; o simulado também
 * precisa ficar acima dos mínimos do JLPT. Antes só o total contava.
 */
export function corrigir(p: Prova, respostas: readonly (string | undefined)[], opts: { direta?: boolean } = {}): Resultado {
  const erradas = p.questoes.filter((q, i) => !acertou(q, respostas[i]));
  const total = p.questoes.length;
  const acertos = total - erradas.length;
  const nota = total === 0 ? 0 : acertos / total;
  const corte = opts.direta && !p.unidade.revisao ? NOTA_MINIMA_DIRETA : NOTA_MINIMA;
  const secoes: Partial<Record<Secao, NotaDaSecao>> = {};
  p.questoes.forEach((q, i) => {
    const s = (secoes[q.secao] ??= { acertos: 0, total: 0, minimo: 0 });
    s.total++;
    if (acertou(q, respostas[i])) s.acertos++;
  });
  const motivos: string[] = [];
  if (nota < corte - 1e-9) motivos.push(`No total foram ${acertos} de ${total} (${pctTexto(nota)}); para passar, ${pctTexto(corte)}.`);
  for (const secao of SECOES) {
    const s = secoes[secao];
    if (!s) continue;
    s.minimo = minimoDaSecao(p.unidade, secao, s.total);
    const nome = NOME_CURTO[secao];
    if (s.acertos < s.minimo) motivos.push(`${nome[0]!.toUpperCase()}${nome.slice(1)} ficou em ${s.acertos} de ${s.total}; precisa de ${s.minimo}.`);
  }
  // A produção precisa de pelo menos uma frase: o mínimo da seção (2 de 3) fechava só com as
  // palavras, e quem deixava o montar em branco passava em 96% das provas (auditoria dos 5 pilares,
  // segunda rodada, 03/12/2026).
  const frases = p.questoes.flatMap((q, i) => (q.secao === 'producao' && q.tipo === 'montar' ? [i] : []));
  if (frases.length > 0 && !frases.some((i) => acertou(p.questoes[i]!, respostas[i]))) motivos.push(FRASE_DA_PRODUCAO);
  if (p.unidade.revisao) {
    const jlpt = jlptDo(p.unidade.nivel);
    if (!passariaNoJlpt(notaJlpt(p, respostas), jlpt)) motivos.push(`Na escala do JLPT, ficou abaixo do mínimo do ${jlpt}.`);
  }
  return { acertos, total, nota, aprovada: motivos.length === 0, erradas, secoes, motivos, corte };
}

/** Nas questões de leitura de kanji da própria unidade, quantas a pessoa acertou. */
export function leiturasCertas(p: Prova, respostas: readonly (string | undefined)[]): { certas: number; total: number } {
  const antes = new Set(itensAte(p.unidade.ordem - 1).map((x) => x.id));
  let certas = 0;
  let total = 0;
  p.questoes.forEach((q, i) => {
    if (!deItem(q) || q.tipo !== 'leitura' || antes.has(q.item.id)) return;
    total++;
    if (acertou(q, respostas[i])) certas++;
  });
  return { certas, total };
}

/**
 * Na unidade pulada (prova direta ou nivelamento), os kanji entram como vistos? Só com pelo menos 2
 * leituras (1 se a unidade só tem um kanji) e 75% delas certas. Antes uma leitura certa bastava, e a
 * prova sem leitura nenhuma deixava a unidade sem os kanji mesmo para quem sabia.
 */
export const LEITURAS_MINIMAS = 2;
export function kanjiContam(u: Unidade, l: { certas: number; total: number }): boolean {
  if (u.kanji.length === 0) return true;
  return l.total >= Math.min(LEITURAS_MINIMAS, u.kanji.length) && l.certas / l.total >= LEITURAS_PARA_KANJI - 1e-9;
}

/** O que a alternativa marcada é, para o resultado: "você marcou X, que é Y". */
export function explicarErro(q: Questao, marcada: string | undefined): string | null {
  if (marcada === undefined) return 'Ficou em branco.';
  if (deItem(q)) {
    if (!q.origem?.[marcada]) return null;
    return explicacaoDoErro({ item: q.item, opcoes: q.opcoes, certa: q.certa, origem: q.origem, ...(q.tipo === 'palavra' ? { inversa: true as const } : {}) }, marcada);
  }
  if (deFrase(q) && q.tipo === 'escuta') {
    const f = q.origemFrase?.[marcada];
    return f ? `Você marcou “${marcada}”, que seria ${f.kana}` : null;
  }
  if (deProducao(q)) return digitada(q) ? `Você escreveu ${marcada}.` : `Você montou ${marcada.replace(/ /g, '')}.`;
  if (deForma(q) || (deFrase(q) && q.tipo === 'completar')) return `Você marcou ${marcada}.`;
  return null;
}

/* ───────── Prática depois de reprovar ───────── */

/**
 * As perguntas da prática do que errou, antes da segunda tentativa: uma por coisa errada, em outro
 * formato, com três alternativas e a resposta na tela logo depois (é prática, não prova). O erro de
 * produção (ditado, escrever, montar) volta como produção. Cada uma precisa ser acertada uma vez.
 */
export function praticaDosErros(u: Unidade, chaves: readonly string[], rng: Rng): Questao[] {
  const ate = itensAte(u.ordem);
  const porId = new Map(ate.map((i) => [i.id, i]));
  const conhecidas = gramaticaAte(u.ordem);
  const out: Questao[] = [];
  const vistos = new Set<string>();
  for (const c of chaves) {
    const id = semFormato(c);
    if (vistos.has(id)) continue;
    vistos.add(id);
    const item = porId.get(id);
    const formato = formatoDe(c);
    // Erro de produção volta como produção: escrever de novo (ou ouvir e escrever), não escolher.
    if (item && (formato === 'ditado' || formato === 'escrever')) {
      out.push(questaoDeDigitar(formato, item));
      continue;
    }
    if (id.startsWith('g:') && formato === 'montar') {
      const q = shuffle(rng, exemplosDoPonto(id.slice(2)).filter((e) => e.unidade.ordem <= u.ordem))
        .map((e) => questaoDeMontar(e, conhecidas, rng))
        .find((x) => x !== null);
      if (q) {
        out.push(q);
        continue;
      }
    }
    if (item) {
      const q = questaoDeItem(item, outroFormato(item, formato, rng), ate, rng, 'vocabulario');
      if (q) out.push(cortar(q, rng));
      continue;
    }
    if (id.startsWith('g:')) {
      const ponto = id.slice(2);
      for (const e of shuffle(rng, exemplosDoPonto(ponto))) {
        if (e.unidade.ordem > u.ordem) continue;
        const q = questaoDeCompletar(e, rng, conhecidas, new Set(pecasDoPonto(ponto)), false);
        if (q) {
          out.push(cortar(q, rng));
          break;
        }
      }
      continue;
    }
    if (id.startsWith('f:') && (formato === 'iikae' || formato === 'youhou' || formato === 'hatsuwa')) {
      const q = praticaDoFormato(u, id.slice(2), formato, rng);
      if (q) out.push(q);
      continue;
    }
    if (id.startsWith('f:')) {
      const jp = id.slice(2);
      const frases = UNIDADES.filter((x) => x.ordem <= u.ordem).flatMap(exemplosDaUnidade);
      const e = frases.find((x) => x.jp === jp);
      if (e) {
        const q = questoesDeEscuta([e], exemplosDaUnidade(e.unidade), frases, new Set(), 1, rng)[0];
        if (q) out.push(cortar(q, rng));
        continue;
      }
      // Frase de um texto da leitura (a pergunta de compreensão ou o "qual destas o texto diz").
      const q = praticaDaLeitura(u, jp, rng) ?? praticaDaEscuta(u, jp, rng);
      if (q) out.push(cortar(q, rng));
    }
  }
  // Nunca vazia: sem pergunta para o que errou, pratica palavras da unidade (a prática vazia contava como feita).
  if (out.length === 0) {
    const anteriores = new Set(itensAte(u.ordem - 1).map((i) => i.id));
    for (const item of shuffle(rng, ate.filter((i) => !anteriores.has(i.id)))) {
      if (out.length >= 5) break;
      const q = questaoDeItem(item, tipoSorteado(item, rng), ate, rng, 'vocabulario');
      if (q) out.push(cortar(q, rng));
    }
  }
  return numerar(out);
}

/** A pergunta de prática de uma frase de texto da leitura: a de compreensão dela, ou o sentido dela. */
function praticaDaLeitura(u: Unidade, jp: string, rng: Rng): QuestaoDeFrase | null {
  const sem = kanjiAte(u.ordem - 1);
  for (const dono of UNIDADES.filter((x) => x.ordem <= u.ordem)) {
    const t = leituraDa(dono);
    const n = t?.frases.findIndex((f) => f.jp === jp) ?? -1;
    if (!t || n < 0) continue;
    const p = compreensaoDo(dono.id).find((x) => x.apoio === n);
    if (p) return questaoDeCompreensao(t, p, rng, sem);
    return questaoDoTextoDiz(dono, t, t.frases[n]!, rng, sem);
  }
  // Os textos novos das provas das unidades: a pergunta da frase, ou o que o texto diz.
  for (const dono of UNIDADES.filter((x) => x.ordem <= u.ordem)) {
    const x = leituraDaProva(dono);
    const n = x?.t.frases.findIndex((f) => f.jp === jp) ?? -1;
    if (!x || n < 0) continue;
    const p = x.perguntas.find((y) => y.apoio === n);
    if (p) return questaoDeCompreensao(x.t, p, rng, sem);
    return questaoDoTextoDiz(dono, x.t, x.t.frases[n]!, rng, sem);
  }
  // Os textos novos do simulado: a pergunta da frase, ou outra do mesmo texto.
  for (const { t, perguntas } of textosDoSimuladoAte(u)) {
    const n = t.frases.findIndex((f) => f.jp === jp);
    const p = perguntas.find((x) => x.apoio === n) ?? perguntas[0];
    if (n >= 0 && p) return questaoDeCompreensao(t, p, rng, sem);
  }
  return null;
}

/**
 * O que errou, na ordem em que volta na prova seguinte (o código carrega `VOLTAR_NO_MAXIMO`):
 * primeiro metade de cada seção que ficou abaixo do mínimo, depois metade de cada outra seção
 * errada e, por fim, o resto, uma de cada seção por vez. Antes ia na ordem da prova, e o teto
 * pegava só o vocabulário: a gramática que reprovou não voltava.
 */
export function errosParaVoltar(r: Resultado): string[] {
  const porSecao = new Map<Secao, string[]>();
  const vistos = new Set<string>();
  for (const q of r.erradas) {
    const c = chaveDoErro(q);
    if (vistos.has(semFormato(c))) continue;
    vistos.add(semFormato(c));
    const xs = porSecao.get(q.secao) ?? [];
    xs.push(c);
    porSecao.set(q.secao, xs);
  }
  const abaixo = (s: Secao) => !!r.secoes[s] && r.secoes[s]!.acertos < r.secoes[s]!.minimo;
  const ordem = [...SECOES.filter(abaixo), ...SECOES.filter((s) => !abaixo(s))].filter((s) => porSecao.has(s));
  const tirados = new Map(ordem.map((s) => [s, 0]));
  const out: string[] = [];
  const rodada = (secoes: readonly Secao[], ate: (s: Secao) => number) => {
    for (let mexeu = true; mexeu; ) {
      mexeu = false;
      for (const s of secoes) {
        const k = tirados.get(s)!;
        if (k >= ate(s)) continue;
        out.push(porSecao.get(s)![k]!);
        tirados.set(s, k + 1);
        mexeu = true;
      }
    }
  };
  const metade = (s: Secao) => Math.ceil(porSecao.get(s)!.length / 2);
  rodada(ordem.filter(abaixo), metade);
  rodada(ordem, metade);
  rodada(ordem, (s) => porSecao.get(s)!.length);
  return out;
}

/** Três alternativas na prática (a certa e as duas primeiras erradas). */
function cortar<T extends Questao>(q: T, rng: Rng): T {
  const erradas = q.opcoes.filter((o) => o !== q.certa).slice(0, 2);
  return { ...q, opcoes: shuffle(rng, [q.certa, ...erradas]) };
}

/* ───────── Nivelamento ───────── */

/** Questões por unidade no nivelamento, e quantas precisa acertar para pular a unidade. */
export const NIVEL_POR_UNIDADE = 6;
export const NIVEL_PARA_PASSAR = 5;
/** A cada tantas unidades puladas, uma checagem com questões delas todas. */
export const CHECAGEM_A_CADA = 4;
export const QUESTOES_DA_CHECAGEM = 12;
export const NOTA_DA_CHECAGEM = 0.8;

function primeirasDe(xs: readonly ItemPratica[], n: number, tipo: (i: ItemPratica) => TipoQuestao, pool: readonly ItemPratica[], rng: Rng, longe: ReadonlySet<string> = new Set(), daUnidade?: ReadonlySet<string>): QuestaoDeItem[] {
  const out: QuestaoDeItem[] = [];
  for (const x of shuffle(rng, xs)) {
    if (out.length >= n) break;
    if (longe.has(x.id)) continue;
    const q = questaoDeItem(x, tipo(x), pool, rng, 'vocabulario', daUnidade);
    if (q) out.push(q);
  }
  return out;
}

/** Lacunas de pontos diferentes da unidade, até `n`. */
function lacunasDePontos(u: Unidade, n: number, rng: Rng): QuestaoDeFrase[] {
  const conhecidas = gramaticaAte(u.ordem);
  const out: QuestaoDeFrase[] = [];
  for (const g of shuffle(rng, u.gramatica)) {
    if (out.length >= n) break;
    for (const e of shuffle(rng, exemplosDoPonto(g))) {
      const q = questaoDeCompletar(e, rng, conhecidas, new Set(pecasDoPonto(g)), false);
      if (q && !out.some((x) => x.certa === q.certa)) {
        out.push(q);
        break;
      }
    }
  }
  completarAte(out, n, exemplosDaUnidade(u), u, conhecidas, rng);
  return out;
}

/**
 * As questões de nivelamento de uma unidade, sempre na mesma mistura: palavras (do japonês para o
 * português e do português para o japonês), 2 frases para completar (de pontos diferentes) e 2
 * leituras de kanji (1 se a unidade só tem um). Passa com 5 de 6, e as de gramática são
 * obrigatórias. As erradas saem da própria unidade, como na prova: antes, em 59% das questões, só
 * a certa era da unidade, e dava para pular sem saber. Sem kanji ou sem frase, entra mais palavra.
 */
export function questoesDeNivelamento(u: Unidade, rng: Rng): Questao[] {
  const ate = itensAte(u.ordem);
  const anteriores = new Set(itensAte(u.ordem - 1).map((x) => x.id));
  const daUnidade = ate.filter((i) => !anteriores.has(i.id));
  const ids = new Set(daUnidade.map((i) => i.id));
  const palavras = daUnidade.filter((i) => i.tipo !== 'kanji');
  const kanji = primeirasDe(daUnidade.filter((i) => i.tipo === 'kanji'), 2, () => 'leitura', ate, rng, new Set(), ids);
  const frases = lacunasDePontos(u, 2, rng);
  const jpPt = primeirasDe(palavras, kanji.length >= 2 ? 1 : 2, () => 'significado', ate, rng, new Set(), ids);
  const ptJp = primeirasDe(palavras, NIVEL_POR_UNIDADE - kanji.length - frases.length - jpPt.length, () => 'palavra', ate, rng, new Set(jpPt.map((q) => q.item.id)), ids);
  return numerar([...jpPt, ...ptJp, ...frases, ...kanji]);
}

/** As leituras de kanji certas entre as questões (do nivelamento ou da checagem). */
export function leiturasDasQuestoes(questoes: readonly Questao[], respostas: readonly (string | undefined)[]): { certas: number; total: number } {
  let certas = 0;
  let total = 0;
  questoes.forEach((q, i) => {
    if (!deItem(q) || q.tipo !== 'leitura') return;
    total++;
    if (acertou(q, respostas[i])) certas++;
  });
  return { certas, total };
}

/** Pode fazer o nivelamento hoje: um por dia (antes dava para refazer até a sorte ajudar). */
export const podeNivelarHoje = (nivelouEm: string | undefined, hoje: string): boolean => nivelouEm !== hoje;

/** Passou na unidade do nivelamento: 5 de 6 (ou todas menos uma) e todas as de gramática. */
export function passouNoNivelamento(questoes: readonly Questao[], respostas: readonly (string | undefined)[]): boolean {
  const certas = questoes.filter((q, i) => acertou(q, respostas[i])).length;
  const precisa = Math.min(NIVEL_PARA_PASSAR, Math.max(1, questoes.length - 1));
  const gramatica = questoes.every((q, i) => q.secao !== 'gramatica' || acertou(q, respostas[i]));
  return certas >= precisa && gramatica;
}

/**
 * A checagem depois de 4 unidades puladas: 12 questões delas todas (3 de cada: uma palavra, uma
 * palavra ou leitura de kanji e uma frase para completar). Passa com 80%. Quem acerta cada unidade
 * por pouco, quatro vezes seguidas, pode estar acertando por sorte.
 */
export function questoesDaChecagem(unidades: readonly Unidade[], rng: Rng): Questao[] {
  const out: Questao[] = [];
  const porUnidade = Math.ceil(QUESTOES_DA_CHECAGEM / Math.max(1, unidades.length));
  for (const u of unidades) {
    const ate = itensAte(u.ordem);
    const anteriores = new Set(itensAte(u.ordem - 1).map((x) => x.id));
    const daUnidade = ate.filter((i) => !anteriores.has(i.id));
    const palavras = daUnidade.filter((i) => i.tipo !== 'kanji');
    const qs: Questao[] = [...primeirasDe(palavras, 1, () => (rng() < 0.5 ? 'significado' : 'palavra'), ate, rng)];
    const ja = () => new Set(qs.filter(deItem).map((q) => q.item.id));
    qs.push(...primeirasDe(daUnidade, 1, (i) => (i.tipo === 'kanji' ? 'leitura' : 'significado'), ate, rng, ja()));
    qs.push(...lacunasDePontos(u, 1, rng));
    qs.push(...primeirasDe(palavras, porUnidade - qs.length, () => 'palavra', ate, rng, ja()));
    out.push(...qs.slice(0, porUnidade));
  }
  return numerar(out.slice(0, QUESTOES_DA_CHECAGEM));
}

export function passouNaChecagem(questoes: readonly Questao[], respostas: readonly (string | undefined)[]): boolean {
  const certas = questoes.filter((q, i) => acertou(q, respostas[i])).length;
  return questoes.length > 0 && certas / questoes.length >= NOTA_DA_CHECAGEM - 1e-9;
}

/** As unidades que entram no nivelamento: as de conteúdo, em ordem. */
export const UNIDADES_DO_NIVELAMENTO: readonly Unidade[] = UNIDADES.filter((u) => !u.revisao);

/** A gramática que a pessoa já viu quando chega ao montar do ponto: a de antes da unidade e a dos pontos dela até ele. */
function vistasAteOPonto(ponto: string): ReadonlySet<string> {
  const u = unidadeDoPonto(ponto);
  if (!u) return new Set();
  const ate = u.gramatica.slice(0, u.gramatica.indexOf(ponto) + 1);
  const s = new Set(gramaticaAte(u.ordem - 1));
  for (const e of exemplosDaUnidade(u)) if (ate.includes(e.ponto)) for (const p of e.pecas) if (GRAMATICA_EM_KANA.has(p.t) && p.t !== '、') s.add(p.t);
  return s;
}

/**
 * As peças que sobram no montar: gramática já vista que não está na frase e não troca com nenhuma
 * peça dela (`grupoDe`, `tambem`). Sem sobra, a última peça ia sozinha para o último lugar.
 */
function sobrasDoMontar(e: Exemplo, conhecidas: ReadonlySet<string>, rng: Rng, n: number): string[] {
  const pecas = e.pecas.filter((p) => p.t !== '、');
  const trocam = new Set(pecas.flatMap((p) => grupoDe(p.t)));
  return shuffle(rng, [...conhecidas].filter((x) => !trocam.has(x) && !e.tambem?.includes(x) && !pecas.some((p) => p.t === x))).slice(0, n);
}

/** As palavras (não gramática) dos cartões dos pontos da unidade até o da frase que não estão nela nem soam como uma dela. */
export function palavrasDosCartoes(e: Exemplo): string[] {
  const u = unidadeDoPonto(e.ponto);
  if (!u) return [];
  const ate = u.gramatica.slice(0, u.gramatica.indexOf(e.ponto) + 1);
  const kanas = new Set(e.pecas.map((p) => p.kana));
  const out = new Set<string>();
  for (const g of ate)
    for (const p of exemplosDoPonto(g)[0]?.pecas ?? [])
      if (!GRAMATICA_EM_KANA.has(p.t) && p.t !== '、' && !kanas.has(p.kana) && !e.pecas.some((q) => q.t === p.t)) out.add(p.t);
  return [...out];
}

/** Quantas peças sobram no montar da prática. */
export const SOBRAS_NA_PRATICA = 2;

/**
 * As peças do montar da prática: as da frase (com o número delas, `n`) e as que sobram (`n` = -1),
 * embaralhadas, nunca com as da frase já na ordem certa. Auditoria de 05/12/2026 (pilar 4, B2).
 */
export function pecasDoMontar(e: Exemplo, rng: Rng): { t: string; kana: string; n: number }[] {
  const daFrase = e.pecas.filter((p) => p.t !== '、').map((p, n) => ({ t: p.t, kana: p.kana, n }));
  const sobra = sobrasDoMontar(e, vistasAteOPonto(e.ponto), rng, SOBRAS_NA_PRATICA);
  // Na primeira unidade quase toda gramática troca com a da frase: completa com palavra dos cartões
  // já vistos (o português diz qual entra).
  if (sobra.length < SOBRAS_NA_PRATICA) sobra.push(...shuffle(rng, palavrasDosCartoes(e)).slice(0, SOBRAS_NA_PRATICA - sobra.length));
  const leituras = leiturasDasOpcoes(sobra, frasesDoCurso());
  const todas = [...daFrase, ...sobra.map((t) => ({ t, kana: leituras[t] ?? t, n: -1 }))];
  for (let tent = 0; tent < 20; tent++) {
    const s = shuffle(rng, todas);
    if (daFrase.length < 2 || s.filter((p) => p.n >= 0).some((p, i) => p.n !== i)) return s;
  }
  return [...todas].reverse();
}
