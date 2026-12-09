/**
 * Os textos de leitura do simulado (content/curso/leituras-simulado.ts), montados com o vocabulário
 * do nível. Não aparecem em nenhuma unidade: o simulado mede leitura de texto novo.
 */
import { UNIDADES, type Unidade } from '../content/curso';
import { ESCUTAS_DO_SIMULADO, LEITURAS_DO_SIMULADO } from '../content/curso/leituras-simulado';
import { LEITURAS_DA_PROVA } from '../content/curso/leituras-da-prova';
import type { PerguntaDeCompreensao } from './compreensao';
import { CONVERSAS_NOVAS_DO_SIMULADO, IMEDIATAS_NOVAS_DO_SIMULADO } from '../content/curso/escutas-do-simulado-novas';
import { HATSUWA, IIKAE, YOUHOU } from '../content/curso/formatos-jlpt';
import { GRAMATICA_DO_SIMULADO } from '../content/curso/gramatica-do-simulado';
import { montarLinha, type Exemplo, type Leitura } from './exemplos';
import type { Escuta, ImediataMontada } from './partes-novas';

type Conversa = NonNullable<Escuta['tarefa']>;

const gramatica = new Map<string, Exemplo[]>();

/**
 * As frases de gramática só do simulado para o ponto `g` (gramatica-do-simulado.ts), montadas com o que
 * o nível do ponto ensinou até a unidade de revisão. Nenhuma aula mostra estas frases.
 */
export function gramaticaDoSimulado(g: string): Exemplo[] {
  let x = gramatica.get(g);
  if (!x) {
    const dono = UNIDADES.find((u) => u.gramatica.includes(g));
    const revisao = dono && UNIDADES.find((u) => u.nivel === dono.nivel && u.revisao);
    x = revisao ? (GRAMATICA_DO_SIMULADO[g] ?? []).map((l) => montarLinha(g, revisao, l)) : [];
    gramatica.set(g, x);
  }
  return x;
}

/** Todas as frases de gramática do simulado da unidade de revisão `u` (vazio nas outras), para a voz e o teste. */
export const gramaticaDoSimuladoDa = (u: Unidade): Exemplo[] =>
  u.revisao ? UNIDADES.filter((x) => x.nivel === u.nivel).flatMap((x) => x.gramatica).flatMap(gramaticaDoSimulado) : [];
const conversas = new Map<string, { tarefas: Conversa[]; imediatas: ImediataMontada[] }>();

/**
 * As conversas e as respostas imediatas só do simulado da unidade de revisão `u` (vazio nas outras):
 * o simulado não toca a escuta de nenhuma unidade (escutas-do-simulado-novas.ts).
 */
export function conversasDoSimulado(u: Unidade): { tarefas: Conversa[]; imediatas: ImediataMontada[] } {
  let x = conversas.get(u.id);
  if (!x) {
    const r = `simulado-conversa:${u.id}`;
    x = {
      tarefas: (CONVERSAS_NOVAS_DO_SIMULADO[u.id] ?? []).map((t) => ({ contexto: t.contexto, falas: t.falas.map((f) => ({ ...montarLinha(r, u, f), quem: f.quem })), pergunta: t.pergunta })),
      imediatas: (IMEDIATAS_NOVAS_DO_SIMULADO[u.id] ?? []).map((i) => ({ quem: i.quem, fala: montarLinha(r, u, i.fala), respostas: i.respostas.map((y) => montarLinha(r, u, y)), porque: i.porque })),
    };
    conversas.set(u.id, x);
  }
  return x;
}

export interface FormatosDoSimulado {
  iikae: { frase: Exemplo; opcoes: Exemplo[] }[];
  youhou: { palavra: string; kana: string; pt: string; opcoes: Exemplo[] }[];
  hatsuwa: { situacao: string; opcoes: Exemplo[] }[];
}
const formatos = new Map<string, FormatosDoSimulado>();

/** 言い換え, 用法 e 発話表現 do simulado da unidade de revisão `u` (formatos-jlpt.ts); a primeira opção é a certa. */
export function formatosDoSimulado(u: Unidade): FormatosDoSimulado {
  let x = formatos.get(u.id);
  if (!x) {
    const r = `simulado-formato:${u.id}`;
    const m = (l: Parameters<typeof montarLinha>[2]) => montarLinha(r, u, l);
    x = {
      iikae: (IIKAE[u.id] ?? []).map((q) => ({ frase: m(q.frase), opcoes: q.opcoes.map(m) })),
      youhou: (YOUHOU[u.id] ?? []).map((q) => ({ palavra: q.palavra, kana: q.kana, pt: q.pt, opcoes: q.opcoes.map(m) })),
      hatsuwa: (HATSUWA[u.id] ?? []).map((q) => ({ situacao: q.situacao, opcoes: q.opcoes.map(m) })),
    };
    formatos.set(u.id, x);
  }
  return x;
}

/** Todas as frases das conversas e imediatas do simulado (para a voz e o teste). */
export function frasesDasConversasDoSimulado(u: Unidade): Exemplo[] {
  const c = conversasDoSimulado(u);
  return [...c.tarefas.flatMap((t) => t.falas), ...c.imediatas.flatMap((i) => [i.fala, ...i.respostas])];
}

export interface TextoDoSimulado {
  t: Leitura;
  perguntas: readonly PerguntaDeCompreensao[];
}

const cache = new Map<string, readonly TextoDoSimulado[]>();

/** Os textos do simulado da unidade de revisão `u` (vazio nas outras). */
export function textosDoSimulado(u: Unidade): readonly TextoDoSimulado[] {
  let x = cache.get(u.id);
  if (!x) {
    x = (LEITURAS_DO_SIMULADO[u.id] ?? []).map((l) => ({
      t: { titulo: l.titulo, frases: l.frases.map((f) => montarLinha(`simulado:${u.id}`, u, f)) },
      perguntas: l.perguntas.map((p) => ({ pergunta: p.pergunta, certa: p.certa, erradas: p.erradas, apoio: p.apoio })),
    }));
    cache.set(u.id, x);
  }
  return x;
}

const daProva = new Map<string, TextoDoSimulado | null>();

/**
 * O texto novo da prova da unidade `u` (content/curso/leituras-da-prova.ts), que a prova lê no lugar
 * do texto da parte de leitura: outra história, com as mesmas pessoas. Sem ele, `undefined`.
 */
export function leituraDaProva(u: Unidade): TextoDoSimulado | undefined {
  if (!daProva.has(u.id)) {
    const l = LEITURAS_DA_PROVA[u.id];
    daProva.set(u.id, l ? { t: { titulo: l.titulo, frases: l.frases.map((f) => montarLinha(`prova-leitura:${u.id}`, u, f)) }, perguntas: l.perguntas.map((p) => ({ ...p })) } : null);
  }
  return daProva.get(u.id) ?? undefined;
}

/** Os textos novos das provas das unidades até `u`, na ordem do curso. */
export const leiturasDaProvaAte = (u: Unidade): readonly TextoDoSimulado[] => UNIDADES.filter((y) => y.ordem <= u.ordem).flatMap((y) => leituraDaProva(y) ?? []);

/** Os textos de todos os simulados até a unidade, na ordem do curso. */
export const textosDoSimuladoAte = (u: Unidade): readonly TextoDoSimulado[] => UNIDADES.filter((y) => y.ordem <= u.ordem).flatMap(textosDoSimulado);

const escutas = new Map<string, readonly Exemplo[]>();

/** As frases novas da escuta do simulado da unidade de revisão `u` (vazio nas outras). */
export function escutaDoSimulado(u: Unidade): readonly Exemplo[] {
  let x = escutas.get(u.id);
  if (!x) {
    x = (ESCUTAS_DO_SIMULADO[u.id] ?? []).map((f) => montarLinha(`simulado-escuta:${u.id}`, u, f));
    escutas.set(u.id, x);
  }
  return x;
}

/** As frases novas de escuta de todos os simulados até a unidade, na ordem do curso. */
export const escutaDoSimuladoAte = (u: Unidade): readonly Exemplo[] => UNIDADES.filter((y) => y.ordem <= u.ordem).flatMap(escutaDoSimulado);
