/**
 * Ouvir números: a parte da unidade de números (a1-02) em que a pessoa ouve um número ou um
 * telefone e escolhe como ele se escreve. O aluno do zero notou que o curso ensinava os números
 * só lendo, sem nenhuma escuta.
 *
 * Só usa o que a unidade ensina: de 0 a 99 montados como peças (四十五 = よん・じゅう・ご), 百, e o
 * telefone dito algarismo por algarismo, com の entre os grupos, como no diálogo da unidade.
 * A lista é fixa: cada fala tem gravação própria (scripts/falas.ts).
 */
import type { FalaJp } from '../core/sequencia';
import { shuffle, type Rng } from '../core/rng';

const ALGARISMO = ['ゼロ', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'] as const;

/** O número dito do jeito que a unidade ensina (よん, なな, きゅう: a primeira leitura de cada par). */
export function kanaDoNumero(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 100) throw new Error(`número fora do que a unidade ensina: ${n}`);
  if (n === 100) return 'ひゃく';
  if (n < 10) return ALGARISMO[n] as string;
  const dezena = Math.floor(n / 10);
  const unidade = n % 10;
  return `${dezena === 1 ? '' : ALGARISMO[dezena]}じゅう${unidade === 0 ? '' : ALGARISMO[unidade]}`;
}

/** O telefone dito algarismo por algarismo, com の entre os grupos: 090-1234-5678. */
export function kanaDoTelefone(tel: string): string {
  return tel
    .split('-')
    .map((g) => [...g].map((d) => ALGARISMO[Number(d)]).join(''))
    .join('の、');
}

export const NUMEROS_PARA_OUVIR: readonly number[] = [11, 14, 19, 20, 27, 36, 41, 45, 54, 63, 72, 78, 87, 90, 99, 100];
export const TELEFONES_PARA_OUVIR: readonly string[] = ['090-1234-5678', '080-4417-2963', '070-5821-3409', '03-6254-7180'];

export interface PerguntaDeNumero {
  /** Como se escreve: "45" ou "090-1234-5678". */
  certa: string;
  opcoes: string[];
  fala: FalaJp;
  kana: string;
}

export function falaDoNumero(texto: string): FalaJp {
  const kana = texto.includes('-') ? kanaDoTelefone(texto) : kanaDoNumero(Number(texto));
  return { texto: kana, voz: texto.includes('-') ? 'frase' : 'palavra', kana };
}

/** Todas as falas da parte, para o gravador. */
export function falasDosNumeros(): FalaJp[] {
  return [...NUMEROS_PARA_OUVIR.map(String), ...TELEFONES_PARA_OUVIR].map(falaDoNumero);
}

/** As erradas que confundem de verdade: 45 e 54, 14 e 40, um a mais, uma dezena a mais. */
function parecidosDoNumero(n: number): number[] {
  const d = Math.floor(n / 10);
  const u = n % 10;
  const c = new Set<number>();
  if (n === 100) [10, 90, 99, 1].forEach((x) => c.add(x));
  if (u > 0 && d > 0 && u !== d) c.add(u * 10 + d);
  if (d === 1 && u > 0) c.add(u * 10);
  if (u === 0 && d > 1) c.add(10 + d);
  for (const x of [n + 1, n - 1, n + 10, n - 10]) if (x >= 1 && x <= 99) c.add(x);
  // Só a dezena ou só a unidade (99: 90 e 9), quando o resto não basta.
  if (d > 0 && u > 0) [d * 10, u].forEach((x) => c.add(x));
  c.delete(n);
  return [...c];
}

function parecidosDoTelefone(tel: string, rng: Rng): string[] {
  const out = new Set<string>();
  const trocas: Readonly<Record<string, string>> = { '1': '7', '7': '1', '4': '7', '6': '9', '9': '6', '2': '3', '3': '2', '5': '8', '8': '5', '0': '9' };
  for (let volta = 0; out.size < 6 && volta < 50; volta++) {
    const ds = [...tel];
    const posicoes = ds.map((ch, i) => (ch === '-' || i < 3 ? -1 : i)).filter((i) => i >= 0);
    const i = posicoes[Math.floor(rng() * posicoes.length)] as number;
    ds[i] = trocas[ds[i] as string] as string;
    const outro = ds.join('');
    if (outro !== tel) out.add(outro);
  }
  return [...out];
}

/** A pergunta de um número ou telefone, com 4 opções (a certa e 3 parecidas). */
export function perguntaDeNumero(texto: string, rng: Rng): PerguntaDeNumero {
  const telefone = texto.includes('-');
  const parecidos = telefone ? parecidosDoTelefone(texto, rng) : parecidosDoNumero(Number(texto)).map(String);
  const erradas = shuffle(rng, parecidos).slice(0, 3);
  const fala = falaDoNumero(texto);
  return { certa: texto, opcoes: shuffle(rng, [texto, ...erradas]), fala, kana: fala.kana };
}

export const PERGUNTAS_DE_NUMERO = 8;

/** A rodada: seis números e dois telefones, sorteados. */
export function rodadaDeNumeros(rng: Rng): PerguntaDeNumero[] {
  const numeros = shuffle(rng, NUMEROS_PARA_OUVIR.map(String)).slice(0, PERGUNTAS_DE_NUMERO - 2);
  const telefones = shuffle(rng, [...TELEFONES_PARA_OUVIR]).slice(0, 2);
  return [...numeros, ...telefones].map((t) => perguntaDeNumero(t, rng));
}
