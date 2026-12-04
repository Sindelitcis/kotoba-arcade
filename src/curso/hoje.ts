/**
 * O que o "Continuar o curso" faz hoje, nesta ordem:
 *
 * 1. a revisão de hoje, quando há o que rever: os kana do Módulo 0, as palavras e os kanji das
 *    unidades já começadas e os pontos de gramática (na forma, na peça ou na frase do ponto) que venceram na
 *    memória. É curta (um teto de kana e de itens), não mostra contador de atrasadas e vem uma vez
 *    por sessão (`PAUSA_DA_REVISAO`): quem volta depois de dias recebe o que mais vale rever, uma
 *    rodada, e segue o curso. O que está nos passos de minutos do FSRS não conta, senão a revisão
 *    voltava na mesma sessão com o que acabou de ser aprendido;
 * 2. a próxima lição do Módulo 0, enquanto ele não acabou e a pessoa não disse que já lê kana
 *    (a lição pela metade vem antes da revisão só se foi estudada há pouco);
 * 3. o teste do Módulo 0, uma vez, quando a última lição acaba (dá para pular);
 * 4. a próxima parte do curso (motor.ts, proximaLicao).
 *
 * Sem isso, o Enter levava o aluno do zero direto à unidade 1, sem kana, e a repetição espaçada
 * só acontecia se ele fosse a um jogo por conta própria.
 */
import type { KanaItem } from '../content/kana';
import { NIVEIS, UNIDADES, type Nivel } from '../content/curso';
import { foiApresentado } from '../core/ensino';
import { isDue, retrievability, State, type CardState } from '../core/srs';
import { kanaDaLicao, kanaFeitos, LOTES_DO_MODULO, licaoKanaPendente, licaoPelaMetade, type LicaoKana } from './modulo0';
import { blocosDa, cartaDoPonto, itensAte, proximaLicao, type CursoSave, type ItemPratica, type Lugar } from './motor';
import { exemplosDoPonto, unidadeDoPonto, type Exemplo } from './exemplos';
import { lacunaDo, pecasDoPonto, type Lacuna } from './exercicios';
import { boaParaProduzir } from './prova';
import { perguntasDeForma, type PerguntaDeForma } from './formas';
import { seededRng, shuffle, type Rng } from '../core/rng';
import { diaDe } from './tentativas';
import { partePendente } from './pendentes';

/**
 * Kana por rodada: de 6 a 24, a metade do que venceu (`kanaDeHoje`). Cada pergunta de kana leva
 * segundos. Com o teto fixo em 6, os 231 kana do Módulo 0 (uns 5 lotes por dia) faziam a fila passar
 * de 150 em dez dias (auditoria de retenção, 03/12/2026).
 */
export const KANA_DE_HOJE = 6;
export const KANA_NO_MAXIMO = 24;
export const kanaDeHoje = (vencidos: number): number => Math.min(KANA_NO_MAXIMO, Math.max(KANA_DE_HOJE, Math.ceil(vencidos / 2)));
/**
 * Com mais kana que isto vencido, a próxima lição do Módulo 0 espera e a revisão vem no lugar, sem
 * pausa (como o `freio` das palavras): kana novo em cima de fila grande vira esquecimento.
 */
export const KANA_ESPERA = 30;
/** Palavras e kanji por rodada: de 10 a 30, a metade do que venceu (`tetoDeHoje`). */
export const ITENS_DE_HOJE = 10;
export const ITENS_NO_MAXIMO = 30;
export const PONTOS_DE_HOJE = 3;

/**
 * Quantas palavras e kanji a rodada de hoje leva: metade do que venceu, entre 10 e 30. Com o teto
 * fixo em 10, quem tinha 80 vencidas levava oito dias só para alcançar, e a fila crescia mais rápido.
 */
export function tetoDeHoje(vencidas: number): number {
  return Math.min(ITENS_NO_MAXIMO, Math.max(ITENS_DE_HOJE, Math.ceil(vencidas / 2)));
}

/**
 * O freio das palavras novas: com mais de 60 coisas vencidas, nenhum caminho abre parte nova de
 * palavras ou de kanji (a gramática, a leitura e o resto seguem) até a fila baixar de 30 (`freio`). Palavra nova em cima
 * de fila grande vira esquecimento; a tela explica isso com calma (`freio` na revisão).
 */
export const FREIO_LIGA = 60;
export const FREIO_SOLTA = 30;
/**
 * Dias de estudo em que o freio segura palavra nova. Na volta de uns dias parado, a fila passava de
 * 100 e o freio ficava semanas ligado, sem nada novo (auditoria de retenção, 03/12/2026): para quem
 * tem TDAH, semanas só de revisão é o caminho para largar o curso. Depois disso, uma parte nova por
 * dia passa, sempre depois da revisão do dia.
 */
export const FREIO_DIAS = 2;
/**
 * Acima disto (sem contar o kana), a parte nova de palavras e de kanji não passa nem depois dos
 * `FREIO_DIAS`. No fim do A2, com umas 2000 cartas, uma parte nova por dia passava sempre, a fila
 * crescia sem limite (541 vencidos com 15 min por dia, 1236 no perfil TDAH) e centenas de palavras
 * ficavam meses sem voltar (auditoria de retenção, segunda rodada, 03/12/2026).
 */
export const FREIO_TRAVA = 150;

export interface RevisaoDeHoje {
  kana: KanaItem[];
  itens: ItemPratica[];
  /** Palavras maduras da rodada que voltam digitadas (ditado ou escrever), fora de `itens`. */
  escrever: EscritaDaRevisao[];
  /** Pontos de gramática vencidos: cada um volta num exercício do próprio ponto (`gramaticaDaRevisao`). */
  pontos: string[];
  /** Tudo o que venceu (kana, palavras, kanji, pontos), dentro ou fora desta rodada. */
  vencidos: number;
  /** Desses, os kana: não contam no freio das palavras (a lição de kana tem o próprio, `KANA_ESPERA`). */
  vencidosKana: number;
  /** O que venceu e fica para a próxima rodada. */
  faltam: number;
  /** A rodada curta da volta depois de dias sem revisar (`DIAS_DA_VOLTA`). */
  volta?: true;
  /** A rodada veio porque o freio está ligado: há palavras novas esperando a fila baixar. */
  freio?: true;
}

/** Os pontos que a revisão consegue cobrar (`gramaticaDoPonto` acha um formato para eles). */
const pontosProntos = new Map<number, string[]>();
function pontosAte(ordem: number): string[] {
  const pronto = pontosProntos.get(ordem);
  if (pronto) return pronto;
  const out = UNIDADES.filter((u) => u.ordem <= ordem).flatMap((u) => u.gramatica.filter((g) => gramaticaDoPonto(g, seededRng(1)) !== null));
  pontosProntos.set(ordem, out);
  return out;
}

type Cards = Readonly<Record<string, CardState>>;

const HORA = 3_600_000;

/**
 * Venceu para a revisão de hoje. A carta nos passos de 1 e 10 minutos (aprendendo) só conta depois de
 * uma hora vencida: antes, quem parava um instante voltava para uma revisão do que tinha acabado de
 * aprender (o aluno do zero, terceira rodada).
 */
export function venceuParaRevisao(c: CardState | undefined, now: number): boolean {
  if (!c || !isDue(c, now)) return false;
  return c.state === State.Review || c.due <= now - HORA;
}

/**
 * O ponto de gramática apresentado e nunca avaliado também vence, uma hora depois do cartão. O ponto
 * que entrou numa unidade já concluída vem pela parte pendente só com o cartão (as partes que dão a
 * nota ficam para trás), e a carta ficava "New" para sempre, fora da revisão: era o caso de quem já
 * tinha passado da a1-19 quando だった, けど e と思います entraram (auditoria de retenção, terceira
 * rodada, 04/12/2026). A revisão de gramática cobra o próprio ponto, e é ela que dá a primeira nota.
 */
export function pontoVenceuParaRevisao(c: CardState | undefined, now: number): boolean {
  if (c?.state === State.New) return c.due <= now - HORA;
  return venceuParaRevisao(c, now);
}

/** O que venceu, do mais esquecido para o menos. */
function vencidos<T>(xs: readonly T[], carta: (x: T) => string, cards: Cards, now: number, venceu = venceuParaRevisao): T[] {
  return xs
    .filter((x) => foiApresentado(cards, carta(x)) && venceu(cards[carta(x)], now))
    .sort((a, b) => retrievability(cards[carta(a)], now) - retrievability(cards[carta(b)], now));
}

/** A unidade mais adiantada que a pessoa já começou ou aprovou (0 se nenhuma). */
export function ateOndeFoi(save: CursoSave): number {
  let ate = 0;
  // A aprovada pelo nivelamento conta: senão as palavras dela só entravam na revisão depois de
  // começar a unidade seguinte (a aluna do Duolingo, perfil 2).
  for (const u of UNIDADES) if ((save.feitos[u.id] ?? 0) > 0 || (save.concluidas[u.id] ?? 0) > 0 || save.provas[u.id]?.aprovada) ate = Math.max(ate, u.ordem);
  return ate;
}

/**
 * Os kana que podem voltar na revisão: os das lições feitas e os apresentados de outro jeito (o
 * treino dos que errou no teste do módulo). A carta decide: `vencidos` só pega o que foi apresentado.
 */
export function kanaDaRevisao(save: CursoSave, cards: Cards): KanaItem[] {
  const feitos = kanaFeitos(save.modulo0 ?? 0);
  const ids = new Set(feitos.map((k) => k.id));
  return [...feitos, ...kanaFeitos(LOTES_DO_MODULO.length).filter((k) => !ids.has(k.id) && foiApresentado(cards, k.carta))];
}

/** Pode fazer o nivelamento: nenhuma unidade concluída nem aprovada ainda. */
export function podeNivelar(save: CursoSave): boolean {
  return !UNIDADES.some((u) => (save.concluidas[u.id] ?? 0) > 0 || save.provas[u.id]?.aprovada);
}

/** Revisou há pouco (nesta sessão): o aquecimento da unidade não emenda mais perguntas. */
export function revisouHaPouco(save: CursoSave, now: number, pausa = PAUSA_DA_REVISAO): boolean {
  return save.revisouEm !== undefined && now >= save.revisouEm && now - save.revisouEm < pausa;
}

/**
 * No A2, pelo menos esta parte da rodada é do que venceu do A1 (quando há). Ordenada só pela chance
 * de lembrar, a rodada enchia com as palavras novas do A2, e as do A1 esperavam (auditoria de
 * retenção, 03/12/2026).
 */
export const PARTE_DO_NIVEL_ANTERIOR = 0.25;

/** Os primeiros `n` de `xs`, com a parte garantida de `deAntes` no lugar dos últimos do nível. */
export function comNivelAnterior<T>(xs: readonly T[], n: number, deAntes: (x: T) => boolean): T[] {
  const rodada = xs.slice(0, n);
  const garantidos = Math.min(xs.filter(deAntes).length, Math.ceil(n * PARTE_DO_NIVEL_ANTERIOR));
  const falta = garantidos - rodada.filter(deAntes).length;
  if (falta <= 0) return rodada;
  const entram = xs.slice(n).filter(deAntes).slice(0, falta);
  // Saem os do nível menos esquecidos (os últimos da rodada).
  const saem = new Set(rodada.filter((x) => !deAntes(x)).slice(-entram.length));
  return [...rodada.filter((x) => !saem.has(x)), ...entram];
}

/**
 * Parte da rodada que vai para o que venceu há mais tempo. Ordenada só pela chance de lembrar, a
 * rodada pegava sempre o mais esquecido, e a palavra firme que venceu com a chance ainda alta nunca
 * chegava à vez quando a fila era grande: かた ficava 450 dias sem voltar (auditoria de retenção,
 * segunda rodada, 03/12/2026).
 */
export const PARTE_DOS_ATRASADOS = 0.2;

/**
 * `xs` reordenado para os primeiros `n` (a rodada) levarem a parte garantida dos que venceram há
 * mais tempo, no lugar dos menos esquecidos. Eles vão para a frente, para `comNivelAnterior` não os
 * tirar; os que saem da rodada voltam para a fila logo depois dela.
 */
export function comAtrasados<T>(xs: readonly T[], n: number, venceuEm: (x: T) => number): T[] {
  const fora = xs.slice(n);
  const entram = [...fora].sort((a, b) => venceuEm(a) - venceuEm(b)).slice(0, Math.floor(n * PARTE_DOS_ATRASADOS));
  if (entram.length === 0) return [...xs];
  const ficam = xs.slice(0, n - entram.length);
  const saem = xs.slice(n - entram.length, n);
  const novos = new Set(entram);
  return [...entram, ...ficam, ...saem, ...fora.filter((x) => !novos.has(x))];
}

/** O que é de nível anterior ao da unidade mais adiantada (vazio no A1). */
const niveisAnteriores = new Map<number, { itens: ReadonlySet<string>; pontos: ReadonlySet<string> }>();
function deNivelAnterior(ate: number): { itens: ReadonlySet<string>; pontos: ReadonlySet<string> } {
  const pronto = niveisAnteriores.get(ate);
  if (pronto) return pronto;
  const nivel = UNIDADES.find((u) => u.ordem === ate)?.nivel;
  const antes = UNIDADES.filter((u) => u.ordem <= ate && u.nivel !== nivel);
  const doNivel = new Set(itensAte(ate, nivel).map((i) => i.carta));
  const out = { itens: new Set(antes.length ? itensAte(ate).filter((i) => !doNivel.has(i.carta)).map((i) => i.carta) : []), pontos: new Set(antes.flatMap((u) => u.gramatica)) };
  niveisAnteriores.set(ate, out);
  return out;
}

/**
 * Quem volta depois de tantos dias sem revisar recebe primeiro uma rodada curta (os tetos mínimos,
 * do mais esquecido para o menos): uma vitória rápida e o curso segue. O resto da fila vem nas
 * rodadas dos próximos dias. Antes a primeira rodada da volta passava de 60 perguntas.
 */
export const DIAS_DA_VOLTA = 3;

/** A rodada é a da volta: a última revisão foi há `DIAS_DA_VOLTA` dias ou mais. */
export const voltando = (save: CursoSave, now: number): boolean => save.revisouEm !== undefined && now - save.revisouEm >= DIAS_DA_VOLTA * 24 * HORA;

export function revisaoDeHoje(save: CursoSave, cards: Cards, now: number): RevisaoDeHoje {
  const ate = ateOndeFoi(save);
  const volta = voltando(save, now);
  const kana = vencidos(kanaDaRevisao(save, cards), (k) => k.carta, cards, now);
  const itens = ate > 0 ? vencidos(itensAte(ate), (i) => i.carta, cards, now) : [];
  const pontos = ate > 0 ? vencidos(pontosAte(ate), cartaDoPonto, cards, now, pontoVenceuParaRevisao) : [];
  const antes = deNivelAnterior(ate);
  const n = volta ? ITENS_DE_HOJE : tetoDeHoje(itens.length);
  const daRodada = comNivelAnterior(comAtrasados(itens, n, (i) => cards[i.carta]!.due), n, (i) => antes.itens.has(i.carta));
  const escrever = escritasDe(daRodada, cards, ate);
  const rodada = {
    kana: kana.slice(0, volta ? KANA_DE_HOJE : kanaDeHoje(kana.length)),
    itens: daRodada.filter((i) => !escrever.some((e) => e.item === i)),
    escrever,
    pontos: comNivelAnterior(pontos, PONTOS_DE_HOJE, (p) => antes.pontos.has(p)),
  };
  const total = kana.length + itens.length + pontos.length;
  return { ...rodada, vencidos: total, vencidosKana: kana.length, faltam: total - tamanhoDaRodada(rodada), ...(volta ? { volta: true as const } : {}) };
}

/** Quantas perguntas a rodada tem. */
export const tamanhoDaRodada = (r: Pick<RevisaoDeHoje, 'kana' | 'itens' | 'escrever' | 'pontos'>): number => r.kana.length + r.itens.length + r.escrever.length + r.pontos.length;

/**
 * Carta madura: já aguenta três semanas. A revisão dela pode ser de lembrar sozinho (digitando),
 * não só de reconhecer entre 4: o intervalo do FSRS calibrado em "reconhecer entre 4" deixava a
 * palavra "firme" sem sair na hora de falar (auditoria de retenção, 03/12/2026).
 */
export const MADURA_DIAS = 21;
/** No máximo tantas perguntas de digitar por rodada (é mais lento que escolher). */
export const ESCRITAS_DE_HOJE = 4;

export interface EscritaDaRevisao {
  item: ItemPratica;
  /** Ditado: ouve a palavra e escreve em kana. Escrever: vê o sentido em português e escreve em kana. */
  modo: 'ditado' | 'escrever';
}

/**
 * As palavras maduras da rodada que voltam digitadas, uma sim e uma não entre ditado e escrever.
 * Só palavra boa de produzir (curta, em kana, sem outra do curso com o mesmo som ou sentido), a
 * mesma regra da produção da prova (`boaParaProduzir`).
 */
function escritasDe(itens: readonly ItemPratica[], cards: Cards, ate: number): EscritaDaRevisao[] {
  const conhecidas = itensAte(ate);
  return itens
    .filter((i) => {
      const c = cards[i.carta];
      return !!c && c.state === State.Review && c.stability >= MADURA_DIAS && boaParaProduzir(i, conhecidas);
    })
    .slice(0, ESCRITAS_DE_HOJE)
    .map((item, n) => ({ item, modo: n % 2 === 0 ? 'escrever' : 'ditado' }));
}

/** `pendente`: parte de unidade já vencida com algo que nunca foi apresentado (`partePendente`). */
export type Passo = { tipo: 'revisao'; revisao: RevisaoDeHoje } | { tipo: 'kana'; licao: LicaoKana } | { tipo: 'teste-kana' } | { tipo: 'unidade'; lugar: Lugar; pendente?: true } | null;

/**
 * A revisão só interrompe com pelo menos isto vencido. Com 1 ou 2, o aluno do zero via três revisões
 * em 15 minutos (a última só com os 2 kana que tinha acabado de errar); o que venceu espera juntar.
 */
export const MINIMO_DA_REVISAO = 3;

/**
 * Depois de uma rodada de revisão, a seguinte espera isto. Antes a revisão vinha em rodadas, uma
 * atrás da outra, e quem voltava de uns dias passava os 15 minutos do dia só revisando; pior, o
 * "Seguir o curso" do fim da rodada abria outra rodada e parecia não fazer nada.
 */
export const PAUSA_DA_REVISAO = 3 * HORA;
/**
 * A pausa com a fila acima de `FREIO_TRAVA`: uma rodada, uma parte, outra rodada. Com 3 horas, quem
 * estuda 15 minutos fazia uma rodada só, e o resto do tempo ia para as partes enquanto a fila crescia.
 */
export const PAUSA_COM_FILA = 10 * 60_000;

/** A lição de kana pela metade foi estudada há pouco (a última carta dela, há menos de 3 horas). */
function estudadaHaPouco(licao: LicaoKana, cards: Cards, now: number): boolean {
  return kanaDaLicao(licao).some((k) => (cards[k.carta]?.last_review ?? 0) > now - PAUSA_DA_REVISAO);
}

/** O teste do Módulo 0 entra no caminho uma vez, quando a última lição acaba. */
export function testeNoCaminho(save: CursoSave): boolean {
  return (save.modulo0 ?? 0) >= LOTES_DO_MODULO.length && !save.viuTeste && !save.pulouKana && !(save.testeKana ?? 0) && !Object.values(save.provas).some((p) => p.aprovada) && ateOndeFoi(save) === 0;
}

export function proximoPasso(save: CursoSave, cards: Cards, now: number): Passo {
  const licao = licaoKanaPendente(save);
  // A lição de kana pela metade, estudada há pouco, termina antes da revisão: senão a revisão
  // cortava a lição no meio. Depois de dias, a revisão vem antes e a lição retoma com um lembrete.
  if (licao && licaoPelaMetade(licao, save.modulo0 ?? 0) && estudadaHaPouco(licao, cards, now)) return { tipo: 'kana', licao };
  const revisao = revisaoDeHoje(save, cards, now);
  // Com a fila acima da trava, a revisão volta depois de uma parte, não depois de horas.
  const pausa = revisouHaPouco(save, now, revisao.vencidos - revisao.vencidosKana > FREIO_TRAVA ? PAUSA_COM_FILA : PAUSA_DA_REVISAO);
  if (!pausa && tamanhoDaRodada(revisao) >= MINIMO_DA_REVISAO) return { tipo: 'revisao', revisao };
  if (licao && revisao.vencidosKana > KANA_ESPERA) return { tipo: 'revisao', revisao: { ...revisao, freio: true } };
  if (licao) return { tipo: 'kana', licao };
  if (testeNoCaminho(save)) return { tipo: 'teste-kana' };
  // O que ficou para trás em unidade já vencida vem antes de seguir: senão nunca vinha.
  const pendente = partePendente(save, cards);
  if (pendente) {
    const freada = freio(save, cards, now, pendente, revisao);
    return freada ? { tipo: 'revisao', revisao: freada } : { tipo: 'unidade', lugar: pendente, pendente: true };
  }
  const lugar = proximaLicao(save);
  const freada = lugar && !lugar.prova ? freio(save, cards, now, lugar, revisao) : null;
  if (freada) return { tipo: 'revisao', revisao: freada };
  return lugar ? { tipo: 'unidade', lugar } : null;
}

/** As partes que o freio segura: as que trazem palavras ou kanji novos. */
const FREIA: ReadonlySet<string> = new Set(['palavras', 'kanji']);

/**
 * O freio: com a fila grande, parte nova de palavras ou de kanji espera, e a revisão vem no lugar,
 * sem pausa. Vale para qualquer caminho até a parte (o Continuar, o "seguir" do fim de uma parte, o
 * mapa); antes só o Continuar olhava, e o resto abria palavra nova direto. Devolve a rodada de
 * revisão quando segura; `null` quando a parte pode abrir. A parte já feita (rever) nunca é freada.
 */
export function freio(save: CursoSave, cards: Cards, now: number, lugar: Lugar, revisao = revisaoDeHoje(save, cards, now)): RevisaoDeHoje | null {
  // O kana não conta: a fila dele não pode segurar as palavras (o freio ligava já na unidade 1).
  const fila = revisao.vencidos - revisao.vencidosKana;
  if (fila > FREIO_LIGA) save.freio = true;
  else if (fila < FREIO_SOLTA) {
    delete save.freio;
    delete save.freioDias;
    delete save.freioLiberou;
  }
  const nova = lugar.bloco >= (save.feitos[lugar.unidade.id] ?? 0);
  if (!save.freio || !nova || fila === 0 || !FREIA.has(blocosDa(lugar.unidade)[lugar.bloco]?.tipo ?? '')) return null;
  // A volta depois de dias parado: o freio segura no máximo `FREIO_DIAS` dias de estudo. Depois,
  // feita a revisão do dia, uma parte nova por dia passa, e a fila baixa com as rodadas de cada dia.
  const hoje = diaDe(now);
  const liberou = save.freioLiberou;
  if (liberou?.dia === hoje && liberou.unidade === lugar.unidade.id && liberou.bloco === lugar.bloco) return null;
  const outrosDias = (save.freioDias ?? []).filter((d) => d !== hoje);
  const revisouHoje = save.revisouEm !== undefined && diaDe(save.revisouEm) === hoje;
  if (fila <= FREIO_TRAVA && outrosDias.length >= FREIO_DIAS && revisouHoje && liberou?.dia !== hoje) {
    save.freioLiberou = { dia: hoje, unidade: lugar.unidade.id, bloco: lugar.bloco };
    return null;
  }
  save.freioDias = [...outrosDias.slice(-FREIO_DIAS), hoje];
  return { ...revisao, freio: true };
}

/**
 * Como a revisão cobra um ponto de gramática. O que ela pergunta tem de ser o próprio ponto: antes a
 * lacuna apagava qualquer peça da frase, e a revisão de 〜てください pedia o を de 「名前を書いてください」.
 * Acertar a partícula marcava o ponto como lembrado (auditoria de 03/12/2026: 69 de 149 pontos
 * nunca tinham a própria peça cobrada).
 */
export type GramaticaDaRevisao =
  /** Ponto com tabela de formas (て, ない, passiva...): passar a palavra para a forma dele. */
  | { tipo: 'forma'; ponto: string; forma: PerguntaDeForma }
  /** Ponto com peça própria (は, より, ので...): a frase com essa peça apagada. */
  | { tipo: 'lacuna'; ponto: string; lacuna: Lacuna }
  /** Sem forma nem peça que dê para apagar (いちばん, 〜てから...): montar uma frase do ponto. */
  | { tipo: 'montar'; ponto: string; exemplo: Exemplo };

/** O formato de revisão do ponto, nesta ordem: forma, lacuna da peça dele, montar. `null` se nenhum serve. */
export function gramaticaDoPonto(ponto: string, rng: Rng): GramaticaDaRevisao | null {
  const u = unidadeDoPonto(ponto);
  if (!u) return null;
  const forma = perguntasDeForma(u, rng, 1, [ponto])[0];
  if (forma) return { tipo: 'forma', ponto, forma };
  const exemplos = shuffle(rng, exemplosDoPonto(ponto));
  const dele = new Set(pecasDoPonto(ponto));
  for (const e of exemplos) {
    const l = dele.size ? lacunaDo(e, rng, undefined, dele) : null;
    if (l && dele.has(l.resposta.t)) return { tipo: 'lacuna', ponto, lacuna: l };
  }
  const montar = exemplos.find((e) => e.pecas.filter((p) => p.t !== '、').length >= 3);
  return montar ? { tipo: 'montar', ponto, exemplo: montar } : null;
}

/** A gramática da revisão: um exercício por ponto vencido, no formato que cobra o ponto. */
export function gramaticaDaRevisao(pontos: readonly string[], rng: Rng): GramaticaDaRevisao[] {
  return pontos.flatMap((p) => gramaticaDoPonto(p, rng) ?? []);
}

/** As abas do mapa: o Módulo 0 e um nível por aba. */
export type AbaDoMapa = 'modulo0' | Nivel;

/** A aba que o mapa abre: o Módulo 0 enquanto ele está no caminho, senão o nível da próxima unidade. */
export function abaInicial(save: CursoSave): AbaDoMapa {
  if (licaoKanaPendente(save) || testeNoCaminho(save)) return 'modulo0';
  return proximaLicao(save)?.unidade.nivel ?? NIVEIS[NIVEIS.length - 1]!.nivel;
}
