/**
 * A prática guiada de um bloco do curso, sem tela (docs/ensino.md):
 *
 * - só pergunta o que já foi apresentado, e as alternativas erradas também já foram vistas;
 * - duas opções na primeira vez, três depois, quatro quando o item já está em cobrança;
 * - a palavra já respondida antes às vezes vem ao contrário, do português para o japonês;
 * - as erradas são as mais parecidas com a certa, e a que a pessoa marcou errado volta como opção;
 * - errar não tira nada: a resposta certa fica na tela até a pessoa seguir, o item é
 *   mostrado de novo e a pergunta volta no fim da fila;
 * - o bloco acaba quando cada item foi acertado uma vez.
 */
import { avaliar, notaDaPratica, opcoesPara, type DetalheResposta } from '../core/ensino';
import type { Rng } from '../core/rng';
import type { CardState } from '../core/srs';
import { contador } from './contador';
import { montarPergunta, type ItemPratica, type Pergunta } from './motor';

export interface PraticaDeps {
  cards: Record<string, CardState>;
  now: () => number;
  rng: Rng;
}

export interface RespostaPratica {
  escolhida: string;
  certa: boolean;
}

/** Na prática, o máximo de opções (só o item já em cobrança chega a ele). */
export const OPCOES_MAX = 4;

/** A pergunta da prática em texto, como a tela mostra (para os erros recentes da professora). */
export function enunciadoDaPratica(p: Pergunta): string {
  const i = p.item;
  if (p.inversa) return `Qual é “${i.certa}” em japonês?`;
  if (i.tipo === 'palavra') return `O que quer dizer ${i.jp} (${i.kana})?`;
  return i.jp === i.destaque ? `Como se lê ${i.destaque}?` : `Em ${i.jp}, como se lê ${i.destaque}?`;
}

export class Pratica {
  private fila: ItemPratica[];
  pergunta: Pergunta | null = null;
  resposta: RespostaPratica | null = null;
  /** O último erro, com a pergunta e as respostas (o "Por que errei?" da professora usa). */
  ultimoErro: DetalheResposta | null = null;
  /** Acertos de primeira e total de perguntas feitas. */
  acertos = 0;
  feitas = 0;
  private errados = new Set<string>();
  /** Por item: erradas que a pessoa marcou e erradas que já apareceram. */
  private confundidas = new Map<string, string[]>();
  private usadas = new Map<string, string[]>();

  constructor(
    readonly itens: readonly ItemPratica[],
    /** Itens já vistos do curso, de onde saem mais alternativas erradas. */
    private readonly conhecidos: readonly ItemPratica[],
    private readonly deps: PraticaDeps,
    /** Mini-teste: sempre com este número de opções, sem subir de 2 para 3. */
    private readonly opcoesFixas?: number,
  ) {
    this.fila = [...itens];
    this.proxima();
  }

  get fim(): boolean {
    return this.pergunta === null;
  }

  /** Itens que ainda faltam acertar (incluindo o da pergunta atual). */
  get faltam(): number {
    return this.fila.length + (this.pergunta && !this.resposta?.certa ? 1 : 0);
  }

  /** Quantas perguntas voltaram para o fim por erro. */
  private voltas = 0;

  /**
   * O rótulo "3 de 10" da tela (`contador.ts`): o erro não aumenta o total, aparece à parte
   * ("· +1 para rever"). Antes a tela mostrava `faltam`, que subia de 5 para 6 no erro.
   */
  get contador(): string {
    return contador(this.feitas - (this.resposta ? 1 : 0), this.itens.length + this.voltas, this.itens.length);
  }

  private proxima(): void {
    this.resposta = null;
    const item = this.fila.shift();
    if (!item) {
      this.pergunta = null;
      return;
    }
    const n = this.opcoesFixas ?? Math.min(OPCOES_MAX, opcoesPara(this.deps.cards, item.carta, OPCOES_MAX));
    // Do português para o japonês (o formato da prova): só a palavra já respondida antes, metade das vezes.
    const inversa = item.tipo === 'palavra' && (this.deps.cards[item.carta]?.reps ?? 0) > 0 && this.deps.rng() < 0.5;
    this.pergunta = montarPergunta(item, this.itens, this.conhecidos, this.deps.cards, n, this.deps.rng, {
      confundidas: this.confundidas.get(item.id),
      usadas: this.usadas.get(item.id),
      inversa,
    });
    const usadas = this.usadas.get(item.id) ?? [];
    for (const o of Object.values(this.pergunta.origem)) if (!usadas.includes(o.id)) usadas.push(o.id);
    this.usadas.set(item.id, usadas);
  }

  /** A primeira resposta é a que vale. */
  responder(opcao: string): RespostaPratica | null {
    const p = this.pergunta;
    if (!p || this.resposta || !p.opcoes.includes(opcao)) return null;
    const certa = opcao === p.certa;
    this.resposta = { escolhida: opcao, certa };
    this.feitas++;
    if (certa && !this.errados.has(p.item.id)) this.acertos++;
    const { cards, now } = this.deps;
    this.ultimoErro = certa ? null : { exercicio: 'pratica', enunciado: enunciadoDaPratica(p), dada: opcao, certa: p.certa };
    avaliar(cards, p.item.carta, notaDaPratica(certa, undefined, p.opcoes.length), now(), this.ultimoErro ?? undefined);
    if (!certa) {
      this.errados.add(p.item.id);
      const c = this.confundidas.get(p.item.id) ?? [];
      const dono = p.origem[opcao]?.id;
      if (dono && !c.includes(dono)) c.push(dono);
      this.confundidas.set(p.item.id, c);
      this.fila.push(p.item);
      this.voltas++;
    }
    return this.resposta;
  }

  /** Item que errou e precisa ser mostrado de novo antes de seguir. */
  get mostrarDeNovo(): ItemPratica | null {
    return this.resposta && !this.resposta.certa ? (this.pergunta as Pergunta).item : null;
  }

  /** Vai para a próxima pergunta. Só depois de responder. */
  seguir(): boolean {
    if (!this.resposta) return false;
    this.proxima();
    return true;
  }
}
