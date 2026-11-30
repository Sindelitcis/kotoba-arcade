/**
 * O que o curso já ensinou, para o fliperama inteiro. Sem isso, com o progresso zerado, o Memória
 * mostrava 本 com 日本の車です antes de qualquer aula (auditoria de 29/11/2026, C9).
 *
 * O critério é o mesmo do "Treinar num jogo" da unidade (`praticar.ts`): palavras `w:`, kanji `k:` e
 * pontos de gramática, só que somando tudo o que já passou, na ordem do curso:
 *
 * - unidade aprovada (pela prova, pela prova direta ou pelo nivelamento): tudo dela, menos os kanji
 *   quando foi pulada sem eles (`semKanji`);
 * - unidade em andamento: só o que as partes feitas apresentaram;
 * - kana: os lotes feitos do Módulo 0, ou todos quando a pessoa já lê kana (pulou, passou no teste
 *   ou já passou numa prova).
 *
 * Enquanto o curso não termina, cada jogo do fliperama abre com esse recorte. Quando ainda não há o bastante para um jogo, ele
 * não abre: a tela diz o que falta e leva de volta ao curso (`AindaNoCurso`).
 */
import { KANJI } from '../content';
import { palavrasDa, UNIDADES, type Unidade } from '../content/curso';
import { KANA_IMAGENS } from '../content/kana';
import type { Foco } from '../core/foco';
import { COURSE } from '../games/gramatica/pontos';
import { FIGURAS_MEMORIA } from '../games/memoria/engine';
import { SCENES } from '../games/aventura/cenas';
import { sceneWords } from '../games/aventura/engine';
import { LUGARES } from '../games/cena/lugares';
import { ETAPAS, palavrasDaCena, type Etapa } from '../games/cena/engine';
import { cenaDaUnidade, idDaCena } from './conversa-da-unidade';
import { kanaFeitos, licaoKanaPendente } from './modulo0';
import { blocosDa, kanjiDoBloco, venceu, type CursoSave } from './motor';

export interface Ensinado {
  palavras: Set<string>;
  kanji: Set<string>;
  pontos: Set<string>;
  /** Ids de kana (a:あ, ak:ア). */
  kana: Set<string>;
  /** Unidades com todas as partes feitas ou aprovadas, na ordem. */
  completas: Unidade[];
}

export function ensinado(save: CursoSave): Ensinado {
  const out: Ensinado = { palavras: new Set(), kanji: new Set(), pontos: new Set(), kana: new Set(), completas: [] };
  for (const u of UNIDADES) {
    const blocos = blocosDa(u);
    const aprovada = venceu(save, u.id);
    const feitos = aprovada ? blocos.length : Math.min(save.feitos[u.id] ?? 0, blocos.length);
    if (aprovada || feitos >= blocos.length || (save.concluidas[u.id] ?? 0) > 0) out.completas.push(u);
    if (aprovada) {
      for (const p of palavrasDa(u)) out.palavras.add(`w:${p.jp}`);
      if (!(save.semKanji ?? []).includes(u.id)) for (const k of u.kanji) out.kanji.add(`k:${k.k}`);
      for (const g of u.gramatica) out.pontos.add(g);
      continue;
    }
    for (const b of blocos.slice(0, feitos)) {
      if (b.tipo === 'palavras') for (const p of b.palavras) out.palavras.add(`w:${p.jp}`);
      for (const k of kanjiDoBloco(b)) out.kanji.add(`k:${k.k}`);
      if (b.tipo === 'gramatica') for (const g of b.pontos) out.pontos.add(g);
    }
  }
  const kana = licaoKanaPendente(save) ? kanaFeitos(save.modulo0 ?? 0) : KANA_IMAGENS;
  for (const k of kana) out.kana.add(k.id);
  return out;
}

/** O curso inteiro aprovado: aí o fliperama fica livre, com todo o conteúdo dos jogos. */
export function cursoTerminado(save: CursoSave): boolean {
  return UNIDADES.every((u) => venceu(save, u.id));
}

/** Os jogos do fliperama que passam pelo recorte. */
export type JogoDoFliperama = 'kanjimon' | 'kanabeat' | 'roguelike' | 'aventura' | 'conversa' | 'gramatica' | 'pecas' | 'kanaimagens' | 'memoria' | 'cena';

export const JOGOS_DO_FLIPERAMA: readonly JogoDoFliperama[] = ['kanjimon', 'kanabeat', 'roguelike', 'aventura', 'conversa', 'gramatica', 'pecas', 'kanaimagens', 'memoria', 'cena'];

export const ehJogoDoFliperama = (tela: string): tela is JogoDoFliperama => (JOGOS_DO_FLIPERAMA as readonly string[]).includes(tela);

const KANJI_DO_JOGO = new Set(KANJI.map((k) => k.id));
const FIGURAS = FIGURAS_MEMORIA.map((f) => f.word.id);
const PONTOS = new Set(COURSE.points.map((p) => p.id));

/** O mínimo para o jogo valer a pena (o mesmo do "Treinar num jogo", mais o dos jogos de cena). */
export const MINIMO_NO_FLIPERAMA: Readonly<Record<JogoDoFliperama, number>> = {
  kanjimon: 3,
  kanabeat: 4,
  roguelike: 6,
  aventura: 1,
  conversa: 1,
  gramatica: 1,
  pecas: 3,
  kanaimagens: 5,
  memoria: 4,
  cena: 1,
};

/**
 * A Aventura e a Cena Viva trazem vocabulário de lugar de verdade, além do curso (a konbini tem
 * おでん e カップラーメン). Exigir tudo ensinado deixaria esses jogos trancados para sempre; então
 * cada cena ou lugar abre quando o curso já ensinou pelo menos esta fração das palavras dele, e o
 * próprio jogo apresenta o resto antes de pedir (ensinar antes de cobrar, core/ensino.ts).
 */
export const FRACAO_DA_CENA = 0.5;

const fracao = (ids: readonly string[], e: Ensinado): number => (ids.length === 0 ? 0 : ids.filter((w) => e.palavras.has(w)).length / ids.length);

/** As cenas da Aventura com pelo menos metade das palavras já ensinadas. */
export function cenasEnsinadas(e: Ensinado): string[] {
  return SCENES.filter((s) => fracao(sceneWords(s), e) >= FRACAO_DA_CENA).map((s) => s.id);
}

/** Os lugares da Cena Viva com pelo menos metade das palavras da primeira etapa já ensinadas. */
export function lugaresEnsinados(e: Ensinado): string[] {
  return LUGARES.filter((l) => fracao(palavrasDaCena(l, [ETAPAS[0]]).map((w) => w.id), e) >= FRACAO_DA_CENA).map((l) => l.id);
}

/**
 * O ponto de gramática do curso que cada etapa da Cena Viva usa. A etapa só entra na rodada depois
 * que o curso ensinou todos eles: "Onde está?" pede どこ, "Cores" e "Grande e pequeno" pedem os
 * adjetivos em い, "Quem está fazendo" pede a forma ている, e assim por diante.
 */
export const PONTOS_DA_ETAPA: Readonly<Record<Etapa, readonly string[]>> = {
  nome: ['desu'],
  achar: ['doko'],
  cor: ['adj-i'],
  tamanho: ['adj-i'],
  lugar: ['posicao-no'],
  contar: ['numeros', 'contador-nin'],
  acao: ['te-imasu'],
  denso: ['posicao-no', 'ichiban'],
  descrever: ['aru-iru', 'posicao-no'],
};

/** As etapas da Cena Viva cujos pontos de gramática o curso já ensinou. */
export function etapasEnsinadas(e: Ensinado): Etapa[] {
  return ETAPAS.filter((et) => PONTOS_DA_ETAPA[et].every((p) => e.pontos.has(p)));
}

/**
 * Pontos do Kumitate com outro nome no curso: o curso ensina "te-forma", o Kumitate treina "te".
 * Os outros (wa, no, mo, masu, wo, tai) têm o mesmo nome nos dois.
 */
export const KUMITATE_NO_CURSO: Readonly<Record<string, readonly string[]>> = {
  mashita: ['masu-negativo-passado'],
  ni: ['ni-tempo', 'he-ni-destino'],
  de: ['de-lugar', 'de-meio'],
  to: ['to-ya'],
  ga: ['ga-sujeito'],
  te: ['te-forma'],
  teiru: ['te-imasu'],
  nai: ['nai-kei'],
  ta: ['ta-kei'],
};

/** Os pontos do Kumitate que o curso já ensinou, com o nome que o Kumitate usa. */
export function pontosDoKumitate(e: Ensinado): string[] {
  return [...PONTOS].filter((p) => e.pontos.has(p) || (KUMITATE_NO_CURSO[p] ?? []).some((c) => e.pontos.has(c)));
}

export interface Recorte {
  /** Quantos itens do curso este jogo tem para usar. */
  tem: number;
  precisa: number;
  /** O que o jogo usa, em português ("palavras com figura"). */
  oque: string;
  foco: Foco;
}

const TITULO = 'O que o curso já ensinou';

/** O recorte do jogo: o foco que ele vai usar e se dá para abrir. */
export function recorteDoJogo(tela: JogoDoFliperama, save: CursoSave): Recorte {
  const e = ensinado(save);
  const precisa = MINIMO_NO_FLIPERAMA[tela];
  const base = { titulo: TITULO, ensinado: true as const };
  const palavras = [...e.palavras];
  const kanji = [...e.kanji].filter((k) => KANJI_DO_JOGO.has(k));
  const kana = [...e.kana];
  switch (tela) {
    case 'memoria': {
      const com = FIGURAS.filter((id) => e.palavras.has(id));
      return { tem: com.length, precisa, oque: 'palavras com figura', foco: { ...base, palavras: com } };
    }
    case 'kanjimon':
    case 'pecas':
      return { tem: kanji.length, precisa, oque: 'kanji', foco: { ...base, kanji } };
    case 'kanabeat':
      // Os kana do Módulo 0 e as palavras do curso; o jogo escolhe o modo que tiver o que tocar.
      return { tem: Math.max(palavras.length, kana.length), precisa, oque: 'kana ou palavras', foco: { ...base, palavras, kanaIds: kana } };
    case 'kanaimagens':
      return { tem: kana.length, precisa, oque: 'kana', foco: { ...base, kanaIds: kana } };
    case 'roguelike':
      return { tem: palavras.length + kanji.length, precisa, oque: 'palavras e kanji', foco: { ...base, palavras, kanji } };
    case 'gramatica': {
      const pontos = pontosDoKumitate(e);
      return { tem: pontos.length, precisa, oque: 'pontos de gramática', foco: { ...base, pontos } };
    }
    case 'aventura': {
      const cenas = cenasEnsinadas(e);
      return { tem: cenas.length, precisa, oque: 'cenas com metade das palavras já ensinadas', foco: { ...base, cenas, ...(cenas[0] ? { cena: cenas[0] } : {}) } };
    }
    case 'cena': {
      const lugares = lugaresEnsinados(e);
      const etapasCena = etapasEnsinadas(e);
      const tem = etapasCena.length > 0 ? lugares.length : 0;
      return { tem, precisa, oque: 'lugares com metade das palavras já ensinadas', foco: { ...base, lugares, etapasCena, ...(lugares[0] ? { lugar: lugares[0] } : {}) } };
    }
    case 'conversa': {
      // A conversa é livre: abre depois da primeira unidade feita, com a cena da última unidade feita.
      const ultima = [...e.completas].reverse().find((u) => cenaDaUnidade(u));
      return { tem: ultima ? 1 : 0, precisa, oque: 'unidade feita com diálogo', foco: { ...base, ...(ultima ? { conversa: idDaCena(ultima) } : {}) } };
    }
  }
}

/**
 * O recorte de uma missão da Jornada. A missão tem o próprio foco (as palavras de um tema, um
 * grupo de kanji, um ponto do Kumitate, uma cena) e ele continua valendo: só sai dele o que o curso
 * ainda não ensinou. Se o que sobra não dá para jogar (ou falta o ponto, a cena ou a conversa que
 * a missão pede), a missão mostra a mesma tela do fliperama: "abre mais adiante no curso".
 */
export function recorteDaMissao(tela: JogoDoFliperama, f: Foco, save: CursoSave): Recorte {
  const e = ensinado(save);
  const foco: Foco = { ...f, ensinado: true };
  const minimo = MINIMO_NO_FLIPERAMA[tela];
  const faltas: { tem: number; precisa: number; oque: string }[] = [];
  if (f.palavras) {
    foco.palavras = f.palavras.filter((p) => e.palavras.has(p));
    faltas.push({ tem: foco.palavras.length, precisa: Math.min(minimo, f.palavras.length), oque: 'palavras da missão' });
  }
  if (f.kanji) {
    foco.kanji = f.kanji.filter((k) => e.kanji.has(k));
    faltas.push({ tem: foco.kanji.length, precisa: Math.min(minimo, f.kanji.length), oque: 'kanji da missão' });
  }
  if (f.pontos) {
    const ensinados = new Set(pontosDoKumitate(e));
    foco.pontos = f.pontos.filter((p) => ensinados.has(p));
    faltas.push({ tem: foco.pontos.length, precisa: f.pontos.length, oque: 'pontos de gramática da missão' });
  }
  if (f.kana) {
    const prefixo = f.kana === 'hiragana' ? 'a:' : 'ak:';
    const ids = [...e.kana].filter((id) => id.startsWith(prefixo));
    foco.kanaIds = f.kanaIds ? f.kanaIds.filter((id) => ids.includes(id)) : ids;
    faltas.push({ tem: foco.kanaIds.length, precisa: minimo, oque: f.kana });
  }
  if (f.cena && tela === 'aventura') faltas.push({ tem: cenasEnsinadas(e).includes(f.cena) ? 1 : 0, precisa: 1, oque: 'a cena com metade das palavras já ensinadas' });
  if (f.lugar && tela === 'cena') {
    foco.etapasCena = etapasEnsinadas(e);
    faltas.push({ tem: lugaresEnsinados(e).includes(f.lugar) && foco.etapasCena.length > 0 ? 1 : 0, precisa: 1, oque: 'o lugar com metade das palavras já ensinadas' });
  }
  if (f.conversa) faltas.push({ tem: e.completas.some((u) => cenaDaUnidade(u)) ? 1 : 0, precisa: 1, oque: 'unidade feita com diálogo' });
  const falta = faltas.find((x) => x.tem < x.precisa) ?? faltas[0] ?? { tem: 1, precisa: 1, oque: 'a missão' };
  return { tem: falta.tem, precisa: falta.precisa, oque: falta.oque, foco };
}
