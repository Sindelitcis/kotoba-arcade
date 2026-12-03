/**
 * Memória espaçada com FSRS (ts-fsrs). Cada "carta" é um par item + habilidade
 * (ex.: reconhecer o significado de 山, ler 一人). Os jogos só informam o que
 * aconteceu numa resposta; o agendamento fica todo aqui.
 */
import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from 'ts-fsrs';

export interface CardState {
  due: number;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: State;
  last_review?: number;
}

export interface Outcome {
  correct: boolean;
  /** Tempo de resposta em ms, se o jogo mediu. */
  ms?: number;
  /** Respondeu com ajuda na tela (primeiro contato, dica). */
  hinted?: boolean;
}

const DAY = 86_400_000;

const scheduler = fsrs(
  generatorParameters({
    request_retention: 0.9,
    maximum_interval: 365,
    enable_fuzz: false,
    enable_short_term: true,
    learning_steps: ['1m', '10m'],
    relearning_steps: ['5m'],
  }),
);

function toCard(s: CardState): Card {
  return { ...s, due: new Date(s.due), last_review: s.last_review ? new Date(s.last_review) : undefined };
}

function fromCard(c: Card): CardState {
  return {
    due: c.due.getTime(),
    stability: c.stability,
    difficulty: c.difficulty,
    elapsed_days: c.elapsed_days,
    scheduled_days: c.scheduled_days,
    learning_steps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state,
    last_review: c.last_review?.getTime(),
  };
}

export function newCard(now: number): CardState {
  return fromCard(createEmptyCard(new Date(now)));
}

/**
 * Traduz o que aconteceu no jogo para a nota do FSRS. Com a carta: o acerto com dica nos passos de
 * aprendizagem (Learning, Relearning) vale "bom". No FSRS, "difícil" num passo repete o passo, e a
 * carta acertada sempre entre 2 ou 3 opções (a revisão de hoje mostra 3 a quem está aprendendo)
 * nunca se formava: voltava toda rodada, a fila passava de 60 e o freio trancava o curso na
 * unidade 3. A dica continua rendendo menos no primeiro contato (New, estabilidade inicial menor) e
 * na cobrança (Review, intervalo menor).
 */
export function gradeFor(o: Outcome, card?: CardState): Grade {
  if (!o.correct) return Rating.Again;
  if (o.hinted) return card && isLearning(card) ? Rating.Good : Rating.Hard;
  if (o.ms !== undefined && o.ms < 2500) return Rating.Easy;
  return Rating.Good;
}

/** Quem quer saber de cada resposta (o Aprofundar, para os recentes e para oferecer a ficha). */
export type OuvinteRevisao = (depois: CardState, outcome: Outcome, nova: boolean) => void;
export const ouvintesDeRevisao = new Set<OuvinteRevisao>();

/**
 * Nota de uma resposta. Exige a carta: item sem carta nunca foi apresentado e não pode ser
 * cobrado. Os jogos chamam `avaliar()` (core/ensino.ts), que confere isso.
 */
export function review(card: CardState, outcome: Outcome, now: number): CardState {
  if (!card) throw new Error('review sem carta: o item não foi apresentado');
  const base = card;
  // Relógio do computador pode andar para trás (fuso, ajuste de hora). O FSRS não aceita
  // revisão "antes" da anterior, então a revisão nunca acontece antes da última registrada.
  const when = Math.max(now, base.last_review ?? now);
  const depois = fromCard(scheduler.next(toCard(base), new Date(when), gradeFor(outcome, base)).card);
  for (const fn of ouvintesDeRevisao) fn(depois, outcome, base.reps === 0);
  return depois;
}

/** Chance (0 a 1) de lembrar agora. Carta nunca vista devolve 0. */
export function retrievability(card: CardState | undefined, now: number): number {
  if (!card || card.state === State.New) return 0;
  if (card.state !== State.Review) return 0.5;
  return scheduler.get_retrievability(toCard(card), new Date(now), false);
}

/**
 * A carta de algo que a pessoa mostrou que já sabe sem passar pelas partes (unidade pulada no
 * nivelamento ou na prova direta): uma nota "difícil" e o vencimento daqui a `dias` dias, já em
 * revisão. Antes ela ficava no estado New, que `isDue` ignora, e nunca voltava na revisão diária.
 * Não avisa os ouvintes: não é uma resposta, é a entrada da carta.
 */
export function cartaSabida(card: CardState, now: number, dias: number): CardState {
  const c = fromCard(scheduler.next(toCard(card), new Date(Math.max(now, card.last_review ?? now)), Rating.Hard).card);
  const d = Math.max(1, Math.round(dias));
  return { ...c, state: State.Review, learning_steps: 0, scheduled_days: d, stability: Math.max(c.stability, d), due: now + d * DAY };
}

export function isLearning(card: CardState): boolean {
  return card.state === State.Learning || card.state === State.Relearning;
}

export function isDue(card: CardState, now: number): boolean {
  return card.state !== State.New && card.due <= now;
}

/** "Jovem" = ainda não firmou (aprendendo ou com menos de 3 dias de estabilidade). */
export function isYoung(card: CardState): boolean {
  return isLearning(card) || (card.state === State.Review && card.stability < 3);
}

/** "Conhecida" = já aguenta pelo menos uma semana sem revisar. */
export function isKnown(card: CardState | undefined): boolean {
  return !!card && card.state === State.Review && card.stability >= 7;
}

/** Nível de domínio de 0 a 5, para barras e estrelas na tela. */
export function masteryLevel(card: CardState | undefined): number {
  if (!card || card.state === State.New) return 0;
  if (isLearning(card)) return 1;
  const s = card.stability;
  if (s < 3) return 2;
  if (s < 10) return 3;
  if (s < 30) return 4;
  return 5;
}

export { State, DAY };
