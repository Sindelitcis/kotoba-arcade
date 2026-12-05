// @vitest-environment node
/**
 * Sétima rodada da auditoria dos 5 pilares (05/12/2026), pilar 4, M5: português estranho nas erradas
 * feitas da frase. "O estudante Tanaka tem cinquenta anos" (o Tanaka é o professor), "Sim, não pode
 * entrar." (sim com negativa) e "Ontem comprei uma camisa na piscina" (lugar onde não se compra).
 * As erradas saem de `variantesDaFrase`, que não depende da semente: olhar todas as frases do curso é
 * olhar todas as sementes.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { dialogoDa, exemplosDaUnidade, leituraDa, usoDa } from '../src/curso/exemplos';
import { frasesDaEscuta } from '../src/curso/partes-novas';
import { mudadasDaFrase, variantesDaFrase } from '../src/curso/variantes';
import { escutaDoSimulado, textosDoSimulado } from '../src/curso/leituras-do-simulado';

const frases = UNIDADES.flatMap((u) => [...exemplosDaUnidade(u), ...(leituraDa(u)?.frases ?? []), ...(dialogoDa(u)?.falas ?? []), ...usoDa(u), ...frasesDaEscuta(u), ...textosDoSimulado(u).flatMap((x) => x.t.frases), ...escutaDoSimulado(u)]);
const todas = frases.map((e) => e.pt);
const COMPRA = /(^|[^\p{L}])compr\p{L}*/iu;
const palavras = (s: string) => s.replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/u).filter(Boolean);
/** Nomes próprios da frase (com maiúscula, fora do começo) e a palavra logo antes de cada um. */
const papeis = (pt: string) => {
  const ws = palavras(pt);
  return ws.flatMap((w, i) => (i > 0 && /^\p{Lu}/u.test(w) ? [`${ws[i - 1]!.toLowerCase()} ${w}`] : []));
};

describe('as erradas feitas da frase não têm português estranho', () => {
  it('as três da auditoria sumiram', () => {
    const pts = new Set(frases.flatMap((e) => mudadasDaFrase(e).map((m) => m.pt)));
    for (const s of ['O estudante Tanaka tem cinquenta anos.', 'Sim, não pode entrar.', 'Ontem comprei uma camisa na piscina.']) expect(pts.has(s), s).toBe(false);
  });

  it('o papel de quem tem nome não troca (o professor Tanaka continua professor)', () => {
    const achadas: string[] = [];
    for (const e of frases) {
      const antes = papeis(e.pt);
      if (antes.length === 0) continue;
      for (const m of mudadasDaFrase(e)) {
        const nome = (x: string) => x.split(' ')[1];
        const depois = papeis(m.pt);
        for (const p of depois) {
          const igual = antes.find((a) => nome(a) === nome(p));
          if (igual && igual !== p) achadas.push(`${e.pt} → ${m.pt}`);
        }
      }
    }
    expect(achadas).toEqual([]);
  });

  it('"Sim" não ganha negativa', () => {
    const achadas = frases.flatMap((e) => mudadasDaFrase(e).filter((m) => /^sim[,.!]/iu.test(m.pt) && /(^|[^\p{L}])não(?![\p{L}])/iu.test(m.pt) && !/(^|[^\p{L}])não(?![\p{L}])/iu.test(e.pt)).map((m) => `${e.pt} → ${m.pt}`));
    expect(achadas).toEqual([]);
  });

  it('na compra, o lugar trocado é um lugar onde o curso compra algo', () => {
    const achadas: string[] = [];
    for (const e of frases) {
      if (!COMPRA.test(e.pt)) continue;
      for (const v of variantesDaFrase(e)) {
        if (v.troca !== 'substantivo') continue;
        if (!/(^|\s)(em|no|na|nos|nas)\s/iu.test(` ${e.pt.slice(0, e.pt.toLowerCase().indexOf(v.sai.toLowerCase()))}`.slice(-5))) continue;
        if (!todas.some((f) => COMPRA.test(f) && f.toLowerCase().includes(v.entra.toLowerCase()))) achadas.push(`${e.pt} → ${v.pt}`);
      }
    }
    expect(achadas).toEqual([]);
  });
});
