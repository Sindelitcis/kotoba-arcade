/**
 * A consulta de gramática sem a professora (sem internet, teto do dia, sem saldo): todos os pontos
 * do curso, com a regra do cartão (content/curso/regras.ts) e um exemplo do curso. Antes, sem ela,
 * só sobrava o Aprofundar (F4), com ficha para 19 dos 149 pontos (auditoria de 03/12/2026, pilar 3, L18).
 *
 * O ponto já ensinado (`curso/ensinado.ts`) abre com a regra; o que ainda vem mostra só o nome e a
 * unidade, como o cadeado do fliperama. A busca aceita japonês (は, たら, ている), português
 * ("condicional", "adjetivo", "passado") e o id do ponto.
 */
import { signal } from '@preact/signals';
import { GRAMATICA, nomeDaUnidade, palavrasDa, UNIDADES, type Unidade } from '../content/curso';
import { REGRAS } from '../content/curso/regras';
import { exemplosDoPonto, type Exemplo } from '../curso/exemplos';
import { ensinado } from '../curso/ensinado';
import type { CursoSave } from '../curso/motor';
import { chavesDosPontos, pontosDaPergunta } from './pontos';

/** A consulta aberta por cima do curso (o mapa, a página da unidade e a professora abrem). */
export const consultaAberta = signal(false);

export interface ItemDaConsulta {
  ponto: string;
  unidade: Unidade;
  /** O padrão (GRAMATICA do N5/N4) e o que quer dizer. */
  titulo: string;
  pt?: string;
  ensinado: boolean;
  /** Só no ensinado. */
  regra?: string;
  exemplo?: Exemplo;
}

export function itensDaConsulta(curso: CursoSave): ItemDaConsulta[] {
  const pontos = ensinado(curso).pontos;
  return UNIDADES.flatMap((u) =>
    u.gramatica.map((g) => {
      const r = REGRAS[g];
      const sim = pontos.has(g);
      const ex = sim ? exemplosDoPonto(g)[0] : undefined;
      return {
        ponto: g,
        unidade: u,
        titulo: GRAMATICA[g] ?? g,
        ...(r?.pt ? { pt: r.pt } : {}),
        ensinado: sim,
        ...(sim && r ? { regra: r.regra } : {}),
        ...(ex ? { exemplo: ex } : {}),
      };
    }),
  );
}

/** Sem acento e em minúsculas: "condição" acha "condicao". */
const normal = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * As palavras do aluno que não estão no título nem na regra (auditoria dos 5 pilares, terceira
 * rodada: "obrigação", "proibição", "experiência", "transitivo" e "comparação" não achavam nada, e
 * "parece" achava os pontos em que a regra diz "aparece"). Valem no começo da palavra, já sem acento.
 */
const SINONIMOS: readonly [RegExp, readonly string[]][] = [
  [/\b(in)?transitiv/, ['jidou-tadou']],
  [/\bobrigac|\bter (de|que)\b|\btem (de|que)\b|\bprecis/, ['nakereba']],
  [/\bproib|\bnao (se )?pode\b|\bnao e permitido/, ['tewa-ikenai']],
  [/\bpermiss|\bpode\b|\bposso\b/, ['temo-ii']],
  [/\bexperienc|\bja fiz|\bnunca fiz/, ['ta-koto-ga-aru']],
  [/\brelativ|\bdescreve (um )?nome/, ['meishi-shuushoku']],
  [/\bcompar|\bmais (do )?que\b|\bmenos (do )?que\b/, ['yori-hikaku']],
  [/\bexplica/, ['ndesu']],
  [/\bcumpriment|\bbom dia|\bboa (tarde|noite)|\bobrigad/, ['aisatsu', 'aisatsu-ie']],
  [/\bquer(o|er|ia)?\b|\bvontade|\bdesej/, ['tai']],
  [/\bparec|\baparenc/, ['sou-aparencia', 'you-da', 'rashii']],
  [/\bso\b|\bsomente|\bapenas/, ['dake-shika']],
  [/\bopiniao|\bacho que|\bachar\b/, ['to-omoimasu']],
  [/\bexist|\bhaver\b|\btem um/, ['aru-iru']],
  // Em japonês, quando a forma do título é longa e a busca é a forma curta ou as duas palavras.
  [/しか/u, ['dake-shika']],
  [/ある.*いる|いる.*ある/u, ['aru-iru']],
  // Terceira rodada, A1: 知る, のまされる e "se" não achavam o ponto.
  [/知|しる|しって|しりません|しらない|\bsaber\b|\bsei\b/u, ['te-imasu']],
  [/[まかがたばらわな]される|させられ/u, ['shieki-ukemi']],
  [/^se$|\bse eu\b|\bse (for|tiver|chover)\b/, ['tara', 'ba', 'to-condicao', 'nara']],
];

/** O kanji das palavras do curso com a leitura dele (思 → おも, 行 → い): o aluno digita と思います. */
let deKanji: [string, string][] | null = null;
function kanjiParaKana(t: string): string {
  if (!deKanji) {
    const m = new Map<string, string>();
    for (const u of UNIDADES)
      for (const p of palavrasDa(u)) {
        if (!/[一-鿿]/u.test(p.jp)) continue;
        // A terminação em kana igual nos dois lados sai: 思う/おもう dá 思 → おも.
        let a = p.jp;
        let b = p.kana;
        while (a && b && a.at(-1) === b.at(-1) && !/[一-鿿]/u.test(a.at(-1)!)) {
          a = a.slice(0, -1);
          b = b.slice(0, -1);
        }
        if (a && b && !m.has(a)) m.set(a, b);
      }
    deKanji = [...m].sort((x, y) => y[0].length - x[0].length);
  }
  let out = t;
  for (const [k, v] of deKanji) if (out.includes(k)) out = out.split(k).join(v);
  return out;
}

/** A forma negativa casual e a educada são a mesma busca (いけない = いけません). */
const comNegativas = (t: string): string[] => {
  const out = new Set([t]);
  out.add(t.replace(/ならない/gu, 'なりません').replace(/いけない/gu, 'いけません'));
  out.add(t.replace(/なりません/gu, 'ならない').replace(/いけません/gu, 'いけない'));
  return [...out];
};

/**
 * Os itens que a busca acha: primeiro os dos sinônimos, depois os que a pergunta cita
 * (`pontosDaPergunta`, a mesma leitura do chat, também com o kanji lido em kana), depois os que
 * têm todas as palavras no começo de uma palavra do título, do sentido, da regra ou do id. O que
 * ainda não foi ensinado só é achado pelo título, pelo id e pelos sinônimos: a regra dele ainda não aparece.
 */
export function buscarNaConsulta(itens: readonly ItemDaConsulta[], busca: string): ItemDaConsulta[] {
  const b = busca.trim();
  if (!b) return [...itens];
  const nb = normal(b);
  const porSinonimo = SINONIMOS.filter(([re]) => re.test(nb)).flatMap(([, gs]) => gs);
  const variantes = [...new Set([b, kanjiParaKana(b)].flatMap(comNegativas))];
  // O ponto vem na melhor posição que teve em alguma das formas (なりません e ならない).
  const posicao = new Map<string, number>();
  for (const v of variantes) pontosDaPergunta(v, 12).forEach((g, k) => posicao.set(g, Math.min(posicao.get(g) ?? k, k)));
  const citados = [...posicao].sort((x, y) => x[1] - y[1]).map(([g]) => g);
  // A forma longa e inteira do ponto (なければならない, てはいけません) vem antes das curtas (ない).
  const longas: [string, number][] = [];
  for (const [g, ts] of chavesDosPontos()) {
    const maior = Math.max(0, ...ts.filter((t) => t.length >= 4 && variantes.some((v) => v.includes(t))).map((t) => t.length));
    if (maior) longas.push([g, maior]);
  }
  const porForma = longas.sort((x, y) => y[1] - x[1]).map(([g]) => g);
  const termos = nb.split(/[\s,;/]+/).filter(Boolean);
  const comecoDePalavra = (onde: string, t: string) => onde.split(/[^a-z0-9぀-ヿ一-鿿-]+/u).some((w) => w.startsWith(t) || (/[^a-z0-9]/.test(t) && w.includes(t)));
  const porTexto = itens.filter((i) => {
    const onde = normal([i.ponto, i.titulo, i.pt ?? '', i.ensinado ? (i.regra ?? '') : ''].join(' '));
    return termos.every((t) => comecoDePalavra(onde, t));
  });
  const porId = (g: string) => itens.find((i) => i.ponto === g);
  const primeiro = [...porSinonimo, ...porForma, ...citados].map(porId).filter((i): i is ItemDaConsulta => !!i);
  return [...new Set([...primeiro, ...porTexto])];
}

export const ondeVem = (i: ItemDaConsulta): string => `Vem na ${nomeDaUnidade(i.unidade)}`;
