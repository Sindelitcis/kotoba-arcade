import { describe, expect, it } from 'vitest';
import { UNIDADES, palavrasDa } from '../src/content/curso';
import type { Unidade } from '../src/content/curso/tipos';
import { dialogoDa, exemplosDaUnidade, leituraDa, usoDa } from '../src/curso/exemplos';
import { frasesDaEscuta } from '../src/curso/partes-novas';
import { grafiasDe } from '../src/curso/grafias';

// Segunda rodada da auditoria dos 5 pilares (04/12/2026): a lista fixa de 15 leituras deixava passar
// 話 como はなし, 運動, 大切, 回す, 開く e outras sem cartão. Aqui cada palavra com kanji (da lista de
// palavras, dos exemplos, do uso, do diálogo, da escuta e da leitura) é alinhada kanji por kanji com a
// leitura dela, e cada leitura precisa de um cartão até a unidade em que aparece.

import { KAN, SEM_CARTAO, ESPECIAIS, ESPECIAIS_DO_DIA, EM_KANA, alinhar, cartoes, hira, variantes } from './leituras-alinhar';

function palavrasComLeitura(u: Unidade): { t: string; kana: string }[] {
  const frases = [...exemplosDaUnidade(u), ...usoDa(u), ...(dialogoDa(u)?.falas ?? []), ...frasesDaEscuta(u), ...(leituraDa(u)?.frases ?? [])];
  return [
    ...palavrasDa(u).map((p) => ({ t: p.jp, kana: p.kana })),
    ...frases.flatMap((f) => (f.pecas ?? []).map((p) => ({ t: p.t, kana: p.kana }))),
  ].filter((x) => KAN.test(x.t) && x.kana);
}

describe('leituras de kanji', () => {
  it('cada kanji, na leitura em que aparece, tem cartão até a unidade (ou está na lista explicada)', () => {
    const faltas = new Set<string>();
    const semAlinhar = new Set<string>();
    for (const u of UNIDADES)
      for (const { t, kana } of palavrasComLeitura(u)) {
        if (ESPECIAIS.has(t)) continue;
        const a = alinhar(t, hira(kana));
        if (!a) {
          semAlinhar.add(`${u.id}: ${t} (${kana})`);
          continue;
        }
        for (const x of a) {
          if (SEM_CARTAO.has(`${x.k}=${x.r}`)) continue;
          const tem = cartoes.some((c) => c.k === x.k && c.ordem <= u.ordem && variantes(c.r).has(x.r));
          if (!tem) faltas.add(`${u.id}: ${x.k} ${x.r} em ${t}`);
        }
      }
    expect([...semAlinhar]).toEqual([]);
    expect([...faltas]).toEqual([]);
  });

  // Terceira rodada (04/12/2026, pilar 1): a lista fixa de 10 palavras deixava 今日 (51 vezes em kana,
  // com a nota prometendo o kanji), 今年, 時々, 下手 e umas 20 do N4 sem nunca aparecer em kanji. Agora
  // vale para toda palavra em kana: se o nível ensina os kanji dela, com as leituras, ela aparece em
  // kanji até o fim do nível.
  it('a palavra vista só em kana aparece com kanji até o fim do nível, quando o nível ensina os kanji e as leituras dela', () => {
    const nivel = (id: string) => id.split('-')[0]!;
    const fim = new Map<string, number>();
    for (const u of UNIDADES) fim.set(nivel(u.id), Math.max(fim.get(nivel(u.id)) ?? 0, u.ordem));
    const vistoEm = new Map<string, number>();
    for (const u of UNIDADES)
      for (const { t } of palavrasComLeitura(u)) if (!vistoEm.has(t)) vistoEm.set(t, u.ordem);
    const ensinada = (g: string, kana: string, ate: number) => {
      if (ESPECIAIS_DO_DIA.has(g)) return [...g].filter((c) => KAN.test(c)).every((c) => cartoes.some((x) => x.k === c && x.ordem <= ate));
      const a = alinhar(g, hira(kana));
      return !!a && a.every((x) => SEM_CARTAO.has(`${x.k}=${x.r}`) || cartoes.some((c) => c.k === x.k && c.ordem <= ate && variantes(c.r).has(x.r)));
    };
    const faltam: string[] = [];
    for (const u of UNIDADES)
      for (const p of palavrasDa(u)) {
        if (KAN.test(p.jp) || !/^[ぁ-ゖー]+$/u.test(p.jp) || EM_KANA.has(p.jp)) continue;
        const ate = fim.get(nivel(u.id))!;
        // Só a grafia toda em kanji, com a terminação em kana (今日, 足りる): 日あたり, あて先 ficam de fora.
        const gs = grafiasDe(p.jp).filter((g) => /^[一-鿿々]+[ぁ-ゖ]*$/u.test(g) && ensinada(g, p.kana, ate));
        if (gs.length && !gs.some((g) => (vistoEm.get(g) ?? Infinity) <= ate)) faltam.push(`${u.id} ${p.jp}: ${gs.join(', ')}`);
      }
    expect(faltam).toEqual([]);
  });
});
