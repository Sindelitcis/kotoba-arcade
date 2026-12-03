/**
 * Um aluno que só aperta "Continuar o curso", dia após dia, com as funções de verdade do curso:
 * `proximoPasso`, `revisaoDeHoje`, `freio`, `blocosDa`, `registrarBloco`, a classe `Pratica` e as
 * notas de `avaliar`. A memória dele é o próprio FSRS (chance de lembrar pela retrievability, mais o
 * chute entre as opções), então a simulação mede o fluxo (fila, freio, até onde chega), não a
 * memória real de uma pessoa. Base da auditoria de retenção de 03/12/2026.
 */
import { UNIDADES } from '../src/content/curso';
import { apresentar, avaliar, notaDaPratica } from '../src/core/ensino';
import { seededRng, shuffle, type Rng } from '../src/core/rng';
import { retrievability, State, type CardState } from '../src/core/srs';
import { ateOndeFoi, freio, gramaticaDaRevisao, kanaDaRevisao, proximoPasso, revisaoDeHoje, revisouHaPouco, type RevisaoDeHoje } from '../src/curso/hoje';
import { kanaDoLote, LOTES_DO_MODULO, perguntasDoLote, perguntasDosKana } from '../src/curso/modulo0';
import { aquecimentoDa, avaliarPonto, blocosDa, cartaDaPalavra, cartaDoPonto, cartasDoKanji, ensureCursoSave, itensAte, itensDaRevisao, itensDoBloco, itensDoMiniteste, leiturasVistas, proximaLicao, registrarBloco, registrarProva, soOVisto, type CursoSave, type ItemPratica } from '../src/curso/motor';
import { Pratica } from '../src/curso/pratica';

const DIA = 86_400_000;
const MIN = 60_000;

export interface DiaSimulado {
  dia: number;
  estudou: boolean;
  /** Vencidos (`revisaoDeHoje().vencidos`) no começo do dia. */
  vencidos: number;
  perguntasDeRevisao: number;
  freio: boolean;
  /** O freio das palavras (`save.freio`), sem contar a espera da lição de kana. */
  freioDasPalavras: boolean;
  /** Partes novas de palavras ou kanji feitas no dia. */
  partesDePalavras: number;
  /** Ordem da unidade mais adiantada já começada. */
  ate: number;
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
}

/** A rodada de revisão como a tela faz (`RevisaoDeHojeTela`): kana, depois palavras e kanji, depois gramática. */
export function fazerRevisao(rev: RevisaoDeHoje, save: CursoSave, cards: Record<string, CardState>, now: () => number, acerta: (carta: string, opcoes: number) => boolean, rng: Rng): number {
  let perguntas = 0;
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
  }
  for (const g of gramaticaDaRevisao(rev.pontos, rng)) {
    const opcoes = g.tipo === 'lacuna' ? g.lacuna.opcoes.length : g.tipo === 'forma' ? g.forma.opcoes.length : 4;
    const ok = acerta(cartaDoPonto(g.ponto), opcoes);
    avaliarPonto(cards, g.ponto, ok, now());
    perguntas++;
    // A forma errada volta uma vez no fim (FormasView).
    if (!ok && g.tipo === 'forma') {
      avaliarPonto(cards, g.ponto, acerta(cartaDoPonto(g.ponto), opcoes), now());
      perguntas++;
    }
  }
  save.revisouEm = now();
  return perguntas;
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
    const r = !c || c.state === State.New ? 0.75 : c.state !== State.Review ? 0.85 : retrievability(c, now());
    return rng() < r + (1 - r) / Math.max(1, opcoes);
  };
  const dias: DiaSimulado[] = [];
  const T0 = Date.UTC(2027, 0, 4, 20);
  for (let dia = 0; dia < perfil.dias; dia++) {
    t = T0 + dia * DIA;
    minutos = 0;
    const vencidos = revisaoDeHoje(save, cards, t).vencidos;
    if (perfil.falta?.(dia)) {
      dias.push({ dia, estudou: false, vencidos, perguntasDeRevisao: 0, freio: !!save.freio, freioDasPalavras: !!save.freio, partesDePalavras: 0, ate: ateOndeFoi(save), modulo0: save.modulo0 ?? 0 });
      continue;
    }
    let perguntasDeRevisao = 0;
    let freou = false;
    let provas = 0;
    let partesDePalavras = 0;
    for (let passos = 0; minutos < orcamento && passos < 60; passos++) {
      const passo = proximoPasso(save, cards, now());
      if (!passo) break;
      if (passo.tipo === 'revisao') {
        if (passo.revisao.freio) freou = true;
        const n = fazerRevisao(passo.revisao, save, cards, now, acerta, rng);
        if (n === 0) break;
        perguntasDeRevisao += n;
        minutos += n * 0.2;
        continue;
      }
      if (passo.tipo === 'kana') {
        const pos = save.modulo0 ?? 0;
        apresentar(cards, kanaDoLote(LOTES_DO_MODULO[pos]!).map((k) => k.carta), now());
        for (const q of perguntasDoLote(pos, rng)) avaliar(cards, q.kana.carta, notaDaPratica(acerta(q.kana.carta, q.opcoes.length), undefined, q.opcoes.length), now());
        save.modulo0 = pos + 1;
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
      registrarBloco(save, u, bloco);
      minutos += 5;
    }
    dias.push({ dia, estudou: true, vencidos, perguntasDeRevisao, freio: freou || !!save.freio, freioDasPalavras: !!save.freio, partesDePalavras, ate: ateOndeFoi(save), modulo0: save.modulo0 ?? 0 });
    if (!proximaLicao(save)) break;
  }
  return { dias, save, cards };
}

/** A unidade (id) de uma ordem do curso. */
export const unidadeDaOrdem = (ordem: number) => UNIDADES.find((u) => u.ordem === ordem);
