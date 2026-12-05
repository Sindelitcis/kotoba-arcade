// @vitest-environment node
/**
 * Quarta rodada da auditoria dos 5 pilares (05/12/2026, pilares 1 e 2). O conserto das rodadas
 * anteriores parou no que o teste procurava: aqui cada critério olha o curso inteiro (todas as
 * cenas, leituras e frases de uso), pelo corpus de tests/corpus-do-curso.ts.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { dialogoDa, unidadeDoPonto } from '../src/curso/exemplos';
import { corpus, type FraseDoCurso } from './corpus-do-curso';

const CENA = new Set(['dialogo', 'escuta', 'imediata']);
const cenas = (): FraseDoCurso[] => corpus().filter((f) => CENA.has(f.fonte));
const da = (id: string, fonte: string) => corpus().filter((f) => f.u.id === id && f.fonte === fonte);
const ordemDe = (id: string) => UNIDADES.find((u) => u.id === id)!.ordem;

describe('pilar 2: o que se diz todo dia aparece em cena', () => {
  // Rodada 4: おはようございます, こんにちは, いってきます, ただいま... nunca numa cena, só nos exemplos.
  it('os cumprimentos do dia a dia aparecem numa conversa', () => {
    const texto = cenas().map((f) => f.e.jp).join('|');
    for (const c of ['おはようございます', 'こんにちは', 'ただいま', 'おかえりなさい', 'いってらっしゃい', 'いってきます', 'おつかれさまです', 'お先にしつれいします'])
      expect(texto, c).toContain(c);
  });

  it('na loja da a1-04, quem atende recebe o cliente com いらっしゃいませ', () => {
    expect(da('a1-04', 'dialogo').some((f) => f.quem === 'Atendente' && f.e.jp.startsWith('いらっしゃいませ'))).toBe(true);
  });

  // Rodada 4: o curso ensina que favor com てください soa como ordem, mas nenhuma cena usava もらえますか
  // nem o くれる？ entre amigos.
  it('o pedido com jeito aparece em cena: てもらえますか com quem não é amigo, てくれる？ entre amigos', () => {
    const depois = cenas().filter((f) => f.u.ordem >= unidadeDoPonto('te-kuremasenka')!.ordem);
    const morae = depois.filter((f) => /てもらえ(ます|ません)か/u.test(f.e.jp));
    expect(new Set(morae.map((f) => f.u.id)).size, morae.map((f) => f.e.jp).join(' | ')).toBeGreaterThanOrEqual(2);
    const kureru = depois.filter((f) => /[てで]くれ(る|ない)？/u.test(f.e.jp) && ['Rafael', 'Yamada'].includes(f.quem));
    expect(kureru.length).toBeGreaterThanOrEqual(1);
  });

  it('frase de uso que pede favor com てください (emprestar, trocar, avisar) diz quando cabe', () => {
    const sem = corpus().filter((f) => f.fonte === 'uso' && /(かして|貸して|とりかえて|知らせて|しらせて)ください/u.test(f.e.jp) && !f.e.nota);
    expect(sem.map((f) => `${f.u.id}: ${f.e.jp}`)).toEqual([]);
  });

  it('frase de uso de registro ou costume vem com nota', () => {
    for (const jp of ['いつもお世話になっています。', 'ちゅうしゃはいやです。', 'きみはどう？']) {
      const f = corpus().find((x) => x.fonte === 'uso' && x.e.jp === jp);
      expect(f, jp).toBeDefined();
      expect(f!.e.nota, jp).toBeTruthy();
    }
  });
});

describe('pilar 2: o telefonema soa como um telefonema', () => {
  // Rodada 6 (P2-M5): quem atende fala primeiro. A loja atende com o nome dela, e o Rafael diz logo quem é.
  it('a2-07: a loja atende e o Rafael diz quem é; o gerente marca a entrevista pedindo, sem ことにしましょう', () => {
    const falas = da('a2-07', 'escuta').map((f) => f.e.jp);
    expect(falas[0]).toMatch(/^はい、.+です/u);
    expect(falas[1]).toMatch(/^すみません、ラファエル/u);
    expect(falas.join('')).not.toContain('ことにしましょう');
    expect(falas.join('')).toMatch(/来てもらえますか/u);
  });

  it('a2-08: pede-se a pessoa pelo nome; a recepção fala da chefe sem o título e diz que ela volta (かえってまいります)', () => {
    const falas = da('a2-08', 'escuta');
    const rafael = falas.filter((f) => f.quem === 'Rafael').map((f) => f.e.jp).join('');
    expect(rafael).toContain('すずきぶちょう');
    const recepcao = falas.filter((f) => f.quem === 'Recepcionista');
    expect(recepcao.map((f) => f.e.jp).join('')).not.toMatch(/ぶちょうは/u);
    expect(recepcao.map((f) => f.e.jp).join('')).toMatch(/(もどって|かえって|帰って)まいります/u);
    // O e-mail diz "a chefe Suzuki": a tradução do telefonema não pode dizer "ele".
    for (const f of falas) expect(f.e.pt, f.e.pt).not.toMatch(/\bele\b/iu);
  });
});

describe('pilar 2: a história não se contradiz', () => {
  it('o bilhete da senpai da konbini fala de konbini, não de reunião e computador', () => {
    const a = da('a2-09', 'aplicada');
    expect(a[0]!.quem).toMatch(/konbini/u);
    for (const f of a) expect(f.e.jp, f.e.jp).not.toMatch(/かいぎ|パソコン|会議/u);
    // A leitura da mesma unidade conta o mesmo dia: o pão que caiu, ensinado pela senpai.
    const l = da('a2-09', 'leitura');
    expect(l.map((f) => f.e.jp).join('')).not.toContain('おさら');
    expect(l.map((f) => f.e.pt).join('')).not.toMatch(/veterano/u);
    // E na imediata da konbini ninguém pergunta do programa de computador.
    for (const f of da('a2-09', 'imediata')) expect(f.e.jp, f.e.jp).not.toMatch(/パソコン|ソフト/u);
  });

  it('o "eu" das leituras é o Rafael, que faz bico numa loja: não trabalha numa empresa', () => {
    for (const f of corpus().filter((x) => x.fonte === 'leitura')) expect(f.e.jp, `${f.u.id}: ${f.e.jp}`).not.toMatch(/会社で(はたら|働)/u);
  });

  it('a fábrica é dita outro trabalho: no anúncio da a2-07 e no primeiro dia da a2-10', () => {
    expect(da('a2-07', 'aplicada')[0]!.quem).toMatch(/fábrica/u);
    expect(da('a2-07', 'aplicada')[0]!.quem).toMatch(/outr/iu);
    expect(dialogoDa(UNIDADES.find((u) => u.id === 'a2-10')!)!.contexto).toMatch(/também|outro/u);
  });
});

describe('pilar 2: falas que um japonês diria', () => {
  const todas = () => [...cenas(), ...corpus().filter((f) => f.fonte === 'leitura' || f.fonte === 'aplicada')];

  it('nenhuma fala corta a frase no meio, nem usa a forma errada para a cena', () => {
    const ruins: [RegExp, string][] = [
      [/まだない。$/u, 'まだない sozinho: falta o que ainda não fez (まだおよいだことない)'],
      [/来たらどうですか/u, 'たらどう é conselho para resolver problema, não convite para voltar'],
      [/テレビの天気/u, 'vê-se o tempo NA TV: テレビで'],
      [/いっしょに見る。$/u, 'combinar de fazer junto pede convite (見ない？), não a forma do dicionário'],
      [/と思っている。$/u, 'no casual, 思ってる'],
      [/りょうきんが高いですよ/u, 'a atendente do correio não chama a própria tarifa de cara'],
    ];
    const achadas: string[] = [];
    for (const f of todas()) for (const [re, porque] of ruins) if (re.test(f.e.jp)) achadas.push(`${f.u.id} ${f.fonte}: ${f.e.jp} (${porque})`);
    expect(achadas).toEqual([]);
  });

  it('o Rafael, no casual com a Yamada, não diz 私/わたし (o homem diz ぼく, ou nada)', () => {
    const casual = cenas().filter((f) => f.u.ordem >= ordemDe('a1-16') && f.fonte !== 'imediata');
    const comYamada = new Set(casual.filter((f) => f.quem === 'Yamada').map((f) => `${f.u.id} ${f.fonte}`));
    for (const f of casual) if (f.quem === 'Rafael' && comYamada.has(`${f.u.id} ${f.fonte}`)) expect(f.e.jp, `${f.u.id}: ${f.e.jp}`).not.toMatch(/私|わたし/u);
  });

  it('ao chefe que pergunta por que faltou, a resposta certa começa pedindo desculpa', () => {
    const i = corpus().findIndex((f) => f.fonte === 'imediata' && f.e.jp.startsWith('どうして休んだんですか'));
    expect(i).toBeGreaterThanOrEqual(0);
    expect(corpus()[i + 1]!.e.jp).toMatch(/^すみません/u);
  });

  it('na despedida, o professor responde ao いろいろおせわになりました', () => {
    const d = da('a2-19', 'dialogo');
    const i = d.findIndex((f) => f.e.jp.includes('おせわになりました'));
    expect(i).toBeGreaterThanOrEqual(0);
    expect(d[i + 1]?.quem).toBe('Tanaka');
  });
});

describe('pilar 1: nada cobrado antes do ponto', () => {
  // Rodada 4: a resposta imediata da a1-17 (もう食べましたか → いいえ、まだです) cobrava a regra de まだ/もう,
  // que só vem na a1-18.
  it('antes do ponto mada-mou, nenhuma resposta imediata depende de もう ou まだ', () => {
    const o = unidadeDoPonto('mada-mou')!.ordem;
    const antes = corpus().filter((f) => f.fonte === 'imediata' && f.u.ordem < o);
    const tem = (f: FraseDoCurso, t: string) => f.e.pecas.some((p) => p.t === t);
    for (const f of antes) expect(tem(f, 'まだ') || tem(f, 'もう'), `${f.u.id}: ${f.e.jp}`).toBe(false);
    for (const f of corpus().filter((x) => x.u.ordem < o && x.fonte !== 'exemplo')) {
      const i = f.e.pecas.findIndex((p) => p.t === 'まだ');
      expect(i >= 0 && f.e.pecas[i + 1]?.t === 'です', `${f.u.id}: ${f.e.jp}`).toBe(false);
    }
  });
});

describe('pilar 1: pontos do N4 que faltavam', () => {
  // Rodada 4: 〜ように言う/たのむ e 〜たらいいですか (pedir conselho) caem no N4 e não tinham ponto.
  it('〜ように言う e 〜たらいいですか têm ponto, regra, exemplos e aparecem em cena', async () => {
    const { GRAMATICA_N4 } = await import('../src/content/curso/n4');
    const { REGRAS } = await import('../src/content/curso/regras');
    const { exemplosDoPonto } = await import('../src/curso/exemplos');
    for (const p of ['you-ni-iu', 'tara-ii']) {
      expect(GRAMATICA_N4[p], p).toBeTruthy();
      expect(unidadeDoPonto(p), p).toBeDefined();
      expect(REGRAS[p]?.regra, p).toBeTruthy();
      expect(exemplosDoPonto(p).length, p).toBeGreaterThanOrEqual(4);
    }
    expect(cenas().some((f) => f.u.ordem >= unidadeDoPonto('tara-ii')!.ordem && /(たら|えば|れば)いいですか/u.test(f.e.jp))).toBe(true);
  });
});
