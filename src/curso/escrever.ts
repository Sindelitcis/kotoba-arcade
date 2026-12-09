/**
 * A parte "Escrever", no fim da unidade (antes do mini-teste), a única do caminho em que a pessoa
 * vai do português para o japonês digitando:
 *
 * - traduzir: 4 palavras e 8 frases curtas da unidade (as de antes completam), digitadas em romaji (vira kana) ou com o
 *   teclado japonês. A correção aceita as variações certas (ordem livre dos pedaços, は no lugar de
 *   が ou を onde cabe, sem わたしは, sem o は depois de きょう) e recusa as erradas;
 * - sua vez: uma tarefa de uso da unidade em escrita livre, curta e sem pular (2 frases pelo menos).
 *   A Fuku corrige; sem rede, a pessoa compara com um jeito de responder depois de escrever.
 *
 * Auditoria de 03/12/2026 (pilar 4): até aqui, o único português → japonês digitado era 1 palavra
 * na prova, e a escrita livre ficava fora do caminho.
 */
import { GRAMATICA_EM_KANA, NOMES } from '../content/curso/exemplos';
import { MODELOS, TAREFAS } from '../content/curso/tarefas';
import { palavrasDa, UNIDADES, type Unidade } from '../content/curso';
import { lerRomaji } from '../core/kana';
import { shuffle, type Rng } from '../core/rng';
import { casar, ditadoDa, escritasDa, katakanaEmHiragana, normalizar, outrasDoCartao, type Conferencia, type Escrita, type Molde } from './exercicios';
import { outrasFormas, semGrafiaDeOutroSentido } from './grafias';
import { exemplosDaUnidade, lerPeca, montarLinha, type Exemplo, type Peca } from './exemplos';
import { itemDaPalavra, itemDoKanji, itensAte, PERGUNTAS_DO_MINITESTE, type ItemPratica } from './motor';
import { boaParaProduzir, FRASES_FEITAS, ordensAceitas, TEMPO_SEM_PARTICULA } from './prova';

export const PALAVRAS_PARA_ESCREVER = 4;
export const FRASES_PARA_ESCREVER = 8;

export type ItemDeEscrever = { tipo: 'palavra'; item: ItemPratica } | { tipo: 'frase'; exemplo: Exemplo };

/** Predicados com que は no lugar de が também é natural (ねこはすきです, 日本語はわかります). */
const GOSTO_E_SABER = new Set(['すき', '好き', 'きらい', 'じょうず', '上手', 'へた', 'ほしい', 'わかる', '分かる', 'できる']);
const PERGUNTA = new Set(['だれ', 'どなた', 'なに', 'なん', '何', 'どれ', 'どこ', 'いつ', 'どちら']);
const negativa = (p: Peca) => /(ません|ない)(でした)?$/u.test(p.t) || /(ません|ない)$/u.test(p.kana);

/**
 * As frases da parte: as mais curtas da unidade depois das do ditado (essas a pessoa acabou de
 * ouvir e escrever), de 3 a 6 peças (8 se faltar), primeiro uma de cada ponto. A unidade com poucos
 * exemplos completa com as das unidades de antes, da mais recente para trás (já ensinadas).
 */
export function frasesParaEscrever(u: Unidade, max = FRASES_PARA_ESCREVER): Exemplo[] {
  const ditado = new Set(ditadoDa(u).map((e) => e.jp));
  const pecas = (e: Exemplo) => e.pecas.filter((p) => p.t !== '、').length;
  const candidatas = (x: Unidade) =>
    exemplosDaUnidade(x)
      .filter((e) => !ditado.has(e.jp) && pecas(e) >= 3)
      .sort((a, b) => a.kana.length - b.kana.length || a.jp.localeCompare(b.jp));
  const fora = candidatas(u);
  const out: Exemplo[] = [];
  const cabe = (e: Exemplo) => out.length < max && !out.some((x) => x.jp === e.jp);
  // Até 6 peças, uma de cada ponto; faltando, até 8 (a unidade com frases longas).
  for (const teto of [6, 8]) for (const e of fora) if (cabe(e) && pecas(e) <= teto && !out.some((x) => x.ponto === e.ponto)) out.push(e);
  for (const e of fora) if (cabe(e) && pecas(e) <= 8) out.push(e);
  const antes = UNIDADES.filter((x) => !x.revisao && x.ordem < u.ordem).sort((a, b) => b.ordem - a.ordem);
  for (const x of antes) {
    if (out.length >= max) break;
    for (const e of candidatas(x)) if (cabe(e) && pecas(e) <= 6) out.push(e);
  }
  return out;
}

/** As palavras: da unidade, de 2 a 6 kana, sem outra com o mesmo som ou o mesmo sentido (como na prova). */
export function palavrasParaEscrever(u: Unidade, rng: Rng, max = PALAVRAS_PARA_ESCREVER): ItemPratica[] {
  const ate = itensAte(u.ordem);
  const antes = new Set(itensAte(u.ordem - 1).map((i) => i.id));
  return shuffle(
    rng,
    ate.filter((i) => !antes.has(i.id) && boaParaProduzir(i, ate)),
  ).slice(0, max);
}

/** No mini-teste, quantas palavras voltam digitadas (as outras são de escolher). */
export const DIGITADAS_DO_MINITESTE = 4;

/**
 * O mini-teste: 8 itens da unidade, dos quais até 4 palavras boas de produzir voltam digitadas
 * (metade ouvindo, metade vendo o sentido), como na revisão das maduras. Auditoria de 05/12/2026
 * (pilar 4, B2): o mini-teste era todo de escolher.
 */
export function minitesteDa(u: Unidade, rng: Rng): { escolher: ItemPratica[]; digitar: { item: ItemPratica; modo: 'ditado' | 'escrever' }[] } {
  const ate = itensAte(u.ordem);
  const todas = shuffle(rng, [...palavrasDa(u).map(itemDaPalavra), ...u.kanji.map(itemDoKanji)]);
  const digitar = todas.filter((i) => boaParaProduzir(i, ate)).slice(0, DIGITADAS_DO_MINITESTE);
  const escolher = todas.filter((i) => !digitar.includes(i)).slice(0, PERGUNTAS_DO_MINITESTE - digitar.length);
  return { escolher, digitar: digitar.map((item, n) => ({ item, modo: n % 2 === 0 ? 'escrever' : 'ditado' })) };
}

/** Os itens da parte, palavras primeiro (mais fáceis), depois as frases. */
export function escreverDa(u: Unidade, rng: Rng): ItemDeEscrever[] {
  return [...palavrasParaEscrever(u, rng).map((item) => ({ tipo: 'palavra' as const, item })), ...frasesParaEscrever(u).map((exemplo) => ({ tipo: 'frase' as const, exemplo }))];
}

/** As peças da frase numa das ordens aceitas (`ordensAceitas` dá o texto delas separado por espaço). */
function pecasNaOrdem(e: Exemplo, ordem: string): Peca[] {
  const sobra = e.pecas.filter((p) => p.t !== '、');
  return ordem.split(' ').map((t) => {
    const i = sobra.findIndex((p) => p.t === t);
    return sobra.splice(i, 1)[0]!;
  });
}

const PARTICULA_WA: Escrita[] = escritasDa({ t: 'は', kana: 'は' });
const PARTICULA_NI: Escrita[] = escritasDa({ t: 'に', kana: 'に' });
const PARTICULA_E: Escrita[] = escritasDa({ t: 'へ', kana: 'へ' });
const PARTICULA_WO: Escrita[] = escritasDa({ t: 'を', kana: 'を' });

/** Verbos de ir e vir: o destino deles leva へ ou に, as duas servem (o Contraste da a1-08 ensina isso). */
const IR_E_VIR = new Set(['行く', 'いく', '来る', 'くる', '帰る', 'かえる', '戻る', 'もどる', '出かける', 'でかける', '着く', 'つく', '引っ越す', 'ひっこす', '入る', 'はいる']);
const deIrEVir = (q: Peca | undefined) => !!q && (IR_E_VIR.has(q.base ?? '') || IR_E_VIR.has(q.t));
/** Hora, dia, mês: o に dele é de tempo e não vira へ (九時に行きます). */
// Pelo fim da peça: 日本 tem 日 e não é tempo (日本へ来た valia só com に).
const deTempo = (q: Peca) => /(時|分|日|曜日?|月|年|週|ごろ)$/u.test(q.t) || /(じ|ふん|ぷん|び|ようび|がつ|ねん|ごろ)$/u.test(q.kana) || TEMPO_SEM_PARTICULA.has(q.t);
/** 〜たい (食べたい, 行きたかった): o objeto leva が ou を. */
const deTai = (q: Peca) => /たい(です|でした|かった|かったです|ですか)?$/u.test(q.kana);

/** Quem fala ou com quem se fala, que o japonês deixa de fora quando está claro. */
const QUEM = new Set(['わたし', '私', 'あなた']);

const PARTICULA_KARA: Escrita[] = escritasDa({ t: 'から', kana: 'から' });

/** Verbos de que se recebe de alguém: だれにもらった e だれからもらった valem os dois. */
const RECEBER = new Set(['もらう', '借りる', 'かりる', '習う', 'ならう', '教わる', 'おそわる']);
/** Sair de um lugar: 駅を出る e 駅から出る valem os dois. */
const SAIR = new Set(['出る', 'でる']);
/** Verbos com objeto: com eles negativos, o は do objeto (肉は食べません) também pode ser を. */
const COM_OBJETO = new Set(['しりません', '知りません', '見る', 'みる', '食べる', 'たべる', '飲む', 'のむ', '知る', 'しる', '読む', 'よむ', '書く', 'かく', '聞く', 'きく', '買う', 'かう', '使う', 'つかう', '吸う', 'すう', 'する', '作る', 'つくる']);
const baseDe = (q: Peca | undefined) => q?.base ?? q?.t ?? '';

/**
 * Sobrenomes que o curso escreve em kana e o teclado japonês põe em kanji (たなか → 田中). さとう fica
 * de fora: sozinho é açúcar, e o kanji dele não está na fonte do site.
 */
const SOBRENOMES: Readonly<Record<string, string>> = { たなか: '田中', やまだ: '山田', すずき: '鈴木', きむら: '木村' };

/** Contador de coisas: 一こ (一個) e ひとつ (一つ) servem os dois para "um pão", de 1 a 9. */
const UM_A_NOVE = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
const COM_TSU = ['ひとつ', 'ふたつ', 'みっつ', 'よっつ', 'いつつ', 'むっつ', 'ななつ', 'やっつ', 'ここのつ'];
function outroContador(t: string): string[] {
  const k = UM_A_NOVE.findIndex((d) => t === `${d}こ` || t === `${d}個`);
  if (k >= 0) return [COM_TSU[k]!, `${UM_A_NOVE[k]}つ`, `${k + 1}つ`];
  const j = COM_TSU.indexOf(t) >= 0 ? COM_TSU.indexOf(t) : UM_A_NOVE.findIndex((d) => t === `${d}つ`);
  if (j >= 0) return [`${UM_A_NOVE[j]}こ`, `${UM_A_NOVE[j]}個`, `${j + 1}こ`, `${j + 1}個`];
  return [];
}

/**
 * O お de cortesia que pode sair sem mudar a palavra: お水 e 水, おさけ e さけ. Só destas: おにぎり,
 * おかし, おみやげ sem o お são outra coisa ou não existem.
 */
const SEM_O = new Set(['水', 'みず', '金', 'かね', 'さけ', '酒', 'さら', '皿', 'はし', '箸', 'ふろ', '風呂', 'べんとう', '弁当']);

/** A peça é o する (します, しています, した...). */
const deSuru = (q: Peca | undefined) => !!q && (baseDe(q) === 'する' || /^(します|しまし|しません|して|した|しない|する|しよう|しなが)/u.test(q.t));

/** A frase é do potencial (話せます, とれません): o objeto vai com が, は ou を. */
const POTENCIAL = new Set(['kanoukei']);

/**
 * As vagas de uma ordem, com as variações que continuam certas: は no lugar de が antes de すき,
 * わかる, できる...; は no lugar de を com o verbo negativo (肉は食べません); o は depois de palavra
 * de tempo pode sair (きょう学校に行きます). Nada mais troca: に por で, outro verbo, outra forma
 * continuam errados.
 */
function vagasDe(ps: readonly Peca[], e: Exemplo): Escrita[][] {
  const casual = fraseCasual(e);
  return ps.map((p, i) => {
    const vaga = semGrafiaDeOutroSentido(escritasDa(p), p, e.pecas);
    const antes = ps[i - 1];
    const resto = ps.slice(i + 1);
    const nome = SOBRENOMES[p.t];
    if (nome) vaga.push({ t: nome });
    // Do português para o japonês, a outra forma certa vale (はたち ou にじゅっさい); no ditado, não.
    for (const t of outrasFormas(p.t)) vaga.push({ t: normalizar(t) });
    // O que o cartão da palavra diz que também vale (にっぽん para 日本, ええ no lugar de はい).
    for (const t of outrasDoCartao(p.t, p.kana, false)) vaga.push({ t: normalizar(t) });
    if (p.t === 'に' && antes && RECEBER.has(baseDe(resto[0]))) vaga.push(...PARTICULA_KARA);
    if (p.t === 'を' && SAIR.has(baseDe(resto[0]))) vaga.push(...PARTICULA_KARA);
    if (p.t === 'は' && antes && !QUEM.has(antes.t) && !PERGUNTA.has(antes.t) && !TEMPO_SEM_PARTICULA.has(antes.t) && resto.length >= 1 && negativa(resto[0]!) && COM_OBJETO.has(baseDe(resto[0]))) vaga.push(...PARTICULA_WO);
    if (p.t === 'が' && antes && !PERGUNTA.has(antes.t) && resto.some((q) => GOSTO_E_SABER.has(q.t) || GOSTO_E_SABER.has(q.base ?? ''))) vaga.push(...PARTICULA_WA);
    // O nome de qualidade feito com さ (広さ, さむさ) com um adjetivo no fim: 家の広さは大切です diz o mesmo.
    if (p.t === 'が' && antes && /さ$/u.test(antes.t) && /い$/u.test(antes.base ?? '') && resto.length <= 2 && (resto.length < 2 || resto[1]!.t === 'です')) vaga.push(...PARTICULA_WA);
    if (p.t === 'を' && resto.some(negativa)) vaga.push(...PARTICULA_WA);
    if (p.t === 'は' && antes && TEMPO_SEM_PARTICULA.has(antes.t)) vaga.push({ t: '' });
    // Destino de ir e vir: へ ou に (だいがくにいきます vale para だいがくへ行きます, e o contrário).
    if (p.t === 'へ' && deIrEVir(resto[0])) vaga.push(...PARTICULA_NI);
    if (p.t === 'に' && antes && !deTempo(antes) && deIrEVir(resto[0])) vaga.push(...PARTICULA_E);
    // Com 〜たい, o objeto pode levar を (おにぎりを食べたい é o mais comum hoje).
    if (p.t === 'が' && antes && resto.some(deTai)) vaga.push(...PARTICULA_WO);
    // ひとつ ou 一こ, um ou outro (パンをひとつください).
    for (const t of outroContador(p.t)) vaga.push({ t: normalizar(t) });
    // 水をください sem o お de cortesia (quarta rodada da auditoria).
    if (p.t.startsWith('お') && SEM_O.has(p.t.slice(1))) vaga.push(...escritasDa({ t: p.t.slice(1), kana: p.kana.slice(1) }));
    // へやにだれもいません: o は depois de に e で é de contraste e pode sair.
    if (p.t === 'は' && antes && (antes.t === 'に' || antes.t === 'で')) vaga.push({ t: '' });
    // No potencial, o objeto com は também vai com が ou を (しゃしんがとれません).
    if (p.t === 'は' && antes && POTENCIAL.has(e.ponto) && !QUEM.has(antes.t) && !PERGUNTA.has(antes.t) && !TEMPO_SEM_PARTICULA.has(antes.t) && !deTempo(antes)) vaga.push(...escritasDa({ t: 'が', kana: 'が' }), ...PARTICULA_WO);
    // Nome de ação com する: o を pode sair (アルバイトをしています = アルバイトしています).
    if (p.t === 'を' && antes && antes.base === undefined && !PERGUNTA.has(antes.t) && !QUEM.has(antes.t) && deSuru(resto[0])) vaga.push({ t: '' });
    // Na conversa de amigo, は, を e が depois de nome caem (テレビ見ない？).
    if (casual && (p.t === 'は' || p.t === 'を' || p.t === 'が') && antes && antes.base === undefined && antes.t !== '、') vaga.push({ t: '' });
    return vaga;
  });
}


/**
 * Respostas certas que não saem do modelo por regra: a forma longa que o português pede ("Não, ainda
 * nunca fiz isso." aceita いいえ、まだしたことがありません além do curto いいえ、まだありません). Peças no
 * formato dos exemplos ('jp', 'jp=kana', 'jp<base').
 */
const OUTRAS_RESPOSTAS: Readonly<Record<string, readonly (readonly string[])[]>> = {
  'いいえ、まだありません。': [['いいえ', 'まだ', 'した<する', 'こと', 'が', 'ありません<あります']],
  // "Amanhã provavelmente vai chover": 雨がふるでしょう diz o mesmo que 雨でしょう.
  'あしたは雨でしょう。': [['あした', 'は', '雨', 'が', '降る=ふる', 'でしょう']],
  // Com o cliente, a pergunta dele leva o ご de respeito: ご質問はございますか.
  '質問はございますか。': [['ご質問=ごしつもん', 'は', 'ございます', 'か']],
};

/** Palavras do começo do português que não dizem quem faz (Hoje estou..., Não tenho..., E aí, não fui). */
const ABRE_PT = new Set(['não', 'sim', 'amanhã', 'hoje', 'ontem', 'já', 'agora', 'depois', 'antes', 'sempre', 'também', 'talvez', 'provavelmente', 'finalmente', 'só', 'jamais', 'nunca', 'aí', 'e', 'mas', 'então', 'ainda', 'logo', 'claro']);
/** Verbos na 1ª pessoa que o fim não entrega (sou, vou, fiz, vi). */
const EU_PT = new Set(['sou', 'estou', 'vou', 'tenho', 'sei', 'dou', 'posso', 'quero', 'faço', 'digo', 'ouço', 'peço', 'vejo', 'leio', 'durmo', 'consigo', 'venho', 'vim', 'fui', 'fiz', 'tive', 'estive', 'pude', 'quis', 'pus', 'vi', 'li', 'trago', 'perco', 'meço', 'sigo', 'sinto', 'subo', 'saio', 'caio', 'ando', 'mando', 'entendo', 'compreendo', 'pretendo', 'aprendo', 'respondo', 'recomendo', 'acendo', 'prendo', 'vendo', 'queria', 'gostaria']);
/** Palavras com o fim de verbo na 1ª pessoa (-o, -i, -ei) que não são verbo (ou não na 1ª pessoa). */
const NAO_VERBO_PT = /^(o|no|do|ao|meu|seu|teu|isso|isto|aquilo|disso|nisso|daquilo|tudo|muito|pouco|cada|este|esse|aquele|mesmo|outro|todo|ano|quando|quanto|como|sério|terno|lixo|dinheiro|mundo|quarto|carro|tempo|livro|dia|filho|amigo|caminho|vento|banho|correio|vizinho|preço|metrô|médico|avô|pássaro|obrigado|aqui|ali|daqui|senhor|hashi|tipo|cheiro|trabalho|bom|que|foi|primeiro)$/u;

/**
 * O português está na 1ª pessoa do singular ("Sou brasileiro.", "Hoje estou ocupado.", "Me mudo mês
 * que vem.", "Eu cozinho.")? Então o sujeito que o japonês deixou de fora é "eu", e わたしは na frente
 * continua certo. "Ele é...", "Você é...", "Vamos..." e o pedido ("Me empreste...") não são.
 */
export function primeiraPessoa(pt: string): boolean {
  // Cada trecho entre vírgulas: "Mesmo caro, eu compro." e "Outro dia, fui à embaixada." também são.
  const trechos = pt.split(/[,;]/u);
  return trechos.some((t) => trechoNaPrimeira(t, trechos.length === 1));
}

/** O miolo das palavras de tempo que abrem a frase (Semana passada vi..., No dia 2 estou..., De manhã tomo...). */
const TEMPO_PT = new Set(['semana', 'passada', 'passado', 'mês', 'ano', 'próximo', 'próxima', 'dia', 'manhã', 'tarde', 'noite', 'madrugada', 'fim', 'começo', 'vezes', 'domingo', 'sábado', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']);
/** Só pulam antes do miolo de tempo: "No dia 2", "De manhã", "Às vezes", "Toda manhã" (não "A konbini", "No outono"). */
const ANTES_DO_TEMPO = new Set(['no', 'na', 'de', 'à', 'às', 'em', 'todo', 'toda', 'todos', 'todas', 'este', 'esta', 'neste', 'nesta', 'nessa', 'nesse']);
/** Trabalho e como: verbo na 1ª pessoa, a não ser que abram a pergunta (Como vai?) ou sejam o sujeito (Trabalho é...). */
const VERBO_OU_NOME = new Set(['trabalho', 'como']);
const DEPOIS_DO_NOME = new Set(['é', 'está', 'foi', 'era', 'fica', 'ficou', 'vai', 'tem', 'de', 'do', 'da', 'dele', 'dela']);
/** Antes do eu, fazem dele o sujeito de outra oração ("diz para eu comer", "se eu fumar", "quanto eu pensava"). */
const EU_DE_OUTRA = new Set(['para', 'pra', 'se', 'que', 'como', 'quanto', 'quando', 'deixe', 'deixa', 'é', 'sou', 'era', 'foi', 'diz', 'disse', 'e', 'você', 'ele', 'ela']);

function trechoNaPrimeira(pt: string, sozinho: boolean): boolean {
  const ws = pt.toLowerCase().replace(/[.!?¿¡:"“”…]/gu, ' ').split(/\s+/u).filter(Boolean);
  // "Chapéu eu não quero." e "Ano passado eu fui...": o eu depois do assunto também diz, mas não "ele e
  // eu", "diz para eu comer" nem "se eu fumar".
  const k = ws.indexOf('eu');
  // "A que horas eu devo ir?": o que de "que horas" não muda o sujeito.
  const deOutra = (j: number) => EU_DE_OUTRA.has(ws[j]!) && !(ws[j] === 'que' && /^horas?$/u.test(ws[j + 1] ?? ''));
  if (k >= 0 && ws[k + 1] !== 'e' && !ws.slice(0, k).some((_, j) => deOutra(j))) return true;
  let i = 0;
  const tempo = (j: number) => TEMPO_PT.has(ws[j] ?? '') || /^\d+$/u.test(ws[j] ?? '') || /-feira$/u.test(ws[j] ?? '');
  const pula = (j: number) => {
    const w = ws[j]!;
    if (ABRE_PT.has(w) || tempo(j)) return true;
    if (ANTES_DO_TEMPO.has(w)) return tempo(j + 1);
    // "Semana que vem": o vem só é tempo depois de que (Vem comigo. não é 1ª pessoa).
    return (w === 'que' && ws[j + 1] === 'vem' && j > 0) || (w === 'vem' && ws[j - 1] === 'que' && j > 1);
  };
  while (i < ws.length - 1 && pula(i)) i++;
  if (ws[i] === 'me' || ws[i] === 'te') i++;
  const w = ws[i];
  if (!w || ABRE_PT.has(w) || tempo(i)) return false;
  if (EU_PT.has(w)) return true;
  // Sozinho ("trabalho") é a palavra; depois da vírgula ("Depois de tomar café, trabalho.") é o verbo.
  // Como no começo só é a pergunta com ? (Como vai?); "Como pão toda manhã." é o verbo.
  if (VERBO_OU_NOME.has(w)) return !(w === 'como' && i === 0 && (pt.includes('?') || ws[1] === 'eu')) && !(sozinho && ws.length === 1) && !DEPOIS_DO_NOME.has(ws[i + 1] ?? '');
  // -ndo é o gerúndio (seguindo, apertando); -ai, -ói e -ui são a 3ª pessoa (sai, dói, possui).
  if (NAO_VERBO_PT.test(w) || /(ão|ndo|ado|ido|ai|ói|ui)$/u.test(w)) return false;
  // Presente (moro, trabalho, gosto), passado (comprei, machuquei, comi, dormi), futuro (irei).
  return /[^e]ei$/u.test(w) || /^\p{L}{2,}[oi]$/u.test(w);
}

/** O português começa por meu/minha (Meu pai é..., Minha boca dói): わたしの na frente vale. */
const deMeu = (pt: string) => /^(meu|minha|meus|minhas)\s/iu.test(pt.trim());

/** Abertura antes de quem fala: はい、わたしは... e それで、わたしは... */
const ABRE_JP = new Set(['はい', 'いいえ', 'ええ', 'うん', 'ううん', 'それで', 'だから', 'ですから', 'でも', 'それから', 'そして', 'それに', 'じゃあ', 'じゃ', 'では', 'しかし', 'あのう', 'あの', 'すみません']);

const WATASHI: Peca = { t: 'わたし', kana: 'わたし' };
const PECA_WA: Peca = { t: 'は', kana: 'は' };
const PECA_NO: Peca = { t: 'の', kana: 'の' };

/**
 * Com o português na 1ª pessoa, a frase com わたしは que o modelo não tem: no começo, depois de はい、,
 * いいえ、 ou de uma conjunção, ou depois da palavra de tempo do começo (きのうわたしは...). Com meu/minha,
 * わたしの antes do primeiro nome (わたしの父は...). Antes só valia tirar o わたしは do modelo, nunca pôr
 * (oitava rodada da auditoria, pilar 4, B1).
 */
function comQuemFala(ps: readonly Peca[], e: Exemplo): Peca[][] {
  if (ps.some((p) => QUEM.has(p.t) || p.t === 'ぼく')) return [];
  const out: Peca[][] = [];
  if (primeiraPessoa(e.pt)) {
    // Depois de はい、 e いいえ、 (nunca antes: わたしは、いいえ… não é frase); a palavra de tempo, dos dois lados.
    const abre = !!ps[0] && ABRE_JP.has(ps[0].t);
    const lugares = abre ? [1] : [0];
    if (ps[0] && TEMPO_SEM_PARTICULA.has(ps[0].t)) lugares.push(1);
    for (const k of lugares) out.push([...ps.slice(0, k), WATASHI, PECA_WA, ...ps.slice(k)]);
  }
  if (deMeu(e.pt)) out.push([WATASHI, PECA_NO, ...ps]);
  return out;
}

/** Os moldes que valem para a frase: cada ordem certa, com e sem わたしは (ou あなたは). */
export function moldesDaFrase(e: Exemplo): Molde[] {
  return moldesComQuem(e).map((m) => m.molde);
}

/** Os moldes, cada um dizendo se pôs o わたしは (ou わたしの) que o modelo não tem, para o aviso. */
function moldesComQuem(e: Exemplo): { molde: Molde; posto: boolean }[] {
  const out: { molde: Molde; posto: boolean }[] = [];
  for (const m of moldesBase(e)) out.push({ molde: m, posto: false });
  for (const ordem of ordensAceitas(e)) for (const ps of comQuemFala(pecasNaOrdem(e, ordem), e)) out.push({ molde: vagasDe(ps, e), posto: true });
  return out;
}

function moldesBase(e: Exemplo): Molde[] {
  const out: Molde[] = [];
  for (const outra of OUTRAS_RESPOSTAS[e.jp] ?? [])
    out.push(
      vagasDe(
        outra.map((s) => {
          const { t, r, base } = lerPeca(s);
          return { t, kana: r ?? t, ...(base ? { base } : {}) };
        }),
        e,
      ),
    );
  for (const ordem of ordensAceitas(e)) {
    const ps = pecasNaOrdem(e, ordem);
    out.push(vagasDe(ps, e));
    // わたしは e あなたは podem sair (o japonês deixa de fora quem fala e com quem), se sobra uma frase.
    const k = ps.findIndex((p, i) => QUEM.has(p.t) && ps[i + 1]?.t === 'は');
    if (k >= 0 && ps.length > 3) out.push(vagasDe([...ps.slice(0, k), ...ps.slice(k + 2)], e));
  }
  return out;
}

/** A frase digitada vale? `null` se não; se sim, com as partículas escritas como se fala. */
export function conferirFrase(digitado: string, e: Exemplo): Conferencia | null {
  for (const { molde, posto } of moldesComQuem(e)) {
    const c = casar(digitado, molde);
    if (!c) continue;
    const k = katakanaEmHiragana(digitado, e.pecas);
    return { ...c, ...(k.length > 0 ? { katakana: k } : {}), ...(posto ? { quemFala: true } : {}) };
  }
  return null;
}

/** Frases feitas de amigo e de família: com elas a frase é casual (お母さん、ありがとう). */
const FEITAS_CASUAIS: ReadonlySet<string> = new Set(['ありがとう', 'ごめん', 'おはよう', 'おやすみ', 'おかえり', 'じゃあね', 'またね', 'バイバイ']);
/** Quem se chama no fim ou no começo da frase (先生, たなかさん, みなさん, お母さん): não diz o registro. */
const deChamamento = (p: Peca) => NOMES.has(p.t) || p.t === 'さん' || p.t === '先生' || p.t === 'みなさん' || /^お.+さん$/u.test(p.t);
/** O que fecha a frase sem mudar o registro: か, ね, よ, の, な, a vírgula. */
const FINAL_NEUTRO = new Set(['、', 'か', 'ね', 'よ', 'の', 'な']);

/**
 * A frase pedida é casual (de amigo, sem です nem ます)? O enunciado diz, porque o português não
 * mostra: "Vou brincar no parque" cabe em あそぶ e em あそびます, e a correção só aceita a forma do
 * modelo (auditoria de prática, segunda rodada, 03/12/2026).
 *
 * Olha o predicado (a última peça que não é chamamento nem か/ね/よ): casual é a forma de dicionário,
 * ない, た, だ, o adjetivo sem です, o pedido com て, e ありがとう, ごめん e afins. Cumprimento e frase
 * feita (おはようございます、先生, みなさん、はじめまして) não são: antes qualquer frase sem です/ます
 * era casual, e o curso pedia "forma casual" para a apresentação à turma (avaliação cega de 08/12/2026).
 */
export function fraseCasual(e: Exemplo): boolean {
  const inteira = e.kana.replace(/[。、？！?!\s]/gu, '');
  // Citação com って (こないって) e かな (雨かな) são de amigo.
  if (/(って|かな)$/u.test(inteira)) return true;
  const ps = [...e.pecas];
  while (ps.length > 1 && (FINAL_NEUTRO.has(ps[ps.length - 1]!.t) || deChamamento(ps[ps.length - 1]!))) ps.pop();
  const fim = ps[ps.length - 1];
  if (!fim) return false;
  if (FEITAS_CASUAIS.has(fim.t)) return true;
  if (FRASES_FEITAS.has(fim.t)) return false;
  // なさい é ordem de professor ou de pai, não fala de amigo (開きなさい); ございます é polido.
  if (/(です|ます|ません|ました|ませんでした|ましょう|ください|でしょう|でした|なさい|ございます)$/u.test(fim.kana)) return false;
  if (['だ', 'だった', 'じゃない', 'じゃなかった', 'うん', 'ううん'].includes(fim.t)) return true;
  // A resposta sozinha não diz o registro (はい、ラファエル).
  if (['はい', 'いいえ', 'ええ'].includes(fim.t)) return false;
  // Pedido com て (まって, 見せて) e as formas sem です (見る, たのしい, 行った, 行かない).
  return /(て|で|る|う|く|ぐ|す|つ|ぬ|ぶ|む|た|だ|ない|い)$/u.test(fim.kana);
}

/** O que mais vale além do modelo, para dizer na tela (só o que a frase tem). */
export function outrosJeitos(e: Exemplo): string[] {
  const out: string[] = [];
  if (ordensAceitas(e).length > 1) out.push('os pedaços com partícula podem trocar de lugar');
  const quem = e.pecas.find((p, i) => QUEM.has(p.t) && e.pecas[i + 1]?.t === 'は');
  if (quem) out.push(`sem ${quem.t}は também vale`);
  if (e.pecas.some((p, i) => p.t === 'へ' && deIrEVir(e.pecas[i + 1]))) out.push('に no lugar de へ também vale');
  return out;
}

/* ───────── Sua vez: escrita livre ───────── */

export interface TarefaLivre {
  pedido: string;
  modelo: Exemplo[];
}

/** A tarefa de uso da unidade que tem um jeito de responder escrito (a primeira). */
export function tarefaLivreDa(u: Unidade): TarefaLivre | undefined {
  const tarefas = TAREFAS[u.id] ?? [];
  const modelos = MODELOS[u.id] ?? [];
  const i = tarefas.findIndex((_, k) => (modelos[k]?.length ?? 0) > 0);
  if (i < 0) return undefined;
  return { pedido: tarefas[i]!, modelo: modelos[i]!.map((l) => montarLinha(`tarefa ${u.id}`, u, l)) };
}

/** Na escrita livre, o mínimo para mandar ou comparar: 2 frases de japonês (1 se o modelo tem uma só), com 10 caracteres ao todo. */
export const FRASES_DA_ESCRITA_LIVRE = 2;
export const CARACTERES_DA_ESCRITA_LIVRE = 10;

const JAPONES = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー]/gu;

/**
 * As frases de japonês da escrita livre: cada linha ou trecho até 。！？ (ou o ponto do romaji), lido
 * do romaji para o kana, com pelo menos 3 caracteres de japonês.
 */
export function frasesDaEscritaLivre(texto: string): string[] {
  return texto
    .split(/[\n。．.!?！？]+/u)
    .map((t) => lerRomaji(t))
    .filter((t) => (t.match(JAPONES)?.length ?? 0) >= 3);
}

/**
 * O que falta para a escrita livre poder ir (para a Fuku ou para a comparação com o modelo); vazio
 * quando basta. Antes uma letra bastava para mandar e, sem rede, dava para pular (sétima rodada da
 * auditoria, pilar 4, M7).
 */
export function faltaNaEscritaLivre(texto: string, modelo?: readonly Exemplo[]): string {
  const frases = frasesDaEscritaLivre(texto);
  const total = frases.reduce((n, f) => n + (f.match(JAPONES)?.length ?? 0), 0);
  // A tarefa que o modelo responde numa frase curta só pede o que o modelo tem.
  const pede = Math.min(FRASES_DA_ESCRITA_LIVRE, modelo?.length ?? FRASES_DA_ESCRITA_LIVRE);
  const doModelo = modelo ? modelo.reduce((n, e) => n + (e.jp.match(JAPONES)?.length ?? 0), 0) : CARACTERES_DA_ESCRITA_LIVRE;
  if (frases.length < pede) return frases.length === 0 ? (pede > 1 ? 'Escreva duas frases em japonês.' : 'Escreva uma frase em japonês.') : 'Falta mais uma frase em japonês.';
  if (total < Math.min(CARACTERES_DA_ESCRITA_LIVRE, doModelo)) return 'Escreva um pouco mais em japonês.';
  return '';
}

/**
 * A comparação com o modelo, sem IA: as palavras do modelo (nomes, verbos, adjetivos) que aparecem no
 * texto, com kanji ou em kana, e as que não. Não é nota: é só para a pessoa olhar o dela ao lado.
 */
export function comparaComModelo(texto: string, modelo: readonly Exemplo[]): { usou: Peca[]; faltou: Peca[] } {
  const t = normalizar(texto);
  const usou: Peca[] = [];
  const faltou: Peca[] = [];
  const vistas = new Set<string>();
  for (const p of modelo.flatMap((e) => e.pecas)) {
    if (GRAMATICA_EM_KANA.has(p.t) || p.t === '、' || vistas.has(p.t)) continue;
    vistas.add(p.t);
    const tem = [normalizar(p.t), normalizar(p.kana)].some((x) => x.length > 0 && t.includes(x));
    (tem ? usou : faltou).push(p);
  }
  return { usou, faltou };
}
