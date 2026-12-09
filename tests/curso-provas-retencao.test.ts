// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { apresentar, avaliar, notaDaPratica } from '../src/core/ensino';
import { seededRng } from '../src/core/rng';
import { cartaSabida, isDue, newCard, State, type CardState } from '../src/core/srs';
import { aquecimentoDa, cartaDaPalavra, cartaDoPonto, ensureCursoSave, itensAte, registrarProva } from '../src/curso/motor';
import {
  ACUMULADO,
  acertou,
  chaveDoErro,
  corrigir,
  deEscolher,
  deForma,
  deFrase,
  deItem,
  deProducao,
  explicarErro,
  FORMAS_NA_PROVA,
  FRASES_DA_UNIDADE,
  juntarPecas,
  kanjiContam,
  montarProva,
  planoDaProva,
  provaDoCodigo,
  NIVEL_POR_UNIDADE,
  passouNaChecagem,
  passouNoNivelamento,
  praticaDosErros,
  QUESTOES_DA_CHECAGEM,
  questoesDaChecagem,
  questoesDeNivelamento,
  semFormato,
  SIMULADO, partesDoSimulado,
  temAcumulado,
  UNIDADES_DO_NIVELAMENTO,
  type Prova,
} from '../src/curso/prova';
import { CARTAS_POR_DIA, marcarComoSabida } from '../src/curso/sabida';
import { ensureTentativas, esperaAmanha, praticou, devePratica, registrarAprovacao, registrarReprova } from '../src/curso/tentativas';
import { migrarLeiturasPorPar, espelharLeitura } from '../src/curso/leituras-por-par';
import { compreensaoDo } from '../src/curso/compreensao';
import { leituraDa } from '../src/curso/exemplos';

const DIA = 24 * 3600 * 1000;
const T0 = Date.UTC(2026, 10, 1, 12);
const SEMENTES = ['AAAA', 'BCDE', 'K7QH', 'ZZ22', 'M3N4', 'P9QR'];
const CONTEUDO = UNIDADES.filter((u) => !u.revisao);

/** A resposta certa de cada questão (no montar, a ordem da frase). */
const certas = (p: Prova) => p.questoes.map((q) => q.certa);
/** Uma resposta errada da questão. */
const errada = (q: Prova['questoes'][number]) => (deEscolher(q) ? q.opcoes.find((o) => o !== q.certa)! : 'ん');

describe('C1: a unidade pulada entra na revisão', () => {
  // As cartas nasciam New, que isDue ignora: nada da unidade pulada voltava nunca.
  it('cada carta nova vence a partir do dia seguinte, no máximo 20 por dia', () => {
    const u = CONTEUDO[2]!;
    const save = ensureCursoSave({});
    const cards: Record<string, CardState> = {};
    marcarComoSabida(save, cards, u, true, T0);
    const chaves = [...palavrasDa(u).map(cartaDaPalavra), ...u.gramatica.map(cartaDoPonto)];
    const porDia = new Map<number, number>();
    for (const k of chaves) {
      const c = cards[k]!;
      expect(c.state, k).toBe(State.Review);
      expect(isDue(c, T0), k).toBe(false);
      const d = Math.round((c.due - T0) / DIA);
      expect(d).toBeLessThanOrEqual(Math.ceil(Object.keys(cards).length / CARTAS_POR_DIA));
      porDia.set(d, (porDia.get(d) ?? 0) + 1);
    }
    expect(Math.max(...porDia.values())).toBeLessThanOrEqual(CARTAS_POR_DIA);
    expect(porDia.size).toBeGreaterThan(1);
    expect(save.pulouKana).toBe(true);
  });

  it('a carta que já existia não perde o que tinha', () => {
    const u = CONTEUDO[1]!;
    const k = cartaDaPalavra(palavrasDa(u)[0]!);
    const cards: Record<string, CardState> = {};
    apresentar(cards, [k], T0 - 30 * DIA);
    avaliar(cards, k, { correct: true }, T0 - 30 * DIA);
    const antes = { ...cards[k]! };
    marcarComoSabida(ensureCursoSave({}), cards, u, true, T0);
    expect(cards[k]).toEqual(antes);
  });

  it('sem as leituras, os kanji ficam de fora e a unidade vai para semKanji', () => {
    const u = CONTEUDO.find((x) => x.kanji.length > 0)!;
    const save = ensureCursoSave({});
    const cards: Record<string, CardState> = {};
    marcarComoSabida(save, cards, u, false, T0);
    expect(Object.keys(cards).some((c) => c.startsWith('k:'))).toBe(false);
    expect(save.semKanji).toContain(u.id);
    marcarComoSabida(save, cards, u, true, T0);
    expect(save.semKanji).toBeUndefined();
  });

  it('na prova direta, os kanji só contam com 75% das leituras', () => {
    const u = CONTEUDO.find((x) => x.kanji.length > 0)!;
    expect(kanjiContam(u, { certas: 3, total: 4 })).toBe(true);
    expect(kanjiContam(u, { certas: 2, total: 4 })).toBe(false);
    expect(kanjiContam(u, { certas: 0, total: 0 })).toBe(false);
  });
});

describe('C2: corte por seção', () => {
  const u = CONTEUDO[3]!;
  const p = montarProva(u, 'K7QH');

  it('tudo certo passa; o resultado traz a nota de cada seção', () => {
    const r = corrigir(p, certas(p));
    expect(r.aprovada).toBe(true);
    expect(r.motivos).toEqual([]);
    expect(r.secoes.gramatica?.total).toBeGreaterThan(0);
    expect(r.secoes.producao?.total).toBe(FRASES_DA_UNIDADE.producao);
  });

  it('com o total acima de 80%, errar a gramática reprova e diz por quê', () => {
    const resp = certas(p);
    const gram = p.questoes.flatMap((q, i) => (q.secao === 'gramatica' ? [i] : []));
    const errar = gram.length - Math.ceil((gram.length * 2) / 3) + 1;
    for (const i of gram.slice(0, errar)) resp[i] = errada(p.questoes[i]!);
    const r = corrigir(p, resp);
    expect(r.nota).toBeGreaterThanOrEqual(0.8);
    expect(r.aprovada).toBe(false);
    expect(r.motivos.join(' ')).toMatch(/gramática/);
  });

  it('a prova direta pede 90% no total', () => {
    const resp = certas(p);
    const vocab = p.questoes.flatMap((q, i) => (q.secao === 'vocabulario' ? [i] : []));
    const errar = Math.ceil(p.questoes.length * 0.1) + 1;
    for (const i of vocab.slice(0, errar)) resp[i] = errada(p.questoes[i]!);
    expect(corrigir(p, resp).aprovada).toBe(true);
    expect(corrigir(p, resp, { direta: true }).aprovada).toBe(false);
  });

  it('no simulado, cada parte precisa de 60%: zerar a escuta reprova', () => {
    const sim = montarProva(UNIDADES.find((x) => x.revisao)!, 'K7QH');
    expect(corrigir(sim, certas(sim)).aprovada).toBe(true);
    const resp = certas(sim);
    sim.questoes.forEach((q, i) => {
      if (q.secao === 'escuta') resp[i] = errada(q);
    });
    const r = corrigir(sim, resp);
    expect(r.aprovada).toBe(false);
    expect(r.motivos.join(' ')).toMatch(/escuta/);
  });

  it('o simulado tem as cinco partes no tamanho do JLPT de bolso', () => {
    const u = UNIDADES.find((x) => x.revisao)!;
    const sim = montarProva(u, 'BCDE');
    const conta = (s: string) => sim.questoes.filter((q) => q.secao === s).length;
    // Com os formatos do JLPT novos (P1-M7) no vocabulário e na escuta.
    expect(conta('vocabulario')).toBe(partesDoSimulado(u).vocabulario);
    expect(conta('gramatica')).toBe(SIMULADO.gramatica);
    expect(conta('escuta')).toBe(partesDoSimulado(u).escuta);
    expect(conta('producao')).toBe(SIMULADO.producao);
    expect(conta('leitura')).toBeGreaterThan(0);
  });
});

describe('C3: as erradas não entregam a certa pela unidade', () => {
  // Com as erradas todas de unidades anteriores, bastava marcar a palavra nova.
  it('marcar a única opção da unidade acerta menos de 15% das vezes', () => {
    let pistas = 0;
    let total = 0;
    for (const u of CONTEUDO.filter((x) => x.ordem >= 3))
      for (const s of SEMENTES) {
        const antes = new Set(itensAte(u.ordem - 1).map((i) => i.id));
        for (const q of montarProva(u, s).questoes) {
          if (deItem(q) && q.secao === 'vocabulario' && !antes.has(q.item.id) && q.origem) {
            const daUnidade = q.opcoes.filter((o) => o !== q.certa && q.origem![o] && !antes.has(q.origem![o]!.id)).length;
            total++;
            if (daUnidade === 0) pistas++;
          }
          if (deFrase(q) && q.tipo === 'escuta' && q.origemFrase && q.frase.unidade.id === u.id) {
            const daUnidade = q.opcoes.filter((o) => o !== q.certa && q.origemFrase![o]?.unidade.id === u.id).length;
            total++;
            if (daUnidade === 0) pistas++;
          }
        }
      }
    expect(total).toBeGreaterThan(500);
    expect(pistas / total).toBeLessThan(0.15);
  });
});

describe('C5: produção na prova', () => {
  it('cada prova de unidade tem ditado, escrever e montar com duas peças sobrando', () => {
    for (const u of CONTEUDO.slice(1))
      for (const s of SEMENTES.slice(0, 3)) {
        const prod = montarProva(u, s).questoes.filter((q) => deProducao(q) && q.secao === 'producao');
        expect(prod.length, `${u.id} ${s}`).toBe(FRASES_DA_UNIDADE.producao);
        for (const q of prod) {
          expect(q.secao).toBe('producao');
          expect(acertou(q, q.certa)).toBe(true);
          if (q.tipo === 'montar') {
            expect(q.pecas!.length).toBe(q.frase!.pecas.filter((x) => x.t !== '、').length + 2);
            expect(acertou(q, juntarPecas([...q.certa.split(' ')].reverse()))).toBe(q.aceitas.includes([...q.certa.split(' ')].reverse().join(' ')));
          } else {
            expect(acertou(q, 'ん')).toBe(false);
            // Digitar em katakana o que é hiragana vale: o som é o mesmo.
            expect(acertou(q, q.certa.replace(/[ぁ-ゖ]/gu, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60)))).toBe(true);
            // Auditoria de 03/12/2026: a palavra com kanji, como o teclado japonês converte, também vale.
            expect(deProducao(q) && acertou(q, q.alvo!.jp)).toBe(true);
          }
        }
      }
  });
});

describe('gramática da prova', () => {
  it('até 6 questões, uma por ponto, metade sem tradução e até 2 de forma', () => {
    for (const u of CONTEUDO.filter((x) => x.gramatica.length >= 3))
      for (const s of SEMENTES.slice(0, 3)) {
        const g = montarProva(u, s).questoes.filter((q) => q.secao === 'gramatica');
        expect(g.length).toBeLessThanOrEqual(FRASES_DA_UNIDADE.gramatica);
        expect(g.length).toBeGreaterThanOrEqual(Math.min(3, u.gramatica.length));
        const formas = g.filter(deForma).length;
        expect(formas).toBeLessThanOrEqual(FORMAS_NA_PROVA);
        // A lacuna sem tradução só sai quando há três partículas que ali não cabem; a média por prova
        // fica em curso-re-revisao-provas.test.ts.
      }
  });

  it('o erro de gramática tem a chave do ponto, para a prova avisar a revisão', () => {
    const p = montarProva(CONTEUDO[5]!, 'K7QH');
    for (const q of p.questoes.filter((x) => x.secao === 'gramatica')) expect(chaveDoErro(q)).toMatch(/^g:.+@(completar|forma|montar)$/u);
  });
});

describe('retentativa', () => {
  it('o save das tentativas começa vazio e limpa o que vier torto', () => {
    expect(ensureTentativas({})).toEqual({});
    const games: Record<string, unknown> = { cursoTentativas: { 'a1-03': { errados: ['w:水@significado', 3], praticar: true, dia: 'ontem', reprovas: -2 }, lixo: 5 } };
    expect(ensureTentativas(games)).toEqual({ 'a1-03': { errados: ['w:水@significado'], praticar: true, dia: '', reprovas: 0 } });
  });

  it('pede a prática antes da segunda tentativa; na terceira reprova do dia, só amanhã', () => {
    const t = ensureTentativas({});
    registrarReprova(t, 'a1-03', ['w:水@significado'], T0);
    expect(devePratica(t, 'a1-03')).toBe(true);
    praticou(t, 'a1-03');
    expect(devePratica(t, 'a1-03')).toBe(false);
    registrarReprova(t, 'a1-03', ['w:水@significado'], T0 + 1000);
    expect(esperaAmanha(t, 'a1-03', T0 + 2000)).toBe(false);
    registrarReprova(t, 'a1-03', ['w:水@significado'], T0 + 3000);
    expect(esperaAmanha(t, 'a1-03', T0 + 4000)).toBe(true);
    expect(esperaAmanha(t, 'a1-03', T0 + DIA)).toBe(false);
    registrarAprovacao(t, 'a1-03');
    expect(t['a1-03']).toBeUndefined();
  });

  it('a prova nova volta a pelo menos metade do que errou, em outro formato', () => {
    for (const u of CONTEUDO.slice(2, 12)) {
      const p = montarProva(u, 'AAAA');
      const erros = p.questoes.filter((_, i) => i % 3 === 0).map(chaveDoErro);
      const nova = montarProva(u, 'BCDE', planoDaProva(u, { reaproveitar: erros }));
      const chaves = nova.questoes.map(chaveDoErro);
      const voltaram = erros.filter((e) => chaves.some((c) => semFormato(c) === semFormato(e)));
      expect(voltaram.length, u.id).toBeGreaterThanOrEqual(Math.ceil(erros.length / 2));
      const palavras = erros.filter((e) => e.startsWith('w:') && /@(significado|palavra)$/u.test(e));
      for (const e of palavras) {
        const c = chaves.find((x) => semFormato(x) === semFormato(e) && /@(significado|palavra)$/u.test(x));
        if (c) expect(c, u.id).not.toBe(e);
      }
    }
  });

  it('a prática do que errou tem uma pergunta por coisa, com três alternativas', () => {
    const u = CONTEUDO[4]!;
    const p = montarProva(u, 'K7QH');
    const erros = p.questoes.filter(deEscolher).slice(0, 8).map(chaveDoErro);
    const pr = praticaDosErros(u, erros, seededRng(3));
    expect(pr.length).toBeGreaterThan(0);
    expect(pr.length).toBeLessThanOrEqual(new Set(erros.map(semFormato)).size);
    for (const q of pr) {
      expect(q.opcoes).toHaveLength(3);
      expect(q.opcoes).toContain(q.certa);
    }
  });

  // Auditoria de 03/12/2026 (pilar 4): quem errou o escrever ou o montar praticava escolhendo.
  it('erro de produção volta como produção: na prática e na prova seguinte', () => {
    for (const u of CONTEUDO.slice(2, 12)) {
      const p = montarProva(u, 'K7QH');
      const prod = p.questoes.filter((q) => deProducao(q) && q.secao === 'producao');
      const erros = prod.map(chaveDoErro);
      expect(erros.length, u.id).toBe(FRASES_DA_UNIDADE.producao);
      const pr = praticaDosErros(u, erros, seededRng(3));
      // As duas frases montadas do mesmo ponto são uma coisa só para praticar.
      const unicos = [...new Set(erros)];
      expect(pr, u.id).toHaveLength(unicos.length);
      for (const q of pr) {
        expect(deProducao(q), `${u.id} ${q.tipo}`).toBe(true);
        expect(q.opcoes).toEqual([]);
        expect(acertou(q, q.certa)).toBe(true);
      }
      expect(pr.map((q) => q.tipo).sort()).toEqual(unicos.map((c) => c.split('@')[1]).sort());
      // Na prova seguinte, a palavra errada no digitar volta digitada (no outro formato) e não como alternativa.
      const palavras = prod.flatMap((q) => (deProducao(q) && q.alvo ? [q.alvo.id] : []));
      const nova = montarProva(u, 'ZZ22', { voltar: erros });
      const deItens = nova.questoes.filter((q) => deItem(q) && q.secao === 'vocabulario').map((q) => (deItem(q) ? q.item.id : ''));
      const digitadas = nova.questoes.filter((q) => deProducao(q) && q.alvo && q.secao === 'producao');
      expect(digitadas.length, u.id).toBe(2);
      for (const id of palavras) {
        expect(deItens, `${u.id} ${id}`).not.toContain(id);
        const q = digitadas.find((x) => deProducao(x) && x.alvo!.id === id);
        expect(q, `${u.id} ${id}`).toBeTruthy();
        expect(`${id}@${q!.tipo}`).not.toBe(erros.find((c) => semFormato(c) === id));
      }
      expect(nova.questoes.filter((q) => q.secao === 'vocabulario' && deItem(q)).length).toBe(p.questoes.filter((q) => q.secao === 'vocabulario' && deItem(q)).length);
    }
  });

  it('o resultado explica a alternativa errada', () => {
    const p = montarProva(CONTEUDO[4]!, 'K7QH');
    const q = p.questoes.find((x) => deItem(x) && x.origem && Object.keys(x.origem).length > 0)!;
    expect(explicarErro(q, errada(q))).toBeTruthy();
    expect(explicarErro(q, undefined)).toMatch(/branco/);
  });
});

describe('nivelamento', () => {
  it('6 questões por unidade: 1 do japonês, 1 do português, 2 de gramática e 2 kanji', () => {
    for (const u of UNIDADES_DO_NIVELAMENTO.filter((x) => x.kanji.length > 1 && x.gramatica.length >= 2).slice(0, 8)) {
      const qs = questoesDeNivelamento(u, seededRng(u.ordem));
      expect(qs, u.id).toHaveLength(NIVEL_POR_UNIDADE);
      expect(qs.filter((q) => deItem(q) && q.tipo === 'significado')).toHaveLength(1);
      expect(qs.filter((q) => deItem(q) && q.tipo === 'palavra')).toHaveLength(1);
      expect(qs.filter((q) => q.secao === 'gramatica')).toHaveLength(2);
      expect(qs.filter((q) => deItem(q) && q.tipo === 'leitura')).toHaveLength(2);
    }
  });

  it('passa com 5 de 6, mas não se errar a gramática', () => {
    const u = UNIDADES_DO_NIVELAMENTO.find((x) => x.gramatica.length >= 2 && x.kanji.length > 0)!;
    const qs = questoesDeNivelamento(u, seededRng(1));
    const resp = qs.map((q) => q.certa);
    expect(passouNoNivelamento(qs, resp)).toBe(true);
    const palavra = qs.findIndex((q) => q.secao !== 'gramatica');
    const umErro = [...resp];
    umErro[palavra] = errada(qs[palavra]!);
    expect(passouNoNivelamento(qs, umErro)).toBe(true);
    const gram = qs.findIndex((q) => q.secao === 'gramatica');
    const naGramatica = [...resp];
    naGramatica[gram] = errada(qs[gram]!);
    expect(passouNoNivelamento(qs, naGramatica)).toBe(false);
  });

  it('a checagem de 4 unidades tem 12 questões e pede 80%', () => {
    const qs = questoesDaChecagem(UNIDADES_DO_NIVELAMENTO.slice(0, 4), seededRng(2));
    expect(qs).toHaveLength(QUESTOES_DA_CHECAGEM);
    const resp = qs.map((q) => q.certa);
    expect(passouNaChecagem(qs, resp)).toBe(true);
    for (const i of [0, 1, 2]) resp[i] = errada(qs[i]!);
    expect(passouNaChecagem(qs, resp)).toBe(false);
  });
});

describe('a nota da prática segue o formato', () => {
  it('2 ou 3 alternativas é difícil; 4 é bom; digitado rápido é fácil', () => {
    expect(notaDaPratica(true, undefined, 2)).toEqual({ correct: true, hinted: true });
    expect(notaDaPratica(true, undefined, 3)).toEqual({ correct: true, hinted: true });
    expect(notaDaPratica(true, undefined, 4)).toEqual({ correct: true });
    expect(notaDaPratica(true, 2000, 'digitado')).toEqual({ correct: true, ms: 0 });
    expect(notaDaPratica(true, 9000, 'digitado')).toEqual({ correct: true });
    expect(notaDaPratica(false, 1000, 4)).toEqual({ correct: false });
  });
});

describe('revisão do nível nas unidades 5, 10 e 15', () => {
  it('20 questões do nível inteiro, só nessas unidades', () => {
    for (const u of CONTEUDO) {
      const p = montarProva(u, 'K7QH');
      const acc = p.questoes.filter((q) => q.secao === 'acumulado');
      if (temAcumulado(u)) {
        expect(acc.length, u.id).toBe(ACUMULADO);
        expect(acc.some((q) => deItem(q) && q.item.id.startsWith('w:') && itensAte(1).some((i) => i.id === q.item.id)) || u.ordem > 1).toBe(true);
      } else expect(acc, u.id).toHaveLength(0);
    }
  });
});

describe('carta de leitura por par', () => {
  const u = CONTEUDO.find((x) => x.kanji.length > 0)!;
  const k = u.kanji[0]!;
  const doKanji = `k:${k.k}#reading`;
  const doPar = `k:${k.k}:${k.leitura}#reading`;

  it('o save de antes ganha a carta do par com o mesmo progresso, uma vez só', () => {
    const save = ensureCursoSave({});
    registrarProva(save, u.id, 1, true, T0);
    const cards: Record<string, CardState> = {};
    apresentar(cards, [doKanji], T0 - 40 * DIA);
    avaliar(cards, doKanji, { correct: true }, T0 - 40 * DIA);
    avaliar(cards, doKanji, { correct: true }, T0 - 20 * DIA);
    expect(migrarLeiturasPorPar(cards, save)).toBeGreaterThan(0);
    expect(cards[doPar]).toEqual(cards[doKanji]);
    expect(migrarLeiturasPorPar(cards, save)).toBe(0);
  });

  it('a carta do par que já existe não é trocada, e quem não viu o kanji não ganha carta', () => {
    const save = ensureCursoSave({});
    const cards: Record<string, CardState> = { [doKanji]: newCard(T0) };
    expect(migrarLeiturasPorPar(cards, save)).toBe(0);
    expect(cards[doPar]).toBeUndefined();
    registrarProva(save, u.id, 1, true, T0);
    const proprio = { ...newCard(T0), reps: 5 };
    cards[doPar] = proprio;
    migrarLeiturasPorPar(cards, save);
    expect(cards[doPar]).toBe(proprio);
  });

  it('a resposta na carta do par vale também para a do kanji', () => {
    const cards: Record<string, CardState> = { [doKanji]: newCard(T0) };
    espelharLeitura(cards, doPar, { correct: true }, T0);
    expect(cards[doKanji]!.reps).toBe(1);
    espelharLeitura(cards, "w:水#meaning", { correct: true }, T0);
    expect(Object.keys(cards)).toEqual([doKanji]);
  });
});

describe('leitura do simulado', () => {
  // A pergunta era sempre "qual destas frases o texto diz": dava para responder caçando a frase.
  it('cada texto tem duas perguntas de compreensão, com a frase que responde', () => {
    for (const u of UNIDADES) {
      const t = leituraDa(u);
      const ps = compreensaoDo(u.id);
      if (!t) {
        expect(ps, u.id).toHaveLength(0);
        continue;
      }
      expect(ps, u.id).toHaveLength(2);
      for (const p of ps) {
        expect(t.frases[p.apoio], `${u.id}: ${p.pergunta}`).toBeDefined();
        expect(new Set([p.certa, ...p.erradas]).size).toBe(4);
        expect(p.pergunta).toMatch(/\?$/u);
        // Em português: nada que precise de furigana.
        expect(`${p.pergunta}${p.certa}${p.erradas.join('')}`).not.toMatch(/[぀-ヿ一-鿿]/u);
      }
    }
  });

  it('o simulado pergunta sobre os textos, sem furigana no kanji já ensinado', () => {
    const sim = UNIDADES.find((x) => x.revisao)!;
    const p = montarProva(sim, 'K7QH');
    const leitura = p.questoes.filter((q) => q.secao === 'leitura');
    expect(leitura).toHaveLength(SIMULADO.leitura);
    for (const q of leitura) {
      expect(q.tipo).toBe('compreensao');
      if (deFrase(q)) expect(q.semFurigana!.length).toBeGreaterThan(0);
    }
  });
});

// O aquecimento só olhava a unidade anterior, e a revisão da prova sorteava: a palavra fraca de
// unidades atrás nunca voltava.
describe('o que está fraco volta primeiro', () => {
  const u = CONTEUDO[6]!;
  const anteriores = itensAte(u.ordem - 1);
  // A fraca é da primeira unidade: o aquecimento de antes nem olhava para ela.
  const fraca = anteriores.find((i) => i.tipo === 'palavra')!;
  function cartas(): Record<string, CardState> {
    const cards: Record<string, CardState> = {};
    for (const i of anteriores) cards[i.carta] = cartaSabida(newCard(T0 - 3 * DIA), T0 - 3 * DIA, 5);
    // A fraca: firmada há muito tempo e nunca mais vista.
    cards[fraca.carta] = cartaSabida(newCard(T0 - 300 * DIA), T0 - 300 * DIA, 1);
    return cards;
  }

  it('no aquecimento, de qualquer unidade anterior', () => {
    const itens = aquecimentoDa(u, cartas(), seededRng(1), T0);
    expect(itens[0]!.id).toBe(fraca.id);
  });

  it('na revisão da prova', () => {
    const p = montarProva(u, 'K7QH', planoDaProva(u, { cards: cartas(), now: T0 }));
    const revisao = p.questoes.filter((q) => deItem(q) && q.secao === 'vocabulario' && anteriores.some((i) => i.id === q.item.id));
    expect(revisao.some((q) => deItem(q) && q.item.id === fraca.id)).toBe(true);
  });
});

// Imprimir de dentro da prova dava outra folha: a tela usava o save (o mais fraco e o que errou) e o
// código não. Agora o plano vai no código, e a folha e o gabarito pelo código são a prova da tela.
describe('a prova da tela é a do código', () => {
  const u = CONTEUDO[6]!;
  const anteriores = itensAte(u.ordem - 1);
  function cartas(): Record<string, CardState> {
    const cards: Record<string, CardState> = {};
    anteriores.forEach((i, n) => (cards[i.carta] = cartaSabida(newCard(T0 - 300 * DIA), T0 - (n % 9) * 30 * DIA, 1 + (n % 5))));
    return cards;
  }

  it('com itens fracos e erros da última vez, o código gera a mesma prova', () => {
    const erros = montarProva(u, 'AAAA').questoes.filter((_, i) => i % 3 === 0).map(chaveDoErro);
    const plano = planoDaProva(u, { cards: cartas(), now: T0, reaproveitar: erros });
    expect(plano.fracos.length).toBeGreaterThan(0);
    expect(plano.voltar.length).toBeGreaterThan(0);
    const tela = montarProva(u, 'K7QH', plano);
    expect(tela.codigo).toMatch(/^U07-K7QH-/u);
    // Sem o plano, a prova seria outra: era essa a folha errada.
    expect(montarProva(u, 'K7QH').questoes).not.toEqual(tela.questoes);
    expect(provaDoCodigo(tela.codigo)!.questoes).toEqual(tela.questoes);
    // Digitado à mão: minúsculas e espaços no lugar dos traços.
    expect(provaDoCodigo(tela.codigo.toLowerCase().replace(/-/gu, ' '))!.questoes).toEqual(tela.questoes);
  });

  it('sem save, o código continua curto; código adulterado não abre outra prova', () => {
    expect(montarProva(u, 'K7QH').codigo).toBe('U07-K7QH');
    const tela = montarProva(u, 'K7QH', planoDaProva(u, { cards: cartas(), now: T0 }));
    expect(provaDoCodigo(tela.codigo.slice(0, -1))).toBeNull();
    expect(provaDoCodigo(`${tela.codigo}A`)).toBeNull();
  });

  it('o simulado leva o que errou no código também', () => {
    const sim = UNIDADES.find((x) => x.revisao)!;
    const erros = montarProva(sim, 'AAAA').questoes.filter((_, i) => i % 4 === 0).map(chaveDoErro);
    const tela = montarProva(sim, 'K7QH', planoDaProva(sim, { reaproveitar: erros }));
    expect(provaDoCodigo(tela.codigo)!.questoes).toEqual(tela.questoes);
  });
});

// 日本語の先生です。 caiu na escuta do simulado com 母は日本語の先生です。 no texto da leitura: a
// resposta estava escrita na folha.
describe('a frase da escuta não está escrita na prova', () => {
  const limpa = (s: string) => s.replace(/[。、？！?!「」\s]/gu, '');
  it('nem num texto da leitura nem numa frase da gramática', () => {
    // Todas as unidades: a escuta do acumulado pegava frase do texto da leitura (U30-ZZ22).
    for (const u of UNIDADES)
      for (const s of SEMENTES) {
        const p = montarProva(u, s);
        const escritas = p.questoes.filter((q) => deFrase(q) && q.tipo !== 'escuta').flatMap((q) => (deFrase(q) && q.texto ? q.texto.frases.map((f) => f.jp) : deFrase(q) ? [q.frase.jp] : [])).map(limpa);
        for (const q of p.questoes) if (deFrase(q) && q.tipo === 'escuta') expect(escritas.some((t) => t.includes(limpa(q.frase.jp))), `${p.codigo}: ${q.frase.jp}`).toBe(false);
      }
  });
});

// Na revisão do nível (unidades 5, 10 e 15), o que a pessoa errou não voltava: a prova nova da
// unidade 10 trazia 6 de 13.
describe('a prova nova das unidades com revisão do nível volta ao que errou', () => {
  it('pelo menos metade, com várias sementes', () => {
    for (const u of CONTEUDO.filter(temAcumulado))
      for (const [a, b] of [['AAAA', 'BCDE'], ['K7QH', 'ZZ22'], ['M3N4', 'P9QR'], ['QQQQ', 'RRRR']] as const) {
        const erros = montarProva(u, a).questoes.filter((_, i) => i % 3 === 0).map(chaveDoErro);
        const chaves = montarProva(u, b, planoDaProva(u, { reaproveitar: erros })).questoes.map(chaveDoErro);
        const voltaram = erros.filter((e) => chaves.some((c) => semFormato(c) === semFormato(e)));
        expect(voltaram.length, `${u.id} ${a}`).toBeGreaterThanOrEqual(Math.ceil(erros.length / 2));
      }
  });
});
