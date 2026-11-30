/**
 * Foco de um jogo: quando uma missão da Jornada ou o "Praticar esta unidade" do curso abre um
 * jogo, ele usa só aquele conteúdo (estes kanji, estas palavras, esta cena). Sem foco, `foco` é
 * null e cada jogo funciona como sempre.
 *
 * O foco vive só na memória. Recarregar a página ou voltar ao fliperama solta o foco;
 * nada disso é gravado no save.
 */
import { signal } from '@preact/signals';

export interface FocoJogo {
  /** Ids de kanji do KanjiMon (k:日). */
  kanji?: readonly string[];
  /** Ids de palavra (w:水), de qualquer parte do conteúdo. */
  palavras?: readonly string[];
  /** Modo do Kana Beat. */
  kana?: 'hiragana' | 'katakana';
  /** Pontos do Kumitate (wa, no, masu...). */
  pontos?: readonly string[];
  /** Cena da Aventura. */
  cena?: string;
  /** Situação da Conversa. */
  conversa?: string;
  /** Lugar da Cena Viva. */
  lugar?: string;
  /** Só estes kana (a:あ, ak:ア): os que o Módulo 0 já ensinou. */
  kanaIds?: readonly string[];
  /** Só estas cenas da Aventura podem abrir. */
  cenas?: readonly string[];
  /** Só estes lugares da Cena Viva podem abrir. */
  lugares?: readonly string[];
  /** Só estas etapas da Cena Viva entram na rodada: as que o curso já ensinou. */
  etapasCena?: readonly string[];
}

export interface Foco extends FocoJogo {
  /** Missão da Jornada que abriu o jogo. */
  missao?: string;
  /** Unidade do curso que abriu o jogo: a saída volta para o curso. */
  unidade?: string;
  /** Nome curto do recorte, mostrado no jogo ("Comida e bebida"). */
  titulo: string;
  /**
   * Recorte do que o curso já ensinou (`curso/ensinado.ts`), posto ao abrir qualquer jogo do
   * fliperama sem missão nem unidade. A saída não leva a lugar nenhum além do fliperama.
   */
  ensinado?: true;
}

export const foco = signal<Foco | null>(null);

/**
 * Recorta uma lista pelo foco. Sem foco (ou recorte vazio), a lista fica como está; no recorte do
 * que o curso ensinou, nunca volta para a lista inteira (o jogo nem abre sem o bastante).
 */
export function recortar<T>(lista: readonly T[], ids: readonly string[] | undefined, idDe: (x: T) => string): readonly T[] {
  if (!ids) return lista;
  const estrito = foco.value?.ensinado === true;
  if (ids.length === 0) return estrito ? [] : lista;
  const quer = new Set(ids);
  const dentro = lista.filter((x) => quer.has(idDe(x)));
  return dentro.length > 0 || estrito ? dentro : lista;
}

/** Quem veio de uma missão ou de uma unidade: a saída volta para lá. O recorte do ensinado não conta. */
export const focoComVolta = (f: Foco | null): boolean => !!f && (!!f.missao || !!f.unidade);

/**
 * Antes de abrir uma tela: o recorte do que o curso ensinou entra aqui (`main.tsx` liga
 * `curso/ensinado.ts`), sem o core depender do curso.
 */
export const antesDeAbrir = new Set<(tela: string) => void>();
