/**
 * Um aluno que só aperta "Continuar o curso", dia após dia, com as funções de verdade do curso:
 * `proximoPasso`, `revisaoDeHoje`, `freio`, `blocosDa`, `registrarBloco`, a classe `Pratica` e as
 * notas de `avaliar`. A memória dele é o próprio FSRS (chance de lembrar pela retrievability, mais o
 * chute entre as opções), então a simulação mede o fluxo (fila, freio, até onde chega), não a
 * memória real de uma pessoa. Base da auditoria de retenção de 03/12/2026.
 */
import { expect } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { apresentar, avaliar, notaDaPratica } from '../src/core/ensino';
import { seededRng, shuffle, type Rng } from '../src/core/rng';
import { retrievability, State, type CardState } from '../src/core/srs';
import { ateOndeFoi, freio, madura, pontoVenceuParaRevisao, venceuParaRevisao, gramaticaDaRevisao, kanaDaRevisao, proximoPasso, revisaoDeHoje, revisouHaPouco, type RevisaoDeHoje } from '../src/curso/hoje';
import { kanaDoLote, LOTES_DO_MODULO, perguntasDoLote, perguntasDosKana } from '../src/curso/modulo0';
import { aquecimentoDa, avaliarPonto, blocosDa, cartaDaPalavra, cartaDoPonto, cartasDoKanji, ensureCursoSave, itensAte, itensDaRevisao, itensDoBloco, itensDoMiniteste, leiturasVistas, proximaLicao, registrarBloco, registrarProva, soOVisto, type CursoSave, type ItemPratica } from '../src/curso/motor';
import { Pratica } from '../src/curso/pratica';
import { previsaoDoNivel } from '../src/curso/ritmo';
import { avaliarFrase, formatoDaFrase, frasesFeitas, semearFrases } from '../src/curso/frases-da-revisao';

const DIA = 86_400_000;
const MIN = 60_000;

export interface DiaSimulado {
  dia: number;
  estudou: boolean;
  /** Vencidos (`revisaoDeHoje().vencidos`) no começo do dia. */
  vencidos: number;
  perguntasDeRevisao: number;
  /** Minutos da revisão no dia: `MIN_POR_PERGUNTA` por pergunta de escolher, `MIN_DIGITADA` por digitada. */
  minutosDeRevisao: number;
  /** Palavras e kanji maduros (`madura`) nas rodadas do dia, e quantos deles voltaram digitados. */
  maduras: number;
  madurasDigitadas: number;
  freio: boolean;
  /** O freio das palavras (`save.freio`), sem contar a espera da lição de kana. */
  freioDasPalavras: boolean;
  /** Partes novas de palavras ou kanji feitas no dia. */
  partesDePalavras: number;
  /** Partes novas de qualquer tipo feitas no dia (lições de kana também), mais as provas aprovadas: o curso andou. */
  partesNovas: number;
  /**
   * No começo do dia, o que venceu há mais tempo e ainda não voltou, entre tudo o que a revisão
   * pode cobrar (kana, palavras, kanji, leituras e pontos de gramática): dias de atraso e a carta.
   */
  piorAtraso: number;
  cartaMaisAtrasada: string;
  /** Quantas cartas, no começo do dia, venceram há mais de 30 dias. */
  maisDe30: number;
  /** Ordem da unidade mais adiantada já começada. */
  ate: number;
  /** O dia (contado do começo da simulação) em que a previsão do mapa diz que o A1 e o A2 acabam, no fim do dia. */
  previsao?: { a1?: number; a2: number; faixaA1?: [number, number]; faixaA2: [number, number]; feitoDoA1: number; feitoDoCurso: number };
  modulo0: number;
}

export interface Simulacao {
  dias: DiaSimulado[];
  save: CursoSave;
  cards: Record<string, CardState>;
}

export interface PerfilDoAluno {
  dias: number;
  semente?: number;
  /** Minutos por dia de estudo (padrão 15). */
  minutos?: number;
  /** Dias parados: `dia => true` não estuda. */
  falta?: (dia: number) => boolean;
  /** Começa já sabendo kana (pulou o Módulo 0). */
  pulaKana?: boolean;
  /**
   * A memória do aluno, como fração da chance de lembrar do FSRS (padrão 1). O FSRS roda com os
   * parâmetros padrão, sem ajuste à pessoa: com 0,94 a fila do fim do A2 escapava e nenhum teste via
   * (auditoria de retenção, segunda rodada, 03/12/2026).
   */
  memoria?: number;
  /** Minutos de um dia, quando variam (vence `minutos`). */
  minutosDoDia?: (dia: number, rng: Rng) => number;
}

/**
 * Minutos de uma pergunta de escolher e de uma digitada: digitar uma palavra em kana leva uns 20
 * segundos, contra uns 12 de escolher entre alternativas.
 */
export const MIN_POR_PERGUNTA = 0.2;
export const MIN_DIGITADA = 0.35;

export interface RodadaFeita {
  perguntas: number;
  minutos: number;
  maduras: number;
  madurasDigitadas: number;
}

/** A rodada de revisão como a tela faz (`RevisaoDeHojeTela`): kana, depois palavras e kanji, depois gramática. */
export function fazerRevisao(rev: RevisaoDeHoje, save: CursoSave, cards: Record<string, CardState>, now: () => number, acerta: (carta: string, opcoes: number) => boolean, rng: Rng): RodadaFeita {
  let perguntas = 0;
  let digitadas = 0;
  const maduras = rev.itens.filter((i) => madura(cards[i.carta])).length + rev.escrever.length;
  for (const q of perguntasDosKana(rev.kana, kanaDaRevisao(save, cards), rng)) {
    const ok = acerta(q.kana.carta, q.opcoes.length);
    avaliar(cards, q.kana.carta, notaDaPratica(ok, undefined, q.opcoes.length), now());
    perguntas++;
  }
  perguntas += praticar(rev.itens, soOVisto(itensAte(Math.max(1, ateOndeFoi(save))), leiturasVistas(save)), cards, now, acerta, rng);
  // As palavras maduras, digitadas: lembrar sozinho, sem chute.
  for (const e of rev.escrever) {
    avaliar(cards, e.item.carta, notaDaPratica(acerta(e.item.carta, Infinity), 6000, 'digitado'), now());
    perguntas++;
    digitadas++;
  }
  for (const g of gramaticaDaRevisao(rev.pontos, rng)) {
    // Digitar o trecho do ponto é lembrar sozinho, sem chute.
    const opcoes = g.tipo === 'lacuna' ? g.lacuna.opcoes.length : g.tipo === 'forma' ? g.forma.opcoes.length : g.tipo === 'digitar' ? Infinity : 4;
    const ok = acerta(cartaDoPonto(g.ponto), opcoes);
    avaliarPonto(cards, g.ponto, ok, now());
    perguntas++;
    if (g.tipo === 'digitar') digitadas++;
    // A forma errada volta uma vez no fim (FormasView).
    if (!ok && g.tipo === 'forma') {
      avaliarPonto(cards, g.ponto, acerta(cartaDoPonto(g.ponto), opcoes), now());
      perguntas++;
    }
  }
  // As frases de escuta, de contraste e as notas: ouvir ou ler a frase leva o tempo da digitada.
  for (const f of rev.frases) {
    const formato = formatoDaFrase(f);
    avaliarFrase(cards, f, acerta(f.carta, formato === 'digitado' ? Infinity : formato), now());
    perguntas++;
    // O contraste é a lacuna de partícula, como a da gramática: conta como pergunta de escolher.
    if (f.tipo !== 'contraste') digitadas++;
  }
  save.revisouEm = now();
  // O fim da rodada dá carta às frases das partes feitas desde a última (a tela faz o mesmo).
  semearFrases(save, cards, now());
  return { perguntas, minutos: (perguntas - digitadas) * MIN_POR_PERGUNTA + digitadas * MIN_DIGITADA, maduras, madurasDigitadas: rev.escrever.length };
}

/** Uma prática guiada (`Pratica`), errando e repetindo como a tela. Devolve quantas perguntas fez. */
export function praticar(itens: readonly ItemPratica[], conhecidos: readonly ItemPratica[], cards: Record<string, CardState>, now: () => number, acerta: (carta: string, opcoes: number) => boolean, rng: Rng, opcoes?: number): number {
  if (itens.length === 0) return 0;
  const pr = new Pratica(itens, conhecidos, { cards, now, rng }, opcoes);
  let n = 0;
  while (!pr.fim && n < 500) {
    const p = pr.pergunta!;
    const ok = acerta(p.item.carta, p.opcoes.length);
    pr.responder(ok ? p.certa : (p.opcoes.find((o) => o !== p.certa) ?? p.certa));
    pr.seguir();
    n++;
  }
  return n;
}

export function simularAluno(perfil: PerfilDoAluno): Simulacao {
  const rng = seededRng(perfil.semente ?? 1);
  const cards: Record<string, CardState> = {};
  const save = ensureCursoSave({});
  if (perfil.pulaKana) {
    save.pulouKana = true;
    save.modulo0 = LOTES_DO_MODULO.length;
  }
  const orcamento = perfil.minutos ?? 15;
  let t = 0;
  let minutos = 0;
  const now = () => t + minutos * MIN;
  // Lembra pela memória do FSRS; o que não lembra, às vezes acerta no chute.
  const acerta = (carta: string, opcoes: number): boolean => {
    const c = cards[carta];
    const r = !c || c.state === State.New ? 0.75 : c.state !== State.Review ? 0.85 : retrievability(c, now()) * (perfil.memoria ?? 1);
    return rng() < r + (1 - r) / Math.max(1, opcoes);
  };
  const dias: DiaSimulado[] = [];
  const T0 = INICIO_DA_SIMULACAO;
  for (let dia = 0; dia < perfil.dias; dia++) {
    t = T0 + dia * DIA;
    minutos = 0;
    const vencidos = revisaoDeHoje(save, cards, t).vencidos;
    const atraso = atrasoDoDia(save, cards, t);
    if (perfil.falta?.(dia)) {
      dias.push({ dia, estudou: false, vencidos, perguntasDeRevisao: 0, minutosDeRevisao: 0, maduras: 0, madurasDigitadas: 0, freio: !!save.freio, freioDasPalavras: !!save.freio, partesDePalavras: 0, partesNovas: 0, ...atraso, ate: ateOndeFoi(save), modulo0: save.modulo0 ?? 0, ...previsaoDoDia(save, now(), T0) });
      continue;
    }
    const orcamentoDoDia = perfil.minutosDoDia?.(dia, rng) ?? orcamento;
    let perguntasDeRevisao = 0;
    let minutosDeRevisao = 0;
    let maduras = 0;
    let madurasDigitadas = 0;
    let freou = false;
    let provas = 0;
    let partesDePalavras = 0;
    let partesNovas = 0;
    for (let passos = 0; minutos < orcamentoDoDia && passos < 60; passos++) {
      const passo = proximoPasso(save, cards, now());
      if (!passo) break;
      if (passo.tipo === 'revisao') {
        if (passo.revisao.freio) freou = true;
        const r = fazerRevisao(passo.revisao, save, cards, now, acerta, rng);
        if (r.perguntas === 0) break;
        perguntasDeRevisao += r.perguntas;
        minutosDeRevisao += r.minutos;
        maduras += r.maduras;
        madurasDigitadas += r.madurasDigitadas;
        minutos += r.minutos;
        // A tela grava o fim da rodada (marcarRevisada), não o começo: a pausa conta daqui. Antes o
        // simulador gravava a hora do começo, e a rodada de mais de 10 minutos emendava em outra sem
        // parte nova no meio (avaliação cega de 08/12/2026: 8 dias de estudo seguidos sem parte nova).
        save.revisouEm = now();
        continue;
      }
      if (passo.tipo === 'kana') {
        const pos = save.modulo0 ?? 0;
        apresentar(cards, kanaDoLote(LOTES_DO_MODULO[pos]!).map((k) => k.carta), now());
        for (const q of perguntasDoLote(pos, rng)) avaliar(cards, q.kana.carta, notaDaPratica(acerta(q.kana.carta, q.opcoes.length), undefined, q.opcoes.length), now());
        save.modulo0 = pos + 1;
        partesNovas++;
        minutos += 3;
        continue;
      }
      if (passo.tipo === 'teste-kana') {
        save.viuTeste = true;
        minutos += 4;
        continue;
      }
      const { unidade: u, bloco, prova } = passo.lugar;
      if (prova) {
        if (provas++ >= 3) break;
        const antes = new Set(itensAte(u.ordem - 1).map((i) => i.id));
        const daUnidade = shuffle(rng, itensAte(u.ordem).filter((i) => !antes.has(i.id) && cards[i.carta])).slice(0, 12);
        const revisao = itensAte(u.ordem - 1)
          .filter((i) => cards[i.carta])
          .sort((a, b) => retrievability(cards[a.carta], now()) - retrievability(cards[b.carta], now()))
          .slice(0, u.revisao ? 30 : 4);
        let ok = 0;
        let total = 0;
        for (const i of [...daUnidade, ...revisao]) {
          const c = acerta(i.carta, 4);
          avaliar(cards, i.carta, { correct: c }, now());
          ok += +c;
          total++;
        }
        for (const g of u.gramatica) {
          const c = acerta(cartaDoPonto(g), 4);
          avaliarPonto(cards, g, c, now());
          ok += +c;
          total++;
        }
        const nota = total ? ok / total : 1;
        if (nota >= 0.8) partesNovas++;
        registrarProva(save, u.id, nota, nota >= 0.8, now());
        minutos += 15;
        continue;
      }
      if (freio(save, cards, now(), passo.lugar)) {
        freou = true;
        break;
      }
      const b = blocosDa(u)[bloco]!;
      const conhecidos = () => soOVisto(itensAte(u.ordem), leiturasVistas(save, { unidade: u, bloco }));
      switch (b.tipo) {
        case 'palavras':
        case 'kanji': {
          const cartas = b.tipo === 'palavras' ? [...b.palavras.map(cartaDaPalavra), ...(b.kanji ?? []).flatMap(cartasDoKanji)] : b.kanji.flatMap(cartasDoKanji);
          apresentar(cards, cartas, now());
          if (bloco >= (save.feitos[u.id] ?? 0)) partesDePalavras++;
          praticar(itensDoBloco(b), conhecidos(), cards, now, acerta, rng);
          break;
        }
        case 'gramatica':
          apresentar(cards, b.pontos.map(cartaDoPonto), now());
          break;
        case 'formas':
          for (const p of b.pontos) for (let i = 0; i < 2; i++) avaliarPonto(cards, p, acerta(cartaDoPonto(p), 4), now());
          break;
        case 'objetivo':
          if (!revisouHaPouco(save, now())) praticar(aquecimentoDa(u, cards, rng, now()), conhecidos(), cards, now, acerta, rng);
          break;
        case 'miniteste':
          praticar(itensDoMiniteste(u, rng).filter((i) => cards[i.carta]), conhecidos(), cards, now, acerta, rng, 4);
          break;
        case 'revisao':
          praticar(itensDaRevisao(u, cards, rng), conhecidos(), cards, now, acerta, rng);
          break;
      }
      if (bloco >= (save.feitos[u.id] ?? 0)) partesNovas++;
      registrarBloco(save, u, bloco, now());
      minutos += 5;
    }
    dias.push({ dia, estudou: true, vencidos, perguntasDeRevisao, minutosDeRevisao, maduras, madurasDigitadas, freio: freou || !!save.freio, freioDasPalavras: !!save.freio, partesDePalavras, partesNovas, ...atraso, ate: ateOndeFoi(save), modulo0: save.modulo0 ?? 0, ...previsaoDoDia(save, now(), T0) });
    if (!proximaLicao(save)) break;
  }
  return { dias, save, cards };
}

/**
 * O atraso de tudo o que a revisão pode cobrar: os kana da revisão, as palavras, os kanji e as
 * leituras das unidades começadas e todos os pontos de gramática delas (inclusive o ponto que a
 * revisão não soubesse cobrar: ele ficaria para sempre sem voltar).
 */
export function atrasoDoDia(save: CursoSave, cards: Record<string, CardState>, now: number): Pick<DiaSimulado, 'piorAtraso' | 'cartaMaisAtrasada' | 'maisDe30'> {
  const ate = ateOndeFoi(save);
  let piorAtraso = 0;
  let cartaMaisAtrasada = '';
  let maisDe30 = 0;
  const olhar = (k: string, venceu: (c: CardState | undefined, now: number) => boolean) => {
    const c = cards[k];
    if (!c || !venceu(c, now)) return;
    const d = (now - c.due) / DIA;
    if (d > 30) maisDe30++;
    if (d > piorAtraso) {
      piorAtraso = d;
      cartaMaisAtrasada = k;
    }
  };
  for (const k of kanaDaRevisao(save, cards)) olhar(k.carta, venceuParaRevisao);
  if (ate > 0) {
    for (const i of itensAte(ate)) olhar(i.carta, venceuParaRevisao);
    for (const u of UNIDADES) if (u.ordem <= ate) for (const g of u.gramatica) olhar(cartaDoPonto(g), pontoVenceuParaRevisao);
    for (const f of frasesFeitas(save)) olhar(f.carta, venceuParaRevisao);
  }
  return { piorAtraso, cartaMaisAtrasada, maisDe30 };
}

/** A maior sequência de dias de estudo sem nenhuma parte nova (antes de chegar à última unidade). */
export function maiorSequenciaSemNovidade(sim: Simulacao, ultima: number): number {
  let seq = 0;
  let pior = 0;
  for (const d of sim.dias) {
    if (!d.estudou || d.ate >= ultima) continue;
    seq = d.partesNovas > 0 ? 0 : seq + 1;
    pior = Math.max(pior, seq);
  }
  return pior;
}

/**
 * O critério de retenção da auditoria (item d), olhando todos os dias da simulação: chega ao fim,
 * nenhuma carta de tipo nenhum fica mais de 30 dias vencida sem voltar, e nunca passa de uma semana
 * de dias de estudo seguidos sem parte nova.
 */
export function conferirRetencao(sim: Simulacao, limite = 30): void {
  expect(sim.dias.at(-1)!.ate).toBe(ULTIMA_ORDEM);
  const pior = sim.dias.reduce((a, b) => (b.piorAtraso > a.piorAtraso ? b : a));
  expect(pior.piorAtraso, `${pior.cartaMaisAtrasada} no dia ${pior.dia}`).toBeLessThanOrEqual(limite);
  expect(sim.dias.filter((d) => d.maisDe30 > 0).map((d) => d.dia)).toEqual([]);
  // Nada de semanas sem conteúdo novo: no máximo uma semana de dias de estudo seguidos sem parte nova.
  expect(maiorSequenciaSemNovidade(sim, ULTIMA_ORDEM)).toBeLessThanOrEqual(7);
}

const ULTIMA_ORDEM = Math.max(...UNIDADES.map((u) => u.ordem));

/** A unidade (id) de uma ordem do curso. */
export const unidadeDaOrdem = (ordem: number) => UNIDADES.find((u) => u.ordem === ordem);

/** O começo das simulações e o dia seguinte ao último dia simulado. */
export const INICIO_DA_SIMULACAO = Date.UTC(2027, 0, 4, 20);

const diaLocal = (ms: number): number => {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};

/** A previsão do mapa no fim do dia, em dias contados do começo da simulação. */
function previsaoDoDia(save: CursoSave, agora: number, t0: number): Pick<DiaSimulado, 'previsao'> {
  const p = previsaoDoNivel(save, agora);
  if (!p) return {};
  const dia = (ms: number) => Math.round((ms - diaLocal(t0)) / DIA);
  const f = (x: { cedo: number; tarde: number }): [number, number] => [dia(x.cedo), dia(x.tarde)];
  return {
    previsao: {
      ...(p.fimDoA1 !== undefined ? { a1: dia(p.fimDoA1), faixaA1: f(p.faixaDoA1!) } : {}),
      a2: dia(p.fimDoA2),
      faixaA2: f(p.faixaDoA2),
      feitoDoA1: p.feitoDoA1,
      feitoDoCurso: p.feitoDoCurso,
    },
  };
}

export interface ErroDaPrevisao {
  /** O maior erro da previsão do nível de agora (o que o mapa diz primeiro), de `desde` em diante. */
  nivel: number;
  diaDoPiorNivel: number;
  /** A partir de que dia o erro do nível fica sempre em `teto` ou menos. */
  fechaNivel: number;
  /** O mesmo para a previsão do fim do A2 (o fim do curso). */
  a2: number;
  fechaA2: number;
}

/**
 * O erro da previsão do mapa contra o fim real (P5-M4): |previsto − real| / real, com os dias contados
 * do começo da simulação, olhando todo dia de `desde` até o fim do A2.
 */
export function erroDaPrevisao(sim: Simulacao, desde = 60, teto = 0.15): ErroDaPrevisao {
  // O A1 acaba no dia em que a previsão deixa de ter o fim dele (a última prova do A1 vencida).
  const fimDoA1 = sim.dias.find((d) => d.previsao && d.previsao.a1 === undefined)?.dia ?? Infinity;
  const fimDoA2 = sim.dias.at(-1)!.dia;
  const out: ErroDaPrevisao = { nivel: 0, diaDoPiorNivel: desde, fechaNivel: desde, a2: 0, fechaA2: desde };
  for (const d of sim.dias) {
    if (d.dia < desde || d.dia >= fimDoA2) continue;
    if (!d.previsao) {
      out.nivel = out.a2 = Infinity;
      continue;
    }
    const noA1 = d.dia < fimDoA1;
    const eN = noA1 ? Math.abs((d.previsao.a1 ?? Infinity) - fimDoA1) / fimDoA1 : Math.abs(d.previsao.a2 - fimDoA2) / fimDoA2;
    const eA = Math.abs(d.previsao.a2 - fimDoA2) / fimDoA2;
    if (eN > out.nivel) {
      out.nivel = eN;
      out.diaDoPiorNivel = d.dia;
    }
    out.a2 = Math.max(out.a2, eA);
    if (eN > teto) out.fechaNivel = d.dia + 1;
    if (eA > teto) out.fechaA2 = d.dia + 1;
  }
  return out;
}
export const depoisDoFim = (sim: Simulacao): number => INICIO_DA_SIMULACAO + ((sim.dias.at(-1)?.dia ?? 0) + 1) * DIA;

/** As palavras e os kanji formados que, no fim, venceram há mais de `dias` dias e não voltaram. */
export function atrasadas(sim: Simulacao, dias: number): string[] {
  const agora = depoisDoFim(sim);
  return Object.entries(sim.cards)
    .filter(([k, c]) => (k.startsWith('w:') || k.startsWith('k:')) && c.state === State.Review && agora - c.due > dias * DIA)
    .map(([k]) => k);
}

/**
 * O calendário de quem tem TDAH: falta 1 dia em 4, e de vez em quando para de 5 a 10 dias seguidos;
 * estuda de 10 a 20 minutos (auditoria de retenção, segunda rodada).
 */
export function calendarioTdah(semente: number): Pick<PerfilDoAluno, 'falta' | 'minutosDoDia'> {
  const r = seededRng(semente);
  const parado = new Set<number>();
  for (let d = 0; d < 3000; d++) {
    if (r() < 0.25) parado.add(d);
    if (r() < 0.04) {
      const n = 5 + Math.floor(r() * 6);
      for (let i = 0; i < n; i++) parado.add(d + i);
      d += n;
    }
  }
  return { falta: (d) => parado.has(d), minutosDoDia: (_d, rng) => 10 + Math.floor(rng() * 11) };
}

/**
 * Onde o fim real cai em relação à faixa que o mapa mostrou, todo dia de `desde` até o fim do A2
 * (P5-M4, faixa): quantos dias o fim do nível ficou dentro dela, e a maior largura (± fração).
 */
export function coberturaDaFaixa(sim: Simulacao, desde = 60): { dias: number; dentro: number; larguraMaxima: number } {
  const fimDoA1 = sim.dias.find((d) => d.previsao && d.previsao.a1 === undefined)?.dia ?? Infinity;
  const fimDoA2 = sim.dias.at(-1)!.dia;
  let dias = 0;
  let dentro = 0;
  let larguraMaxima = 0;
  for (const d of sim.dias) {
    if (d.dia < desde || d.dia >= fimDoA2 || !d.previsao) continue;
    const noA1 = d.dia < fimDoA1;
    const [cedo, tarde] = noA1 ? d.previsao.faixaA1! : d.previsao.faixaA2;
    const real = noA1 ? fimDoA1 : fimDoA2;
    const prev = noA1 ? d.previsao.a1! : d.previsao.a2;
    dias++;
    if (real >= cedo && real <= tarde) dentro++;
    larguraMaxima = Math.max(larguraMaxima, Math.abs(tarde - prev) / Math.max(1, prev), Math.abs(prev - cedo) / Math.max(1, prev));
  }
  return { dias, dentro, larguraMaxima };
}
