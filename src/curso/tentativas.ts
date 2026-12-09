/**
 * As tentativas de prova reprovadas, à parte do progresso (`games.cursoTentativas` no save):
 *
 * - **o que errou** (`errados`, chaves de `chaveDoErro`): antes da tentativa seguinte, a pessoa
 *   pratica cada coisa até acertar uma vez (`praticar`), e a prova nova volta a pelo menos metade
 *   delas em outro formato. Antes dava para refazer na hora, quantas vezes quisesse, até a sorte
 *   ajudar;
 * - **quantas vezes reprovou hoje** (`dia`, `reprovas`): na terceira, a prova seguinte fica para o
 *   dia seguinte. Não é castigo: cansado, a gente erra mais, e a prova do dia seguinte mede melhor.
 *
 * - **a prova aberta** (`emAndamento`): o código e as respostas da prova que está na tela. Sair no
 *   meio não sorteia outra: a próxima entrada retoma a mesma, de onde parou, e o gabarito desse código
 *   só abre depois de entregar. Antes, Esc no meio não registrava nada, a próxima entrada sorteava
 *   outra prova, e dava para espiar provas sem limite (e fugir das três por dia).
 *
 * Save sem isto (todos os de antes) começa vazio: nada se perde e nenhuma aprovação muda.
 */
export const REPROVAS_POR_DIA = 3;

export interface Tentativa {
  errados: string[];
  /** Falta a prática do que errou antes de tentar de novo. */
  praticar: boolean;
  /** O dia (local, AAAA-MM-DD) das reprovações contadas em `reprovas`. */
  dia: string;
  reprovas: number;
  /** A prova aberta na tela e ainda não entregue. */
  emAndamento?: ProvaEmAndamento;
}

export interface ProvaEmAndamento {
  codigo: string;
  /** Uma por questão; `null` em branco (o JSON não guarda `undefined`). */
  respostas: (string | null)[];
  /** A questão em que parou. */
  i: number;
  /** A versão do sorteio da prova em que as respostas foram dadas (`VERSAO_DA_PROVA`). */
  versao?: number;
}

/**
 * A versão do sorteio da prova. O código guarda só a semente: quando o sorteio muda (a produção
 * ganhou a segunda frase montada em 08/12/2026), a mesma semente dá outras questões, e as respostas
 * guardadas cairiam nas questões erradas. Com a versão de antes, a prova aberta volta com o mesmo
 * código e sem as respostas. Mudou o sorteio de `montarProva`? Suba este número.
 */
export const VERSAO_DA_PROVA = 2;

const vazia = (): Tentativa => ({ errados: [], praticar: false, dia: '', reprovas: 0 });

function lerAndamento(x: unknown): ProvaEmAndamento | undefined {
  if (!x || typeof x !== 'object') return undefined;
  const a = x as Partial<ProvaEmAndamento>;
  if (typeof a.codigo !== 'string' || a.codigo.length > 120) return undefined;
  const respostas = Array.isArray(a.respostas) ? a.respostas.slice(0, 200).map((r) => (typeof r === 'string' ? r.slice(0, 200) : null)) : [];
  const i = typeof a.i === 'number' && Number.isFinite(a.i) ? Math.max(0, Math.floor(a.i)) : 0;
  // Respostas de outro sorteio não valem nesta prova: o código fica, e ela recomeça do começo.
  if (a.versao !== VERSAO_DA_PROVA) return { codigo: a.codigo, respostas: [], i: 0, versao: VERSAO_DA_PROVA };
  return { codigo: a.codigo, respostas, i, versao: VERSAO_DA_PROVA };
}

export type TentativasSave = Record<string, Tentativa>;

/** O dia local de `ms`, como AAAA-MM-DD. */
export function diaDe(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function ensureTentativas(games: Record<string, unknown>): TentativasSave {
  const raw = games.cursoTentativas;
  const out: TentativasSave = {};
  if (raw && typeof raw === 'object')
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (!v || typeof v !== 'object') continue;
      const t = v as Partial<Tentativa>;
      const errados = Array.isArray(t.errados) ? t.errados.filter((x): x is string => typeof x === 'string').slice(0, 60) : [];
      const reprovas = typeof t.reprovas === 'number' && Number.isFinite(t.reprovas) ? Math.max(0, Math.floor(t.reprovas)) : 0;
      const dia = typeof t.dia === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.dia) ? t.dia : '';
      const emAndamento = lerAndamento(t.emAndamento);
      out[k] = { errados, praticar: t.praticar === true && errados.length > 0, dia, reprovas, ...(emAndamento ? { emAndamento } : {}) };
    }
  games.cursoTentativas = out;
  return out;
}

/** Reprovou: guarda o que errou, pede a prática e conta a reprovação do dia. */
export function registrarReprova(save: TentativasSave, unidade: string, errados: readonly string[], now: number): void {
  const hoje = diaDe(now);
  const antes = save[unidade];
  save[unidade] = { errados: [...new Set(errados)], praticar: errados.length > 0, dia: hoje, reprovas: antes?.dia === hoje ? antes.reprovas + 1 : 1 };
}

/** Passou: a unidade não deve mais nada. */
export function registrarAprovacao(save: TentativasSave, unidade: string): void {
  delete save[unidade];
}

/** A prática do que errou foi feita: a próxima tentativa abre (se ainda há tentativa hoje). */
export function praticou(save: TentativasSave, unidade: string): void {
  const t = save[unidade];
  if (t) t.praticar = false;
}

/** Já reprovou três vezes hoje nesta prova: a próxima tentativa fica para amanhã. */
export function esperaAmanha(save: TentativasSave, unidade: string, now: number): boolean {
  const t = save[unidade];
  return !!t && t.dia === diaDe(now) && t.reprovas >= REPROVAS_POR_DIA;
}

export function devePratica(save: TentativasSave, unidade: string): boolean {
  return save[unidade]?.praticar === true;
}

/** Abriu as questões: a prova fica guardada até ser entregue. */
export function abrirProva(save: TentativasSave, unidade: string, codigo: string): void {
  const t = (save[unidade] ??= vazia());
  if (t.emAndamento?.codigo !== codigo) t.emAndamento = { codigo, respostas: [], i: 0, versao: VERSAO_DA_PROVA };
}

/** Guarda as respostas e onde parou, para retomar. */
export function guardarAndamento(save: TentativasSave, unidade: string, respostas: readonly (string | undefined)[], i: number): void {
  const t = save[unidade];
  if (t?.emAndamento) t.emAndamento = { ...t.emAndamento, respostas: respostas.map((r) => r ?? null), i };
}

/** Entregou: a prova deixa de estar aberta. */
export function fecharProva(save: TentativasSave, unidade: string): void {
  const t = save[unidade];
  if (!t) return;
  delete t.emAndamento;
  if (t.errados.length === 0 && t.reprovas === 0 && !t.praticar) delete save[unidade];
}

export function provaEmAndamento(save: TentativasSave, unidade: string): ProvaEmAndamento | undefined {
  return save[unidade]?.emAndamento;
}

const soLetras = (c: string) => c.toUpperCase().replace(/[^A-Z0-9]/gu, '');

/** O código é de uma prova aberta na tela (o gabarito dela espera a entrega). */
export function codigoAberto(save: TentativasSave, codigo: string): boolean {
  const c = soLetras(codigo).replace(/^U?0*/u, '');
  return Object.values(save).some((t) => t.emAndamento && soLetras(t.emAndamento.codigo).replace(/^U?0*/u, '') === c);
}
