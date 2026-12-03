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
import { GRAMATICA, nomeDaUnidade, UNIDADES, type Unidade } from '../content/curso';
import { REGRAS } from '../content/curso/regras';
import { exemplosDoPonto, type Exemplo } from '../curso/exemplos';
import { ensinado } from '../curso/ensinado';
import type { CursoSave } from '../curso/motor';
import { pontosDaPergunta } from './pontos';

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
 * Os itens que a busca acha: primeiro os que a pergunta cita (`pontosDaPergunta`, a mesma leitura
 * do chat), depois os que têm todas as palavras no título, no sentido, na regra ou no id. O que
 * ainda não foi ensinado só é achado pelo título e pelo id: a regra dele ainda não aparece.
 */
export function buscarNaConsulta(itens: readonly ItemDaConsulta[], busca: string): ItemDaConsulta[] {
  const b = busca.trim();
  if (!b) return [...itens];
  const citados = pontosDaPergunta(b, 12);
  const termos = normal(b).split(/[\s,;/]+/).filter(Boolean);
  const porTexto = itens.filter((i) => {
    const onde = normal([i.ponto, i.titulo, i.pt ?? '', i.ensinado ? (i.regra ?? '') : ''].join(' '));
    return termos.every((t) => onde.includes(t));
  });
  const primeiro = citados.map((g) => itens.find((i) => i.ponto === g)).filter((i): i is ItemDaConsulta => !!i);
  return [...new Set([...primeiro, ...porTexto])];
}

export const ondeVem = (i: ItemDaConsulta): string => `Vem na ${nomeDaUnidade(i.unidade)}`;
