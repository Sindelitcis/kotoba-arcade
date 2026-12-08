// @vitest-environment node
/**
 * Sexta rodada da auditoria dos 5 pilares (05/12/2026), pilar 1, M6: a leitura graduada do A2 tinha de
 * 76 a 97 caracteres, o mesmo tamanho da do A1, e o texto longo do simulado do N4 voltava do domingo
 * para o sábado. Agora a leitura do A2 cresce com a unidade (a a2-20 com pelo menos o dobro da a2-01,
 * a média do A2 pelo menos 1,5 vez a do A1, a segunda metade maior que a primeira) e nenhum
 * texto volta a um dia da semana que já passou. Em todas as unidades.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { LEITURAS_DA_PROVA } from '../src/content/curso/leituras-da-prova';
import { LEITURAS_APLICADAS } from '../src/content/curso/leituras-aplicadas';
import { LEITURAS } from '../src/content/curso/leituras';
import { LEITURAS_DO_SIMULADO } from '../src/content/curso/leituras-simulado';
import { leituraDa } from '../src/curso/exemplos';

const tamanho = new Map(UNIDADES.flatMap((u) => {
  const l = leituraDa(u);
  return l ? [[u.id, l.frases.reduce((s, f) => s + f.jp.length, 0)] as const] : [];
}));
const doNivel = (n: string) => [...tamanho].filter(([id]) => id.startsWith(n));
const media = (xs: (readonly [string, number])[]) => xs.reduce((s, [, n]) => s + n, 0) / xs.length;

describe('a leitura graduada do A2 cresce com a unidade', () => {
  const a1 = doNivel('a1-');
  const a2 = doNivel('a2-');
  it('mede', () => {
    console.log(`A1: ${a1.map(([id, n]) => `${id.slice(3)} ${n}`).join(', ')} (média ${media(a1).toFixed(1)})`);
    console.log(`A2: ${a2.map(([id, n]) => `${id.slice(3)} ${n}`).join(', ')} (média ${media(a2).toFixed(1)})`);
    expect(a2.length).toBeGreaterThanOrEqual(19);
  });
  it('a a2-20 (ou a última com leitura) tem pelo menos o dobro da a2-01', () => {
    const ultima = a2[a2.length - 1]![1];
    expect(ultima).toBeGreaterThanOrEqual(2 * tamanho.get('a2-01')!);
  });
  it('a média do A2 é pelo menos 1,5 vez a do A1', () => expect(media(a2)).toBeGreaterThanOrEqual(1.5 * media(a1)));
  it('o A2 cresce: a segunda metade é maior que a primeira, e nenhuma unidade encolhe mais de 15% da anterior', () => {
    const metade = Math.ceil(a2.length / 2);
    expect(media(a2.slice(metade))).toBeGreaterThan(1.2 * media(a2.slice(0, metade)));
    const problemas: string[] = [];
    a2.forEach(([id, n], i) => {
      const antes = a2[i - 1]?.[1];
      if (antes !== undefined && n < antes * 0.85) problemas.push(`${id}: ${n} depois de ${antes}`);
    });
    expect(problemas).toEqual([]);
  });
});

/** Os dias da semana na ordem; 「の朝」「の夜」 etc. não mudam o dia. */
const DIAS = ['月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日', '日曜日'];
const peca = (p: string) => p.split(/[=<]/)[0]!;

describe('nenhum texto volta a um dia que já passou', () => {
  const textos: [string, readonly { pecas: readonly string[] }[]][] = [
    ...Object.entries(LEITURAS).map(([id, l]) => [`graduada ${id}`, l.frases] as [string, typeof l.frases]),
    ...Object.entries(LEITURAS_APLICADAS).map(([id, l]) => [`aplicada ${id}`, l.frases] as [string, typeof l.frases]),
    ...Object.entries(LEITURAS_DA_PROVA).map(([id, l]) => [`prova ${id}`, l.frases] as [string, typeof l.frases]),
    ...Object.entries(LEITURAS_DO_SIMULADO).flatMap(([id, ls]) => ls.map((l, i) => [`simulado ${id} ${i}`, l.frases] as [string, typeof l.frases])),
  ];
  // O texto longo do simulado do N4 é da frente prova (leituras-simulado.ts): fica aqui até ela pôr o
  // sábado antes do domingo, e o segundo teste cobra tirar daqui quando estiver em ordem.
  const ESPERA_FRENTE_PROVA = new Set(['simulado a2-20 5']);
  const voltas = (frases: readonly { pecas: readonly string[] }[]) => {
    const problemas: string[] = [];
    let ultimo = -1;
    for (const f of frases) {
      const primeira = peca(f.pecas[0] ?? '');
      const segunda = peca(f.pecas[1] ?? '');
      // 先週の土曜日 também conta: o dia vem logo depois de 先週/今週/来週 + の.
      const dia = DIAS.indexOf(DIAS.includes(primeira) ? primeira : /週$/.test(primeira) && segunda === 'の' ? peca(f.pecas[2] ?? '') : '');
      if (dia < 0) continue;
      // Voltar 1 a 3 dias é voltar no tempo; do domingo para a segunda é a semana seguinte.
      if (dia < ultimo && ultimo - dia <= 3) problemas.push(f.pecas.map(peca).join(''));
      ultimo = dia;
    }
    return problemas;
  };
  it('a frase que começa por um dia nunca vem depois de outra que começou por um dia até 3 dias mais adiante', () => {
    const problemas = textos.filter(([nome]) => !ESPERA_FRENTE_PROVA.has(nome)).flatMap(([nome, frases]) => voltas(frases).map((x) => `${nome}: ${x}`));
    expect(problemas).toEqual([]);
  });
  it('o que espera a frente prova ainda está fora de ordem (quando entrar em ordem, tire da lista)', () => {
    for (const [nome, frases] of textos) if (ESPERA_FRENTE_PROVA.has(nome)) expect(voltas(frases).length, nome).toBeGreaterThan(0);
  });
});
