/**
 * Os números dos avisos da revisão saem das constantes de `hoje.ts` (auditoria de retenção, quinta
 * rodada, M11). Antes "passa de 60", "abaixo de 30", "há mais de 10 dias" e "a cada três dias"
 * estavam escritos direto na tela: mudar a regra deixava o aviso contando outra.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { avisoDasQueFaltam, avisoDoFreio, avisoDosUrgentes, REGRAS_DOS_AVISOS, type RegrasDosAvisos } from '../src/curso/avisos';
import { ATRASO_URGENTE, FREIO_DIAS, FREIO_LIGA, FREIO_SOLTA, FREIO_TRAVA, TRAVA_DIAS } from '../src/curso/hoje';

const numeros = (s: string): number[] => (s.match(/\d+/g) ?? []).map(Number);

describe('avisos da revisão com os números das constantes', () => {
  it('o padrão são as constantes de hoje.ts', () => {
    expect(REGRAS_DOS_AVISOS).toEqual({ liga: FREIO_LIGA, solta: FREIO_SOLTA, diasDoFreio: FREIO_DIAS, trava: FREIO_TRAVA, diasDaTrava: TRAVA_DIAS, diasDoUrgente: ATRASO_URGENTE / 86_400_000 });
  });

  it('o aviso do freio muda junto com cada constante', () => {
    const outras: RegrasDosAvisos = { liga: 77, solta: 41, diasDoFreio: 4, trava: 222, diasDaTrava: 5, diasDoUrgente: 8 };
    const t = avisoDoFreio(outras);
    expect(numeros(t).sort()).toEqual([222, 41, 77].sort());
    expect(t).toContain('passa de 77');
    expect(t).toContain('abaixo de 41');
    expect(t).toContain('a partir do quinto dia');
    expect(t).toContain('mais de 222 na fila');
    expect(t).toContain('a cada cinco dias de estudo');
    const padrao = avisoDoFreio();
    expect(padrao).toContain(`passa de ${FREIO_LIGA}`);
    expect(padrao).toContain(`abaixo de ${FREIO_SOLTA}`);
    expect(padrao).toContain(`mais de ${FREIO_TRAVA} na fila`);
    expect(numeros(padrao).sort()).toEqual([FREIO_LIGA, FREIO_SOLTA, FREIO_TRAVA].sort());
  });

  it('o aviso dos urgentes muda com o atraso e com a trava', () => {
    const outras = { ...REGRAS_DOS_AVISOS, diasDoUrgente: 7, diasDaTrava: 2 };
    expect(avisoDosUrgentes(3, outras)).toBe('3 coisas venceram há mais de 7 dias. Enquanto isso não voltar, a revisão vem antes de qualquer parte nova, para nada ficar um mês sem rever. A cada dois dias de estudo, uma parte nova passa mesmo assim.');
    expect(avisoDosUrgentes(1, { ...outras, diasDaTrava: 1 })).toMatch(/^Uma coisa venceu há mais de 7 dias\..* A cada dia de estudo, /);
    expect(numeros(avisoDosUrgentes(5))).toEqual([5, ATRASO_URGENTE / 86_400_000]);
  });

  it('número grande sai em algarismos, não some', () => {
    expect(avisoDoFreio({ ...REGRAS_DOS_AVISOS, diasDoFreio: 11, diasDaTrava: 12 })).toMatch(/a partir do 12º dia.*a cada 12 dias de estudo/);
  });

  it('o que falta no singular e no plural', () => {
    expect(avisoDasQueFaltam(1)).toBe('Falta 1 para rever. Fica para a próxima rodada.');
    expect(avisoDasQueFaltam(12)).toBe('Faltam 12 para rever. Ficam para a próxima rodada.');
  });

  it('a tela da revisão não escreve número nos avisos: usa as funções', () => {
    const tela = readFileSync('src/curso/CursoTela.tsx', 'utf8');
    const fila = tela.slice(tela.indexOf('function FilaDaRevisao'), tela.indexOf('\nfunction ', tela.indexOf('function FilaDaRevisao') + 1));
    expect(fila).toContain('avisoDoFreio(');
    expect(fila).toContain('avisoDosUrgentes(');
    // Dentro dos parágrafos, fora das expressões, nenhum algarismo.
    const textos = [...fila.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1]!.replace(/\{[^}]*\}/g, ''));
    expect(textos.length).toBeGreaterThan(0);
    expect(textos.filter((t) => /\d/.test(t))).toEqual([]);
  });
});
