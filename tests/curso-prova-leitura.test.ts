// @vitest-environment node
/**
 * Auditoria dos 5 pilares, quarta rodada (05/12/2026), pilar 4, B7 (grave): a prova da unidade não
 * tinha leitura. Quem lia mal um texto curto passava, porque nenhuma seção pedia isso. Agora a prova
 * tem a seção de leitura, com o texto da unidade e perguntas de compreensão, e um mínimo próprio.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { leituraDa } from '../src/curso/exemplos';
import { leituraDaProva } from '../src/curso/leituras-do-simulado';
import { corrigir, deFrase, deItem, deProducao, minimoDaSecao, montarProva, type Prova } from '../src/curso/prova';

const CONTEUDO = UNIDADES.filter((u) => !u.revisao).sort((a, b) => a.ordem - b.ordem);
const SEMENTES = ['K7QH', 'ABCD', 'ZX92', 'MMMM'];
const sem = (s: string) => s.replace(/[\s、。？！「」]/gu, '');

/** As respostas de quem sabe tudo, menos a leitura (marca uma errada em cada questão dela). */
function respostas(p: Prova, errarLeitura: boolean): (string | undefined)[] {
  return p.questoes.map((q) => (errarLeitura && q.secao === 'leitura' ? q.opcoes.find((o) => o !== q.certa) : q.certa));
}

describe('a prova da unidade tem leitura', () => {
  it('toda unidade de conteúdo tem a seção, com pelo menos 3 perguntas sobre um texto já visto', () => {
    for (const u of CONTEUDO)
      for (const s of SEMENTES) {
        const p = montarProva(u, s);
        const leitura = p.questoes.filter((q) => q.secao === 'leitura');
        expect(leitura.length, `${u.id} ${s}`).toBeGreaterThanOrEqual(3);
        for (const q of leitura) {
          expect(deFrase(q) && (q.tipo === 'texto' || q.tipo === 'compreensao'), `${u.id} ${q.tipo}`).toBe(true);
          if (!deFrase(q) || !q.texto) throw new Error(`${u.id}: questão de leitura sem texto`);
          // O texto é da própria unidade ou de uma de antes (só o que já foi ensinado): o texto novo da
          // prova (P4-M2) ou, sem ele, o da parte de leitura.
          // Pelas frases: o título sai quando entrega a resposta (avaliação cega de 08/12/2026).
          const frases = q.texto.frases.map((f) => f.jp).join('');
          const dono = UNIDADES.find((x) => [leituraDaProva(x)?.t, leituraDa(x)].some((t) => t?.frases.map((f) => f.jp).join('') === frases));
          expect(dono && dono.ordem <= u.ordem, `${u.id}: ${frases}`).toBe(true);
          expect(q.opcoes).toContain(q.certa);
          expect(new Set(q.opcoes).size, `${u.id} ${q.enunciado}`).toBe(q.opcoes.length);
        }
      }
  });

  it('a seção tem mínimo próprio: quem sabe tudo menos a leitura não passa, em nenhuma unidade', () => {
    const passaram: string[] = [];
    for (const u of CONTEUDO)
      for (const s of SEMENTES) {
        const p = montarProva(u, s);
        const n = p.questoes.filter((q) => q.secao === 'leitura').length;
        expect(minimoDaSecao(u, 'leitura', n), u.id).toBeGreaterThanOrEqual(Math.ceil((n * 2) / 3));
        if (corrigir(p, respostas(p, true)).aprovada) passaram.push(`${u.id} ${s}`);
        expect(corrigir(p, respostas(p, false)).aprovada, `${u.id} ${s}: quem sabe tudo passa`).toBe(true);
      }
    expect(passaram).toEqual([]);
  });

  it('o texto não entrega outra questão: nenhuma frase da prova e nenhuma palavra do ditado ou do escrever está nele', () => {
    for (const u of CONTEUDO)
      for (const s of SEMENTES) {
        const p = montarProva(u, s);
        const q0 = p.questoes.find((q) => q.secao === 'leitura');
        if (!q0 || !deFrase(q0) || !q0.texto) continue;
        const texto = sem(q0.texto.frases.map((f) => f.jp).join(''));
        const textoKana = sem(q0.texto.frases.map((f) => f.kana).join(''));
        for (const q of p.questoes) {
          if (q.secao === 'leitura') continue;
          const frase = deFrase(q) ? q.frase.jp : deProducao(q) ? q.frase?.jp : undefined;
          if (frase) expect(texto.includes(sem(frase)), `${u.id} ${s}: ${q.tipo} ${frase}`).toBe(false);
          if (deProducao(q) && q.alvo) expect(texto.includes(q.alvo.jp) || textoKana.includes(q.alvo.kana), `${u.id} ${s}: ${q.tipo} ${q.alvo.jp}`).toBe(false);
        }
      }
  });

  it('o kanji cuja leitura a prova pergunta fica sem furigana no texto', () => {
    for (const u of CONTEUDO)
      for (const s of SEMENTES) {
        const p = montarProva(u, s);
        const lidas = p.questoes.filter((q) => q.secao === 'leitura' && deFrase(q));
        const kanjiPerguntados = p.questoes.flatMap((q) => (deItem(q) && q.tipo === 'leitura' ? [...q.item.jp].filter((c) => /\p{Script=Han}/u.test(c)) : []));
        for (const q of lidas) if (deFrase(q)) for (const k of kanjiPerguntados) expect(q.semFurigana ?? [], `${u.id} ${s}: ${k}`).toContain(k);
      }
  });
});
