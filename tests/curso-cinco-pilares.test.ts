// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { REGRAS } from '../src/content/curso/regras';
import { montarProva, planoDaProva, chaveDoErro, semFormato } from '../src/curso/prova';
import { MODELOS } from '../src/content/curso/tarefas';
import { dialogoDa, exemplosDaUnidade, exemplosDoPonto, leituraDa, montarLinha, usoDa, vocabularioAte, type Exemplo } from '../src/curso/exemplos';
import { blocosDa } from '../src/curso/motor';
import { contrasteDa, frasesDasPartesNovas } from '../src/curso/partes-novas';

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
  if (/なきゃ/u.test(kana)) return 'nakya';
  if (/[ちじ]ゃ[うっ]/u.test(kana)) return 'chau';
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

  // Pilar 3, L4: と, ば, たら e なら sem guia de escolha nem contraste.
  it('contraste dos condicionais na a2-16, antes do completar, com guia de escolha nas regras', () => {
    const c = contrasteDa(unidade('a2-16'))!;
    expect(c.pergunta).toMatch(/forma/);
    const certas = new Set(c.itens.flatMap((i) => i.certas));
    for (const f of ['ついたら', 'おすと', 'いくなら', 'あれば']) expect(certas, f).toContain(f);
    for (const i of c.itens) for (const o of i.opcoes) expect(o, i.pt).not.toMatch(/[<=]/);
    const tipos = blocosDa(unidade('a2-16')).map((b) => b.tipo);
    expect(tipos.indexOf('contraste')).toBeGreaterThan(0);
    expect(tipos.indexOf('contraste')).toBeLessThan(tipos.indexOf('completar'));
    expect(REGRAS.ba!.regra).toMatch(/nunca つけば/);
    expect(REGRAS.nara!.regra).toMatch(/pode acontecer antes/);
    expect(REGRAS['to-condicao']!.regra).toMatch(/Para escolher entre as quatro/);
    expect(REGRAS.tara!.regra).not.toMatch(/quase tudo/);
  });

  // Pilar 3, tabela: as dúvidas parciais ganharam a parte que faltava.
  it('as dúvidas parciais do pilar 3 estão nas regras', () => {
    const r = (g: string) => REGRAS[g]!.regra;
    expect(r('wa-ga')).toMatch(/コーヒーは きらいです/);
    expect(r('contraste-ni-de')).toMatch(/すわる/);
    expect(r('contraste-ni-de')).toMatch(/うちにも/);
    expect(r('adj-negativo-passado')).toMatch(/Erro comum: おいしいでした/);
    expect(r('ga-suki')).toMatch(/きらい também é do tipo な/);
    expect(r('tai')).toMatch(/がる/);
    expect(r('kara-motivo')).toMatch(/あめだから/);
    expect(r('sou-aparencia')).toMatch(/ふりそう/);
    expect(r('kanoukei')).toMatch(/にほんごが はなせます/);
    expect(r('toki')).toMatch(/いった とき/);
    expect(exemplosDoPonto('toki').some((e) => e.pecas.some((p) => p.t === '行った'))).toBe(true);
    expect(r('te-imasu')).toMatch(/verbo de mudança/);
    expect(unidade('a1-01').notas.some((n) => /dess/.test(n.texto) && /altura/.test(n.texto))).toBe(true);
  });

  // Pilar 1: a a2-16 tinha 6 pontos de gramática; あいだ foi para a a2-17, das estações.
  it('nenhuma unidade com mais de 5 pontos de gramática', () => {
    // A a1-01 fica com 7: aisatsu é uma lista de cumprimentos, não uma estrutura nova.
    for (const u of UNIDADES) expect(u.gramatica.length, u.id).toBeLessThanOrEqual(u.id === 'a1-01' ? 7 : 5);
    expect(unidade('a2-17').gramatica).toContain('aida');
  });

  // Pilar 1, L1: leituras do N5/N4 que nunca viravam cartão (口 = くち, 会う, 電話, 分かる...).
  it('as leituras básicas que faltavam têm cartão, com o porquê da troca', () => {
    const cartoes: [string, string, string][] = [
      ['a1-12', '会', 'あ'], ['a1-13', '話', 'わ'], ['a1-14', '分', 'わ'], ['a1-17', '生', 'う'], ['a1-18', '口', 'くち'],
      ['a2-01', '港', 'みなと'], ['a2-03', '上', 'あ'], ['a2-04', '上', 'じょう'], ['a2-06', '聞', 'ぶん'], ['a2-10', '安', 'あん'],
      ['a2-10', '火', 'ひ'], ['a2-14', '高', 'こう'], ['a2-14', '小', 'しょう'], ['a2-18', '口', 'こう'], ['a2-18', '行', 'おこな'],
    ];
    for (const [id, k, leitura] of cartoes) expect(unidade(id).kanji.find((x) => x.k === k && x.leitura === leitura)?.muda, `${id} ${k} ${leitura}`).toBeTruthy();
  });

  // Gramática de conversa que o curso não tinha: けど, なきゃ, ちゃう, pedidos e ことがある.
  it('a gramática de conversa entra com regra, aula e exemplos', () => {
    const onde: [string, string][] = [
      ['kedo', 'a1-16'], ['te-kuremasenka', 'a2-07'], ['chau', 'a2-09'], ['o-kudasai', 'a2-09'],
      ['nakya', 'a2-10'], ['koto-ga-aru', 'a2-14'], ['you-to-suru', 'a2-15'],
    ];
    for (const [g, id] of onde) {
      expect(unidade(id).gramatica, g).toContain(g);
      expect(REGRAS[g]?.regra, g).toBeTruthy();
      expect(exemplosDoPonto(g).length, g).toBeGreaterThanOrEqual(4);
    }
    const ordem = (g: string) => UNIDADES.find((u) => u.gramatica.includes(g))!.ordem;
    expect(ordem('chau')).toBeGreaterThanOrEqual(ordem('te-shimau'));
    expect(ordem('nakya')).toBeGreaterThanOrEqual(ordem('nakereba'));
    expect(ordem('o-kudasai')).toBeGreaterThan(ordem('sonkeigo'));
    expect(ordem('you-to-suru')).toBeGreaterThan(ordem('ikou'));
  });
});
