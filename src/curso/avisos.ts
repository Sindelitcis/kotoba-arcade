/**
 * Os avisos da revisão (o freio, a trava, o que venceu há muito tempo), com os números tirados das
 * constantes de `hoje.ts`. Antes os números estavam escritos direto no texto da tela: mudar uma regra
 * deixava o aviso dizendo outra coisa (auditoria de retenção, quinta rodada, M11).
 */
import { ATRASO_URGENTE, FREIO_DIAS, FREIO_LIGA, FREIO_SOLTA, FREIO_TRAVA, LAPSOS_DE_REFORCO, TRAVA_DIAS } from './hoje';

const DIA = 86_400_000;

/** As regras que os avisos contam. O padrão são as constantes; o teste troca para conferir o texto. */
export interface RegrasDosAvisos {
  /** O freio liga com a fila acima disto (`FREIO_LIGA`). */
  liga: number;
  /** E solta com ela abaixo disto (`FREIO_SOLTA`). */
  solta: number;
  /** Dias de estudo que o freio segura antes de uma parte por dia passar (`FREIO_DIAS`). */
  diasDoFreio: number;
  /** A trava (`FREIO_TRAVA`). */
  trava: number;
  /** Acima da trava, uma parte a cada tantos dias de estudo (`TRAVA_DIAS`). */
  diasDaTrava: number;
  /** O que venceu há mais que tantos dias passa na frente (`ATRASO_URGENTE`). */
  diasDoUrgente: number;
}

export const REGRAS_DOS_AVISOS: RegrasDosAvisos = {
  liga: FREIO_LIGA,
  solta: FREIO_SOLTA,
  diasDoFreio: FREIO_DIAS,
  trava: FREIO_TRAVA,
  diasDaTrava: TRAVA_DIAS,
  diasDoUrgente: Math.round(ATRASO_URGENTE / DIA),
};

const EXTENSO = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
const ORDINAL = ['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo', 'oitavo', 'nono', 'décimo'];

/** O número por extenso até dez (masculino), em algarismos daí para cima. */
export const porExtenso = (n: number): string => EXTENSO[n] ?? String(n);
/** O ordinal por extenso até o décimo, senão "12º". */
export const ordinal = (n: number): string => ORDINAL[n] || `${n}º`;
/** "a cada três dias de estudo", "a cada dia de estudo". */
const aCada = (n: number): string => (n === 1 ? 'a cada dia de estudo' : `a cada ${porExtenso(n)} dias de estudo`);

/** O aviso do que venceu há mais de `diasDoUrgente` dias. */
export function avisoDosUrgentes(urgentes: number, r: RegrasDosAvisos = REGRAS_DOS_AVISOS): string {
  const quem = urgentes === 1 ? 'Uma coisa venceu' : `${urgentes} coisas venceram`;
  return `${quem} há mais de ${r.diasDoUrgente} dias. Enquanto isso não voltar, a revisão vem antes de qualquer parte nova, para nada ficar um mês sem rever. ${capitalizar(aCada(r.diasDaTrava))}, uma parte nova passa mesmo assim.`;
}

/** O aviso do freio das palavras novas. */
export function avisoDoFreio(r: RegrasDosAvisos = REGRAS_DOS_AVISOS): string {
  return (
    `Por enquanto, as palavras novas esperam um pouco. Quando a fila passa de ${r.liga}, palavra nova em cima vira esquecimento; com ela abaixo de ${r.solta}, as palavras novas voltam. ` +
    'As partes vêm em ordem, então o que vem depois delas na unidade também espera, e cada rodada de revisão já ajuda. ' +
    `Se a fila demorar, a partir do ${ordinal(r.diasDoFreio + 1)} dia uma parte nova de palavras por dia abre depois da revisão. ` +
    `Com mais de ${r.trava} na fila, ela abre ${aCada(r.diasDaTrava)}, também depois da revisão, e uma rodada curta vem depois de cada parte.`
  );
}

/** O aviso do cartão de reforço, antes das perguntas da revisão (`reforco` em `hoje.ts`). */
export function avisoDoReforco(quantas: number, lapsos = LAPSOS_DE_REFORCO): string {
  const vezes = `${porExtenso(lapsos)} vezes ou mais`;
  return quantas === 1
    ? `Esta escapou da memória ${vezes}. Veja o cartão com calma antes de responder: errar a mesma coisa várias vezes é normal, e rever assim ajuda a fixar.`
    : `Estas escaparam da memória ${vezes}. Veja os cartões com calma antes de responder: errar a mesma coisa várias vezes é normal, e rever assim ajuda a fixar.`;
}

/** Quanto ficou para a próxima rodada. */
export const avisoDasQueFaltam = (faltam: number): string => (faltam === 1 ? 'Falta 1 para rever. Fica para a próxima rodada.' : `Faltam ${faltam} para rever. Ficam para a próxima rodada.`);

const capitalizar = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
