// @vitest-environment node
/**
 * Quarta rodada da auditoria dos 5 pilares (05/12/2026, pilar 1): 今日 entrou em kanji na a1-17, numa
 * frase, e voltou em kana 29 vezes nas 22 unidades seguintes, inclusive no simulado. O teste anterior
 * pedia "aparece em kanji pelo menos uma vez" e o conteúdo parou nessa uma. Aqui vale para toda peça
 * de toda frase do curso (exemplo, uso, diálogo, escuta, leitura, leitura aplicada, contraste, modelo
 * e simulado): depois que o aluno aprendeu a ler a palavra em kanji, ela não volta para o kana.
 */
import { describe, expect, it } from 'vitest';
import { grafiasDe } from '../src/curso/grafias';
import { vocabularioAte } from '../src/curso/exemplos';
import { corpus } from './corpus-do-curso';
import { UNIDADES, palavrasDa } from '../src/content/curso';
import { cartoes, EM_KANA, ESPECIAIS_DO_DIA, grafiaEnsinada, KAN } from './leituras-alinhar';

/**
 * Peças que ficam em kana mesmo com o kanji ensinado, cada uma com o motivo:
 * - わたし: 私 em kana é tão comum quanto em kanji, em texto de adulto e de livro didático;
 * - いつか "algum dia" não é 五日 (dia 5), e 大へん não é grafia de たいへん;
 * - でんきをつける é 点ける/付ける, não 着ける (vestir).
 */
const FICA_EM_KANA = new Set(['わたし', 'いつか', 'たいへん', 'つける']);

/** Verbo auxiliar depois da forma て (食べてみる, 買っていく, やっておく) se escreve em kana. */
const AUXILIAR = new Set(['みる', '見る', 'いく', '行く', 'くる', '来る', 'おく', 'いる', 'ある', 'しまう', 'あげる', 'くれる', 'もらう']);

describe('a palavra que o aluno já lê em kanji não volta para o kana', () => {
  it('nenhuma peça em kana tem grafia em kanji já ensinada (kanji e leitura com cartão)', () => {
    const voltas: string[] = [];
    for (const f of corpus()) {
      const v = vocabularioAte(f.u.ordem);
      f.e.pecas.forEach((p, i) => {
        if (KAN.test(p.t) || !/^[ぁ-ゖー]+$/u.test(p.t)) return;
        const palavra = p.base ?? p.t;
        if (EM_KANA.has(palavra) || EM_KANA.has(p.t) || FICA_EM_KANA.has(palavra)) return;
        if (AUXILIAR.has(palavra) && /[てで]$/u.test(f.e.pecas[i - 1]?.t ?? '')) return;
        const gs = (p.base ? grafiasDe(p.t, p.base) : grafiasDe(p.t)).filter(
          (g) =>
            /^[おご]?[一-鿿々][一-鿿々ぁ-ゖ]*$/u.test(g) &&
            grafiaEnsinada(g, p.kana, f.u.ordem) &&
            // 今日 e 今年 se leem pela palavra, não kanji por kanji: valem depois que entram no vocabulário.
            (!ESPECIAIS_DO_DIA.has(g) || v.has(g)),
        );
        if (gs.length) voltas.push(`${f.u.id} ${f.fonte}: ${p.t} → ${gs[0]} em ${f.e.jp}`);
      });
    }
    expect(voltas).toEqual([]);
  });

  // Rodada 6 (P1-M1): a peça conjugada (かえりました<かえる, あるいて<あるく, つよく<つよい) passava,
  // porque a forma conjugada não está no dicionário. Agora a grafia vem da base.
  it('nenhuma peça conjugada em kana tem a grafia da base em kanji já ensinada', () => {
    const voltas: string[] = [];
    for (const f of corpus()) {
      f.e.pecas.forEach((p, i) => {
        if (!p.base || p.base === p.t || KAN.test(p.t) || !/^[ぁ-ゖー]+$/u.test(p.t) || !/^[ぁ-ゖー]+$/u.test(p.base)) return;
        if (EM_KANA.has(p.base) || EM_KANA.has(p.t) || FICA_EM_KANA.has(p.base) || p.base in CONJUGADA_EM_KANA) return;
        if (AUXILIAR.has(p.base) && /[てで]$/u.test(f.e.pecas[i - 1]?.t ?? '')) return;
        const gs = grafiasDe(p.base).filter((g) => /^[おご]?[一-鿿々][一-鿿々ぁ-ゖ]*$/u.test(g) && grafiaEnsinada(g, p.base!, f.u.ordem));
        if (gs.length) voltas.push(`${f.u.id} ${f.fonte}: ${p.t} (${p.base} → ${gs[0]}) em ${f.e.jp}`);
      });
    }
    expect(voltas).toEqual([]);
  });
});

/** Bases que ficam em kana mesmo conjugadas, com o motivo: a grafia em kanji é de outra palavra. */
const CONJUGADA_EM_KANA: Readonly<Record<string, string>> = {
  つける: 'ligar a luz é 点ける/付ける, não 着ける (vestir)',
  きる: 'vestir é 着る; 切る (cortar) é outra palavra',
  とまる: 'hospedar-se é 泊まる; 止まる (parar) é outra palavra',
};

/**
 * Palavras em kana cuja grafia com kanji o curso não cobra, cada uma com o motivo. A grafia do JMdict
 * usa um kanji que o curso ensina, mas a palavra se escreve com outro, ou em kana:
 */
const SEM_KANJI: Readonly<Record<string, string>> = {
  たいへん: '大変: 変 não é ensinado (大へん não é grafia)',
  ありがとう: 'escrita em kana',
  え: '絵: o kanji não é ensinado (画 é "pintura" em 映画, outra palavra)',
  つける: 'ligar a luz é 点ける/付ける, não 着ける',
  ちゃわん: '茶碗: 碗 não é ensinado',
  ほかに: '他に: 他 não é ensinado (外に é outro sentido)',
  ひあたり: '日当たり: 当 não é ensinado',
  まにあう: '間に合う: 合 não é ensinado',
  のぼる: 'subir montanha é 登る, kanji que o curso não ensina',
  とりにく: 'o comum é 鶏肉, kanji que o curso não ensina',
  だい: 'o contador aparece em kanji dentro de 一台 (a2-16)',
  おはようございます: 'cumprimento, escrito em kana',
  おかえりなさい: 'cumprimento, escrito em kana',
  うち: '"casa, a minha casa" em kana é o comum (家 se lê いえ no curso)',
  さま: '様: o kanji não é ensinado (方 é outra palavra)',
};

// Quarta rodada (05/12/2026, pilar 1): o teste anterior só cobrava a palavra cujas leituras já tinham
// cartão, e nenhum cartão novo entrou. 時々, 動物園, 水道, 大体, 昼間, 楽しむ, 真ん中 e outras ficaram
// em kana o curso inteiro sem falhar nada. Aqui basta o curso ensinar os kanji (em qualquer leitura):
// a palavra tem de aparecer em kanji até o fim do curso, com o cartão de cada leitura dela.
describe('toda palavra cujos kanji o curso ensina aparece em kanji', () => {
  it('a palavra em kana aparece em kanji até o fim do curso, com cartão de cada leitura', () => {
    const fim = Math.max(...UNIDADES.map((u) => u.ordem));
    const vistas = new Set<string>();
    for (const f of corpus()) for (const p of f.e.pecas) vistas.add(p.t);
    for (const u of UNIDADES) for (const p of palavrasDa(u)) vistas.add(p.jp);
    const vocab = vocabularioAte(fim);
    const kanjiDoCurso = new Set(cartoes.map((c) => c.k));
    const faltam: string[] = [];
    for (const u of UNIDADES)
      for (const p of palavrasDa(u)) {
        if (KAN.test(p.jp) || !/^[ぁ-ゖー]+$/u.test(p.jp) || EM_KANA.has(p.jp) || p.jp in SEM_KANJI) continue;
        const gs = grafiasDe(p.jp).filter((g) => /^[おご]?[一-鿿々][一-鿿々ぁ-ゖ]*$/u.test(g) && [...g].every((c) => !KAN.test(c) || c === '々' || kanjiDoCurso.has(c)));
        if (!gs.length) continue;
        // Leitura especial (今日, 明日): vale a palavra no vocabulário, com a nota que explica.
        const lida = (g: string) => (vocab.has(g) && vocab.get(g)!.kana === p.kana && !!vocab.get(g)!.nota) || grafiaEnsinada(g, p.kana, fim);
        if (!gs.some((g) => vistas.has(g) && lida(g))) faltam.push(`${u.id} ${p.jp}: ${gs.join(', ')}`);
      }
    expect(faltam).toEqual([]);
  });
});
