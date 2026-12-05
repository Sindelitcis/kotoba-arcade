/**
 * Terceira rodada da auditoria dos 5 pilares (04/12/2026), pilar 3: a busca da Consulta não tinha
 * sinônimo, não lia kanji (と思います não achava おもいます), separava ない de ません e casava pedaço de
 * palavra ("parece" achava "aparece"). Estas são as buscas da tabela da auditoria.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { emptySave } from '../src/core/save';
import { ensureCursoSave } from '../src/curso/motor';
import { buscarNaConsulta, itensDaConsulta } from '../src/professor/consulta';

function cursoAte(n: number) {
  const save = emptySave(0);
  const concluidas: Record<string, number> = {};
  const feitos: Record<string, number> = {};
  for (const u of UNIDADES.slice(0, n)) {
    concluidas[u.id] = 1;
    feitos[u.id] = 999;
  }
  save.games.curso = { feitos, concluidas, provas: {} };
  return ensureCursoSave(save.games);
}

describe('a busca da Consulta acha o ponto pelas palavras do aluno', () => {
  const itens = itensDaConsulta(cursoAte(UNIDADES.length));
  const achou = (busca: string, n = 3) => buscarNaConsulta(itens, busca).slice(0, n).map((i) => i.ponto);
  const casos: [string, string][] = [
    ['transitivo', 'jidou-tadou'],
    ['intransitivo', 'jidou-tadou'],
    ['obrigação', 'nakereba'],
    ['proibição', 'tewa-ikenai'],
    ['experiência', 'ta-koto-ga-aru'],
    ['oração relativa', 'meishi-shuushoku'],
    ['comparação', 'yori-hikaku'],
    ['mais que', 'yori-hikaku'],
    ['explicação', 'ndesu'],
    ['bom dia', 'aisatsu'],
    ['quero comer', 'tai'],
    ['parece', 'sou-aparencia'],
    ['parece', 'you-da'],
    ['parece', 'rashii'],
    ['と思います', 'to-omoimasu'],
    ['なければなりません', 'nakereba'],
    ['なければならない', 'nakereba'],
    ['てはいけない', 'tewa-ikenai'],
    ['てはいけません', 'tewa-ikenai'],
    ['しか', 'dake-shika'],
    ['ある いる', 'aru-iru'],
    ['知る', 'te-imasu'],
    ['知りません', 'te-imasu'],
    ['のまされる', 'shieki-ukemi'],
    ['se', 'tara'],
    ['se', 'ba'],
  ];
  for (const [busca, ponto] of casos)
    it(`"${busca}" acha ${ponto} entre os primeiros`, () => {
      expect(achou(busca)).toContain(ponto);
    });

  it('"parece" não acha os pontos em que a regra só diz "aparece"', () => {
    const r = buscarNaConsulta(itens, 'parece').map((i) => i.ponto);
    expect(r).not.toContain('ja-arimasen');
  });
});
