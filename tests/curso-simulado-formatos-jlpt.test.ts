// @vitest-environment node
/**
 * Melhorias de 05/12/2026, P1-M7 (auditoria, pilar 1, M7): o simulado não tinha 表記, 言い換え類義,
 * 用法 nem 発話表現, e os enunciados eram só em português. Agora todo simulado tem 表記 e 言い換え (N5
 * e N4), 用法 (N4) e 発話表現 (N5 e N4), só com o ensinado, e cada questão traz o enunciado do JLPT em
 * japonês, com a tradução. As medidas de tamanho e de centro valem para os formatos novos.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { HATSUWA, IIKAE, YOUHOU } from '../src/content/curso/formatos-jlpt';
import { GRAMATICA_EM_KANA, type ExemploLinha } from '../src/content/curso/exemplos';
import { seededRng } from '../src/core/rng';
import { problemasDaLinha } from '../src/curso/exemplos';
import { gramaticaAte } from '../src/curso/exercicios';
import { itensAte } from '../src/curso/motor';
import { formatosDoSimulado } from '../src/curso/leituras-do-simulado';
import { enunciadoJlpt, montarProva, novaSemente, praticaDosErros, chaveDoErro, type Questao } from '../src/curso/prova';

const SIMULADOS = UNIDADES.filter((u) => u.revisao);
const unidade = (id: string) => UNIDADES.find((u) => u.id === id)!;
const rng = seededRng(91);
const SEMENTES = Array.from({ length: 60 }, () => novaSemente(rng));
const NOVOS = ['hyouki', 'iikae', 'youhou', 'hatsuwa'] as const;

function linhas(): { id: string; l: ExemploLinha }[] {
  const out: { id: string; l: ExemploLinha }[] = [];
  for (const [id, qs] of Object.entries(IIKAE)) for (const q of qs) for (const l of [q.frase, ...q.opcoes]) out.push({ id, l });
  for (const [id, qs] of Object.entries(YOUHOU)) for (const q of qs) for (const l of q.opcoes) out.push({ id, l });
  for (const [id, qs] of Object.entries(HATSUWA)) for (const q of qs) for (const l of q.opcoes) out.push({ id, l });
  return out;
}

const tamanho = (s: string) => [...s].length;
function acertoDaPosicao(q: Questao, r: number): number {
  const c = tamanho(q.certa);
  const menores = q.opcoes.filter((o) => tamanho(o) < c).length;
  const iguais = q.opcoes.filter((o) => tamanho(o) === c).length;
  return r >= menores && r < menores + iguais ? 1 / iguais : 0;
}

describe('formatos do JLPT no simulado', () => {
  it('todo simulado tem 表記, 言い換え e 発話表現, e o do N4 também 用法 (60 sementes)', () => {
    for (const u of SIMULADOS)
      for (const s of SEMENTES) {
        const tipos = new Set(montarProva(u, s).questoes.map((q) => q.tipo));
        for (const t of u.nivel === 'A2' ? NOVOS : NOVOS.filter((x) => x !== 'youhou')) expect(tipos.has(t), `${u.id} ${s}: ${t}`).toBe(true);
      }
  });

  it('toda questão do simulado traz o enunciado do JLPT em japonês, com a tradução', () => {
    for (const u of SIMULADOS)
      for (const q of montarProva(u, 'K7QH').questoes) {
        if (q.secao === 'producao') continue;
        const e = enunciadoJlpt(q);
        expect(e, `${u.id} ${q.tipo}`).toBeDefined();
        expect(e!.jp).toMatch(/[ぁ-ゖ]/u);
        expect(e!.pt.length).toBeGreaterThan(10);
      }
  });

  it('só usam palavra, kanji e forma ensinados até o simulado', () => {
    const erros = linhas().flatMap(({ id, l }) => problemasDaLinha(`formato do JLPT ${id}`, unidade(id).ordem, l));
    expect(erros).toEqual([]);
  });

  it('só usam peça de gramática que algum exemplo já mostrou', () => {
    const erros: string[] = [];
    for (const { id, l } of linhas()) {
      const vistas = gramaticaAte(unidade(id).ordem);
      for (const p of l.pecas) {
        const t = p.split('=')[0]!.split('<')[0]!;
        if (GRAMATICA_EM_KANA.has(t) && t !== '、' && t !== 'さん' && !vistas.has(t)) erros.push(`${id}: ${t}`);
      }
    }
    expect(erros).toEqual([]);
  });

  it('no 表記, a certa é a grafia do curso, e as erradas só usam kanji ensinados e não são palavra do curso', () => {
    for (const u of SIMULADOS) {
      const ate = itensAte(u.ordem);
      const kanji = new Set(ate.filter((i) => i.tipo === 'kanji').flatMap((i) => [...(i.destaque ?? i.jp)]));
      const palavras = new Set(ate.map((i) => i.jp));
      for (const s of SEMENTES.slice(0, 20))
        for (const q of montarProva(u, s).questoes) {
          if (q.tipo !== 'hyouki') continue;
          expect(palavras.has(q.certa), q.certa).toBe(true);
          for (const o of q.opcoes.filter((x) => x !== q.certa)) {
            expect(palavras.has(o), `${q.certa}: ${o}`).toBe(false);
            for (const c of o) if (/\p{Script=Han}/u.test(c)) expect(kanji.has(c), `${o}: ${c}`).toBe(true);
          }
        }
    }
  });

  // As questões escritas à mão pesam igual (o simulado sorteia 2 de cada formato); o 表記, nas sementes.
  it('nos formatos novos, nenhuma posição pelo tamanho acerta mais que o acaso + 10 pontos', () => {
    const escritas = (t: string) =>
      SIMULADOS.flatMap((u) => {
        const f = formatosDoSimulado(u);
        const comoQuestao = (opcoes: readonly { jp: string }[]) => ({ certa: opcoes[0]!.jp, opcoes: opcoes.map((o) => o.jp) }) as Questao;
        return t === 'iikae' ? f.iikae.map((x) => comoQuestao(x.opcoes)) : t === 'youhou' ? f.youhou.map((x) => comoQuestao(x.opcoes)) : f.hatsuwa.map((x) => comoQuestao(x.opcoes));
      });
    for (const t of NOVOS) {
      const qs = t === 'hyouki' ? SIMULADOS.flatMap((u) => SEMENTES.flatMap((s) => montarProva(u, s).questoes.filter((q) => q.tipo === t))) : escritas(t);
      expect(qs.length, t).toBeGreaterThanOrEqual(4);
      const n = qs[0]!.opcoes.length;
      for (let r = 0; r < n; r++) {
        const acerto = qs.reduce((a, q) => a + acertoDaPosicao(q, r), 0) / qs.length;
        expect(acerto, `${t}, posição ${r}`).toBeLessThanOrEqual(1 / n + 0.1 + 1e-9);
      }
    }
  }, 400_000);

  it('a prática do que errou traz de volta o formato novo', () => {
    for (const u of SIMULADOS) {
      const p = montarProva(u, 'ABCD');
      const novas = p.questoes.filter((q) => q.tipo === 'iikae' || q.tipo === 'youhou' || q.tipo === 'hatsuwa');
      const pratica = praticaDosErros(u, novas.map(chaveDoErro), seededRng(5));
      for (const q of novas) expect(pratica.some((x) => x.tipo === q.tipo && x.certa === q.certa), `${u.id} ${q.tipo}`).toBe(true);
    }
  });
});
