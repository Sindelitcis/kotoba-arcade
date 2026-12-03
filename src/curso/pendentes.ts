/**
 * As partes que ficaram para trás em unidades já vencidas: o que nunca ganhou carta de memória.
 *
 * Dois caminhos levavam a isso (auditoria de retenção, segunda rodada, 03/12/2026):
 * - conteúdo que entrou numa unidade depois de a pessoa passar dela (os cumprimentos da a1-01, os
 *   pontos novos da versão 13 das partes): a migração dava a unidade por concluída, e as palavras e os
 *   pontos novos apareciam nas frases do A2 sem nunca terem sido apresentados nem entrarem na revisão;
 * - os kanji de unidade pulada sem eles (`semKanji`): o aviso pedia para fazer as partes de kanji, e o
 *   Continuar seguia para a frente.
 *
 * A carta decide, não a versão do save: quem já tinha migrado antes desta correção também é achado.
 */
import { UNIDADES } from '../content/curso';
import { foiApresentado } from '../core/ensino';
import type { CardState } from '../core/srs';
import { blocosDa, cartaDaPalavra, cartaDoPonto, cartasDoKanji, venceu, type Bloco, type CursoSave, type Lugar } from './motor';

/** As cartas que a parte apresenta (as mesmas que a tela registra no fim da apresentação). */
export function cartasQueApresenta(b: Bloco): string[] {
  if (b.tipo === 'palavras') return [...b.palavras.map(cartaDaPalavra), ...(b.kanji ?? []).flatMap(cartasDoKanji)];
  if (b.tipo === 'kanji') return b.kanji.flatMap(cartasDoKanji);
  if (b.tipo === 'gramatica') return b.pontos.map(cartaDoPonto);
  return [];
}

/**
 * A primeira parte, na ordem do curso, de uma unidade já vencida que apresenta algo que nunca ganhou
 * carta. Para na primeira unidade ainda não vencida: dali em diante, o caminho normal ensina.
 *
 * De passagem, tira de `semKanji` a unidade cujos kanji já foram todos apresentados (a pessoa fez as
 * partes de kanji): a prova e o fliperama passam a contar com eles.
 */
export function partePendente(save: CursoSave, cards: Readonly<Record<string, CardState>>): Lugar | null {
  for (const u of UNIDADES) {
    if (!venceu(save, u.id)) return null;
    if (save.semKanji?.includes(u.id) && u.kanji.flatMap(cartasDoKanji).every((k) => foiApresentado(cards, k))) {
      const resto = save.semKanji.filter((x) => x !== u.id);
      if (resto.length > 0) save.semKanji = resto;
      else delete save.semKanji;
    }
    const bloco = blocosDa(u).findIndex((b) => cartasQueApresenta(b).some((k) => !foiApresentado(cards, k)));
    if (bloco >= 0) return { unidade: u, bloco };
  }
  return null;
}
