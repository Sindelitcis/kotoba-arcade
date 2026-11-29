// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { abaInicial } from '../src/curso/hoje';
import { LOTES_DO_MODULO } from '../src/curso/modulo0';
import { blocosDa, ensureCursoSave, estadoDasPartes, pausaDepois, registrarBloco, revendoParte } from '../src/curso/motor';

const u1 = UNIDADES[0]!;
const u2 = UNIDADES[1]!;

// O aluno do zero pediu um jeito de rever e refazer partes sem perder onde parou.
describe('navegar pelo curso', () => {
  it('as partes feitas abrem de novo, a seguinte é a próxima e o resto espera', () => {
    const save = ensureCursoSave({});
    save.feitos[u1.id] = 3;
    const e = estadoDasPartes(save, u1);
    expect(e.length).toBe(blocosDa(u1).length);
    expect(e.slice(0, 4)).toEqual(['feita', 'feita', 'feita', 'proxima']);
    expect(e.slice(4).every((x) => x === 'trancada')).toBe(true);
  });

  it('unidade aprovada, até pelo nivelamento, abre todas as partes', () => {
    const save = ensureCursoSave({});
    save.provas[u2.id] = { melhor: 1, aprovada: true, tentativas: 1, nivelamento: true };
    expect(estadoDasPartes(save, u2).every((x) => x === 'feita')).toBe(true);
  });

  it('rever uma parte feita não conta de novo; a última só conta como revista com a unidade concluída', () => {
    const save = ensureCursoSave({});
    const total = blocosDa(u1).length;
    save.feitos[u1.id] = 3;
    expect(revendoParte(save, u1, 1)).toBe(true);
    expect(revendoParte(save, u1, 3)).toBe(false);
    save.feitos[u1.id] = total;
    expect(revendoParte(save, u1, total - 1)).toBe(false);
    expect(registrarBloco(save, u1, total - 1)).toBe(true);
    expect(revendoParte(save, u1, total - 1)).toBe(true);
    expect(revendoParte(save, u1, 0)).toBe(true);
  });

  it('depois de parte sem exercício não tem intervalo, a não ser revendo', () => {
    const blocos = blocosDa(u1);
    for (const b of blocos) {
      const sem = ['objetivo', 'aula', 'gramatica', 'notas'].includes(b.tipo);
      expect(pausaDepois(b, false), b.tipo).toBe(!sem);
      expect(pausaDepois(b, true), b.tipo).toBe(true);
    }
    // A última parte da unidade sempre tem exercício: o fim da unidade nunca passa direto.
    expect(pausaDepois(blocos[blocos.length - 1]!, false)).toBe(true);
  });

  it('o mapa abre na aba do Módulo 0 enquanto ele está no caminho, depois na do nível da próxima unidade', () => {
    const save = ensureCursoSave({});
    expect(abaInicial(save)).toBe('modulo0');
    save.modulo0 = LOTES_DO_MODULO.length;
    // Com as lições feitas, o teste do módulo ainda está no caminho; feito ou pulado, vai para o A1.
    expect(abaInicial(save)).toBe('modulo0');
    save.viuTeste = true;
    expect(abaInicial(save)).toBe('A1');
    for (const u of UNIDADES.filter((x) => x.nivel === 'A1')) save.provas[u.id] = { melhor: 1, aprovada: true, tentativas: 1 };
    expect(abaInicial(save)).toBe('A2');
  });
});

// A aluna do Duolingo, perfil 2.
describe('quem já sabe um pouco', () => {
  it('o nivelamento fica à mão até a primeira unidade concluída ou aprovada', async () => {
    const { podeNivelar } = await import('../src/curso/hoje');
    const save = ensureCursoSave({});
    save.feitos[u1.id] = 5;
    expect(podeNivelar(save)).toBe(true);
    save.concluidas[u1.id] = 1;
    expect(podeNivelar(save)).toBe(false);
    expect(podeNivelar({ ...save, concluidas: {}, provas: { [u1.id]: { melhor: 1, aprovada: true, tentativas: 1 } } })).toBe(false);
  });

  it('rever uma parte de unidade aprovada pelo nivelamento não conta como fazer', () => {
    const save = ensureCursoSave({});
    save.provas[u1.id] = { melhor: 1, aprovada: true, tentativas: 0, nivelamento: true };
    for (let i = 0; i < blocosDa(u1).length; i++) expect(revendoParte(save, u1, i), `parte ${i}`).toBe(true);
  });

  it('a unidade aprovada pelo nivelamento entra na revisão, e os kana treinados fora das lições também', async () => {
    const { ateOndeFoi, kanaDaRevisao } = await import('../src/curso/hoje');
    const save = ensureCursoSave({});
    save.provas[u1.id] = { melhor: 1, aprovada: true, tentativas: 0, nivelamento: true };
    expect(ateOndeFoi(save)).toBe(1);
    const { kanaFeitos } = await import('../src/curso/modulo0');
    const kya = kanaFeitos(LOTES_DO_MODULO.length).find((k) => k.char === 'きゃ')!;
    expect(kanaDaRevisao(save, {}).length).toBe(0);
    const { newCard } = await import('../src/core/srs');
    expect(kanaDaRevisao(save, { [kya.carta]: newCard(0) }).map((k) => k.char)).toEqual(['きゃ']);
    expect(ensureCursoSave({ curso: { ...save, semKanji: ['a1-01', 'lixo'] } }).semKanji).toEqual(['a1-01']);
  });
});
