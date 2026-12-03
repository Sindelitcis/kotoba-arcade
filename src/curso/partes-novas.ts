/**
 * As partes que a auditoria de 29/11/2026 pediu, montadas a partir do conteúdo (content/curso/):
 * contraste de partículas, escuta de tarefa com resposta imediata e leitura aplicada. A tela está em
 * PartesNovas.tsx; o lugar de cada uma na unidade, em motor.ts (`montarBlocos`).
 */
import type { Unidade } from '../content/curso';
import { CONTRASTES, LACUNA } from '../content/curso/contrastes';
import { ESCUTAS } from '../content/curso/escutas';
import { LEITURAS_APLICADAS, type PerguntaDaLeitura } from '../content/curso/leituras-aplicadas';
import type { PerguntaDoDialogo } from '../content/curso/dialogos';
import { montarLinha, type Exemplo, type FalaDoDialogoMontada } from './exemplos';

/* ───────── Contraste ───────── */

export interface ItemDeContrasteMontado {
  /** A frase com a primeira partícula certa (é ela que toca depois da resposta). */
  frase: Exemplo;
  /** As peças antes e depois da lacuna. */
  antes: Exemplo['pecas'];
  depois: Exemplo['pecas'];
  opcoes: readonly string[];
  certas: readonly string[];
  pt: string;
  porque: string;
}

export interface Contraste {
  titulo: string;
  pergunta: string;
  lembrete: string;
  itens: ItemDeContrasteMontado[];
}

/**
 * As quatro partículas de cada contraste: as do item e, para completar, as da mesma família que ali
 * não cabem. Eram 2 opções em 14 dos 15 itens (50% de chute). へ no destino aceita に também.
 */
const FAMILIA_DO_CONTRASTE: readonly (readonly string[])[] = [
  ['に', 'へ', 'で', 'を'],
  ['は', 'が', 'を', 'に'],
];

export function opcoesDoItem(it: { opcoes: readonly string[]; certas: readonly string[] }): { opcoes: string[]; certas: string[] } {
  const certas = [...it.certas, ...(it.certas.includes('へ') && !it.certas.includes('に') ? ['に'] : [])];
  const familia = FAMILIA_DO_CONTRASTE.find((f) => it.opcoes.every((o) => f.includes(o))) ?? [];
  const opcoes = [...it.opcoes, ...certas.filter((c) => !it.opcoes.includes(c))];
  for (const x of familia) if (opcoes.length < 4 && !opcoes.includes(x)) opcoes.push(x);
  return { opcoes, certas };
}

export function contrasteDa(u: Unidade): Contraste | undefined {
  const c = CONTRASTES[u.id];
  if (!c) return undefined;
  return {
    titulo: c.titulo,
    pergunta: c.pergunta ?? 'Qual partícula dá este sentido?',
    lembrete: c.lembrete,
    itens: c.itens.map((it) => {
      const i = it.pecas.indexOf(LACUNA);
      const frase = montarLinha(`contraste:${u.id}`, u, { pecas: it.pecas.map((p) => (p === LACUNA ? (it.certas[0] as string) : p)), pt: it.pt });
      // Forma de verbo vem com a base (ついたら<着く): na tela, só a escrita.
      const escrita = (o: string) => o.split(/[=<]/u)[0]!;
      const { opcoes, certas } = opcoesDoItem(it);
      return { frase, antes: frase.pecas.slice(0, i), depois: frase.pecas.slice(i + 1), opcoes: opcoes.map(escrita), certas: certas.map(escrita), pt: it.pt, porque: it.porque };
    }),
  };
}

/** As frases do contraste com cada opção no lugar da lacuna (para conferir que tudo foi ensinado). */
export function frasesDoContraste(u: Unidade): Exemplo[] {
  const c = CONTRASTES[u.id];
  if (!c) return [];
  return c.itens.flatMap((it) => opcoesDoItem(it).opcoes.map((o) => montarLinha(`contraste:${u.id}`, u, { pecas: it.pecas.map((p) => (p === LACUNA ? o : p)), pt: it.pt })));
}

/* ───────── Escuta ───────── */

export interface ImediataMontada {
  quem: string;
  fala: Exemplo;
  /** A primeira é a certa. */
  respostas: Exemplo[];
  porque: string;
}

export interface Escuta {
  tarefa?: { contexto: string; falas: FalaDoDialogoMontada[]; pergunta: PerguntaDoDialogo };
  imediatas: ImediataMontada[];
}

export function escutaDa(u: Unidade): Escuta | undefined {
  const e = ESCUTAS[u.id];
  if (!e) return undefined;
  const r = `escuta:${u.id}`;
  return {
    ...(e.tarefa
      ? { tarefa: { contexto: e.tarefa.contexto, falas: e.tarefa.falas.map((f) => ({ ...montarLinha(r, u, f), quem: f.quem })), pergunta: e.tarefa.pergunta } }
      : {}),
    imediatas: e.imediatas.map((i) => ({ quem: i.quem, fala: montarLinha(r, u, i.fala), respostas: i.respostas.map((x) => montarLinha(r, u, x)), porque: i.porque })),
  };
}

/** Todas as frases da escuta (para a voz, o furigana e o teste). */
export function frasesDaEscuta(u: Unidade): Exemplo[] {
  const e = escutaDa(u);
  if (!e) return [];
  return [...(e.tarefa?.falas ?? []), ...e.imediatas.flatMap((i) => [i.fala, ...i.respostas])];
}

/* ───────── Leitura aplicada ───────── */

export interface LeituraAplicada {
  tipo: string;
  titulo: string;
  frases: Exemplo[];
  perguntas: readonly PerguntaDaLeitura[];
}

export function leituraAplicadaDa(u: Unidade): LeituraAplicada | undefined {
  const l = LEITURAS_APLICADAS[u.id];
  if (!l) return undefined;
  return { tipo: l.tipo, titulo: l.titulo, frases: l.frases.map((f) => montarLinha(`aplicada:${u.id}`, u, f)), perguntas: l.perguntas };
}

/** O tamanho do texto, em caracteres japoneses (sem contar espaço). */
export const tamanhoDaLeitura = (l: LeituraAplicada): number => [...l.frases.map((f) => f.jp).join('')].length;

/** Todas as frases japonesas das partes novas da unidade, para gravar a voz e gerar o furigana. */
export function frasesDasPartesNovas(u: Unidade): Exemplo[] {
  return [...(contrasteDa(u)?.itens.map((i) => i.frase) ?? []), ...frasesDaEscuta(u), ...(leituraAplicadaDa(u)?.frases ?? [])];
}
