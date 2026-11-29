// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { REGRAS } from '../src/content/curso/regras';
import { AULAS_DO_CURSO } from '../src/content/curso/aulas';
import { exemplosDoPonto } from '../src/curso/exemplos';

// A auditoria de 29/11/2026 (revisor pedagógico, anexo B): regras que ensinavam errado ou pela metade.
describe('regras dos pontos de gramática', () => {
  const regra = (p: string) => REGRAS[p]?.regra ?? '';

  it('が da existência não contradiz o exemplo かぎは かばんの なかに あります', () => {
    expect(regra('ga-sujeito')).not.toMatch(/e não com は/);
    expect(regra('ga-sujeito')).toContain('かぎは かばんの なかに あります');
  });

  it('casual: depois de adjetivo い o です só cai (nunca たかいだ)', () => {
    expect(regra('casual')).toContain('nunca たかいだ');
    expect(regra('casual')).toMatch(/palavra de coisa e de adjetivo な, ele vira だ/);
  });

  it('でしょう também vem depois do verbo', () => {
    expect(regra('deshou')).toContain('ふるでしょう');
  });

  it('がる só para sentimento, sensação e vontade', () => {
    expect(regra('garu')).toMatch(/só para sentimento/);
    expect(regra('garu')).toContain('たかい');
  });

  it('idade, contadores e ligações com nome e adjetivo な', () => {
    for (const x of ['いっさい', 'はっさい', 'じゅっさい', 'はたち']) expect(regra('nansai')).toContain(x);
    expect(regra('contador-nin')).toContain('よにん');
    expect(regra('node')).toContain('がくせいなので');
    expect(regra('you-da')).toContain('のようです');
    expect(regra('sou-ouvi')).toContain('あめだそうです');
    expect(regra('meirei')).toContain('しろ');
    expect(regra('meirei')).toContain('こい');
    expect(regra('kanoukei')).toContain('みれる');
  });

  it('keigo cita os verbos que trocam inteiros', () => {
    for (const x of ['なさる', 'ごらんに なる', 'ごぞんじ']) expect(regra('sonkeigo')).toContain(x);
    for (const x of ['うかがう', 'はいけんする', 'もうします']) expect(regra('kenjougo')).toContain(x);
  });

  it('a aula dos números não manda usar よん e なな nas horas e nos meses', () => {
    const falas = (AULAS_DO_CURSO['a1-02'] ?? []).map((q) => q.fala).join(' ');
    expect(falas).not.toContain('Na dúvida, use a primeira');
    expect(falas).toContain('{よじ}');
    expect(falas).toContain('{くがつ}');
  });

  it('o みる de 〜てみる é o auxiliar (tentar), não 見る (ver)', () => {
    for (const e of exemplosDoPonto('te-miru')) for (const p of e.pecas) expect(p.base, e.jp).not.toBe('見る');
  });
});
