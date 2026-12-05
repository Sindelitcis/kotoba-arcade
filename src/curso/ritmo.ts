/**
 * A previsão de fim do nível no ritmo de quem estuda: "no seu ritmo, o A1 acaba por volta de março
 * de 2027". A terceira rodada da auditoria dos 5 pilares (04/12/2026, pilar 5, N3) mostrou que o
 * curso não dizia quanto falta, nem que mais minutos por dia é o que adianta.
 *
 * O ritmo é o de partes novas por dia (`CursoSave.ritmo`, contado em `registrarBloco`), na média dos
 * dias de calendário desde o primeiro dia com parte nas últimas duas semanas, contando os dias
 * parados. O que falta são as partes ainda não feitas das unidades do nível, mais uma prova por
 * unidade não vencida. A revisão não entra na conta: ela já está dentro do ritmo de cada dia.
 */
import { UNIDADES, type Unidade } from '../content/curso';
import { blocosDa, venceu, type CursoSave } from './motor';

/** Olha as últimas duas semanas: menos que isso varia demais; mais, demora a ver a mudança de ritmo. */
export const JANELA_DO_RITMO = 14;
/** Com menos dias que isso desde a primeira parte da janela, a previsão ainda não diz nada. */
export const DIAS_MINIMOS = 3;

const DIA = 86_400_000;

export interface Previsao {
  nivel: string;
  /** Partes que faltam no nível, com uma prova por unidade não vencida. */
  faltam: number;
  /** Partes novas por dia, na média da janela. */
  porDia: number;
  /** Quantos dias a janela mediu. */
  dias: number;
  /** Quando o nível acaba nesse ritmo (ms). */
  fim: number;
  /** E com uma parte a mais por dia. */
  fimComMais: number;
}

const inicioDoDia = (ms: number): number => {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};
const deDia = (k: string): number => {
  const [a, m, d] = k.split('-').map(Number) as [number, number, number];
  return new Date(a, m - 1, d).getTime();
};

/** O nível em que a pessoa está: o da primeira unidade ainda não vencida. */
function nivelAtual(save: CursoSave): Unidade['nivel'] | undefined {
  return UNIDADES.find((u) => !venceu(save, u.id))?.nivel;
}

export function previsaoDoNivel(save: CursoSave, agora: number): Previsao | null {
  const nivel = nivelAtual(save);
  if (!nivel) return null;
  const hoje = inicioDoDia(agora);
  const desde = hoje - (JANELA_DO_RITMO - 1) * DIA;
  const naJanela = Object.entries(save.ritmo ?? {}).filter(([k]) => deDia(k) >= desde && deDia(k) <= hoje);
  if (!naJanela.length) return null;
  const primeiro = Math.min(...naJanela.map(([k]) => deDia(k)));
  const dias = Math.round((hoje - primeiro) / DIA) + 1;
  if (dias < DIAS_MINIMOS) return null;
  const feitas = naJanela.reduce((s, [, n]) => s + n, 0);
  const porDia = feitas / dias;
  let faltam = 0;
  for (const u of UNIDADES) {
    if (u.nivel !== nivel || venceu(save, u.id)) continue;
    faltam += Math.max(0, blocosDa(u).length - (save.feitos[u.id] ?? 0)) + 1;
  }
  return { nivel, faltam, porDia, dias, fim: hoje + Math.ceil(faltam / porDia) * DIA, fimComMais: hoje + Math.ceil(faltam / (porDia + 1)) * DIA };
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/** A frase da tela: o ritmo, o fim do nível e quanto antes acaba com uma parte a mais por dia. */
export function textoDaPrevisao(p: Previsao): string {
  const quando = (ms: number) => {
    const d = new Date(ms);
    return `${MESES[d.getMonth()]} de ${d.getFullYear()}`;
  };
  const ritmo = p.porDia >= 1 ? `${p.porDia.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} partes por dia` : `uma parte a cada ${Math.round(1 / p.porDia)} dias`;
  const ganho = quando(p.fimComMais) !== quando(p.fim) ? ` Com uma parte a mais por dia, acaba em ${quando(p.fimComMais)}.` : '';
  return `No seu ritmo dos últimos ${p.dias} dias (${ritmo}), o ${p.nivel} acaba por volta de ${quando(p.fim)}.${ganho}`;
}
