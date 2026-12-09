// @vitest-environment node
/**
 * Avaliação cega de 08/12/2026, itens 1 e 6: na prova da a1-01, たなか先生、こんばんは foi recusado
 * (o modelo é こんばんは、たなか先生), e como era a única frase montada da produção, 96% reprovou. O
 * chamamento troca de lado com o cumprimento; dentro do chamamento, a ordem continua fixa. E a
 * produção da prova tem duas frases montadas, para um erro só não decidir a prova.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { conferirFrase } from '../src/curso/escrever';
import { exemplosDaUnidade } from '../src/curso/exemplos';
import { acertou, corrigir, FRASE_DA_PRODUCAO, montarProva, ordensAceitas, praticaDosErros, vocativoTrocado, type QuestaoDeProducao } from '../src/curso/prova';
import { seededRng } from '../src/core/rng';
import { abrirProva, ensureTentativas, guardarAndamento, provaEmAndamento, VERSAO_DA_PROVA } from '../src/curso/tentativas';

const exemplos = UNIDADES.flatMap(exemplosDaUnidade);
const frase = (jp: string) => {
  const e = exemplos.find((x) => x.jp === jp);
  if (!e) throw new Error(`a frase ${jp} sumiu do curso`);
  return e;
};
const a101 = UNIDADES.find((u) => u.id === 'a1-01')!;

describe('chamamento e cumprimento trocam de lado', () => {
  const comVocativo = exemplos.filter((e) => vocativoTrocado(e));

  it('as frases com chamamento do curso são achadas', () => {
    const jps = comVocativo.map((e) => e.jp);
    for (const jp of ['こんばんは、たなか先生。', 'おやすみなさい、先生。', 'おはようございます、先生。', 'みなさん、さようなら。', 'お母さん、いってきます。'])
      expect(jps).toContain(jp);
  });

  it('toda frase com chamamento aceita as duas ordens no montar e no Escrever', () => {
    for (const e of comVocativo) {
      const [certa, outra] = ordensAceitas(e);
      expect(outra, e.jp).toBeDefined();
      expect(outra).not.toBe(certa);
      expect(conferirFrase(outra!.replace(/ /gu, ''), e), e.jp).not.toBeNull();
      expect(conferirFrase(certa!.replace(/ /gu, ''), e), e.jp).not.toBeNull();
    }
  });

  it('os casos do site: たなか先生、こんばんは e 先生、おやすみなさい', () => {
    expect(ordensAceitas(frase('こんばんは、たなか先生。'))).toContain('たなか 先生 こんばんは');
    expect(ordensAceitas(frase('おやすみなさい、先生。'))).toContain('先生 おやすみなさい');
    expect(conferirFrase('たなかせんせい、こんばんは', frase('こんばんは、たなか先生。'))).not.toBeNull();
  });

  it('ordem errada de verdade continua recusada', () => {
    const e = frase('こんばんは、たなか先生。');
    expect(ordensAceitas(e)).not.toContain('先生 たなか こんばんは');
    expect(ordensAceitas(e)).not.toContain('こんばんは 先生 たなか');
    expect(conferirFrase('せんせいたなか、こんばんは', e)).toBeNull();
    expect(conferirFrase('こんばんは、せんせいたなか', e)).toBeNull();
  });

  it('o que não é chamamento não troca (たなかさん、今日来ないって é recado, não chamado)', () => {
    const recado = exemplos.find((e) => e.jp.startsWith('たなかさん、今日来ない'));
    if (recado) expect(vocativoTrocado(recado)).toBeUndefined();
    expect(vocativoTrocado(frase('はい、ラファエルです。'))).toBeUndefined();
    expect(vocativoTrocado(frase('すみません、ありがとうございます。'))).toBeUndefined();
  });

  it('na prova e na prática do que errou, a outra ordem vale', () => {
    let achou = 0;
    for (let s = 0; s < 300 && achou < 3; s++) {
      const p = montarProva(a101, `V${s}`);
      for (const q of p.questoes) {
        if (q.tipo !== 'montar' || !q.frase || !vocativoTrocado(q.frase)) continue;
        achou++;
        expect(acertou(q, vocativoTrocado(q.frase!))).toBe(true);
      }
    }
    expect(achou).toBeGreaterThan(0);
    const pratica = praticaDosErros(a101, ['g:aisatsu@montar'], seededRng(3)).filter((q): q is QuestaoDeProducao => q.tipo === 'montar');
    for (const q of pratica) if (q.frase && vocativoTrocado(q.frase)) expect(q.aceitas).toContain(vocativoTrocado(q.frase));
  });
});

describe('a produção da prova não depende de uma frase só', () => {
  it('toda prova de unidade tem duas frases montadas', () => {
    for (const u of UNIDADES.filter((x) => !x.revisao))
      for (const s of ['AAAA', 'BBBB']) {
        const montar = montarProva(u, s).questoes.filter((q) => q.secao === 'producao' && q.tipo === 'montar');
        expect(montar.length, `${u.id} ${s}`).toBe(2);
      }
  });

  it('uma frase montada errada com o resto certo não reprova', () => {
    const p = montarProva(a101, 'CCCC');
    let errou = false;
    const respostas = p.questoes.map((q) => {
      if (q.tipo === 'montar' && !errou) {
        errou = true;
        return 'errada';
      }
      return q.tipo === 'montar' || q.tipo === 'ditado' || q.tipo === 'escrever' ? (q as QuestaoDeProducao).aceitas[0] : q.certa;
    });
    const r = corrigir(p, respostas);
    expect(r.motivos).not.toContain(FRASE_DA_PRODUCAO);
    expect(r.aprovada).toBe(true);
  });

  it('as duas frases montadas erradas ainda reprovam', () => {
    const p = montarProva(a101, 'CCCC');
    const respostas = p.questoes.map((q) => (q.tipo === 'montar' ? 'errada' : q.tipo === 'ditado' || q.tipo === 'escrever' ? (q as QuestaoDeProducao).aceitas[0] : q.certa));
    expect(corrigir(p, respostas).motivos).toContain(FRASE_DA_PRODUCAO);
  });
});

describe('prova aberta de antes da mudança do sorteio', () => {
  it('volta com o mesmo código, sem as respostas do sorteio antigo', () => {
    const antiga = { 'a1-01': { errados: [], praticar: false, dia: '2026-12-08', reprovas: 0, emAndamento: { codigo: 'U01-AAAA', respostas: ['x', 'y'], i: 5 } } };
    const t = ensureTentativas({ cursoTentativas: antiga });
    expect(provaEmAndamento(t, 'a1-01')).toEqual({ codigo: 'U01-AAAA', respostas: [], i: 0, versao: VERSAO_DA_PROVA });
  });

  it('a prova aberta nesta versão volta com as respostas', () => {
    const t = ensureTentativas({});
    abrirProva(t, 'a1-01', 'U01-BBBB');
    guardarAndamento(t, 'a1-01', ['a', undefined, 'c'], 2);
    const lida = ensureTentativas({ cursoTentativas: JSON.parse(JSON.stringify(t)) });
    expect(provaEmAndamento(lida, 'a1-01')).toEqual({ codigo: 'U01-BBBB', respostas: ['a', null, 'c'], i: 2, versao: VERSAO_DA_PROVA });
  });
});
