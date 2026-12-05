// @vitest-environment node
/**
 * Sétima rodada da auditoria dos 5 pilares (05/12/2026), pilar 4, M3: o convite com ませんか tem "Não"
 * na tradução ("Não quer jantar comigo?"), e a errada feita tirando a negação ("Quer jantar comigo?")
 * é o mesmo convite em português. Na a1-12, a errada também era verdade pelo texto ou pelo áudio (7 de
 * 3.072 questões). A pergunta negativa fica de fora da troca de negação, como a afirmativa já ficava.
 */
import { describe, expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { seededRng } from '../src/core/rng';
import { exemplosDaUnidade, leituraDa, dialogoDa, usoDa } from '../src/curso/exemplos';
import { perguntasDeUso } from '../src/curso/motor';
import { escutaDa, frasesDaEscuta } from '../src/curso/partes-novas';
import { montarProva, novaSemente, praticaDosErros } from '../src/curso/prova';
import { mudadasDaFrase } from '../src/curso/variantes';

vi.setConfig({ testTimeout: 900_000 });

const limpa = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/gu, ' ').trim();
const frasesDe = (u: (typeof UNIDADES)[number]) => [...exemplosDaUnidade(u), ...(leituraDa(u)?.frases ?? []), ...(dialogoDa(u)?.falas ?? []), ...usoDa(u), ...frasesDaEscuta(u)];
/** As frases ませんか do curso traduzidas com "Não", sem o "Não". */
const CONVITES = new Set(
  UNIDADES.flatMap(frasesDe)
    .filter((e) => /ませんか[。？?]?$/u.test(e.jp) && /(^|[^\p{L}])não(?![\p{L}])/iu.test(e.pt))
    .map((e) => limpa(e.pt.replace(/(^|[^\p{L}])não\s+/iu, '$1'))),
);

describe('o convite com ませんか sem o "Não" nunca é errada', () => {
  it('há convites no curso', () => {
    expect(CONVITES.size).toBeGreaterThan(3);
    expect(escutaDa).toBeDefined();
  });

  it('nas erradas feitas de cada frase do curso', () => {
    const achadas = UNIDADES.flatMap(frasesDe).flatMap((e) => mudadasDaFrase(e).filter((m) => CONVITES.has(limpa(m.pt))).map((m) => `${e.jp}: ${m.pt}`));
    expect(achadas).toEqual([]);
  });

  it('na prova, no simulado, na prática dos erros e em Palavras em uso (8 sementes)', () => {
    const achadas: string[] = [];
    let n = 0;
    for (const u of UNIDADES)
      for (let i = 0; i < 8; i++) {
        const p = montarProva(u, novaSemente(seededRng(300 + i)));
        const qs = [...p.questoes, ...praticaDosErros(u, p.questoes.flatMap((q) => ('frase' in q && q.frase ? [`f:${q.frase.jp}`] : [])), seededRng(i))];
        for (const q of qs) {
          if (!q.opcoes) continue;
          n++;
          for (const o of q.opcoes) if (o !== q.certa && CONVITES.has(limpa(o))) achadas.push(`${u.id} ${q.tipo}: "${o}" para "${q.certa}"`);
        }
        if (u.revisao) continue;
        for (const q of perguntasDeUso(u, usoDa(u), seededRng(i))) for (const o of q.opcoes) if (o !== q.exemplo.pt && CONVITES.has(limpa(o))) achadas.push(`${u.id} uso: "${o}"`);
      }
    expect(n).toBeGreaterThan(3000);
    expect(achadas).toEqual([]);
  });
});
