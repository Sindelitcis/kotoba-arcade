// @vitest-environment node
/**
 * Melhorias de 05/12/2026, P1-M5 (auditoria, pilar 1, M5): as 3 conversas e as 3 respostas imediatas
 * da escuta do simulado eram as mesmas das unidades, com a mesma pergunta. Quem lembrava a resposta
 * acertava sem ouvir. Agora o simulado tem escutas próprias (escutas-do-simulado-novas.ts), só com o
 * que o nível ensinou, e nunca toca a conversa nem a imediata de uma unidade, em semente nenhuma.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { CONVERSAS_NOVAS_DO_SIMULADO, IMEDIATAS_NOVAS_DO_SIMULADO } from '../src/content/curso/escutas-do-simulado-novas';
import { GRAMATICA_EM_KANA, type ExemploLinha } from '../src/content/curso/exemplos';
import { seededRng } from '../src/core/rng';
import { problemasDaLinha } from '../src/curso/exemplos';
import { gramaticaAte } from '../src/curso/exercicios';
import { escutaDa } from '../src/curso/partes-novas';
import { deFrase, montarProva, novaSemente, praticaDosErros, chaveDoErro } from '../src/curso/prova';

const SIMULADOS = UNIDADES.filter((u) => u.revisao);
const unidade = (id: string) => UNIDADES.find((u) => u.id === id)!;
const rng = seededRng(77);
const SEMENTES = Array.from({ length: 300 }, () => novaSemente(rng));

/**
 * O que identifica cada escuta das unidades: a conversa inteira e a fala que responde à pergunta dela, e
 * a fala da imediata. Falas curtas de todo dia (はい、分かりました; ありがとうございます) podem se repetir
 * no meio de uma conversa nova; a conversa, a pergunta e a imediata, não.
 */
const ESCUTAS_DAS_UNIDADES = UNIDADES.filter((u) => !u.revisao).flatMap((u) => escutaDa(u) ?? []);
const CONVERSAS_DAS_UNIDADES = new Set(ESCUTAS_DAS_UNIDADES.flatMap((e) => (e.tarefa ? [e.tarefa.falas.map((f) => f.jp).join('|')] : [])));
const RESPOSTAS_DAS_UNIDADES = new Set(ESCUTAS_DAS_UNIDADES.flatMap((e) => (e.tarefa ? [e.tarefa.falas[e.tarefa.pergunta.fala]!.jp] : [])));
const IMEDIATAS_DAS_UNIDADES = new Set(ESCUTAS_DAS_UNIDADES.flatMap((e) => e.imediatas.map((i) => i.fala.jp)));
const PERGUNTAS_DAS_UNIDADES = new Set(ESCUTAS_DAS_UNIDADES.flatMap((e) => (e.tarefa ? [`${e.tarefa.pergunta.pt}|${e.tarefa.pergunta.certa}`] : [])));

function linhas(): { id: string; l: ExemploLinha }[] {
  const out: { id: string; l: ExemploLinha }[] = [];
  for (const [id, ts] of Object.entries(CONVERSAS_NOVAS_DO_SIMULADO)) for (const t of ts) for (const l of t.falas) out.push({ id, l });
  for (const [id, is] of Object.entries(IMEDIATAS_NOVAS_DO_SIMULADO)) for (const i of is) for (const l of [i.fala, ...i.respostas]) out.push({ id, l });
  return out;
}

describe('escuta própria do simulado', () => {
  it('nenhuma conversa nem imediata do simulado é de uma unidade (300 sementes)', () => {
    const repetidas: string[] = [];
    for (const u of SIMULADOS)
      for (const s of SEMENTES) {
        for (const q of montarProva(u, s).questoes) {
          if (!deFrase(q) || (q.tipo !== 'conversa' && q.tipo !== 'imediata')) continue;
          const repete =
            q.tipo === 'conversa'
              ? CONVERSAS_DAS_UNIDADES.has((q.falas ?? []).map((f) => f.jp).join('|')) || RESPOSTAS_DAS_UNIDADES.has(q.frase.jp) || IMEDIATAS_DAS_UNIDADES.has(q.frase.jp) || PERGUNTAS_DAS_UNIDADES.has(`${q.enunciado}|${q.certa}`)
              : IMEDIATAS_DAS_UNIDADES.has(q.frase.jp) || RESPOSTAS_DAS_UNIDADES.has(q.frase.jp);
          if (repete) repetidas.push(`${u.id} ${s}: ${q.frase.jp}`);
        }
      }
    expect(repetidas.length, [...new Set(repetidas.map((x) => x.split(': ')[1]))].join('\n')).toBe(0);
  }, 120_000);

  it('a prática do que errou traz de volta a mesma conversa ou imediata do simulado', () => {
    for (const u of SIMULADOS) {
      const p = montarProva(u, 'K7QH');
      const ouvidas = p.questoes.filter((q) => deFrase(q) && (q.tipo === 'conversa' || q.tipo === 'imediata'));
      const pratica = praticaDosErros(u, ouvidas.map(chaveDoErro), seededRng(3));
      for (const q of ouvidas) expect(pratica.some((x) => deFrase(x) && x.tipo === q.tipo && deFrase(q) && x.frase.jp === q.frase.jp), `${u.id} ${chaveDoErro(q)}`).toBe(true);
    }
  });

  it('cada simulado tem pelo menos 4 conversas e 4 imediatas próprias', () => {
    for (const u of SIMULADOS) {
      expect(CONVERSAS_NOVAS_DO_SIMULADO[u.id]?.length ?? 0, u.id).toBeGreaterThanOrEqual(4);
      expect(IMEDIATAS_NOVAS_DO_SIMULADO[u.id]?.length ?? 0, u.id).toBeGreaterThanOrEqual(4);
    }
  });

  it('só usam palavra, kanji e forma ensinados até o simulado', () => {
    const erros = linhas().flatMap(({ id, l }) => problemasDaLinha(`escuta nova do simulado ${id}`, unidade(id).ordem, l));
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

  it('a pergunta da conversa aponta uma fala que existe, e as opções são diferentes', () => {
    for (const ts of Object.values(CONVERSAS_NOVAS_DO_SIMULADO))
      for (const t of ts) {
        expect(t.falas[t.pergunta.fala], t.pergunta.pt).toBeDefined();
        expect(new Set([t.pergunta.certa, ...t.pergunta.erradas]).size).toBe(3);
      }
  });
});
