// @vitest-environment node
/**
 * Terceira rodada da auditoria dos 5 pilares (04/12/2026), pilar 5, N3: o curso não dizia quanto
 * falta para o fim do nível nem que uma parte a mais por dia adianta. Agora o save conta as partes
 * novas por dia e o mapa mostra a previsão.
 *
 * Quinta rodada (05/12/2026, P5-M4): a conta pelas últimas duas semanas errava muito no perfil TDAH,
 * não dizia quando o curso acaba e sugeria "uma parte a mais por dia", que a trava do freio não
 * deixa. Agora o ritmo é desde o começo (`comecou`), com o peso das partes crescendo, e o mapa mostra
 * o fim do A1 e do A2. O erro de verdade é medido nas simulações (tests/curso-semanas-tdah*.test.ts).
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { emptySave } from '../src/core/save';
import { blocosDa, ensureCursoSave, partesDoCursoFeitas, registrarBloco } from '../src/curso/motor';
import { custoAte, DIAS_MINIMOS, FAIXA_DO_A1, FAIXA_DO_A2, FAIXA_MAXIMA, larguraDaFaixa, previsaoDoNivel, textoDaPrevisao } from '../src/curso/ritmo';

const DIA = 86_400_000;
const T0 = new Date(2026, 11, 1, 10).getTime();

function novo() {
  const s = emptySave(0);
  return ensureCursoSave(s.games);
}

describe('previsão de fim do nível', () => {
  it('conta só parte nova: rever parte feita não entra no ritmo', () => {
    const c = novo();
    const u = UNIDADES[0]!;
    registrarBloco(c, u, 0, T0);
    registrarBloco(c, u, 0, T0);
    registrarBloco(c, u, 1, T0);
    expect(Object.values(c.ritmo ?? {})).toEqual([2]);
  });

  it('sem dias suficientes não prevê; com duas partes por dia, acha o fim do A1 e o do A2', () => {
    const c = novo();
    const u = UNIDADES[0]!;
    registrarBloco(c, u, 0, T0);
    expect(c.comecou).toEqual({ dia: '2026-12-01', partes: 0 });
    expect(previsaoDoNivel(c, T0 + (DIAS_MINIMOS - 2) * DIA)).toBeNull();
    let b = 1;
    for (let d = 0; d < 7; d++) {
      registrarBloco(c, u, b++, T0 + d * DIA);
      if (d > 0) registrarBloco(c, u, b++, T0 + d * DIA);
    }
    const p = previsaoDoNivel(c, T0 + 6 * DIA)!;
    expect(p.nivel).toBe('A1');
    expect(p.dias).toBe(7);
    expect(p.porDia).toBeCloseTo(14 / 7);
    const doA1 = UNIDADES.filter((x) => x.nivel === 'A1').reduce((s, x) => s + blocosDa(x).length + 1, 0);
    const doA2 = UNIDADES.filter((x) => x.nivel === 'A2').reduce((s, x) => s + blocosDa(x).length + 1, 0);
    expect(p.faltam).toBe(doA1 - 14);
    expect(p.fim).toBe(p.fimDoA1);
    // As partes que faltam pesam mais que as feitas: o fim fica depois da conta simples.
    expect(p.fimDoA1!).toBeGreaterThan(T0 + 6 * DIA + ((doA1 - 14) / 2) * DIA);
    // O A2 pesa mais que o A1: no mesmo ritmo, ele leva mais dias que o A1 levaria com as mesmas partes.
    expect(p.fimDoA2 - p.fimDoA1!).toBeGreaterThan((doA2 / 2) * DIA);
    expect(textoDaPrevisao(p)).toMatch(/^No seu ritmo, o A1 termina (entre [a-zç]+( de 20\d\d)? e|por volta de) [a-zç]+ de 20\d\d e o A2, (entre [a-zç]+( de 20\d\d)? e|por volta de) [a-zç]+ de 20\d\d\. A faixa estreita conforme você avança\. O que mais adianta é manter a revisão em dia: com a fila grande, as partes novas esperam\.$/u);
  });

  it('a frase não promete parte a mais por dia, que a trava do freio não deixa', () => {
    const c = novo();
    for (let d = 0; d < 10; d++) registrarBloco(c, UNIDADES[0]!, d, T0 + d * DIA);
    expect(textoDaPrevisao(previsaoDoNivel(c, T0 + 10 * DIA)!)).not.toMatch(/a mais por dia/u);
  });

  it('no A2, a frase só fala do fim do A2', () => {
    const c = novo();
    registrarBloco(c, UNIDADES[0]!, 0, T0);
    for (const u of UNIDADES.filter((x) => x.nivel === 'A1')) c.provas[u.id] = { melhor: 1, tentativas: 1, aprovada: true } as never;
    const p = previsaoDoNivel(c, T0 + 30 * DIA)!;
    expect(p.nivel).toBe('A2');
    expect(p.fimDoA1).toBeUndefined();
    expect(p.fim).toBe(p.fimDoA2);
    expect(textoDaPrevisao(p)).toMatch(/^No seu ritmo, o A2 termina (entre|por volta de) /u);
  });

  it('a faixa estreita com o avanço, nunca passa de 40% e guarda o ponto dentro dela', () => {
    for (const t of [FAIXA_DO_A1, FAIXA_DO_A2]) {
      let antes = Infinity;
      for (let f = 0; f <= 1.0001; f += 0.05) {
        const w = larguraDaFaixa(t, f);
        expect(w).toBeLessThanOrEqual(FAIXA_MAXIMA);
        expect(w).toBeLessThanOrEqual(antes + 1e-9);
        antes = w;
      }
    }
    expect(larguraDaFaixa([[0, 0.9]], 0)).toBe(FAIXA_MAXIMA);
    const c = novo();
    for (let d = 0; d < 10; d++) registrarBloco(c, UNIDADES[0]!, d, T0 + d * DIA);
    const p = previsaoDoNivel(c, T0 + 10 * DIA)!;
    expect(p.faixa.cedo).toBeLessThanOrEqual(p.fim);
    expect(p.faixa.tarde).toBeGreaterThanOrEqual(p.fim);
  });

  it('o peso da parte cresce no A1 e o A2 começa mais pesado', () => {
    const doA1 = UNIDADES.filter((x) => x.nivel === 'A1').reduce((s, x) => s + blocosDa(x).length + 1, 0);
    expect(custoAte(1) - custoAte(0)).toBeLessThan(custoAte(doA1) - custoAte(doA1 - 1));
    expect(custoAte(doA1 + 1) - custoAte(doA1)).toBeGreaterThan(custoAte(doA1) - custoAte(doA1 - 1));
  });

  it('os dias parados contam: o ritmo é por dia de calendário desde o começo', () => {
    const c = novo();
    const u = UNIDADES[0]!;
    registrarBloco(c, u, 0, T0);
    registrarBloco(c, u, 1, T0);
    registrarBloco(c, u, 2, T0 + 3 * DIA);
    const p = previsaoDoNivel(c, T0 + 9 * DIA)!;
    expect(p.dias).toBe(10);
    expect(p.porDia).toBeCloseTo(0.3);
    expect(p.faixaDoA2.cedo).toBeLessThanOrEqual(p.fimDoA2);
    expect(p.faixaDoA2.tarde).toBeGreaterThanOrEqual(p.fimDoA2);
  });

  it('o save de antes ganha o começo pelo dia mais antigo do ritmo, com o que já estava feito antes', () => {
    const c = novo();
    const u = UNIDADES[0]!;
    for (let b = 0; b < 5; b++) registrarBloco(c, u, b, T0 - 100 * DIA);
    const velho = JSON.parse(JSON.stringify(c));
    delete velho.comecou;
    velho.ritmo = { '2026-11-20': 2, '2026-11-25': 1 };
    const lido = ensureCursoSave({ curso: velho });
    expect(lido.comecou).toEqual({ dia: '2026-11-20', partes: partesDoCursoFeitas(lido) - 3 });
    expect(partesDoCursoFeitas(lido)).toBe(5);
    const p = previsaoDoNivel(lido, T0)!;
    expect(p.dias).toBe(12);
    expect(p.porDia).toBeCloseTo(3 / 12);
    expect(ensureCursoSave({ curso: { ...velho, ritmo: undefined } }).comecou).toBeUndefined();
    expect(ensureCursoSave({ curso: { ...velho, comecou: { dia: 'lixo', partes: 1 } } }).comecou?.dia).toBe('2026-11-20');
  });

  it('o save guarda o ritmo e só os últimos 28 dias', () => {
    const s = emptySave(0);
    const c = ensureCursoSave(s.games);
    for (let d = 0; d < 40; d++) registrarBloco(c, UNIDADES[d % 10]!, Math.floor(d / 10), T0 + d * DIA);
    expect(Object.keys(c.ritmo!).length).toBe(28);
    const lido = ensureCursoSave({ curso: JSON.parse(JSON.stringify(c)) });
    expect(lido.ritmo).toEqual(c.ritmo);
    // O começo fica, mesmo depois que o dia dele sai do ritmo.
    expect(c.comecou).toEqual({ dia: '2026-12-01', partes: 0 });
    expect(lido.comecou).toEqual(c.comecou);
    expect(ensureCursoSave({ curso: { ...c, ritmo: { lixo: 3, '2026-12-01': -1 } } }).ritmo).toBeUndefined();
  });
});
