import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { GRAMATICA_EM_KANA } from '../src/content/curso/exemplos';
import { MODELOS, TAREFAS } from '../src/content/curso/tarefas';
import { problemasDaLinha } from '../src/curso/exemplos';
import { gramaticaAte } from '../src/curso/exercicios';

const unidade = (id: string) => UNIDADES.find((u) => u.id === id)!;

describe('respostas-modelo das tarefas', () => {
  it('toda tarefa tem a sua resposta-modelo, na mesma ordem', () => {
    for (const [id, ts] of Object.entries(TAREFAS)) {
      expect(MODELOS[id], id).toBeDefined();
      expect(MODELOS[id]!.length, id).toBe(ts.length);
    }
    expect(Object.keys(MODELOS).sort()).toEqual(Object.keys(TAREFAS).sort());
    expect(Object.values(MODELOS).flat().filter((m) => m !== null).length).toBeGreaterThanOrEqual(70);
  });

  it('só usam palavra, kanji, forma e gramática já ensinados até a unidade', () => {
    const erros: string[] = [];
    for (const [id, ms] of Object.entries(MODELOS))
      for (const m of ms)
        for (const l of m ?? []) {
          const ordem = unidade(id).ordem;
          erros.push(...problemasDaLinha(`modelo ${id}`, ordem, l));
          const vistas = gramaticaAte(ordem);
          for (const p of l.pecas) {
            const t = p.split('=')[0]!.split('<')[0]!;
            if (GRAMATICA_EM_KANA.has(t) && t !== '、' && t !== 'さん' && !vistas.has(t)) erros.push(`modelo ${id}: ${t}`);
          }
        }
    expect(erros).toEqual([]);
  });
});
