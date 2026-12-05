// @vitest-environment node
/**
 * Quinta rodada da auditoria dos 5 pilares (05/12/2026), pilar 4: as erradas da escuta da prova (e da
 * leitura "Qual destas frases o texto diz?") eram a própria frase com uma coisa mudada cada uma. A
 * certa ficava no centro: a única que difere de todas as outras por uma coisa só. Quem não entendia
 * nada e marcava a opção mais parecida com as outras acertava 68% da escuta da unidade, 79% da do
 * simulado e 59% da leitura, e quem sabia tudo menos a escuta passava em 73% das provas de unidade e
 * 75% dos simulados. Nas questões com o par "X / Não X", a certa estava no par em 100%.
 *
 * A medida é a da auditoria: distância de edição por palavras no português, e a "do meio" é a opção
 * com a menor soma de distâncias às outras (empate conta como fração).
 */
import { describe, expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { seededRng } from '../src/core/rng';
import { corrigir, deProducao, montarProva, novaSemente, type Prova, type Questao } from '../src/curso/prova';

vi.setConfig({ testTimeout: 900_000 });

const palavras = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/u).filter(Boolean);
function distancia(a: readonly string[], b: readonly string[]): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length]![b.length]!;
}
function somas(opcoes: readonly string[]): number[] {
  const ws = opcoes.map(palavras);
  return ws.map((a, i) => ws.reduce((t, b, j) => t + (i === j ? 0 : distancia(a, b)), 0));
}
/** Quanto a "do meio" acerta nesta questão (empate divide). */
function acertoDoMeio(q: Questao): number {
  const s = somas(q.opcoes);
  const min = Math.min(...s);
  const ganham = q.opcoes.filter((_, i) => s[i] === min);
  return ganham.includes(q.certa) ? 1 / ganham.length : 0;
}
/** Quanto a "da ponta" (a menos parecida com as outras) acerta: o contrário também não pode servir. */
function acertoDaPonta(q: Questao): number {
  const s = somas(q.opcoes);
  const max = Math.max(...s);
  const ganham = q.opcoes.filter((_, i) => s[i] === max);
  return ganham.includes(q.certa) ? 1 / ganham.length : 0;
}
/** A outra conta do "mais parecido": em média, quantas das outras opções têm cada palavra dela. */
function acertoDasComuns(q: Questao): number {
  const ws = q.opcoes.map(palavras);
  const c = ws.map((a, i) => a.reduce((t, w) => t + ws.filter((b, j) => j !== i && b.includes(w)).length, 0) / Math.max(1, a.length));
  const max = Math.max(...c);
  const ganham = q.opcoes.filter((_, i) => c[i] === max);
  return ganham.includes(q.certa) ? 1 / ganham.length : 0;
}
/** Marcar ao acaso uma das opções sem "não" (a afirmativa). */
function acertoDaAfirmativa(q: Questao): number {
  const sem = q.opcoes.filter((o) => !palavras(o).includes('não'));
  return sem.length > 0 && sem.includes(q.certa) ? 1 / sem.length : 0;
}
/** A "do meio" que o perfil marca: a primeira com a menor soma, na ordem da tela. */
function doMeio(q: Questao): string {
  const s = somas(q.opcoes);
  return q.opcoes[s.indexOf(Math.min(...s))]!;
}
/** Os pares "X / Não X" entre as opções; a fração deles que tem a certa, ou undefined sem par. */
function certaNoPar(q: Questao): number | undefined {
  const n = q.opcoes.map((o) => palavras(o).join(' '));
  let pares = 0;
  let comCerta = 0;
  for (let i = 0; i < n.length; i++)
    for (let j = 0; j < n.length; j++) {
      if (i === j || n[i] === n[j]) continue;
      if (n[j]!.replace(/\bnão\b ?/gu, '').trim() !== n[i]) continue;
      pares++;
      if (q.opcoes[i] === q.certa || q.opcoes[j] === q.certa) comCerta++;
    }
  return pares === 0 ? undefined : comCerta / pares;
}

const provas: Prova[] = [];
// 8 sementes por unidade, como a auditoria; o simulado (2 por curso) com 40, para a medida não ficar pequena.
for (const u of UNIDADES) for (let i = 0; i < (u.revisao ? 40 : 8); i++) provas.push(montarProva(u, novaSemente(seededRng(100 + i))));

type Grupo = 'unidade, escuta' | 'unidade, escuta do acumulado' | 'simulado, escuta' | 'unidade, leitura';
function grupoDe(p: Prova, q: Questao): Grupo | undefined {
  if (q.tipo === 'escuta') return p.unidade.revisao ? 'simulado, escuta' : q.secao === 'acumulado' ? 'unidade, escuta do acumulado' : 'unidade, escuta';
  // No simulado, as erradas do "o que o texto diz" são frases de outros textos, não a certa mudada.
  if (q.tipo === 'texto' && q.enunciado === 'Qual destas frases o texto diz?' && !p.unidade.revisao) return 'unidade, leitura';
  return undefined;
}
const meio = new Map<Grupo, { n: number; acerto: number; ponta: number; comuns: number; afirmativa: number; comPar: number; noPar: number }>();
for (const p of provas)
  for (const q of p.questoes) {
    const g = grupoDe(p, q);
    if (!g) continue;
    const m = meio.get(g) ?? { n: 0, acerto: 0, ponta: 0, comuns: 0, afirmativa: 0, comPar: 0, noPar: 0 };
    m.n++;
    m.acerto += acertoDoMeio(q);
    m.ponta += acertoDaPonta(q);
    m.comuns += acertoDasComuns(q);
    m.afirmativa += acertoDaAfirmativa(q);
    const par = certaNoPar(q);
    if (par !== undefined) {
      m.comPar++;
      m.noPar += par;
    }
    meio.set(g, m);
  }

function aprovacao(simulado: boolean, chuta: (q: Questao) => boolean): number {
  const ps = provas.filter((p) => !!p.unidade.revisao === simulado);
  const passou = ps.filter((p) => corrigir(p, p.questoes.map((q) => (chuta(q) ? doMeio(q) : q.certa))).aprovada).length;
  return passou / ps.length;
}
const daEscuta = (q: Questao) => (q.secao === 'escuta' || q.tipo === 'escuta') && !deProducao(q);

describe('a certa não é a opção "do meio" (a mais parecida com as outras)', () => {
  for (const g of ['unidade, escuta', 'unidade, escuta do acumulado', 'simulado, escuta', 'unidade, leitura'] as const)
    it(`${g}: a do meio acerta no máximo 35% (eram 68%, 68%, 79% e 59% na escuta e na leitura da unidade)`, () => {
      const m = meio.get(g)!;
      expect(m.n).toBeGreaterThan(30);
      expect(m.acerto / m.n).toBeLessThanOrEqual(0.35);
      // Nem a da ponta: tirar a certa do meio não pode jogá-la sempre para a beira.
      expect(m.ponta / m.n).toBeLessThanOrEqual(0.35);
      // Nem pela outra conta (as palavras que as outras opções repetem), nem marcando a afirmativa.
      expect(m.comuns / m.n).toBeLessThanOrEqual(0.35);
      expect(m.afirmativa / m.n).toBeLessThanOrEqual(0.35);
    });

  it('com o par "X / Não X" entre as opções, o par tem a certa em no máximo 70% (era 100%)', () => {
    let com = 0;
    let no = 0;
    for (const m of meio.values()) {
      com += m.comPar;
      no += m.noPar;
    }
    expect(com).toBeGreaterThan(100);
    expect(no / com).toBeLessThanOrEqual(0.7);
  });

  it('quem sabe tudo menos a escuta e marca a do meio passa em no máximo 20% das provas de unidade e dos simulados (eram 73% e 75%)', () => {
    expect(aprovacao(false, daEscuta)).toBeLessThanOrEqual(0.2);
    expect(aprovacao(true, daEscuta)).toBeLessThanOrEqual(0.2);
  });

  it('quem sabe tudo menos a leitura e marca a do meio passa em no máximo 20% das provas de unidade (eram 21%)', () => {
    expect(aprovacao(false, (q) => q.secao === 'leitura')).toBeLessThanOrEqual(0.2);
  });
});
