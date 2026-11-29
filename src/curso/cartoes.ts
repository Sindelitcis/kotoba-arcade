/**
 * Os cartões de apresentação do curso (core/Apresentacao.tsx), montados direto do currículo
 * (src/content/curso): a palavra com o significado da unidade, o kanji com a leitura usada ali
 * e o aviso das outras, e o ponto de gramática.
 *
 * Tudo o que um cartão fala está gravado: o japonês pela lista de `scripts/falas.ts` e o
 * português pela de `scripts/falas-pt.ts`, as duas tiradas daqui (`falasDoCurso`).
 */
import { palavrasDa, UNIDADES, type KanjiDaUnidade, type Palavra } from '../content/curso';
import { frasePtDoSignificado, type ItemNovo } from '../content/ensino';
import { FRASES_FIXAS, fichaDe } from '../content/aprofundar/fichas';
import type { FalaJp, Trecho } from '../core/sequencia';
import { cartaDaPalavra, FICHA_DA_GRAMATICA, outrasLeituras, palavraDoCurso, partesDoPonto, unidadeDoKanji } from './motor';
import { REGRAS } from '../content/curso/regras';
import { exemplosDoPonto, kanjiAte } from './exemplos';
import { NOME_DO_TIPO, notaDoGrupo, tabelaDoPonto } from './formas';
import { kanjiPeca } from '../games/pecas/dados';

/** A palavra solta, como nos jogos: a gravação fica no kana, na voz de palavra. */
export function falaDaPalavra(p: Pick<Palavra, 'jp' | 'kana'>): FalaJp {
  return { texto: p.kana, voz: 'palavra', kana: p.kana };
}

/** A ordem da unidade em que a palavra entra no curso. */
let ordemDasPalavras: Map<string, number> | null = null;
function ordemDaPalavra(jp: string): number {
  if (!ordemDasPalavras) {
    ordemDasPalavras = new Map();
    for (const u of UNIDADES) for (const x of palavrasDa(u)) if (!ordemDasPalavras.has(x.jp)) ordemDasPalavras.set(x.jp, u.ordem);
  }
  return ordemDasPalavras.get(jp) ?? Number.MAX_SAFE_INTEGER;
}

export function cartaoDaPalavra(p: Palavra): ItemNovo {
  const frase = frasePtDoSignificado(p.pt);
  // O verbo diz o grupo: かえる termina em -eru e é do grupo 1, e o exercício de formas cobra isso.
  const grupo = notaDoGrupo(p, ordemDaPalavra(p.jp));
  const explicacao = [p.nota, grupo].filter(Boolean).join(' ') || undefined;
  return {
    chaves: [cartaDaPalavra(p)],
    alvo: { t: 'palavra', id: `w:${p.jp}` },
    tipo: 'Palavra',
    grande: p.jp,
    leitura: p.jp === p.kana ? undefined : p.kana,
    pt: p.pt,
    explicacao,
    falas: [{ tipo: 'jp', fala: falaDaPalavra(p) }, ...(frase ? [{ tipo: 'pt', texto: frase } as const] : [])],
  };
}

/** O significado do kanji, pela ficha do Aprofundar; o kanji sem ficha traz o dele no curso (tests/curso-motor.test.ts). */
export function significadoDoKanji(k: string): string {
  return fichaDe({ t: 'kanji', c: k })?.pt ?? UNIDADES.flatMap((u) => u.kanji).find((x) => x.k === k && x.significado)?.significado ?? '';
}

/** O texto do cartão: a leitura de agora, a troca (se houver) e as leituras que vêm depois. */
/** As palavras do curso citadas no texto do cartão, com a leitura delas. */
export function leiturasCitadas(texto: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const u of UNIDADES)
    for (const p of palavrasDa(u)) if (p.jp !== p.kana && texto.includes(p.jp) && !(p.jp in out)) out[p.jp] = p.kana;
  return out;
}

/** Tira o "(にほんじん)" depois de 日本人: a palavra do curso já ganha a leitura em furigana no cartão. */
export function semLeituraRepetida(texto: string): string {
  let out = texto;
  for (const [jp, kana] of Object.entries(leiturasCitadas(texto))) out = out.split(`${jp} (${kana})`).join(jp);
  return out;
}

/** O texto da troca de leitura, sem leitura repetida, mas nunca sem a leitura do próprio cartão (おお em 大きい). */
export function mudaNoCartao(k: KanjiDaUnidade): string {
  let out = k.muda ?? '';
  for (const [jp, kana] of Object.entries(leiturasCitadas(out))) {
    const sem = out.split(`${jp} (${kana})`).join(jp);
    if (sem.includes(k.leitura)) out = sem;
  }
  return out;
}

/** A palavra como a pessoa consegue ler até a unidade de ordem `ordem`: com kanji, se todos já foram ensinados; senão, em kana. */
export function palavraAte(jp: string, ordem: number): string {
  const ensinados = kanjiAte(ordem);
  return [...jp].every((c) => !/[一-鿿々]/u.test(c) || ensinados.has(c)) ? jp : (palavraDoCurso(jp)?.kana ?? jp);
}

/** Kanji e peças (radicais como 亻): as faixas CJK, por número, para a fonte do site não precisar delas. */
function ehCjk(c: string): boolean {
  const n = c.codePointAt(0) ?? 0;
  return (n >= 0x2e80 && n <= 0x2fdf) || (n >= 0x3400 && n <= 0x9fff) || n === 0x3005;
}

/**
 * A historinha do Kanji em peças (o desenho que virou o kanji), na primeira vez que o kanji
 * aparece no curso. A peça que a pessoa ainda não aprendeu sai do parêntese e fica só o nome dela
 * ("uma árvore (木)" vira "uma árvore"). Se mesmo assim sobrar kanji não ensinado, nada de historinha.
 * Antes a historinha inteira sumia, e 本, 名, 前, 学, 語 e 会 ficavam sem nenhuma.
 */
export function historiaDoKanji(k: KanjiDaUnidade): string | undefined {
  const primeira = UNIDADES.flatMap((u) => u.kanji).find((x) => x.k === k.k);
  if (primeira !== k) return undefined;
  const h = k.historia ?? kanjiPeca(k.k)?.historia;
  if (!h) return undefined;
  const ensinados = kanjiAte((unidadeDoKanji(k)?.ordem ?? 0) - 1);
  const novo = (c: string) => ehCjk(c) && c !== k.k && !ensinados.has(c);
  const limpa = h.replace(/\s*\(([^)]*)\)/g, (todo, dentro: string) => ([...dentro].some(novo) ? '' : todo));
  return [...limpa].some(novo) ? undefined : limpa;
}

/**
 * O cartão do kanji em duas camadas: na frente, a leitura de agora, a historinha e o que muda nesta
 * unidade; em "ver mais", as leituras que a pessoa já viu e as que vêm depois. O aluno do zero
 * achava o cartão carregado demais com tudo junto.
 */
export function textoDoKanji(k: KanjiDaUnidade): { explicacao: string; mais?: string } {
  const partes: string[] = [];
  const mais: string[] = [];
  // A palavra citada ganha furigana pela lista de leituras do cartão (`leiturasCitadas`); a leitura
  // entre parênteses repetia o que a furigana já mostra.
  const comLeitura = (jp: string) => jp;
  if (k.muda) partes.push(mudaNoCartao(k));
  // A leitura fica escrita mesmo com a furigana em cima: ela pode estar desligada nos Ajustes.
  else partes.push(k.em === k.k ? `Sozinho, ${k.k} se lê ${k.leitura}.` : `Em ${comLeitura(k.em)}, ${k.k} se lê ${k.leitura}.`);
  // Separa o que a pessoa já viu do que vem depois. Do que vem depois, a palavra só vai com kanji se
  // todos os kanji dela já foram ensinados; senão, vai em kana (三人 na unidade 1 é さんにん).
  const ordem = unidadeDoKanji(k)?.ordem ?? Number.MAX_SAFE_INTEGER;
  const todas = outrasLeituras(k);
  // "em 人 se lê ひと" não fechava: o kanji sozinho vira "sozinho, 人 se lê ひと".
  const onde = (o: { em: string; leitura: string }) => (o.em === k.k ? `sozinho, ${k.k} se lê ${o.leitura}` : `em ${comLeitura(o.em)} se lê ${o.leitura}`);
  const vistas = todas.filter((o) => o.ordem < ordem).map(onde);
  const agora = todas.filter((o) => o.ordem === ordem).map(onde);
  // Palavra da mesma unidade com o kanji em outra leitura que não tem cartão próprio (一つ, ひとつ,
  // junto do 一 = いち): avisa, senão "sozinho se lê いち" parece a regra toda.
  const citadas = new Set([k.em, ...todas.map((o) => o.em)]);
  const conhecidas = [k.leitura, ...todas.map((o) => o.leitura)];
  const u = unidadeDoKanji(k);
  for (const p of u ? palavrasDa(u) : [])
    if (p.jp.includes(k.k) && !citadas.has(p.jp) && !conhecidas.some((l) => p.kana.includes(l))) {
      citadas.add(p.jp);
      agora.push(`em ${comLeitura(p.jp)}, com outra leitura`);
    }
  const depois = todas
    .filter((o) => o.ordem > ordem)
    .map((o) => `${o.leitura} na ${o.nome}, em ${palavraAte(o.em, ordem) === o.em ? comLeitura(o.em) : palavraAte(o.em, ordem)}`);
  const historia = historiaDoKanji(k);
  if (historia) partes.push(historia);
  if (agora.length > 0) partes.push(`Nesta unidade, também: ${agora.join('; ')}.`);
  if (k.extra) partes.push('Fica fora da lista básica de kanji do curso, mas aparece muito no dia a dia.');
  if (vistas.length > 0) mais.push(`Você já viu: ${vistas.join('; ')}.`);
  if (depois.length > 0) mais.push(`Mais adiante, ${k.k} também se lê ${depois.join('; ')}.`);
  return { explicacao: partes.join(' '), ...(mais.length > 0 ? { mais: mais.join(' ') } : {}) };
}

/** O texto inteiro do cartão, a frente e o "ver mais". */
export function explicacaoDoKanji(k: KanjiDaUnidade): string {
  const t = textoDoKanji(k);
  return [t.explicacao, t.mais].filter(Boolean).join(' ');
}

export function cartaoDoKanji(k: KanjiDaUnidade, unidade: string): ItemNovo {
  const sig = significadoDoKanji(k.k);
  const palavra = palavraDoCurso(k.em);
  const frase = frasePtDoSignificado(sig);
  const falas: Trecho[] = [];
  if (frase) falas.push({ tipo: 'pt', texto: frase });
  if (palavra) falas.push({ tipo: 'pt', texto: FRASES_FIXAS.palavra }, { tipo: 'jp', fala: falaDaPalavra(palavra) });
  return {
    // O mesmo kanji pode entrar duas vezes na unidade, com leituras diferentes (人: じん e ひと).
    chaves: [`curso:${unidade}:${k.k}:${k.leitura}`],
    alvo: { t: 'kanji', c: k.k },
    tipo: 'Kanji',
    grande: k.k,
    // A leitura só vai em cima do kanji quando ele é a palavra sozinho. Em 日本人, 人 é じん, mas
    // sozinho é ひと: じん em cima do 人 grande ensinava errado. A leitura de dentro da palavra fica
    // na explicação e no exemplo, que é o que a fala diz.
    leitura: k.em === k.k ? k.leitura : undefined,
    pt: sig,
    ...textoDoKanji(k),
    leituras: leiturasCitadas(explicacaoDoKanji(k)),
    exemplo: palavra && palavra.jp !== k.k ? { jp: palavra.jp, kana: palavra.kana, pt: palavra.pt } : undefined,
    falas,
  };
}

/** A palavra que é um kanji sozinho, com a mesma leitura (一, いち): um cartão só, com o que o do kanji dizia. */
export function cartaoDaPalavraComKanji(base: ItemNovo, k: KanjiDaUnidade, unidade: string): ItemNovo {
  const doKanji = cartaoDoKanji(k, unidade);
  return {
    ...base,
    chaves: [...base.chaves, ...doKanji.chaves],
    tipo: 'Palavra e kanji',
    explicacao: [base.explicacao, doKanji.explicacao].filter(Boolean).join(' '),
    ...(doKanji.mais ? { mais: doKanji.mais } : {}),
    leituras: { ...base.leituras, ...doKanji.leituras },
  };
}

/**
 * O cartão do ponto de gramática: o padrão, a regra e um exemplo feito só com o que já foi
 * ensinado (curso/exemplos.ts), falado em japonês.
 */
export function cartaoDoPonto(id: string, unidade: string): ItemNovo {
  const { grande, pt: doNivel } = partesDoPonto(id);
  const regra = REGRAS[id];
  const pt = regra?.pt ?? doNivel;
  const ficha = FICHA_DA_GRAMATICA[id];
  const [ex] = exemplosDoPonto(id);
  const tabela = tabelaDoPonto(id);
  return {
    chaves: [`curso:${unidade}:gramatica:${id}`],
    alvo: { t: 'gramatica', id: ficha ?? id },
    tipo: 'Gramática',
    grande,
    // Sem explicação separada ("A は B です"), o padrão já diz tudo: nada repetido embaixo.
    pt,
    explicacao: regra?.regra,
    ...(ex ? { exemplo: { jp: ex.jp, kana: ex.kana, pt: ex.nota ? `${ex.pt} ${ex.nota}` : ex.pt } } : {}),
    ...(tabela ? { tabela: { como: tabela.como, colunas: tabela.colunas, linhas: tabela.linhas.map((l) => ({ rotulo: NOME_DO_TIPO[l.palavra.tipo], formas: l.formas })) } } : {}),
    falas: ex ? [{ tipo: 'jp', fala: { texto: ex.jp, voz: 'frase', kana: ex.kana } }] : [],
  };
}

/** Tudo o que os cartões do curso falam, para gravar. */
export function falasDoCurso(): { jp: { fala: FalaJp; palavra: Palavra; origem: string }[]; pt: string[] } {
  const jp: { fala: FalaJp; palavra: Palavra; origem: string }[] = [];
  const pt = new Set<string>();
  const add = (t: Trecho, palavra?: Palavra, origem = '') => {
    if (t.tipo === 'pt') pt.add(t.texto);
    else if (t.tipo === 'jp' && palavra && !jp.some((x) => x.fala.texto === t.fala.texto)) jp.push({ fala: t.fala, palavra, origem });
  };
  for (const u of UNIDADES) {
    for (const p of palavrasDa(u)) for (const t of cartaoDaPalavra(p).falas) add(t, p, `curso/${u.id}`);
    for (const k of u.kanji) for (const t of cartaoDoKanji(k, u.id).falas) add(t, palavraDoCurso(k.em), `curso/${u.id}`);
  }
  return { jp, pt: [...pt] };
}
