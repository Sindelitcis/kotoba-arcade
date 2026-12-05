// @vitest-environment node
/**
 * Terceira rodada da auditoria dos 5 pilares (04/12/2026), pilar 5, N3: o curso não dizia quanto
 * falta para o fim do nível nem que uma parte a mais por dia adianta. Agora o save conta as partes
 * novas por dia e o mapa mostra a previsão.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { emptySave } from '../src/core/save';
import { blocosDa, ensureCursoSave, registrarBloco } from '../src/curso/motor';
import { previsaoDoNivel, textoDaPrevisao } from '../src/curso/ritmo';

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

  it('sem dias suficientes não prevê; com duas partes por dia, acha o fim do A1 pelas partes que faltam', () => {
    const c = novo();
    const u = UNIDADES[0]!;
    registrarBloco(c, u, 0, T0);
    expect(previsaoDoNivel(c, T0 + DIA)).toBeNull();
    let b = 1;
    for (let d = 0; d < 7; d++) {
      registrarBloco(c, u, b++, T0 + d * DIA);
      if (d > 0) registrarBloco(c, u, b++, T0 + d * DIA);
    }
    const p = previsaoDoNivel(c, T0 + 6 * DIA)!;
    expect(p.nivel).toBe('A1');
    expect(p.dias).toBe(7);
    expect(p.porDia).toBeCloseTo(14 / 7);
    const total = UNIDADES.filter((x) => x.nivel === 'A1').reduce((s, x) => s + blocosDa(x).length + 1, 0);
    expect(p.faltam).toBe(total - 14);
    expect(p.fimComMais).toBeLessThan(p.fim);
    expect(textoDaPrevisao(p)).toMatch(/^No seu ritmo dos últimos 7 dias \(2 partes por dia\), o A1 acaba por volta de [a-zç]+ de 20\d\d\. Com uma parte a mais por dia, acaba em [a-zç]+ de 20\d\d\.$/u);
  });

  it('os dias parados contam: o ritmo é por dia de calendário', () => {
    const c = novo();
    const u = UNIDADES[0]!;
    registrarBloco(c, u, 0, T0);
    registrarBloco(c, u, 1, T0);
    registrarBloco(c, u, 2, T0 + 3 * DIA);
    const p = previsaoDoNivel(c, T0 + 9 * DIA)!;
    expect(p.dias).toBe(10);
    expect(p.porDia).toBeCloseTo(0.3);
    expect(textoDaPrevisao(p)).toMatch(/uma parte a cada 3 dias/);
  });

  it('o save guarda o ritmo e só os últimos 28 dias', () => {
    const s = emptySave(0);
    const c = ensureCursoSave(s.games);
    for (let d = 0; d < 40; d++) registrarBloco(c, UNIDADES[d % 10]!, Math.floor(d / 10), T0 + d * DIA);
    expect(Object.keys(c.ritmo!).length).toBe(28);
    const lido = ensureCursoSave({ curso: JSON.parse(JSON.stringify(c)) });
    expect(lido.ritmo).toEqual(c.ritmo);
    expect(ensureCursoSave({ curso: { ...c, ritmo: { lixo: 3, '2026-12-01': -1 } } }).ritmo).toBeUndefined();
  });
});
