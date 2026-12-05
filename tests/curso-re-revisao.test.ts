// @vitest-environment node
// Re-revisão pedagógica de 02/12/2026 (Revisor 2): cada achado corrigido tem o caso aqui.
import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { unidadePorId } from '../src/curso/motor';
import { AULAS_DO_CURSO } from '../src/content/curso/aulas';
import { DIALOGOS } from '../src/content/curso/dialogos';
import { ESCUTAS } from '../src/content/curso/escutas';
import { EXEMPLOS, type ExemploLinha } from '../src/content/curso/exemplos';
import { FRASES_DE_USO } from '../src/content/curso/frases-uso';
import { LEITURAS } from '../src/content/curso/leituras';
import { LEITURAS_APLICADAS } from '../src/content/curso/leituras-aplicadas';
import { MODELOS, TAREFAS } from '../src/content/curso/tarefas';
import { REGRAS } from '../src/content/curso/regras';

/** Toda frase do conteúdo do curso, com de onde veio. */
function todasAsLinhas(): { onde: string; l: ExemploLinha }[] {
  const out: { onde: string; l: ExemploLinha }[] = [];
  const add = (onde: string, ls: readonly ExemploLinha[]) => ls.forEach((l) => out.push({ onde, l }));
  for (const [id, ls] of Object.entries(EXEMPLOS)) add(`exemplo ${id}`, ls);
  for (const [id, ls] of Object.entries(FRASES_DE_USO)) add(`uso ${id}`, ls);
  for (const [id, d] of Object.entries(DIALOGOS)) add(`diálogo ${id}`, d.falas);
  for (const [id, l] of Object.entries(LEITURAS)) add(`leitura ${id}`, l.frases);
  for (const [id, l] of Object.entries(LEITURAS_APLICADAS)) add(`aplicada ${id}`, l.frases);
  for (const [id, e] of Object.entries(ESCUTAS)) {
    add(`escuta ${id}`, e.tarefa?.falas ?? []);
    for (const i of e.imediatas) add(`imediata ${id}`, [i.fala, ...i.respostas]);
  }
  for (const [id, ms] of Object.entries(MODELOS)) for (const m of ms) add(`modelo ${id}`, m ?? []);
  return out;
}

const tem = (l: ExemploLinha, peca: string) => l.pecas.some((p) => p.split('=')[0]!.split('<')[0] === peca);

describe('re-revisão de 02/12/2026', () => {
  // escutas.ts e tarefas.ts traduziam かぜ como "gripe"; gripe é インフルエンザ.
  it('かぜ é resfriado, nunca gripe', () => {
    const erradas = todasAsLinhas().filter(({ l }) => tem(l, 'かぜ') && /gripe/i.test(l.pt));
    expect(erradas.map(({ onde, l }) => `${onde}: ${l.pt}`)).toEqual([]);
  });

  // A resposta certa a 今何をしているんですか era 食べたところです (acabei de comer).
  it('quem pergunta o que você está fazendo ouve 〜ているところです', () => {
    const i = ESCUTAS['a2-17']!.imediatas.find((x) => x.fala.pt === 'O que você está fazendo agora?')!;
    expect(i.respostas[0].pecas.join(' ')).toContain('食べている');
    expect(i.respostas[0].pecas).toContain('ところ');
  });

  // Na escuta da a2-08, a recepcionista dizia ぶちょうは もうすぐ いらっしゃいます a um candidato.
  it('quem atende alguém de fora fala do próprio chefe com humildade, e a regra ensina isso antes', () => {
    const daCasa = new Set(['Recepcionista', 'Funcionária', 'Funcionário', 'Vendedora', 'Atendente', 'Funcionária do banco']);
    const chefes = ['ぶちょう', '店長', '社長', 'かちょう'];
    const erradas: string[] = [];
    for (const [id, e] of Object.entries(ESCUTAS))
      for (const f of e.tarefa?.falas ?? [])
        if (daCasa.has(f.quem) && chefes.some((c) => tem(f, c)) && tem(f, 'いらっしゃいます')) erradas.push(`${id}: ${f.pt}`);
    for (const [id, d] of Object.entries(DIALOGOS))
      for (const f of d.falas)
        if (daCasa.has(f.quem) && chefes.some((c) => tem(f, c)) && tem(f, 'いらっしゃいます')) erradas.push(`${id}: ${f.pt}`);
    expect(erradas).toEqual([]);
    expect(ESCUTAS['a2-08']!.tarefa!.falas.some((f) => f.quem === 'Recepcionista' && tem(f, 'まいります'))).toBe(true);
    expect(REGRAS.kenjougo!.regra).toMatch(/de fora.*まいります/);
  });

  // Respostas imediatas com errada absurda (いいえ、にもつです; はい、カードです) se eliminavam sem ouvir.
  // A errada tem de ser um mal-entendido possível, e não a palavra da fala com です.
  it('resposta imediata: nenhuma errada é só uma palavra da fala com です', () => {
    const base = (p: string) => p.split('=')[0]!.split('<')[0]!;
    const absurdas: string[] = [];
    for (const [id, e] of Object.entries(ESCUTAS))
      for (const i of e.imediatas) {
        // As palavras da fala usadas como coisa (com partícula depois): にもつを, サインを, たなかさん.
        const fp = i.fala.pecas.map(base);
        const daFala = new Set(fp.filter((_, k) => ['を', 'が', 'は', 'の', 'に', 'で', 'へ', 'しか', 'さん', 'ほど', 'と'].includes(fp[k + 1] ?? '')));
        for (const r of i.respostas.slice(1)) {
          const resto = r.pecas.map(base).filter((p) => !['はい', 'いいえ', 'ええ', 'うん', '、'].includes(p));
          const semFim = resto.at(-1) === 'よ' || resto.at(-1) === 'ね' ? resto.slice(0, -1) : resto;
          if (semFim.length === 2 && ['です', 'じゃありません', 'でした'].includes(semFim.at(-1) ?? '') && semFim.slice(0, -1).every((p) => daFala.has(p)))
            absurdas.push(`${id} ${i.fala.pt} → ${r.pt}`);
        }
      }
    expect(absurdas).toEqual([]);
  });

  // A previsão das cerejeiras (a2-17) falava de tufão, que não é da primavera.
  it('a previsão do tempo da primavera não tem tufão', () => {
    const l = LEITURAS_APLICADAS['a2-17']!;
    expect(l.frases.some((f) => tem(f, 'さくら'))).toBe(true);
    expect(l.frases.filter((f) => tem(f, '台風')).map((f) => f.pt)).toEqual([]);
    expect(l.perguntas.flatMap((q) => [q.certa, ...q.erradas]).filter((t) => /tufão/i.test(t))).toEqual([]);
  });

  // ふりこむ é transferir; o aviso do banco (a2-05) chamava de depósito.
  it('ふりこむ é transferência, não depósito', () => {
    const erradas = todasAsLinhas().filter(({ l }) => l.pecas.some((p) => p.startsWith('ふりこ')) && /deposit|depósito/i.test(l.pt));
    expect(erradas.map(({ onde, l }) => `${onde}: ${l.pt}`)).toEqual([]);
    expect(LEITURAS_APLICADAS['a2-05']!.titulo).toBe('A taxa de transferência vai mudar');
  });

  // Quem recolhe a bicicleta parada em lugar proibido é a prefeitura, não a polícia (a2-16).
  it('a bicicleta parada em frente à estação é recolhida pela prefeitura', () => {
    const f = LEITURAS_APLICADAS['a2-16']!.frases.find((x) => tem(x, '自転車') && x.pecas.some((p) => p.startsWith('持っていきます')))!;
    expect(f.pecas).toContain('くやくしょ');
    expect(f.pecas).not.toContain('けいさつ');
  });

  // O e-mail da empresa (a2-08) começava com ラファエルさんへ; empresa escreve ラファエルさま.
  it('e-mail de empresa começa com さま, e さま é ensinada na unidade', () => {
    expect(LEITURAS_APLICADAS['a2-08']!.frases[0]!.pecas).toEqual(['ラファエル', 'さま']);
    expect(palavrasDa(unidadePorId('a2-08')!).some((p) => p.jp === 'さま')).toBe(true);
  });

  // やまだ era amiga, gerente da loja (a2-07), chefe de departamento (a2-08) e colega: confundia quem ouve.
  // Desde 04/12/2026 o anúncio da a2-07 é de fábrica, e fábrica não tem 店長: o contato é só a きむら.
  it('o contato da a2-07 e a chefe da a2-08 têm outro nome que não やまだ', () => {
    for (const id of ['a2-07', 'a2-08']) {
      const f = LEITURAS_APLICADAS[id]!.frases.filter((x) => tem(x, 'れんらく') || tem(x, 'ぶちょう'));
      expect(f.length, id).toBeGreaterThan(0);
      for (const x of f) expect(x.pecas, `${id} ${x.pt}`).not.toContain('やまだ');
    }
  });

  // 十四日いないに (以内) se confundia com いない de não estar: a palavra avisa a diferença.
  it('いない de prazo explica que não é o いない de não estar', () => {
    const p = palavrasDa(unidadePorId('a2-04')!).find((x) => x.jp === 'いない')!;
    expect(p.nota).toMatch(/以上/);
    expect(p.nota).toMatch(/não estar/);
  });

  // A entrevista da a2-08 fechava seca (じきゅうはいくらですか) e sem despedida.
  it('a entrevista da a2-08 pergunta com cuidado e se despede', () => {
    const falas = DIALOGOS['a2-08']!.falas;
    expect(falas.some((f) => tem(f, 'うかがっても'))).toBe(true);
    expect(falas.some((f) => tem(f, 'じきゅう') && tem(f, 'でしょう'))).toBe(true);
    expect(falas.at(-1)!.pecas).toEqual(['しつれいします']);
  });

  // a2-19: もどったら、…通ったらどうですか tinha dois たら seguidos.
  it('nenhuma fala da escuta tem dois たら seguidos', () => {
    const duplas: string[] = [];
    for (const [id, e] of Object.entries(ESCUTAS))
      for (const f of e.tarefa?.falas ?? []) if (f.pecas.filter((p) => /たら(=|<|$)/.test(p.split('<')[0]!)).length > 1) duplas.push(`${id}: ${f.pt}`);
    expect(duplas).toEqual([]);
  });

  // a1-19: o Rafael respondia com でしょう como se fosse a previsão do tempo; agora cita a TV antes
  // (e, com a Yamada, fala no casual: と思う no lugar de でしょう).
  it('na escuta da a1-19, o palpite do Rafael vem depois de ele dizer onde viu o tempo', () => {
    const falas = ESCUTAS['a1-19']!.tarefa!.falas;
    const i = falas.findIndex((f) => f.quem === 'Rafael' && (tem(f, 'でしょう') || tem(f, 'おもう')));
    expect(i).toBeGreaterThan(0);
    expect(falas[i - 1]!.quem).toBe('Rafael');
    expect(falas[i - 1]!.pecas).toContain('テレビ');
  });

  // Ao elogio じょうずになりましたね, a resposta era いいえ、まだですよ ("ainda não"); o costume é まだまだです.
  it('o elogio ao japonês se responde com まだまだです, ensinada antes', () => {
    const i = ESCUTAS['a2-14']!.imediatas.find((x) => tem(x.fala, 'じょうずに'))!;
    expect(i.respostas[0].pecas).toEqual(['いいえ', '、', 'まだまだ', 'です']);
    expect(palavrasDa(unidadePorId('a1-17')!).some((p) => p.jp === 'まだまだ')).toBe(true);
  });

  // O modelo tinha menos frases do que a tarefa pedia (a1-06, a2-12, a2-17, a2-18) e a a2-08 não
  // tinha o ponto forte.
  it('a resposta-modelo tem pelo menos as frases que a tarefa pede', () => {
    const numero: Record<string, number> = { duas: 2, três: 3, quatro: 4, cinco: 5 };
    const curtas: string[] = [];
    for (const [id, ts] of Object.entries(TAREFAS))
      ts.forEach((t, k) => {
        const m = /(duas|três|quatro|cinco) frases/.exec(t);
        const modelo = MODELOS[id]?.[k];
        if (m && modelo && modelo.length < numero[m[1]!]!) curtas.push(`${id} tarefa ${k + 1}: pede ${m[1]}, tem ${modelo.length}`);
      });
    expect(curtas).toEqual([]);
    expect(MODELOS['a2-08']![0]!.some((l) => tem(l, 'ちょうしょ'))).toBe(true);
  });

  // O cartão de idade, でしょう, ので, しろ/こい e がる foi corrigido, mas a aula falada continuava antiga.
  it('a aula falada traz a mesma correção do cartão', () => {
    const fala = (u: string, ponto: string) => AULAS_DO_CURSO[u]!.find((q) => q.ex === ponto)!.fala;
    expect(fala('a1-02', 'nansai')).toMatch(/はたち/);
    expect(fala('a1-02', 'nansai')).toMatch(/じゅっさい/);
    expect(fala('a1-19', 'deshou')).toMatch(/さむいでしょう/);
    expect(fala('a2-06', 'node')).toMatch(/なので/);
    expect(fala('a2-10', 'meirei')).toMatch(/しろ.*こい/);
    expect(fala('a2-15', 'garu')).toMatch(/sentimento/);
  });

  // O A1 só tinha escuta nas unidades 11, 12, 15, 18 e 19, e a da 15 quase repetia o diálogo.
  it('toda unidade do A1 com conteúdo novo tem escuta, que não repete o diálogo', () => {
    const jp = (l: ExemploLinha) => l.pecas.map((p) => p.split('=')[0]!.split('<')[0]).join('');
    for (let n = 1; n <= 19; n++) {
      const id = `a1-${String(n).padStart(2, '0')}`;
      const e = ESCUTAS[id];
      expect(e?.tarefa, id).toBeDefined();
      expect(e!.imediatas.length, id).toBeGreaterThanOrEqual(2);
      const doDialogo = new Set((DIALOGOS[id]?.falas ?? []).map(jp));
      const repetidas = e!.tarefa!.falas.filter((f) => f.pecas.length > 2 && doDialogo.has(jp(f)));
      expect(repetidas.map((f) => f.pt), id).toEqual([]);
    }
  });

  // Carga desigual (TDAH): a a1-01 tinha 7 pontos de gramática.
  it('も passa para a unidade 2, e a unidade 1 fica com 6 pontos', () => {
    expect(unidadePorId('a1-01')!.gramatica).not.toContain('mo');
    expect(unidadePorId('a1-02')!.gramatica).toContain('mo');
    // Auditoria dos 5 pilares (03/12): os cumprimentos entram na unidade 1; são vocabulário, sem forma
    // nova, e só contam como ponto para ter regra e exemplos. A gramática de verdade continua em 6.
    expect(unidadePorId('a1-01')!.gramatica.filter((g) => g !== 'aisatsu').length).toBeLessThanOrEqual(6);
  });

  // A a1-04 tinha 6 pontos; os contadores (josuushi) vão para a compra de roupa (a1-11, まい e ほん).
  it('os contadores passam para a a1-11, com um exemplo de roupa', () => {
    expect(unidadePorId('a1-04')!.gramatica).not.toContain('josuushi');
    expect(unidadePorId('a1-11')!.gramatica).toContain('josuushi');
    expect(EXEMPLOS.josuushi!.some((e) => tem(e, 'シャツ'))).toBe(true);
  });

  // A a1-16 não tinha kanji nenhum e a a1-17 tinha 11: 今 e 半 vão para a 16.
  it('a a1-16 ganha 今 e 半', () => {
    // O 先 さき da a1-16 (segunda rodada, 04/12) é leitura nova de kanji já visto, não kanji novo.
    expect(unidadePorId('a1-16')!.kanji.map((k) => k.k).filter((k) => k !== '先')).toEqual(['今', '半']);
    expect(unidadePorId('a1-17')!.kanji.some((k) => k.k === '半')).toBe(false);
  });

  // A a2-06 tinha 47 partes; o と condicional (virando à direita, tem) foi para a a2-16, de caminhos.
  it('o と condicional mora na a2-16 e nada antes dela o usa', () => {
    expect(unidadePorId('a2-06')!.gramatica).not.toContain('to-condicao');
    expect(unidadePorId('a2-16')!.gramatica).toContain('to-condicao');
    expect(AULAS_DO_CURSO['a2-16']!.some((q) => q.ex === 'to-condicao')).toBe(true);
    const unidadeDoPonto: Record<string, string> = {};
    for (const u of UNIDADES) for (const g of u.gramatica) unidadeDoPonto[g] = u.id;
    const antes = (id: string) => id.startsWith('a1-') || (id.startsWith('a2-') && id < 'a2-16');
    const erradas = todasAsLinhas().filter(({ onde, l }) => {
      const [tipo, chave] = onde.split(' ');
      const id = tipo === 'exemplo' ? unidadeDoPonto[chave!] : chave;
      if (!id || !antes(id)) return false;
      const ps = l.pecas.map((p) => p.split('=')[0]!.split('<')[0]!);
      return ps.some((p, k) => p === 'と' && ps[k + 1] === '、' && /[うくぐすつぬぶむる]$/.test(ps[k - 1] ?? ''));
    });
    expect(erradas.map(({ onde, l }) => `${onde}: ${l.pt}`)).toEqual([]);
  });

  // A regra de に × で não avisava que すむ e のる levam に, e o curso usa ブラジルにすんでいます.
  it('a regra de に × で avisa que すむ e のる levam に', () => {
    expect(REGRAS['contraste-ni-de']!.regra).toMatch(/すむ[^.]*のる|のる[^.]*すむ/);
    const todas = ['a1-12', 'a1-13', 'a1-14', 'a1-15'].flatMap((id) => palavrasDa(unidadePorId(id)!));
    expect(todas.find((p) => p.jp === 'すんでいます')?.nota ?? '').toContain('に');
  });
});
