// @vitest-environment node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOTES } from '../src/content/kana';
import type { Manifesto } from '../src/core/audio';
import { seededRng } from '../src/core/rng';
import { VOZ_PALAVRA } from '../src/core/vozes';
import {
  exemploDoKana,
  itensDoLote,
  kanaAte,
  kanaDoLote,
  licaoDaPosicao,
  LICOES_KANA,
  LOTES_DO_MODULO,
  migrarModulo0,
  perguntasDoLote,
  posicaoDoLote,
  VERSAO_DO_MODULO0,
} from '../src/curso/modulo0';

describe('Módulo 0: kana e sons', () => {
  // さつ ("(contador de livros)") virava exemplo: a descrição entre parênteses não diz nada a quem começa.
  it('nenhum exemplo de kana tem sentido que é só descrição entre parênteses', () => {
    const vistos = LOTES_DO_MODULO.flatMap((l) => kanaDoLote(l));
    for (const k of vistos) {
      const ex = exemploDoKana(k, vistos);
      if (ex) expect(ex.pt.startsWith('('), `${k.char} ${ex.kana}`).toBe(false);
    }
  });

  it('as lições cobrem todos os kana do Kana em imagens, cada um uma vez, e cada lote uma vez, na ordem', () => {
    const doModulo = LOTES_DO_MODULO.flatMap((l) => l.ids);
    expect([...doModulo].sort()).toEqual(LOTES.flatMap((l) => l.ids).sort());
    expect(new Set(doModulo).size).toBe(doModulo.length);
    expect(LICOES_KANA.flatMap((l) => l.lotes)).toEqual(LOTES_DO_MODULO.map((l) => l.id));
    expect(licaoDaPosicao(0)?.id).toBe('m0-1');
    expect(licaoDaPosicao(LOTES_DO_MODULO.length - 1)?.id).toBe(LICOES_KANA.at(-1)?.id);
  });

  // A lição 4 tinha 11 lotes (tenten, maru, pequenos, combinados e sons longos de uma vez).
  it('nenhuma lição passa de sete lotes', () => {
    for (const l of LICOES_KANA) {
      expect(l.lotes.length, l.id).toBeGreaterThan(0);
      expect(l.lotes.length, l.id).toBeLessThanOrEqual(7);
    }
  });

  // Os combinados são feitos com os pequenos: o pequeno vem antes, explicado sozinho.
  it('os kana pequenos vêm antes dos combinados, no hiragana e no katakana', () => {
    const pos = (char: string) => LOTES_DO_MODULO.findIndex((l) => kanaDoLote(l).some((k) => k.char === char));
    expect(pos('ゃ')).toBeLessThan(pos('きゃ'));
    expect(pos('っ')).toBeLessThan(pos('きゃ'));
    expect(pos('ャ')).toBeLessThan(pos('キャ'));
    expect(pos('ー')).toBeLessThan(pos('キャ'));
  });

  it('a vogal longa tem cartão, que não vira carta de revisão', () => {
    const p = posicaoDoLote('hp');
    const itens = itensDoLote(p);
    expect(itens[0]?.tipo).toBe('Som longo');
    expect(itens[0]?.alvo.t).not.toBe('kana');
    expect(itens.filter((i) => i.alvo.t === 'kana').length).toBe(kanaDoLote(LOTES_DO_MODULO[p]!).length);
  });

  // O exemplo do Kana em imagens (朝 para あ) trazia kanji e kana que a pessoa ainda não tinha visto.
  it('o exemplo de cada kana só usa kana já vistos, sem kanji, e tem voz gravada', () => {
    const manifesto = JSON.parse(readFileSync(join(__dirname, '..', 'public/vozes/manifesto.json'), 'utf8')) as Manifesto;
    let com = 0;
    LOTES_DO_MODULO.forEach((_, p) => {
      const letras = new Set(kanaAte(p).flatMap((k) => [...k.char]));
      for (const i of itensDoLote(p)) {
        if (i.alvo.t !== 'kana' || !i.exemplo) continue;
        com++;
        const kana = i.exemplo.kana ?? '';
        expect(i.exemplo.jp).toBe(kana);
        for (const c of kana) expect(letras.has(c), `${i.grande}: ${kana}`).toBe(true);
        expect(kana, i.grande).toContain(i.grande);
        expect(manifesto.falas[kana]?.[VOZ_PALAVRA], `voz de ${kana}`).toBeTruthy();
        // A voz do cartão fala o exemplo novo, não o antigo.
        expect(i.falas.at(-1)).toMatchObject({ tipo: 'jp', fala: { texto: kana } });
      }
    });
    expect(com).toBeGreaterThanOrEqual(150);
  });

  it('o cartão da vogal longa tem voz gravada em todas as palavras', () => {
    const manifesto = JSON.parse(readFileSync(join(__dirname, '..', 'public/vozes/manifesto.json'), 'utf8')) as Manifesto;
    for (const t of itensDoLote(posicaoDoLote('hp'))[0]!.falas) if (t.tipo === 'jp') expect(manifesto.falas[t.fala.texto]?.[VOZ_PALAVRA], t.fala.texto).toBeTruthy();
  });

  // Nada cobrado antes de ser apresentado, nem como opção errada.
  it('o treino de cada lote só usa kana já apresentados, e toda pergunta tem a certa entre as opções', () => {
    for (let pos = 0; pos < LOTES_DO_MODULO.length; pos++)
      for (const s of [1, 2, 3]) {
        const vistos = kanaAte(pos);
        const chars = new Set(vistos.map((k) => k.char));
        const romajis = new Set(vistos.map((k) => k.romaji));
        for (const p of perguntasDoLote(pos, seededRng(s))) {
          expect(p.opcoes).toContain(p.certa);
          expect(new Set(p.opcoes).size).toBe(p.opcoes.length);
          for (const o of p.opcoes) expect((p.modo === 'ouvir' ? chars : romajis).has(o), `${pos} ${o}`).toBe(true);
        }
      }
  });

  // O aluno do zero acertava por eliminação: cada kana caía uma vez, e no fim sobrava o que faltava.
  it('cada kana do lote cai duas vezes (ouvindo e lendo), nunca seguido, com erradas do próprio lote', () => {
    for (let pos = 0; pos < LOTES_DO_MODULO.length; pos++)
      for (const s of [1, 2, 3]) {
        const ps = perguntasDoLote(pos, seededRng(s));
        const lote = kanaDoLote(LOTES_DO_MODULO[pos]!);
        const ids = new Set(lote.map((k) => k.id));
        for (const k of lote) if (k.fala === k.char) expect(ps.filter((p) => p.kana.id === k.id).map((p) => p.modo).sort(), `${pos} ${k.char}`).toEqual(['ler', 'ouvir']);
        if (lote.length > 1) for (let i = 1; i < ps.length; i++) expect(ps[i]!.kana.id, `${pos}`).not.toBe(ps[i - 1]!.kana.id);
        // Com 4 ou mais kana no lote, as erradas são todas da linha nova.
        if (lote.length >= 4)
          for (const p of ps.filter((x) => x.modo === 'ouvir')) for (const o of p.opcoes) expect(ids.has(lote.find((k) => k.char === o)?.id ?? ''), `${pos} ${o}`).toBe(true);
      }
  });

  it('o exemplo do kana só usa kana que vieram antes dele (あ não tem あお: o お vem depois)', () => {
    for (let pos = 0; pos < LOTES_DO_MODULO.length; pos++) {
      const antes = new Set(pos > 0 ? kanaAte(pos - 1).flatMap((k) => [...k.char]) : []);
      for (const item of itensDoLote(pos)) {
        if (item.alvo.t !== 'kana' || !item.exemplo) continue;
        const ate = kanaDoLote(LOTES_DO_MODULO[pos]!);
        const i = ate.findIndex((k) => k.carta === item.chaves[0]);
        const ok = new Set([...antes, ...ate.slice(0, i + 1).flatMap((k) => [...k.char])]);
        for (const c of item.exemplo.kana ?? '') expect(ok.has(c), `${item.grande}: ${item.exemplo.kana}`).toBe(true);
      }
    }
  });

  it('っ e ー (que não soam sozinhos) nunca caem na pergunta de ouvir', () => {
    for (let pos = 0; pos < LOTES_DO_MODULO.length; pos++)
      for (const p of perguntasDoLote(pos, seededRng(7))) if (p.modo === 'ouvir') expect(p.kana.fala).toBe(p.kana.char);
  });
});

describe('progresso do Módulo 0', () => {
  it('a lição continua do primeiro lote não feito; feita, recomeça do início', async () => {
    const { inicioDaLicao } = await import('../src/curso/modulo0');
    const [l1, l2] = LICOES_KANA as [(typeof LICOES_KANA)[number], (typeof LICOES_KANA)[number]];
    expect(inicioDaLicao(l1, 0)).toBe(0);
    expect(inicioDaLicao(l1, 2)).toBe(2);
    expect(inicioDaLicao(l1, 99)).toBe(0);
    expect(inicioDaLicao(l2, 0)).toBe(l1.lotes.length);
  });

  it('o save guarda os lotes feitos e descarta valor estranho', async () => {
    const { ensureCursoSave } = await import('../src/curso/motor');
    expect(ensureCursoSave({ curso: { modulo0: 4.7, modulo0Ordem: VERSAO_DO_MODULO0 } }).modulo0).toBe(4);
    expect(ensureCursoSave({ curso: { modulo0: 'x' } }).modulo0).toBeUndefined();
  });

  // A ordem dos lotes mudou (os pequenos antes dos combinados): quem fez o módulo na ordem antiga
  // fica com os lotes cujos kana já viu, e nunca pula um kana.
  it('save da ordem antiga: conta só os lotes novos já vistos por inteiro', async () => {
    const { ensureCursoSave } = await import('../src/curso/motor');
    for (let antigo = 0; antigo <= LOTES.length; antigo++) {
      const novo = migrarModulo0(antigo);
      const vistos = new Set(LOTES.slice(0, antigo).flatMap((l) => l.ids));
      for (const l of LOTES_DO_MODULO.slice(0, novo)) for (const id of l.ids) expect(vistos.has(id), `${antigo}: ${id}`).toBe(true);
    }
    expect(migrarModulo0(9)).toBe(9);
    expect(migrarModulo0(LOTES.length)).toBe(LOTES_DO_MODULO.length);
    // No meio dos combinados antigos: volta para o lote dos pequenos.
    expect(migrarModulo0(16)).toBe(posicaoDoLote('hp'));
    const s = ensureCursoSave({ curso: { modulo0: 16 } });
    expect(s.modulo0).toBe(posicaoDoLote('hp'));
    expect(s.modulo0Ordem).toBe(VERSAO_DO_MODULO0);
    expect(ensureCursoSave({ curso: { modulo0: 16, modulo0Ordem: VERSAO_DO_MODULO0 } }).modulo0).toBe(16);
  });
});

// Relatório do aluno do zero: o retorno dizia "Soa como gruda na letra de antes".
describe('retorno da resposta do kana', () => {
  it('kana sem som próprio diz como funciona; os outros, como soam', async () => {
    const { KANA_IMAGENS } = await import('../src/content/kana');
    const { retornoDoKana } = await import('../src/curso/modulo0');
    const ya = KANA_IMAGENS.find((k) => k.char === 'ゃ')!;
    const tsu = KANA_IMAGENS.find((k) => k.char === 'っ')!;
    expect(retornoDoKana(ya, true)).toBe('Isso. Como funciona: gruda na letra de antes e vira uma batida só.');
    expect(retornoDoKana(tsu, false)).toMatch(/^É っ, \(pausa\)\. Como funciona: /);
    for (const k of KANA_IMAGENS) {
      const t = retornoDoKana(k, true);
      expect(t, k.char).not.toMatch(/Soa como|Soa: (gruda|uma pausinha|a vogal)/);
      expect(t, k.char).not.toMatch(/\.\./);
    }
  });
});

// Relatório do aluno do zero: nenhuma palavra inteira para ler, nenhum teste do módulo, nenhuma folha de kana.
const kanaDaLicaoTodos = (l: (typeof LICOES_KANA)[number]) => l.lotes.flatMap((id) => kanaDoLote(LOTES_DO_MODULO[posicaoDoLote(id)]!));

describe('Módulo 0: palavras, teste e folha de escrita', () => {
  it('no fim de cada lição, palavras escritas só com os kana já vistos e com algum desta lição', async () => {
    const { emKanaDoModulo, palavrasDaLicao, palavrasParaLer, PALAVRAS_POR_LICAO } = await import('../src/curso/modulo0');
    const { kanaToRomaji } = await import('../src/core/kana');
    for (const l of LICOES_KANA) {
      const ultimo = Math.max(...l.lotes.map(posicaoDoLote));
      const vistos = new Set(kanaAte(ultimo).map((k) => k.char));
      const novos = new Set(l.lotes.flatMap((id) => kanaDoLote(LOTES_DO_MODULO[posicaoDoLote(id)]!)).map((k) => k.char));
      const ps = palavrasDaLicao(l, seededRng(3));
      expect(ps, l.id).toHaveLength(PALAVRAS_POR_LICAO);
      // Com palavras bastantes, todas treinam um kana da lição; sem, a lição completa com revisão.
      const comNovos = palavrasParaLer(kanaAte(ultimo), l.lotes.flatMap((id) => kanaDoLote(LOTES_DO_MODULO[posicaoDoLote(id)]!))).length;
      for (const p of ps) {
        // Contado kana a kana do módulo (きゃ é um só), não letra a letra.
        const partes = emKanaDoModulo(p.kana)!;
        for (const c of partes) expect(vistos.has(c), `${l.id} ${p.kana}: ${c}`).toBe(true);
        if (comNovos >= 8) expect(partes.some((c) => novos.has(c)), `${l.id} ${p.kana}`).toBe(true);
        expect(p.certa).toBe(kanaToRomaji(p.kana));
        expect(new Set(p.opcoes).size).toBe(3);
        expect(p.opcoes).toContain(p.certa);
        expect(p.pt.startsWith('(')).toBe(false);
      }
    }
  });

  // O aluno do zero, terceira rodada: na lição dos combinados saíam ひとつ e きもの (き contava como
  // きゃ), e na dos sons de fora, レストラン e ドライブ.
  it('o Ler palavras dos combinados e dos sons de fora usa o som da lição', async () => {
    const { emKanaDoModulo, palavrasDaLicao } = await import('../src/curso/modulo0');
    expect(emKanaDoModulo('きゃく')).toEqual(['きゃ', 'く']);
    expect(emKanaDoModulo('ひとつ')).toEqual(['ひ', 'と', 'つ']);
    for (const l of LICOES_KANA.filter((x) => kanaDaLicaoTodos(x).some((k) => [...k.char].length > 1))) {
      const dela = new Set(kanaDaLicaoTodos(l).map((k) => k.char));
      for (let s = 0; s < 5; s++) {
        const ps = palavrasDaLicao(l, seededRng(s));
        const comSom = ps.filter((p) => emKanaDoModulo(p.kana)!.some((c) => dela.has(c)));
        expect(comSom.length, `${l.id}: ${ps.map((p) => p.kana).join(' ')}`).toBeGreaterThanOrEqual(Math.min(ps.length, 2));
      }
    }
  });

  it('toda palavra que pode cair tem gravação na voz de palavra (a voz fala depois da resposta)', async () => {
    const { palavrasParaLer } = await import('../src/curso/modulo0');
    const manifesto = JSON.parse(readFileSync(join(__dirname, '../public/vozes/manifesto.json'), 'utf8')) as Manifesto;
    const todas = palavrasParaLer(kanaAte(LOTES_DO_MODULO.length - 1));
    expect(todas.length).toBeGreaterThan(100);
    const sem = todas.filter((p) => !manifesto.falas[p.kana]?.[VOZ_PALAVRA]).map((p) => p.kana);
    expect(sem).toEqual([]);
  });

  it('o teste do módulo mistura kana de todas as lições e palavras, com 80% para passar', async () => {
    const { testeDoModulo, TESTE_KANA } = await import('../src/curso/modulo0');
    const t = testeDoModulo(seededRng(9));
    expect(t.filter((q) => q.tipo === 'palavra')).toHaveLength(TESTE_KANA.palavras);
    expect(t.filter((q) => q.tipo === 'kana').length).toBeGreaterThanOrEqual(TESTE_KANA.kana - 2);
    expect(TESTE_KANA.passa).toBe(0.8);
    const licoes = new Set(t.flatMap((q) => (q.tipo === 'kana' ? [licaoDaPosicao(LOTES_DO_MODULO.findIndex((l) => l.ids.includes(q.p.kana.id)))?.id] : [])));
    expect(licoes.size).toBeGreaterThan(3);
  });

  it('a melhor nota do teste fica no save, e lixo vira nada', async () => {
    const { ensureCursoSave } = await import('../src/curso/motor');
    expect(ensureCursoSave({ curso: { feitos: {}, testeKana: 0.9 } }).testeKana).toBe(0.9);
    expect(ensureCursoSave({ curso: { feitos: {}, testeKana: 'x' } }).testeKana).toBeUndefined();
    expect(ensureCursoSave({ curso: { feitos: {}, testeKana: 7 } }).testeKana).toBe(1);
  });

});
