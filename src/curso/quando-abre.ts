/**
 * Quando uma coisa do fliperama abre, dito antes do clique: "Abre depois da unidade 5 do A1".
 *
 * A conta simula o caminho normal do curso: primeiro o kana do Módulo 0, depois as unidades
 * aprovadas uma a uma, na ordem. A primeira parada em que `abre` vira verdade é a resposta.
 * Quem está no meio de uma unidade pode ver a coisa abrir um pouco antes, nunca depois.
 */
import { UNIDADES, type Unidade } from '../content/curso';
import type { CursoSave } from './motor';

export type QuandoAbre = { tipo: 'kana' } | { tipo: 'unidade'; unidade: Unidade } | { tipo: 'fim' };

const saves = new Map<number, CursoSave>();

/** O save de quem fez o kana e passou nas `n` primeiras unidades (sempre o mesmo objeto: não mexa nele). */
export function saveAte(n: number): CursoSave {
  const pronto = saves.get(n);
  if (pronto) return pronto;
  const provas: CursoSave['provas'] = {};
  for (const u of UNIDADES.slice(0, n)) provas[u.id] = { melhor: 1, aprovada: true, tentativas: 1 };
  const save: CursoSave = { feitos: {}, concluidas: {}, provas, pulouKana: true };
  saves.set(n, save);
  return save;
}

/** A primeira parada do curso em que `abre` fica verdadeiro. */
export function quandoAbre(abre: (save: CursoSave) => boolean): QuandoAbre {
  if (abre(saveAte(0))) return { tipo: 'kana' };
  // Busca binária: abrir é monótono (o que o curso ensina só cresce).
  let lo = 1;
  let hi = UNIDADES.length;
  if (!abre(saveAte(hi))) return { tipo: 'fim' };
  while (lo < hi) {
    const meio = Math.floor((lo + hi) / 2);
    if (abre(saveAte(meio))) hi = meio;
    else lo = meio + 1;
  }
  return { tipo: 'unidade', unidade: UNIDADES[lo - 1] as Unidade };
}

/** "Abre depois do kana", "Abre depois da unidade 5 do A1". */
export function textoQuandoAbre(q: QuandoAbre): string {
  if (q.tipo === 'kana') return 'Abre depois do kana';
  if (q.tipo === 'fim') return 'Abre no fim do curso';
  return `Abre depois da unidade ${q.unidade.numero} do ${q.unidade.nivel}`;
}
