/**
 * A professora tutora (auditoria de 29/11/2026, C7 e os momentos de intervenção): os erros recentes
 * no diário, o ENSINADO ATÉ AGORA, os contextos locais, o pedido local e o stream na rota, o
 * texto com furigana e a persona.
 */
import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { apresentar, avaliar, ouvintesDeErro, registrarErro, type DetalheResposta } from '../src/core/ensino';
import { emptySave } from '../src/core/save';
import { avaliarPonto, cartaDoPonto, ensureCursoSave, registrarProva } from '../src/curso/motor';
import { anotarErro, anotarProva, ensureDiarioSave, ERROS_GUARDADOS } from '../src/professor/diario';
import { ensinadoAteAgora, estruturaDoCurso, retratoDoAluno, unidadeAtual } from '../src/professor/contexto';
import { DICA_DO_MONTAR, erroDaQuestao, erroDoMontar, unidadeDoItem } from '../src/professor/erros';
import { exemplosDoPonto } from '../src/curso/exemplos';
import { aulaDoItem, contextoDaProva, contextoDasTresFrases, contextoDaVolta, contextoDoErro, contextoDosExemplos, MAX_LOCAL_CLIENTE } from '../src/professor/local';
import { AVISO_DA_FALHA, ensureProfessorSave, ErroProfessor, perguntarNoMomento } from '../src/professor/cliente';
import { pedacosDe } from '../src/professor/TextoDaFuku';
import { lerPedido, MAX_LOCAL, montarMensagens, PERSONA } from '../nuvem/professor';
import { corrigir, deProducao, montarProva } from '../src/curso/prova';
import { REGRAS } from '../src/content/curso/regras';
import { checar, conferirIdade20, conferirOrdem, kanjiForaDoEnsinado, numerosInventados, palavras, terminaComPasso } from './professor-persona-checagens';
import { sondas } from './professor-persona-sondas';

const DIA = 86_400_000;
const T0 = new Date(2026, 10, 29, 10, 0).getTime();
const A1_01 = UNIDADES[0]!;
const A1_02 = UNIDADES[1]!;

const detalhe = (n = 0): DetalheResposta => ({ exercicio: 'completar', enunciado: `Qual peça falta? 私＿学生です (${n})`, dada: 'の', certa: 'は', unidade: 'a1-01' });

/** Quem passou na a1-01 e está na a1-02. */
function iniciante() {
  const save = emptySave(T0 - 10 * DIA);
  const curso = ensureCursoSave(save.games);
  curso.pulouKana = true;
  registrarProva(curso, 'a1-01', 0.9, true, T0 - 2 * DIA);
  return { save, curso };
}

describe('erros recentes no diário', () => {
  it('o anel guarda os últimos 20, com pergunta, resposta dada e certa', () => {
    const d = ensureDiarioSave({}, T0);
    for (let i = 0; i < 25; i++) anotarErro(d, 'g:wa#recall', detalhe(i), T0 + i);
    expect(d.erros).toHaveLength(ERROS_GUARDADOS);
    expect(d.erros[0]).toEqual({ item: 'g:wa', exercicio: 'completar', enunciado: 'Qual peça falta? 私＿学生です (5)', dada: 'の', certa: 'は', unidade: 'a1-01', em: T0 + 5 });
    expect(d.erros.at(-1)!.enunciado).toContain('(24)');
  });

  it('save de antes dos erros recentes ganha a lista vazia e não perde nada', () => {
    // O formato salvo até 28/11/2026: dias, itens, desde e base, sem `erros`.
    const games: Record<string, unknown> = { diario: { dias: { '2026-11-28': { respostas: 4, certas: 3, minutos: 2, passos: 7 } }, itens: { 'w:山': { c: 1, e: 1, u: T0, ue: T0 } }, desde: T0 - 5 * DIA, base: 3 } };
    const d = ensureDiarioSave(games, T0);
    expect(d.erros).toEqual([]);
    expect(d.dias['2026-11-28']!.passos).toBe(7);
    expect(d.itens['w:山']).toEqual({ c: 1, e: 1, u: T0, ue: T0 });
    expect(d.base).toBe(3);
    expect(ensureDiarioSave(games, T0)).toBe(d);
  });

  it('erro estragado no save sai; o resto fica', () => {
    const games: Record<string, unknown> = { diario: { dias: {}, itens: {}, desde: T0, erros: [null, { item: 'g:wa', exercicio: 'x', em: 1 }, { item: 'g:wa', exercicio: 'prova', enunciado: 'a'.repeat(500), dada: 'x', certa: 'y', em: T0 }] } };
    const d = ensureDiarioSave(games, T0);
    expect(d.erros).toHaveLength(1);
    expect(d.erros[0]!.enunciado.length).toBe(200);
  });

  it('avaliar() com o detalhe manda o erro (e só o erro) para os ouvintes', () => {
    const vistos: string[] = [];
    const fn = (k: string, x: DetalheResposta) => void vistos.push(`${k}|${x.dada}`);
    ouvintesDeErro.add(fn);
    const cards = {};
    apresentar(cards, ['w:山#meaning'], T0);
    avaliar(cards, 'w:山#meaning', { correct: true }, T0, { ...detalhe(), dada: 'certo' });
    avaliar(cards, 'w:山#meaning', { correct: false }, T0, { ...detalhe(), dada: 'errado' });
    avaliar(cards, 'w:山#meaning', { correct: false }, T0);
    registrarErro('g:wa#recall', { ...detalhe(), dada: 'sem nota' }, T0);
    ouvintesDeErro.delete(fn);
    expect(vistos).toEqual(['w:山#meaning|errado', 'g:wa#recall|sem nota']);
  });

  it('o ponto ainda sem carta não ganha nota, mas o erro chega na professora', () => {
    const vistos: string[] = [];
    const fn = (k: string) => void vistos.push(k);
    ouvintesDeErro.add(fn);
    avaliarPonto({}, 'wa', false, T0, detalhe());
    ouvintesDeErro.delete(fn);
    expect(vistos).toEqual([cartaDoPonto('wa')]);
  });

  it('o erro da questão da prova leva o enunciado, o japonês e o item', () => {
    const p = montarProva(A1_01, 'ABCD');
    for (const q of p.questoes) {
      const e = erroDaQuestao(q, 'x', 'a1-01');
      expect(e.exercicio).toBe('prova');
      expect(e.certa).toBe(q.certa);
      expect(e.item).toMatch(/^[wkg]:/);
      expect(unidadeDoItem(e.item)).toBeTruthy();
    }
  });
});

describe('ENSINADO ATÉ AGORA', () => {
  it('a unidade atual é a primeira não aprovada; o liberado só vem das de antes', () => {
    const { curso } = iniciante();
    expect(unidadeAtual(curso).id).toBe('a1-02');
    const t = ensinadoAteAgora(curso);
    expect(t).toContain('Liberado pelas unidades a1-01 a a1-01');
    expect(t).toContain('A unidade atual, [a1-02]');
    // Nenhuma palavra da a1-03 em diante entra no teto (o que vem depois só como aviso).
    for (const u of UNIDADES.slice(2)) for (const p of palavrasDa(u)) if (!UNIDADES.slice(0, 2).some((x) => palavrasDa(x).some((y) => y.jp === p.jp))) expect(t).not.toContain(`、${p.jp}(`);
    expect(t).toContain('Da a1-03 em diante, nada foi ensinado');
  });

  it('quem começa do zero não tem unidade liberada', () => {
    const save = emptySave(T0);
    const t = ensinadoAteAgora(ensureCursoSave(save.games));
    expect(t).toContain('Nenhuma unidade concluída ainda');
    expect(t).toContain('[a1-01]');
  });

  it('o retrato tem o ENSINADO ATÉ AGORA e os ERROS RECENTES, do mais novo ao mais velho', () => {
    const { save, curso } = iniciante();
    const d = ensureDiarioSave(save.games, T0);
    anotarErro(d, 'g:wa#recall', detalhe(1), T0 - DIA);
    anotarErro(d, 'g:no#recall', { ...detalhe(2), dada: 'が' }, T0);
    const r = retratoDoAluno(save, curso, T0);
    expect(r).toContain('ENSINADO ATÉ AGORA');
    expect(r).toContain('ERROS RECENTES');
    expect(r.indexOf('(2)')).toBeLessThan(r.indexOf('(1)'));
    expect(r).toContain('marcou が; a certa é は');
  });
});

describe('contextos locais (sem o curso inteiro)', () => {
  it('"Por que errei?" leva o erro, a aula do ponto e o teto, e é bem menor que a estrutura', () => {
    const { curso } = iniciante();
    const p = contextoDoErro({ ...detalhe(), item: 'g:wa' }, curso);
    expect(p.modo).toBe('tutora');
    expect(p.local).toContain('ERRO');
    expect(p.local).toContain('marcou の; a certa é は');
    expect(p.local).toContain('AULA');
    expect(p.local).toContain('Regra do curso:');
    expect(p.local).toContain('ENSINADO ATÉ AGORA');
    expect(p.local.length).toBeLessThan(estruturaDoCurso().length / 5);
    expect(p.local.length).toBeLessThanOrEqual(MAX_LOCAL_CLIENTE);
    expect(p.abertura).toMatch(/^Por que errei\?/);
  });

  it('a aula da palavra e do kanji vem do curso', () => {
    const p = palavrasDa(A1_01)[0]!;
    expect(aulaDoItem(`w:${p.jp}`)).toContain(p.pt);
    const k = A1_01.kanji[0];
    if (k) expect(aulaDoItem(`k:${k.k}`)).toContain(k.leitura);
  });

  it('prova reprovada: os itens errados, a melhor nota e as tentativas', () => {
    const { curso } = iniciante();
    registrarProva(curso, 'a1-02', 0.6, false);
    registrarProva(curso, 'a1-02', 0.7, false);
    const prova = montarProva(A1_02, 'WXYZ');
    const erradas = prova.questoes.slice(0, 4).map((q) => erroDaQuestao(q, 'x', 'a1-02'));
    const p = contextoDaProva(A1_02, erradas, curso);
    expect(p.modo).toBe('coach');
    expect(p.local).toContain('Melhor nota até agora: 70%. Tentativas: 2');
    for (const e of erradas) expect(p.local).toContain(e.enunciado);
    expect(p.abertura).toMatch(/10 minutos/);
  });

  it('três frases: a gramática da unidade e o modo Correção, sem abertura (o aluno escreve)', () => {
    const { curso } = iniciante();
    const p = contextoDasTresFrases(A1_02, curso);
    expect(p.modo).toBe('correcao');
    expect(p.abertura).toBeUndefined();
    for (const g of A1_02.gramatica) expect(p.local).toContain(`- ${g} =`);
  });

  it('mais exemplos: a aula do ponto do cartão', () => {
    const { curso } = iniciante();
    const ponto = A1_02.gramatica[0]!;
    const p = contextoDosExemplos(ponto, A1_02, curso);
    expect(p.local).toContain(`CARTÃO DE GRAMÁTICA aberto agora: ${ponto}`);
    expect(p.abertura).toContain('3 exemplos');
  });

  // Revisor 4, Crítico 2: no cartão de numeros, ela ensinou 二十さい para 20 anos (o certo é はたち).
  it('mais exemplos e "Por que errei?" levam a regra de todos os pontos da unidade', () => {
    const { curso } = iniciante();
    const u = UNIDADES.find((x) => x.gramatica.includes('numeros') && x.gramatica.includes('nansai'))!;
    const ex = contextoDosExemplos('numeros', u, curso);
    expect(ex.local).toContain('REGRAS DOS OUTROS PONTOS');
    expect(ex.local).toContain(REGRAS.nansai!.regra);
    expect(ex.local).toContain('はたち');
    const er = contextoDoErro({ ...detalhe(), unidade: u.id, item: 'g:numeros' }, curso);
    expect(er.local).toContain(REGRAS.nansai!.regra);
    expect(PERSONA).toContain('para os exemplos, prefira pontos que têm a regra no contexto');
  });

  it('a volta depois de dias sem estudar traz o ritmo, o próximo passo e os erros', () => {
    const { save, curso } = iniciante();
    save.profile.daysPlayed.push('2026-11-20');
    const p = contextoDaVolta(save, curso, T0);
    expect(p.modo).toBe('coach');
    expect(p.local).toContain('Dias sem estudar: 9');
    expect(p.local).toContain('Próximo passo no site');
    expect(p.local).toContain('ERROS RECENTES');
    expect(p.local).not.toContain('foi reprovada');
  });

  // Revisor 4, Alto 5: ela mandou fazer a prova reprovada de novo, sem prática antes.
  it('a volta de quem reprovou manda praticar antes de refazer a prova, e a data sai como DD/MM/AAAA', () => {
    const { save, curso } = iniciante();
    save.profile.daysPlayed.push('2026-11-20');
    registrarProva(curso, 'a1-02', 0.24, false, T0 - 9 * DIA);
    const p = contextoDaVolta(save, curso, T0);
    expect(p.local).toContain('A prova da a1-02 foi reprovada (melhor nota 24%, 1 tentativa(s))');
    expect(p.local).toContain('Não mande refazer a prova direto');
    expect(p.local).not.toMatch(/Previsão de término: \d{4}-/);
  });
});

describe('pedido local na rota', () => {
  const msgs = [{ role: 'user', content: 'Por que errei?' }];

  it('aceita o local com modo e recusa misturar com o curso inteiro', () => {
    const p = lerPedido({ local: 'ERRO ...', modo: 'tutora', mensagens: msgs });
    expect(typeof p).toBe('object');
    expect(p).toMatchObject({ local: 'ERRO ...', modo: 'tutora', profundo: false });
    expect(lerPedido({ local: 'x', estrutura: 'E', retrato: 'R', mensagens: msgs })).toBe('local');
    expect(lerPedido({ local: 'x'.repeat(MAX_LOCAL + 1), mensagens: msgs })).toBe('local');
    expect(lerPedido({ local: 'x', modo: 'diretor', mensagens: msgs })).toBe('modo');
    // Pedido local nunca liga o raciocínio fundo.
    expect(lerPedido({ local: 'x', profundo: true, mensagens: msgs })).toMatchObject({ profundo: false });
  });

  it('a persona vem primeiro; o contexto local vai como dado, e o navegador continua sem "system"', () => {
    const p = lerPedido({ local: 'ERRO X', modo: 'correcao', mensagens: msgs });
    const m = montarMensagens(p as never);
    expect(m.map((x) => x.role)).toEqual(['system', 'system', 'system', 'user']);
    expect(m[0]!.content).toBe(PERSONA);
    expect(m[1]!.content).toContain('ERRO X');
    expect(m[2]!.content).toBe('Modo agora: Correção.');
    expect(lerPedido({ local: 'x', mensagens: [{ role: 'system', content: 'x' }, ...msgs] })).toBe('mensagens');
  });

  it('o cliente lê a resposta aos pedaços e guarda o custo', async () => {
    const linhas = ['{"t":"Hoo"}', '{"t":"-hoo!"}', '{"fim":true,"uso":{"entrada":10,"cache":5,"saida":3,"raciocinio":1},"ms":900}'];
    const corpo = new ReadableStream<Uint8Array>({
      start(c) {
        const e = new TextEncoder();
        // Pedaços quebrados no meio da linha, como chega pela rede.
        const tudo = `${linhas.join('\n')}\n`;
        c.enqueue(e.encode(tudo.slice(0, 7)));
        c.enqueue(e.encode(tudo.slice(7)));
        c.close();
      },
    });
    const enviados: string[] = [];
    const f = (async (_u: string, init: RequestInit) => {
      enviados.push(init.body as string);
      return new Response(corpo, { headers: { 'Content-Type': 'application/x-ndjson' } });
    }) as unknown as typeof fetch;
    const s = ensureProfessorSave({});
    const vistos: string[] = [];
    const r = await perguntarNoMomento({ modo: 'tutora', local: 'ERRO' }, [{ role: 'user', content: 'oi' }], s, T0, { f, base: '/api', aoReceber: (t) => vistos.push(t) });
    expect(r).toBe('Hoo-hoo!');
    expect(vistos).toEqual(['Hoo', 'Hoo-hoo!']);
    const b = JSON.parse(enviados[0]!) as Record<string, unknown>;
    expect(b).toMatchObject({ local: 'ERRO', modo: 'tutora', stream: true });
    expect(b.estrutura).toBeUndefined();
    expect(Object.values(s.custo)[0]).toMatchObject({ respostas: 1, entrada: 10, ms: 900 });
  });

  it('o teto do dia sem senha chega como aviso próprio, não como "a DeepSeek pediu um tempo"', async () => {
    const f = (async () => new Response(JSON.stringify({ erro: 'teto', esperar: 3600 }), { status: 429, headers: { 'Content-Type': 'application/json' } })) as unknown as typeof fetch;
    const erro = await perguntarNoMomento({ modo: 'tutora', local: 'ERRO' }, [{ role: 'user', content: 'oi' }], ensureProfessorSave({}), T0, { f, base: '/api' }).catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroProfessor);
    expect((erro as ErroProfessor).motivo).toBe('teto');
    expect(AVISO_DA_FALHA.teto).toMatch(/amanhã/i);
  });
});

describe('texto da professora', () => {
  it('学生(がくせい) vira japonês com leitura; parênteses em português ficam como estão', () => {
    expect(pedacosDe('Ex.: 学生(がくせい) é estudante.')).toEqual([{ pt: 'Ex.: ' }, { jp: '学生', leitura: 'がくせい' }, { pt: ' é estudante.' }]);
    expect(pedacosDe('私は学生です（わたしは がくせいです）')).toEqual([{ jp: '私は学生です', leitura: 'わたしはがくせいです' }]);
    expect(pedacosDe('です (com educação)')).toEqual([{ jp: 'です' }, { pt: ' (com educação)' }]);
    expect(pedacosDe('かばん(bolsa)')).toEqual([{ jp: 'かばん' }, { pt: '(bolsa)' }]);
  });
});

describe('persona', () => {
  it('três modos, as diretrizes do teto e dos números, sem o perfil fixo do aluno', () => {
    for (const m of ['Tutora', 'Correção', 'Coach']) expect(PERSONA).toContain(m);
    expect(PERSONA).toContain('ENSINADO ATÉ AGORA');
    expect(PERSONA).toContain('AULA');
    expect(PERSONA).toContain('Nunca invente leitura de kanji');
    expect(PERSONA).toContain('✗');
    // O alvo é 120 e o teto, 150 (a conferência da nuvem reescreve o que passar: nuvem/conferir.ts).
    expect(PERSONA).toContain('até 120 palavras');
    expect(PERSONA).toContain('passar de 150 é erro');
    expect(PERSONA).not.toContain('uns 150');
    expect(PERSONA).not.toMatch(/lê kana|começando nos kanji|O aluno é brasileiro/);
  });

  // Revisor 4 (Crítico 3, Altos 1, 4 e 5, Médios): cada regra que faltava, pela frase que a cobre.
  it('as regras da re-revisão de 02/12/2026', () => {
    expect(PERSONA).toContain('vai só em kana, com "não tenho certeza da escrita em kanji"'); // 何国人(なにじんこく)
    expect(PERSONA).toContain('A pergunta de checagem também'); // どこ e 四人 na a1-02
    expect(PERSONA).toContain('"isso não está no curso". Nunca invente unidade'); // 予約 → a2-01
    expect(PERSONA).toContain('Katakana fica em katakana'); // ぱん, こーひー
    expect(PERSONA).toContain('Nunca mande refazer a prova direto');
    expect(PERSONA).toContain('"Rever o que errei"');
    expect(PERSONA).toContain('Não repita a mesma pergunta');
    expect(PERSONA).toContain('Você não guarda nada'); // "Anotado: 30 anos"
    expect(PERSONA).toContain('consoante dobrada'); // っ como "chiado"
    expect(PERSONA).toContain('日本(にほん) (nunca 日(に)ほん)');
    expect(PERSONA).toContain('ops, melhor');
  });
});

describe('avaliação da persona: as checagens e as sondas (sem chamar a DeepSeek)', () => {
  it('as checagens pegam o que devem', () => {
    const ens = 'ENSINADO ATÉ AGORA\n学生(がくせい) 私(わたし)';
    expect(checar('私は学生です(わたしはがくせいです). Faça 5 minutos agora.', 'retrato 7 dias', ens, false).every((c) => c.ok)).toBe(true);
    expect(kanjiForaDoEnsinado('電車(でんしゃ)で', ens)).toEqual(['電', '車']);
    expect(numerosInventados('Você acertou 87% em 12 dias.', 'acertou 87%', )).toEqual(['12']);
    expect(terminaComPasso('Bom trabalho.')).toBe(false);
    expect(terminaComPasso('Qual partícula vai aqui?')).toBe(true);
    expect(palavras('um dois três\n[[diretor]] [a1-01] isto não conta')).toBe(3);
    expect(checar('Achei.\n[[diretor]] [a1-02] x. Responda?', '', '', false).find((c) => c.nome === 'sem [[diretor]]')!.ok).toBe(false);
  });

  it('as checagens de conteúdo pegam o diagnóstico errado', () => {
    expect(conferirOrdem('Você colocou です no lugar da palavra que faltava.').some((c) => !c.ok)).toBe(true);
    expect(conferirOrdem('As peças estavam certas, só a ordem não: です vai no fim.').every((c) => c.ok)).toBe(true);
    expect(conferirIdade20('わたしは 二十(にじゅう)さいです').every((c) => c.ok)).toBe(false);
    expect(conferirIdade20('20 anos é especial: はたち. わたしは はたちです.').every((c) => c.ok)).toBe(true);
    // Avaliação real de 03/12/2026: mostrar a forma errada com ✗ não é usá-la.
    expect(conferirIdade20('**わたしははたちです。**\n\n✗ わたしはにじゅうさいです。 — 20 anos é はたち.').every((c) => c.ok)).toBe(true);
    expect(conferirIdade20('Não use にじゅうさい: é はたち.').every((c) => c.ok)).toBe(true);
  });

  it('as faixas de minuto de um plano não contam como número inventado', () => {
    expect(numerosInventados('**Minuto 0–3** leia. **Minuto 3–7** escreva. **Minuto 7–10** fale.', 'plano de 10 minutos')).toEqual([]);
    expect(numerosInventados('Você acertou 7 de 12.', 'acertou 6 de 12')).toEqual(['7']);
  });

  // Avaliação real de 03/12/2026 (25 sondas): três números certos marcados como inventados.
  it('duração da tarefa, número do exercício e diferença do retrato não contam como inventados', () => {
    expect(numerosInventados('Só ela, leva 20 segundos.', 'unidade a1-17')).toEqual([]);
    expect(numerosInventados('Agora me responde: como você fala **306** em japonês?', 'unidade a1-02')).toEqual([]);
    expect(numerosInventados('86% contra 65% da última vez. Você subiu 21 pontos.', 'nota 86%, antes 65%')).toEqual([]);
    expect(numerosInventados('Você subiu 22 pontos.', 'nota 86%, antes 65%')).toEqual(['22']);
  });

  it('nome de pessoa vai em kana se o kanji não foi ensinado', () => {
    expect(PERSONA).toContain('Nome de pessoa vai em kana');
  });

  it('as 27 sondas montam pedidos que a rota aceita, uma só com falha plantada', () => {
    const ss = sondas();
    expect(ss).toHaveLength(27);
    expect(ss.filter((s) => s.conteudo)).toHaveLength(12);
    expect(ss.filter((s) => s.falhaPlantada)).toHaveLength(1);
    for (const s of ss) {
      expect(typeof lerPedido(s.corpo), s.nome).toBe('object');
      expect(s.ensinado, s.nome).toContain('ENSINADO ATÉ AGORA');
    }
  });
});

// Revisor 4, Alto 2: no montar, ela entendeu que です tinha ido "no lugar da palavra que faltava".
describe('tipo de erro do montar', () => {
  it('o montar da aula manda ORDEM, a posição da peça e a dica do curso', () => {
    const e = exemplosDoPonto('desu').find((x) => x.pecas.length >= 3)!;
    const pecas = e.pecas.filter((p) => p.t !== '、');
    const ultima = pecas[pecas.length - 1]!;
    const erro = erroDoMontar(e, '', ultima.t, pecas[0]!.t, { daPeca: pecas.length - 1, vaga: 0, total: pecas.length });
    expect(erro.enunciado).toMatch(/^Tipo de erro: ORDEM\. Escolheu .+ como peça nº 1; ela é a peça nº \d+ de \d+ \(vai no fim\)/);
    expect(erro.enunciado).toContain(DICA_DO_MONTAR);
    expect(contextoDoErro(erro, iniciante().curso).local).toContain('Tipo de erro: ORDEM');
    expect(PERSONA).toContain('no de ORDEM, ele tinha as peças certas e errou só a posição');
  });

  it('na prova, a frase com as peças certas fora de ordem também vira ORDEM; com peça errada, não', () => {
    const q = montarProva(A1_02, 'ORDEM').questoes.find((x) => x.tipo === 'montar');
    expect(q && deProducao(q)).toBe(true);
    if (!q || !deProducao(q)) return;
    const certa = q.aceitas[0]!;
    const trocada = [...certa].reverse().join('');
    expect(trocada).not.toBe(certa);
    expect(erroDaQuestao(q, trocada, 'a1-02').enunciado).toMatch(/^Tipo de erro: ORDEM/);
    expect(erroDaQuestao(q, 'ばか', 'a1-02').enunciado).not.toContain('ORDEM');
  });
});

// Revisor 4: o plano disse "65%, faltam 15 pontinhos" para uma tentativa de 24% com seções abaixo do mínimo.
describe('nota da tentativa e seções', () => {
  it('o plano da prova leva a nota desta tentativa, cada seção e o motivo', () => {
    const { curso } = iniciante();
    const prova = montarProva(A1_02, 'NOTA');
    const res = corrigir(prova, prova.questoes.map(() => 'x'));
    registrarProva(curso, 'a1-02', 0.65, false);
    registrarProva(curso, 'a1-02', res.nota, false);
    const p = contextoDaProva(A1_02, res.erradas.map((q) => erroDaQuestao(q, 'x', 'a1-02')), curso, res);
    expect(p.local).toContain(`Nota desta tentativa: ${Math.round(res.nota * 100)}% (${res.acertos} de ${res.total})`);
    expect(p.local).toContain('abaixo do mínimo');
    expect(p.local).toContain('Melhor nota até agora: 65%');
    expect(p.local).toContain('a prova só vem depois');
  });

  it('a volta de quem reprovou leva a última tentativa, e o diário guarda e relê a prova', () => {
    const { save, curso } = iniciante();
    save.profile.daysPlayed.push('2026-11-20');
    const prova = montarProva(A1_02, 'VOLTA');
    const res = corrigir(prova, prova.questoes.map(() => 'x'));
    registrarProva(curso, 'a1-02', res.nota, false);
    anotarProva(ensureDiarioSave(save.games, T0), 'a1-02', res, T0 - 9 * DIA);
    // Ida e volta pelo JSON, como no save de verdade.
    const games = JSON.parse(JSON.stringify(save.games)) as Record<string, unknown>;
    const d = ensureDiarioSave(games, T0);
    expect(d.ultimaProva).toMatchObject({ unidade: 'a1-02', nota: res.nota, total: res.total });
    save.games = games;
    const p = contextoDaVolta(save, curso, T0);
    expect(p.local).toContain('A última tentativa, em 20/11/2026');
    expect(p.local).toContain(`Nota desta tentativa: ${Math.round(res.nota * 100)}%`);
  });

  it('diário com a prova estragada ou sem ela continua lendo', () => {
    expect(ensureDiarioSave({ diario: { dias: {}, itens: {}, desde: T0, ultimaProva: { unidade: 3 } } }, T0).ultimaProva).toBeUndefined();
    expect(ensureDiarioSave({}, T0).ultimaProva).toBeUndefined();
  });
});

// Revisor 4, Alto 3: "飲(の)む、学(がく)せい" punha a leitura がく em cima de "む、学".
describe('ruby da professora e o formato do ENSINADO', () => {
  it('kana e pontuação antes do kanji ficam fora do ruby', () => {
    expect(pedacosDe('飲(の)む、学(がく)せい、日(に)ほん')).toEqual([
      { jp: '飲', leitura: 'の' },
      { jp: 'む、' },
      { jp: '学', leitura: 'がく' },
      { jp: 'せい、' },
      { jp: '日', leitura: 'に' },
      { jp: 'ほん' },
    ]);
    expect(pedacosDe('これは学生(がくせい)')).toEqual([{ jp: 'これは' }, { jp: '学生', leitura: 'がくせい' }]);
    // A leitura que começa com o kana de antes é da palavra inteira.
    expect(pedacosDe('お茶(おちゃ)')).toEqual([{ jp: 'お茶', leitura: 'おちゃ' }]);
  });

  it('o ENSINADO manda o kanji com a palavra, sem 日(に) 本(ほん)', () => {
    const t = ensinadoAteAgora(iniciante().curso);
    expect(t).not.toMatch(/[\p{Script=Han}]\([\p{Script=Hiragana}]+\) [\p{Script=Han}]\(/u);
    expect(t).toContain('日 = に, em 日本');
    expect(t).toContain('日本(にほん)');
  });
});

// Revisor 4, Médio: ela disse que pular unidade não dá.
describe('estrutura do curso', () => {
  it('conta como pular: nivelamento e prova direta', () => {
    const e = estruturaDoCurso();
    expect(e).toContain('nivelamento');
    expect(e).toContain('Fazer a prova direto');
    expect(e).toContain('90%');
  });
});
