// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { seededRng } from '../src/core/rng';
import { exemplosDaUnidade, exemplosDoPonto } from '../src/curso/exemplos';
import { avisoDasFaladas, certasDa, completarDa, CONTRASTE_DESDE, contrastesDa, lacunaDeContraste, confereDitado, confereKana, conferirDitado, ditadoDa, fimQueATraducaoDecide, gramaticaAte, lacunaDo, lacunasDa, normalizar } from '../src/curso/exercicios';
import { blocosDa } from '../src/curso/motor';

const conteudo = UNIDADES.filter((u) => !u.revisao);
const PARECIDAS = [['は', 'が', 'も', 'を'], ['に', 'へ'], ['と', 'や'], ['か', 'よ', 'ね', 'です', 'でした', 'じゃありません', 'だ']];
const exemplo = (jp: string) => conteudo.flatMap(exemplosDaUnidade).find((e) => e.jp === jp)!;

describe('contraste no completar (auditoria de 03/12/2026)', () => {
  const desde = UNIDADES.find((u) => u.id === CONTRASTE_DESDE)!.ordem;
  const linha = (jp: string) => UNIDADES.flatMap(exemplosDaUnidade).find((e) => e.jp.replace(/[。？]$/u, '') === jp)!;

  it('toda unidade depois da a1-09 cobra は × が ou に × へ × で no completar, com 4 opções', () => {
    for (const u of conteudo) {
      const cs = contrastesDa(u, seededRng(1));
      if (u.ordem <= desde) {
        expect(cs, u.id).toEqual([]);
        continue;
      }
      expect(cs.length, u.id).toBeGreaterThanOrEqual(1);
      const conhecidas = gramaticaAte(u.ordem);
      for (const l of cs) {
        expect(l.opcoes).toHaveLength(4);
        for (const o of l.opcoes) expect(conhecidas.has(o), `${u.id} ${o}`).toBe(true);
        for (const c of certasDa(l)) expect(l.opcoes).toContain(c);
        expect(certasDa(l)).toContain(l.resposta.t);
        expect(l.porque).toBeTruthy();
        expect(l.exemplo.unidade.ordem).toBeLessThanOrEqual(u.ordem);
      }
      const todas = completarDa(u, seededRng(1));
      expect(todas.length).toBeLessThanOrEqual(6);
      expect(todas.filter((l) => l.certas)).toHaveLength(cs.length);
    }
  });

  it('só os casos claros: destino aceita に e へ, ação só で, pergunta só が', () => {
    const r = seededRng(2);
    const ir = lacunaDeContraste(linha('日本に行きたいです'), r)!;
    expect([...certasDa(ir)].sort()).toEqual(['に', 'へ']);
    const trabalhar = lacunaDeContraste(linha('日本ではたらきたいです'), r)!;
    expect(certasDa(trabalhar)).toEqual(['で']);
    const quem = lacunaDeContraste(linha('だれが来ますか'), r)!;
    expect(certasDa(quem)).toEqual(['が']);
    expect(quem.opcoes).toContain('は');
    // に de pessoa (兄に〜てほしい) não é de lugar: fica de fora.
    const irmao = lacunaDeContraste(linha('兄に日本へ来てほしいです'), r);
    expect(irmao?.antes.map((p) => p.t).join('')).not.toBe('兄');
  });
});

describe('completar', () => {
  it('toda unidade de conteúdo tem lacunas, com a resposta entre as opções e ao menos três opções', () => {
    for (const u of conteudo) {
      const ls = lacunasDa(u, seededRng(3));
      expect(ls.length, u.id).toBeGreaterThanOrEqual(2);
      for (const l of ls) {
        expect(l.opcoes).toContain(l.resposta.t);
        expect(l.opcoes.length).toBeGreaterThanOrEqual(3);
        expect(new Set(l.opcoes).size).toBe(l.opcoes.length);
        expect([...l.antes, l.resposta, ...l.depois].map((p) => p.t).join('') + l.exemplo.jp.slice(-1)).toBe(l.exemplo.jp);
      }
    }
  });

  // Com 4 a 6 exemplos por ponto, as 6 lacunas da unidade 1 eram todas de です e さん.
  it('as lacunas passam por vários pontos da unidade, não só pelos primeiros', () => {
    for (const u of conteudo) {
      const pontos = new Set(lacunasDa(u, seededRng(3)).map((l) => l.exemplo.ponto));
      expect(pontos.size, u.id).toBeGreaterThanOrEqual(Math.min(3, u.gramatica.length));
    }
  });

  // Nada de opção que a pessoa ainda não viu, nem opção errada que também estaria certa.
  it('as opções erradas já foram apresentadas e não cabem no lugar', () => {
    for (const u of conteudo)
      for (let s = 0; s < 5; s++)
        for (const l of lacunasDa(u, seededRng(s))) {
          const vistas = gramaticaAte(u.ordem);
          const grupo = PARECIDAS.find((g) => g.includes(l.resposta.t)) ?? [l.resposta.t];
          for (const o of l.opcoes.filter((x) => x !== l.resposta.t)) {
            expect(vistas.has(o), `${u.id} ${l.exemplo.jp}: ${o}`).toBe(true);
            // です, か e じゃありません no fim: o "não" e o "?" da tradução decidem (avaliação cega de 08/12/2026).
            const traducaoDecide = fimQueATraducaoDecide(l.exemplo, l.resposta.t, vistas).includes(o);
            expect(grupo.includes(o) && !traducaoDecide, `${l.exemplo.jp}: ${o} no lugar de ${l.resposta.t}`).toBe(false);
            if (l.depois.length === 0) expect(o).not.toBe('の');
            else expect(['よ', 'ね']).not.toContain(o);
          }
        }
  });

  // ここ[に]すわらないで tinha で entre as opções, e 日本[に]行きたい tinha も e は: as duas ficavam certas.
  it('nenhuma opção errada também caberia na lacuna', () => {
    const suwaru = exemplo('ここにすわらないでください。');
    const iku = exemplo('日本に行きたいです。');
    for (let s = 0; s < 40; s++) {
      const l = lacunaDo(suwaru, seededRng(s));
      if (l?.resposta.t === 'に') expect(l.opcoes).not.toContain('で');
      const k = lacunaDo(iku, seededRng(s));
      if (k?.resposta.t === 'に') {
        expect(k.opcoes).not.toContain('は');
        expect(k.opcoes).not.toContain('も');
      }
    }
  });

  it('a primeira unidade só usa o que ela apresenta', () => {
    // も e の ficam na unidade 2 (a 1 tinha 7 pontos).
    expect(gramaticaAte(1).has('も')).toBe(false);
    expect(gramaticaAte(2).has('も')).toBe(true);
    expect(gramaticaAte(1).has('の')).toBe(false);
    expect(gramaticaAte(2).has('の')).toBe(true);
    expect([...gramaticaAte(1)].sort()).toEqual(['か', 'じゃありません', 'ではありません', 'です', 'は'].sort());
  });

  it('frase sem peça de gramática para apagar não vira lacuna', () => {
    const e = exemplosDoPonto('desu')[0]!;
    expect(lacunaDo({ ...e, pecas: e.pecas.filter((p) => p.t !== 'は' && p.t !== 'です') }, seededRng(1))).toBeNull();
  });
});

describe('ditado', () => {
  it('as frases do ditado são as mais curtas da unidade, seis no máximo', () => {
    for (const u of conteudo) {
      const d = ditadoDa(u);
      expect(d.length, u.id).toBeGreaterThanOrEqual(2);
      expect(d.length).toBeLessThanOrEqual(6);
      const resto = exemplosDaUnidade(u).filter((e) => !d.some((x) => x.jp === e.jp));
      for (const e of resto) expect(e.kana.length).toBeGreaterThanOrEqual(Math.max(...d.map((x) => x.kana.length)));
    }
  });

  it('aceita a partícula escrita (は, へ) ou falada (わ, え), com aviso, sem ligar para pontuação nem katakana', () => {
    const e = exemplo('母は先生です。');
    expect(confereDitado('はははせんせいです', e)).toBe(true);
    expect(avisoDasFaladas(conferirDitado('はははせんせいです', e))).toBe('');
    expect(confereDitado('ははわせんせいです。', e)).toBe(true);
    // A partícula escrita como se fala vale, mas a tela diz como se escreve.
    expect(avisoDasFaladas(conferirDitado('ははわせんせいです。', e))).toContain('は (soa わ)');
    expect(confereDitado('ははせんせいです', e)).toBe(false);
    expect(confereDitado('', e)).toBe(false);
    const k = exemplo('コンビニでアルバイトをしています。');
    expect(confereDitado('こんびにであるばいとをしています', k)).toBe(true);
    expect(confereDitado('こんびにであるばいとおしています', k)).toBe(true);
    expect(avisoDasFaladas(conferirDitado('こんびにであるばいとおしています', k))).toContain('を (soa お)');
  });

  // Auditoria de 03/12/2026 (pilar 4): a frase certa digitada com o teclado japonês, que converte para
  // kanji, dava errado, porque só o som era comparado.
  it('aceita a frase com kanji ou em kana, peça por peça, como o teclado japonês deixar', () => {
    const e = exemplo('母は先生です。');
    expect(confereDitado('母は先生です。', e)).toBe(true);
    expect(confereDitado('ははは先生です', e)).toBe(true);
    expect(confereDitado('母はせんせいです', e)).toBe(true);
    // Outro kanji, outra palavra ou peça faltando continuam errados.
    expect(confereDitado('父は先生です', e)).toBe(false);
    expect(confereDitado('母が先生です', e)).toBe(false);
    expect(confereDitado('母は先生でした', e)).toBe(false);
    // Em todas as frases do ditado, a escrita do exemplo e a do kana valem.
    for (const u of conteudo) for (const d of ditadoDa(u)) {
      expect(confereDitado(d.jp, d), d.jp).toBe(true);
      expect(confereDitado(d.kana, d), d.kana).toBe(true);
    }
  });

  it('a palavra digitada vale em kana ou com kanji; o ー vale como a vogal', () => {
    expect(confereKana('朝ごはん', 'あさごはん', '朝ごはん')).toBe(true);
    expect(confereKana('あさごはん', 'あさごはん', '朝ごはん')).toBe(true);
    expect(confereKana('昼ごはん', 'あさごはん', '朝ごはん')).toBe(false);
    expect(confereKana('らあめん', 'ラーメン')).toBe(true);
    expect(confereKana('ラーメン', 'ラーメン')).toBe(true);
    expect(normalizar('コーヒー。')).toBe('こおひい');
    expect(confereKana('', 'みず')).toBe(false);
  });

  it('completar e ditado vêm depois de todas as palavras e de toda a gramática, antes da cultura', () => {
    for (const u of conteudo) {
      const tipos = blocosDa(u).map((b) => b.tipo);
      const ultimaGramatica = Math.max(...(['gramatica', 'formas', 'frases', 'palavras', 'kanji'] as const).map((t) => tipos.lastIndexOf(t)));
      // Entre a gramática e o completar só podem estar "Palavras em uso", "Ouvir números" e o contraste (auditoria de 29/11).
      const entre = tipos.slice(ultimaGramatica + 1, tipos.indexOf('completar'));
      expect(entre.every((t) => t === 'uso' || t === 'numeros' || t === 'contraste'), `${u.id}: ${entre.join(', ')}`).toBe(true);
      expect(tipos.indexOf('completar'), u.id).toBeGreaterThan(ultimaGramatica);
      expect(tipos.indexOf('ditado')).toBe(tipos.indexOf('completar') + 1);
      if (tipos.includes('notas')) expect(tipos.indexOf('notas')).toBeGreaterThan(tipos.indexOf('ditado'));
    }
  });
});
