/**
 * A previsão de fim do curso no ritmo de quem estuda: "no seu ritmo, o A1 acaba por volta de março
 * de 2027 e o A2, por volta de maio de 2029". A terceira rodada da auditoria dos 5 pilares
 * (04/12/2026, pilar 5, N3) mostrou que o curso não dizia quanto falta; a quinta (05/12/2026, P5-M4)
 * mostrou que a conta pelas últimas duas semanas errava muito no perfil TDAH (os sumiços e as
 * semanas boas mudam tudo em 14 dias) e não dizia quando o curso acaba.
 *
 * O ritmo agora é o de todo o caminho: as partes feitas desde o primeiro dia com parte do A1
 * (`CursoSave.comecou`), por dia de calendário, contando os dias parados. A parte não pesa igual: com
 * mais cartas na revisão, cada parte nova leva mais tempo, e a do A2 leva mais que a do A1. O peso
 * (`custoAte`) foi ajustado nas simulações do perfil TDAH (tests/curso-semanas-tdah*.test.ts), que
 * medem o erro de verdade. A revisão não entra de outro jeito: ela já está dentro do ritmo de cada dia.
 */
import { UNIDADES, type Unidade } from '../content/curso';
import { blocosDa, partesDoCursoFeitas, venceu, type CursoSave } from './motor';

/** Com menos dias que isso desde o começo, a previsão ainda não diz nada. */
export const DIAS_MINIMOS = 7;
/** Quanto a última parte do A1 pesa a mais que a primeira (a revisão cresce): 50%. */
export const CRESCE_NO_A1 = 0.5;
/** Quanto a primeira parte do A2 pesa, contada na primeira do A1. */
export const PESO_DO_A2 = 1.6;
/** Quanto a última parte do A2 pesa a mais que a primeira dele: 60%. */
export const CRESCE_NO_A2 = 0.6;

const DIA = 86_400_000;

/** A faixa nunca passa de 40% para cada lado. */
export const FAIXA_MAXIMA = 0.4;
/**
 * A largura da faixa: o erro relativo máximo da previsão, medido dia a dia nas três simulações do perfil
 * TDAH (`curso-semanas-tdah`, `-tdah2` e `-a2`), por fração do que se prevê já feita. Cada ponto é
 * [fração, erro]; entre dois pontos a conta é linear. A do A1 usa a fração do A1; a do A2 usa a do curso
 * inteiro. Cada valor é o maior erro medido de dia 60 em diante, em fatias de 5% da fração, mais 1 ponto, e nunca menor que o das fatias de depois (a faixa só estreita). Medido em 08/12/2026 (base 108e2b78); a conferência é `coberturaDaFaixa` nos três `curso-semanas-*`.
 */
export const FAIXA_DO_A1: readonly (readonly [number, number])[] = [[0, 0.23], [0.4, 0.23], [0.45, 0.15], [0.5, 0.14], [0.55, 0.09], [0.65, 0.08], [0.85, 0.08], [0.9, 0.05], [0.95, 0.03], [1, 0.03]];
export const FAIXA_DO_A2: readonly (readonly [number, number])[] = [[0, 0.37], [0.1, 0.37], [0.15, 0.36], [0.2, 0.36], [0.25, 0.31], [0.3, 0.29], [0.35, 0.26], [0.4, 0.25], [0.45, 0.23], [0.5, 0.22], [0.55, 0.19], [0.6, 0.17], [0.65, 0.15], [0.7, 0.12], [0.75, 0.11], [0.85, 0.11], [0.9, 0.08], [0.95, 0.07], [1, 0.04]];

export function larguraDaFaixa(tabela: readonly (readonly [number, number])[], fracao: number): number {
  const f = Math.min(1, Math.max(0, fracao));
  let w = tabela[tabela.length - 1]![1];
  for (let i = 0; i < tabela.length; i++) {
    const [x, y] = tabela[i]!;
    if (f <= x) {
      const [x0, y0] = tabela[i - 1] ?? [x, y];
      w = x === x0 ? y : y0 + ((y - y0) * (f - x0)) / (x - x0);
      break;
    }
  }
  return Math.min(FAIXA_MAXIMA, w);
}

export interface Previsao {
  nivel: Unidade['nivel'];
  /** Partes que faltam no nível, com uma prova por unidade não vencida. */
  faltam: number;
  /** Partes novas por dia de calendário, desde o começo. */
  porDia: number;
  /** Quantos dias a conta mediu (desde o primeiro dia com parte). */
  dias: number;
  /** Quando o nível de agora acaba nesse ritmo (ms). */
  fim: number;
  /** Quando o A1 acaba, enquanto a pessoa ainda está nele. */
  fimDoA1?: number;
  /** Quando o A2 (o fim do curso) acaba. */
  fimDoA2: number;
  /** O fim do nível de agora, do mais cedo ao mais tarde (ms). */
  faixa: { cedo: number; tarde: number };
  faixaDoA1?: { cedo: number; tarde: number };
  faixaDoA2: { cedo: number; tarde: number };
  /** Fração do A1 e do curso inteiro já feita. */
  feitoDoA1: number;
  feitoDoCurso: number;
}

const inicioDoDia = (ms: number): number => {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};
const deDia = (k: string): number => {
  const [a, m, d] = k.split('-').map(Number) as [number, number, number];
  return new Date(a, m - 1, d).getTime();
};

/** As partes de cada nível, com uma prova por unidade. */
function partesDo(nivel: Unidade['nivel']): number {
  return UNIDADES.filter((u) => u.nivel === nivel).reduce((s, u) => s + blocosDa(u).length + 1, 0);
}

/**
 * O peso das primeiras `k` partes do curso, em partes do começo do A1: cada parte pesa um pouco mais
 * que a anterior dentro do nível, e o A2 começa mais pesado.
 */
export function custoAte(k: number): number {
  const a = partesDo('A1');
  const b = Math.max(1, partesDo('A2'));
  const k1 = Math.min(k, a);
  const k2 = Math.max(0, k - a);
  return k1 + (CRESCE_NO_A1 * k1 * k1) / (2 * a) + PESO_DO_A2 * (k2 + (CRESCE_NO_A2 * k2 * k2) / (2 * b));
}

/** O nível em que a pessoa está: o da primeira unidade ainda não vencida. */
function nivelAtual(save: CursoSave): Unidade['nivel'] | undefined {
  return UNIDADES.find((u) => !venceu(save, u.id))?.nivel;
}

export function previsaoDoNivel(save: CursoSave, agora: number): Previsao | null {
  const nivel = nivelAtual(save);
  if (!nivel || !save.comecou) return null;
  const hoje = inicioDoDia(agora);
  const dias = Math.round((hoje - deDia(save.comecou.dia)) / DIA) + 1;
  if (dias < DIAS_MINIMOS) return null;
  const feitas = partesDoCursoFeitas(save);
  const agoraPeso = custoAte(feitas);
  const pesoPorDia = (agoraPeso - custoAte(save.comecou.partes)) / dias;
  if (!(pesoPorDia > 0)) return null;
  const doA1 = partesDo('A1');
  const total = doA1 + partesDo('A2');
  const quando = (k: number) => hoje + Math.ceil(Math.max(0, custoAte(k) - agoraPeso) / pesoPorDia) * DIA;
  const fimDoA2 = quando(total);
  const fimDoA1 = nivel === 'A1' ? quando(doA1) : undefined;
  const faixaDe = (fim: number, tabela: typeof FAIXA_DO_A1, fracao: number) => {
    // O erro é relativo ao tempo desde o começo: real ∈ [prev/(1+w), prev/(1−w)].
    const c = deDia(save.comecou!.dia);
    const w = larguraDaFaixa(tabela, fracao);
    const t = Math.max(0, fim - c);
    return { cedo: Math.max(hoje, c + Math.round(t / (1 + w) / DIA) * DIA), tarde: c + Math.round(t / (1 - w) / DIA) * DIA };
  };
  const feitoDoA1 = Math.min(1, feitas / doA1);
  const feitoDoCurso = feitas / total;
  const faixaDoA2 = faixaDe(fimDoA2, FAIXA_DO_A2, feitoDoCurso);
  const faixaDoA1 = fimDoA1 !== undefined ? faixaDe(fimDoA1, FAIXA_DO_A1, feitoDoA1) : undefined;
  return {
    nivel,
    faltam: (nivel === 'A1' ? doA1 : total) - feitas,
    porDia: (feitas - save.comecou.partes) / dias,
    dias,
    fim: fimDoA1 ?? fimDoA2,
    ...(fimDoA1 !== undefined ? { fimDoA1 } : {}),
    fimDoA2,
    faixa: faixaDoA1 ?? faixaDoA2,
    ...(faixaDoA1 ? { faixaDoA1 } : {}),
    faixaDoA2,
    feitoDoA1,
    feitoDoCurso,
  };
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/**
 * A frase do mapa: uma faixa de meses para o fim do A1 (enquanto está nele) e do A2, sem data certa,
 * porque o ritmo de quem tem dias parados muda; a faixa estreita conforme o nível avança. O que adianta
 * é o que a trava do freio diz (`hoje.ts`): com a revisão acumulada, a parte nova espera, então a frase
 * fala da revisão, não de fazer mais partes.
 */
export function textoDaPrevisao(p: Previsao): string {
  const mes = (ms: number) => new Date(ms).getMonth();
  const ano = (ms: number) => new Date(ms).getFullYear();
  const faixa = (f: { cedo: number; tarde: number }) => {
    if (mes(f.cedo) === mes(f.tarde) && ano(f.cedo) === ano(f.tarde)) return `por volta de ${MESES[mes(f.tarde)]} de ${ano(f.tarde)}`;
    const de = ano(f.cedo) === ano(f.tarde) ? MESES[mes(f.cedo)] : `${MESES[mes(f.cedo)]} de ${ano(f.cedo)}`;
    return `entre ${de} e ${MESES[mes(f.tarde)]} de ${ano(f.tarde)}`;
  };
  const fins = p.faixaDoA1 ? `o A1 termina ${faixa(p.faixaDoA1)} e o A2, ${faixa(p.faixaDoA2)}` : `o A2 termina ${faixa(p.faixaDoA2)}`;
  return `No seu ritmo, ${fins}. A faixa estreita conforme você avança. O que mais adianta é manter a revisão em dia: com a fila grande, as partes novas esperam.`;
}
