// @vitest-environment node
/**
 * Sexta rodada da auditoria dos 5 pilares (05/12/2026), pilar 4: na prova da unidade, parte das erradas
 * da leitura "Qual destas frases o texto diz?" vinha dos textos das unidades de antes, sobre outro
 * assunto. Quem não lia o texto e marcava a opção com mais palavras do vocabulário da própria unidade
 * acertava 48,9% (acaso 25%), e 38,6% nas perguntas de compreensão. Quem sabia tudo menos a leitura e
 * usava o truque passava em 25,7% das provas de unidade (39,1% usando nas duas).
 *
 * A medida é a da auditoria: as palavras dos sentidos em português das palavras da unidade
 * (`palavrasDa` + `sentidosDe`), sem artigo nem preposição; marca a opção com mais delas, e o empate
 * divide.
 */
import { describe, expect, it, vi } from 'vitest';
import { palavrasDa, UNIDADES, type Unidade } from '../src/content/curso';
import { seededRng } from '../src/core/rng';
import { sentidosDe } from '../src/curso/motor';
import { corrigir, montarProva, novaSemente, type Prova, type Questao } from '../src/curso/prova';

vi.setConfig({ testTimeout: 900_000 });

const palavras = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/u).filter(Boolean);
const FORA = new Set('o a os as um uma de do da em no na ao à e é não que eu você com para por se me'.split(' '));
const daUnidade = new Map<string, ReadonlySet<string>>();
function sentidosDaUnidade(u: Unidade): ReadonlySet<string> {
  let s = daUnidade.get(u.id);
  if (!s) daUnidade.set(u.id, (s = new Set(palavrasDa(u).flatMap((p) => palavras(sentidosDe(p.pt).join(' '))).filter((w) => !FORA.has(w)))));
  return s;
}
const contagem = (u: Unidade, q: Questao) => q.opcoes.map((o) => palavras(o).filter((w) => sentidosDaUnidade(u).has(w)).length);
/** Quanto "marcar a opção com mais palavras da unidade" acerta (empate divide). */
function acertoDoAssunto(u: Unidade, q: Questao): number {
  const c = contagem(u, q);
  const max = Math.max(...c);
  const ganham = q.opcoes.filter((_, i) => c[i] === max);
  return ganham.includes(q.certa) ? 1 / ganham.length : 0;
}
/** A que o perfil marca: a primeira com mais palavras da unidade, na ordem da tela. */
function doAssunto(u: Unidade, q: Questao): string {
  const c = contagem(u, q);
  return q.opcoes[c.indexOf(Math.max(...c))]!;
}

const provas: Prova[] = [];
// 16 sementes por unidade, como a auditoria (500 a 515), e mais 8 (100 a 107).
for (const u of UNIDADES) {
  if (u.revisao) continue;
  for (let i = 0; i < 16; i++) provas.push(montarProva(u, novaSemente(seededRng(500 + i))));
  for (let i = 0; i < 8; i++) provas.push(montarProva(u, novaSemente(seededRng(100 + i))));
}
const textoDiz = (q: Questao) => q.secao === 'leitura' && q.tipo === 'texto';
const compreensao = (q: Questao) => q.secao === 'leitura' && q.tipo === 'compreensao';

function taxa(filtro: (q: Questao) => boolean): { n: number; acerto: number } {
  let n = 0;
  let acerto = 0;
  for (const p of provas)
    for (const q of p.questoes)
      if (filtro(q)) {
        n++;
        acerto += acertoDoAssunto(p.unidade, q);
      }
  return { n, acerto: acerto / n };
}

describe('a leitura da prova da unidade não se resolve pelo assunto da unidade', () => {
  it('"Qual destas frases o texto diz?": marcar a opção com mais palavras da unidade acerta no máximo 35% (era 48,9%)', () => {
    const t = taxa(textoDiz);
    expect(t.n).toBeGreaterThan(500);
    expect(t.acerto).toBeLessThanOrEqual(0.35);
  });

  it('compreensão do texto: marcar a opção com mais palavras da unidade acerta no máximo 35% (era 38,6%)', () => {
    const t = taxa(compreensao);
    expect(t.n).toBeGreaterThan(1000);
    expect(t.acerto).toBeLessThanOrEqual(0.35);
  });

  it('quem sabe tudo menos a leitura e marca a opção com mais palavras da unidade passa em no máximo 20% das provas de unidade (eram 25,7% e 39,1%)', () => {
    const rng = seededRng(7);
    let soTexto = 0;
    let nasDuas = 0;
    for (const p of provas) {
      const u = p.unidade;
      const a = p.questoes.map((q) => (textoDiz(q) ? doAssunto(u, q) : compreensao(q) ? q.opcoes[Math.floor(rng() * q.opcoes.length)]! : q.certa));
      const b = p.questoes.map((q) => (textoDiz(q) || compreensao(q) ? doAssunto(u, q) : q.certa));
      if (corrigir(p, a).aprovada) soTexto++;
      if (corrigir(p, b).aprovada) nasDuas++;
    }
    expect(soTexto / provas.length).toBeLessThanOrEqual(0.2);
    expect(nasDuas / provas.length).toBeLessThanOrEqual(0.2);
  });
});
