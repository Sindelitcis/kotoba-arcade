/**
 * Re-revisão de 02/12/2026 (UI, Alto 1): com o progresso zerado, Jornada > N5 > "Verbos na forma
 * ます" abria e pedia 毎日コーヒーを飲みます, e o Ouvir oferecia keigo e forma て. As lições em
 * quadrinhos e as aulas do Ouvir agora passam pelo mesmo recorte dos jogos.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { ensureCursoSave, type CursoSave } from '../src/curso/motor';
import { saveAte, textoQuandoAbre } from '../src/curso/quando-abre';
import { MISSOES } from '../src/jornada/etapas';
import { acharLicao, LICOES } from '../src/jornada/licoes';
import { licoesAbertas, missaoAbre, PONTOS_DA_LICAO, quandoAbreALicao } from '../src/jornada/recorte';
import { filaAberta, FILA } from '../src/ouvir/OuvirTela';

const zerado = (): CursoSave => ensureCursoSave({});

describe('Jornada e Ouvir só com o que o curso ensinou', () => {
  it('com o progresso zerado nenhuma lição em quadrinhos abre', () => {
    const abre = licoesAbertas(zerado());
    expect(abre).not.toBeNull();
    for (const l of LICOES) expect(abre?.(l.id), l.id).toBe(false);
  });

  it('"Verbos na forma ます" fica fechada até o curso ensinar ます', () => {
    const kana = licoesAbertas(saveAte(0));
    expect(kana?.('gram:g-masu')).toBe(false);
    // Quem já lê kana pode ver as expressões, que só pedem kana.
    expect(kana?.('expr:cumprimentos')).toBe(true);
    const q = quandoAbreALicao('gram:g-masu');
    expect(q.tipo).toBe('unidade');
    expect(textoQuandoAbre(q)).toMatch(/^Abre depois da unidade \d+ do A1$/);
  });

  it('a missão trancada não entra como próxima e não abre', () => {
    const save = zerado();
    const abertas = MISSOES.filter((m) => missaoAbre(m, save));
    expect(abertas).toHaveLength(0);
  });

  it('com o curso todo aprovado tudo abre', () => {
    const fim = saveAte(UNIDADES.length);
    expect(licoesAbertas(fim)).toBeNull();
    expect(filaAberta(fim)).toHaveLength(FILA.length);
  });

  it('o Ouvir do zero só tem "Como ouvir"', () => {
    expect(filaAberta(zerado()).map((a) => a.id)).toEqual(['ouvir:como']);
    // Keigo e forma て não aparecem para quem só fez o kana.
    const ids = filaAberta(saveAte(0)).map((a) => a.id);
    expect(ids).not.toContain('gram:g-keigo');
    expect(ids).not.toContain('gram:g-te-kudasai');
  });

  it('os pontos pedidos existem no curso e as lições existem na Jornada', () => {
    const pontos = new Set(UNIDADES.flatMap((u) => u.gramatica));
    for (const [id, ps] of Object.entries(PONTOS_DA_LICAO)) {
      expect(acharLicao(id), id).toBeDefined();
      for (const p of ps) expect(pontos.has(p), `${id}: ${p}`).toBe(true);
    }
    // Toda lição de gramática e de situação tem os pontos dela.
    for (const l of LICOES) if (/^(gram|sit):/.test(l.id)) expect(PONTOS_DA_LICAO[l.id], l.id).toBeDefined();
  });
});
