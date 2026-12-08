/**
 * As frases das partes de escuta, de contraste e de notas na repetição espaçada (P5-M8). Antes elas
 * apareciam uma vez, na parte, e nunca mais: a resposta imediata, a partícula que muda o sentido e a
 * nota cultural ficavam fora da revisão (auditoria de retenção, quinta rodada, 05/12/2026).
 *
 * Cada uma vira uma carta do FSRS quando a parte dela é feita, e volta na revisão de hoje:
 *
 * - resposta imediata (`f:esc:`): ouvir a fala e escolher a resposta que cabe, entre as 3 da parte;
 * - contraste (`f:con:`): a frase com a lacuna e as partículas da parte;
 * - nota (`f:nota:`): o título; a pessoa tenta lembrar, abre o texto e diz se lembrou.
 *
 * A carta nasce como a da unidade pulada (`cartaSabida`): vence a partir do dia seguinte, espalhada
 * para não juntar mais de `CARTAS_POR_DIA` no mesmo dia. A parte já fez a primeira vez.
 */
import { UNIDADES, type Nota, type Unidade } from '../content/curso';
import { apresentar, avaliar, notaDaPratica, type FormatoDaResposta } from '../core/ensino';
import { cartaSabida, State, type CardState } from '../core/srs';
import { blocosDa, type CursoSave } from './motor';
import { type ImediataMontada, type ItemDeContrasteMontado } from './partes-novas';
import { diasDasSabidas } from './sabida';

export type FraseDaRevisao =
  | { tipo: 'imediata'; carta: string; unidade: Unidade; imediata: ImediataMontada }
  | { tipo: 'contraste'; carta: string; unidade: Unidade; item: ItemDeContrasteMontado; pergunta: string }
  | { tipo: 'nota'; carta: string; unidade: Unidade; nota: Nota };

/** Quantas frases cabem numa rodada (com mais vencidas, as mais esquecidas e as atrasadas primeiro). */
export const FRASES_DE_HOJE = 3;

/**
 * Os tipos que voltam na revisão: contraste e nota. A resposta imediata da escuta fica de fora (P5-M8,
 * medido): ela quebrava a guarda dos 7 dias sem parte nova no perfil TDAH.
 */
const TIPOS_DA_REVISAO: ReadonlySet<FraseDaRevisao['tipo']> = new Set(['contraste', 'nota']);

const porUnidade = new Map<string, FraseDaRevisao[]>();

/** As frases que viram carta nas partes da unidade, por tipo de parte. */
function frasesDasPartes(u: Unidade): Map<number, FraseDaRevisao[]> {
  const out = new Map<number, FraseDaRevisao[]>();
  blocosDa(u).forEach((b, i) => {
    if (b.tipo === 'escuta') out.set(i, b.escuta.imediatas.map((imediata, j) => ({ tipo: 'imediata', carta: `f:esc:${u.id}:${j}`, unidade: u, imediata })));
    if (b.tipo === 'contraste') out.set(i, b.contraste.itens.map((item, j) => ({ tipo: 'contraste', carta: `f:con:${u.id}:${j}`, unidade: u, item, pergunta: b.contraste.pergunta })));
    if (b.tipo === 'notas') out.set(i, b.notas.map((nota, j) => ({ tipo: 'nota', carta: `f:nota:${u.id}:${j}`, unidade: u, nota })));
  });
  return out;
}

const partesPorUnidade = new Map<string, Map<number, FraseDaRevisao[]>>();
function partesDa(u: Unidade): Map<number, FraseDaRevisao[]> {
  let p = partesPorUnidade.get(u.id);
  if (!p) partesPorUnidade.set(u.id, (p = frasesDasPartes(u)));
  return p;
}

/** Todas as frases da unidade que viram carta. */
export function frasesDaUnidade(u: Unidade): FraseDaRevisao[] {
  let f = porUnidade.get(u.id);
  if (!f) porUnidade.set(u.id, (f = [...partesDa(u).values()].flat()));
  return f;
}

/**
 * As frases das partes já feitas. A unidade pulada (nivelamento, prova direta) não traz as dela: a
 * pessoa nunca viu a parte.
 */
export function frasesFeitas(save: CursoSave): FraseDaRevisao[] {
  const out: FraseDaRevisao[] = [];
  for (const u of UNIDADES) {
    const feitos = save.feitos[u.id] ?? 0;
    if (feitos === 0) continue;
    for (const [i, fs] of partesDa(u)) if (i < feitos) out.push(...fs.filter((f) => TIPOS_DA_REVISAO.has(f.tipo)));
  }
  return out;
}

/** Acha a frase pela carta (a tela da revisão e o simulador). */
export function fraseDaCarta(carta: string): FraseDaRevisao | undefined {
  const id = /^f:(?:esc|con|nota):([^:]+):\d+$/u.exec(carta)?.[1];
  const u = id ? UNIDADES.find((x) => x.id === id) : undefined;
  return u ? frasesDaUnidade(u).find((f) => f.carta === carta) : undefined;
}

/**
 * Dá carta às frases das partes feitas que ainda não têm: vencem a partir do dia seguinte, espalhadas
 * como as da unidade pulada. Roda no fim de cada rodada de revisão (e no save que veio de antes, as
 * partes já feitas entram assim). Devolve quantas entraram.
 */
export function semearFrases(save: CursoSave, cards: Record<string, CardState>, agora: number): number {
  const novas = frasesFeitas(save)
    .map((f) => f.carta)
    .filter((k) => !cards[k]);
  if (novas.length === 0) return 0;
  apresentar(cards, novas, agora);
  const dias = diasDasSabidas(cards, novas, agora);
  for (const k of novas) if (cards[k]!.state === State.New) cards[k] = cartaSabida(cards[k]!, agora, dias.get(k)!);
  return novas.length;
}

/**
 * O formato da pergunta, para a nota do FSRS (`notaDaPratica`): a resposta imediata tem 3 opções e
 * o contraste as da parte (acertar entre 3 conta como difícil); a nota é lembrar sozinho.
 */
export function formatoDaFrase(f: FraseDaRevisao): FormatoDaResposta {
  if (f.tipo === 'imediata') return f.imediata.respostas.length;
  if (f.tipo === 'contraste') return f.item.opcoes.length;
  return 'digitado';
}

/** Dá a nota da frase respondida na revisão. */
export function avaliarFrase(cards: Record<string, CardState>, f: FraseDaRevisao, certa: boolean, agora: number): void {
  avaliar(cards, f.carta, notaDaPratica(certa, undefined, formatoDaFrase(f)), agora);
}
