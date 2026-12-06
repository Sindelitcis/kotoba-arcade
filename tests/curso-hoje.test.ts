// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { apresentar, avaliar, notaDaPratica } from '../src/core/ensino';
import { romajiToHiragana } from '../src/core/kana';
import { newCard, State, type CardState } from '../src/core/srs';
import { abaInicial, freio, FREIO_LIGA, FREIO_TRAVA, KANA_ESPERA, KANA_NO_MAXIMO, kanaDeHoje, FREIO_SOLTA, ITENS_DE_HOJE, ITENS_NO_MAXIMO, ESCRITAS_DE_HOJE, PARTE_DIGITADA, KANA_DE_HOJE, MADURA_DIAS, gramaticaDaRevisao, gramaticaDoPonto, PARTE_DO_NIVEL_ANTERIOR, PAUSA_DA_REVISAO, PONTOS_DE_HOJE, PONTOS_NO_MAXIMO, pontosDeHoje, proximoPasso, revisaoDeHoje, tetoDeHoje, venceuParaRevisao } from '../src/curso/hoje';
import { avaliarPonto, blocosDa, cartaDoPonto, registrarProva } from '../src/curso/motor';
import { UNIDADES } from '../src/content/curso';
import { kanaFeitos, LICOES_KANA, LOTES_DO_MODULO, perguntasDosKana } from '../src/curso/modulo0';
import { ensureCursoSave, itensAte } from '../src/curso/motor';
import { confereKana, pecasDoPonto } from '../src/curso/exercicios';
import { seededRng } from '../src/core/rng';
import { cartasQueApresenta } from '../src/curso/pendentes';

const DIA = 24 * 3600 * 1000;
const T0 = Date.UTC(2026, 10, 1);

/** Apresenta e acerta cada carta hoje: daqui a uns dias, todas venceram. */
function vistas(chaves: readonly string[]): Record<string, CardState> {
  const cards: Record<string, CardState> = {};
  apresentar(cards, chaves, T0);
  for (const c of chaves) avaliar(cards, c, { correct: true }, T0);
  return cards;
}

/**
 * Todas venceram dois dias antes de `quando`: a fila é grande, mas nada venceu há semanas (com algo vencido
 * há mais de `ATRASO_URGENTE`, a revisão volta logo e a parte nova espera; isso tem teste próprio em
 * `curso-fila.test.ts`).
 */
function venceramOntem(cards: Record<string, CardState>, quando: number): Record<string, CardState> {
  for (const c of Object.values(cards)) c.due = quando - 2 * DIA;
  return cards;
}

describe('a revisão de hoje vem uma vez por sessão', () => {
  // O aluno do zero, terceira rodada: com 9 kana ainda vencidos, o "Seguir o curso" do fim da
  // revisão abria outra rodada (parecia não fazer nada), e a volta de uns dias eram 35 rodadas.
  it('depois de uma rodada, o Continuar segue o curso até passar a pausa', () => {
    const save = ensureCursoSave({});
    save.modulo0 = LOTES_DO_MODULO.length;
    save.viuTeste = true;
    const depois = T0 + 30 * DIA;
    const cards = venceramOntem(vistas(kanaFeitos(save.modulo0).map((k) => k.carta)), depois);
    expect(proximoPasso(save, cards, depois)?.tipo).toBe('revisao');
    save.revisouEm = depois;
    expect(proximoPasso(save, cards, depois + 1000)?.tipo).toBe('unidade');
    expect(proximoPasso(save, cards, depois + PAUSA_DA_REVISAO - 1000)?.tipo).toBe('unidade');
    expect(proximoPasso(save, cards, depois + PAUSA_DA_REVISAO + 1000)?.tipo).toBe('revisao');
    // Relógio voltou (outra máquina): a pausa não vale para sempre.
    expect(proximoPasso(save, cards, depois - DIA)?.tipo).toBe('revisao');
    expect(ensureCursoSave({ curso: save }).revisouEm).toBe(depois);
  });

  // Parar um instante e voltar abria a revisão com o que tinha acabado de ser aprendido.
  it('o que está nos passos de minutos só conta depois de uma hora vencido', () => {
    const c: CardState = { ...newCard(T0), state: State.Learning, due: T0 };
    expect(venceuParaRevisao(c, T0 + 10 * 60_000)).toBe(false);
    expect(venceuParaRevisao(c, T0 + 2 * 3_600_000)).toBe(true);
    expect(venceuParaRevisao({ ...c, state: State.Review }, T0 + 1000)).toBe(true);
    expect(venceuParaRevisao({ ...c, state: State.New }, T0 + DIA)).toBe(false);
    expect(venceuParaRevisao(undefined, T0)).toBe(false);
  });
});

describe('o que o Continuar abre hoje', () => {
  it('aluno novo: a primeira lição do Módulo 0, não a unidade 1', () => {
    const passo = proximoPasso(ensureCursoSave({}), {}, T0);
    expect(passo).toEqual({ tipo: 'kana', licao: LICOES_KANA[0] });
  });

  // O aluno do zero, terceira rodada: o teste do Módulo 0 nunca aparecia para quem só segue o Continuar.
  it('o Módulo 0 segue de onde parou; acabado, vem o teste uma vez e depois a unidade 1', () => {
    const save = ensureCursoSave({});
    save.modulo0 = 4;
    expect(proximoPasso(save, {}, T0)).toMatchObject({ tipo: 'kana', licao: { id: LICOES_KANA[1]!.id } });
    save.modulo0 = LOTES_DO_MODULO.length;
    expect(proximoPasso(save, {}, T0)).toEqual({ tipo: 'teste-kana' });
    expect(abaInicial(save)).toBe('modulo0');
    expect(proximoPasso({ ...save, viuTeste: true }, {}, T0)).toMatchObject({ tipo: 'unidade', lugar: { unidade: { id: 'a1-01' } } });
    expect(proximoPasso({ ...save, testeKana: 0.5 }, {}, T0)?.tipo).toBe('unidade');
    expect(proximoPasso({ ...save, pulouKana: true }, {}, T0)?.tipo).toBe('unidade');
    expect(ensureCursoSave({ curso: { ...save, viuTeste: true } }).viuTeste).toBe(true);
  });

  it('quem disse que já lê kana e começou a unidade 1 não volta ao Módulo 0', () => {
    const save = ensureCursoSave({});
    save.feitos['a1-01'] = 2;
    save.pulouKana = true;
    expect(proximoPasso(save, {}, T0)).toMatchObject({ tipo: 'unidade', lugar: { unidade: { id: 'a1-01' }, bloco: 2 } });
  });

  // O aluno do zero, segunda rodada: com 1 de 11 lições feitas, abriu a unidade 1 por curiosidade e o
  // Enter largou o Módulo 0 para sempre.
  it('espiar a unidade 1 não tira o Módulo 0 do caminho; o teste do módulo e o "já sei" tiram', () => {
    const save = ensureCursoSave({});
    save.modulo0 = 2;
    save.feitos['a1-01'] = 11;
    expect(proximoPasso(save, {}, T0)?.tipo).toBe('kana');
    expect(ensureCursoSave({ curso: { ...save, pulouKana: true } }).pulouKana).toBe(true);
    expect(proximoPasso({ ...save, testeKana: 0.85 }, {}, T0)?.tipo).toBe('unidade');
    expect(proximoPasso({ ...save, testeKana: 0.5 }, {}, T0)?.tipo).toBe('kana');
    expect(proximoPasso({ ...save, provas: { 'a1-01': { melhor: 1, aprovada: true, tentativas: 1 } } }, {}, T0)?.tipo).toBe('unidade');
  });

  // A revisão cortava a lição de kana no meio, e com 2 itens vencidos já interrompia. Na terceira
  // rodada, o contrário: quem voltava dias depois caía num kana novo, sem revisão nenhuma.
  it('a lição de kana pela metade vem antes da revisão só se foi estudada há pouco; a revisão espera juntar 3', () => {
    const save = ensureCursoSave({});
    save.modulo0 = LICOES_KANA[0]!.lotes.length - 1;
    const kana = kanaFeitos(LICOES_KANA[0]!.lotes.length).map((k) => k.carta);
    const cards = vistas(kana);
    const depois = T0 + 30 * DIA;
    expect(proximoPasso(save, cards, depois)?.tipo).toBe('revisao');
    const agora = { ...cards, [kana[0]!]: { ...cards[kana[0]!]!, last_review: depois - 60_000 } };
    expect(proximoPasso(save, agora, depois)?.tipo).toBe('kana');
    save.modulo0 = LICOES_KANA[0]!.lotes.length;
    expect(proximoPasso(save, cards, T0 + 30 * DIA)?.tipo).toBe('revisao');
    const poucos = vistas(kana.slice(0, 2));
    expect(proximoPasso(save, poucos, T0 + 30 * DIA)?.tipo).toBe('kana');
  });

  it('com coisa vencida, a revisão vem antes, curta e sem pilha', () => {
    const save = ensureCursoSave({});
    save.modulo0 = LOTES_DO_MODULO.length;
    save.feitos['a1-01'] = 99;
    save.feitos['a1-02'] = 1;
    const kana = kanaFeitos(save.modulo0).map((k) => k.carta);
    const itens = itensAte(2).map((i) => i.carta);
    const cards = vistas([...kana, ...itens]);
    // No mesmo dia, nada venceu: segue o curso.
    expect(proximoPasso(save, cards, T0 + 1000)?.tipo).toBe('unidade');
    const depois = T0 + 30 * DIA;
    const passo = proximoPasso(save, cards, depois);
    expect(passo?.tipo).toBe('revisao');
    const rev = revisaoDeHoje(save, cards, depois);
    expect(rev.kana.length).toBe(kanaDeHoje(kana.length));
    expect(rev.kana.length).toBeLessThanOrEqual(KANA_NO_MAXIMO);
    expect(rev.itens.length).toBe(tetoDeHoje(itens.length));
    expect(rev.faltam).toBe(rev.vencidos - rev.kana.length - rev.itens.length - rev.escrever.length - rev.pontos.length);
    // Só o que foi visto: nada de unidade que a pessoa ainda não começou.
    const ate2 = new Set(itens);
    for (const i of rev.itens) expect(ate2.has(i.carta)).toBe(true);
  });

  // A gramática nunca voltava: a revisão de hoje só tinha kana, palavras e kanji.
  it('ponto de gramática vencido volta num exercício do ponto, e só ponto já visto', () => {
    const save = ensureCursoSave({});
    save.modulo0 = LOTES_DO_MODULO.length;
    save.feitos['a1-01'] = 99;
    save.feitos['a1-02'] = 1;
    const pontos = UNIDADES.filter((u) => u.ordem <= 2).flatMap((u) => u.gramatica);
    const cards = vistas(pontos.map(cartaDoPonto));
    expect(proximoPasso(save, cards, T0 + 1000)?.tipo).toBe('unidade');
    const depois = T0 + 30 * DIA;
    expect(proximoPasso(save, cards, depois)?.tipo).toBe('revisao');
    const rev = revisaoDeHoje(save, cards, depois);
    expect(rev.pontos.length).toBeGreaterThan(0);
    expect(rev.pontos.length).toBeLessThanOrEqual(pontosDeHoje(rev.pontos.length + rev.faltam));
    for (const p of rev.pontos) expect(pontos).toContain(p);
    const gramatica = gramaticaDaRevisao(rev.pontos, seededRng(2));
    expect(gramatica.map((g) => g.ponto)).toEqual(rev.pontos);
    for (const g of gramatica) if (g.tipo === 'lacuna') expect(g.lacuna.opcoes).toContain(g.lacuna.resposta.t);
  });

  // Auditoria de retenção, 03/12/2026: a lacuna apagava qualquer peça, e a revisão de 〜てください
  // pedia o を de 「名前を書いてください」. 69 de 149 pontos nunca tinham a própria peça cobrada.
  it('a revisão cobra o próprio ponto: a forma dele, a peça dele ou a frase dele para montar', () => {
    const pontos = UNIDADES.flatMap((u) => u.gramatica);
    let cobrados = 0;
    for (const p of pontos)
      for (let s = 1; s <= 5; s++) {
        const g = gramaticaDoPonto(p, seededRng(s));
        if (!g) continue;
        cobrados++;
        expect(g.ponto).toBe(p);
        if (g.tipo === 'forma') {
          expect(g.forma.ponto).toBe(p);
          expect(g.forma.opcoes).toContain(g.forma.para.kana);
        } else if (g.tipo === 'lacuna') {
          expect(g.lacuna.exemplo.ponto).toBe(p);
          expect(pecasDoPonto(p)).toContain(g.lacuna.resposta.t);
        } else if (g.tipo === 'digitar') expect(g.digitar.exemplo.ponto).toBe(p);
        else expect(g.exemplo.ponto).toBe(p);
      }
    // Quase todo ponto tem algum formato (antes, só os que tinham lacuna de qualquer peça).
    expect(cobrados).toBeGreaterThan(pontos.length * 5 * 0.95);
    // Os pontos de forma voltam como forma, não como a partícula da frase.
    for (const p of ['te-kudasai', 'te-imasu', 'te-forma', 'nai-kei', 'ukemi', 'sonkeigo'].filter((x) => pontos.includes(x)))
      expect(gramaticaDoPonto(p, seededRng(1))?.tipo, p).not.toBe('lacuna');
  });

  // Auditoria de retenção, 03/12/2026: no A2, a rodada (pela chance de lembrar) enchia com as
  // palavras novas do A2 e o A1 vencido ficava para depois.
  it('no A2, parte da rodada é do A1 vencido, mesmo com o A2 mais esquecido', () => {
    const a1 = UNIDADES.filter((u) => u.nivel === 'A1');
    const fimA1 = Math.max(...a1.map((u) => u.ordem));
    const u2 = UNIDADES.find((u) => u.nivel === 'A2' && u.numero === 3)!;
    const save = ensureCursoSave({});
    save.modulo0 = LOTES_DO_MODULO.length;
    for (const u of UNIDADES.filter((x) => x.ordem <= u2.ordem)) save.feitos[u.id] = 99;
    const doA1 = itensAte(fimA1).slice(0, 30).map((i) => i.carta);
    const doA2 = itensAte(u2.ordem, 'A2').slice(0, 40).map((i) => i.carta);
    const pontosA1 = a1.flatMap((u) => u.gramatica).slice(0, 6);
    const pontosA2 = UNIDADES.filter((u) => u.nivel === 'A2' && u.ordem <= u2.ordem).flatMap((u) => u.gramatica);
    // O A1 venceu há pouco (chance alta); o A2 venceu há muito (chance baixa).
    const cards = vistas([...doA1, ...pontosA1.map(cartaDoPonto)]);
    const depois = T0 + 30 * DIA;
    for (const k of [...doA1, ...pontosA1.map(cartaDoPonto)]) cards[k] = { ...cards[k]!, state: State.Review, stability: 20, last_review: depois - 21 * DIA, due: depois - DIA };
    apresentar(cards, [...doA2, ...pontosA2.map(cartaDoPonto)], T0 - 60 * DIA);
    for (const k of [...doA2, ...pontosA2.map(cartaDoPonto)]) avaliar(cards, k, { correct: true }, T0 - 60 * DIA);
    const rev = revisaoDeHoje(save, cards, depois);
    const a1Ids = new Set(doA1);
    const naRodada = rev.itens.filter((i) => a1Ids.has(i.carta)).length;
    expect(naRodada).toBeGreaterThanOrEqual(Math.ceil(rev.itens.length * PARTE_DO_NIVEL_ANTERIOR));
    expect(naRodada).toBeLessThan(rev.itens.length);
    expect(rev.pontos.some((p) => pontosA1.includes(p))).toBe(true);
    expect(rev.pontos.length).toBeGreaterThanOrEqual(PONTOS_DE_HOJE);
    expect(rev.pontos.length).toBeLessThanOrEqual(PONTOS_NO_MAXIMO);
  });

  // Auditoria de retenção, 03/12/2026: a revisão era só de reconhecer entre alternativas.
  it('parte das palavras maduras volta digitada, ditado e escrever, e o acerto digitado forma a carta', () => {
    const save = ensureCursoSave({});
    save.modulo0 = LOTES_DO_MODULO.length;
    for (const u of UNIDADES.filter((x) => x.ordem <= 4)) save.feitos[u.id] = 99;
    const itens = itensAte(4);
    const cartas = itens.map((i) => i.carta);
    const cards = vistas(cartas);
    const depois = T0 + 90 * DIA;
    // Metade madura (aguenta semanas), metade nova; todas vencendo agora, com a mesma chance de lembrar.
    cartas.forEach((k, n) => {
      const dias = n % 2 ? MADURA_DIAS + 5 : 3;
      cards[k] = { ...cards[k]!, state: State.Review, stability: dias, last_review: depois - dias * DIA, due: depois - 1000 };
    });
    const rev = revisaoDeHoje(save, cards, depois);
    expect(rev.escrever.length).toBeGreaterThan(1);
    // P5-M3: pelo menos `PARTE_DIGITADA` das maduras da rodada, nunca menos de 4 (antes, no máximo 4).
    const maduras = [...rev.itens, ...rev.escrever.map((e) => e.item)].filter((i) => cards[i.carta]!.stability >= MADURA_DIAS);
    expect(rev.escrever.length).toBe(Math.min(maduras.length, Math.max(ESCRITAS_DE_HOJE, Math.ceil(maduras.length * PARTE_DIGITADA))));
    expect(rev.escrever.length).toBeGreaterThanOrEqual(maduras.length * PARTE_DIGITADA);
    expect(rev.escrever.map((e) => e.modo)).toEqual(expect.arrayContaining(['ditado', 'escrever']));
    for (const e of rev.escrever) {
      expect(cards[e.item.carta]!.stability).toBeGreaterThanOrEqual(MADURA_DIAS);
      // A palavra é escrita ou ditada; o kanji pede a leitura.
      expect(e.modo === 'leitura').toBe(e.item.tipo === 'kanji');
      expect(rev.itens).not.toContain(e.item);
    }
    // A rodada continua do mesmo tamanho: as digitadas saem das de escolher.
    expect(rev.itens.length + rev.escrever.length).toBe(tetoDeHoje(itens.length));
    // Acertar digitado vale bom: a carta fica mais firme que acertando com dica.
    const e = rev.escrever[0]!;
    const digitado = avaliar({ ...cards }, e.item.carta, notaDaPratica(true, 6000, 'digitado'), depois);
    const escolhido = avaliar({ ...cards }, e.item.carta, notaDaPratica(true, undefined, 3), depois);
    expect(digitado.stability).toBeGreaterThan(escolhido.stability);
    const certa = e.modo === 'leitura' ? e.item.certa : e.item.kana;
    expect(confereKana(romajiToHiragana(certa, true), certa)).toBe(true);
  });

  // Auditoria de retenção, 03/12/2026: 6 kana por rodada para 231 cartas; a fila de kana passava de
  // 150 no fim do Módulo 0 e ligava o freio das palavras na unidade 1.
  it('kana: a rodada acompanha a fila, a lição espera a fila baixar, e o kana não liga o freio das palavras', () => {
    expect(kanaDeHoje(4)).toBe(KANA_DE_HOJE);
    expect(kanaDeHoje(40)).toBe(20);
    expect(kanaDeHoje(200)).toBe(KANA_NO_MAXIMO);
    const save = ensureCursoSave({});
    save.modulo0 = 30;
    const cards = vistas(kanaFeitos(30).map((k) => k.carta));
    const depois = T0 + 30 * DIA;
    const rev = revisaoDeHoje(save, cards, depois);
    expect(rev.vencidosKana).toBeGreaterThan(KANA_ESPERA);
    // Mesmo logo depois de uma rodada (pausa), a lição nova espera: vem outra rodada.
    save.revisouEm = depois - 1000;
    const passo = proximoPasso(save, cards, depois);
    expect(passo?.tipo).toBe('revisao');
    // Com a fila de kana pequena, a lição volta.
    for (const k of kanaFeitos(30).map((x) => x.carta).slice(0, rev.vencidosKana - KANA_ESPERA + 1)) cards[k] = { ...cards[k]!, due: depois + 5 * DIA };
    expect(proximoPasso(save, cards, depois)?.tipo).toBe('kana');
    // Na unidade 1, a fila de kana não segura palavra nova.
    save.modulo0 = LOTES_DO_MODULO.length;
    save.viuTeste = true;
    const todos = vistas(kanaFeitos(save.modulo0).map((k) => k.carta));
    const lugar = { unidade: UNIDADES[0]!, bloco: blocosDa(UNIDADES[0]!).findIndex((b) => b.tipo === 'palavras') };
    expect(revisaoDeHoje(save, todos, depois).vencidos).toBeGreaterThan(FREIO_LIGA);
    expect(freio(save, todos, depois, lugar)).toBeNull();
    expect(save.freio).toBeUndefined();
  });

  it('o completar dá a nota do ponto, só se ele já foi apresentado', () => {
    const cards: Record<string, CardState> = {};
    avaliarPonto(cards, 'desu', true, T0);
    expect(cards[cartaDoPonto('desu')]).toBeUndefined();
    apresentar(cards, [cartaDoPonto('desu')], T0);
    avaliarPonto(cards, 'desu', true, T0 + 1000);
    expect(cards[cartaDoPonto('desu')]!.reps).toBeGreaterThan(0);
  });

  it('a revisão de kana pergunta cada kana vencido, com opções que a pessoa já viu', () => {
    const vistos = kanaFeitos(6);
    const ps = perguntasDosKana(vistos.slice(0, 5), vistos, seededRng(2));
    expect(ps.length).toBeGreaterThan(0);
    const ids = new Set(vistos.map((k) => (k.romaji)));
    for (const p of ps) {
      expect(p.opcoes).toContain(p.certa);
      if (p.modo === 'ler') for (const o of p.opcoes) expect(ids.has(o)).toBe(true);
    }
  });

  it('"(pausa)" e "(ya pequeno)" só aparecem entre opções do mesmo jeito', () => {
    const todos = kanaFeitos(LOTES_DO_MODULO.length);
    for (let s = 0; s < 20; s++)
      for (const p of perguntasDosKana(todos, todos, seededRng(s)))
        if (p.modo === 'ler') expect(new Set(p.opcoes.map((o) => o.startsWith('('))).size, p.kana.char).toBe(1);
  });
});


// Com o teto fixo em 10, quem voltava com 80 vencidas levava oito dias só para alcançar.
describe('o tamanho da revisão acompanha a fila', () => {
  it('a rodada leva metade do que venceu, entre 10 e 30', () => {
    expect(tetoDeHoje(0)).toBe(ITENS_DE_HOJE);
    expect(tetoDeHoje(15)).toBe(ITENS_DE_HOJE);
    expect(tetoDeHoje(41)).toBe(21);
    expect(tetoDeHoje(200)).toBe(ITENS_NO_MAXIMO);
  });

  it('com fila grande, parte nova de palavras espera; a fila baixando, solta', () => {
    const u = UNIDADES.find((x) => !x.revisao && x.ordem >= 6 && blocosDa(x).some((b, i) => i > 0 && b.tipo === 'palavras'))!;
    const bloco = blocosDa(u).findIndex((b, i) => i > 0 && b.tipo === 'palavras');
    const save = ensureCursoSave({});
    save.modulo0 = LOTES_DO_MODULO.length;
    save.viuTeste = true;
    for (const x of UNIDADES.filter((y) => y.ordem < u.ordem)) {
      save.feitos[x.id] = blocosDa(x).length;
      registrarProva(save, x.id, 1, true, T0);
    }
    save.feitos[u.id] = bloco;
    const itens = itensAte(u.ordem - 1).map((i) => i.carta);
    expect(itens.length).toBeGreaterThan(FREIO_LIGA);
    const depois = T0 + 60 * DIA;
    const cards = venceramOntem(vistas(itens), depois);
    // O resto do que as partes feitas apresentam (pontos, espelho do kanji), ainda sem vencer: sem
    // isso, o Continuar traria essas partes antes (`pendentes.ts`).
    apresentar(cards, UNIDADES.filter((y) => y.ordem < u.ordem).flatMap((y) => blocosDa(y).flatMap(cartasQueApresenta)), depois);
    // Acabou de revisar: sem o freio, o Continuar abriria a parte de palavras.
    save.revisouEm = depois - 1000;
    const passo = proximoPasso(save, cards, depois);
    expect(passo?.tipo).toBe('revisao');
    expect(passo?.tipo === 'revisao' && passo.revisao.freio).toBe(true);
    expect(save.freio).toBe(true);
    // A fila baixou de 30: o curso segue.
    for (const c of itens.slice(FREIO_SOLTA - 5)) cards[c]!.due = depois + 30 * DIA;
    const seguir = proximoPasso(save, cards, depois);
    expect(seguir?.tipo).toBe('unidade');
    expect(save.freio).toBeUndefined();
  });

  it('a primeira rodada da volta depois de dias parado é curta; as seguintes voltam ao tamanho da fila', () => {
    const save = ensureCursoSave({});
    save.modulo0 = LOTES_DO_MODULO.length;
    for (const u of UNIDADES.filter((x) => x.ordem <= 6)) save.feitos[u.id] = 99;
    const kana = kanaFeitos(save.modulo0).map((k) => k.carta);
    const itens = itensAte(6).map((i) => i.carta);
    const cards = vistas([...kana, ...itens]);
    const depois = T0 + 30 * DIA;
    save.revisouEm = depois - 10 * DIA;
    const volta = revisaoDeHoje(save, cards, depois);
    expect(volta.volta).toBe(true);
    expect(volta.itens.length + volta.escrever.length).toBe(ITENS_DE_HOJE);
    expect(volta.kana.length).toBe(KANA_DE_HOJE);
    // Feita a rodada da volta, a próxima já leva o tamanho normal.
    save.revisouEm = depois;
    const seguinte = revisaoDeHoje(save, cards, depois + PAUSA_DA_REVISAO + 1000);
    expect(seguinte.volta).toBeUndefined();
    expect(seguinte.itens.length + seguinte.escrever.length).toBe(tetoDeHoje(itens.length));
  });

  // Auditoria de retenção, 03/12/2026: na volta de 8 a 15 dias parado, a fila passava de 100 e o
  // freio ficava semanas ligado, sem nada novo. Para quem tem TDAH, isso é largar o curso.
  it('o freio segura no máximo 2 dias de estudo; depois, uma parte nova por dia, depois da revisão', () => {
    const u = UNIDADES.find((x) => !x.revisao && x.ordem >= 6 && blocosDa(x).filter((b, i) => i > 0 && b.tipo === 'palavras').length >= 2)!;
    const partes = blocosDa(u).flatMap((b, i) => (i > 0 && b.tipo === 'palavras' ? [i] : []));
    const save = ensureCursoSave({});
    save.modulo0 = LOTES_DO_MODULO.length;
    save.viuTeste = true;
    for (const x of UNIDADES.filter((y) => y.ordem < u.ordem)) {
      save.feitos[x.id] = blocosDa(x).length;
      registrarProva(save, x.id, 1, true, T0);
    }
    save.feitos[u.id] = partes[0]!;
    // Uma fila grande, mas abaixo da trava (com mais que isso, nada passa: `curso-fila.test.ts`).
    const dia = (n: number) => T0 + (60 + n) * DIA + 15 * 3600_000;
    const cards = venceramOntem(vistas(itensAte(u.ordem - 1).map((i) => i.carta).slice(0, FREIO_TRAVA - 20)), dia(1));
    const lugar = (bloco: number) => ({ unidade: u, bloco });
    // Dias 1 e 2: mesmo depois da revisão do dia, a palavra nova espera.
    for (const n of [1, 2]) {
      save.revisouEm = dia(n) - 1000;
      expect(freio(save, cards, dia(n), lugar(partes[0]!)), `dia ${n}`).not.toBeNull();
    }
    // Dia 3, antes da revisão: ainda espera (a revisão vem primeiro).
    save.revisouEm = dia(2);
    expect(freio(save, cards, dia(3), lugar(partes[0]!))).not.toBeNull();
    // Feita a revisão do dia 3: a parte abre, e continua aberta o dia todo (a tela confere de novo).
    save.revisouEm = dia(3) - 1000;
    expect(freio(save, cards, dia(3), lugar(partes[0]!))).toBeNull();
    expect(freio(save, cards, dia(3) + 60_000, lugar(partes[0]!))).toBeNull();
    // Outra parte nova no mesmo dia, não.
    save.feitos[u.id] = partes[1]!;
    expect(freio(save, cards, dia(3) + 120_000, lugar(partes[1]!))).not.toBeNull();
    // O save guarda isso (recarregar a página não zera a conta).
    const lido = ensureCursoSave({ curso: JSON.parse(JSON.stringify(save)) });
    expect(lido.freioDias).toEqual(save.freioDias);
    expect(lido.freioLiberou).toEqual(save.freioLiberou);
    // Dia 4, depois da revisão: mais uma.
    save.revisouEm = dia(4) - 1000;
    expect(freio(save, cards, dia(4), lugar(partes[1]!))).toBeNull();
  });
});
