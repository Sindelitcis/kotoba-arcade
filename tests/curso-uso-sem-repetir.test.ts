import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { usoDa } from '../src/curso/exemplos';

// Rodada 8 da auditoria dos 5 pilares (08/12/2026), pilar 1, M1: a mesma frase de Palavras em uso
// voltava na mesma unidade (店がねだんを下げました, 目がいたいです) e em unidades diferentes.
describe('Palavras em uso: nenhuma frase se repete no curso', () => {
  it('cada frase de uso aparece uma vez só', () => {
    const vistas = new Map<string, string>();
    const repetidas: string[] = [];
    for (const u of UNIDADES) {
      for (const e of usoDa(u)) {
        const jp = e.jp.replace(/[。！？!?]$/u, '');
        const antes = vistas.get(jp);
        if (antes) repetidas.push(`${jp} (${antes} e ${u.id})`);
        else vistas.set(jp, u.id);
      }
    }
    expect(repetidas).toEqual([]);
  });
});
