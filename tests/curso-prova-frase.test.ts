// @vitest-environment node
/**
 * Auditoria dos 5 pilares, segunda rodada (03/12/2026, pilar 4): o mínimo da produção (2 de 3) se
 * fechava com as palavras, e quem deixava o montar em branco passava em 96% das provas de unidade e
 * em 100% dos simulados. Agora a produção pede pelo menos uma frase certa.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { corrigir, FRASE_DA_PRODUCAO, montarProva, type Prova } from '../src/curso/prova';

const SEMENTES = ['a', 'b', 'c', 'd', 'e'];
const fraseDaProducao = (p: Prova) => p.questoes.flatMap((q, i) => (q.secao === 'producao' && q.tipo === 'montar' ? [i] : []));
const tudoCerto = (p: Prova) => p.questoes.map((q) => q.certa);

// Montar 200 provas leva uns 30 s com o check inteiro rodando: monta uma vez só.
const PROVAS = new Map<string, Prova>();
const prova = (id: string, s: string) => PROVAS.get(`${id}:${s}`)!;

describe('a prova não passa sem frase', () => {
  beforeAll(() => {
    for (const u of UNIDADES) for (const s of SEMENTES) PROVAS.set(`${u.id}:${s}`, montarProva(u, s));
  }, 300_000);

  it('toda prova de unidade e todo simulado têm uma frase para montar na produção', () => {
    const sem = [...PROVAS].filter(([, p]) => fraseDaProducao(p).length === 0).map(([k]) => k);
    expect(sem).toEqual([]);
  });

  it('com tudo certo e o montar em branco, não passa, e o motivo diz por quê', () => {
    let provas = 0;
    for (const u of UNIDADES)
      for (const s of SEMENTES) {
        const p = prova(u.id, s);
        const respostas: (string | undefined)[] = tudoCerto(p);
        for (const i of fraseDaProducao(p)) respostas[i] = undefined;
        const r = corrigir(p, respostas);
        expect(r.aprovada, `${u.id}:${s}`).toBe(false);
        expect(r.motivos).toContain(FRASE_DA_PRODUCAO);
        provas++;
      }
    expect(provas).toBe(UNIDADES.length * SEMENTES.length);
  });

  it('com a frase certa, o mesmo passa', () => {
    for (const u of UNIDADES) {
      const p = prova(u.id, 'a');
      const r = corrigir(p, tudoCerto(p));
      expect(r.aprovada, u.id).toBe(true);
      expect(r.motivos).not.toContain(FRASE_DA_PRODUCAO);
    }
  });

  it('a frase em outra ordem certa também vale', () => {
    for (const u of UNIDADES) {
      const p = prova(u.id, 'b');
      for (const i of fraseDaProducao(p)) {
        const q = p.questoes[i]!;
        if (!('aceitas' in q) || q.aceitas.length < 2) continue;
        const respostas: (string | undefined)[] = tudoCerto(p);
        respostas[i] = q.aceitas[1];
        expect(corrigir(p, respostas).motivos).not.toContain(FRASE_DA_PRODUCAO);
      }
    }
  });
});
