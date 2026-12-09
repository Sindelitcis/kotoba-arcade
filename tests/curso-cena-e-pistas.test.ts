// @vitest-environment node
/**
 * Avaliação cega de 08/12/2026, itens 11 e 12:
 * - かさをわすれちゃった no meio da cena da missoshiru, e o convite para o sábado repetido logo
 *   depois do de domingo;
 * - o Tanaka aparecia como estudante e funcionário de empresa nas frases da a1-01, e a Yamada como
 *   professora e funcionária: ele é sempre o professor, e ela, colega de turma;
 * - o título "O professor se apresenta" respondia "O que o Tanaka faz?" na prova da a1-01;
 * - "A Yamada..." ao lado de "A senhora Yamada..." separava as opções de Palavras em uso;
 * - o completar da a1-01 tinha は como resposta em 6 de 6 lacunas.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { seededRng } from '../src/core/rng';
import { dialogoDa, exemplosDaUnidade, usoDa } from '../src/curso/exemplos';
import { certasDa, completarDa } from '../src/curso/exercicios';
import { comTratamentoDa, perguntasDeUso } from '../src/curso/motor';
import { deFrase, montarProva, tituloEntrega } from '../src/curso/prova';
import { frasesDa } from './corpus-do-curso';

const unidade = (id: string) => UNIDADES.find((u) => u.id === id)!;

describe('as cenas fazem sentido', () => {
  it('a cena da missoshiru não fala de guarda-chuva, e o ちゃった é dela', () => {
    const falas = dialogoDa(unidade('a2-12'))!.falas.map((f) => f.jp);
    expect(falas.some((jp) => jp.includes('かさ'))).toBe(false);
    expect(falas.some((jp) => /ちゃった/u.test(jp) && /みそ/u.test(jp))).toBe(true);
  });

  it('o karaokê tem um convite só e a recusa dele, depois a outra data', () => {
    const falas = dialogoDa(unidade('a2-13'))!.falas.map((f) => f.jp);
    const convites = falas.filter((jp) => /行きませんか/u.test(jp));
    expect(convites).toHaveLength(1);
    const recusa = falas.findIndex((jp) => jp.includes('仕事があるんです'));
    const outra = falas.findIndex((jp) => jp.includes('どうですか'));
    expect(falas.findIndex((jp) => /行きませんか/u.test(jp))).toBeLessThan(recusa);
    expect(recusa).toBeLessThan(outra);
  });
});

describe('os papéis fixos', () => {
  const PROFISSOES = '学生|がくせい|かいしゃいん|会社員|いしゃ|医者|てんいん|店員|りゅうがくせい|エンジニア|べんごし|弁護士|けいかん|警官';
  const todas = UNIDADES.flatMap((u) => frasesDa(u));

  it('o Tanaka nunca aparece com outra profissão que não 先生', () => {
    const outra = new RegExp(`たなか(さん|先生)?(は|も)[^。？、]*(${PROFISSOES})(です|だ)`, 'u');
    expect(todas.filter((f) => outra.test(f.e.jp)).map((f) => `${f.u.id} ${f.fonte}: ${f.e.jp}`)).toEqual([]);
  });

  it('a Yamada, colega de turma, não aparece como professora nem como funcionária de empresa', () => {
    const outra = /やまだ(さん)?(は|も)[^。？、]*(先生|せんせい|かいしゃいん|会社員)(です|だ)(?!か)/u;
    expect(todas.filter((f) => outra.test(f.e.jp) && !f.e.jp.endsWith('か？') && !f.e.jp.endsWith('か。')).map((f) => `${f.u.id} ${f.fonte}: ${f.e.jp}`)).toEqual([]);
  });
});

describe('pistas que entregavam a resposta', () => {
  it('o título que responde a pergunta some da prova (a1-01: "O professor se apresenta")', () => {
    expect(tituloEntrega('O professor se apresenta', [{ certa: 'É professor', opcoes: ['É professor', 'É estudante', 'É funcionário de empresa'] }])).toBe(true);
    expect(tituloEntrega('A Kimura e o Suzuki', [{ certa: 'Quarenta', opcoes: ['Quarenta', 'Cinquenta'] }])).toBe(false);
    for (const u of UNIDADES)
      for (const s of ['AAAA', 'BBBB']) {
        const qs = montarProva(u, s).questoes.filter(deFrase).filter((q) => q.texto);
        for (const q of qs) {
          const doTexto = qs.filter((x) => x.texto!.frases === q.texto!.frases);
          expect(tituloEntrega(q.texto!.titulo, doTexto), `${u.id} ${s}: ${q.texto!.titulo}`).toBe(false);
        }
      }
    const a101 = montarProva(unidade('a1-01'), 'AAAA').questoes.filter(deFrase).find((q) => q.texto);
    expect(a101?.texto?.titulo).toBe('');
  });

  it('em Palavras em uso, todas as opções com nome têm o mesmo tratamento', () => {
    expect(comTratamentoDa('A senhora Yamada é japonesa.', 'A Yamada é estudante.')).toBe('A senhora Yamada é estudante.');
    expect(comTratamentoDa('O Suzuki é estudante.', 'O senhor Tanaka é professor.')).toBe('O Tanaka é professor.');
    const misturadas: string[] = [];
    for (const u of UNIDADES.filter((x) => x.nivel === 'A1'))
      for (const q of perguntasDeUso(u, usoDa(u), seededRng(7))) {
        const comNome = q.opcoes.filter((o) => /\b[OoAa] (senhora? )?(Tanaka|Yamada|Suzuki|Kimura|Rafael)\b/u.test(o));
        const com = comNome.filter((o) => /senhora? (Tanaka|Yamada|Suzuki|Kimura|Rafael)/u.test(o));
        if (com.length > 0 && com.length < comNome.length) misturadas.push(`${u.id}: ${q.opcoes.join(' | ')}`);
      }
    expect(misturadas).toEqual([]);
  });

  it('o completar da a1-01 não é só は, e a resposta certa continua a única certa', () => {
    const u = unidade('a1-01');
    for (let s = 0; s < 20; s++) {
      const ls = completarDa(u, seededRng(s));
      const respostas = new Set(ls.map((l) => l.resposta.t));
      expect(respostas.size, `semente ${s}: ${[...respostas].join(' ')}`).toBeGreaterThan(1);
      for (const l of ls) {
        expect(l.opcoes).toContain(l.resposta.t);
        const pt = l.exemplo.pt;
        for (const o of l.opcoes.filter((x) => !certasDa(l).includes(x))) {
          // A errada do fim que a tradução decide: com "não", nunca です; com "?", nunca じゃありません.
          if (/\bnão\b/iu.test(pt) && l.resposta.t !== 'です') expect(o).not.toMatch(/^(じゃ|では)ありません$/u);
          if (pt.includes('?') && l.resposta.t === 'か') expect(o).not.toBe('か');
        }
      }
    }
    expect(exemplosDaUnidade(u).length).toBeGreaterThan(10);
  });
});
