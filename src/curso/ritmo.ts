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
  return {
    nivel,
    faltam: (nivel === 'A1' ? doA1 : total) - feitas,
    porDia: (feitas - save.comecou.partes) / dias,
    dias,
    fim: fimDoA1 ?? fimDoA2,
    ...(fimDoA1 !== undefined ? { fimDoA1 } : {}),
    fimDoA2,
  };
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/**
 * A frase do mapa: o ritmo, o fim do A1 (enquanto está nele) e o do A2. O que adianta é o que a trava
 * do freio diz (`hoje.ts`): com a revisão acumulada, a parte nova espera, então a frase fala da
 * revisão, não de fazer mais partes.
 */
export function textoDaPrevisao(p: Previsao): string {
  const quando = (ms: number) => {
    const d = new Date(ms);
    return `${MESES[d.getMonth()]} de ${d.getFullYear()}`;
  };
  const ritmo = p.porDia >= 1 ? `${p.porDia.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} partes por dia` : `uma parte a cada ${Math.round(1 / p.porDia)} dias`;
  const fins = p.fimDoA1 !== undefined ? `o A1 acaba por volta de ${quando(p.fimDoA1)} e o A2, por volta de ${quando(p.fimDoA2)}` : `o A2 acaba por volta de ${quando(p.fimDoA2)}`;
  return `No seu ritmo desde o começo (${ritmo}), ${fins}. O que mais adianta é manter a revisão em dia: com a fila grande, as partes novas esperam.`;
}
