// @vitest-environment node
/**
 * Auditoria dos 5 pilares, quarta rodada (05/12/2026), pilar 4, B2 (grave): no caminho, a produção
 * (escrever, ditado e montar com peça sobrando) era 571 de 4936 itens, e a pessoa traduzia do
 * português para o japonês só 2 frases por unidade. O montar da prática não tinha peça sobrando: a
 * última peça ia sozinha para o último lugar.
 *
 * A conta é a do auditor (scratchpad/pilar4/conta.mts): cada parte do caminho com os itens que pede,
 * sem as passivas (aula, cartão, notas, leitura graduada) e sem a escrita livre.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES, type Unidade } from '../src/content/curso';
import { seededRng } from '../src/core/rng';
import { conferirFrase, escreverDa, frasesParaEscrever, minitesteDa } from '../src/curso/escrever';
import { exemplosDaUnidade, unidadeDoPonto, type Exemplo } from '../src/curso/exemplos';
import { completarDa, gramaticaAte, grupoDe } from '../src/curso/exercicios';
import { perguntasDeForma } from '../src/curso/formas';
import { blocosDa, itensDoBloco, usoDigitado } from '../src/curso/motor';
import { palavrasDosCartoes, pecasDoMontar } from '../src/curso/prova';
import * as Z from '../src/curso/modulo0';
import * as S from '../src/curso/sons';

const UNIDS = [...UNIDADES].sort((a, b) => a.ordem - b.ordem);
const CONTEUDO = UNIDS.filter((u) => !u.revisao);

/** Quantas frases do montar têm peça sobrando (as outras não contam como produção). */
const comSobra = (es: readonly Exemplo[]) => es.filter((e) => pecasDoMontar(e, seededRng(3)).some((p) => p.n < 0)).length;

function contar(): { total: number; producao: number; doPortugues: number } {
  let total = 0;
  let producao = 0;
  let doPortugues = 0;
  const conta = (n: number, prod = false) => {
    total += n;
    if (prod) producao += n;
  };
  for (let i = 0; i < Z.LOTES_DO_MODULO.length; i++) conta(Z.perguntasDoLote(i, seededRng(i)).length);
  for (const l of Z.LICOES_KANA) conta(Z.palavrasDaLicao(l, seededRng(3)).length);
  conta(Z.testeDoModulo(seededRng(1)).length);
  conta(S.perguntasDosPares(seededRng(1)).length);
  for (const u of UNIDS) {
    const rng = seededRng(7);
    for (const b of blocosDa(u)) {
      switch (b.tipo) {
        case 'objetivo': conta(u.ordem > 1 ? 3 : 0); break;
        case 'revisao': conta(10); break;
        case 'palavras': case 'kanji': conta(itensDoBloco(b).length); break;
        // Uma digitada por ponto (sétima rodada, M6).
        case 'formas': { const qs = perguntasDeForma(u, rng, 8, b.pontos, true); conta(qs.filter((q) => q.digitar).length, true); conta(qs.filter((q) => !q.digitar).length); break; }
        case 'frases': conta(comSobra(b.exemplos), true); conta(b.exemplos.length - comSobra(b.exemplos)); break;
        // Uma de cada 3 do português para o japonês, digitada (sétima rodada, M9).
        case 'uso': { const d = usoDigitado(b.exemplos).size; conta(d, true); doPortugues += d; conta(b.exemplos.length - d); break; }
        case 'numeros': conta(8); break;
        case 'contraste': conta(b.contraste.itens.length); break;
        case 'completar': conta(completarDa(u, rng).length); break;
        case 'ditado': conta(b.exemplos.length, true); break;
        case 'leitura': if (b.aplicada) conta(b.aplicada.perguntas.length); break;
        case 'aplicada': conta(b.leitura.perguntas.length); break;
        case 'dialogo': conta(1); break;
        case 'escuta': conta((b.escuta.tarefa ? 1 : 0) + b.escuta.imediatas.length); break;
        case 'escrever': { const xs = escreverDa(u, rng); conta(xs.length, true); doPortugues += xs.filter((x) => x.tipo === 'frase').length; break; }
        case 'miniteste': { const m = minitesteDa(u, rng); conta(m.escolher.length); conta(m.digitar.length, true); break; }
        default: break;
      }
    }
  }
  return { total, producao, doPortugues };
}

describe('volume de produção no caminho', () => {
  // Sétima rodada (M9): a produção era 21,6% (1.326 de 6.141) e a frase traduzida do português 5%
  // (304). Itens de reconhecimento viraram produção sem mudar o tamanho das partes.
  it('a produção (escrever, ditado, montar com peça sobrando, formas e uso digitados) é pelo menos 30% dos itens do caminho', () => {
    const { total, producao } = contar();
    expect(producao / total, `${producao} de ${total}`).toBeGreaterThanOrEqual(0.3);
  });

  it('a frase traduzida do português para o japonês, digitada, é pelo menos 10% dos itens do caminho', () => {
    const { total, doPortugues } = contar();
    expect(doPortugues / total, `${doPortugues} de ${total}`).toBeGreaterThanOrEqual(0.1);
  });

  it('a frase digitada de Palavras em uso é aceita como no exemplo, em kana e sem os sinais', () => {
    for (const u of CONTEUDO)
      for (const b of blocosDa(u))
        if (b.tipo === 'uso')
          for (const e of usoDigitado(b.exemplos)) {
            expect(conferirFrase(e.jp, e), `${u.id} ${e.jp}`).not.toBeNull();
            expect(conferirFrase(e.kana.replace(/[。？！、]/gu, ''), e), `${u.id} ${e.kana}`).not.toBeNull();
          }
  });

  it('toda unidade de conteúdo pede pelo menos 5 frases do português para o japonês, digitadas', () => {
    const poucas = CONTEUDO.filter((u) => escreverDa(u, seededRng(1)).filter((x) => x.tipo === 'frase').length < 5).map((u) => u.id);
    expect(poucas).toEqual([]);
  });

  it('as frases do Escrever já foram ensinadas: da própria unidade ou de antes, nunca de depois', () => {
    for (const u of CONTEUDO)
      for (const e of frasesParaEscrever(u)) expect(unidadeDoPonto(e.ponto)!.ordem, `${u.id} ${e.jp}`).toBeLessThanOrEqual(u.ordem);
  });

  it('o Escrever aceita cada frase nova como no exemplo, em kana e sem os sinais', () => {
    for (const u of CONTEUDO)
      for (const e of frasesParaEscrever(u)) {
        expect(conferirFrase(e.jp, e), `${u.id} ${e.jp}`).not.toBeNull();
        expect(conferirFrase(e.kana, e), `${u.id} ${e.kana}`).not.toBeNull();
        expect(conferirFrase(e.jp.replace(/[。？！、]/gu, ''), e), `${u.id} ${e.jp}`).not.toBeNull();
      }
  });

  it('as frases do Escrever não se repetem na unidade nem repetem o ditado dela', () => {
    for (const u of CONTEUDO) {
      const ditado = new Set(blocosDa(u).flatMap((b) => (b.tipo === 'ditado' ? b.exemplos.map((e) => e.jp) : [])));
      const jps = frasesParaEscrever(u).map((e) => e.jp);
      expect(new Set(jps).size, u.id).toBe(jps.length);
      expect(jps.filter((j) => ditado.has(j)), u.id).toEqual([]);
    }
  });
});

describe('o montar da prática tem peça sobrando', () => {
  const frases = CONTEUDO.flatMap((u) => blocosDa(u).flatMap((b) => (b.tipo === 'frases' ? b.exemplos.map((e) => ({ u, e })) : [])));

  it('toda frase de montar tem pelo menos uma peça que não entra', () => {
    const sem = frases.filter(({ e }) => !pecasDoMontar(e, seededRng(5)).some((p) => p.n < 0)).map(({ u, e }) => `${u.id} ${e.jp}`);
    expect(sem).toEqual([]);
  });

  it('a peça que sobra é gramática já vista (ou palavra de cartão já visto), não troca com nenhuma da frase e não está nela', () => {
    for (const { e } of frases) {
      const u: Unidade = unidadeDoPonto(e.ponto)!;
      const vistas = new Set([...gramaticaAte(u.ordem - 1), ...u.gramatica.slice(0, u.gramatica.indexOf(e.ponto) + 1).flatMap((g) => exemplosDaUnidade(u).filter((x) => x.ponto === g).flatMap((x) => x.pecas.map((p) => p.t)))]);
      const daFrase = e.pecas.map((p) => p.t);
      const trocam = new Set(daFrase.flatMap((t) => grupoDe(t)));
      for (const p of pecasDoMontar(e, seededRng(9)).filter((x) => x.n < 0)) {
        expect(vistas.has(p.t) || palavrasDosCartoes(e).includes(p.t), `${e.jp}: ${p.t}`).toBe(true);
        expect(daFrase.includes(p.t) || trocam.has(p.t) || !!e.tambem?.includes(p.t), `${e.jp}: ${p.t}`).toBe(false);
      }
    }
  });

  it('as peças da frase estão todas lá, uma vez cada, e nunca já na ordem certa', () => {
    for (const { e } of frases.slice(0, 200)) {
      const pecas = pecasDoMontar(e, seededRng(2));
      const daFrase = pecas.filter((p) => p.n >= 0);
      expect(daFrase.map((p) => p.n).sort((a, b) => a - b), e.jp).toEqual(e.pecas.filter((p) => p.t !== '、').map((_, i) => i));
      if (daFrase.length > 1) expect(daFrase.every((p, i) => p.n === i), e.jp).toBe(false);
    }
  });
});
