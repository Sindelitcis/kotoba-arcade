// @vitest-environment node
/**
 * Avaliação cega de 08/12/2026, item 8: na ordem errada, o montar dizia sempre "o verbo e o que
 * fecha a frase ficam no fim", até com o です já no fim (ラファエルはわたしです). E o "Por que errei?"
 * da prova, no montar, falou da regra dos cumprimentos em vez da ordem. A dica agora segue o erro.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { exemplosDaUnidade } from '../src/curso/exemplos';
import { montarProva, type QuestaoDeProducao } from '../src/curso/prova';
import { DICA_DO_MONTAR, dicaDoMontar, erroDaQuestao } from '../src/professor/erros';

const exemplos = UNIDADES.flatMap(exemplosDaUnidade);
const frase = (jp: string) => {
  const e = exemplos.find((x) => x.jp === jp);
  if (!e) throw new Error(`a frase ${jp} sumiu do curso`);
  return e;
};

describe('a dica do montar segue o erro', () => {
  it('assunto trocado (ラファエルはわたしです): fala do assunto, não do fim', () => {
    const d = dicaDoMontar(frase('わたしはラファエルです。'), ['ラファエル', 'は', 'わたし', 'です']);
    expect(d).toContain('assunto');
    expect(d).toContain('わたしは');
    expect(d).not.toMatch(/fim/u);
  });

  it('o fim fora do lugar: fala do fim', () => {
    expect(dicaDoMontar(frase('わたしはラファエルです。'), ['わたし', 'は', 'です', 'ラファエル'])).toMatch(/です fica no fim/u);
    expect(dicaDoMontar(frase('だれですか。'), ['か', 'だれ', 'です'])).toMatch(/か/u);
  });

  it('a partícula longe da palavra dela', () => {
    const e = exemplos.find((x) => {
      const ts = x.pecas.map((p) => p.t);
      return !ts.includes('は') && !ts.includes('、') && ts.length === 5 && ['で', 'に'].includes(ts[1]!) && ts[3] === 'を';
    })!;
    expect(e).toBeDefined();
    const ts = e.pecas.map((p) => p.t);
    const trocada = [ts[0]!, ts[3]!, ts[2]!, ts[1]!, ts[4]!];
    expect(dicaDoMontar(e, trocada)).toBe(`A partícula を vem logo depois da palavra que ela marca: ${ts[2]}を.`);
  });

  it('sem erro reconhecido, a dica geral não fala de fim', () => {
    expect(DICA_DO_MONTAR).not.toMatch(/fim/u);
  });

  it('o "Por que errei?" da prova, no montar fora de ordem, pede para explicar a ordem', () => {
    const u = UNIDADES.find((x) => x.id === 'a1-03')!;
    const q = montarProva(u, 'AAAA').questoes.find((x): x is QuestaoDeProducao => x.tipo === 'montar')!;
    const pecas = q.certa.split(' ');
    const errada = [...pecas.slice(1), pecas[0]!].join(' ');
    const erro = erroDaQuestao(q, errada, u.id);
    expect(erro.enunciado).toContain('Tipo de erro: ORDEM');
    expect(erro.enunciado).toContain('Explique a ORDEM');
  });
});
