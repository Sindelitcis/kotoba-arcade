// @vitest-environment node
/**
 * Avaliação cega de 08/12/2026, item 13: a prova refeita da a1-01 trouxe o mesmo texto de leitura e as
 * mesmas frases de montar da anterior. Só o que errou deve voltar. A prova de número par (`outra`)
 * lê o outro texto e prefere a outra metade das frases no montar e na escuta; tudo vai no código.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { deFrase, lerCodigo, montarProva, planoDaProva, provaDoCodigo, type Prova } from '../src/curso/prova';

const montadas = (p: Prova) => p.questoes.filter((q) => q.tipo === 'montar' && q.secao === 'producao').map((q) => ('frase' in q ? q.frase?.jp : ''));
const ouvidas = (p: Prova) => p.questoes.filter((q) => q.tipo === 'escuta' && q.secao === 'escuta').map((q) => (deFrase(q) ? q.frase.jp : ''));
const texto = (p: Prova) => p.questoes.filter(deFrase).find((q) => q.texto)?.texto?.frases.map((f) => f.jp).join('');

describe('a prova refeita não repete a anterior', () => {
  const unidades = UNIDADES.filter((u) => !u.revisao);

  it('a segunda prova vem marcada e o código guarda isso', () => {
    const u = UNIDADES.find((x) => x.id === 'a1-01')!;
    const plano = planoDaProva(u, { tentativas: 1 });
    expect(plano.outra).toBe(true);
    expect(planoDaProva(u, { tentativas: 2 }).outra).toBeUndefined();
    const p = montarProva(u, 'K7QH', plano);
    expect(lerCodigo(p.codigo)?.plano.outra).toBe(true);
    expect(provaDoCodigo(p.codigo)!.questoes.map((q) => q.enunciado)).toEqual(p.questoes.map((q) => q.enunciado));
    // O código de antes (sem a marca) continua abrindo a mesma prova.
    const antiga = montarProva(u, 'K7QH');
    expect(lerCodigo(antiga.codigo)?.plano.outra).toBeUndefined();
  });

  it('o texto da leitura muda da primeira para a segunda prova, quando a unidade tem dois', () => {
    let trocou = 0;
    let comDois = 0;
    for (const u of unidades) {
      const a = texto(montarProva(u, 'AAAA', planoDaProva(u, { tentativas: 0 })));
      const b = texto(montarProva(u, 'BBBB', planoDaProva(u, { tentativas: 1 })));
      if (!a || !b) continue;
      comDois++;
      if (a !== b) trocou++;
    }
    expect(comDois).toBeGreaterThan(30);
    expect(trocou / comDois).toBeGreaterThan(0.9);
  });

  it('o montar e a escuta quase não repetem as frases da prova anterior (a1-01 inclusive)', () => {
    let repetidas = 0;
    let total = 0;
    for (const u of unidades)
      for (const [s1, s2] of [['AAAA', 'BBBB'], ['CCCC', 'DDDD']] as const) {
        const a = montarProva(u, s1, planoDaProva(u, { tentativas: 0 }));
        const b = montarProva(u, s2, planoDaProva(u, { tentativas: 1 }));
        const antes = new Set([...montadas(a), ...ouvidas(a)]);
        const depois = [...montadas(b), ...ouvidas(b)];
        total += depois.length;
        repetidas += depois.filter((jp) => antes.has(jp)).length;
      }
    expect(repetidas / total).toBeLessThan(0.1);
    const u = UNIDADES.find((x) => x.id === 'a1-01')!;
    const a = montadas(montarProva(u, 'AAAA', planoDaProva(u, { tentativas: 0 })));
    const b = montadas(montarProva(u, 'BBBB', planoDaProva(u, { tentativas: 1 })));
    expect(b.filter((jp) => a.includes(jp))).toEqual([]);
  });

  it('o que errou volta mesmo na outra metade', () => {
    const u = UNIDADES.find((x) => x.id === 'a1-03')!;
    const a = montarProva(u, 'AAAA', planoDaProva(u, { tentativas: 0 }));
    const errada = a.questoes.find((q) => q.tipo === 'montar' && q.secao === 'producao')!;
    const ponto = 'frase' in errada ? errada.frase!.ponto : '';
    const b = montarProva(u, 'BBBB', planoDaProva(u, { tentativas: 1, reaproveitar: [`g:${ponto}@montar`] }));
    expect(b.questoes.some((q) => q.tipo === 'montar' && q.secao === 'producao' && 'frase' in q && q.frase?.ponto === ponto)).toBe(true);
  });
});
