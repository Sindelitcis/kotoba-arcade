/**
 * Ritmo e previsão: quanto do curso anda por dia e, nesse ritmo, quando ele acaba.
 *
 * O curso é medido em passos: cada parte de unidade, a prova de cada unidade e cada lote do
 * Módulo 0. A previsão usa os últimos `JANELA` dias corridos (contando os dias sem estudo), porque
 * a pergunta é "nesse ritmo, quando termino?", e o ritmo inclui faltar.
 */
import { UNIDADES } from '../content/curso';
import { dayKey } from '../core/progress';
import { LOTES_DO_MODULO } from '../curso/modulo0';
import { blocosDa, venceu, type CursoSave } from '../curso/motor';
import { passosAte, type DiarioSave } from './diario';

export const JANELA = 14;
const DIA_MS = 86_400_000;

export function passosTotais(): number {
  let n = LOTES_DO_MODULO.length;
  for (const u of UNIDADES) n += blocosDa(u).length + 1;
  return n;
}

export function passosFeitos(c: CursoSave): number {
  let n = c.pulouKana ? LOTES_DO_MODULO.length : Math.min(c.modulo0 ?? 0, LOTES_DO_MODULO.length);
  for (const u of UNIDADES) {
    const blocos = blocosDa(u).length;
    n += venceu(c, u.id) ? blocos + 1 : Math.min(c.feitos[u.id] ?? 0, blocos);
  }
  return n;
}

export interface Ritmo {
  feitos: number;
  total: number;
  /** Dias com estudo nos últimos `JANELA` dias (contando hoje). */
  diasEstudados: number;
  /** Passos feitos nos últimos `JANELA` dias. */
  passosNaJanela: number;
  /** Passos por dia corrido na janela. */
  porDia: number;
  /** Minutos médios nos dias em que estudou (na janela). */
  minutosPorDiaEstudado: number;
  /** Dias desde o último estudo (0 = hoje). `null`: nunca estudou. */
  diasSemEstudar: number | null;
  /** Data prevista para terminar (AAAA-MM-DD) no ritmo da janela; `null` sem ritmo. */
  previsao: string | null;
  /** Dias de estudo seguidos até hoje (ou até ontem, se hoje ainda não estudou). */
  sequencia: number;
}

/** AAAA-MM-DD → DD/MM/AAAA: a data do jeito que o aluno lê (e que a professora repete). */
export const dataBr = (iso: string) => iso.split('-').reverse().join('/');

export function calcularRitmo(c: CursoSave, d: DiarioSave, diasJogados: readonly string[], agora: number): Ritmo {
  const feitos = passosFeitos(c);
  const total = passosTotais();
  const jogados = new Set(diasJogados);
  for (const [k, x] of Object.entries(d.dias)) if (x.respostas > 0) jogados.add(k);
  const hoje = dayKey(agora);
  const inicio = dayKey(agora - (JANELA - 1) * DIA_MS);
  let diasEstudados = 0;
  let minutos = 0;
  for (let i = 0; i < JANELA; i++) {
    const k = dayKey(agora - i * DIA_MS);
    if (jogados.has(k)) {
      diasEstudados++;
      minutos += d.dias[k]?.minutos ?? 0;
    }
  }
  // Antes do diário existir não há conta por dia: a janela começa nele.
  const desde = dayKey(d.desde);
  const comeco = desde > inicio ? desde : inicio;
  const diasNaJanela = Math.max(1, Math.round((Date.parse(hoje) - Date.parse(comeco)) / DIA_MS) + 1);
  const passosNaJanela = Math.max(0, feitos - (desde > inicio ? passosNoComeco(d, feitos) : passosAte(d, inicio)));
  const porDia = passosNaJanela / diasNaJanela;
  const faltam = total - feitos;
  let previsao: string | null = null;
  if (faltam <= 0) previsao = hoje;
  else if (porDia > 0) previsao = dayKey(agora + Math.ceil(faltam / porDia) * DIA_MS);
  let ultimo: string | null = null;
  for (const k of jogados) if (k <= hoje && (!ultimo || k > ultimo)) ultimo = k;
  const diasSemEstudar = ultimo ? Math.round((Date.parse(hoje) - Date.parse(ultimo)) / DIA_MS) : null;
  let sequencia = 0;
  for (let i = jogados.has(hoje) ? 0 : 1; jogados.has(dayKey(agora - i * DIA_MS)); i++) sequencia++;
  return {
    feitos,
    total,
    diasEstudados,
    passosNaJanela,
    porDia: Math.round(porDia * 100) / 100,
    minutosPorDiaEstudado: diasEstudados ? Math.round(minutos / diasEstudados) : 0,
    diasSemEstudar,
    previsao,
    sequencia,
  };
}

/** Passos que já estavam feitos quando o diário começou. Sem a conta, ritmo zero: nada de previsão inventada. */
const passosNoComeco = (d: DiarioSave, feitos: number): number => Math.min(feitos, d.base ?? feitos);
