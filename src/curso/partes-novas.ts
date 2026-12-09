/**
 * As partes que a auditoria de 29/11/2026 pediu, montadas a partir do conteúdo (content/curso/):
 * contraste de partículas, escuta de tarefa com resposta imediata e leitura aplicada. A tela está em
 * PartesNovas.tsx; o lugar de cada uma na unidade, em motor.ts (`montarBlocos`).
 */
import { UNIDADES, type Unidade } from '../content/curso';
import { CONTRASTES, LACUNA } from '../content/curso/contrastes';
import { ESCUTAS } from '../content/curso/escutas';
import { LEITURAS_APLICADAS, type LeituraAplicadaLinhas, type PerguntaDaLeitura } from '../content/curso/leituras-aplicadas';
import { LEITURAS_MEDIAS } from '../content/curso/leituras-medias';
import type { PerguntaDoDialogo } from '../content/curso/dialogos';
import { exemplosDaUnidade, leituraDa, montarLinha, type Exemplo, type FalaDoDialogoMontada, type Leitura } from './exemplos';
import { shuffle, type Rng } from '../core/rng';
import { mudadasDaFrase } from './variantes';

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

const montarAplicada = (rotulo: string, u: Unidade, l: LeituraAplicadaLinhas): LeituraAplicada =>
  ({ tipo: l.tipo, titulo: l.titulo, frases: l.frases.map((f) => montarLinha(`${rotulo}:${u.id}`, u, f)), perguntas: l.perguntas });

export function leituraAplicadaDa(u: Unidade): LeituraAplicada | undefined {
  const l = LEITURAS_APLICADAS[u.id];
  return l ? montarAplicada('aplicada', u, l) : undefined;
}

/** A leitura média das unidades 10 a 19 do A2 (leituras-medias.ts): 300 a 450 caracteres, 3 perguntas. */
export function leituraMediaDa(u: Unidade): LeituraAplicada | undefined {
  const l = LEITURAS_MEDIAS[u.id];
  return l ? montarAplicada('media', u, l) : undefined;
}

/** O tamanho do texto, em caracteres japoneses (sem contar espaço). */
export const tamanhoDaLeitura = (l: LeituraAplicada): number => [...l.frases.map((f) => f.jp).join('')].length;

/** Todas as frases japonesas das partes novas da unidade, para gravar a voz e gerar o furigana. */
export function frasesDasPartesNovas(u: Unidade): Exemplo[] {
  return [...(contrasteDa(u)?.itens.map((i) => i.frase) ?? []), ...frasesDaEscuta(u), ...(leituraAplicadaDa(u)?.frases ?? []), ...(leituraMediaDa(u)?.frases ?? [])];
}


/* ───────── Perguntas da leitura graduada ───────── */

export interface PerguntaDaLeituraGraduada {
  /** A frase do texto que a certa traduz. */
  frase: Exemplo;
  opcoes: string[];
  certa: string;
}

export const PERGUNTAS_DA_LEITURA = 2;

const chaveDoPt = (pt: string) => pt.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').trim();

/**
 * "Qual destas frases o texto diz?", feitas do próprio texto: a certa é a tradução de uma frase dele,
 * e as erradas são ela mudada (sem ou com a negação, com outra palavra, com as duas: o quadrado de
 * `mudadasDaFrase`, em que a certa não fica no centro). Nenhuma errada é tradução de outra frase do
 * texto. Sem frase que dê erradas, elas vêm das leituras de antes e das frases das aulas que o texto não diz. A leitura graduada
 * era só de ler, sem pergunta (sétima rodada da auditoria, pilar 4, M6).
 */
export function perguntasDaLeitura(leitura: Leitura, rng: Rng, max = PERGUNTAS_DA_LEITURA): PerguntaDaLeituraGraduada[] {
  const doTexto = new Set(leitura.frases.map((f) => chaveDoPt(f.pt)));
  const out: PerguntaDaLeituraGraduada[] = [];
  for (const f of shuffle(rng, leitura.frases)) {
    if (out.length >= max) break;
    const mudadas = mudadasDaFrase(f).filter((m) => !doTexto.has(chaveDoPt(m.pt)));
    if (mudadas.length < 2) continue;
    // O quadrado quando dá: uma com duas mudanças e as duas de uma mudança dela.
    const dupla = mudadas.find((m) => m.mudancas.length === 2 && m.mudancas.every((x) => mudadas.some((y) => y.mudancas.length === 1 && y.mudancas[0] === x)));
    const erradas = dupla ? [dupla, ...mudadas.filter((y) => y.mudancas.length === 1 && dupla.mudancas.includes(y.mudancas[0]!))] : shuffle(rng, mudadas).slice(0, 3);
    out.push({ frase: f, certa: f.pt, opcoes: shuffle(rng, [f.pt, ...erradas.map((m) => m.pt)]) });
  }
  if (out.length === 0) {
    const f = shuffle(rng, leitura.frases)[0];
    const ordem = f?.unidade.ordem ?? 0;
    // As leituras de antes e as frases das aulas até aqui que o texto não diz.
    const outras = [...UNIDADES.filter((u) => u.ordem < ordem).flatMap((u) => leituraDa(u)?.frases ?? []), ...UNIDADES.filter((u) => u.ordem <= ordem).flatMap(exemplosDaUnidade)].filter(
      (x) => !doTexto.has(chaveDoPt(x.pt)),
    );
    if (f && outras.length >= 2) {
      const perto = [...shuffle(rng, outras)].sort((a, b) => Math.abs(a.pt.length - f.pt.length) - Math.abs(b.pt.length - f.pt.length)).slice(0, 2);
      out.push({ frase: f, certa: f.pt, opcoes: shuffle(rng, [f.pt, ...perto.map((x) => x.pt)]) });
    }
  }
  return out;
}
