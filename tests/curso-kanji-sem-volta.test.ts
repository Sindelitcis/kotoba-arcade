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
import { EM_KANA, ESPECIAIS_DO_DIA, grafiaEnsinada, KAN } from './leituras-alinhar';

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
            /^[一-鿿々]+[ぁ-ゖ]*$/u.test(g) &&
            grafiaEnsinada(g, p.kana, f.u.ordem) &&
            // 今日 e 今年 se leem pela palavra, não kanji por kanji: valem depois que entram no vocabulário.
            (!ESPECIAIS_DO_DIA.has(g) || v.has(g)),
        );
        if (gs.length) voltas.push(`${f.u.id} ${f.fonte}: ${p.t} → ${gs[0]} em ${f.e.jp}`);
      });
    }
    expect(voltas).toEqual([]);
  });
});
