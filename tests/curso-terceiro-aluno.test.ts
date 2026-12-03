// @vitest-environment node
// O que o terceiro aluno simulado achou: cada correção com o caso que a reproduz.
import { describe, expect, it } from 'vitest';
import { GRAMATICA_EM_KANA } from '../src/content/curso/exemplos';
import { UNIDADES } from '../src/content/curso';
import { pecasDoPonto, pontoDaPeca } from '../src/curso/exercicios';
import { blocosDa, ensureCursoSave, itemDoKanji, itensAte, leiturasVistas, resumoDaParte, soOVisto } from '../src/curso/motor';
import { montarProva, type Questao } from '../src/curso/prova';
import { cartoesParaRever } from '../src/curso/rever';

const unidade = (id: string) => UNIDADES.find((u) => u.id === id)!;

describe('a peça de gramática e o ponto que a ensina', () => {
  it('o nome do ponto dá as peças dele', () => {
    expect(pecasDoPonto('wa')).toContain('は');
    expect(pecasDoPonto('desu')).toContain('です');
    for (const u of UNIDADES) for (const g of u.gramatica) for (const p of pecasDoPonto(g)) expect(GRAMATICA_EM_KANA.has(p), `${g} ${p}`).toBe(true);
  });

  it('a peça vai para o ponto mais curto que a traz, e só depois de ensinado', () => {
    expect(pontoDaPeca('は', 1)).toBe('wa');
    expect(pontoDaPeca('です', 1)).toBe('desu');
    expect(pontoDaPeca('か', 1)).toBe('ka');
    const wo = unidade('a1-05');
    expect(pontoDaPeca('を', wo.ordem)).toBe('wo');
    expect(pontoDaPeca('を', 1)).toBeUndefined();
  });

  // Errar は numa lacuna abria o cartão de さん, o assunto da frase, e não o do は.
  it('o erro numa lacuna reabre o cartão da peça apagada', () => {
    let vistas = 0;
    for (const id of ['a1-01', 'a1-05', 'a1-06']) {
      const prova = montarProva(unidade(id), 'K7QH');
      for (const q of prova.questoes) {
        if (q.tipo !== 'completar') continue;
        const ponto = pontoDaPeca(q.certa, q.frase.unidade.ordem);
        if (!ponto) continue;
        const cartoes = cartoesParaRever([q as Questao]);
        expect(cartoes.map((c) => c.chaves[0]), `${id} ${q.certa}`).toContain(`curso:${UNIDADES.find((x) => x.gramatica.includes(ponto))?.id}:gramatica:${ponto}`);
        vistas++;
      }
    }
    expect(vistas).toBeGreaterThan(0);
  });

  // O nome 〜がすき cola o が na palavra, e a prova deixava de ver o が como gramática da a1-05.
  it('o が de 〜がすき conta como peça do ponto', () => {
    expect(pecasDoPonto('ga-suki')).toContain('が');
  });

  // Quase toda lacuna da prova caía em は ou です, qualquer que fosse a unidade.
  it('as lacunas da prova preferem a gramática da própria unidade', () => {
    const u = unidade('a1-05');
    const daUnidade = new Set(u.gramatica.flatMap(pecasDoPonto));
    let total = 0;
    let dela = 0;
    for (const semente of ['K7QH', 'AAAA', '2Z9M', 'PQRS', 'HJ34'])
      for (const q of montarProva(u, semente).questoes) {
        if (q.tipo !== 'completar' || q.frase.unidade.id !== u.id) continue;
        total++;
        if (daUnidade.has(q.certa)) dela++;
      }
    expect(total).toBeGreaterThan(0);
    expect(dela / total).toBeGreaterThanOrEqual(0.6);
  });
});

describe('leitura de kanji ainda não vista', () => {
  // 人 = ひと entra numa parte depois de 人 = じん: antes ひと já aparecia como alternativa errada.
  it('a leitura só vira alternativa depois da parte que a apresenta', () => {
    const u = unidade('a1-01');
    const hito = u.kanji.find((k) => k.k === '人' && k.leitura === 'ひと');
    expect(hito).toBeDefined();
    const id = itemDoKanji(hito!).id;
    const blocos = blocosDa(u);
    const onde = blocos.findIndex((b) => (b.tipo === 'kanji' || b.tipo === 'palavras') && (b.tipo === 'kanji' ? b.kanji : (b.kanji ?? [])).includes(hito!));
    expect(onde).toBeGreaterThan(0);
    const antes = leiturasVistas(ensureCursoSave({}), { unidade: u, bloco: onde - 1 });
    expect(antes.has(id)).toBe(false);
    expect(soOVisto(itensAte(u.ordem), antes).some((i) => i.id === id)).toBe(false);
    const depois = leiturasVistas(ensureCursoSave({}), { unidade: u, bloco: onde });
    expect(depois.has(id)).toBe(true);
    // Unidade aprovada na prova (sem pular os kanji): todas as leituras dela contam como vistas.
    const aprovada = ensureCursoSave({ curso: { provas: { 'a1-01': { melhor: 1, aprovada: true, tentativas: 1 } } } });
    expect(leiturasVistas(aprovada).has(id)).toBe(true);
  });
});

describe('resumo das partes feitas', () => {
  it('cada parte feita mostra o que ensinou, com a leitura do kanji', () => {
    const blocos = blocosDa(unidade('a1-01'));
    const palavras = blocos.find((b) => b.tipo === 'palavras')!;
    const r = resumoDaParte(palavras);
    expect(r.length).toBeGreaterThan(0);
    expect(r.length).toBeLessThanOrEqual(4);
    const kanji = blocos.find((b) => b.tipo === 'kanji');
    if (kanji) for (const x of resumoDaParte(kanji)) if (x.jp !== '…') expect(x.kana, x.jp).toBeTruthy();
    const gram = blocos.find((b) => b.tipo === 'gramatica');
    expect(gram && resumoDaParte(gram).length).toBeGreaterThan(0);
  });
});
