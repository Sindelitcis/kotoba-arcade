// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { REGRAS } from '../src/content/curso/regras';
import { AULAS_DO_CURSO } from '../src/content/curso/aulas';
import { exemplosDoPonto } from '../src/curso/exemplos';
import { conjugar, tabelaDoPonto } from '../src/curso/formas';
import { UNIDADES } from '../src/content/curso';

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

  it('pontos novos da auditoria nas unidades pedidas, com 4 a 6 exemplos', () => {
    const onde: Record<string, string> = { josuushi: 'a1-11', 'ni-iku-mokuteki': 'a1-07', 'adj-te': 'a1-10', 'jidou-tadou': 'a2-03' };
    for (const [ponto, id] of Object.entries(onde)) {
      expect(UNIDADES.find((u) => u.id === id)!.gramatica, ponto).toContain(ponto);
      const n = exemplosDoPonto(ponto).length;
      expect(n, ponto).toBeGreaterThanOrEqual(4);
      expect(n, ponto).toBeLessThanOrEqual(6);
      expect(regra(ponto).length, ponto).toBeGreaterThan(80);
    }
  });

  it('adjetivo na forma て: たかくて, よくて, しずかで, com tabela', () => {
    expect(conjugar({ jp: '高い', kana: 'たかい', tipo: 'adj-i' }, 'adj-te')).toBe('たかくて');
    expect(conjugar({ jp: 'いい', kana: 'いい', tipo: 'adj-i' }, 'adj-te')).toBe('よくて');
    expect(conjugar({ jp: 'しずか', kana: 'しずか', tipo: 'adj-na' }, 'adj-te')).toBe('しずかで');
    expect(tabelaDoPonto('adj-te', UNIDADES.find((u) => u.id === 'a1-10')!)).toBeDefined();
  });

  it('contadores: a regra traz a mudança de som (いっぽん, さんぼん, いっぷん)', () => {
    for (const s of ['いっぽん', 'さんぼん', 'いっぷん', 'いっぴき']) expect(regra('josuushi')).toContain(s);
  });
});

describe('par de verbos antes do てある', () => {
  it('jidou-tadou vem antes de te-aru na unidade 3 do A2 e contrasta あいている × あけてある', async () => {
    const { UNIDADES } = await import('../src/content/curso');
    const g = UNIDADES.find((u) => u.id === 'a2-03')!.gramatica;
    expect(g.indexOf('jidou-tadou')).toBe(g.indexOf('te-aru') - 1);
    const r = (await import('../src/content/curso/regras')).REGRAS['jidou-tadou']!.regra;
    for (const s of ['あく × あける', 'しまる × しめる', 'つく × つける', 'きえる × けす', 'こわれる × こわす', 'はじまる × はじめる', 'あいて います', 'あけて あります']) expect(r).toContain(s);
  });
});

describe('A2: unidade 5 mais leve e keigo junto na entrevista', () => {
  it('a unidade 5 fica com três formas de se; と vai para a 16; o humilde vem na 8 com o de respeito', async () => {
    const { UNIDADES } = await import('../src/content/curso');
    const g = (id: string) => UNIDADES.find((u) => u.id === id)!.gramatica;
    expect(g('a2-05')).toEqual(['tara', 'ba', 'nara']);
    expect(g('a2-06')).not.toContain('to-condicao');
    expect(g('a2-16')).toContain('to-condicao');
    expect(g('a2-08')).toEqual(expect.arrayContaining(['sonkeigo', 'kenjougo']));
    expect(g('a2-09')).not.toContain('kenjougo');
  });

  it('o diálogo da entrevista usa keigo de verdade: いらっしゃいますか, と もうします, ございます', async () => {
    const { DIALOGOS } = await import('../src/content/curso/dialogos');
    const texto = DIALOGOS['a2-08']!.falas.map((f) => f.pecas.map((p) => p.split(/[=<]/)[0]).join('')).join('|');
    for (const s of ['いらっしゃいますか', 'ともうします', 'ございます']) expect(texto).toContain(s);
  });
});

describe('kanji redistribuídos (auditoria, anexo B)', () => {
  // Re-revisão de 02/12: 今 e 半 passaram para a 16, que não tinha kanji nenhum.
  it('今 年 毎 半 午 後 saem das unidades 3, 8 e 12: 今 e 半 entram na 16, os outros na 17, com as palavras de volta com kanji', async () => {
    const { UNIDADES } = await import('../src/content/curso');
    const movidos = [...'今年毎半午後'];
    for (const u of UNIDADES.filter((x) => x.nivel === 'A1' && x.numero < 16)) {
      for (const k of u.kanji) expect(movidos, `${u.id} ${k.k}`).not.toContain(k.k);
    }
    const a16 = UNIDADES.find((u) => u.id === 'a1-16')!;
    const a17 = UNIDADES.find((u) => u.id === 'a1-17')!;
    for (const k of '今半') expect(a16.kanji.map((x) => x.k), k).toContain(k);
    for (const k of '年毎午後') expect(a17.kanji.map((x) => x.k), k).toContain(k);
    for (const w of ['今|いま', '半|はん']) expect(a16.palavras.some((p) => p.startsWith(w + '|')), w).toBe(true);
    for (const w of ['毎日|まいにち', '午後|ごご', '来年|らいねん', '後ろ|うしろ']) expect(a17.palavras.some((p) => p.startsWith(w + '|')), w).toBe(true);
  });
});
