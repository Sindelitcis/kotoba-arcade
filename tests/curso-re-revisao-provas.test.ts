// @vitest-environment node
/**
 * Re-revisão das provas e da retenção (02/12/2026): cada brecha medida pelo revisor vira um teste
 * com a medida dele (estratégia de chute, fuga, o que volta na refação).
 */
import { describe, expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { classeDaPeca } from '../src/curso/exercicios';
import { exemplosDaUnidade } from '../src/curso/exemplos';
import { deForma, kanjiContam, leiturasCertas, leiturasDasQuestoes, podeNivelarHoje, questoesDeNivelamento, chaveDoErro, corrigir, deFrase, deItem, deProducao, errosParaVoltar, montarProva, ordensAceitas, planoDaProva, planoParaImprimir, praticaDosErros, provaDoCodigo, semFormato, vocativoTrocado } from '../src/curso/prova';
import { seededRng } from '../src/core/rng';
import { blocosDa, ensureCursoSave, itensAte, registrarProva } from '../src/curso/motor';
import { CARTAS_POR_DIA, marcarComoSabida } from '../src/curso/sabida';
import { freio } from '../src/curso/hoje';
import { newCard, review, type CardState } from '../src/core/srs';
import { espelharLeitura, migrarLeiturasPorPar } from '../src/curso/leituras-por-par';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { COMPREENSAO } from '../src/curso/compreensao';
import { abrirProva, codigoAberto, ensureTentativas, fecharProva, guardarAndamento, provaEmAndamento, registrarReprova, VERSAO_DA_PROVA } from '../src/curso/tentativas';

// Estes testes percorrem o curso inteiro com várias sementes; com a bateria toda em paralelo, passam de 20 s.
vi.setConfig({ testTimeout: 90_000 });

const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const sementes = (n: number) => Array.from({ length: n }, (_, i) => `${LETRAS[i % 31]}${LETRAS[(i * 3) % 31]}KQ`);

describe('Crítico 1: a lacuna sem tradução não se resolve sem ler', () => {
  it('as erradas são partículas como a certa; "a única partícula" e "a classe diferente" ficam abaixo de 30%', () => {
    let n = 0;
    let unica = 0;
    let classeDiferente = 0;
    let provas = 0;
    for (const u of UNIDADES)
      for (const s of sementes(8)) {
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

  // A exceção é o chamamento com o cumprimento (たなか先生、こんばんは), em curso-vocativo.test.ts.
  it('frase com vírgula, から, こと, ほう ou て de ligação fica só na ordem dela', () => {
    for (const e of todas().filter((x) => !vocativoTrocado(x))) {
      const liga = e.pecas.some((p) => p.t === '、' || p.t === 'から' || p.t === 'まで' || classeDaPeca(p.t) === 2);
      if (liga) expect(ordensAceitas(e), e.jp).toHaveLength(1);
    }
  });

  it('a palavra de tempo sem partícula troca de lugar sozinha (テレビを きのう 見ました)', () => {
    const e = todas().find((x) => x.jp === 'きのうテレビを見ました。');
    expect(e).toBeDefined();
    expect(ordensAceitas(e!).map((o) => o.replace(/ /g, ''))).toContain('テレビをきのう見ました');
  });

  it('a palavra de tempo antes de より não vira pedaço (今日は きのうより さむい)', () => {
    const e = todas().find((x) => x.jp === '今日はきのうよりさむいです。');
    expect(e).toBeDefined();
    expect(ordensAceitas(e!)).toHaveLength(1);
  });
});

describe('a escuta nunca está escrita na mesma prova', () => {
  // O montar escolhido depois da escuta mostrava as peças de たなかさんは先生です (U20-CGKQ).
  it('nem nas peças do montar', () => {
    const limpa = (s: string) => s.replace(/[。、？！?!「」\s]/gu, '');
    for (const u of UNIDADES)
      for (const s of sementes(10)) {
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
    expect(provaEmAndamento(lido, 'a1-03')).toEqual({ codigo: 'U03-K7QH', respostas: ['a', null, 'c'], i: 2, versao: VERSAO_DA_PROVA });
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

describe('Alto 7: o nivelamento não se burla', () => {
  const CONTEUDO = UNIDADES.filter((u) => !u.revisao);

  it('as erradas saem da própria unidade: "só a certa é da unidade" cai de 59% para menos de 10%', () => {
    let n = 0;
    let soUma = 0;
    for (const u of CONTEUDO) {
      const antes = new Set(itensAte(u.ordem - 1).map((i) => i.id));
      for (let t = 0; t < 10; t++)
        for (const q of questoesDeNivelamento(u, seededRng(t * 31 + u.ordem))) {
          if (!deItem(q) || !q.origem || antes.has(q.item.id)) continue;
          n++;
          if (!q.opcoes.some((o) => o !== q.certa && q.origem![o] && !antes.has(q.origem![o]!.id))) soUma++;
        }
    }
    expect(soUma / n).toBeLessThan(0.1);
  });

  it('os kanji só entram com 2 leituras e 75% delas certas (1 leitura certa liberava 15 kanji)', () => {
    const a101 = CONTEUDO[0]!;
    expect(a101.kanji.length).toBeGreaterThan(2);
    expect(kanjiContam(a101, { certas: 1, total: 1 })).toBe(false);
    expect(kanjiContam(a101, { certas: 2, total: 2 })).toBe(true);
    expect(kanjiContam(a101, { certas: 2, total: 3 })).toBe(false);
    for (const u of CONTEUDO.filter((x) => x.kanji.length >= 2)) {
      const qs = questoesDeNivelamento(u, seededRng(u.ordem));
      expect(leiturasDasQuestoes(qs, qs.map((q) => q.certa)).total, u.id).toBeGreaterThanOrEqual(2);
      // A prova direta também traz pelo menos 2 leituras da unidade.
      const p = montarProva(u, 'K7QH');
      expect(leiturasCertas(p, p.questoes.map((q) => q.certa)).total, u.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('um nivelamento por dia, guardado no save (save de antes começa sem)', () => {
    expect(ensureCursoSave({}).nivelouEm).toBeUndefined();
    expect(ensureCursoSave({ curso: { nivelouEm: '2026-12-02' } }).nivelouEm).toBe('2026-12-02');
    expect(ensureCursoSave({ curso: { nivelouEm: 'ontem' } }).nivelouEm).toBeUndefined();
    expect(podeNivelarHoje('2026-12-02', '2026-12-02')).toBe(false);
    expect(podeNivelarHoje('2026-12-01', '2026-12-02')).toBe(true);
    expect(podeNivelarHoje(undefined, '2026-12-02')).toBe(true);
  });
});

describe('Alto 8: o freio segura palavra e kanji novos por qualquer caminho', () => {
  const DIA = 86_400_000;
  const T0 = Date.UTC(2026, 11, 1, 12);
  const CONTEUDO = UNIDADES.filter((u) => !u.revisao);

  it('o nivelamento de 8 unidades espalha as cartas: nunca mais de 20 vencendo no mesmo dia (eram 420 no 7º dia)', () => {
    const save = ensureCursoSave({});
    const cards: Record<string, CardState> = {};
    for (const u of CONTEUDO.slice(0, 8)) marcarComoSabida(save, cards, u, true, T0);
    const porDia = new Map<number, number>();
    for (const c of Object.values(cards)) {
      const d = Math.round((c.due - T0) / DIA);
      porDia.set(d, (porDia.get(d) ?? 0) + 1);
    }
    expect(Math.max(...porDia.values())).toBeLessThanOrEqual(CARTAS_POR_DIA);
    expect(porDia.get(0) ?? 0).toBe(0);
  });

  it('com a fila grande, a parte nova de palavras e a de kanji ficam para depois; com algo vencido há mais de 10 dias, a gramática nova também espera; a já feita abre', () => {
    const save = ensureCursoSave({});
    const cards: Record<string, CardState> = {};
    for (const u of CONTEUDO.slice(0, 8)) {
      marcarComoSabida(save, cards, u, true, T0);
      save.provas[u.id] = { melhor: 1, aprovada: true, tentativas: 0, nivelamento: true };
    }
    const depois = T0 + 40 * DIA;
    const u = CONTEUDO[8]!;
    const blocos = blocosDa(u);
    const palavras = blocos.findIndex((b) => b.tipo === 'palavras');
    const kanji = blocos.findIndex((b) => b.tipo === 'kanji');
    const gramatica = blocos.findIndex((b) => b.tipo === 'gramatica');
    expect(freio(save, cards, depois, { unidade: u, bloco: palavras })?.freio).toBe(true);
    expect(freio(save, cards, depois, { unidade: u, bloco: kanji })?.freio).toBe(true);
    expect(freio(save, cards, depois, { unidade: u, bloco: gramatica })?.freio).toBe(true);
    save.feitos[u.id] = kanji + 1;
    expect(freio(save, cards, depois, { unidade: u, bloco: kanji })).toBeNull();
    // Sem fila, nada segura.
    expect(freio(ensureCursoSave({}), {}, depois, { unidade: u, bloco: palavras })).toBeNull();
  });
});

describe('Médio 9: o código tem conferência', () => {
  it('trocar uma letra do plano quase nunca abre outra prova (eram 54%), e o código continua estável', () => {
    let trocas = 0;
    let aceitas = 0;
    for (const u of UNIDADES.filter((x) => !x.revisao).slice(0, 20)) {
      const base = montarProva(u, 'K7QH');
      const p = montarProva(u, 'K7QH', planoDaProva(u, { reaproveitar: errosParaVoltar(corrigir(base, base.questoes.map(() => undefined))).slice(0, 6) }));
      expect(provaDoCodigo(p.codigo)!.questoes).toEqual(p.questoes);
      const corpo = p.codigo.replace(/-/g, '');
      for (let pos = 7; pos < corpo.length; pos++)
        for (const c of ['A', '9', 'K']) {
          if (corpo[pos] === c) continue;
          trocas++;
          if (provaDoCodigo(corpo.slice(0, pos) + c + corpo.slice(pos + 1))) aceitas++;
        }
    }
    expect(aceitas / trocas).toBeLessThan(0.02);
  });

  it('o código sem plano continua curto, e a folha impressa leva no máximo 6 itens no plano', () => {
    expect(montarProva(UNIDADES[3]!, 'K7QH').codigo).toBe('U04-K7QH');
    const u = UNIDADES[6]!;
    const cheio = { fracos: itensAte(u.ordem - 1).slice(0, 4).map((i) => i.id), voltar: itensAte(u.ordem).slice(-10).map((i) => `${i.id}@significado`) };
    const impresso = planoParaImprimir(cheio);
    expect(impresso.fracos.length + impresso.voltar.length).toBeLessThanOrEqual(6);
    // U07-XXXX + 1 + 6×3 a 6×4 letras + 2 de conferência: cabe em umas 30 letras.
    expect(montarProva(u, 'K7QH', impresso).codigo.replace(/-/g, '').length).toBeLessThanOrEqual(36);
  });
});

describe('Médio 10: uma questão de gramática por ponto', () => {
  it('a prova cobre os pontos da unidade (até 6), com montar quando não há lacuna nem forma', () => {
    let pontos = 0;
    let cobertos = 0;
    for (const u of UNIDADES.filter((x) => !x.revisao))
      for (const s of sementes(6)) {
        const g = montarProva(u, s).questoes.filter((q) => q.secao === 'gramatica');
        const vistos = new Set(g.map((q) => (deForma(q) ? q.forma.ponto : deFrase(q) ? q.frase.ponto : deProducao(q) ? q.frase?.ponto : undefined)));
        const esperado = Math.min(u.gramatica.length, 6);
        const n = u.gramatica.filter((p) => vistos.has(p)).length;
        // a1-01 tinha 3 questões para 7 pontos.
        expect(n, `${u.id} ${s}`).toBeGreaterThanOrEqual(esperado - 1);
        pontos += esperado;
        cobertos += Math.min(n, esperado);
      }
    expect(cobertos / pontos).toBeGreaterThan(0.95);
  });
});

describe('Médio 11: a nota da carta segue o formato em todo lugar', () => {
  const T0 = Date.UTC(2026, 11, 1, 12);
  const DIA = 86_400_000;

  it('o espelho da carta do kanji recebe a mesma nota do par (antes, sempre "bom")', () => {
    const base = newCard(T0);
    const cards: Record<string, CardState> = { 'k:人#reading': base };
    espelharLeitura(cards, 'k:人:ひと#reading', { correct: true, hinted: true }, T0);
    expect(cards['k:人#reading']).toEqual(review(base, { correct: true, hinted: true }, T0));
  });

  // P5-M9: o par nascia "difícil", com 1 ou 2 dias de estabilidade, e o kanji perdia o intervalo por
  // ter várias cartas. Agora guarda a firmeza do kanji e vence espalhado até o vencimento dele.
  it('na migração, o kanji com duas leituras ou mais ganha pares com a firmeza do kanji, vencendo espalhados', () => {
    // Um kanji que aparece com duas leituras nas unidades.
    const porKanji = new Map<string, { u: (typeof UNIDADES)[number]; leitura: string }[]>();
    for (const u of UNIDADES) for (const k of u.kanji) porKanji.set(k.k, [...(porKanji.get(k.k) ?? []), { u, leitura: k.leitura }]);
    const [kanji, onde] = [...porKanji].find(([, xs]) => new Set(xs.map((x) => x.leitura)).size > 1)!;
    const save = ensureCursoSave({});
    for (const u of UNIDADES.filter((x) => x.ordem <= Math.max(...onde.map((o) => o.u.ordem)))) registrarProva(save, u.id, 1, true, T0);
    const cards: Record<string, CardState> = {};
    let firme = newCard(T0 - 90 * DIA);
    for (let d = 90; d > 0; d -= 20) firme = review(firme, { correct: true }, T0 - d * DIA);
    cards[`k:${kanji}#reading`] = firme;
    migrarLeiturasPorPar(cards, save, T0);
    const pares = Object.keys(cards).filter((c) => c.startsWith(`k:${kanji}:`));
    expect(pares.length).toBeGreaterThan(1);
    for (const p of pares) {
      expect(cards[p]!.stability, p).toBe(firme.stability);
      expect(cards[p]!.due, p).toBeGreaterThan(T0);
      expect(cards[p]!.due, p).toBeLessThanOrEqual(Math.max(firme.due, T0 + DIA));
    }
  });

  it('o Módulo 0 passa o número de opções para a nota', () => {
    const fonte = readFileSync(join(__dirname, '../src/curso/ModuloZero.tsx'), 'utf8');
    expect(fonte).not.toMatch(/avaliar\([^)]*\{ correct: acertou \}/u);
    expect(fonte).toMatch(/notaDaPratica\(acertou, undefined, q\.p\.opcoes\.length\)/u);
  });
});

describe('Médio 12: a prova não cobra kanji de unidade pulada sem os kanji', () => {
  it('com a unidade em semKanji, nenhum kanji dela aparece (certa ou errada), e o código guarda isso', () => {
    const pulada = UNIDADES.find((x) => !x.revisao && x.kanji.length > 3)!;
    const fora = new Set(pulada.kanji.map((k) => `k:${k.k}:${k.leitura}`));
    for (const u of UNIDADES.filter((x) => x.ordem > pulada.ordem && x.nivel === pulada.nivel))
      for (const s of sementes(4)) {
        const p = montarProva(u, s, { fracos: [], voltar: [], semKanji: [pulada.id] });
        for (const q of p.questoes) {
          if (!deItem(q)) continue;
          expect(fora.has(q.item.id), `${u.id} ${q.item.id}`).toBe(false);
          for (const o of Object.values(q.origem ?? {})) expect(fora.has(o.id), `${u.id} errada ${o.id}`).toBe(false);
        }
        expect(provaDoCodigo(p.codigo)!.questoes).toEqual(p.questoes);
      }
  });
});
