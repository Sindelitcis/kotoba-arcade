/**
 * Os textos de leitura do simulado (content/curso/leituras-simulado.ts), montados com o vocabulário
 * do nível. Não aparecem em nenhuma unidade: o simulado mede leitura de texto novo.
 */
import { UNIDADES, type Unidade } from '../content/curso';
import { ESCUTAS_DO_SIMULADO, LEITURAS_DO_SIMULADO } from '../content/curso/leituras-simulado';
import type { PerguntaDeCompreensao } from './compreensao';
import { montarLinha, type Exemplo, type Leitura } from './exemplos';

export interface TextoDoSimulado {
  t: Leitura;
  perguntas: readonly PerguntaDeCompreensao[];
}

const cache = new Map<string, readonly TextoDoSimulado[]>();

/** Os textos do simulado da unidade de revisão `u` (vazio nas outras). */
export function textosDoSimulado(u: Unidade): readonly TextoDoSimulado[] {
  let x = cache.get(u.id);
  if (!x) {
    x = (LEITURAS_DO_SIMULADO[u.id] ?? []).map((l) => ({
      t: { titulo: l.titulo, frases: l.frases.map((f) => montarLinha(`simulado:${u.id}`, u, f)) },
      perguntas: l.perguntas.map((p) => ({ pergunta: p.pergunta, certa: p.certa, erradas: p.erradas, apoio: p.apoio })),
    }));
    cache.set(u.id, x);
  }
  return x;
}

/** Os textos de todos os simulados até a unidade, na ordem do curso. */
export const textosDoSimuladoAte = (u: Unidade): readonly TextoDoSimulado[] => UNIDADES.filter((y) => y.ordem <= u.ordem).flatMap(textosDoSimulado);

const escutas = new Map<string, readonly Exemplo[]>();

/** As frases novas da escuta do simulado da unidade de revisão `u` (vazio nas outras). */
export function escutaDoSimulado(u: Unidade): readonly Exemplo[] {
  let x = escutas.get(u.id);
  if (!x) {
    x = (ESCUTAS_DO_SIMULADO[u.id] ?? []).map((f) => montarLinha(`simulado-escuta:${u.id}`, u, f));
    escutas.set(u.id, x);
  }
  return x;
}

/** As frases novas de escuta de todos os simulados até a unidade, na ordem do curso. */
export const escutaDoSimuladoAte = (u: Unidade): readonly Exemplo[] => UNIDADES.filter((y) => y.ordem <= u.ordem).flatMap(escutaDoSimulado);
