// @vitest-environment node
/**
 * Contexto de uso (auditoria dos 5 pilares, 03/12/2026, pilar 2): quem fala, com quem e em que
 * registro. O aluno tem de ouvir o japonês de atendimento, o casual entre amigos e os papéis certos.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { UNIDADES, type Unidade } from '../src/content/curso';
import { dialogoDa, usoDa } from '../src/curso/exemplos';
import { escutaDa, frasesDaEscuta } from '../src/curso/partes-novas';

const u = (id: string): Unidade => UNIDADES.find((x) => x.id === id)!;
const dialogo = (id: string) => dialogoDa(u(id))!.falas;
const escuta = (id: string) => escutaDa(u(id))!;
/** Todo o japonês que o aluno ouve em diálogo, escuta e frase de uso. */
const tudo = () => UNIDADES.flatMap((x) => [...(dialogoDa(x)?.falas ?? []), ...frasesDaEscuta(x), ...usoDa(x)]);

describe('atendimento com a fala de atendimento', () => {
  it('quem atende pergunta お持ちですか na prefeitura, na loja e no hospital', () => {
    const atende = (fs: readonly { quem: string; jp: string }[]) => fs.filter((f) => /Funcion|Atendente|Vendedora|Recepcion/.test(f.quem)).map((f) => f.jp).join('');
    expect(atende(dialogo('a2-04'))).toContain('お持ちですか');
    expect(atende(dialogo('a2-06'))).toContain('お持ちですか');
    expect(atende(escuta('a2-04').tarefa!.falas)).toContain('お持ちですか');
    expect(atende(escuta('a2-06').tarefa!.falas)).toContain('お持ちですか');
    expect(atende(escuta('a2-11').tarefa!.falas)).toContain('お待ちください');
    // A recepção do hospital não arrisca diagnóstico.
    expect(atende(escuta('a2-11').tarefa!.falas)).not.toContain('かもしれません');
  });

  // しょうしょうまってください (少々 com o pedido comum) e しょうしょうまっていただけませんか soavam errados.
  it('少々 vem com おまちください, nunca com まってください', () => {
    for (const f of tudo()) expect(f.jp, f.jp).not.toMatch(/しょうしょうまって/);
    expect(escuta('a2-08').imediatas.flatMap((i) => i.respostas.map((r) => r.jp))).toContain('しょうしょうおまちください。');
    expect(usoDa(u('a2-08')).map((e) => e.jp)).toContain('しょうしょうおまちください。');
  });

  it('o primeiro dia na konbini ensina いらっしゃいませ, おまちください e かしこまりました', () => {
    const d = dialogo('a2-09').map((f) => f.jp).join('');
    for (const x of ['いらっしゃいませ', 'お待ちください', 'かしこまりました', 'きょうからおせわになります']) expect(d).toContain(x);
    // E a escuta do primeiro dia é na konbini, não em reunião de escritório.
    expect(escuta('a2-09').tarefa!.falas.map((f) => f.jp).join('')).not.toMatch(/かいぎ|かちょう/);
  });

  it('quem paga não pede o troco: o caixa é que devolve', () => {
    expect(usoDa(u('a2-06')).map((e) => e.jp)).not.toContain('おつりをください。');
  });

  // A fala do diálogo da a2-08 tinha nota (しつれいします ao sair), mas a tela não mostrava.
  it('a nota da fala aparece no diálogo, na escuta e no Palavras em uso', () => {
    const tela = readFileSync('src/curso/CursoTela.tsx', 'utf8');
    expect(tela).toMatch(/f\.nota/);
    expect(tela).toMatch(/q\.exemplo\.nota/);
    expect(readFileSync('src/curso/PartesNovas.tsx', 'utf8')).toMatch(/f\.nota/);
  });
});
