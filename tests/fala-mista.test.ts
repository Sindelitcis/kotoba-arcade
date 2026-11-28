import { describe, expect, it } from 'vitest';
import { trechosDoTextoMisto } from '../src/content/falaMista';
import { KANA_IMAGENS } from '../src/content/kana';
import { falavelEmPt, fichaDe } from '../src/content/aprofundar/fichas';
import { LICOES_KANA } from '../src/curso/modulo0';
import { UNIDADES } from '../src/content/curso';
import { dialogoDa, exemplosDaUnidade, leituraDa, usoDa } from '../src/curso/exemplos';
import type { Trecho } from '../src/core/sequencia';

const JAPONES = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;
const fmt = (ts: Trecho[]) => ts.map((t) => (t.tipo === 'pt' ? `[${t.texto}]` : t.tipo === 'jp' ? `<${t.fala.texto}>` : '')).join(' ');

// O mnemônico com kana (お: "Parece あ...") e a introdução das lições de kana ficavam mudos.
describe('texto com kana no meio vira fala', () => {
  it('o português vai para a voz em português, o kana para a japonesa', () => {
    expect(fmt(trechosDoTextoMisto('Parece あ, mas tem um tracinho voando no canto: "Opa!", caiu o chapéu.'))).toBe(
      '[Parece:] <あ> [mas tem um tracinho voando no canto: "Opa!", caiu o chapéu.]',
    );
  });

  it('o romaji logo depois do kana sai; o romaji que é leitura vira japonês', () => {
    expect(fmt(trechosDoTextoMisto('Olho em japonês é め, "me".'))).toBe('[Olho em japonês é:] <め>');
    expect(fmt(trechosDoTextoMisto('Atenção: し é shi, ち é chi.'))).toBe('[Atenção:] <し> <ち>');
    expect(fmt(trechosDoTextoMisto('Os tracinhos fazem a garganta vibrar: "ka" vira "ga".'))).toBe('[Os tracinhos fazem a garganta vibrar:] <か> [vira:] <が>');
  });

  it('palavra japonesa escrita em romaji é dita em japonês, e o pequeno solto vira o grande "pequeno"', () => {
    expect(fmt(trechosDoTextoMisto('O katakana usa ッ para a pausa.'))).toBe('[O:] <カタカナ> [usa:] <ツ> [pequeno para a pausa.]');
    expect(fmt(trechosDoTextoMisto('O つ pequeno (っ) é uma pausa.'))).toBe('[O:] <つ> [pequeno é uma pausa.]');
  });

  it('todo mnemônico e toda introdução falam, com português que dá para gravar', () => {
    const textos = [...KANA_IMAGENS.map((k) => k.mnemonico), ...LICOES_KANA.map((l) => l.intro)];
    for (const t of textos) {
      const ts = trechosDoTextoMisto(t);
      expect(ts.length, t).toBeGreaterThan(0);
      for (const x of ts) {
        if (x.tipo === 'pt') expect(falavelEmPt(x.texto), `${t} → ${x.texto}`).toBe(true);
        if (x.tipo === 'jp') expect(JAPONES.test(x.fala.texto), t).toBe(true);
      }
    }
  });

  it('o cartão do kana fala o mnemônico, mesmo com kana dentro', () => {
    const o = KANA_IMAGENS.find((k) => k.char === 'お')!;
    const f = fichaDe({ t: 'kana', id: o.id })!;
    expect(f.ouvir.some((t) => t.tipo === 'jp' && t.fala.texto === 'あ')).toBe(true);
  });
});

// "Sim, sou o Rafael. (sem さん: é o próprio nome)" aparecia como opção da escuta, com o comentário junto.
it('nenhuma tradução de frase do curso leva comentário entre parênteses (ele vai em nota)', () => {
  const ruins: string[] = [];
  for (const u of UNIDADES)
    for (const e of [...exemplosDaUnidade(u), ...(leituraDa(u)?.frases ?? []), ...(dialogoDa(u)?.falas ?? []), ...usoDa(u)])
      if (/[()]/.test(e.pt)) ruins.push(`${u.id} ${e.pt}`);
  expect(ruins).toEqual([]);
});
