/**
 * Erradas feitas da própria frase, para a escuta da prova e para Palavras em uso.
 *
 * As erradas eram só traduções de outras frases já vistas, e o banco quase nunca tinha outra frase
 * com a mesma palavra: quem pegava 木 no áudio achava a única opção com "árvore" (quarta rodada da
 * auditoria, 05/12/2026: uma palavra só resolvia 42% de Palavras em uso e 46% a 50% da escuta).
 * Aqui a errada é a mesma frase com uma coisa trocada:
 * - uma palavra por outra já ensinada, do mesmo tipo e do mesmo assunto (まどをしめてください →
 *   "Feche a porta, por favor."; 高い → "barato"; あるきましょう → "Vamos correr"), com o substantivo
 *   do mesmo gênero, para o português continuar certo;
 * - a negação tirada ("Não fume nesta sala, por favor." → "Fume nesta sala, por favor."), que só
 *   quem ouve o ないで / ません acerta.
 * Assim as outras palavras da frase continuam nas erradas, e só a frase inteira desempata.
 */
import { palavrasDa, UNIDADES, type Palavra } from '../content/curso';
import { GRAMATICA_EM_KANA, NOMES } from '../content/curso/exemplos';
import { dialogoDa, exemplosDaUnidade, leituraDa, usoDa, vocabularioAte, type Exemplo } from './exemplos';
import { palavrasDasFormas } from './formas';
import { sentidosDe } from './motor';

type Genero = 'm' | 'f';
type Classe = 'substantivo' | 'adjetivo';

const MASC = new Set(['o', 'um', 'do', 'no', 'ao', 'pelo', 'meu', 'seu', 'teu', 'nosso', 'este', 'esse', 'aquele', 'deste', 'desse', 'daquele', 'neste', 'nesse', 'naquele', 'num', 'dum', 'outro', 'novo', 'primeiro', 'mesmo', 'próximo', 'algum', 'nenhum', 'muito', 'pouco', 'todo']);
const FEM = new Set(['a', 'uma', 'da', 'na', 'à', 'pela', 'minha', 'sua', 'tua', 'nossa', 'esta', 'essa', 'aquela', 'desta', 'dessa', 'daquela', 'nesta', 'nessa', 'naquela', 'numa', 'duma', 'outra', 'nova', 'primeira', 'mesma', 'próxima', 'alguma', 'nenhuma', 'muita', 'pouca', 'toda']);

/** Palavras que não se trocam: pronome, número, "a gente", "por favor", lugar relativo... */
const NAO_TROCA = new Set(['gente', 'vez', 'pé', 'hora', 'horas', 'coisa', 'nada', 'tudo', 'favor', 'licença', 'obrigado', 'obrigada', 'senhor', 'senhora', 'você', 'vocês', 'eu', 'ele', 'ela', 'nós', 'eles', 'elas', 'um', 'uma', 'dois', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'cem', 'mil', 'lado', 'frente', 'meio', 'dentro', 'fora', 'aqui', 'aí', 'ali', 'lá', 'sozinho', 'sozinha', 'pertinho', 'perto', 'longe', 'isso', 'isto', 'aquilo', 'ser', 'estar', 'ter', 'haver', 'fazer', 'ir', 'vir', 'dar', 'poder', 'ficar']);

/** Gênero pela terminação, quando o curso nunca põe artigo antes da palavra. */
const MASC_EM_A = new Set(['dia', 'mapa', 'problema', 'programa', 'tema', 'sistema', 'clima', 'idioma', 'planeta', 'cinema', 'telefonema', 'pijama', 'sofá', 'chá', 'guarda']);
const FEM_EM_O = new Set(['mão', 'foto', 'moto', 'tribo', 'libido']);
function generoPelaTerminacao(s: string): Genero | undefined {
  const ultima = s.split(' ')[0]!;
  if (MASC_EM_A.has(ultima) || /ista$/u.test(ultima)) return ultima.endsWith('ista') ? undefined : 'm';
  if (FEM_EM_O.has(ultima)) return 'f';
  if (/(ção|são|dade|gem|tude|ice)$/u.test(ultima)) return 'f';
  if (/a$/u.test(ultima)) return 'f';
  // "-or" fica de fora: a flor, a cor, a dor.
  if (/(o|ão)$/u.test(ultima)) return 'm';
  return undefined;
}

let frasesDoCurso: string[] | undefined;
let exemplosDoCurso: Exemplo[] | undefined;
function todosOsExemplos(): Exemplo[] {
  if (!exemplosDoCurso) exemplosDoCurso = UNIDADES.flatMap((u) => [...exemplosDaUnidade(u), ...usoDa(u), ...(leituraDa(u)?.frases ?? []), ...(dialogoDa(u)?.falas ?? [])]);
  return exemplosDoCurso;
}
function todasAsFrases(): string[] {
  if (!frasesDoCurso) frasesDoCurso = todosOsExemplos().map((e) => e.pt);
  return frasesDoCurso;
}

const palavrasDoPt = (pt: string): string[] => pt.toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);

/** Onde `s` aparece em `pt` como palavra inteira (sem ligar para maiúscula), ou -1. */
function ondeEsta(pt: string, s: string): number {
  const t = pt.toLowerCase();
  for (let i = t.indexOf(s); i >= 0; i = t.indexOf(s, i + 1)) {
    const antes = t[i - 1];
    const depois = t[i + s.length];
    if ((antes === undefined || !/\p{L}/u.test(antes)) && (depois === undefined || !/\p{L}/u.test(depois))) return i;
  }
  return -1;
}

/** A palavra logo antes de `s` em `pt` (o artigo, a preposição...), ou undefined. */
function palavraAntes(pt: string, s: string): string | undefined {
  const i = ondeEsta(pt, s);
  if (i < 0) return undefined;
  const ps = palavrasDoPt(pt.slice(0, i));
  return ps[ps.length - 1];
}

const generos = new Map<string, Genero | null>();
/**
 * O gênero do substantivo, pelo que vem antes dele nas frases do curso ("o cachorro", "uma árvore");
 * sem artigo em frase nenhuma, pela terminação. Com os dois gêneros, fica sem gênero e não é trocado.
 */
export function generoDe(s: string): Genero | undefined {
  if (generos.has(s)) return generos.get(s) ?? undefined;
  let m = 0;
  let f = 0;
  if (!NAO_TROCA.has(s) && /^[\p{L} -]+$/u.test(s))
    for (const pt of todasAsFrases()) {
      if (ondeEsta(pt, s) < 0) continue;
      const d = palavraAntes(pt, s);
      if (d === undefined) continue;
      if (MASC.has(d)) m++;
      else if (FEM.has(d)) f++;
    }
  // Pela terminação só a palavra solta: "pouco prático" (ふべん) não é substantivo.
  const g: Genero | null = m > 0 && f === 0 ? 'm' : f > 0 && m === 0 ? 'f' : m === 0 && f === 0 && umaPalavra(s) ? generoPelaTerminacao(s) ?? null : null;
  generos.set(s, g);
  return g ?? undefined;
}

/** Partícula que vem depois de substantivo: a palavra que aparece antes de uma delas é substantivo. */
const DEPOIS_DE_SUBSTANTIVO = new Set(['は', 'が', 'を', 'に', 'で', 'へ', 'も', 'の', 'と', 'から', 'まで', 'です']);
const FIM_DE_VERBO = /[うくすつぬふむゆるぐぶ]$/u;
let substantivosJp: Set<string> | undefined;
/** As palavras do curso que aparecem, sem flexão, antes de partícula (に, を, の...) em alguma frase. */
function eSubstantivoNoJapones(jp: string): boolean {
  if (!substantivosJp) {
    substantivosJp = new Set();
    for (const e of todosOsExemplos())
      e.pecas.forEach((p, i) => {
        const prox = e.pecas[i + 1];
        if (p.base === undefined && prox && DEPOIS_DE_SUBSTANTIVO.has(prox.t) && !/(ます|ました|ません|い|る|う|く|す|つ|ぬ|ぶ|む|ぐ)$/u.test(p.t)) substantivosJp!.add(p.t);
      });
  }
  return substantivosJp.has(jp);
}

const umaPalavra = (s: string) => /^\p{L}+$/u.test(s);

let adjetivosI: Set<string> | undefined;
/** Os adjetivos い do curso, da lista conferida à mão das tabelas de formas. */
function eAdjetivoI(jp: string): boolean {
  if (!adjetivosI) adjetivosI = new Set(UNIDADES.flatMap((u) => palavrasDasFormas(u.ordem).filter((p) => p.tipo === 'adj-i').map((p) => p.jp)));
  return adjetivosI.has(jp);
}

/**
 * O tipo da palavra e o sentido com que ela entra na troca: adjetivo い da lista das formas, ou
 * substantivo (aparece antes de partícula no japonês e tem gênero no português). Verbo não se troca:
 * o português muda de regência (usar a cozinha, trabalhar na cozinha) e a frase sairia errada.
 */
function classeDe(p: Palavra): { classe: Classe; s: string; g?: Genero } | undefined {
  const ss = sentidosDe(p.pt).filter((s) => !NAO_TROCA.has(s));
  if (eAdjetivoI(p.jp)) {
    const s = ss.find(umaPalavra);
    return s ? { classe: 'adjetivo', s } : undefined;
  }
  if (FIM_DE_VERBO.test(p.kana) && !eSubstantivoNoJapones(p.jp)) return undefined;
  if (!eSubstantivoNoJapones(p.jp)) return undefined;
  for (const s of ss) {
    const g = generoDe(s);
    if (g) return { classe: 'substantivo', s, g };
  }
  return undefined;
}

/** Gente, bicho ou coisa: "Ajudo minha mesa" e "Cure esse médico" não podem sair. */
type Ser = 'pessoa' | 'bicho' | 'coisa';
const PESSOAS = new Set(['mãe', 'pai', 'irmão', 'irmã', 'filho', 'filha', 'avó', 'avô', 'vovó', 'vovô', 'tio', 'tia', 'esposa', 'marido', 'amigo', 'amiga', 'namorado', 'namorada', 'professor', 'professora', 'médico', 'médica', 'enfermeira', 'enfermeiro', 'menino', 'menina', 'criança', 'bebê', 'homem', 'mulher', 'pessoa', 'aluno', 'aluna', 'estudante', 'chefe', 'colega', 'vizinho', 'vizinha', 'cliente', 'família', 'gente', 'senhor', 'senhora', 'moço', 'moça', 'jovem', 'adulto', 'adulta', 'idoso', 'idosa', 'veterano', 'novato', 'presidente', 'funcionário', 'funcionária', 'atendente', 'motorista', 'policial', 'dentista', 'cozinheiro', 'cantor', 'cantora', 'convidado', 'convidada', 'hóspede', 'dono', 'dona', 'esposo', 'primo', 'prima', 'neto', 'neta', 'sobrinho', 'sobrinha', 'japonês', 'japonesa', 'brasileiro', 'brasileira', 'estrangeiro', 'estrangeira', 'universitário', 'universitária', 'gerente', 'diretor', 'diretora', 'secretário', 'secretária', 'vendedor', 'vendedora', 'balconista', 'garçom', 'garçonete', 'carteiro', 'bombeiro', 'pessoa rica', 'todo mundo']);
const BICHOS = new Set(['cachorro', 'gato', 'pássaro', 'passarinho', 'peixe', 'inseto', 'cavalo', 'vaca', 'boi', 'porco', 'galinha', 'animal', 'bicho', 'bicho de estimação', 'pato', 'rato', 'macaco', 'urso', 'cobra', 'coelho', 'leão', 'tigre', 'elefante', 'mosquito', 'formiga', 'borboleta', 'pombo']);
function serDe(p: Palavra, s: string): Ser {
  const cabeca = s.split(' ')[0]!;
  if (PESSOAS.has(s) || PESSOAS.has(cabeca) || /(人|員|者|さん|ちゃん|生|師|士|手|長)$/u.test(p.jp) || /さん$/u.test(p.kana)) return 'pessoa';
  if (BICHOS.has(s) || BICHOS.has(cabeca)) return 'bicho';
  return 'coisa';
}

/** A primeira unidade em que a palavra aparece: a troca fica no mesmo assunto, na mesma unidade. */
const unidadeDe = new Map<string, number>();
function unidadeDaPalavra(jp: string): number {
  if (unidadeDe.size === 0) for (const u of UNIDADES) for (const p of palavrasDa(u)) if (!unidadeDe.has(p.jp)) unidadeDe.set(p.jp, u.ordem);
  return unidadeDe.get(jp) ?? -1;
}

/** O adjetivo concorda do mesmo jeito: os dois no masculino (-o) ou os dois sem flexão (grande, fácil). */
const SEM_FLEXAO = /(e|l|z|r|em)$/u;
const concordaIgual = (a: string, b: string) => (a.endsWith('o') && b.endsWith('o')) || (SEM_FLEXAO.test(a) && SEM_FLEXAO.test(b) && a !== 'bom' && b !== 'bom');

/** Troca `de` por `para` em `pt` (palavra inteira), mantendo a maiúscula do começo. */
function trocarNoPt(pt: string, de: string, para: string): string | undefined {
  const i = ondeEsta(pt, de);
  if (i < 0) return undefined;
  const maiuscula = pt[i] !== pt[i]!.toLowerCase();
  // Maiúscula no meio da frase é nome (Japão, Tanaka): não se troca.
  if (maiuscula && /\p{L}/u.test(pt.slice(0, i))) return undefined;
  const novo = maiuscula ? para[0]!.toUpperCase() + para.slice(1) : para;
  return pt.slice(0, i) + novo + pt.slice(i + de.length);
}

/**
 * A posição da palavra na lista do curso: as listas das unidades vêm em grupos do mesmo assunto
 * (へや, ドア, まど, かぎ...), e a vizinha da lista é a troca que faz sentido na frase ("Feche a porta",
 * não "Feche a cadeira").
 */
const posicaoDaPalavra = new Map<string, number>();
function posicao(jp: string): number {
  if (posicaoDaPalavra.size === 0) {
    let i = 0;
    for (const u of [...UNIDADES].sort((a, b) => a.ordem - b.ordem)) for (const p of palavrasDa(u)) if (!posicaoDaPalavra.has(p.jp)) posicaoDaPalavra.set(p.jp, i++);
  }
  return posicaoDaPalavra.get(jp) ?? -1000;
}
/** Até quantas palavras de distância na lista a troca ainda é do mesmo assunto. */
export const VIZINHANCA = 6;
/** Os adjetivos vêm em pares de contrário e grupos (grande, pequeno, alto, baixo): a vizinhança é maior. */
const VIZINHANCA_ADJETIVO = 10;
/** Antes de substantivo sem artigo: Gosto de geleia, Tem inseto, com cartão. */
/** Sentido que já traz artigo ou pronome ("esta noite", "o sol que a casa recebe"): não se encaixa. */
const COM_DETERMINANTE = /^(o|a|os|as|um|uma|meu|minha|este|esta|esse|essa|aquele|aquela|todo|toda|cada) /u;
const SEM_ARTIGO = new Set(['de', 'com', 'tem', 'sem', 'há']);

/** Palavras que não dizem com o que o substantivo combina: artigo, preposição, ser e estar. */
const VAZIAS = new Set(['o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas', 'de', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'nos', 'nas', 'ao', 'à', 'aos', 'às', 'por', 'pelo', 'pela', 'para', 'pra', 'com', 'e', 'ou', 'que', 'é', 'são', 'está', 'estão', 'era', 'foi', 'ser', 'estar', 'meu', 'minha', 'seu', 'sua', 'este', 'esta', 'esse', 'essa', 'aquele', 'aquela', 'deste', 'desta', 'desse', 'dessa', 'neste', 'nesta', 'nesse', 'nessa', 'não', 'muito', 'muita', 'também', 'eu', 'você', 'ele', 'ela', 'se', 'me', 'te', 'lhe', 'viu', 'né', 'favor', 'tem', 'têm', 'há', 'tinha']);

/** As palavras com sentido logo antes e logo depois de `s` em `pt` (pulando artigo, preposição...). */
function vizinhas(pt: string, s: string): string[] {
  const ws = palavrasDoPt(pt);
  const alvo = palavrasDoPt(s);
  const out: string[] = [];
  for (let i = 0; i + alvo.length <= ws.length; i++) {
    if (!alvo.every((x, k) => ws[i + k] === x)) continue;
    for (let j = i - 1; j >= Math.max(0, i - 3); j--)
      if (!VAZIAS.has(ws[j]!)) {
        out.push(ws[j]!);
        break;
      }
    for (let j = i + alvo.length; j < Math.min(ws.length, i + alvo.length + 3); j++)
      if (!VAZIAS.has(ws[j]!)) {
        out.push(ws[j]!);
        break;
      }
  }
  return out;
}

const vizinhasNoCurso = new Map<string, Set<string>>();
/**
 * A troca de substantivo deixa a frase plausível: a palavra nova já apareceu no curso junto de uma
 * das palavras que cercam a velha nesta frase ("custa" + "pão" → "custa" + "dinheiro" nunca aparece,
 * e "Quanto custa este dinheiro?" não sai). Antes saíam "O Rafael foi ao colírio" e "ver um janeiro",
 * que o português já descarta sem ouvir nada (quinta rodada da auditoria, M2).
 */
function combinaNaFrase(pt: string, velho: string, novo: string): boolean {
  // Com a preposição de antes ("no domingo" → "no sábado", "ao banco"), basta ela já ter vindo com a
  // palavra nova em alguma frase do curso; o artigo, o "de" e o "este" ("a mesa", "de sacola", "este
  // dinheiro") não dizem nada.
  const antes = palavraAntes(pt, velho);
  if (antes !== undefined && !ARTIGOS.has(antes) && todasAsFrases().some((f) => ondeEsta(f, `${antes} ${novo}`) >= 0)) return true;
  const aqui = vizinhas(pt, velho);
  // Sem palavra que diga com o que ele combina ("Não tem gasolina"), a troca fica de fora.
  if (aqui.length === 0) return false;
  let la = vizinhasNoCurso.get(novo);
  if (!la) {
    la = new Set(todasAsFrases().flatMap((f) => (ondeEsta(f, novo) >= 0 ? vizinhas(f, novo) : [])));
    vizinhasNoCurso.set(novo, la);
  }
  return aqui.some((x) => la!.has(x));
}
const ARTIGOS = new Set(['o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas', 'de', 'este', 'esta', 'esse', 'essa', 'aquele', 'aquela', 'meu', 'minha', 'seu', 'sua', 'teu', 'tua', 'nosso', 'nossa', 'dele', 'dela']);

let compostos: string[] | undefined;
/** `s` aparece em `pt` só como parte de um sentido de várias palavras do curso ("café da manhã"). */
function dentroDeOutro(pt: string, s: string): boolean {
  if (!compostos) compostos = [...new Set(UNIDADES.flatMap((u) => palavrasDa(u).flatMap((p) => sentidosDe(p.pt))).filter((x) => x.includes(' ')))];
  return compostos.some((c) => c !== s && ondeEsta(c, s) >= 0 && ondeEsta(pt, c) >= 0);
}

const COMPRA = /(^|[^\p{L}])compr\p{L}*/iu;
/** A frase é de compra e `s` vem depois de em, no, na: é o lugar (ou a hora) da compra. */
const compraEm = (pt: string, s: string): boolean => COMPRA.test(pt) && ['em', 'no', 'na', 'nos', 'nas'].includes(palavraAntes(pt, s) ?? '');

/** Uma frase errada feita da certa: o que mudou e, quando dá, o japonês dela (vazio quando não dá). */
export interface Variante extends Exemplo {
  troca: Classe | 'negacao' | 'tempo';
  /** O sentido da certa que a errada não tem mais (a palavra trocada); vazio na negação. */
  sai: string;
  /** O sentido que entrou no lugar. */
  entra: string;
}

const NEGATIVO_JP = /ない|ません|なかった|ないで|じゃ|ず[、。]/u;
const NEGACAO_DUPLA = /(^|[^\p{L}])(ninguém|nada|nunca|nenhum|nenhuma|nem|jamais)(?![\p{L}])/iu;

/** A frase sem o "não": só quando há um "não" só, o japonês é negativo e não há outra negação junto. */
function semNegacao(e: Exemplo): string | undefined {
  if (!NEGATIVO_JP.test(e.jp)) return undefined;
  const naos = e.pt.match(/(^|[^\p{L}])não(?![\p{L}])/giu) ?? [];
  if (naos.length !== 1 || NEGACAO_DUPLA.test(e.pt)) return undefined;
  // "Não, ..." é resposta; "ainda não" sem o não fica estranho; ", não é?" é pergunta de confirmação.
  if (/^não[,.!?]/iu.test(e.pt) || /ainda não/iu.test(e.pt) || /não é\?|não\?/iu.test(e.pt)) return undefined;
  // A pergunta negativa pede o mesmo que a afirmativa: "Não quer jantar comigo?" (ませんか) e "Quer
  // jantar comigo?" são o mesmo convite, e "Não é gripe?" desconfia do mesmo que "É gripe?" (auditoria
  // dos 5 pilares, rodada 7, pilar 4, M3). Como na afirmativa (`comNegacao`), pergunta fica de fora.
  if (/[?？]/u.test(e.pt)) return undefined;
  const sem = e.pt.replace(/(^|[^\p{L}])não\s+/iu, '$1');
  if (sem === e.pt) return undefined;
  return sem[0]!.toUpperCase() + sem.slice(1);
}

/** O japonês termina em verbo afirmativo (ます, ました, ましょう, ください). */
const VERBO_NO_FIM = /(ます|ました|ましょう|ください)[。！!]?$/u;
/** Primeira palavra que não é verbo: artigo, pronome, advérbio, preposição, resposta. */
const NAO_E_VERBO = new Set(['o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas', 'este', 'esta', 'esse', 'essa', 'aquele', 'aquela', 'isso', 'isto', 'aquilo', 'eu', 'ele', 'ela', 'você', 'nós', 'eles', 'elas', 'vocês', 'meu', 'minha', 'meus', 'minhas', 'seu', 'sua', 'nosso', 'nossa', 'se', 'quando', 'que', 'qual', 'quem', 'onde', 'como', 'quanto', 'quantos', 'quantas', 'por', 'para', 'com', 'sem', 'em', 'de', 'do', 'da', 'no', 'na', 'ao', 'à', 'até', 'desde', 'aqui', 'aí', 'ali', 'lá', 'hoje', 'amanhã', 'ontem', 'agora', 'já', 'depois', 'antes', 'sempre', 'também', 'muito', 'muita', 'pouco', 'mais', 'menos', 'só', 'todo', 'toda', 'todos', 'todas', 'cada', 'sim', 'não', 'ainda', 'então', 'mas', 'e', 'ou', 'bem', 'mal', 'logo', 'cedo', 'tarde', 'obrigado', 'obrigada', 'com', 'desculpe', 'oi', 'olá', 'bom', 'boa', 'tchau', 'nunca', 'talvez', 'primeiro', 'primeira', 'finalmente', 'acho', 'certo', 'claro', 'tudo', 'nada', 'alguém', 'ninguém', 'outro', 'outra', 'esta', 'nesta', 'neste', 'perto', 'longe', 'devagar', 'rápido', 'juntos', 'juntas', 'sozinho', 'sozinha', 'quase', 'mesmo', 'assim', 'ok', 'puxa', 'nossa', 'ah', 'eh', 'hum']);

let sentidosDoCurso: Set<string> | undefined;
function eSentidoDoCurso(w: string): boolean {
  if (!sentidosDoCurso) sentidosDoCurso = new Set(UNIDADES.flatMap((u) => palavrasDa(u).flatMap((p) => sentidosDe(p.pt).flatMap(palavrasDoPt))));
  return sentidosDoCurso.has(w);
}

/**
 * A frase com "não" na frente: quando o japonês é um verbo afirmativo no fim e o português começa pelo
 * verbo ("Comprei o passe." → "Não comprei o passe."; "Lave a panela." → "Não lave a panela."). Pergunta
 * fica de fora: "Não tem desconto?" pede a mesma coisa que "Tem desconto?".
 */
function comNegacao(e: Exemplo): string | undefined {
  if (!VERBO_NO_FIM.test(e.jp) || NEGATIVO_JP.test(e.jp) || /[?？]/u.test(e.pt) || /(^|[^\p{L}])não(?![\p{L}])/iu.test(e.pt)) return undefined;
  if (e.pecas[0] && NOMES.has(e.pecas[0].t)) return undefined;
  const primeira = e.pt.match(/^\p{L}+/u)?.[0];
  if (!primeira || /^\p{Lu}\p{L}*\p{Lu}/u.test(primeira)) return undefined;
  const w = primeira.toLowerCase();
  if (NAO_E_VERBO.has(w) || eSentidoDoCurso(w) || w.length < 2) return undefined;
  // "Vamos" (ましょう) vira "Não vamos": a negação de convite também é outra frase.
  return `Não ${w}${e.pt.slice(primeira.length)}`;
}

/** Verbos de ligação e os mais comuns: a negação entra logo antes ("Guerra é ruim" → "Guerra não é ruim"). */
const VERBO_COMUM = new Set(['é', 'está', 'estão', 'são', 'estou', 'era', 'eram', 'foi', 'fica', 'ficam', 'tem', 'têm', 'gosto', 'gosta', 'quero', 'quer', 'sou', 'somos', 'vou', 'vai', 'dá', 'sei', 'consigo', 'pode', 'posso', 'precisa', 'preciso', 'faz', 'deve', 'parece']);
const AFIRMATIVO_NO_FIM = /(です|だ|ます|ました|でした|でしょう)(よ|ね)?[。！!]?$/u;

/** A frase com "não" antes do primeiro verbo comum, quando o japonês é afirmativo e não é pergunta. */
function negarOVerbo(e: Exemplo): string | undefined {
  if (!AFIRMATIVO_NO_FIM.test(e.jp) || NEGATIVO_JP.test(e.jp) || /[?？]/u.test(e.pt) || /(^|[^\p{L}])não(?![\p{L}])/iu.test(e.pt)) return undefined;
  const t = e.pt;
  for (const m of t.matchAll(/\p{L}+/gu)) {
    const w = m[0].toLowerCase();
    if (!VERBO_COMUM.has(w)) continue;
    const i = m.index!;
    // No começo: "É um incêndio!" → "Não é um incêndio!".
    if (i === 0) return `Não ${w}${t.slice(w.length)}`;
    return `${t.slice(0, i)}não ${t.slice(i)}`;
  }
  return undefined;
}

const PASSADO_JP = /(ました|でした|かった|だった|[たっ]た)[。！!？?]?$|ました[、。]|かった[、。]/u;
/** Terminam como verbo no passado e não são: sou, vou, estou, dou, ou, sei, dei, lei. */
const NAO_E_PASSADO = new Set(['sou', 'vou', 'estou', 'dou', 'ou', 'sei', 'dei', 'lei', 'rei', 'você', 'meu', 'seu', 'eu', 'céu', 'chapéu', 'museu', 'europeu', 'mei']);

/** O verbo regular em -ar do passado para o presente: comprei → compro, quebrou → quebra. */
function presenteDe(w: string): string | undefined {
  if (NAO_E_PASSADO.has(w) || w.length < 5) return undefined;
  if (w.endsWith('ou')) {
    const raiz = w.slice(0, -2);
    return `${raiz}a`;
  }
  if (w.endsWith('ei')) {
    const raiz = w.slice(0, -2);
    if (raiz.endsWith('gu')) return `${raiz.slice(0, -2)}go`;
    if (raiz.endsWith('qu')) return `${raiz.slice(0, -2)}co`;
    if (raiz.endsWith('c')) return `${raiz.slice(0, -1)}ço`;
    return `${raiz}o`;
  }
  return undefined;
}

/**
 * A frase no presente, quando o japonês está no passado e o português tem um verbo regular em -ar no
 * passado ("Comprei o passe." → "Compro o passe."; "O preço dobrou." → "O preço dobra."). Quem não
 * ouve o ました não separa.
 */
function noPresente(e: Exemplo): string | undefined {
  if (!PASSADO_JP.test(e.jp) || /(ます|ません)[。？?！!]?$/u.test(e.jp)) return undefined;
  // Com "ontem" ou "já", o presente sai torto ("Ontem estudo muito") e o português já descarta.
  if (/(^|[^\p{L}])(ontem|anteontem|já|passado|passada)(?![\p{L}])/iu.test(e.pt)) return undefined;
  const palavras = e.pt.match(/\p{L}+/gu) ?? [];
  const verbos = palavras.filter((w) => !eSentidoDoCurso(w.toLowerCase()) && presenteDe(w.toLowerCase()) !== undefined && !/^\p{Lu}/u.test(w.slice(1)));
  if (verbos.length !== 1) return undefined;
  const v = verbos[0]!;
  const novo = presenteDe(v.toLowerCase())!;
  const pt = trocarNoPt(e.pt, v.toLowerCase(), novo);
  return pt;
}

const cache = new WeakMap<Exemplo, Variante[]>();

/**
 * As erradas feitas da frase `e`, só com palavras ensinadas até a unidade dela: trocando um
 * substantivo, um adjetivo ou um verbo por outro do mesmo tipo e do mesmo assunto (vizinho na lista
 * do curso) e, se a frase é negativa, tirando a negação. Nunca troca por palavra de mesmo som (a escuta
 * não teria como separar) nem por outra que já está na frase. Só o português muda (`jp` fica
 * vazio): a errada nunca aparece como japonês.
 */
export function variantesDaFrase(e: Exemplo): Variante[] {
  const pronto = cache.get(e);
  if (pronto) return pronto;
  const out: Variante[] = [];
  const vocab = vocabularioAte(e.unidade.ordem);
  const naFrase = new Set(e.pecas.flatMap((p) => [p.t, p.base ?? p.t]));
  const somNaFrase = new Set(e.pecas.map((p) => p.kana));
  const vistas = new Set<string>([e.pt.toLowerCase()]);
  const ptsDaFrase = new Set<string>();
  // O gênero da frase pelo primeiro artigo: o adjetivo sem flexão (jovem, forte) pode ser trocado por
  // um que flexiona (velho → velha) só se der para saber com quem ele concorda.
  const primeiroArtigo = palavrasDoPt(e.pt).find((x) => MASC.has(x) || FEM.has(x));
  const generoDaFrase: Genero | undefined = primeiroArtigo === undefined ? undefined : MASC.has(primeiroArtigo) ? 'm' : 'f';
  e.pecas.forEach((p, i) => {
    if (GRAMATICA_EM_KANA.has(p.t) || NOMES.has(p.t)) return;
    const w = vocab.get(p.base ?? p.t);
    if (!w) return;
    const cw = classeDe(w);
    if (!cw || ondeEsta(e.pt, cw.s) < 0 || ptsDaFrase.has(cw.s) || COM_DETERMINANTE.test(cw.s)) return;
    // "café" dentro de "café da manhã" não é o café: trocar dava "O ovo da manhã".
    if (dentroDeOutro(e.pt, cw.s)) return;
    if (p.base !== undefined) return;
    // O papel de quem tem nome é fixo: o Tanaka é o professor, e "O estudante Tanaka" seria estranho.
    if (NOMES.has(e.pecas[i - 1]?.t ?? '') || NOMES.has(e.pecas[i + 1]?.t ?? '')) return;
    ptsDaFrase.add(cw.s);
    if (cw.classe === 'substantivo') {
      // O substantivo da frase vem com artigo no singular, que concorda ("o água" não pode sair), ou
      // sem artigo depois de "de", "com", "tem" (Gosto de geleia, dor de ouvido), ou abrindo a frase
      // como o tema do は / が (Guerra é ruim). Sem isso, "agora" e "amanhã" passariam por substantivo.
      const d = palavraAntes(e.pt, cw.s);
      const abre = d === undefined && i === 0 && ['は', 'が'].includes(e.pecas[1]?.t ?? '');
      const semArtigo = d !== undefined && SEM_ARTIGO.has(d);
      if (!abre && !semArtigo && (d === undefined || (cw.g === 'm' ? !MASC.has(d) : !FEM.has(d)))) return;
    }
    const sw = sentidosDe(w.pt);
    const ow = posicao(w.jp);
    const candidatas: { v: Palavra; s2: string; dist: number }[] = [];
    for (const v of vocab.values()) {
      if (v.jp === w.jp || naFrase.has(v.jp) || v.kana === w.kana || somNaFrase.has(v.kana) || NOMES.has(v.jp) || /^\p{Lu}/u.test(v.pt)) continue;
      if (unidadeDaPalavra(v.jp) !== unidadeDaPalavra(w.jp)) continue;
      const dist = Math.abs(posicao(v.jp) - ow);
      if (dist > (cw.classe === 'adjetivo' ? VIZINHANCA_ADJETIVO : VIZINHANCA)) continue;
      const sv = sentidosDe(v.pt);
      if (sv.some((x) => sw.includes(x))) continue;
      const cv = classeDe(v);
      if (!cv || cv.classe !== cw.classe || ondeEsta(e.pt, cv.s) >= 0) continue;
      if (cw.classe === 'substantivo' && (cv.g !== cw.g || serDe(v, cv.s) !== serDe(w, cw.s))) continue;
      // Sentido com artigo ou pronome dentro ("o sol que a casa recebe") não se encaixa na frase.
      if (COM_DETERMINANTE.test(cv.s)) continue;
      let s2 = cv.s;
      if (cw.classe === 'adjetivo' && !concordaIgual(cw.s, cv.s)) {
        // Sem flexão por um que flexiona: no gênero da frase (A mãe é jovem → A mãe é velha).
        if (!SEM_FLEXAO.test(cw.s) || cw.s === 'bom' || !cv.s.endsWith('o') || !generoDaFrase) continue;
        if (generoDaFrase === 'f') s2 = `${cv.s.slice(0, -1)}a`;
      }
      // Sentido composto ("estação de trem") com uma palavra do sentido da certa confunde: fica de fora.
      if (palavrasDoPt(cv.s).some((x) => palavrasDoPt(cw.s).includes(x))) continue;
      if (cw.classe === 'substantivo' && !combinaNaFrase(e.pt, cw.s, s2)) continue;
      // Onde se compra: "comprei uma camisa na piscina" não sai; o lugar novo é um em que o curso compra.
      if (cw.classe === 'substantivo' && compraEm(e.pt, cw.s) && !todasAsFrases().some((f) => COMPRA.test(f) && ondeEsta(f, s2) >= 0)) continue;
      candidatas.push({ v, s2, dist });
    }
    candidatas.sort((a, b) => a.dist - b.dist || a.v.jp.localeCompare(b.v.jp));
    for (const c of candidatas.slice(0, 2)) {
      const pt = trocarNoPt(e.pt, cw.s, c.s2);
      if (!pt || vistas.has(pt.toLowerCase())) continue;
      vistas.add(pt.toLowerCase());
      // Só o português muda: o japonês trocado nem sempre seria natural (冬でおよぐ), e a errada
      // nunca é mostrada como japonês.
      out.push({
        ...e,
        pt,
        jp: '',
        kana: '',
        troca: cw.classe,
        sai: cw.s,
        entra: c.s2,
      });
    }
  });
  // "Sim, pode entrar." não vira "Sim, não pode entrar.": o sim pede o verbo afirmativo.
  const neg = /^sim[,.!]/iu.test(e.pt) ? undefined : (semNegacao(e) ?? comNegacao(e) ?? negarOVerbo(e));
  if (neg && !vistas.has(neg.toLowerCase())) {
    vistas.add(neg.toLowerCase());
    out.push({ ...e, pt: neg, jp: '', kana: '', troca: 'negacao', sai: '', entra: '' });
  }
  const presente = noPresente(e);
  if (presente && !vistas.has(presente.toLowerCase())) out.push({ ...e, pt: presente, jp: '', kana: '', troca: 'tempo', sai: '', entra: '' });
  cache.set(e, out);
  return out;
}

/** Uma errada feita da frase com o que mudou: um eixo (negação, tempo, a palavra trocada) ou dois. */
export interface Mudada {
  pt: string;
  /** O que mudou, um por eixo: 'negacao', 'tempo', 'substantivo:casa>escola'... */
  mudancas: readonly string[];
}

const eixo = (v: Variante): string => (v.troca === 'negacao' || v.troca === 'tempo' ? v.troca : `${v.troca}:${v.sai}`);
const mudanca = (v: Variante): string => (v.troca === 'negacao' || v.troca === 'tempo' ? v.troca : `${v.troca}:${v.sai}>${v.entra}`);

const cacheDuplas = new WeakMap<Exemplo, Mudada[]>();

/**
 * As erradas da frase com uma coisa mudada e com duas (uma de cada eixo: a negação e a palavra
 * trocada, o tempo e a negação...). Com as de duas, as opções formam um quadrado: a certa, a negada,
 * a com a palavra trocada e a com as duas coisas. Cada opção difere das outras pelo mesmo tanto, e a
 * certa deixa de ser a "do meio", a única que difere de todas por uma coisa só (quinta rodada da
 * auditoria, 05/12/2026: marcar a opção mais parecida com as outras acertava 68% da escuta da prova).
 */
export function mudadasDaFrase(e: Exemplo): Mudada[] {
  const pronto = cacheDuplas.get(e);
  if (pronto) return pronto;
  const simples = variantesDaFrase(e);
  const out: Mudada[] = simples.map((v) => ({ pt: v.pt, mudancas: [mudanca(v)] }));
  const vistas = new Set([e.pt.toLowerCase(), ...simples.map((v) => v.pt.toLowerCase())]);
  const porMudanca = new Set(simples.map(mudanca));
  for (const v of simples) {
    // A segunda mudança feita sobre a primeira: só vale se é uma das que a frase tem sozinha.
    for (const w of variantesDaFrase({ ...e, pt: v.pt })) {
      if (eixo(w) === eixo(v) || !porMudanca.has(mudanca(w))) continue;
      if (vistas.has(w.pt.toLowerCase())) continue;
      vistas.add(w.pt.toLowerCase());
      out.push({ pt: w.pt, mudancas: [mudanca(v), mudanca(w)].sort() });
    }
  }
  cacheDuplas.set(e, out);
  return out;
}
