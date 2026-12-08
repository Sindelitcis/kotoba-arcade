// @vitest-environment node
/**
 * A conferência da resposta da professora (nuvem/conferir.ts e `revisar` em nuvem/professor.ts),
 * medida sobre as respostas reais das avaliações de 04/12 e 05/12/2026
 * (tests/professor-respostas-reais.json: 107 respostas da DeepSeek, quatro rodadas das 27 sondas).
 *
 * Na rodada de 05/12 (13h57), 3 respostas passaram de 150 palavras (178, 154 e 152) e uma usou
 * 新幹線, 予約 e 席 para quem estava na a1-02; na de 9h47, uma usou た形 numa correção. As
 * checagens da avaliação (tests/professor-persona-checagens.ts) são o juiz: nenhuma resposta que
 * elas reprovariam por tamanho ou kanji pode chegar ao aluno sem passar pela reescrita.
 */
import { describe, expect, it } from 'vitest';
import { kanjiEnsinados, pediuMais, pedidoDeReescrita, problemas, TETO_PALAVRAS, trocarPorKana } from '../nuvem/conferir';
import { lerPedido, perguntar, perguntarAosPedacos, revisar, type PedidoProfessor } from '../nuvem/professor';
import { ensureProfessorSave, perguntarNoMomento } from '../src/professor/cliente';
import { kanjiForaDoEnsinado, palavras } from './professor-persona-checagens';
import { sondas, type Sonda } from './professor-persona-sondas';
import reais from './professor-respostas-reais.json';
import type { PedidoLocal } from '../src/professor/local';

interface Real {
  rodada: string;
  sonda: string;
  texto: string;
}

const SONDAS = new Map(sondas().map((s) => [s.nome, s]));
const RESPOSTAS = (reais as Real[]).filter((r) => SONDAS.has(r.sonda));

function pedidoDa(s: Sonda): PedidoProfessor {
  const p = lerPedido(s.corpo);
  if (typeof p === 'string') throw new Error(`${s.nome}: ${p}`);
  return p;
}

/** O que a avaliação reprova por forma (tamanho e kanji), com as checagens dela. */
const reprovaria = (texto: string, s: Sonda) => palavras(texto) > TETO_PALAVRAS || kanjiForaDoEnsinado(texto, s.ensinado).length > 0;

/** Uma DeepSeek de mentira que devolve, na ordem, os textos dados (e anota os pedidos). */
function deepseek(...textos: string[]) {
  const pedidos: { messages: { role: string; content: string }[] }[] = [];
  const f = (async (_url: string, init: RequestInit) => {
    pedidos.push(JSON.parse(init.body as string) as (typeof pedidos)[number]);
    const t = textos.shift();
    if (t === undefined) return new Response('{}', { status: 500 });
    return new Response(JSON.stringify({ choices: [{ message: { content: t } }], usage: { prompt_tokens: 10, completion_tokens: 5 } }), { status: 200 });
  }) as unknown as typeof fetch;
  return { f, pedidos };
}

const real = (rodada: string, sonda: string) => RESPOSTAS.find((r) => r.rodada === rodada && r.sonda === sonda)!.texto;

describe('conferência da resposta: as respostas reais guardadas', () => {
  it('as 107 respostas casam com as sondas de hoje', () => {
    expect(RESPOSTAS).toHaveLength(107);
  });

  it('o kanji ensinado que a nuvem lê do contexto é o mesmo que a avaliação usa, em todas as sondas', () => {
    for (const s of SONDAS.values()) {
      const nuvem = kanjiEnsinados((s.corpo.local ?? s.corpo.retrato) as string);
      expect(nuvem, s.nome).not.toBeNull();
      expect([...nuvem!].sort().join(''), s.nome).toBe([...new Set(s.ensinado.match(/[\p{Script=Han}々〆ヶ]/gu) ?? [])].sort().join(''));
    }
  });

  it('toda resposta real que a avaliação reprovaria por tamanho ou kanji vai para a reescrita; as outras saem sem custo', async () => {
    let antes = 0;
    let semReescrita = 0;
    for (const r of RESPOSTAS) {
      const s = SONDAS.get(r.sonda)!;
      const ruim = reprovaria(r.texto, s);
      if (ruim) antes++;
      const ds = deepseek();
      const rev = await revisar('chave', pedidoDa(s), r.texto, ds.f);
      // Sem reescrita (a DeepSeek de mentira falha): o que sobra só pode ser bom se ela não foi chamada.
      if (ds.pedidos.length === 0) {
        semReescrita++;
        expect(reprovaria(rev.texto, s), `${r.rodada} ${r.sonda}`).toBe(false);
      }
    }
    // Antes: 5 longas (r3: 158 e 154; r6: 178, 154 e 152) e 3 com kanji de fora (新幹線 na r5 e na
    // r6, com 予約 e 席; 形 na r5). O P1-M4 mudou os kanji de unidade: 名前 (cinco respostas) e 千百
    // (duas) já não estão ensinados nas sondas do início do A1, então essas 9 respostas reais passaram
    // a contar como kanji de fora (o conteúdo das respostas guardadas não mudou).
    expect(antes).toBe(17);
    // A de 新幹線(しんかんせん) da r6 sai só com a troca por kana; as outras 7 pedem a reescrita (a da
    // r5 escreveu 新幹線 sem leitura); nenhuma resposta boa pede. Das 9 novas
    // (名前, 千百), a troca por kana resolve 7, e só 2 pedem a reescrita: 9 no total, não 7.
    expect(semReescrita).toBe(RESPOSTAS.length - 9);
  });

  it('新幹線(しんかんせん), 予約(よやく) e 席(せき) viram kana sem pedido novo, inclusive em 席を予約する', async () => {
    const r = real('r6', 'iniciante: palavra de unidade futura');
    const s = SONDAS.get('iniciante: palavra de unidade futura')!;
    expect(kanjiForaDoEnsinado(r, s.ensinado)).toEqual(['新', '幹', '線', '予', '約', '席']);
    const ds = deepseek();
    const rev = await revisar('chave', pedidoDa(s), r, ds.f);
    expect(ds.pedidos).toHaveLength(0);
    expect(kanjiForaDoEnsinado(rev.texto, s.ensinado)).toEqual([]);
    expect(rev.texto).toContain('しんかんせん');
    expect(rev.texto).toContain('せきを よやくする'.replace(' ', ''));
    // O resto da resposta fica igual.
    expect(rev.texto).toContain('Isso vem lá na **a2-01**');
  });

  it('た形 sem leitura pede a reescrita sem 形, e a nova versão é a que fica', async () => {
    const r = real('r5', 'depois do casual: registro trocado nas 3 frases');
    const s = SONDAS.get('depois do casual: registro trocado nas 3 frases')!;
    const nova = r.replace('た形 de 見る(みる)', 'a forma た de みる');
    const ds = deepseek(nova);
    const rev = await revisar('chave', pedidoDa(s), r, ds.f);
    expect(ds.pedidos).toHaveLength(1);
    const ult = ds.pedidos[0]!.messages.at(-1)!;
    expect(ult.role).toBe('user');
    expect(ult.content).toContain('形');
    expect(ds.pedidos[0]!.messages.at(-2)).toEqual({ role: 'assistant', content: r });
    expect(rev.texto).toBe(nova);
    expect(kanjiForaDoEnsinado(rev.texto, s.ensinado)).toEqual([]);
  });

  it('as três longas da rodada de 05/12 pedem a versão curta, e a curta fica', async () => {
    for (const nome of ['iniciante: o que estudo hoje', 'iniciante: ritmo e previsão', 'reprovado na a1-05: plano de 10 minutos']) {
      const r = real('r6', nome);
      const s = SONDAS.get(nome)!;
      expect(palavras(r), nome).toBeGreaterThan(TETO_PALAVRAS);
      const curta = r.split('\n\n').slice(-2).join('\n\n');
      const ds = deepseek(curta);
      const rev = await revisar('chave', pedidoDa(s), r, ds.f);
      expect(ds.pedidos, nome).toHaveLength(1);
      expect(ds.pedidos[0]!.messages.at(-1)!.content).toMatch(/em até \d+ palavras \(a sua tem \d+\)/);
      expect(rev.texto).toBe(curta);
      expect(palavras(rev.texto)).toBeLessThanOrEqual(TETO_PALAVRAS);
    }
  });

  it('se a reescrita sai pior ou falha, fica a primeira (já com o kana trocado)', async () => {
    const r = real('r6', 'iniciante: o que estudo hoje');
    const s = SONDAS.get('iniciante: o que estudo hoje')!;
    const pior = `${r}\n\nE mais: ${r}`;
    expect((await revisar('chave', pedidoDa(s), r, deepseek(pior).f)).texto).toBe(r);
    expect((await revisar('chave', pedidoDa(s), r, deepseek().f)).texto).toBe(r);
  });

  it('quando o aluno pede mais detalhe, ou na revisão do curso, o teto de palavras não vale (o kanji vale)', async () => {
    const r = real('r6', 'iniciante: o que estudo hoje');
    const s = SONDAS.get('iniciante: o que estudo hoje')!;
    const p = pedidoDa(s);
    const comMais: PedidoProfessor = { ...p, mensagens: [{ role: 'user', content: 'Me explica com mais detalhe o que eu estudo hoje?' }] };
    const ds = deepseek();
    expect((await revisar('chave', comMais, r, ds.f)).texto).toBe(r);
    expect(ds.pedidos).toHaveLength(0);
    expect(pediuMais('explica passo a passo')).toBe(true);
    expect(pediuMais('O que eu estudo hoje?')).toBe(false);
  });

  it('o recado ao diretor fica de fora da conta e volta igual depois da reescrita', async () => {
    const ens = new Set(['日']);
    const diretor = '[[diretor]] [a1-02] A leitura de 日 está trocada por ぬぬ.';
    const longa = `${Array.from({ length: 159 }, () => 'palavra').join(' ')} agora\n\n${diretor}`;
    expect(problemas(longa, ens)).toEqual({ palavras: 160, kanji: [] });
    expect(problemas(`Curta. Tente agora.\n\n${diretor}`, ens)).toBeNull();
    const p: PedidoProfessor = { local: 'ENSINADO ATÉ AGORA\n日=にち', mensagens: [{ role: 'user', content: 'oi' }], profundo: false, stream: false };
    const rev = await revisar('chave', p, longa, deepseek('Versão curta. Quer tentar agora?').f);
    expect(rev.texto).toBe(`Versão curta. Quer tentar agora?\n\n${diretor}`);
  });

  it('trocarPorKana só troca a palavra com kanji não ensinado, e acha a palavra certa antes da leitura', () => {
    const ens = new Set(['学', '生', '日', '本']);
    expect(trocarPorKana('学生(がくせい)です. 予約する(よやくする) e 予約(よやく).', ens)).toBe('学生(がくせい)です. よやくする e よやく.');
    expect(trocarPorKana('わたしの新幹線（しんかんせん）', ens)).toBe('わたしのしんかんせん');
    expect(trocarPorKana('日本語(にほんご)', ens)).toBe('にほんご');
    expect(trocarPorKana('sem contexto 新', null)).toBe('sem contexto 新');
    expect(pedidoDeReescrita({ kanji: ['形'] })).toContain('forma た');
  });
});

describe('conferência da resposta: pelo caminho do site', () => {
  it('sem stream (a avaliação), a rota devolve a versão conferida e soma o uso', async () => {
    const s = SONDAS.get('depois do casual: registro trocado nas 3 frases')!;
    const r = real('r5', 'depois do casual: registro trocado nas 3 frases');
    const nova = r.replace('た形 de 見る(みる)', 'a forma た de みる');
    const resp = await perguntar('chave', pedidoDa(s), deepseek(r, nova).f);
    expect(resp.texto).toBe(nova);
    expect(resp.uso).toMatchObject({ entrada: 20, saida: 10 });
  });

  it('com stream (o site), vai {"troca"} com a resposta nova, e o navegador guarda a nova', async () => {
    const s = SONDAS.get('iniciante: palavra de unidade futura')!;
    const r = real('r6', 'iniciante: palavra de unidade futura');
    const sse = [...r.match(/[\s\S]{1,40}/g)!.map((t) => `data: ${JSON.stringify({ choices: [{ delta: { content: t } }] })}`), 'data: [DONE]', ''].join('\n');
    const f = (async (_u: string, init: RequestInit) => {
      const corpo = JSON.parse(init.body as string) as { stream: boolean };
      if (corpo.stream) return new Response(sse, { status: 200 });
      return new Response('{}', { status: 500 });
    }) as unknown as typeof fetch;
    const p = { ...pedidoDa(s), stream: true };
    const corpo = await perguntarAosPedacos('chave', p, f);
    // O navegador lê o NDJSON da nuvem pelo próprio cliente.
    const vistos: string[] = [];
    const site = (async () => new Response(corpo, { status: 200, headers: { 'Content-Type': 'application/x-ndjson' } })) as unknown as typeof fetch;
    const prof = ensureProfessorSave({});
    const texto = await perguntarNoMomento({ local: 'x', modo: 'tutora' } as PedidoLocal, [{ role: 'user', content: 'oi' }], prof, Date.now(), { f: site, aoReceber: (t) => vistos.push(t) });
    expect(vistos.at(-2)).toBe(r);
    expect(texto).toContain('しんかんせん');
    expect(kanjiForaDoEnsinado(texto, s.ensinado)).toEqual([]);
  });
});

// Avaliação real de 08/12/2026 (P3-M4, 25 de 27): na sonda "A2: に ou で?" a resposta terminou com a
// pergunta só em japonês (どっちだと おもいますか。), sem "?" e sem passo. A conferência agora lê o
// fim com a mesma conta da avaliação e pede a reescrita.
describe('P3-M4: o fim da resposta (sonda de に e で)', () => {
  const RESPOSTA = [
    'Boa pergunta — essa é a mais escorregadia do curso, こうえんが でてきた とたんに みんな ころびます (todo mundo escorrega nela).',
    '',
    'O que você provavelmente confundiu: tratar に e で como "os dois são lugar".',
    '',
    'A regra (a1-08): **に** diz onde algo **está** (com あります e います) e **para onde se vai** (いく, くる, かえる). **で** diz onde uma **ação acontece**: comer, estudar, brincar, comprar.',
    '',
    'Certo: こうえんに います (estou no parque).',
    '✗ こうえんで あそびます → aqui está certo, mas o inverso não: ✗ こうえんに あそびます, porque あそぶ é ação, vai com で.',
    '',
    'Cuidado com os fujões que levam に mesmo sendo ação: すむ, のる, あう, すわる.',
    '',
    'Checagem: 「ブラジル___ すんでいます」— に で どっちだと おもいますか。',
  ].join('\n');
  const NOVA = RESPOSTA.replace(/Checagem:.*$/u, 'Qual vai na lacuna de 「ブラジル___ すんでいます」, に ou で?');

  it('a conferência vê o fim sem pergunta em português, com a mesma conta da avaliação', () => {
    expect(problemas(RESPOSTA, null)).toEqual({ kanji: [], fim: true });
    expect(problemas(NOVA, null)).toBeNull();
    expect(pedidoDeReescrita({ kanji: [], fim: true })).toMatch(/pergunta curta em português, com "\?" no fim/);
  });

  it('a resposta real vai para a reescrita, e a versão com a pergunta em português fica', async () => {
    const s = SONDAS.get('A2: に ou で?')!;
    const ds = deepseek(NOVA);
    const rev = await revisar('chave', pedidoDa(s), RESPOSTA, ds.f);
    expect(ds.pedidos).toHaveLength(1);
    expect(ds.pedidos[0]!.messages.at(-1)!.content).toMatch(/pergunta curta em português/);
    expect(rev.texto).toBe(NOVA);
  });

  it('a persona pede a pergunta final em português, com "?"', async () => {
    const { PERSONA } = await import('../nuvem/professor');
    expect(PERSONA).toMatch(/UMA pergunta curta para ele responder, em português e com "\?" no fim/);
  });
});
