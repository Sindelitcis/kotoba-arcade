// @vitest-environment node
/**
 * Re-revisão das provas e da retenção (02/12/2026): cada brecha medida pelo revisor vira um teste
 * com a medida dele (estratégia de chute, fuga, o que volta na refação).
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { classeDaPeca } from '../src/curso/exercicios';
import { exemplosDaUnidade } from '../src/curso/exemplos';
import { chaveDoErro, corrigir, deFrase, deItem, deProducao, errosParaVoltar, montarProva, ordensAceitas, planoDaProva, praticaDosErros, semFormato } from '../src/curso/prova';
import { seededRng } from '../src/core/rng';
import { COMPREENSAO } from '../src/curso/compreensao';
import { abrirProva, codigoAberto, ensureTentativas, fecharProva, guardarAndamento, provaEmAndamento, registrarReprova } from '../src/curso/tentativas';

const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const sementes = (n: number) => Array.from({ length: n }, (_, i) => `${LETRAS[i % 31]}${LETRAS[(i * 3) % 31]}KQ`);

describe('Crítico 1: a lacuna sem tradução não se resolve sem ler', () => {
  it('as erradas são partículas como a certa; "a única partícula" e "a classe diferente" ficam abaixo de 30%', () => {
    let n = 0;
    let unica = 0;
    let classeDiferente = 0;
    let provas = 0;
    for (const u of UNIDADES)
      for (const s of sementes(12)) {
        provas++;
        for (const q of montarProva(u, s).questoes) {
          if (!deFrase(q) || !q.semTraducao) continue;
          n++;
          const particulas = q.opcoes.filter((o) => classeDaPeca(o) === 0);
          if (particulas.length === 1 && particulas[0] === q.certa) unica++;
          const c = classeDaPeca(q.certa);
          if (q.opcoes.filter((o) => classeDaPeca(o) === c).length === 1) classeDiferente++;
        }
      }
    // A questão sem tradução continua existindo (era 0,95 por prova).
    expect(n / provas).toBeGreaterThan(0.6);
    expect(unica / n).toBeLessThan(0.3);
    expect(classeDiferente / n).toBeLessThan(0.3);
  });

  it('nunca põe como errada a partícula que troca com a certa nem と, より e o の antes de um nome', () => {
    for (const u of UNIDADES)
      for (const s of sementes(6))
        for (const q of montarProva(u, s).questoes) {
          if (!deFrase(q) || !q.semTraducao) continue;
          const erradas = q.opcoes.filter((o) => o !== q.certa);
          expect(erradas.some((o) => ['と', 'より', 'しか', 'ほど', 'ぐらい'].includes(o)), q.frase.jp).toBe(false);
          if (['は', 'が', 'も', 'を'].includes(q.certa)) expect(erradas.some((o) => ['は', 'が', 'も', 'を'].includes(o)), q.frase.jp).toBe(false);
          if (['に', 'へ'].includes(q.certa)) expect(erradas.some((o) => ['に', 'へ', 'は', 'も'].includes(o)), q.frase.jp).toBe(false);
        }
  });
});

describe('Crítico 2: o montar só aceita ordens certas', () => {
  const todas = () => {
    const vistas = new Set<string>();
    return UNIDADES.flatMap(exemplosDaUnidade).filter((e) => !vistas.has(e.jp) && vistas.add(e.jp));
  };

  it('recusa as ordens agramaticais que passavam', () => {
    const aceitas = new Set(todas().flatMap((e) => ordensAceitas(e).map((o) => o.replace(/ /g, ''))));
    for (const errada of ['コーヒーを仕事を飲んでからします', '見に電車を行きます', '行ったことが日本にありますか', '飲んだほうが薬をいいです', '五日から十日まで休みはです', 'ありますからねつが学校に行きません'])
      expect(aceitas.has(errada), errada).toBe(false);
  });

  it('frase com vírgula, から, こと, ほう ou て de ligação fica só na ordem dela', () => {
    for (const e of todas()) {
      const liga = e.pecas.some((p) => p.t === '、' || p.t === 'から' || p.t === 'まで' || classeDaPeca(p.t) === 2);
      if (liga) expect(ordensAceitas(e), e.jp).toHaveLength(1);
    }
  });

  it('a palavra de tempo sem partícula troca de lugar sozinha (テレビを きのう 見ました)', () => {
    const e = todas().find((x) => x.jp === 'きのうテレビを見ました。');
    expect(e).toBeDefined();
    expect(ordensAceitas(e!).map((o) => o.replace(/ /g, ''))).toContain('テレビをきのう見ました');
  });

  it('a palavra de tempo antes de より não vira pedaço (きょうは きのうより さむい)', () => {
    const e = todas().find((x) => x.jp === 'きょうはきのうよりさむいです。');
    expect(e).toBeDefined();
    expect(ordensAceitas(e!)).toHaveLength(1);
  });
});

describe('a escuta nunca está escrita na mesma prova', () => {
  // O montar escolhido depois da escuta mostrava as peças de たなかさんは先生です (U20-CGKQ).
  it('nem nas peças do montar', () => {
    const limpa = (s: string) => s.replace(/[。、？！?!「」\s]/gu, '');
    for (const u of UNIDADES)
      for (const s of sementes(25)) {
        const p = montarProva(u, s);
        const montadas = p.questoes.filter((q) => deProducao(q) && q.tipo === 'montar').map((q) => limpa((q as { frase: { jp: string } }).frase.jp));
        for (const q of p.questoes) if (deFrase(q) && q.tipo === 'escuta') expect(montadas.some((m) => m.includes(limpa(q.frase.jp))), `${p.codigo} ${q.frase.jp}`).toBe(false);
      }
  });
});

describe('Alto 3: nenhuma alternativa se destaca', () => {
  const comuns = (a: string, b: string) => {
    const sb = new Set(b);
    let n = 0;
    for (const c of new Set(a)) if (sb.has(c)) n++;
    return n;
  };
  /** A estratégia "central": a opção que mais divide letras com as outras. */
  const central = (opcoes: readonly string[]) => {
    let melhor = opcoes[0]!;
    let pontos = -1;
    for (const o of opcoes) {
      const s = opcoes.reduce((t, x) => t + (x === o ? 0 : comuns(o, x)), 0);
      if (s > pontos) [pontos, melhor] = [s, o];
    }
    return melhor;
  };

  it('a estratégia "central" acerta menos de 35% em palavra e leitura (era 54% e 48%)', () => {
    const conta: Record<string, { n: number; hit: number }> = {};
    for (const u of UNIDADES)
      for (const s of sementes(8))
        for (const q of montarProva(u, s).questoes) {
          if (!deItem(q) || q.tipo === 'significado') continue;
          const c = (conta[q.tipo] ??= { n: 0, hit: 0 });
          c.n++;
          if (central(q.opcoes) === q.certa) c.hit++;
        }
    for (const [tipo, c] of Object.entries(conta)) expect(c.hit / c.n, tipo).toBeLessThan(0.35);
  });

  it('na compreensão, a certa é a mais longa em menos de 30% das perguntas (era 42%)', () => {
    let n = 0;
    let longa = 0;
    for (const ps of Object.values(COMPREENSAO))
      for (const p of ps) {
        n++;
        const ops = [p.certa, ...p.erradas];
        const max = Math.max(...ops.map((o) => o.length));
        if (p.certa.length === max) longa += 1 / ops.filter((o) => o.length === max).length;
      }
    expect(longa / n).toBeLessThan(0.3);
  });
});

describe('Altos 4 e 5: sair da prova não sorteia outra, e o gabarito espera a entrega', () => {
  it('a prova aberta fica guardada com as respostas e volta igual depois de salvar e carregar', () => {
    const games: Record<string, unknown> = {};
    const t = ensureTentativas(games);
    abrirProva(t, 'a1-03', 'U03-K7QH');
    guardarAndamento(t, 'a1-03', ['a', undefined, 'c'], 2);
    // Abrir de novo a mesma prova não apaga o que já respondeu.
    abrirProva(t, 'a1-03', 'U03-K7QH');
    const lido = ensureTentativas(JSON.parse(JSON.stringify(games)));
    expect(provaEmAndamento(lido, 'a1-03')).toEqual({ codigo: 'U03-K7QH', respostas: ['a', null, 'c'], i: 2 });
  });

  it('save de antes (sem prova aberta) continua igual; prova aberta torta é descartada', () => {
    const antigo = { 'a1-03': { errados: ['w:水@significado'], praticar: true, dia: '2026-11-30', reprovas: 1 } };
    expect(ensureTentativas({ cursoTentativas: JSON.parse(JSON.stringify(antigo)) })).toEqual(antigo);
    expect(ensureTentativas({ cursoTentativas: { 'a1-03': { ...antigo['a1-03'], emAndamento: { codigo: 5 } } } })['a1-03']!.emAndamento).toBeUndefined();
  });

  it('o gabarito do código aberto fica fechado, em qualquer grafia, até entregar', () => {
    const t = ensureTentativas({});
    abrirProva(t, 'a1-04', 'U04-K7QH-B3KA');
    expect(codigoAberto(t, 'u4 k7qh b3ka')).toBe(true);
    expect(codigoAberto(t, 'U04-K7QH')).toBe(false);
    fecharProva(t, 'a1-04');
    expect(codigoAberto(t, 'U04-K7QH-B3KA')).toBe(false);
    expect(t['a1-04']).toBeUndefined();
  });

  it('reprovar fecha a prova aberta; fechar não apaga as reprovações', () => {
    const t = ensureTentativas({});
    abrirProva(t, 'a1-04', 'U04-AAAA');
    registrarReprova(t, 'a1-04', ['w:水@significado'], Date.UTC(2026, 11, 2, 12));
    expect(provaEmAndamento(t, 'a1-04')).toBeUndefined();
    abrirProva(t, 'a1-04', 'U04-BBBB');
    fecharProva(t, 'a1-04');
    expect(t['a1-04']!.reprovas).toBe(1);
  });
});

describe('Alto 6: a refação traz de volta o que reprovou', () => {
  const PARES = [
    ['AAAA', 'BCDE'],
    ['K7QH', 'ZZ22'],
    ['M3N4', 'P9QR'],
  ] as const;
  const ALGUMAS = UNIDADES.filter((u) => [1, 5, 9, 10, 15, 20].includes(u.numero));

  it('quem erra tudo recebe de volta pelo menos metade, e metade da gramática, da escuta e da produção', () => {
    for (const u of ALGUMAS)
      for (const [a, b] of PARES) {
        const pa = montarProva(u, a);
        const res = corrigir(pa, pa.questoes.map(() => undefined));
        const voltar = errosParaVoltar(res);
        const pb = montarProva(u, b, planoDaProva(u, { reaproveitar: voltar }));
        const chaves = new Set(pb.questoes.map((q) => semFormato(chaveDoErro(q))));
        const unicos = [...new Set(pa.questoes.map((q) => semFormato(chaveDoErro(q))))];
        expect(unicos.filter((c) => chaves.has(c)).length / unicos.length, `${u.id} ${a}`).toBeGreaterThanOrEqual(0.5);
        const fortes = [...new Set(pa.questoes.filter((q) => ['gramatica', 'escuta', 'producao'].includes(q.secao)).map((q) => semFormato(chaveDoErro(q))))];
        expect(fortes.filter((c) => chaves.has(c)).length / fortes.length, `${u.id} ${a} gramática/escuta/produção`).toBeGreaterThanOrEqual(0.5);
      }
  });

  it('as seções abaixo do mínimo vêm primeiro, com metade de cada seção errada antes do resto', () => {
    const u = UNIDADES.find((x) => x.numero === 5 && !x.revisao)!;
    const p = montarProva(u, 'K7QH');
    // Errou só a gramática e o vocabulário; a gramática ficou abaixo do mínimo.
    const res = corrigir(p, p.questoes.map((q) => (q.secao === 'gramatica' || q.secao === 'vocabulario' ? undefined : q.certa)));
    const ordem = errosParaVoltar(res);
    const gram = new Set(res.erradas.filter((q) => q.secao === 'gramatica').map(chaveDoErro));
    expect(gram.has(ordem[0]!)).toBe(true);
  });

  it('o que errou na leitura do simulado também tem pergunta na prática, e a prática nunca é vazia', () => {
    const sim = UNIDADES.find((x) => x.revisao)!;
    const p = montarProva(sim, 'K7QH');
    const leitura = p.questoes.filter((q) => q.secao === 'leitura').map(chaveDoErro);
    expect(leitura.length).toBeGreaterThan(0);
    const pratica = praticaDosErros(sim, leitura, seededRng(3));
    expect(pratica.length).toBeGreaterThanOrEqual(Math.ceil(leitura.length / 2));
    expect(praticaDosErros(UNIDADES[0]!, ['x:nada@significado'], seededRng(1)).length).toBeGreaterThan(0);
  });
});
