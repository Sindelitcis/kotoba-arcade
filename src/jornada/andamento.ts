/**
 * Regras de uma lição em quadrinhos, sem tela.
 *
 * - Quadro: uma tecla avança.
 * - Pergunta: a primeira resposta é a que vale. Errou, a certa aparece com a explicação
 *   e a tecla segue; não tem tela de erro nem segunda chance obrigatória.
 * - Montar a frase: cada número põe o próximo bloco. Bloco fora de ordem volta; depois
 *   de duas voltas, o certo brilha.
 * - Memória (core/ensino.ts): o quadro apresenta a palavra ou o kanji, e só depois vem a
 *   pergunta dele. Item ainda em prática ganha a nota da prática e errar não zera o combo;
 *   o que já está firme ganha nota boa ou ruim pela primeira resposta.
 */
import { shuffle, type Rng } from '../core/rng';
import { apresentar, avaliar, emPratica, notaDaPratica } from '../core/ensino';
import type { CardState } from '../core/srs';
import type { Licao, Passo, Pergunta } from './licoes';

export interface AndamentoDeps {
  cards: Record<string, CardState>;
  now: () => number;
  rng: Rng;
}

export interface Resposta {
  escolhida: string;
  certa: boolean;
}

export const XP_ACERTO = 2;
export const XP_LICAO = 10;
export const MOEDAS_LICAO = 3;
/** A primeira aprovação na prova de uma unidade. */
export const MOEDAS_PROVA = 10;
export const XP_PROVA = 30;

export class Andamento {
  i = 0;
  combo = 0;
  /** Perguntas e montagens respondidas certo de primeira. */
  acertos = 0;
  /** Perguntas e montagens da lição. */
  readonly total: number;
  resposta: Resposta | null = null;
  /** Opções da pergunta atual, já embaralhadas. */
  opcoes: string[] = [];
  /** Blocos da montagem atual, embaralhados: índice na ordem certa. */
  bandeja: number[] = [];
  /** Blocos já colocados, na ordem. */
  montada: number[] = [];
  voltas = 0;
  private errouMontagem = false;

  constructor(
    readonly licao: Licao,
    private readonly deps: AndamentoDeps,
  ) {
    this.total = licao.passos.filter((p) => p.tipo !== 'quadro').length;
    this.preparar();
  }

  get passo(): Passo | undefined {
    return this.licao.passos[this.i];
  }

  get fim(): boolean {
    return this.i >= this.licao.passos.length;
  }

  /** Bloco que brilha na montagem (depois de duas voltas), ou -1. */
  get dica(): number {
    const p = this.passo;
    if (p?.tipo !== 'ordem' || this.voltas < 2) return -1;
    const alvo = p.blocos[this.montada.length];
    return p.blocos.findIndex((b, i) => b === alvo && !this.montada.includes(i));
  }

  get montagemPronta(): boolean {
    const p = this.passo;
    return p?.tipo === 'ordem' && this.montada.length === p.blocos.length;
  }

  /** Pode seguir: quadro, pergunta respondida ou frase montada. */
  get podeSeguir(): boolean {
    const p = this.passo;
    if (!p) return false;
    if (p.tipo === 'quadro') return true;
    if (p.tipo === 'pergunta') return this.resposta !== null;
    return this.montagemPronta;
  }

  private preparar(): void {
    this.resposta = null;
    this.montada = [];
    this.voltas = 0;
    this.errouMontagem = false;
    const p = this.passo;
    this.opcoes = p?.tipo === 'pergunta' ? shuffle(this.deps.rng, [p.correta, ...p.erradas]) : [];
    this.bandeja = p?.tipo === 'ordem' ? embaralharDiferente(this.deps.rng, p.blocos.length) : [];
  }

  /** Vai para o próximo passo. Devolve false se o passo atual ainda pede resposta. */
  avancar(): boolean {
    if (!this.podeSeguir) return false;
    const atual = this.passo;
    if (atual?.tipo === 'quadro' && atual.carta) apresentar(this.deps.cards, [atual.carta], this.deps.now());
    this.i++;
    this.preparar();
    return true;
  }

  responder(opcao: string): Resposta | null {
    const p = this.passo;
    if (p?.tipo !== 'pergunta' || this.resposta) return null;
    const certa = opcao === p.correta;
    this.resposta = { escolhida: opcao, certa };
    this.contar(certa, !!p.carta && emPratica(this.deps.cards, p.carta));
    if (p.carta) this.memorizar(p, certa);
    return this.resposta;
  }

  /** Põe o bloco `indice` (na ordem certa) como o próximo da frase. */
  colocar(indice: number): 'certo' | 'volta' | 'pronta' | null {
    const p = this.passo;
    if (p?.tipo !== 'ordem' || this.montagemPronta || this.montada.includes(indice)) return null;
    // Blocos iguais (duas vezes です) valem no mesmo lugar.
    if (p.blocos[indice] !== p.blocos[this.montada.length]) {
      this.voltas++;
      this.errouMontagem = true;
      this.combo = 0;
      return 'volta';
    }
    this.montada.push(indice);
    if (!this.montagemPronta) return 'certo';
    this.contar(!this.errouMontagem);
    return 'pronta';
  }

  /** Na prática, errar não zera o combo. */
  private contar(certa: boolean, pratica = false): void {
    if (certa) {
      this.acertos++;
      this.combo++;
    } else if (!pratica) this.combo = 0;
  }

  private memorizar(p: Pergunta, certa: boolean): void {
    const { cards, now } = this.deps;
    const key = p.carta as string;
    avaliar(cards, key, emPratica(cards, key) ? notaDaPratica(certa) : { correct: certa }, now());
  }
}

/** Ordem embaralhada que não seja a própria resposta (com 3 ou mais blocos). */
function embaralharDiferente(rng: Rng, n: number): number[] {
  const certa = [...Array(n).keys()];
  for (let t = 0; t < 10; t++) {
    const e = shuffle(rng, certa);
    if (n < 2 || e.some((v, i) => v !== i)) return e;
  }
  return certa.slice().reverse();
}
