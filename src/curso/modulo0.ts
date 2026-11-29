/**
 * Módulo 0: kana e sons (docs/curso.md, "Níveis"). Onze lições antes do A1, com os mesmos kana,
 * desenhos e cartas do Kana em imagens (content/kana.ts). Cada lição é uma sequência de lotes
 * (3 a 6 kana): o kana é apresentado e depois treinado, ouvindo e lendo. O módulo é recomendado,
 * não obrigatório: quem já lê kana vai direto para o A1.
 *
 * A ordem é a dos lotes do Kana em imagens, com duas mudanças: os kana pequenos (っ, ゃ, ゅ, ょ e,
 * no katakana, o ー) vêm num lote só deles antes dos combinados, que são feitos com eles; e a vogal
 * longa ganha um cartão. O exemplo de cada kana é uma palavra do curso escrita só com kana que a
 * pessoa já viu (o do Kana em imagens, 朝 para あ, trazia kanji e kana ainda não vistos).
 *
 * Aqui só a lógica; a tela está em ModuloZero.tsx.
 */
import { palavrasDa, UNIDADES } from '../content/curso';
import { FRASES_FIXAS } from '../content/aprofundar/fichas';
import { itemNovoDe, type ItemNovo } from '../content/ensino';
import { KANA_IMAGENS, kanaDaPalavra, kanaItem, LOTES, type KanaItem } from '../content/kana';
import { kanaToRomaji } from '../core/kana';
import { shuffle, type Rng } from '../core/rng';

export interface LoteDoModulo {
  id: string;
  /** ids dos kana. */
  ids: readonly string[];
  /** Antes dos kana, o cartão da vogal longa. */
  longo?: true;
}

export interface LicaoKana {
  id: string;
  titulo: string;
  /** O que a lição explica antes dos kana (sons que o desenho não mostra). */
  intro: string;
  /** ids dos lotes (LOTES_DO_MODULO). */
  lotes: readonly string[];
}

const doKanaEmImagens = (id: string): LoteDoModulo => {
  const l = LOTES.find((x) => x.id === id);
  if (!l) throw new Error(`lote ${id} não existe`);
  return { id, ids: l.ids };
};
const dosChars = (id: string, chars: string, longo?: true): LoteDoModulo => ({ id, ids: kanaDaPalavra(chars).map((k) => k.id), ...(longo ? { longo } : {}) });
const serie = (pref: string, de: number, ate: number) => Array.from({ length: ate - de + 1 }, (_, i) => `${pref}${de + i}`);

/** Todos os lotes do módulo, na ordem (o progresso conta lotes feitos). */
export const LOTES_DO_MODULO: readonly LoteDoModulo[] = [
  ...serie('h', 1, 9).map(doKanaEmImagens),
  ...serie('hd', 1, 5).map(doKanaEmImagens),
  dosChars('hp', 'っゃゅょ', true),
  ...serie('hy', 1, 5).map(doKanaEmImagens),
  dosChars('hy6', 'ぴゃぴゅぴょ'),
  ...serie('k', 1, 9).map(doKanaEmImagens),
  ...serie('kd', 1, 5).map(doKanaEmImagens),
  dosChars('kp', 'ッャュョー'),
  ...serie('ky', 1, 5).map(doKanaEmImagens),
  dosChars('ky6', 'ピャピュピョ'),
  ...serie('ke', 1, 4).map(doKanaEmImagens),
];

export const LICOES_KANA: readonly LicaoKana[] = [
  {
    id: 'm0-1',
    titulo: 'Hiragana: as vogais e as linhas do K e do S',
    intro: 'O hiragana é a escrita básica do japonês. Cada letra é uma sílaba. Comece pelas cinco vogais, que soam como em português.',
    lotes: serie('h', 1, 3),
  },
  {
    id: 'm0-2',
    titulo: 'Hiragana: as linhas do T, N e H',
    intro: 'Atenção a três sons que não seguem a linha: し é shi, ち é chi e つ é tsu. O ふ fica entre o f e o h.',
    lotes: serie('h', 4, 6),
  },
  {
    id: 'm0-3',
    titulo: 'Hiragana: as linhas do M, Y, R, W e o ん',
    intro: 'O R japonês é um toque rápido da língua, como o r de "caro". O ん é o único som que é só consoante.',
    lotes: serie('h', 7, 9),
  },
  {
    id: 'm0-4',
    titulo: 'Hiragana: tenten e maru',
    intro: 'Dois tracinhos (tenten) deixam o som sonoro, com a garganta vibrando: か vira が, さ vira ざ. A bolinha (maru) faz o P: は vira ぱ. O desenho é o mesmo de antes, só com a marca.',
    lotes: serie('hd', 1, 5),
  },
  {
    id: 'm0-5',
    titulo: 'Hiragana: pequenos, combinados e sons longos',
    intro:
      'Primeiro os kana pequenos. O つ pequeno (っ) é uma pausa curta antes da consoante, como em きって. O や, ゆ e よ pequenos se juntam com a letra de antes: き e ゃ são きゃ, uma sílaba só. Depois, a vogal longa: ela dura o dobro, e muda o sentido da palavra.',
    lotes: ['hp', ...serie('hy', 1, 6)],
  },
  {
    id: 'm0-6',
    titulo: 'Katakana: as vogais e as linhas do K e do S',
    intro: 'O katakana tem os mesmos sons do hiragana, com outro desenho, mais reto. É usado nas palavras que vieram de fora, como café e televisão.',
    lotes: serie('k', 1, 3),
  },
  {
    id: 'm0-7',
    titulo: 'Katakana: as linhas do T, N e H',
    intro: 'Os mesmos sons do hiragana: シ é shi, チ é chi, ツ é tsu. Cuidado com シ e ツ, e com ソ e ン: o jeito do traço é que muda.',
    lotes: serie('k', 4, 6),
  },
  {
    id: 'm0-8',
    titulo: 'Katakana: as linhas do M, Y, R, W e o ン',
    intro: 'Fechando o katakana básico. O ヲ quase não aparece: ele existe, mas as palavras de fora não usam.',
    lotes: serie('k', 7, 9),
  },
  {
    id: 'm0-9',
    titulo: 'Katakana: tenten e maru',
    intro: 'As mesmas marcas do hiragana: カ vira ガ, ハ vira パ.',
    lotes: serie('kd', 1, 5),
  },
  {
    id: 'm0-10',
    titulo: 'Katakana: pequenos, combinados e o traço longo',
    intro: 'Os pequenos funcionam como no hiragana: ッ é a pausa, ャ, ュ e ョ se juntam com a letra de antes. No katakana, a vogal longa é um traço: ー, como em コーヒー.',
    lotes: ['kp', ...serie('ky', 1, 6)],
  },
  {
    id: 'm0-11',
    titulo: 'Katakana: sons de fora',
    intro: 'Para sons que o japonês não tinha, como fa e ti, usa-se uma vogal pequena depois: ファ, ティ.',
    lotes: serie('ke', 1, 4),
  },
];

/** A posição do lote no módulo. */
export const posicaoDoLote = (id: string): number => LOTES_DO_MODULO.findIndex((l) => l.id === id);

export const kanaDoLote = (lote: LoteDoModulo): KanaItem[] => lote.ids.map(kanaItem);

/** Os kana já apresentados até o lote (inclusive), na ordem do módulo. */
export function kanaAte(posicao: number): KanaItem[] {
  return LOTES_DO_MODULO.slice(0, posicao + 1).flatMap(kanaDoLote);
}

/** Os kana que a lição ensina, de todos os lotes dela. */
export function kanaDaLicao(licao: LicaoKana): KanaItem[] {
  return licao.lotes.flatMap((id) => kanaDoLote(LOTES_DO_MODULO[posicaoDoLote(id)] as LoteDoModulo));
}

/* ───────── Exemplos e o cartão da vogal longa ───────── */

/**
 * As palavras dos exemplos: as do curso, na ordem em que ele as ensina, e depois os exemplos do Kana
 * em imagens escritos só em kana (o katakana do curso tem poucas palavras curtas). Todas têm voz.
 */
const PALAVRAS_DOS_EXEMPLOS: readonly { kana: string; pt: string }[] = [
  ...UNIDADES.flatMap((u) => palavrasDa(u)),
  ...KANA_IMAGENS.filter((k) => k.exemplo.jp === k.exemplo.kana).map((k) => k.exemplo),
];

/**
 * O exemplo do kana no Módulo 0: a palavra mais curta (a que vem antes, no empate) que tem
 * o kana e só usa kana já vistos. Escrita em kana: o kanji ainda não foi ensinado. Sem nenhuma, fica
 * sem exemplo (melhor que mostrar letra que a pessoa não conhece). Fica de fora a palavra cujo sentido
 * é uma descrição entre parênteses, como os contadores.
 */
export function exemploDoKana(k: KanaItem, vistos: readonly KanaItem[]): { jp: string; kana: string; pt: string } | undefined {
  const letras = new Set(vistos.flatMap((x) => [...x.char]));
  let melhor: { jp: string; kana: string; pt: string } | undefined;
  for (const p of PALAVRAS_DOS_EXEMPLOS) {
    const w = p.kana;
    if (p.pt.startsWith('(')) continue; // "(contador de ...)" não diz nada a quem começa
    if (!w.includes(k.char) || [...w].length < 2 || ![...w].every((c) => letras.has(c))) continue;
    if (!melhor || [...w].length < [...melhor.kana].length) melhor = { jp: w, kana: w, pt: p.pt };
  }
  return melhor;
}

/**
 * O cartão da vogal longa: o kana não mostra, mas o som dura o dobro e troca o sentido
 * (おばさん é tia; おばあさん, avó).
 */
export function cartaoDaVogalLonga(): ItemNovo {
  const fala = (kana: string) => ({ tipo: 'jp' as const, fala: { texto: kana, voz: 'palavra' as const, kana } });
  return {
    chaves: ['m0:vogal-longa'],
    alvo: { t: 'palavra', id: 'w:おばあさん' },
    tipo: 'Som longo',
    grande: 'おばあさん',
    pt: 'avó: o あ dura o dobro',
    explicacao:
      'A vogal longa dura o tempo de duas letras, e isso muda a palavra: おばさん é tia, おばあさん é avó; おじさん é tio, おじいさん é avô. No hiragana, o som longo se escreve com mais uma vogal. O お longo quase sempre vem escrito おう (ありがとう) e o え longo, えい (せんせい). Algumas palavras usam おお e ええ: おおきい, とおい, おねえさん.',
    exemplo: { jp: 'おばさん', kana: 'おばさん', pt: 'tia: o あ é curto' },
    falas: [fala('おばあさん'), fala('おばさん'), fala('おじいさん'), fala('おじさん')],
  };
}

/**
 * Os cartões do lote: a vogal longa (no lote dela) e cada kana, com o exemplo trocado por uma
 * palavra só de kana já vistos. A fala do exemplo é a última do cartão (FRASES_FIXAS.exemplo e a
 * palavra): sai a antiga, entra a nova, ou nenhuma.
 */
export function itensDoLote(posicao: number): ItemNovo[] {
  const lote = LOTES_DO_MODULO[posicao];
  if (!lote) return [];
  // O exemplo de cada kana só usa os de lotes anteriores e os que vieram antes dele no lote: o あ não
  // pode ter あお de exemplo, porque o お só aparece quatro cartões depois.
  const antes = posicao > 0 ? kanaAte(posicao - 1) : [];
  const doLote = kanaDoLote(lote);
  const kana = doLote.flatMap((k: KanaItem, i): ItemNovo[] => {
    const item = itemNovoDe(k.carta);
    if (!item) return [];
    const ex = exemploDoKana(k, [...antes, ...doLote.slice(0, i + 1)]);
    const n = item.falas.findIndex((t) => t.tipo === 'pt' && t.texto === FRASES_FIXAS.exemplo);
    const falas = n >= 0 ? item.falas.slice(0, n) : item.falas;
    return [
      {
        ...item,
        exemplo: ex,
        falas: ex ? [...falas, { tipo: 'pt', texto: FRASES_FIXAS.exemplo }, { tipo: 'jp', fala: { texto: ex.kana, voz: 'palavra', kana: ex.kana } }] : falas,
      },
    ];
  });
  return lote.longo ? [cartaoDaVogalLonga(), ...kana] : kana;
}

/* ───────── Progresso de quem fez o módulo na ordem antiga ───────── */

/**
 * Sobe quando a ordem dos lotes do módulo muda. 2: os pequenos antes dos combinados e as lições
 * menores. Antes, o módulo seguia os lotes do Kana em imagens um a um.
 */
export const VERSAO_DO_MODULO0 = 2;

/**
 * Quantos lotes da ordem nova a pessoa já fez, sabendo quantos fez na antiga: os primeiros lotes
 * cujos kana ela já viu. Pode rever um lote, nunca pular um kana.
 */
export function migrarModulo0(feitosNaOrdemAntiga: number): number {
  const vistos = new Set(LOTES.slice(0, feitosNaOrdemAntiga).flatMap((l) => l.ids));
  let n = 0;
  while (n < LOTES_DO_MODULO.length && (LOTES_DO_MODULO[n] as LoteDoModulo).ids.every((id) => vistos.has(id))) n++;
  return n;
}

/** Kana que soa sozinho (っ e ー não: a voz fala o exemplo, e a pergunta de ouvir não serve). */
const soaSozinho = (k: KanaItem) => k.fala === k.char;

export interface PerguntaKana {
  modo: 'ouvir' | 'ler';
  kana: KanaItem;
  /** Ouvir: os kana; ler: os romaji. */
  opcoes: string[];
  certa: string;
}

/**
 * O treino do lote: cada kana dele duas vezes, uma ouvindo (escolhe o kana) e outra lendo (escolhe o
 * romaji). As opções erradas só vêm de kana já apresentados no módulo, de preferência do próprio lote,
 * e nunca têm o mesmo som. O aluno do zero acertava por eliminação: cada kana caía uma vez só (no fim
 * sobrava o que ainda não tinha caído) e as erradas eram de outra linha, fáceis de descartar.
 */
export function perguntasDoLote(posicao: number, rng: Rng): PerguntaKana[] {
  const lote = LOTES_DO_MODULO[posicao];
  if (lote === undefined) return [];
  return perguntasDosKana(kanaDoLote(lote), kanaAte(posicao), rng, 2);
}

/** "(pausa)", "(ya pequeno)": romaji que é descrição; entre as opções, só junto de outros iguais. */
const descrito = (k: KanaItem) => k.romaji.startsWith('(');

/**
 * O retorno da resposta. Kana que não tem som próprio (っ, ゃ, ー) não "soa" nada: o texto dele diz
 * como funciona. Antes saía "Soa: gruda na letra de antes", que o aluno do zero achou quebrado.
 */
export function retornoDoKana(k: KanaItem, certa: boolean): string {
  const inicio = certa ? 'Isso.' : `É ${k.char}, ${k.romaji}.`;
  if (!k.soa) return inicio;
  return `${inicio} ${descrito(k) ? 'Como funciona' : 'Soa'}: ${k.soa}.`;
}

/**
 * Perguntas para cada kana de `kanas` (`vezes` = 2: uma ouvindo, outra lendo), com as opções
 * erradas tiradas de `vistos`, primeiro as de `kanas`. A mesma letra nunca cai duas vezes seguidas.
 */
export function perguntasDosKana(kanas: readonly KanaItem[], vistos: readonly KanaItem[], rng: Rng, vezes: 1 | 2 = 1): PerguntaKana[] {
  const pedidos: { k: KanaItem; modo: PerguntaKana['modo'] }[] = [];
  shuffle(rng, kanas).forEach((k, i) => {
    if (vezes === 2) {
      if (soaSozinho(k)) pedidos.push({ k, modo: 'ouvir' });
      pedidos.push({ k, modo: 'ler' });
    } else pedidos.push({ k, modo: soaSozinho(k) && i % 2 === 0 ? 'ouvir' : 'ler' });
  });
  const doGrupo = new Set(kanas.map((k) => k.id));
  const perguntas = pedidos.flatMap(({ k, modo }): PerguntaKana[] => {
    const serve = (x: KanaItem) => x.id !== k.id && x.romaji !== k.romaji && (modo === 'ler' ? descrito(x) === descrito(k) : soaSozinho(x));
    const outros = [...shuffle(rng, vistos.filter((x) => serve(x) && doGrupo.has(x.id))), ...shuffle(rng, vistos.filter((x) => serve(x) && !doGrupo.has(x.id)))];
    const vale = (x: KanaItem) => (modo === 'ouvir' ? x.char : x.romaji);
    const erradas = [...new Set(outros.map(vale))].slice(0, 3);
    if (erradas.length < 2) return [];
    return [{ modo, kana: k, opcoes: shuffle(rng, [vale(k), ...erradas]), certa: vale(k) }];
  });
  return semRepetirSeguido(shuffle(rng, perguntas));
}

/**
 * Reordena para a mesma letra não cair duas vezes seguidas (quando dá): a cada passo, entre as letras
 * diferentes da anterior, vai a que mais tem pergunta sobrando (senão o fim ficava com のの).
 */
function semRepetirSeguido(ps: PerguntaKana[]): PerguntaKana[] {
  const out: PerguntaKana[] = [];
  const resto = [...ps];
  const sobram = (id: string) => resto.filter((p) => p.kana.id === id).length;
  while (resto.length > 0) {
    const anterior = out[out.length - 1]?.kana.id;
    let m = -1;
    for (let i = 0; i < resto.length; i++) if (resto[i]!.kana.id !== anterior && (m < 0 || sobram(resto[i]!.kana.id) > sobram(resto[m]!.kana.id))) m = i;
    out.push(...resto.splice(m < 0 ? 0 : m, 1));
  }
  return out;
}

/** Os kana que a pessoa já viu no módulo (os lotes feitos). */
export function kanaFeitos(feitos: number): KanaItem[] {
  return feitos > 0 ? kanaAte(Math.min(feitos, LOTES_DO_MODULO.length) - 1) : [];
}

/**
 * A lição de kana que o "Continuar" abre: a do próximo lote, enquanto o módulo não acabou. Sai do
 * caminho só quando a pessoa diz que já lê kana (`pulouKana`), passa no teste do módulo ou já
 * passou numa prova de unidade. Antes bastava abrir a unidade 1 uma vez, por curiosidade, para o
 * Enter largar o módulo com 1 de 11 lições feitas (o aluno do zero caiu nisso).
 */
export function licaoKanaPendente(save: {
  modulo0?: number;
  pulouKana?: true;
  testeKana?: number;
  provas?: Readonly<Record<string, { aprovada: boolean }>>;
}): LicaoKana | undefined {
  const feitos = save.modulo0 ?? 0;
  if (feitos >= LOTES_DO_MODULO.length || save.pulouKana || (save.testeKana ?? 0) >= TESTE_KANA.passa) return undefined;
  if (Object.values(save.provas ?? {}).some((p) => p.aprovada)) return undefined;
  return licaoDaPosicao(feitos);
}

/** A lição está pela metade: algum lote dela feito, mas não todos. */
export function licaoPelaMetade(licao: LicaoKana, feitos: number): boolean {
  const posicoes = licao.lotes.map(posicaoDoLote);
  return posicoes.some((p) => p < feitos) && posicoes.some((p) => p >= feitos);
}

/** Em que lição está um lote do módulo. */
export function licaoDaPosicao(posicao: number): LicaoKana | undefined {
  const lote = LOTES_DO_MODULO[posicao];
  return LICOES_KANA.find((l) => lote !== undefined && l.lotes.includes(lote.id));
}

/** Onde a lição começa: o primeiro lote dela ainda não feito (ou o começo, se já foi toda feita). */
export function inicioDaLicao(licao: LicaoKana, feitos: number): number {
  const posicoes = licao.lotes.map(posicaoDoLote);
  return posicoes.find((p) => p >= feitos) ?? (posicoes[0] as number);
}

/* ───────── Ler palavras inteiras e o teste do módulo ───────── */

/** Uma palavra do curso para ler em kana: a pessoa escolhe o romaji; depois ouve e vê o sentido. */
export interface PerguntaPalavra {
  kana: string;
  pt: string;
  certa: string;
  opcoes: string[];
}

/**
 * Palavras do curso (uma por kana), de 2 a 6 letras, para ler no Módulo 0. Fica de fora a de sentido
 * que é só descrição entre parênteses ("(contador de livros)"), que não diz nada a quem começa.
 */
const PALAVRAS_DO_CURSO = (() => {
  const porKana = new Map<string, string>();
  for (const p of UNIDADES.flatMap(palavrasDa)) {
    const n = [...p.kana].length;
    if (!porKana.has(p.kana) && n >= 2 && n <= 6 && !p.pt.startsWith('(')) porKana.set(p.kana, p.pt);
  }
  return [...porKana].map(([kana, pt]) => ({ kana, pt }));
})();

/**
 * As palavras escritas só com os kana `vistos` e com pelo menos um dos `novos` (a leitura treina o
 * que a lição acabou de ensinar). O aluno do zero notou que o módulo nunca pedia uma palavra inteira.
 */
export function palavrasParaLer(vistos: readonly KanaItem[], novos: readonly KanaItem[] = vistos): { kana: string; pt: string }[] {
  const ja = new Set(vistos.map((k) => k.char));
  const dosNovos = new Set(novos.map((k) => k.char));
  return PALAVRAS_DO_CURSO.filter((p) => {
    const partes = emKanaDoModulo(p.kana);
    return partes !== null && partes.every((c) => ja.has(c)) && partes.some((c) => dosNovos.has(c));
  });
}

/**
 * A palavra dividida nos kana do módulo, o mais longo primeiro: きゃく é きゃ + く, e não き + ゃ + く.
 * Contando letra por letra, きゃ valia como き, e o "Ler palavras" dos combinados e dos sons de fora
 * quase nunca trazia o som da lição (o aluno do zero, terceira rodada). Null se tem algo fora do módulo.
 */
export function emKanaDoModulo(palavra: string): string[] | null {
  const letras = [...palavra];
  const out: string[] = [];
  for (let i = 0; i < letras.length; ) {
    const dois = letras.slice(i, i + 2).join('');
    if (letras.length - i >= 2 && TODOS_OS_KANA.has(dois)) {
      out.push(dois);
      i += 2;
    } else if (TODOS_OS_KANA.has(letras[i]!)) out.push(letras[i++]!);
    else return null;
  }
  return out;
}

const TODOS_OS_KANA = new Set(LOTES_DO_MODULO.flatMap(kanaDoLote).map((k) => k.char));

export function perguntasDePalavras(vistos: readonly KanaItem[], novos: readonly KanaItem[], n: number, rng: Rng): PerguntaPalavra[] {
  const todas = palavrasParaLer(vistos, novos);
  const romaji = (k: string) => kanaToRomaji(k);
  return shuffle(rng, todas)
    .slice(0, n)
    .flatMap((p): PerguntaPalavra[] => {
      const certa = romaji(p.kana);
      // As erradas: palavras de tamanho parecido, com outro som. Primeiro as do mesmo número de letras
      // no romaji: com いい entre "asa" e "kaesu", dava para acertar contando as letras.
      const perto = shuffle(rng, palavrasParaLer(vistos).filter((x) => Math.abs([...x.kana].length - [...p.kana].length) <= 1 && romaji(x.kana) !== certa));
      const dif = (x: { kana: string }) => Math.abs(romaji(x.kana).length - certa.length);
      perto.sort((a, b) => Math.min(dif(a), 2) - Math.min(dif(b), 2));
      const erradas = [...new Set(perto.map((x) => romaji(x.kana)))].slice(0, 2);
      if (erradas.length < 2) return [];
      return [{ kana: p.kana, pt: p.pt, certa, opcoes: shuffle(rng, [certa, ...erradas]) }];
    });
}

/** Palavras lidas no fim de cada lição. */
export const PALAVRAS_POR_LICAO = 4;

/**
 * As palavras do fim da lição: só com os kana vistos até ela, e algum desta lição. Quando o curso
 * não tem palavras bastantes com os kana novos (as vogais e o K e o S do katakana não escrevem
 * palavra nenhuma do curso), completa com palavras de revisão, dos kana já vistos.
 */
export function palavrasDaLicao(licao: LicaoKana, rng: Rng): PerguntaPalavra[] {
  const ultimo = Math.max(...licao.lotes.map(posicaoDoLote));
  const vistos = kanaAte(ultimo);
  const novos = kanaDaLicao(licao);
  const comNovos = perguntasDePalavras(vistos, novos, PALAVRAS_POR_LICAO, rng);
  if (comNovos.length >= PALAVRAS_POR_LICAO) return comNovos;
  const revisao = perguntasDePalavras(vistos, vistos, PALAVRAS_POR_LICAO * 2, rng).filter((p) => !comNovos.some((x) => x.kana === p.kana));
  return [...comNovos, ...revisao].slice(0, PALAVRAS_POR_LICAO);
}

/** O teste do módulo: kana de todas as lições e palavras inteiras. Passa com 80%, como as provas. */
export const TESTE_KANA = { kana: 16, palavras: 6, passa: 0.8 } as const;

export type QuestaoDoTeste = { tipo: 'kana'; p: PerguntaKana } | { tipo: 'palavra'; p: PerguntaPalavra };

export function testeDoModulo(rng: Rng): QuestaoDoTeste[] {
  const todos = kanaAte(LOTES_DO_MODULO.length - 1);
  const kana = perguntasDosKana(shuffle(rng, todos).slice(0, TESTE_KANA.kana), todos, rng).map((p): QuestaoDoTeste => ({ tipo: 'kana', p }));
  const palavras = perguntasDePalavras(todos, todos, TESTE_KANA.palavras, rng).map((p): QuestaoDoTeste => ({ tipo: 'palavra', p }));
  return shuffle(rng, [...kana, ...palavras]);
}
