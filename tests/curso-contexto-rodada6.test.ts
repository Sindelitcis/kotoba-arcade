import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { AULAS_DO_CURSO } from '../src/content/curso/aulas';
import { CONTRASTES } from '../src/content/curso/contrastes';
import { REGRAS } from '../src/content/curso/regras';
import { MODELOS, TAREFAS } from '../src/content/curso/tarefas';
import { dialogoDa, leituraDa, montarLinha, usoDa } from '../src/curso/exemplos';
import { escutaDa } from '../src/curso/partes-novas';
import { corpus } from './corpus-do-curso';

// Melhorias do pilar 2 (contexto de uso) da rodada 6 da auditoria dos 5 pilares (05/12/2026).
const texto = (pecas: readonly { t: string }[]) => pecas.map((p) => p.t).join('');

describe('P2-M1: o turno do Rafael na konbini é de manhã', () => {
  it('nenhuma frase põe o Rafael no turno da madrugada', () => {
    const ruins = corpus()
      .filter(({ e }) => e.pecas.some((p) => p.t === 'シフト') && /しんや|深夜/u.test(e.jp) && !/ありません|ない/u.test(e.jp))
      .map(({ u, fonte, e }) => `${u.id} ${fonte}: ${e.jp}`);
    expect(ruins).toEqual([]);
  });

  it('a konbini abre 24 horas: ninguém guarda a chave da loja', () => {
    const ruins = corpus()
      .filter(({ e }) => /店の(かぎ|鍵)/u.test(texto(e.pecas)))
      .map(({ u, fonte, e }) => `${u.id} ${fonte}: ${e.jp}`);
    expect(ruins).toEqual([]);
  });
});

describe('P2-M2: a a2-07 diz por que o Rafael procura outro bico', () => {
  it('o contexto e a leitura lembram o bico da loja (a1-14) e dão o motivo', () => {
    const u = UNIDADES.find((x) => x.id === 'a2-07')!;
    expect(dialogoDa(u)?.contexto).toMatch(/bico na loja paga pouco/u);
    expect(escutaDa(u)?.tarefa?.contexto).toMatch(/bico na loja paga pouco/u);
    const leitura = (leituraDa(u)?.frases ?? []).map((f) => f.jp);
    const motivo = leitura.findIndex((jp) => /店はじきゅうが安い/u.test(jp));
    const procura = leitura.findIndex((jp) => /アルバイトをさがして/u.test(jp));
    expect(motivo).toBeGreaterThanOrEqual(0);
    expect(procura).toBeGreaterThan(motivo);
    // A a1-14 é a origem do bico na loja.
    const a114 = UNIDADES.find((x) => x.id === 'a1-14')!;
    expect((leituraDa(a114)?.frases ?? []).some((f) => /アルバイト/u.test(f.jp))).toBe(true);
  });
});

describe('P2-M5: no telefone, quem atende fala primeiro', () => {
  const ligacoes = () =>
    UNIDADES.flatMap((u) => {
      const cenas = [
        { onde: `${u.id} diálogo`, contexto: dialogoDa(u)?.contexto, falas: dialogoDa(u)?.falas },
        { onde: `${u.id} escuta`, contexto: escutaDa(u)?.tarefa?.contexto, falas: escutaDa(u)?.tarefa?.falas },
      ];
      return cenas.flatMap((c) => {
        const m = /(Rafael|Tanaka|Yamada)[^.]*?(liga|telefona)/u.exec(c.contexto ?? '');
        return m && c.falas ? [{ ...c, falas: c.falas, quemLiga: m[1] }] : [];
      });
    });

  it('acha os telefonemas do curso', () => {
    expect(ligacoes().map((c) => c.onde)).toEqual(expect.arrayContaining(['a1-13 diálogo', 'a2-07 escuta', 'a2-08 escuta', 'a2-17 diálogo']));
  });

  it('em todo telefonema, a primeira fala é de quem atende (はい ou もしもし)', () => {
    const ruins = ligacoes()
      .filter((c) => c.falas[0]!.quem === c.quemLiga || !/^(はい、|もしもし)/u.test(c.falas[0]!.jp))
      .map((c) => `${c.onde}: ${c.falas[0]!.quem} ${c.falas[0]!.jp}`);
    expect(ruins).toEqual([]);
  });

  it('quem atende uma loja ou empresa diz o nome do lugar (はい、〇〇です)', () => {
    for (const onde of ['a2-07 escuta', 'a2-08 escuta']) {
      const c = ligacoes().find((x) => x.onde === onde)!;
      expect(c.falas[0]!.jp, onde).toMatch(/^はい、.+(です|でございます)/u);
    }
  });

  it('na a2-08, o Rafael vai direto ao modelo formal: 私、〜と申しますが', () => {
    const c = ligacoes().find((x) => x.onde === 'a2-08 escuta')!;
    const dele = c.falas.find((f) => f.quem === 'Rafael')!;
    expect(dele.jp).toMatch(/^私、ラファエルと(申|もう)しますが/u);
    expect(dele.pecas[0]!.kana).toBe('わたくし');
  });
});

describe('P2-M6: o professor Tanaka fala polido com a turma', () => {
  const falasDoProfessor = () =>
    UNIDADES.flatMap((u) => [
      ...(dialogoDa(u)?.falas ?? []).map((f) => ({ onde: `${u.id} diálogo`, f })),
      ...(escutaDa(u)?.tarefa?.falas ?? []).map((f) => ({ onde: `${u.id} escuta`, f })),
      ...(escutaDa(u)?.imediatas ?? []).map((i) => ({ onde: `${u.id} imediata`, f: { ...i.fala, quem: i.quem } })),
    ]).filter(({ f }) => f.quem === 'Tanaka' || f.quem === 'Professor');

  it('acha as falas do professor', () => {
    expect(falasDoProfessor().length).toBeGreaterThan(40);
  });

  it('nenhuma fala em なさい sem nota', () => {
    const ruins = falasDoProfessor()
      .filter(({ f }) => /なさい[。？！]?$/u.test(f.jp) && !f.nota)
      .map(({ onde, f }) => `${onde}: ${f.jp}`);
    expect(ruins).toEqual([]);
  });

  it('nenhuma fala casual no meio da fala polida dele', () => {
    const casual = /(って|だ|だよ|だね|じゃん|よね|ありがとう|かな)[。？！]?$/u;
    const ruins = falasDoProfessor()
      .filter(({ f }) => casual.test(f.jp))
      .map(({ onde, f }) => `${onde}: ${f.jp}`);
    expect(ruins).toEqual([]);
  });
});

describe('P2-M11: o pedido entre amigos com a forma て sozinha', () => {
  it('a regra casual e a aula da a1-16 explicam o pedido com a forma て sozinha', () => {
    expect(REGRAS.casual!.regra).toMatch(/forma て.*sem ください/u);
    const aula = AULAS_DO_CURSO['a1-16']!.map((b) => `${b.fala} ${b.tela ?? ''}`).join(' ');
    expect(aula).toMatch(/forma te sozinha/u);
    expect(aula).toMatch(/とって/u);
  });

  it('nas frases de uso da a1-16 (casual), nenhum てください sem nota', () => {
    const u = UNIDADES.find((x) => x.id === 'a1-16')!;
    const ruins = usoDa(u).filter((e) => /てください/u.test(e.jp) && !e.nota).map((e) => e.jp);
    expect(ruins).toEqual([]);
  });
});

describe('P2-M10: あなた só onde a própria palavra é o assunto', () => {
  it('toda frase com あなた tem nota de quando se usa, e só há uma', () => {
    const com = corpus().filter(({ e }) => e.pecas.some((p) => p.t === 'あなた'));
    const semNota = com.filter(({ e }) => !/あなた/u.test(e.nota ?? '')).map(({ u, fonte, e }) => `${u.id} ${fonte}: ${e.jp}`);
    expect(semNota).toEqual([]);
    expect(com.length).toBeLessThanOrEqual(1);
  });
});

describe('P2-M4: a a2-07 tem tarefa de pedir favor com jeito', () => {
  it('a colega com てくれませんか e a desconhecido com もらえますか, com modelo', () => {
    const ts = TAREFAS['a2-07']!;
    const i = ts.findIndex((t) => /colega/u.test(t) && /não conhece/u.test(t) && /くれませんか/u.test(t) && /もらえますか/u.test(t));
    expect(i).toBeGreaterThanOrEqual(0);
    const u = UNIDADES.find((x) => x.id === 'a2-07')!;
    const modelo = (MODELOS['a2-07']![i] ?? []).map((l) => montarLinha('tarefa:a2-07', u, l).jp).join(' ');
    expect(modelo).toMatch(/くれませんか/u);
    expect(modelo).toMatch(/すみません、.*もらえますか/u);
  });
});

describe('P3-C1: だれが たなかさんですか é "qual de vocês é o Tanaka?"', () => {
  it('a regra e o contraste traduzem certo, e a regra mostra 先生は だれですか', () => {
    const regra = REGRAS['wa-ga']!.regra;
    expect(regra).toMatch(/だれが たなかさんですか \(qual de vocês é o Tanaka\?\)/u);
    expect(regra).toMatch(/先生は だれですか/u);
    const c = CONTRASTES['a1-09']!.itens.filter((i) => i.pecas.includes('たなか'));
    for (const i of c) expect(i.pt).not.toMatch(/quem é o Tanaka/iu);
    expect(c.some((i) => /Qual de vocês é o Tanaka\?/u.test(i.pt))).toBe(true);
  });
});

describe('P3-C3: a causativa passiva curta está na regra e na aula', () => {
  it('regra e aula explicam a forma curta (飲まされる), e os exemplos usam só o que elas explicam', () => {
    const regra = REGRAS['shieki-ukemi']!.regra;
    expect(regra).toMatch(/curta/u);
    expect(regra).toMatch(/のまされる/u);
    const aula = Object.values(AULAS_DO_CURSO).flat().filter((b) => b.ex === 'shieki-ukemi').map((b) => `${b.fala} ${b.tela ?? ''}`).join(' ');
    expect(aula).toMatch(/curta/u);
    // ならわせられました (longa de verbo do primeiro grupo) não aparece: o comum é a curta, 習わされました.
    const ex = corpus().filter(({ e }) => e.ponto === 'shieki-ukemi').map(({ e }) => e.jp);
    expect(ex.join(' ')).not.toMatch(/わせられ/u);
  });
});

describe('P3-C4: abertos da rodada 3 do pilar 3 nas regras', () => {
  it('たい com を ou が, まだ〜ていません e もう〜ない, e os dez primeiros dias do mês', () => {
    expect(REGRAS.tai!.regra).toMatch(/を ou com が/u);
    expect(REGRAS.tai!.regra).toMatch(/が のみたい/u);
    expect(REGRAS['mada-mou']!.regra).toMatch(/まだ たべていません/u);
    expect(REGRAS['mada-mou']!.regra).toMatch(/もう たべない/u);
    for (const d of ['ついたち', 'ふつか', 'みっか', 'よっか', 'いつか', 'むいか', 'なのか', 'ようか', 'ここのか', 'とおか', 'はつか'])
      expect(REGRAS.datas!.regra, d).toContain(d);
  });
});

describe('P2-M8: restaurante do lado da equipe e trem com atraso e baldeação', () => {
  const cenas = () =>
    UNIDADES.flatMap((u) => [
      { u, contexto: dialogoDa(u)?.contexto ?? '', falas: dialogoDa(u)?.falas ?? [] },
      { u, contexto: escutaDa(u)?.tarefa?.contexto ?? '', falas: escutaDa(u)?.tarefa?.falas ?? [] },
    ]);

  it('uma cena de restaurante tem falas da equipe entre si (para a cozinha), com nota', () => {
    const c = cenas().find((x) => /restaurante|izakaya/iu.test(x.contexto) && x.falas.some((f) => /cozinha/u.test(f.pt) && f.nota));
    expect(c).toBeDefined();
  });

  it('uma conversa de trem tem atraso e baldeação, com nota', () => {
    const c = cenas().find((x) => {
      const jp = x.falas.map((f) => f.jp).join('');
      return /おくれて/u.test(jp) && /のりかえ/u.test(jp) && x.falas.some((f) => /のりかえ/u.test(f.jp) && f.nota);
    });
    expect(c).toBeDefined();
  });
});

// P2-M7: よね, じゃん, へえ, そうなんですか, えっと, あのう, また今度, どういたしまして e お大事に não
// apareciam em cena nenhuma. Cada uma é ensinada (palavra com cartão, ou よね na regra de よ e ね),
// aparece em diálogo, escuta ou leitura de pelo menos 2 unidades depois disso, com nota onde entra
// primeiro, e no registro certo: じゃん só entre amigos, sem です/ます; nada disso na boca de quem
// atende, a não ser お大事に.
describe('P2-M7: reações e frases curtas da conversa em cena', () => {
  const REACOES: readonly { forma: string; re: RegExp; ponto?: string }[] = [
    { forma: 'よね', re: /よね/u, ponto: 'yo-ne' },
    { forma: 'じゃん', re: /じゃん/u },
    { forma: 'へえ', re: /へえ/u },
    { forma: 'そうなんですか', re: /そうなんですか/u },
    { forma: 'えっと', re: /えっと/u },
    { forma: 'あのう', re: /あのう/u },
    { forma: 'また今度', re: /また今度/u },
    { forma: 'どういたしまして', re: /どういたしまして/u },
    { forma: 'お大事に', re: /お大事に/u },
  ];
  const LOJA = /Atendente|Funcion|Farmac|Médic|Recepcion|Cozinheir/u;
  const AMIGOS = /Yamada|Amig/u;
  const cenas = () =>
    UNIDADES.flatMap((u) => [
      ...(dialogoDa(u)?.falas ?? []).map((f) => ({ u, quem: f.quem ?? '', jp: f.jp, nota: f.nota })),
      ...(escutaDa(u)?.tarefa?.falas ?? []).map((f) => ({ u, quem: f.quem ?? '', jp: f.jp, nota: f.nota })),
      ...(leituraDa(u)?.frases ?? []).map((f) => ({ u, quem: '', jp: f.jp, nota: f.nota })),
    ]);
  const ensinadaEm = (r: (typeof REACOES)[number]) =>
    r.ponto ? UNIDADES.find((u) => u.gramatica.includes(r.ponto!)) : UNIDADES.find((u) => palavrasDa(u).some((p) => p.jp === r.forma));

  it('cada uma é ensinada e aparece em cena em 2 unidades ou mais, nunca antes', () => {
    const faltam: string[] = [];
    for (const r of REACOES) {
      const u = ensinadaEm(r);
      if (!u) { faltam.push(`${r.forma}: não é ensinada`); continue; }
      const achadas = cenas().filter((c) => r.re.test(c.jp));
      const antes = achadas.filter((c) => c.u.ordem < u.ordem);
      if (antes.length) faltam.push(`${r.forma}: antes de ${u.id} em ${antes.map((c) => c.u.id).join(', ')}`);
      const unidades = new Set(achadas.filter((c) => c.u.ordem >= u.ordem).map((c) => c.u.id));
      if (unidades.size < 2) faltam.push(`${r.forma}: ${unidades.size} unidade(s)`);
      if (!achadas.some((c) => c.nota)) faltam.push(`${r.forma}: sem nota em cena`);
    }
    expect(faltam).toEqual([]);
  });

  it('a regra de よ e ね ensina よね', () => {
    expect(REGRAS['yo-ne']!.regra).toMatch(/よね/u);
  });

  it('registro: じゃん só entre amigos e no casual; ninguém que atende usa as reações', () => {
    const erros: string[] = [];
    for (const c of cenas()) {
      if (/じゃん/u.test(c.jp) && (!AMIGOS.test(c.quem) && c.quem !== 'Rafael' || /です|ます/u.test(c.jp))) erros.push(`${c.u.id} ${c.quem}: ${c.jp}`);
      if (LOJA.test(c.quem) && REACOES.some((r) => r.forma !== 'お大事に' && r.re.test(c.jp))) erros.push(`${c.u.id} ${c.quem}: ${c.jp}`);
    }
    expect(erros).toEqual([]);
  });
});

describe('P2-M3: いってきます e いってらっしゃい como fala certa', () => {
  it('as duas aparecem numa cena de saída de casa (só falas e respostas certas), com nota de quando cabem', () => {
    const cenas = UNIDADES.flatMap((u) => [
      ...(dialogoDa(u)?.falas ?? []).map((f) => [f]),
      ...(escutaDa(u)?.tarefa ? [escutaDa(u)!.tarefa!.falas] : []),
      ...(escutaDa(u)?.imediatas ?? []).map((i) => [i.fala, i.respostas[0]!]),
    ]);
    const cena = cenas.find((fs) => fs.some((f) => f.jp.startsWith('いってきます')) && fs.some((f) => f.jp.includes('いってらっしゃい')));
    expect(cena).toBeDefined();
    const notas = cena!.map((f) => f.nota ?? '').join(' ');
    expect(notas).toMatch(/いってきます/u);
    expect(notas).toMatch(/いってらっしゃい/u);
  });

  it('a legenda da imediata do ただいま diz onde o Rafael está', () => {
    const u = UNIDADES.find((x) => x.id === 'a1-09')!;
    const i = escutaDa(u)!.imediatas!.find((x) => x.fala.jp.startsWith('ただいま'))!;
    expect(i.fala.pt).not.toMatch(/com o Rafael/u);
    expect(i.fala.pt).toMatch(/você (está|estava) em casa/u);
  });
});

// P2-M9: só ~2% das frases de uso tinham situação, e にもつをもってください e 日本語を教えてください
// ficavam sem cena. Toda frase de uso de pedido, convite, oferta, cumprimento, desculpa, agradecimento,
// casual ou keigo diz na nota quem fala com quem e onde.
describe('P2-M9: frases de uso com cena', () => {
  const TIPOS: [string, RegExp][] = [
    ['keigo', /いらっしゃい|ございま|いただ|(?<![でを])おります|申し|もうしあげ|もうします|もうしわけ|まいり|なさい|さしあげ|うかが|めしあが|ぞんじ|存じ|はいけん|拝見|おまちください|お待ちください|ごらん|ご覧/u],
    ['pedido', /ください|くれませんか|くれない|もらえ(ませんか|ますか)|おねがい|お願い/u],
    ['convite', /(?<!あり|かまい)ませんか|ましょう|ない？$/u],
    ['oferta', /どうぞ/u],
    ['cumprimento', /おはよう|こんにちは|こんばんは|はじめまして|よろしく|さようなら|いってきます|いってらっしゃい|ただいま|おかえり|おやすみ|いただきます|ごちそうさま|おげんき|お元気|しつれい|失礼|ひさしぶり|久しぶり/u],
    ['desculpa', /すみません|ごめん/u],
    ['agradecimento', /ありがとう|どうも|どういたしまして|おせわ|お世話/u],
    ['casual', /^(?!.*(で(す|した|しょう)|ま(す|した|せん|しょう)|ください|ございます)).*$/u],
  ];
  const PESSOA = /amig|colega|professor|Tanaka|Yamada|Suzuki|atendente|cliente|chefe|gerente|mãe|filh|desconhecid|funcionári|médic|enfermeir|recepcionista|motorista|guarda|Rafael|alun|turma|vendedor|corretor|dono|equipe|passageir|criança|visitante|entrevistador|paciente|hóspede|carregador|porteiro|fiscal|pedestre|cozinheiro|ajudante|morador|cabeleireiro|guia|turista|farmacêutic|treinador|jogador|fotógrafo|presidente/iu;
  const LUGAR = /loja|konbini|escola|aula|sala|casa|rua|estação|trem|restaurante|café|trabalho|telefone|escritório|hospital|clínica|consultório|farmácia|prefeitura|hotel|correio|banco|imobiliária|cozinha|festa|parque|balcão|recepção|táxi|ônibus|empresa|entrevista|praia|prova|biblioteca|livraria|prédio|apartamento|mudança|viagem|agência|shopping|cabeleireiro|museu|universidade|padaria|confeitaria|campo|formatura|karaokê|elevador|reunião|despedida|entrada|quarto|oficina|passeio/iu;

  it('toda frase de uso dessas falas tem nota com quem fala, com quem e onde', () => {
    const sem: string[] = [];
    let total = 0;
    for (const u of UNIDADES)
      for (const e of usoDa(u)) {
        const jp = e.jp.replace(/[。！]$/u, '');
        const tipos = TIPOS.filter(([, r]) => r.test(jp)).map(([n]) => n);
        if (!tipos.length) continue;
        total++;
        const n = e.nota ?? '';
        if (!PESSOA.test(n) || !LUGAR.test(n)) sem.push(`${u.id} ${tipos.join(',')} ${e.jp}`);
      }
    expect(total).toBeGreaterThan(200);
    expect(sem).toEqual([]);
  });
});
