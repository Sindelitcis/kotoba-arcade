// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { pessoaUrl } from '../src/core/arte';
import { VOZ_CONVERSA } from '../src/core/vozes';
import { CENAS_DAS_UNIDADES, cenaDaUnidade, cenaDaUnidadePorId, idDaCena, romajiDaFala } from '../src/curso/conversa-da-unidade';
import { dialogoDa } from '../src/curso/exemplos';
import { CENAS, marcado, montarPrompt } from '../src/games/conversa/engine';

// Relatório do aluno do zero: no curso não havia produção livre; a tarefa de uso ("escreva três
// frases") não tinha como ser conferida. Cada unidade com diálogo vira uma conversa com a IA.
describe('conversa da unidade', () => {
  it('toda unidade com diálogo tem a sua conversa, com id próprio que não bate com as cenas da Conversa', () => {
    const comDialogo = UNIDADES.filter((u) => dialogoDa(u));
    expect(CENAS_DAS_UNIDADES.map((c) => c.id)).toEqual(comDialogo.map(idDaCena));
    for (const c of CENAS_DAS_UNIDADES) expect(CENAS.some((x) => x.id === c.id)).toBe(false);
    expect(cenaDaUnidadePorId(idDaCena(UNIDADES[0]!))?.id).toBe(idDaCena(UNIDADES[0]!));
    expect(cenaDaUnidadePorId('pedido')).toBeUndefined();
  });

  it('a abertura é fala do diálogo, com a mesma escrita e leitura (só o que a unidade ensinou) e furigana só no kanji', () => {
    for (const u of UNIDADES) {
      const c = cenaDaUnidade(u);
      if (!c) continue;
      const d = dialogoDa(u)!;
      const a = marcado(c.abertura.texto);
      const falas = d.falas.filter((f) => f.quem === c.personagem.nome);
      expect(falas.some((f) => a.jp.startsWith(f.jp)), u.id).toBe(true);
      expect(c.abertura.texto, u.id).not.toMatch(/[ぁ-ゖ]\[/u);
      const juntas = d.falas.map((f) => f.jp).join('');
      expect(juntas.includes(a.jp), u.id).toBe(true);
      const kanas = d.falas.map((f) => f.kana).join('');
      expect(kanas.includes(a.kana), u.id).toBe(true);
    }
  });

  it('abre pedindo resposta: a pergunta do outro personagem, e as respostas prontas são do Rafael', () => {
    const u1 = cenaDaUnidade(UNIDADES[0]!)!;
    expect(marcado(u1.abertura.texto).jp).toBe('ラファエルさんはブラジル人ですか？');
    expect(u1.primeiras.map((p) => p.jp)).toEqual(['はい、ブラジル人です。']);
    for (const c of CENAS_DAS_UNIDADES) expect(c.primeiras.length, c.id).toBeGreaterThan(0);
  });

  it('o romaji da resposta pronta vai palavra por palavra, com は como wa', () => {
    expect(romajiDaFala({ pecas: [{ t: 'はい', kana: 'はい' }, { t: '、', kana: '、' }, { t: 'ブラジル人', kana: 'ぶらじるじん' }, { t: 'です', kana: 'です' }] })).toBe('hai, burajirujin desu');
    expect(romajiDaFala({ pecas: [{ t: 'わたし', kana: 'わたし' }, { t: 'は', kana: 'は' }, { t: 'たなか', kana: 'たなか' }] })).toBe('watashi wa tanaka');
  });

  it('cada personagem tem voz gravada e retrato', () => {
    for (const c of CENAS_DAS_UNIDADES) {
      expect(VOZ_CONVERSA[c.personagem.voz], c.id).toBeDefined();
      expect(pessoaUrl(c.personagem.pessoa ?? c.personagem.voz), c.id).toBeDefined();
    }
  });

  it('os passos: o tema da unidade, uma palavra nova dela (o kana conta sozinho) e a despedida', () => {
    for (const u of UNIDADES) {
      const c = cenaDaUnidade(u);
      if (!c) continue;
      expect(c.passos.map((p) => p.id)).toEqual(['tema', 'usar', 'despedir']);
      expect(c.passos[0]!.pt).toContain(u.consigo);
      expect(c.passos[1]!.sinais?.length, u.id).toBeGreaterThan(0);
      for (const s of c.passos[1]!.sinais!) expect(s).toMatch(/^[ぁ-ゖー]{3,}$/u);
      expect(c.vocabulario.length).toBeGreaterThan(0);
    }
  });

  it('o modelo recebe a cena, o diálogo da aula e o tema', () => {
    const c = cenaDaUnidade(UNIDADES[1]!)!;
    const p = montarPrompt(c, [], []);
    expect(p).toContain('Yamada');
    expect(p).toContain(UNIDADES[1]!.consigo);
    expect(p).toContain('はたちです。');
  });
});
