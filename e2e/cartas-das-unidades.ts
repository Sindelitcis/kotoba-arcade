/**
 * As cartas que as partes das unidades pedidas apresentam (`pendentes.ts`). Carregado pelo Vite
 * (`cartasDasUnidades` em `apoio.ts`): o motor importa JSON, que o carregador do Playwright não aceita.
 */
import { blocosDa, unidadePorId } from '../src/curso/motor';
import { cartasQueApresenta } from '../src/curso/pendentes';

export function cartas(ids: readonly string[]): string[] {
  return ids.flatMap((id) => {
    const u = unidadePorId(id);
    return u ? blocosDa(u).flatMap(cartasQueApresenta) : [];
  });
}
