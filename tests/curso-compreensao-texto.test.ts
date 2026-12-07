// @vitest-environment node
/**
 * As perguntas de compreensão da leitura (`compreensao.ts`) ficaram para trás quando os textos
 * mudaram (a história do Rafael no Japão, quarta rodada): a certa de "Onde a Yamada trabalha?" era
 * "Numa loja", e o texto diz restaurante; a1-17 perguntava há quanto tempo a pessoa estudava, coisa
 * que o texto não diz, e dava "Ir ao Japão" para quem já mora lá e quer ir à praia; a vaga da a2-07
 * era "Na padaria", com a certa ("Na konbini perto de casa") entre as erradas; a2-09 dizia que caiu
 * um prato, e foi o pão. Quem lia certo errava (sexta rodada da auditoria, 05/12/2026).
 *
 * Cada palavra que conta da certa tem de estar na frase de apoio (ou na vizinha), e nenhuma errada
 * pode ser uma frase que o apoio diz.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { COMPREENSAO } from '../src/curso/compreensao';
import { leituraDa, type Leitura } from '../src/curso/exemplos';
import { leituraDaProva, textosDoSimulado } from '../src/curso/leituras-do-simulado';
import type { PerguntaDeCompreensao } from '../src/curso/compreensao';

const PEQUENAS = new Set(
  'o a os as um uma uns umas de do da dos das em no na nos nas num numa ao aos à às e é ele ela que com para por se me só muito mais também sempre era foi tem está porque'.split(' '),
);
/** O começo da palavra: "apimentado" e "apimentada", "leio" e "lê" não, por isso os sinônimos abaixo. */
const raiz = (w: string) => w.slice(0, 4);
const raizes = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N} ]/gu, ' ')
    .split(/\s+/u)
    .filter((w) => w && !PEQUENAS.has(w))
    .map(raiz);
/** O que a certa diz com outra palavra do que o texto (a pergunta resume a frase). */
const MESMO: Readonly<Record<string, string>> = {
  'lê': 'leio',
  junto: 'comi',
  talvez: 'pare',
  veterana: 'senp',
  leu: 'li',
  toma: 'tomo',
  ligar: 'ligu',
  vai: 'vou',
};
/** A certa que resume o texto com palavras dela (o aviso diz o dia certo e conta quem põe no outro). */
const RESUMOS: ReadonlySet<string> = new Set(['Gente pondo vidro no dia errado']);

const textos: { nome: string; t: Leitura; ps: readonly PerguntaDeCompreensao[] }[] = UNIDADES.flatMap((u) => {
  const t = leituraDa(u);
  const ps = COMPREENSAO[u.id];
  const p = leituraDaProva(u);
  return [...(t && ps ? [{ nome: u.id, t, ps }] : []), ...(p ? [{ nome: `${u.id}, prova`, t: p.t, ps: p.perguntas }] : []), ...textosDoSimulado(u).map((x, i) => ({ nome: `${u.id}, simulado ${i + 1}`, t: x.t, ps: x.perguntas }))];
});

describe('as perguntas de compreensão batem com o texto', () => {
  it('há textos com perguntas da unidade e do simulado', () => {
    expect(textos.filter((x) => x.nome.includes('simulado')).length).toBeGreaterThan(3);
    expect(textos.length).toBeGreaterThan(30);
  });
  for (const { nome, t, ps } of textos) {
    it(`${nome}: a certa está no texto, perto da frase de apoio`, () => {
      for (const p of ps) {
        if (RESUMOS.has(p.certa)) continue;
        // A frase de apoio, as vizinhas e o título (o assunto: "a festa").
        const perto = [...[p.apoio - 1, p.apoio, p.apoio + 1].flatMap((i) => (t.frases[i] ? raizes(t.frases[i].pt) : [])), ...raizes(t.titulo)];
        const faltam = p.certa
          .toLowerCase()
          .replace(/[^\p{L}\p{N} ]/gu, ' ')
          .split(/\s+/u)
          .filter((w) => w && !PEQUENAS.has(w))
          .filter((w) => !perto.includes(raiz(w)) && !(MESMO[w] && perto.includes(MESMO[w])));
        expect(faltam, `${p.pergunta} → ${p.certa} (apoio: ${t.frases[p.apoio]?.pt})`).toEqual([]);
      }
    });
    it(`${nome}: nenhuma errada repete a frase de apoio`, () => {
      for (const p of ps) {
        const apoio = raizes(t.frases[p.apoio]?.pt ?? '');
        for (const e of p.erradas) {
          const w = raizes(e);
          // Com duas palavras ou mais: "Às onze" (o filme começa às onze) e "Uma hora" (o trem levou três) valem.
          expect(w.length > 1 && w.every((x) => apoio.includes(x)), `${p.pergunta} → errada "${e}" (apoio: ${t.frases[p.apoio]?.pt})`).toBe(false);
        }
      }
    });
  }
});
