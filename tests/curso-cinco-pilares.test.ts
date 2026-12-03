// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { REGRAS } from '../src/content/curso/regras';
import { montarProva, planoDaProva, chaveDoErro, semFormato } from '../src/curso/prova';
import { MODELOS } from '../src/content/curso/tarefas';
import { dialogoDa, exemplosDaUnidade, exemplosDoPonto, leituraDa, montarLinha, usoDa, vocabularioAte, type Exemplo } from '../src/curso/exemplos';
import { frasesDasPartesNovas } from '../src/curso/partes-novas';

/** Todas as frases que a unidade mostra ou cobra, de todas as partes. */
function frasesDa(u: (typeof UNIDADES)[number]): Exemplo[] {
  const modelos = (MODELOS[u.id] ?? []).flatMap((m) => m ?? []).map((l) => montarLinha(`tarefa:${u.id}`, u, l));
  return [...exemplosDaUnidade(u), ...usoDa(u), ...(leituraDa(u)?.frases ?? []), ...(dialogoDa(u)?.falas ?? []), ...frasesDasPartesNovas(u), ...modelos];
}

/**
 * O ponto que ensina a forma da peça (`分からなかったら<分かる` pede o なかった), pela leitura dela.
 * O teste de "só o ensinado" só olha a base (分かる); a forma escapava (pilar 1, lacunas 4 e 5).
 */
function pontoDaForma(kana: string, base: string): string | undefined {
  // Adjetivo い (つまらない, おいしい): o passado dele é do ponto dos adjetivos.
  if (/い$/u.test(vocabularioAte(99).get(base)?.kana ?? '')) return /かった/u.test(kana) ? 'adj-negativo-passado' : undefined;
  if (/なくても/u.test(kana)) return 'nakutemo';
  if (/なかった/u.test(kana)) return 'nakatta';
  // Causativa (休ませて<休む, 食べさせる<食べる, させて<する): o que sobra do radical começa por (a)せ.
  const b = vocabularioAte(99).get(base)?.kana ?? '';
  const resto = b && kana.startsWith(b.slice(0, -1)) ? kana.slice(b.length - 1) : '';
  if (!/せ/u.test(b) && /^[かがさただなばまらわ]せ(る|ま|て|た|な|ら)/u.test(resto)) return 'shieki';
  return undefined;
}

const unidade = (id: string) => UNIDADES.find((u) => u.id === id)!;
const palavra = (id: string, jp: string) => palavrasDa(unidade(id)).find((p) => p.jp === jp);

// Auditoria dos 5 pilares (03/12/2026). Cada caso é uma lacuna que os relatórios acharam.
describe('auditoria dos 5 pilares: progressão e dúvidas', () => {
  // Pilar 3, L17: こんにちは, おはよう e さようなら não estavam no curso (só na Jornada).
  it('os cumprimentos do dia são ensinados na unidade 1, com quando e com quem', () => {
    const u = unidade('a1-01');
    expect(u.gramatica).toContain('aisatsu');
    for (const jp of ['おはようございます', 'こんにちは', 'こんばんは', 'おやすみなさい', 'さようなら', 'ありがとうございます', 'すみません']) {
      const p = palavra('a1-01', jp);
      expect(p, jp).toBeDefined();
      expect(p!.nota, jp).toBeTruthy();
    }
    expect(REGRAS.aisatsu!.regra).toMatch(/は de こんにちは e こんばんは se fala わ/);
    expect(exemplosDoPonto('aisatsu').length).toBeGreaterThanOrEqual(4);
  });

  it('os de casa (sair, voltar, desculpa, obrigado entre próximos) vêm com a família, na unidade 9', () => {
    expect(unidade('a1-09').gramatica).toContain('aisatsu-ie');
    for (const jp of ['いってきます', 'いってらっしゃい', 'ただいま', 'おかえりなさい', 'ごめんなさい', 'ありがとう']) expect(palavra('a1-09', jp)?.nota, jp).toBeTruthy();
    for (const par of ['いってらっしゃい', 'おかえりなさい', 'いただきます']) expect(REGRAS['aisatsu-ie']!.regra).toContain(par);
  });

  it('forma conjugada só aparece depois do ponto que a ensina (分からなかったら, なくても, させて...)', () => {
    const ordemDoPonto = new Map<string, number>();
    for (const u of UNIDADES) for (const g of u.gramatica) ordemDoPonto.set(g, u.ordem);
    const erros: string[] = [];
    for (const u of UNIDADES)
      for (const e of frasesDa(u))
        for (const p of e.pecas) {
          if (!p.base) continue;
          const ponto = pontoDaForma(p.kana, p.base);
          if (ponto && (ordemDoPonto.get(ponto) ?? 99) > u.ordem) erros.push(`${u.id}: ${p.t} (${ponto}) em ${e.jp}`);
        }
    expect(erros).toEqual([]);
  });

  it('casual completo: だった, じゃなかった e 〜なかった na a1-17; じゃない e ではありません ensinados', () => {
    expect(unidade('a1-17').gramatica).toContain('nakatta');
    const pecas = (p: string) => exemplosDoPonto(p).flatMap((e) => e.pecas.map((x) => x.t));
    expect(pecas('nakatta')).toEqual(expect.arrayContaining(['だった', 'じゃなかった']));
    expect(pecas('casual')).toContain('じゃない');
    expect(pecas('ja-arimasen')).toContain('ではありません');
    expect(REGRAS['nai-kei']!.regra).toMatch(/nunca あらない/);
  });

  // Pilar 1: pontos cobrados antes de ensinados (relativa, opinião, causativa, なくても, を de percurso, 知りません).
  it('cada ponto entra antes de ser cobrado: relativa, と思います, を de saída, しりません, causativa e なくても', () => {
    const ordem = (g: string) => UNIDADES.find((u) => u.gramatica.includes(g))!.ordem;
    expect(unidade('a1-18').gramatica).toContain('meishi-shuushoku');
    expect(unidade('a1-19').gramatica).toContain('to-omoimasu');
    expect(ordem('to-omoimasu')).toBeLessThan(ordem('to-omou'));
    expect(unidade('a1-07').gramatica).toContain('wo-keiro');
    expect(REGRAS['wo-keiro']!.regra).toMatch(/うちを でる/);
    expect(palavra('a1-14', 'しりません')?.nota).toMatch(/しっていません não se usa/);
    expect(REGRAS['te-imasu']!.regra).toContain('しりません');
    const a209 = unidade('a2-09').gramatica;
    expect(a209.indexOf('shieki')).toBeGreaterThanOrEqual(0);
    expect(a209.indexOf('shieki')).toBeLessThan(a209.indexOf('sasete-kudasai'));
    expect(REGRAS['sasete-kudasai']!.regra).not.toMatch(/próxima unidade/);
    expect(ordem('nakutemo')).toBeLessThan(unidade('a2-07').ordem);
    for (const g of ['meishi-shuushoku', 'to-omoimasu', 'wo-keiro']) expect(exemplosDoPonto(g).length, g).toBeGreaterThanOrEqual(4);
  });

  // A regra dizia "quem faz vem com に", e o exemplo trazia 子どもを あそばせます.
  it('causativa: a regra explica に com を e を com verbo sem objeto, como nos exemplos', () => {
    expect(REGRAS.shieki!.regra).toMatch(/こどもを あそばせる/);
    for (const e of exemplosDoPonto('shieki')) {
      const temObjeto = e.pecas.filter((p) => p.t === 'を').length > 1 || (e.pecas.some((p) => p.t === 'に') && e.pecas.some((p) => p.t === 'を'));
      if (!temObjeto) expect(e.pecas.some((p) => p.t === 'に'), e.jp).toBe(false);
    }
  });

  // A lacuna do simulado leva a chave do ponto que ensina a peça (に → ponto do A1), e a refação do
  // simulado do A2 só procurava pontos do A2: quem errou o に não o via de novo.
  it('a refação do simulado traz de volta a lacuna de um ponto do nível anterior', () => {
    const u = unidade('a2-20');
    const pb = montarProva(u, 'BCDE', planoDaProva(u, { reaproveitar: ['g:ni-tempo@completar'] }));
    expect(pb.questoes.map((q) => semFormato(chaveDoErro(q)))).toContain('g:ni-tempo');
  });
});
