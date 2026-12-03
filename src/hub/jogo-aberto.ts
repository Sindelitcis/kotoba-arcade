/**
 * O fliperama diz antes do clique o que está trancado (re-revisão de 02/12/2026: no zero, os 10 jogos
 * e o "Jogar agora KanjiMon" pareciam abertos e todos levavam ao aviso "abre mais adiante").
 */
import { cursoTerminado, ehJogoDoFliperama, recorteDoJogo } from '../curso/ensinado';
import type { CursoSave } from '../curso/motor';
import { quandoAbre, type QuandoAbre } from '../curso/quando-abre';

/** O jogo abre com o que o curso já ensinou? Telas fora do recorte sempre abrem. */
export function jogoAberto(tela: string, save: CursoSave): boolean {
  if (!ehJogoDoFliperama(tela) || cursoTerminado(save)) return true;
  const r = recorteDoJogo(tela, save);
  return r.tem >= r.precisa;
}

const cache = new Map<string, QuandoAbre>();

/** Em que ponto do curso o jogo abre. */
export function quandoAbreOJogo(tela: string): QuandoAbre {
  let q = cache.get(tela);
  if (!q) {
    q = quandoAbre((s) => jogoAberto(tela, s));
    cache.set(tela, q);
  }
  return q;
}
