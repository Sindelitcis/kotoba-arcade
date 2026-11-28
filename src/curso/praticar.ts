/**
 * "Praticar esta unidade": abre um jogo do fliperama só com o que a unidade ensina (as palavras,
 * os kanji, os pontos de gramática), pelo mesmo foco das missões da Jornada (core/foco.ts).
 * Sem isso, o KanjiMon começava por 一 e o Kumitate por 先生と話しました, fora da ordem do curso.
 *
 * Só entra o jogo que tem conteúdo bastante da unidade: sem isso o recorte cairia no jogo inteiro.
 */
import { KANJI } from '../content';
import { nomeDaUnidade, palavrasDa, type Unidade } from '../content/curso';
import { foco, type Foco } from '../core/foco';
import { COURSE } from '../games/gramatica/pontos';
import { FIGURAS_MEMORIA } from '../games/memoria/engine';
import { NOME_JOGO } from '../jornada/etapas';

export type JogoDaUnidade = 'kanabeat' | 'memoria' | 'kanjimon' | 'gramatica';

export interface OpcaoDeJogo {
  tela: JogoDaUnidade;
  nome: string;
  /** O que o jogo treina, em poucas palavras. */
  treina: string;
  quantos: number;
}

/** O mínimo de itens da unidade para o jogo valer a pena. */
export const MINIMO: Readonly<Record<JogoDaUnidade, number>> = { kanabeat: 4, memoria: 4, kanjimon: 3, gramatica: 1 };

const KANJI_DO_JOGO = new Set(KANJI.map((k) => k.id));
const FIGURAS = new Set(FIGURAS_MEMORIA.map((f) => f.word.id));
const PONTOS = new Set(COURSE.points.map((p) => p.id));

export function focoDaUnidade(u: Unidade): Foco {
  const palavras = [...new Set(palavrasDa(u).map((p) => `w:${p.jp}`))];
  const kanji = [...new Set(u.kanji.map((k) => `k:${k.k}`))].filter((k) => KANJI_DO_JOGO.has(k));
  const pontos = u.gramatica.filter((g) => PONTOS.has(g));
  return { unidade: u.id, titulo: `${nomeDaUnidade(u)}: ${u.titulo}`, palavras, kanji, pontos };
}

/** Os jogos que têm o bastante desta unidade, do que mais cobre para o que menos cobre. */
export function jogosDaUnidade(u: Unidade): OpcaoDeJogo[] {
  const f = focoDaUnidade(u);
  const palavras = f.palavras ?? [];
  const opcoes: OpcaoDeJogo[] = [
    { tela: 'kanabeat', nome: NOME_JOGO.kanabeat, treina: 'digitar a leitura das palavras no ritmo', quantos: palavras.length },
    { tela: 'memoria', nome: NOME_JOGO.memoria, treina: 'ligar a palavra à figura', quantos: palavras.filter((p) => FIGURAS.has(p)).length },
    { tela: 'kanjimon', nome: NOME_JOGO.kanjimon, treina: 'o sentido e a leitura dos kanji', quantos: (f.kanji ?? []).length },
    { tela: 'gramatica', nome: NOME_JOGO.gramatica, treina: 'montar frases com a gramática', quantos: (f.pontos ?? []).length },
  ];
  return opcoes.filter((o) => o.quantos >= MINIMO[o.tela]);
}

/** Põe o foco da unidade; quem chama abre o jogo (`go`). A saída do jogo volta para o curso. */
export function focarUnidade(u: Unidade): void {
  foco.value = focoDaUnidade(u);
}
