/**
 * O destaque da tela inicial: onde o aluno está no curso ("Unidade 1 · parte 6 de 34", com barra).
 * A revisão de hoje entra como selo dentro dele, não como título: antes o banner virava "Revisão
 * de hoje" e o aluno perdia de vista onde estava (auditoria de 29/11/2026).
 *
 * Os números da tela também saem daqui: as palavras e os kanji que o curso já ensinou, contra o
 * total do nível (não mais o total dos jogos, "7 de 265 palavras", que não batia com nada).
 */
import { KANJI } from '../content';
import { NomeDaUnidade, palavrasDa, UNIDADES, type Nivel } from '../content/curso';
import type { CardState } from '../core/srs';
import type { Cena } from '../core/arte';
import { ensinado } from '../curso/ensinado';
import { proximoPasso } from '../curso/hoje';
import { LICOES_KANA, licaoKanaPendente, LOTES_DO_MODULO } from '../curso/modulo0';
import { blocosDa, NOME_BLOCO, proximaLicao, type CursoSave } from '../curso/motor';

export interface Destaque {
  /** Etiqueta do alto: "Módulo 0", "A1", "A2". */
  rotulo: string;
  titulo: string;
  /** Uma linha sobre o que vem. */
  linha: string;
  /** "Parte 6 de 34", "Lição 2 de 11". */
  onde: string;
  feitos: number;
  total: number;
  botao: string;
  /** Há revisão para fazer antes (o Continuar abre ela primeiro). */
  revisao: boolean;
}

/** Nunca fez nada: nem kana, nem parte, nem prova. */
export function cursoNovo(save: CursoSave): boolean {
  return (save.modulo0 ?? 0) === 0 && Object.keys(save.feitos).length === 0 && Object.keys(save.provas).length === 0;
}

export function destaqueDoCurso(save: CursoSave, cards: Readonly<Record<string, CardState>>, now: number): Destaque {
  const passo = proximoPasso(save, cards as Record<string, CardState>, now);
  const revisao = passo?.tipo === 'revisao';
  const kana = licaoKanaPendente(save);
  if (kana) {
    const n = LICOES_KANA.indexOf(kana) + 1;
    const novo = cursoNovo(save);
    return {
      rotulo: 'Módulo 0',
      titulo: `Módulo 0 · ${kana.titulo}`,
      linha: 'Primeiro o kana: a escrita que o curso inteiro usa.',
      onde: `Lição ${n} de ${LICOES_KANA.length}`,
      feitos: save.modulo0 ?? 0,
      total: LOTES_DO_MODULO.length,
      botao: revisao ? 'Começar pela revisão' : novo ? 'Começar o Módulo 0' : 'Continuar o Módulo 0',
      revisao,
    };
  }
  if (passo?.tipo === 'teste-kana')
    return {
      rotulo: 'Módulo 0',
      titulo: 'Módulo 0 · teste',
      linha: 'As lições de kana estão feitas. Um teste curto antes da unidade 1; dá para pular.',
      onde: `Lição ${LICOES_KANA.length} de ${LICOES_KANA.length}`,
      feitos: LOTES_DO_MODULO.length,
      total: LOTES_DO_MODULO.length,
      botao: 'Fazer o teste',
      revisao: false,
    };
  const lugar = proximaLicao(save);
  if (!lugar)
    return {
      rotulo: 'A1 e A2',
      titulo: 'O curso está feito, do A1 ao A2',
      linha: 'Abra o curso para refazer uma unidade.',
      onde: 'Tudo aprovado',
      feitos: 1,
      total: 1,
      botao: revisao ? 'Começar pela revisão' : 'Abrir o curso',
      revisao,
    };
  const u = lugar.unidade;
  const blocos = blocosDa(u);
  const parte = blocos[lugar.bloco];
  return {
    rotulo: u.nivel,
    titulo: `${NomeDaUnidade(u)} · ${u.titulo}`,
    linha: `Ao final: “Consigo ${u.consigo}.”`,
    onde: lugar.prova ? 'Falta a prova da unidade' : `Parte ${lugar.bloco + 1} de ${blocos.length}${parte ? `: ${NOME_BLOCO[parte.tipo]}` : ''}`,
    feitos: lugar.prova ? blocos.length : lugar.bloco,
    total: blocos.length,
    botao: revisao ? 'Começar pela revisão' : lugar.prova ? 'Fazer a prova' : 'Continuar',
    revisao,
  };
}

export interface ContagemDoCurso {
  nivel: Nivel;
  palavras: number;
  palavrasTotal: number;
  kanji: number;
  kanjiTotal: number;
}

/** O que o curso já ensinou do nível em que o aluno está (o A1 até ele acabar). */
export function contagemDoCurso(save: CursoSave): ContagemDoCurso {
  const e = ensinado(save);
  const lugar = proximaLicao(save);
  const nivel: Nivel = lugar?.unidade.nivel ?? 'A2';
  const doNivel = UNIDADES.filter((u) => u.nivel === nivel);
  const palavras = new Set(doNivel.flatMap((u) => palavrasDa(u).map((p) => `w:${p.jp}`)));
  const kanji = new Set(doNivel.flatMap((u) => u.kanji.map((k) => `k:${k.k}`)));
  return {
    nivel,
    palavras: [...palavras].filter((p) => e.palavras.has(p)).length,
    palavrasTotal: palavras.size,
    kanji: [...kanji].filter((k) => e.kanji.has(k)).length,
    kanjiTotal: kanji.size,
  };
}

/** Quantas cartas o KanjiMon tem (cada kanji, quatro raridades). */
export const CARTAS_DO_KANJIMON = KANJI.length * 4;

/** Fundo do "Jogar agora": a cena do próprio jogo, nunca a mesma da faixa da Jornada ao lado. */
export function cenaDoJogarAgora(doJogo: Cena | undefined, daJornada: Cena): Cena {
  const cena = doJogo ?? 'aventura-shinjuku';
  return cena === daJornada ? (daJornada === 'aventura-shinjuku' ? 'conversa-osaka' : 'aventura-shinjuku') : cena;
}
