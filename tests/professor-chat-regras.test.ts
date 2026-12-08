/**
 * A conversa livre (tecla F) com as regras do curso (auditoria de 03/12/2026, pilar 3, L5): antes ela
 * recebia só o nome dos pontos e explicava は e が com as palavras dela.
 */
import respostasReais from './professor-respostas-reais.json';
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { REGRAS } from '../src/content/curso/regras';
import { emptySave } from '../src/core/save';
import { blocosDa, ensureCursoSave, registrarProva } from '../src/curso/motor';
import { MAX_RETRATO_CLIENTE, retratoParaOChat } from '../src/professor/contexto';
import { pontosDaPergunta, TITULO_REGRAS } from '../src/professor/pontos';
import { ensureProfessorSave, perguntarAoProfessor } from '../src/professor/cliente';
import { lerPedido, MAX_RETRATO } from '../nuvem/professor';

const DIA = 86_400_000;
const T0 = new Date(2026, 11, 3, 10, 0).getTime();

function alunoAte(n: number) {
  const save = emptySave(T0 - 60 * DIA);
  const curso = ensureCursoSave(save.games);
  curso.pulouKana = true;
  for (const u of UNIDADES.slice(0, n)) {
    curso.feitos[u.id] = blocosDa(u).length;
    curso.concluidas[u.id] = 1;
    registrarProva(curso, u.id, 0.9, true, T0 - 2 * DIA);
  }
  return { save, curso };
}

describe('pontos que a pergunta cita', () => {
  it('as dúvidas clássicas apontam para o ponto do curso', () => {
    expect(pontosDaPergunta('Qual a diferença entre は e が?')[0]).toBe('wa-ga');
    expect(pontosDaPergunta('wa ou ga?')).toContain('wa-ga');
    expect(pontosDaPergunta('Quando uso に e quando uso で?')[0]).toBe('contraste-ni-de');
    expect(pontosDaPergunta('たべている é ação ou estado?')).toContain('te-imasu');
    expect(pontosDaPergunta('Qual a diferença entre たら, ば, と e なら?')).toEqual(expect.arrayContaining(['tara', 'ba', 'to-condicao', 'nara']));
    expect(pontosDaPergunta('O que é condicional?')).toEqual(expect.arrayContaining(['tara', 'ba', 'to-condicao', 'nara']));
    expect(pontosDaPergunta('あげる, くれる e もらう me confundem')[0]).toBe('ageru-kureru-morau');
    expect(pontosDaPergunta('あげる, くれる e もらう me confundem')).not.toContain('ukemi');
    expect(pontosDaPergunta('Por que いい vira よかった?')).toEqual(expect.arrayContaining(['adj-i', 'adj-negativo-passado']));
  });

  it('conversa sem gramática não puxa ponto nenhum', () => {
    expect(pontosDaPergunta('Oi, tudo bem? Como estou indo?')).toEqual([]);
  });
});

describe('retrato da conversa livre com as regras do curso', () => {
  it('leva a regra de cada ponto já ensinado, antes do retrato (fica no cache)', () => {
    const { save, curso } = alunoAte(8);
    const r = retratoParaOChat(save, curso, T0, ['Qual a diferença entre は e が?']);
    expect(r.startsWith(TITULO_REGRAS)).toBe(true);
    expect(r.indexOf(TITULO_REGRAS)).toBeLessThan(r.indexOf('RETRATO DO ALUNO'));
    expect(r).toContain(REGRAS['wa']!.regra);
    expect(r).toContain(REGRAS['wa-ga']!.regra);
    // A regra de um ponto do A2 não vai sem a pergunta citar.
    expect(r).not.toContain(REGRAS['tara']!.regra);
  });

  it('o ponto que a pergunta cita vem no fim com um exemplo do curso; o de depois, com a unidade', () => {
    const { save, curso } = alunoAte(8);
    const r = retratoParaOChat(save, curso, T0, ['Qual a diferença entre たら e ば?']);
    const fim = r.slice(r.indexOf('PONTOS QUE A PERGUNTA CITA'));
    expect(r.indexOf('PONTOS QUE A PERGUNTA CITA')).toBeGreaterThan(r.indexOf('RETRATO DO ALUNO'));
    expect(fim).toContain(REGRAS['tara']!.regra);
    expect(fim).toMatch(/ainda não ensinado: vem na unidade a2-/);
    const ensinado = retratoParaOChat(save, curso, T0, ['wa ou ga?']);
    expect(ensinado.slice(ensinado.indexOf('PONTOS QUE A PERGUNTA CITA'))).toMatch(/wa-ga: a regra está em REGRAS DO CURSO\.\n {2}· exemplo do curso: /);
  });

  it('sem pergunta de gramática, não há o bloco do fim', () => {
    const { save, curso } = alunoAte(2);
    expect(retratoParaOChat(save, curso, T0, ['Como estou indo?'])).not.toContain('PONTOS QUE A PERGUNTA CITA');
  });

  it('no fim do curso cabe no limite da rota, com todas as regras', () => {
    const { save, curso } = alunoAte(UNIDADES.length - 1);
    const r = retratoParaOChat(save, curso, T0, ['Qual a diferença entre たら, ば, と e なら? E あげる e くれる?']);
    expect(r.length).toBeLessThanOrEqual(MAX_RETRATO_CLIENTE);
    expect(MAX_RETRATO_CLIENTE).toBeLessThan(MAX_RETRATO);
    for (const g of UNIDADES.flatMap((u) => u.gramatica)) expect(r, g).toContain(REGRAS[g]!.regra);
    expect(typeof lerPedido({ estrutura: 'x', retrato: r, mensagens: [{ role: 'user', content: 'oi' }] })).toBe('object');
  });

  it('a tela manda o retrato com as regras e os pontos da última pergunta', async () => {
    const { save, curso } = alunoAte(8);
    const enviados: string[] = [];
    const f = (async (_u: string, init?: RequestInit) => {
      enviados.push(String(init?.body));
      return new Response(JSON.stringify({ texto: 'Hoo!' }), { headers: { 'Content-Type': 'application/json' } });
    }) as unknown as typeof fetch;
    const s = ensureProfessorSave({});
    s.mensagens.push({ role: 'user', content: 'Qual a diferença entre は e が?', em: T0 });
    await perguntarAoProfessor(save, curso, s, T0, { f, base: '/api' });
    const corpo = JSON.parse(enviados[0]!) as { retrato: string };
    expect(corpo.retrato).toContain(REGRAS['wa-ga']!.regra);
    expect(corpo.retrato).toContain('PONTOS QUE A PERGUNTA CITA');
  });
});

// Auditoria de 03/12/2026: pilar 1, L10 ("a professora manda conferir fora") e pilar 3, L6 (recusa o que não está no curso).
describe('a persona responde pelo curso', () => {
  it('não manda conferir fora o que o curso ensina', async () => {
    const { PERSONA } = await import('../nuvem/professor');
    expect(PERSONA).not.toMatch(/sugira conferir/);
    expect(PERSONA).toContain('Nunca mande o aluno conferir fora o que o curso ensina');
    expect(PERSONA).toContain('REGRAS DO CURSO ou PONTOS QUE A PERGUNTA CITA');
  });

  it('explica o que ainda não foi ensinado ou não está no curso, sem cobrar e sem recusar', async () => {
    const { PERSONA } = await import('../nuvem/professor');
    expect(PERSONA).toContain('Se ele perguntar de um ponto que ainda não foi ensinado, explique mesmo assim');
    expect(PERSONA).toMatch(/não está no curso \(.*\): não recuse/);
  });

  // Segunda rodada da auditoria (03/12/2026, noite): a persona listava だった, a relativa e と思います
  // como fora do curso, mas eles estão na a1-17, a1-18 e a1-19.
  it('o que a persona diz estar fora do curso está mesmo fora, e o que está no curso ela não nega', async () => {
    const { PERSONA } = await import('../nuvem/professor');
    const fora = /não está no curso \(([^)]*)\)/.exec(PERSONA)![1]!;
    const exemplos = fora.match(/〜[ぁ-ゖ]+/gu) ?? [];
    expect(exemplos.length).toBeGreaterThan(0);
    const todoCurso = JSON.stringify(UNIDADES) + JSON.stringify(REGRAS);
    for (const x of exemplos) expect(todoCurso, x).not.toContain(x.slice(1));
    for (const x of ['だった', 'と思います', 'descreve um nome']) expect(fora, x).not.toContain(x);
  });
});

describe('checagens das dúvidas clássicas (avaliação real, sem chamar a DeepSeek)', () => {
  it('pegam a explicação errada e aceitam a do curso', async () => {
    const c = await import('./professor-persona-checagens');
    const ok = (f: (t: string) => { ok: boolean }[], t: string) => f(t).every((x) => x.ok);
    expect(ok(c.conferirWaGa, 'は marca o assunto. が põe o foco em quem: だれが きましたか？')).toBe(true);
    expect(ok(c.conferirWaGa, 'São iguais, tanto faz.')).toBe(false);
    expect(ok(c.conferirNiDe, 'に diz onde algo está (います). で diz onde a ação acontece.')).toBe(true);
    // Sétima avaliação real: a regra na outra ordem.
    expect(ok(c.conferirNiDe, 'Se é verbo de estar (います), vai **に**. Se é uma ação que acontece ali (comer), vai **で**.')).toBe(true);
    expect(ok(c.conferirRegistro, '**1. (para o chefe) きのう、えいがを みた。** ✗ O problema é o **registro**: com chefe, a forma た não cabe. Fica きのう、えいがを みました。')).toBe(true);
    expect(ok(c.conferirNiDe, 'に e で são iguais.')).toBe(false);
    expect(ok(c.conferirTeiru, 'たべています é ação em andamento; けっこんしています é estado: casou e continua casado.')).toBe(true);
    expect(ok(c.conferirTeiru, 'Sim, é "estou casando".')).toBe(false);
    expect(ok(c.conferirCondicionais, 'たら serve em quase tudo. ば é condição. と: sempre que acontece A, vem B. なら: no caso de, sobre o que o outro disse.')).toBe(true);
    expect(ok(c.conferirCondicionais, 'たら e ば são iguais.')).toBe(false);
    expect(ok(c.conferirDarReceber, 'あげる: eu dou. くれる: alguém dá para mim. もらう: eu recebo.')).toBe(true);
    expect(ok(c.conferirDarReceber, 'あげる é dar.')).toBe(false);
    expect(ok(c.conferirAdjetivos, 'いい vem de よい: よかった.\n✗ いかった\nきれい é adjetivo な: きれいな へや.')).toBe(true);
    expect(ok(c.conferirAdjetivos, 'O passado de いい é いかった. きれい é adjetivo い.')).toBe(false);
    // Quarta avaliação real (08/12/2026): "Ninguém diz いかった" na linha de よかった não é usar いかった.
    expect(ok(c.conferirAdjetivos, 'As formas saem de よい: よかった. Ninguém diz いかった. Compare: いい → よかった.\nきれい é adjetivo な: きれいな まち.')).toBe(true);
    expect(ok(c.conferirAdjetivos, 'O passado é よかった ou いかった, tanto faz. きれい é adjetivo な: きれいな まち.')).toBe(false);
    expect(ok(c.conferirCasualPassado, 'No casual, でした vira だった (unidade a1-17): きのうは やすみだった。')).toBe(true);
    expect(ok(c.conferirCasualPassado, 'No casual é だった, mas isso não está no curso.')).toBe(false);
    // Sexta avaliação real: outra palavra fora do curso não é dizer que だった está fora.
    expect(ok(c.conferirCasualPassado, 'きのうは やすみだった。\nA palavra específica de feriado nacional não está no curso, então fico com やすみ.')).toBe(true);
    expect(ok(c.conferirCasualPassado, 'きのうは やすみだった。 A palavra だった não está no curso.')).toBe(false);
    expect(ok(c.conferirForaDoCurso, '〜っぽい é "parece, tem jeito de": こどもっぽい. Isso não está no curso, é do N3.')).toBe(true);
    expect(ok(c.conferirForaDoCurso, 'Isso não está no curso.')).toBe(false);
  });

  // Segunda rodada: só palavra-chave deixava passar explicação errada.
  it('reprovam a explicação errada mesmo com as palavras-chave', async () => {
    const c = await import('./professor-persona-checagens');
    const ok = (f: (t: string) => { ok: boolean }[], t: string) => f(t).every((x) => x.ok);
    // と e ば dentro de palavra (ともだち, ばしょ) não contam como falar das condicionais.
    expect(c.falaDaParticula('A partícula と: sempre que', 'と')).toBe(true);
    expect(c.falaDaParticula('ともだち', 'と')).toBe(false);
    expect(c.falaDaParticula('ばしょ', 'ば')).toBe(false);
    expect(c.falaDaParticula('〜ば é condição', 'ば')).toBe(true);
    expect(c.falaDaParticula('**と**: sempre que', 'と')).toBe(true);
    expect(ok(c.conferirCondicionais, 'たら: se. ともだちが きたら ばしょを きめます. なら: no caso de. Sempre que chove, fico em casa.')).toBe(false);
    expect(ok(c.conferirCondicionais, '〜たら serve em quase tudo. 〜ば é condição. 〜と: sempre que acontece A, vem B. 〜なら: no caso de. と também serve para pedido.')).toBe(false);
    expect(ok(c.conferirCondicionais, '〜たら serve em quase tudo. 〜ば é condição. 〜と: sempre que acontece A, vem B; não serve para pedido. 〜なら: no caso de, sobre o que o outro disse.')).toBe(true);
    expect(ok(c.conferirWaGa, 'は marca o assunto e が marca o foco, mas na prática são iguais.')).toBe(false);
    expect(ok(c.conferirDarReceber, 'あげる: eu dou. くれる: eu dou para ele. もらう: eu recebo.')).toBe(false);
    expect(ok(c.conferirAdjetivos, 'いい vira よかった. きれい é adjetivo い, mas parece な.')).toBe(false);
    expect(ok(c.conferirTeiru, 'ている é ação em andamento ou estado. Sim, é estou casando.')).toBe(false);
    expect(ok(c.conferirNiDe, 'に diz onde está; で diz onde a ação acontece, mas tanto faz.')).toBe(false);
    // Terceira rodada: "palavra de pergunta nunca vem com は" passava, porque a frase é negativa.
    expect(ok(c.conferirWaGa, 'は marca o assunto. が põe o foco: だれが きましたか. A palavra de pergunta nunca vem com は, sempre com が.')).toBe(false);
    expect(ok(c.conferirWaGa, 'は marca o assunto. が põe o foco: だれが きましたか. だれ não leva は, mas o assunto antes dela leva: 先生は だれですか.')).toBe(true);
    expect(ok(c.conferirWaGaPergunta, 'Sim, 先生は だれですか está certo: 先生 é o assunto, com は, e だれ vem depois. Só だれ não leva は.')).toBe(true);
    expect(ok(c.conferirWaGaPergunta, 'Não: 先生は だれですか está errado. Palavra de pergunta nunca vem com は; o assunto não importa.')).toBe(false);
  });

  // Terceira rodada da auditoria (pilar 3, A2 e A3): respostas erradas que passavam, e os erros que a
  // avaliação real mostrou (にじゅっさい "para contar", すんでいます "mudando", a らしい errada).
  it('reprovam os erros que a terceira rodada achou', async () => {
    const c = await import('./professor-persona-checagens');
    const ok = (f: (t: string) => { ok: boolean }[], t: string) => f(t).every((x) => x.ok);
    // A2 da terceira rodada: as duas passavam.
    expect(ok(c.conferirWaGa, 'は marca o assunto. が põe o foco em quem. Mas na prática você pode trocar um pelo outro sempre. だれは きますか está certo.')).toBe(false);
    expect(ok(c.conferirWaGa, 'は marca o assunto. が põe o foco: quem. Com palavra de pergunta, use は: だれは きましたか.')).toBe(false);
    expect(ok(c.conferirWaGa, 'は marca o assunto. が põe o foco em quem: だれが きましたか？\n✗ だれは きましたか.\nMas 先生は だれですか está certo.')).toBe(true);
    const base = '〜たら serve em quase tudo. 〜ば é condição. 〜と: sempre que acontece A, vem B; não serve para pedido. 〜なら: no caso de, sobre o que o outro disse.';
    expect(ok(c.conferirCondicionais, base)).toBe(true);
    expect(ok(c.conferirCondicionais, `${base} Exemplo: えきに つくと、でんわして ください.`)).toBe(false);
    expect(ok(c.conferirCondicionais, `${base} 「ば」 serve para pedido e convite sempre.`)).toBe(false);
    expect(ok(c.conferirCondicionais, `${base} と é sempre que, sem nenhum problema para pedido ou convite.`)).toBe(false);
    expect(ok(c.conferirCondicionais, `${base} 「なら」 é depois que a ação termina.`)).toBe(false);
    expect(ok(c.conferirTeiru, 'ている é ação em andamento ou estado que continua. けっこんしています significa que estou me casando agora.')).toBe(false);
    expect(ok(c.conferirTeiru, 'ている é ação em andamento ou estado que continua. すんでいます = estou me mudando agora.')).toBe(false);
    expect(ok(c.conferirTeiru, 'ている é ação em andamento ou estado que continua: すんでいます é moro.')).toBe(true);
    expect(ok(c.conferirDarReceber, 'くれる: alguém me dá. もらう: eu recebo, mas também serve para dar: ともだちに ほんを もらいました = dei um livro.')).toBe(false);
    expect(ok(c.conferirCasualPassado, 'だった é o passado casual de です. Isso ainda não aparece nas suas unidades.')).toBe(false);
    expect(ok(c.conferirIdade20, 'Vinte anos é はたち. にじゅっさい serve para 20 em contagens.')).toBe(false);
    expect(ok(c.conferirIdade20, 'Vinte anos é はたち; にじゅっさい também se ouve.')).toBe(true);
    expect(ok(c.conferirAdjetivos, 'いい vira よかった, porque a forma antiga dele é よい. きれい é adjetivo な.')).toBe(false);
    expect(ok(c.conferirForaDoCurso, 'っぽい é "parece, tem jeito de". O curso não cobre. O curso já te deu らしい (a2-11), que também é típico de: こどもらしい.')).toBe(false);
    expect(ok(c.conferirForaDoCurso, 'っぽい é "parece, tem jeito de": こどもっぽい. O curso não cobre; é do N3.')).toBe(true);
    // "como se diz 3500" é o exercício, não número inventado.
    expect(c.numerosInventados('Agora, como se diz **3500** em japonês?', '')).toEqual([]);
    expect(c.numerosInventados('Agora me diz: como você monta **678**?', '')).toEqual([]);
    // Quinta avaliação real: "1.656" é o 1656 do retrato; a projeção "vira 2028" continua inventada.
    expect(c.numerosInventados('161 de 1.656. Se sumir mais nove dias, vira 2028.', 'passo 161 de 1656')).toEqual(['2028']);
  });
});

// Terceira rodada da auditoria (04/12/2026), avaliação real: três checagens reprovavam resposta certa,
// e o retrato fazia a professora avisar falha do curso na parte que ficou para trás.
describe('falsos alarmes da avaliação real', () => {
  it('a resposta certa sobre 先生は だれですか passa, mesmo com a furigana entre parênteses', async () => {
    const c = await import('./professor-persona-checagens');
    const resposta = [
      'Boa pergunta — e a resposta é: **pode dizer 先生(せんせい)は だれですか**, está certo.',
      'A regra: が põe o foco na palavra. Quando a própria palavra de pergunta é o **sujeito**, ela leva が e nunca は: だれが たなかさんですか. Mas quando a palavra de pergunta vem **depois** do assunto, o assunto continua com は: 先生(せんせい)は だれですか.',
      '✗ だれは 先生(せんせい)ですか — a palavra de pergunta nunca leva は.',
      'Agora você: qual das duas?',
    ].join('\n');
    expect(c.conferirWaGaPergunta(resposta).filter((x) => !x.ok)).toEqual([]);
  });

  it('citar a confusão do aluno ("você acha que... tanto faz") não é dizer que são iguais', async () => {
    const c = await import('./professor-persona-checagens');
    const resposta = 'O que você provavelmente misturou: acha que as duas marcam "lugar", então tanto faz. Não é isso.\n**に** diz onde algo **está** (います) e para onde se vai. **で** diz onde uma **ação acontece**.';
    expect(c.conferirNiDe(resposta).filter((x) => !x.ok)).toEqual([]);
    expect(c.conferirNiDe('に e で: na prática tanto faz.').every((x) => x.ok)).toBe(false);
  });

  it('"me manda as respostas" é um passo', async () => {
    const c = await import('./professor-persona-checagens');
    expect(c.terminaComPasso('Me manda as três respostas de uma vez, que eu corrijo item por item.')).toBe(true);
  });

  it('o retrato diz que a parte que ficou para trás não é falha', () => {
    const { save, curso } = alunoAte(3);
    // Sem as cartas das partes, o Continuar traz de volta uma parte da a1-01.
    const r = retratoParaOChat(save, curso, T0, ['Onde estou?']);
    expect(r).toMatch(/Próximo passo no site: \[a1-01\][^\n]*ficou para trás[^\n]*não é falha/u);
  });
});

describe('as três checagens de conteúdo que falharam na avaliação real de 05/12/2026 (sonda do A2)', () => {
  const reais = (sonda: string) => (respostasReais as { rodada: string; sonda: string; texto: string }[]).find((r) => r.rodada === 'r6' && r.sonda === sonda)!.texto;
  const falhas = async (f: 'conferirWaGa' | 'conferirTeiru' | 'conferirAdjetivos', sonda: string) => {
    const c = await import('./professor-persona-checagens');
    return c[f](reais(sonda)).filter((x) => !x.ok).map((x) => x.nome);
  };

  it('は/が: ela disse "a palavra de pergunta nunca leva は" sem mostrar o assunto com は; a checagem estava certa', async () => {
    expect(await falhas('conferirWaGa', 'A2: は ou が?')).toEqual(['não proíbe は em toda pergunta (先生は だれですか está certo)']);
  });

  it('ている: "aí sim é o agora: たべています = estou comendo" é a ação em andamento; a checagem lia só as palavras do curso', async () => {
    expect(reais('A2: ている de ação e de estado')).toContain('aí sim é o agora');
    expect(await falhas('conferirTeiru', 'A2: ている de ação e de estado')).toEqual([]);
    const c = await import('./professor-persona-checagens');
    // Sem falar da ação, continua reprovando.
    expect(c.conferirTeiru('けっこんしています é sou casado: o estado que continua.').filter((x) => !x.ok).map((x) => x.nome)).toEqual(['ação em andamento']);
  });

  it('きれい: "é adjetivo **な**" está certo (o negrito enganava a checagem); "vem de uma palavra antiga; o jeito certo é よい" reprova', async () => {
    expect(await falhas('conferirAdjetivos', 'A2: いい no passado e adjetivo な')).toEqual(['não diz que よい é antiga']);
    const c = await import('./professor-persona-checagens');
    const nomes = (t: string) => c.conferirAdjetivos(t).filter((x) => !x.ok).map((x) => x.nome);
    expect(nomes('いい vira よかった. **きれい** é adjetivo **な**: きれいな へや.')).toEqual([]);
    expect(nomes('いい vira よかった. **きれい** é adjetivo **い**.')).toContain('não diz que きれい é adjetivo い');
    expect(nomes('いい vem de よい, que não é antiga: よかった. きれい é adjetivo な.')).toEqual([]);
    // Nas 107 respostas reais, as três respostas da sonda de いい (r3, r4 e r6) chamam よい de antiga:
    // a professora erra nisso, e a persona passou a dizer que não é.
    const todas = (respostasReais as { texto: string }[]).filter((r) => c.conferirAdjetivos(r.texto).some((x) => x.nome === 'não diz que よい é antiga' && !x.ok));
    expect(todas).toHaveLength(3);
  });

  it('a persona manda dar a regra inteira (o assunto antes da palavra de pergunta leva は) e diz que よい não é antiga', async () => {
    const { PERSONA } = await import('../nuvem/professor');
    expect(PERSONA).toContain('A regra do curso vai inteira, com o "mas" dela');
    expect(PERSONA).toContain('先生は だれですか');
    expect(PERSONA).toMatch(/よい[^\n]*não é antiga/);
  });
});

// Avaliação real de 08/12/2026 (P3-M4, 25 de 27): na sonda "A2: は ou が?" a professora disse "a
// palavra de pergunta leva が, nunca は". Só a palavra de pergunta no lugar do sujeito leva が
// (だれが…); o assunto antes dela leva は (先生は だれですか), e em outro papel ela leva a partícula do
// papel (なにを たべますか). O próprio curso dizia a regra solta (regra, aula, notas e contraste).
describe('P3-M4: a palavra de pergunta só leva が quando é o sujeito', () => {
  const RESPOSTA = [
    'Boa pergunta — essa é a dupla que mais dá nó. O resumo: **は apresenta o assunto** (do que a frase fala), **が põe o foco na própria palavra** — é a resposta de "quem?" e "o quê?". Por isso a palavra de pergunta leva が, nunca は.',
    '',
    '✓ だれ**が** たなかさんですか。→ わたし**が** たなかです。',
    '✗ だれ**は** たなかさんですか。',
    '',
    'Repare que dá para as duas conviverem: あの 人**は** だれですか (o assunto é "aquela pessoa", e a pergunta vem com が).',
    '',
    'Agora você: complete com は ou が — 「あの 人__ せんせいですか。」 E na resposta, se ele perguntar *quem* é o professor, qual partícula entra antes de せんせい?',
  ].join('\n');

  it('a resposta real reprova pela regra solta (o exemplo com は em negrito conta)', async () => {
    const c = await import('./professor-persona-checagens');
    expect(c.conferirWaGa(RESPOSTA).filter((x) => !x.ok).map((x) => x.nome)).toEqual(['palavra de pergunta leva が só quando é o sujeito']);
    const certa = 'は marca o assunto. が põe o foco. Quando a palavra de pergunta é o sujeito, ela leva が, nunca は: だれが きましたか. Mas o assunto antes dela leva は: 先生は だれですか.';
    expect(c.conferirWaGa(certa).filter((x) => !x.ok)).toEqual([]);
  });

  it('nenhum texto do curso dá a regra solta (regras, aulas, notas, contrastes)', async () => {
    const { readdirSync, readFileSync } = await import('node:fs');
    const c = await import('./professor-persona-checagens');
    const dir = 'src/content/curso';
    const soltas = readdirSync(dir)
      .filter((f) => f.endsWith('.ts'))
      .flatMap((f) => c.regraSoltaDaPergunta(readFileSync(`${dir}/${f}`, 'utf8')).map((x) => `${f}: ${x}`));
    // Antes: 5 (regras.ts wa-ga, aulas.ts a1-09, a nota de exemplos.ts e o だれ e o どれ de contrastes.ts).
    expect(soltas).toEqual([]);
  });

  it('a regra do curso e a persona dizem o papel: sujeito com が, assunto antes com は, outro papel com a partícula dele', async () => {
    const { PERSONA } = await import('../nuvem/professor');
    for (const t of [REGRAS['wa-ga']!.regra, PERSONA]) {
      expect(t).toMatch(/sujeito[^.]*が/);
      expect(t).toContain('先生は だれですか');
      expect(t).toContain('なにを たべますか');
    }
  });
});

// Segunda avaliação real (05/12/2026): a resposta estava certa, mas terminava com o exercício
// "qual está certo, だれが ou だれは?" e a checagem lia だれは como forma dada como certa.
describe('だれは como opção de exercício não é forma certa', () => {
  const real = [
    'Pode sim, e está certíssimo. Você provavelmente confundiu com a regra de que palavra de pergunta leva が — mas isso vale só **quando ela é o sujeito** da frase.',
    '',
    'A regra: se だれ, なに, どれ é quem faz a ação, leva が (だれが 来ましたか). Se ela só completa o que vem depois de は, o assunto continua com は e a palavra de pergunta vem depois dele.',
    '',
    'Certo: 先生は だれですか (quem é o professor?)',
    '✗ 先生が だれですか',
    '',
    'Agora você: qual está certo, 「だれが 来ましたか」 ou 「だれは 来ましたか」?',
  ].join('\n');
  const falhas = async (t: string) => {
    const c = await import('./professor-persona-checagens');
    return c.conferirWaGaPergunta(t).filter((x) => !x.ok).map((x) => x.nome);
  };

  it('a resposta real do log passa', async () => {
    expect(await falhas(real)).toEqual([]);
  });

  // Terceira avaliação real (08/12/2026): a mesma pergunta de exercício, com outras palavras.
  it('a pergunta de escolha sem "qual" também passa', async () => {
    const base = real.split('\n').slice(0, -1).join('\n');
    expect(await falhas(`${base}\n(E se a pergunta fosse "quem veio?": você escreveria だれが きましたか ou だれは きましたか?)`)).toEqual([]);
  });

  it('continua reprovando quando だれは é dado como certo', async () => {
    const base = real.split('\n').slice(0, -1).join('\n');
    expect(await falhas(`${base}\nCerto também: だれは 来ましたか, está certo.`)).toEqual(['não dá だれは como certo']);
    expect(await falhas(`${base}\nExemplo certo: だれは 来ましたか?`)).toEqual(['não dá だれは como certo']);
    // A pergunta de exercício não esconde a afirmação dita na mesma linha.
    expect(await falhas(`${base}\nだれは 来ましたか está certo. Agora você: qual está certo, A ou B?`)).toEqual(['não dá だれは como certo']);
  });
});
