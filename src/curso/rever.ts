/** Os cartões para rever o que a pessoa errou na prova (curso/ProvaTela.tsx). */
import { UNIDADES } from '../content/curso';
import { cartaoDaPalavra, cartaoDoKanji, cartaoDoPonto } from './cartoes';
import { palavraDoCurso, type ItemPratica } from './motor';
import { deItem, type Questao } from './prova';

/** O cartão de um item da prova, para rever o que errou. */
export function cartaoDe(item: ItemPratica) {
  if (item.tipo === 'palavra') {
    const p = palavraDoCurso(item.jp);
    return p ? cartaoDaPalavra(p) : null;
  }
  for (const u of UNIDADES) for (const k of u.kanji) if (`k:${k.k}:${k.leitura}` === item.id) return cartaoDoKanji(k, u.id);
  return null;
}

/**
 * Os cartões do que a pessoa errou: a palavra ou o kanji da questão e, nas questões de frase
 * (completar, escuta, texto), o ponto de gramática da frase, uma vez só.
 */
export function cartoesParaRever(erradas: readonly Questao[]) {
  const pontos = new Set<string>();
  const out: NonNullable<ReturnType<typeof cartaoDe>>[] = [];
  for (const x of erradas) {
    if (deItem(x)) {
      const c = cartaoDe(x.item);
      if (c) out.push(c);
      continue;
    }
    const ponto = x.frase.ponto;
    const u = UNIDADES.find((un) => un.gramatica.includes(ponto));
    if (!u || pontos.has(ponto)) continue;
    pontos.add(ponto);
    out.push(cartaoDoPonto(ponto, u.id));
  }
  return out;
}

