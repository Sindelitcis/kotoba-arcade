// @vitest-environment node
/**
 * Contexto de uso (auditoria dos 5 pilares, 03/12/2026, pilar 2): quem fala, com quem e em que
 * registro. O aluno tem de ouvir o japonês de atendimento, o casual entre amigos e os papéis certos.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { UNIDADES, type Unidade } from '../src/content/curso';
import { dialogoDa, usoDa } from '../src/curso/exemplos';
import { escutaDa, frasesDaEscuta } from '../src/curso/partes-novas';
import { blocosDa } from '../src/curso/motor';
import { leituraDa } from '../src/curso/exemplos';
import { leituraAplicadaDa, leituraMediaDa, tamanhoDaLeitura } from '../src/curso/partes-novas';
import { montarProva } from '../src/curso/prova';
import { textosDoSimulado } from '../src/curso/leituras-do-simulado';

const u = (id: string): Unidade => UNIDADES.find((x) => x.id === id)!;
const dialogo = (id: string) => dialogoDa(u(id))!.falas;
const escuta = (id: string) => escutaDa(u(id))!;
/** Todo o japonês que o aluno ouve em diálogo, escuta e frase de uso. */
const tudo = () => UNIDADES.flatMap((x) => [...(dialogoDa(x)?.falas ?? []), ...frasesDaEscuta(x), ...usoDa(x)]);

describe('atendimento com a fala de atendimento', () => {
  it('quem atende pergunta お持ちですか na prefeitura, na loja e no hospital', () => {
    const atende = (fs: readonly { quem: string; jp: string }[]) => fs.filter((f) => /Funcion|Atendente|Vendedora|Recepcion/.test(f.quem)).map((f) => f.jp).join('');
    expect(atende(dialogo('a2-04'))).toContain('お持ちですか');
    expect(atende(dialogo('a2-06'))).toContain('お持ちですか');
    expect(atende(escuta('a2-04').tarefa!.falas)).toContain('お持ちですか');
    expect(atende(escuta('a2-06').tarefa!.falas)).toContain('お持ちですか');
    expect(atende(escuta('a2-11').tarefa!.falas)).toContain('お待ちください');
    // A recepção do hospital não arrisca diagnóstico.
    expect(atende(escuta('a2-11').tarefa!.falas)).not.toContain('かもしれません');
  });

  // しょうしょうまってください (少々 com o pedido comum) e しょうしょうまっていただけませんか soavam errados.
  it('少々 vem com おまちください, nunca com まってください', () => {
    for (const f of tudo()) expect(f.jp, f.jp).not.toMatch(/しょうしょうまって/);
    expect(escuta('a2-08').imediatas.flatMap((i) => i.respostas.map((r) => r.jp))).toContain('しょうしょうおまちください。');
    expect(usoDa(u('a2-08')).map((e) => e.jp)).toContain('しょうしょうおまちください。');
  });

  it('o primeiro dia na konbini ensina いらっしゃいませ, おまちください e かしこまりました', () => {
    const d = dialogo('a2-09').map((f) => f.jp).join('');
    for (const x of ['いらっしゃいませ', 'お待ちください', 'かしこまりました', '今日からおせわになります']) expect(d).toContain(x);
    // E a escuta do primeiro dia é na konbini, não em reunião de escritório.
    expect(escuta('a2-09').tarefa!.falas.map((f) => f.jp).join('')).not.toMatch(/かいぎ|かちょう/);
  });

  it('quem paga não pede o troco: o caixa é que devolve', () => {
    expect(usoDa(u('a2-06')).map((e) => e.jp)).not.toContain('おつりをください。');
  });

  // A fala do diálogo da a2-08 tinha nota (しつれいします ao sair), mas a tela não mostrava.
  it('a nota da fala aparece no diálogo, na escuta e no Palavras em uso', () => {
    const tela = readFileSync('src/curso/CursoTela.tsx', 'utf8');
    expect(tela).toMatch(/f\.nota/);
    expect(tela).toMatch(/q\.exemplo\.nota/);
    expect(readFileSync('src/curso/PartesNovas.tsx', 'utf8')).toMatch(/f\.nota/);
  });
});

describe('papéis e registro', () => {
  const a2 = UNIDADES.filter((x) => x.id.startsWith('a2-'));

  // O Tanaka é o professor: o aluno o chama de 先生, nunca de たなかさん nem de たなかくん.
  it('ao professor Tanaka ninguém diz たなかさん nem たなかくん', () => {
    for (const f of tudo()) expect(f.jp, f.jp).not.toMatch(/たなか(さん|くん)/);
  });

  it('Rafael e Yamada, já amigos, falam no casual no A2', () => {
    const entreAmigos = [
      ...['a2-01', 'a2-07', 'a2-12', 'a2-15', 'a2-17'].flatMap((id) => dialogo(id)),
      // A escuta da a2-13 virou o restaurante (segunda rodada, 04/12): a de casual entre os dois é a da a2-15.
      ...escuta('a2-15').tarefa!.falas,
    ];
    for (const f of entreAmigos) {
      expect(['Rafael', 'Yamada'], f.jp).toContain(f.quem);
      expect(f.jp, f.jp).not.toMatch(/です|ます|ください/);
    }
    for (const x of a2) {
      const d = dialogoDa(x)?.falas ?? [];
      if (d.some((f) => f.quem === 'Yamada')) expect(d.map((f) => f.jp).join(''), x.id).not.toContain('はじめまして');
    }
  });

  it('mãe e filho falam no casual', () => {
    const daMae = a2.flatMap((x) => escutaDa(x)?.imediatas ?? []).filter((i) => i.quem === 'Mãe');
    expect(daMae.length).toBeGreaterThan(1);
    for (const i of daMae) {
      expect(i.fala.jp, i.fala.jp).not.toMatch(/です|ます|ください/);
      expect(i.respostas[0]!.jp, i.respostas[0]!.jp).not.toMatch(/です|ます/);
    }
  });
});

describe('あなた e as reações curtas', () => {
  // A nota do curso diz que o japonês evita あなた; as frases de diálogo, escuta e uso não podiam usar.
  it('ninguém chama o outro de あなた na conversa', () => {
    for (const f of tudo()) expect(f.jp, f.jp).not.toContain('あなた');
  });

  it('os diálogos reagem ao que ouvem: そうですか, いいですね, なるほど', () => {
    const reage = /^(そうですか|いいですね|いいね|なるほど|ほんとう)/;
    const com = UNIDADES.filter((x) => dialogoDa(x)?.falas.some((f) => reage.test(f.jp)));
    expect(com.length).toBeGreaterThanOrEqual(10);
    expect(dialogo('a1-02').map((f) => f.jp)).toContain('そうですか。');
    expect(dialogo('a2-14').map((f) => f.jp)).toContain('なるほど。');
    // Convite se aceita com いいですね, não com 見たいです.
    expect(dialogo('a1-12').map((f) => f.jp)).not.toContain('見たいです。');
  });
});

describe('falas que um nativo diria', () => {
  it('não gostar é 好きじゃありません; きらい fica para "detesto"', () => {
    expect(escuta('a1-05').tarefa!.falas.map((f) => f.jp)).toContain('いいえ、コーヒーは好きじゃありません。');
    for (const f of escuta('a1-05').tarefa!.falas) expect(f.jp).not.toContain('きらい');
  });

  it('a quem parece mal se pergunta どうしたんですか, não どうしてかなしいんですか', () => {
    for (const f of tudo()) expect(f.jp, f.jp).not.toContain('どうしてかなしい');
    expect(escuta('a2-15').imediatas.map((i) => i.fala.jp)).toContain('どうしたんですか？');
  });

  it('na despedida, おせわになりました se devolve com こちらこそ', () => {
    const i = escuta('a2-19').imediatas.find((x) => x.fala.jp.includes('おせわになりました'))!;
    expect(i.respostas[0]!.jp).toBe('こちらこそ、おせわになりました。');
  });

  it('frase que soa dura vem com nota de quando usar', () => {
    for (const jp of ['いやです。', 'それはちがいます。', 'おさけがきらいです。']) {
      expect(usoDa(u('a1-15')).concat(usoDa(u('a1-05'))).find((e) => e.jp === jp)?.nota, jp).toBeTruthy();
    }
    expect(usoDa(u('a2-03')).find((e) => e.jp === 'しつれいですよ。')?.nota).toBeTruthy();
  });
});

describe('leitura do mundo real', () => {
  it('o A1 lê textos da rua (cardápio, cartaz, placa, aviso) dentro da parte de leitura', () => {
    const tipos = UNIDADES.filter((x) => x.nivel === 'A1').flatMap((x) => blocosDa(x).flatMap((b) => (b.tipo === 'leitura' && b.aplicada ? [b.aplicada.tipo] : [])));
    for (const t of ['Cardápio', 'Cartaz na porta', 'Placa na estação', 'Aviso no onsen']) expect(tipos).toContain(t);
    // Dentro da parte de leitura: no A1 não há parte "aplicada" à parte, e a ordem das partes não muda.
    for (const x of UNIDADES.filter((y) => y.nivel === 'A1')) expect(blocosDa(x).some((b) => b.tipo === 'aplicada'), x.id).toBe(false);
  });

  it('o fim do A2 lê texto com mais de 300 caracteres, rumo ao tamanho do N4', () => {
    for (const id of ['a2-18', 'a2-19']) expect(tamanhoDaLeitura(leituraAplicadaDa(u(id))!), id).toBeGreaterThanOrEqual(300);
  });

  // O simulado lia a leitura graduada das unidades: texto já lido, ouvido e traduzido.
  it('o simulado lê textos novos, que nenhuma unidade mostrou', () => {
    const daUnidade = new Set([...UNIDADES.flatMap((x) => leituraDa(x)?.frases ?? []), ...tudo(), ...UNIDADES.flatMap((x) => leituraAplicadaDa(x)?.frases ?? [])].map((f) => f.jp));
    for (const sim of UNIDADES.filter((x) => x.revisao)) {
      const textos = textosDoSimulado(sim);
      expect(textos.length, sim.id).toBeGreaterThanOrEqual(4);
      for (const { t, perguntas } of textos) {
        // Cabeçalho curto ("ラファエルさんへ") pode repetir; frase de verdade, não.
        for (const f of t.frases) if ([...f.jp].length > 9) expect(daUnidade.has(f.jp), f.jp).toBe(false);
        expect(perguntas.length, t.titulo).toBeGreaterThanOrEqual(2);
        for (const p of perguntas) {
          expect(t.frases[p.apoio], p.pergunta).toBeDefined();
          expect(new Set([p.certa, ...p.erradas]).size).toBe(4);
          expect(`${p.pergunta}${p.certa}${p.erradas.join('')}`).not.toMatch(/[぀-ヿ一-鿿]/u);
        }
      }
      const novas = new Set(textos.flatMap((x) => x.t.frases.map((f) => f.jp)));
      for (const codigo of ['K7QH', 'A2B3', 'ZZ99']) {
        const leitura = montarProva(sim, codigo).questoes.filter((q) => q.secao === 'leitura');
        expect(leitura.length, sim.id).toBeGreaterThan(0);
        for (const q of leitura) if ('frase' in q && q.frase) expect(novas.has(q.frase.jp), `${sim.id} ${q.frase.jp}`).toBe(true);
      }
    }
  });
});

// Segunda rodada da auditoria (03/12/2026, noite, pilar 2): a Yamada, já amiga casual desde a a1-16,
// voltava ao です/ます em 8 escutas, e os "Amigo/Amiga" das respostas imediatas também. A história se
// contradizia (o Rafael, que mora no Japão, "nunca foi ao Japão" na a1-17; "voltar para Tóquio" na
// despedida de quem vai para o Brasil), e a nota da a1-13 era desmentida na fala seguinte.
describe('amigos no casual também nas escutas, e a história sem contradição', () => {
  const depoisDoCasual = UNIDADES.filter((x) => x.ordem >= u('a1-16').ordem);
  // ました, ません e ましょう também são polidos (a "Amiga" da a2-03 passava com だれにもらいましたか).
  const POLIDO = /です|ます|ました|ません|ましょう|ください|でしょう/;

  it('nas escutas de tarefa, Rafael e Yamada só falam no casual depois da a1-16', () => {
    let conversas = 0;
    for (const x of depoisDoCasual) {
      const falas = escutaDa(x)?.tarefa?.falas ?? [];
      if (!falas.some((f) => f.quem === 'Yamada')) continue;
      conversas++;
      for (const f of falas) {
        expect(['Rafael', 'Yamada'], `${x.id}: ${f.jp}`).toContain(f.quem);
        expect(f.jp, `${x.id}: ${f.jp}`).not.toMatch(POLIDO);
      }
    }
    expect(conversas).toBeGreaterThanOrEqual(8);
  });

  it('quem é Amigo ou Amiga numa resposta imediata fala no casual, e a resposta certa também', () => {
    let amigos = 0;
    for (const x of depoisDoCasual)
      for (const i of escutaDa(x)?.imediatas ?? []) {
        if (!/Amig|Yamada/.test(i.quem)) continue;
        amigos++;
        for (const t of [i.fala.jp, ...i.respostas.map((r) => r.jp)]) expect(t, `${x.id}: ${t}`).not.toMatch(POLIDO);
      }
    expect(amigos).toBeGreaterThan(0);
  });

  it('o Rafael mora no Japão: depois da a1-07 ninguém pergunta se ele já foi ao Japão, e ele volta para o Brasil', () => {
    const depoisDoJapao = UNIDADES.filter((x) => x.ordem > u('a1-07').ordem);
    for (const x of depoisDoJapao)
      for (const f of [...(dialogoDa(x)?.falas ?? []), ...frasesDaEscuta(x)]) {
        expect(f.jp, `${x.id}: ${f.jp}`).not.toMatch(/日本に行ったこと|日本へ旅行/);
        expect(f.jp, `${x.id}: ${f.jp}`).not.toMatch(/東京にもどって/);
      }
    // Esteve no onsen na a1-15: na a1-17 não diz que nunca entrou.
    expect(dialogo('a1-17').map((f) => f.jp).join('')).not.toContain('一回もありません');
  });

  it('a nota da a1-13 não é desmentida: pedir na aula para repetir cabe, favor de quem não tem obrigação não', () => {
    const nota = dialogo('a1-13').find((f) => f.nota)!.nota!;
    expect(nota).toMatch(/repita|devagar/);
    expect(nota).toMatch(/favor/);
  });
});

// Terceira rodada da auditoria (04/12/2026, pilar 2): o conserto da história parou no diálogo e na escuta.
// As leituras ainda diziam que o Rafael nunca foi ao Japão (a1-17) e que vai no ano que vem (a2-01),
// davam a ele um irmão e um cachorro (a2-15), a Yamada era funcionária de empresa e casada, e o bilhete
// do trabalho vinha assinado por ela.
describe('a história também nas leituras', () => {
  const depoisDoJapao = UNIDADES.filter((x) => x.ordem > u('a1-07').ordem);
  const textos = (x: Unidade) => [
    ...(leituraDa(x)?.frases ?? []).map((f) => ({ onde: `leitura ${x.id}`, jp: f.jp, autor: '' })),
    ...(leituraAplicadaDa(x)?.frases ?? []).map((f) => ({ onde: `aplicada ${x.id}`, jp: f.jp, autor: leituraAplicadaDa(x)!.tipo })),
    ...(leituraMediaDa(x)?.frases ?? []).map((f) => ({ onde: `media ${x.id}`, jp: f.jp, autor: leituraMediaDa(x)!.tipo })),
    ...textosDoSimulado(x).flatMap((t) => t.t.frases.map((f) => ({ onde: `simulado ${x.id} ${t.t.titulo}`, jp: f.jp, autor: t.t.titulo }))),
  ];

  it('o Rafael mora no Japão: nenhuma leitura depois da a1-07 diz que ele ainda vai ou nunca foi', () => {
    for (const x of depoisDoJapao)
      for (const t of textos(x)) expect(t.jp, `${t.onde}: ${t.jp}`).not.toMatch(/日本[にへ](行った|行く|行きたい|旅行)|日本へ旅行/);
  });

  it('a família do Rafael é pai, mãe e irmã: irmão e cachorro só em texto de outra pessoa, dito na tela', () => {
    let outro = 0;
    for (const x of UNIDADES)
      for (const t of textos(x)) {
        if (!/兄|犬/.test(t.jp) || !/家族|家に|わたし/.test(t.jp)) continue;
        expect(t.autor, `${t.onde}: ${t.jp}`).toMatch(/da (?!Yamada)[A-Z][a-z]+/);
        outro++;
      }
    expect(outro).toBeGreaterThan(0);
  });

  it('a Yamada é colega de turma: nem funcionária de empresa, nem casada, nem assina bilhete do trabalho', () => {
    for (const x of UNIDADES) {
      const falas = [...(dialogoDa(x)?.falas ?? []), ...frasesDaEscuta(x)].filter((f) => 'quem' in f && (f as { quem: string }).quem === 'Yamada');
      for (const f of falas) expect(f.jp, `${x.id}: ${f.jp}`).not.toMatch(/会社員|けっこん/);
      for (const t of textos(x)) if (/やまだ/.test(t.jp)) expect(t.jp, `${t.onde}: ${t.jp}`).not.toMatch(/会社員|けっこん/);
    }
    expect(leituraAplicadaDa(u('a2-09'))!.frases.at(-1)!.jp).not.toMatch(/やまだ/);
  });

  it('a vaga da a2-07 é a konbini da leitura, do diálogo e da escuta; o hotel da a2-08 é dito outra vaga', () => {
    expect(leituraDa(u('a2-07'))!.frases.map((f) => f.jp).join('')).toContain('コンビニ');
    expect(escuta('a2-07').tarefa!.contexto).toMatch(/konbini/);
    expect(escuta('a2-08').tarefa!.contexto).toMatch(/também tentou/);
    expect(leituraAplicadaDa(u('a2-08'))!.tipo).toMatch(/outra vaga/);
  });
});
