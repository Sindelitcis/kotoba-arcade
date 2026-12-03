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

describe('papéis e registro', () => {
  const a2 = UNIDADES.filter((x) => x.id.startsWith('a2-'));

  // O Tanaka é o professor: o aluno o chama de 先生, nunca de たなかさん nem de たなかくん.
  it('ao professor Tanaka ninguém diz たなかさん nem たなかくん', () => {
    for (const f of tudo()) expect(f.jp, f.jp).not.toMatch(/たなか(さん|くん)/);
  });

  it('Rafael e Yamada, já amigos, falam no casual no A2', () => {
    const entreAmigos = [
      ...['a2-01', 'a2-07', 'a2-12', 'a2-15', 'a2-17'].flatMap((id) => dialogo(id)),
      ...escuta('a2-13').tarefa!.falas,
    ];
    for (const f of entreAmigos) {
      expect(['Rafael', 'Yamada'], f.jp).toContain(f.quem);
      expect(f.jp, f.jp).not.toMatch(/です|ます|ください/);
    }
    for (const x of a2) {
      const d = dialogoDa(x)?.falas ?? [];
      if (d.some((f) => f.quem === 'Yamada')) expect(d.map((f) => f.jp).join(''), x.id).not.toContain('はじめまして');
    }
  });

  it('mãe e filho falam no casual', () => {
    const daMae = a2.flatMap((x) => escutaDa(x)?.imediatas ?? []).filter((i) => i.quem === 'Mãe');
    expect(daMae.length).toBeGreaterThan(1);
    for (const i of daMae) {
      expect(i.fala.jp, i.fala.jp).not.toMatch(/です|ます|ください/);
      expect(i.respostas[0]!.jp, i.respostas[0]!.jp).not.toMatch(/です|ます/);
    }
  });
});

describe('あなた e as reações curtas', () => {
  // A nota do curso diz que o japonês evita あなた; as frases de diálogo, escuta e uso não podiam usar.
  it('ninguém chama o outro de あなた na conversa', () => {
    for (const f of tudo()) expect(f.jp, f.jp).not.toContain('あなた');
  });

  it('os diálogos reagem ao que ouvem: そうですか, いいですね, なるほど', () => {
    const reage = /^(そうですか|いいですね|いいね|なるほど|ほんとう)/;
    const com = UNIDADES.filter((x) => dialogoDa(x)?.falas.some((f) => reage.test(f.jp)));
    expect(com.length).toBeGreaterThanOrEqual(10);
    expect(dialogo('a1-02').map((f) => f.jp)).toContain('そうですか。');
    expect(dialogo('a2-14').map((f) => f.jp)).toContain('なるほど。');
    // Convite se aceita com いいですね, não com 見たいです.
    expect(dialogo('a1-12').map((f) => f.jp)).not.toContain('見たいです。');
  });
});

describe('falas que um nativo diria', () => {
  it('não gostar é 好きじゃありません; きらい fica para "detesto"', () => {
    expect(escuta('a1-05').tarefa!.falas.map((f) => f.jp)).toContain('いいえ、コーヒーは好きじゃありません。');
    for (const f of escuta('a1-05').tarefa!.falas) expect(f.jp).not.toContain('きらい');
  });

  it('a quem parece mal se pergunta どうしたんですか, não どうしてかなしいんですか', () => {
    for (const f of tudo()) expect(f.jp, f.jp).not.toContain('どうしてかなしい');
    expect(escuta('a2-15').imediatas.map((i) => i.fala.jp)).toContain('どうしたんですか？');
  });

  it('na despedida, おせわになりました se devolve com こちらこそ', () => {
    const i = escuta('a2-19').imediatas.find((x) => x.fala.jp.includes('おせわになりました'))!;
    expect(i.respostas[0]!.jp).toBe('こちらこそ、おせわになりました。');
  });

  it('frase que soa dura vem com nota de quando usar', () => {
    for (const jp of ['いやです。', 'それはちがいます。', 'おさけがきらいです。']) {
      expect(usoDa(u('a1-15')).concat(usoDa(u('a1-05'))).find((e) => e.jp === jp)?.nota, jp).toBeTruthy();
    }
    expect(usoDa(u('a2-03')).find((e) => e.jp === 'しつれいですよ。')?.nota).toBeTruthy();
  });
});
