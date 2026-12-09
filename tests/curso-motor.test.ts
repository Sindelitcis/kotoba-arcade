// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { palavrasDa, UNIDADES } from '../src/content/curso';
import { VERSAO_DO_MODULO0 } from '../src/curso/modulo0';
import { DIALOGOS } from '../src/content/curso/dialogos';
import { exemplosDoPonto, kanjiAte, partesDaFala } from '../src/curso/exemplos';
import { tabelaDoPonto } from '../src/curso/formas';
import { REGRAS } from '../src/content/curso/regras';
import { apresentar, foiApresentado } from '../src/core/ensino';
import { seededRng } from '../src/core/rng';
import type { CardState } from '../src/core/srs';
import { cartaoDaPalavra, cartaoDoKanji, cartaoDoPonto, explicacaoDoKanji, falasDoCurso, mudaNoCartao, significadoDoKanji } from '../src/curso/cartoes';
import {
  blocosDa,
  parteDasPalavras,
  cartaDaPalavra,
  cartasDoKanji,
  concluiuBlocos,
  emLotes,
  explicacaoDoErro,
  montarPergunta,
  parecenca,
  ensureCursoSave,
  itensAte,
  itensDaRevisao,
  itensDoBloco,
  kanjiDoBloco,
  montarBlocos,
  itensDoMiniteste,
  liberada,
  PERGUNTAS_DO_MINITESTE,
  ondeContinuar,
  proximaLicao,
  registrarBloco,
  registrarProva,
  venceu,
  type Bloco,
  type ItemPratica,
  unidadePorId,
  VERSAO_DAS_PARTES,
  TAMANHO_ATE_V7,
  TAMANHO_DAS_PARTES,
} from '../src/curso/motor';
import PARTES_V9 from './fixtures/partes-v9.json';
import PARTES_V10 from './fixtures/partes-v10.json';
import PARTES_V11 from './fixtures/partes-v11.json';
import PARTES_V12 from './fixtures/partes-v12.json';
import PARTES_V13 from './fixtures/partes-v13.json';
import PARTES_V14 from './fixtures/partes-v14.json';
import PARTES_V15 from './fixtures/partes-v15.json';
import PARTES_V16 from './fixtures/partes-v16.json';
import PARTES_V17 from './fixtures/partes-v17.json';
import PARTES_V18 from './fixtures/partes-v18.json';
import ESCRITA_ANTIGA from '../src/curso/retratos/escrita-antes-da-v11.json';
// A palavra que perdeu o kanji (versão 11) é a mesma que a pessoa viu com kanji.
const antiga = (x: string): string => (ESCRITA_ANTIGA as Record<string, string>)[x] ?? x;
import { GRAMATICA_EM_KANA } from '../src/content/curso/exemplos';
import { Pratica } from '../src/curso/pratica';

const DIA = 86_400_000;

/** As cartas que o bloco apresenta (o que a tela faz no fim da apresentação). */
function cartasDoBloco(b: Bloco): string[] {
  return [...(b.tipo === 'palavras' ? b.palavras.map(cartaDaPalavra) : []), ...kanjiDoBloco(b).flatMap(cartasDoKanji)];
}

describe('blocos da unidade', () => {
  it('lotes do mesmo tamanho, nunca mais de 5', () => {
    expect(emLotes([...Array(21).keys()]).map((l) => l.length)).toEqual([5, 4, 4, 4, 4]);
    expect(emLotes([...Array(5).keys()]).map((l) => l.length)).toEqual([5]);
    expect(emLotes([...Array(6).keys()]).map((l) => l.length)).toEqual([3, 3]);
    expect(emLotes([])).toEqual([]);
  });

  it('toda unidade começa pelo objetivo e passa por cada palavra e cada kanji uma vez', () => {
    for (const u of UNIDADES) {
      const bs = blocosDa(u);
      expect(bs[0]?.tipo, u.id).toBe('objetivo');
      expect(new Set(bs.map((b) => b.id)).size, u.id).toBe(bs.length);
      const palavras = bs.flatMap((b) => (b.tipo === 'palavras' ? b.palavras.map((p) => p.jp) : []));
      // Cada palavra uma vez; as do primeiro ponto de gramática vêm primeiro (VERSAO_DAS_PARTES 7).
      expect([...palavras].sort(), u.id).toEqual(palavrasDa(u).map((p) => p.jp).sort());
      const kanji = bs.flatMap(kanjiDoBloco);
      expect(kanji.length, u.id).toBe(u.kanji.length);
      for (const k of u.kanji) expect(kanji, `${u.id} ${k.k}`).toContain(k);
      // O kanji que entra no cartão da palavra (一, いち) não conta: é o mesmo cartão.
      for (const b of bs) if (b.tipo === 'palavras' || b.tipo === 'kanji') expect(itensDoBloco(b).length - (b.tipo === 'palavras' ? (b.kanji?.length ?? 0) : 0), b.id).toBeLessThanOrEqual(5);
      // Cada ponto num cartão só, na ordem do currículo (a aula cita o ponto de antes).
      const pontos = bs.flatMap((b) => (b.tipo === 'gramatica' ? b.pontos : []));
      expect(pontos, u.id).toEqual(u.gramatica);
      expect(bs.filter((b) => b.tipo === 'dialogo').length, u.id).toBe(DIALOGOS[u.id] ? 1 : 0);
    }
  });

  // Ensinar antes de cobrar: o ponto entra quando tudo o que os exemplos, a tabela e a aula dele
  // usam desta unidade já foi apresentado (as palavras de unidades anteriores já foram vistas).
  it('a gramática entra intercalada, só depois das palavras e dos kanji de que precisa', () => {
    let intercaladas = 0;
    for (const u of UNIDADES) {
      const daUnidade = new Set(palavrasDa(u).map((p) => p.jp));
      const kanjiDaUnidade = new Set(u.kanji.map((k) => k.k));
      const vistas = new Set<string>();
      const kanjiVistos = new Set<string>();
      const bs = blocosDa(u);
      const confere = (rotulo: string, t: string | undefined) => {
        if (!t) return;
        if (daUnidade.has(t)) expect(vistas.has(t), `${rotulo}: ${t}`).toBe(true);
        for (const c of t.match(/[一-鿿々]/gu) ?? []) if (kanjiDaUnidade.has(c)) expect(kanjiVistos.has(c), `${rotulo}: kanji ${c}`).toBe(true);
      };
      bs.forEach((b, i) => {
        if (b.tipo === 'palavras') for (const p of b.palavras) vistas.add(p.jp);
        for (const k of kanjiDoBloco(b)) kanjiVistos.add(k.k);
        if (b.tipo === 'gramatica') {
          if (bs.slice(i).some((x) => x.tipo === 'palavras')) intercaladas++;
          for (const g of b.pontos) {
            // O exemplo do cartão; os outros são conferidos no montar (os que não cabem lá ficam para o fim).
            for (const e of exemplosDoPonto(g).slice(0, 1))
              for (const p of e.pecas) {
                confere(`${b.id} ${g}`, p.t);
                confere(`${b.id} ${g}`, p.base);
              }
            for (const l of tabelaDoPonto(g, u)?.linhas ?? []) for (const f of l.formas) confere(`${b.id} ${g} tabela`, f.jp);
          }
        }
        if (b.tipo === 'aula') for (const q of b.quadros) for (const p of partesDaFala(q.fala)) if ('jp' in p) confere(`${b.id} aula`, p.jp);
        // A partícula は não é o は "dente" da unidade 18.
        if (b.tipo === 'frases')
          for (const e of b.exemplos)
            for (const p of e.pecas)
              if (!GRAMATICA_EM_KANA.has(p.t)) {
                confere(`${b.id} montar`, p.t);
                confere(`${b.id} montar`, p.base);
              }
      });
    }
    // Antes, toda a gramática vinha depois de todas as palavras: agora a maioria entra no meio.
    expect(intercaladas).toBeGreaterThanOrEqual(40);
  });

  it('o kanji vem logo depois da palavra dele, nunca antes', () => {
    for (const u of UNIDADES) {
      const vistas = new Set<string>();
      for (const b of blocosDa(u)) {
        if (b.tipo === 'palavras') for (const p of b.palavras) vistas.add(p.jp);
        for (const k of kanjiDoBloco(b)) expect(vistas.has(k.em), `${u.id}: ${k.k} antes de ${k.em}`).toBe(true);
      }
    }
  });

  it('nota cultural só entra depois de conferida contra a fonte', () => {
    for (const u of UNIDADES)
      for (const b of blocosDa(u)) if (b.tipo === 'notas') for (const n of b.notas) expect(n.conferida, `${u.id} ${n.titulo}`).toBe(true);
    const conferidas = UNIDADES.flatMap((u) => u.notas.filter((n) => n.conferida));
    const nosBlocos = UNIDADES.flatMap((u) => blocosDa(u).flatMap((b) => (b.tipo === 'notas' ? b.notas : [])));
    expect(nosBlocos.length).toBe(conferidas.length);
  });

  it('a unidade de revisão tem só o objetivo e a revisão', () => {
    for (const u of UNIDADES.filter((x) => x.revisao)) expect(blocosDa(u).map((b) => b.tipo)).toEqual(['objetivo', 'revisao']);
  });
});

describe('cartões', () => {
  // 122 dos 141 cartões de gramática vinham sem regra, e o de に (tempo) explicava へ e 行く.
  it('todo ponto de gramática tem regra e sentido próprios, só com kanji já ensinados', () => {
    const usados = new Set<string>();
    for (const u of UNIDADES)
      for (const g of u.gramatica) {
        usados.add(g);
        const c = cartaoDoPonto(g, u.id);
        expect(REGRAS[g]?.regra, g).toBeTruthy();
        expect(c.explicacao, g).toBe(REGRAS[g]!.regra);
        expect(c.pt, `${g}: sentido`).toBeTruthy();
        const ensinados = kanjiAte(u.ordem);
        for (const ch of `${c.explicacao} ${c.pt}`) if (/[一-鿿々]/u.test(ch)) expect(ensinados.has(ch), `${g}: ${ch}`).toBe(true);
      }
    expect(Object.keys(REGRAS).filter((k) => !usados.has(k))).toEqual([]);
  });

  it('a regra de に (tempo) fala de tempo, não de destino', () => {
    const c = cartaoDoPonto('ni-tempo', 'a1-06');
    expect(c.explicacao).toContain('ろくじに');
    expect(c.explicacao).not.toContain('へ');
  });

  it('todo kanji do curso tem significado e o cartão explica a leitura', () => {
    for (const u of UNIDADES)
      for (const k of u.kanji) {
        expect(significadoDoKanji(k.k), k.k).not.toBe('');
        const c = cartaoDoKanji(k, u.id);
        expect(c.leitura).toBe(k.em === k.k ? k.leitura : undefined);
        expect(c.explicacao, k.k).toContain(k.leitura);
        expect(c.explicacao, k.k).toBeTruthy();
      }
  });

  it('o cartão do kanji avisa das outras leituras e de quando elas entram', () => {
    const kin = UNIDADES.flatMap((u) => u.kanji).find((k) => k.k === '金' && k.leitura === 'きん');
    expect(kin).toBeDefined();
    expect(explicacaoDoKanji(kin!)).toMatch(/かね na unidade \d+, em (お金|おかね)/);
  });

  // O cartão de 人 na unidade 1 citava 三人, e o de 日, 曜 e 月: kanji que só vêm depois.
  it('o cartão do kanji só escreve com kanji o que já foi ensinado; o resto vai em kana', () => {
    for (const u of UNIDADES)
      for (const k of u.kanji) {
        const ensinados = kanjiAte(u.ordem);
        for (const c of explicacaoDoKanji(k).match(/[一-鿿]/gu) ?? []) expect(ensinados.has(c), `${u.id} ${k.k}: ${c}`).toBe(true);
      }
    const hito = UNIDADES[0]!.kanji.find((k) => k.k === '人' && k.leitura === 'じん')!;
    const texto = explicacaoDoKanji(hito);
    expect(texto).toContain('さんにん');
    // A leitura da mesma unidade não é "mais adiante" (日: にち e び, as duas na a1-03).
    const nichi = explicacaoDoKanji(UNIDADES.find((u) => u.id === 'a1-03')!.kanji.find((k) => k.k === '日' && k.leitura === 'にち')!);
    expect(nichi).toMatch(/Nesta unidade, também: em 月曜日 se lê び\./);
    expect(nichi).not.toMatch(/Mais adiante[^.]*び/);
    // "em 人 se lê ひと" não fechava (o aluno do zero, segunda rodada).
    const nin = UNIDADES.flatMap((u) => u.kanji).find((k) => k.k === '人' && k.leitura === 'にん')!;
    expect(explicacaoDoKanji(nin)).toMatch(/sozinho, 人 se lê ひと/);
  });

  it('kanji que muda de leitura traz a explicação da troca no cartão', () => {
    for (const u of UNIDADES) for (const k of u.kanji) if (k.muda) expect(explicacaoDoKanji(k)).toContain(mudaNoCartao(k));
  });

  it('as chaves dos cartões são únicas dentro da unidade (日 entra duas vezes na a1-03)', () => {
    for (const u of UNIDADES) {
      const chaves = [...palavrasDa(u).map((p) => cartaoDaPalavra(p).chaves[0]), ...u.kanji.map((k) => cartaoDoKanji(k, u.id).chaves[0]), ...u.gramatica.map((g) => cartaoDoPonto(g, u.id).chaves[0])];
      expect(new Set(chaves).size, u.id).toBe(chaves.length);
    }
  });

  it('tudo o que os cartões falam está na lista de gravação', () => {
    const { jp, pt } = falasDoCurso();
    const textos = new Set(jp.map((f) => f.fala.texto));
    for (const u of UNIDADES) {
      const cartoes = [...palavrasDa(u).map(cartaoDaPalavra), ...u.kanji.map((k) => cartaoDoKanji(k, u.id))];
      for (const c of cartoes)
        for (const t of c.falas) {
          if (t.tipo === 'jp') expect(textos.has(t.fala.texto), `${u.id} ${c.grande}`).toBe(true);
          if (t.tipo === 'pt') expect(pt, `${u.id} ${c.grande}`).toContain(t.texto);
        }
    }
  });
});

// O primeiro sentido, sem o que vem entre parênteses; "(contador de livros)" vira "contador de livros".
const sentido = (s: string) => (s.split(/[,;(]/)[0]!.trim() || s.replace(/[()]/g, '').split(/[,;:]/)[0]!.trim()).toLowerCase();

describe('prática: só cobra o que já foi apresentado', () => {
  /**
   * Percorre o curso inteiro (A1 e A2) com um save zerado, como a tela faz: apresenta o bloco e pratica,
   * errando de vez em quando. A cada pergunta, o alvo e todas as alternativas precisam ter
   * passado pela apresentação.
   */
  it('o curso inteiro, do zero', () => {
    let inversas = 0;
    const cards: Record<string, CardState> = {};
    const rng = seededRng(7);
    let agora = Date.UTC(2026, 10, 22);
    const apresentadas = new Set<string>();
    for (const u of UNIDADES) {
      for (const b of blocosDa(u)) {
        const cartas = cartasDoBloco(b);
        apresentar(cards, cartas, agora);
        for (const c of cartas) apresentadas.add(c);
        const itens = b.tipo === 'revisao' ? itensDaRevisao(u, cards, rng) : itensDoBloco(b);
        if (b.tipo === 'revisao') expect(itens.length).toBeGreaterThan(0);
        if (itens.length === 0) continue;
        const conhecidos = itensAte(u.ordem);
        const pr = new Pratica(itens, conhecidos, { cards, now: () => agora, rng });
        let voltas = 0;
        while (!pr.fim) {
          const p = pr.pergunta!;
          expect(apresentadas.has(p.item.carta), `${b.id}: ${p.item.id}`).toBe(true);
          expect(p.opcoes, b.id).toContain(p.certa);
          expect(p.certa).toBe(p.inversa ? p.item.jp : p.item.certa);
          if (p.inversa) {
            inversas++;
            // Só palavra já respondida antes vem ao contrário.
            expect(p.item.tipo).toBe('palavra');
          }
          expect(new Set(p.opcoes).size).toBe(p.opcoes.length);
          expect(p.opcoes.length).toBeLessThanOrEqual(4);
          for (const o of p.opcoes) if (o !== p.certa) expect(explicacaoDoErro(p, o), `${p.item.id}: ${o}`).toBeTruthy();
          for (const o of p.opcoes) {
            if (o === p.certa) continue;
            // A alternativa errada é resposta de um item do mesmo tipo já apresentado.
            const dono = conhecidos.find((i: ItemPratica) => i.tipo === p.item.tipo && (p.inversa ? i.jp : i.certa) === o && apresentadas.has(i.carta));
            expect(dono, `${b.id}: "${o}" em ${p.item.id}`).toBeDefined();
            expect(p.item.evitar, `${b.id}: ${o} também é leitura de ${p.item.destaque}`).not.toContain(o);
            // Na inversa, nenhuma errada quer dizer o mesmo que a certa.
            if (p.inversa) expect(sentido(dono!.certa)).not.toBe(sentido(p.item.certa));
          }
          const errar = rng() < 0.2;
          pr.responder(errar ? (p.opcoes.find((o) => o !== p.certa) ?? p.certa) : p.certa);
          pr.seguir();
          agora += 30_000;
          expect(++voltas).toBeLessThan(200);
        }
        agora += DIA / 4;
      }
    }
    // A prova cobra do português para o japonês: a prática também treina.
    expect(inversas).toBeGreaterThan(100);
  });

  it('errar mostra o item de novo e a pergunta volta no fim; o bloco só acaba com tudo acertado', () => {
    const u = UNIDADES[0]!;
    const b = blocosDa(u).find((x) => x.tipo === 'palavras')!;
    const cards: Record<string, CardState> = {};
    apresentar(cards, cartasDoBloco(b), 0);
    const itens = itensDoBloco(b);
    const pr = new Pratica(itens, itensAte(1), { cards, now: () => 1000, rng: seededRng(1) });
    const primeira = pr.pergunta!.item;
    const errada = pr.pergunta!.opcoes.find((o) => o !== pr.pergunta!.certa)!;
    expect(pr.responder(errada)?.certa).toBe(false);
    expect(pr.mostrarDeNovo).toBe(primeira);
    // A primeira resposta é a que vale.
    expect(pr.responder(pr.pergunta!.certa)).toBeNull();
    pr.seguir();
    const vistas: string[] = [];
    while (!pr.fim) {
      vistas.push(pr.pergunta!.item.id);
      pr.responder(pr.pergunta!.certa);
      pr.seguir();
    }
    expect(vistas[vistas.length - 1]).toBe(primeira.id);
    expect(pr.acertos).toBe(itens.length - 1);
  });

  // Eram duas até a sétima rodada da auditoria (pilar 4, M6): 50% de chute.
  it('na primeira vez, três opções', () => {
    const u = UNIDADES[0]!;
    const b = blocosDa(u).find((x) => x.tipo === 'palavras')!;
    const cards: Record<string, CardState> = {};
    apresentar(cards, cartasDoBloco(b), 0);
    const pr = new Pratica(itensDoBloco(b), itensAte(1), { cards, now: () => 1000, rng: seededRng(3) });
    expect(pr.pergunta!.opcoes.length).toBe(3);
  });

  it('a pergunta de leitura nunca põe como errada outra leitura do mesmo kanji (人: じん e ひと)', () => {
    const u = UNIDADES.find((x) => x.kanji.some((k) => k.k === '人' && k.leitura === 'ひと'))!;
    const cards: Record<string, CardState> = {};
    for (const v of UNIDADES.filter((x) => x.ordem <= u.ordem)) for (const b of blocosDa(v)) apresentar(cards, cartasDoBloco(b), 0);
    const hito = itensAte(u.ordem).find((i) => i.id === 'k:人:ひと')!;
    expect(hito.evitar).toContain('じん');
    for (let s = 0; s < 30; s++) {
      const pr = new Pratica([hito], itensAte(u.ordem), { cards, now: () => 1000, rng: seededRng(s) });
      expect(pr.pergunta!.opcoes).not.toContain('じん');
    }
  });

  it('item nunca apresentado não vira alternativa', () => {
    const u = UNIDADES[0]!;
    const [b1] = blocosDa(u).filter((x) => x.tipo === 'palavras');
    const cards: Record<string, CardState> = {};
    apresentar(cards, cartasDoBloco(b1!), 0);
    const doBloco = new Set(itensDoBloco(b1!).map((i) => i.certa));
    for (let s = 0; s < 20; s++) {
      const pr = new Pratica(itensDoBloco(b1!), itensAte(20), { cards, now: () => 1000, rng: seededRng(s) });
      for (const o of pr.pergunta!.opcoes) expect(doBloco.has(o)).toBe(true);
    }
    expect(foiApresentado(cards, 'w:先生#meaning')).toBe(itensDoBloco(b1!).some((i) => i.id === 'w:先生'));
  });

  // As erradas eram sorteadas: "pessoa" contra "cachorro" não ensina nada. Agora vão as parecidas.
  it('as alternativas erradas tendem a ser as mais parecidas com a certa', () => {
    const cards: Record<string, CardState> = {};
    for (const u of UNIDADES.slice(0, 6)) for (const b of blocosDa(u)) apresentar(cards, cartasDoBloco(b), 0);
    const conhecidos = itensAte(UNIDADES[5]!.ordem);
    let escolhidas = 0;
    let todas = 0;
    let nE = 0;
    let nT = 0;
    for (const item of conhecidos) {
      const elegiveis = conhecidos.filter((o) => o.tipo === item.tipo && o.id !== item.id && o.certa !== item.certa && !item.evitar.includes(o.certa));
      if (elegiveis.length < 6) continue;
      for (const o of elegiveis) (todas += parecenca(item, o)), nT++;
      const p = montarPergunta(item, [], conhecidos, cards, 3, seededRng(item.id.length));
      for (const o of p.opcoes) if (o !== item.certa) (escolhidas += parecenca(item, p.origem[o]!)), nE++;
    }
    expect(nE).toBeGreaterThan(50);
    expect(escolhidas / nE).toBeGreaterThan((todas / nT) * 1.5);
  });

  it('na leitura de kanji, a errada parecida vem antes da sorteada (にち contra にん, não contra やま)', () => {
    const item = { id: 'k:x', tipo: 'kanji', carta: 'x', jp: '日', kana: 'にち', destaque: '日', certa: 'にち', evitar: [] } as ItemPratica;
    const o = (certa: string): ItemPratica => ({ ...item, id: `k:${certa}`, carta: `c:${certa}`, certa, destaque: certa, jp: certa });
    const cards: Record<string, CardState> = {};
    const outros = [o('やま'), o('にん'), o('かわ'), o('みず')];
    apresentar(cards, outros.map((x) => x.carta), 0);
    for (let s = 0; s < 20; s++) expect(montarPergunta(item, [], outros, cards, 2, seededRng(s)).opcoes).toContain('にん');
  });

  it('a errada que a pessoa marcou volta como opção quando o item volta, e as outras variam', () => {
    const u = UNIDADES[2]!;
    const cards: Record<string, CardState> = {};
    for (const x of UNIDADES.slice(0, 3)) for (const b of blocosDa(x)) apresentar(cards, cartasDoBloco(b), 0);
    const conhecidos = itensAte(u.ordem);
    const alvo = conhecidos.find((i) => i.tipo === 'palavra')!;
    const pr = new Pratica([alvo], conhecidos, { cards, now: () => 1000, rng: seededRng(5) });
    const conjuntos = new Set<string>();
    let marcada = '';
    for (let v = 0; v < 4; v++) {
      const p = pr.pergunta!;
      const donos = Object.values(p.origem).map((o) => o.id);
      // Nos dois sentidos (palavra → sentido e sentido → palavra), o item confundido volta.
      if (marcada) expect(donos).toContain(marcada);
      conjuntos.add(donos.filter((d) => d !== marcada).sort().join('|'));
      const errada = p.opcoes.find((o) => o !== p.certa)!;
      marcada = p.origem[errada]!.id;
      pr.responder(errada);
      pr.seguir();
    }
    expect(conjuntos.size).toBeGreaterThan(1);
  });


  it('o erro explica o que é a alternativa marcada', () => {
    const cards: Record<string, CardState> = {};
    for (const b of blocosDa(UNIDADES[0]!)) apresentar(cards, cartasDoBloco(b), 0);
    const conhecidos = itensAte(1);
    const palavra = conhecidos.find((i) => i.tipo === 'palavra')!;
    const p = montarPergunta(palavra, [], conhecidos, cards, 3, seededRng(1));
    const errada = p.opcoes.find((o) => o !== palavra.certa)!;
    const dono = p.origem[errada]!;
    expect(explicacaoDoErro(p, errada)).toContain(dono.jp);
    expect(explicacaoDoErro(p, errada)).toContain(errada);
    expect(explicacaoDoErro(p, palavra.certa)).toBeNull();
    const kanji = conhecidos.find((i) => i.tipo === 'kanji')!;
    const pk = montarPergunta(kanji, [], conhecidos, cards, 3, seededRng(1));
    const ek = pk.opcoes.find((o) => o !== kanji.certa)!;
    expect(explicacaoDoErro(pk, ek)).toContain(`leitura de ${pk.origem[ek]!.destaque}`);
  });
});

describe('progresso e liberação', () => {
  it('a data da primeira aprovação fica gravada (vai no certificado) e não muda depois', () => {
    const save = ensureCursoSave({});
    registrarProva(save, 'a1-20', 0.5, false, 1000);
    expect(save.provas['a1-20']?.quando).toBeUndefined();
    registrarProva(save, 'a1-20', 0.9, true, 2000);
    registrarProva(save, 'a1-20', 0.95, true, 3000);
    expect(save.provas['a1-20']?.quando).toBe(2000);
    const games: Record<string, unknown> = { curso: { ...save, nome: '  Rafa  ' } };
    const lido = ensureCursoSave(JSON.parse(JSON.stringify(games)));
    expect(lido.provas['a1-20']?.quando).toBe(2000);
    expect(lido.nome).toBe('Rafa');
    expect(ensureCursoSave({ curso: { nome: 5 } }).nome).toBeUndefined();
  });

  it('save novo: só a unidade 1 está liberada, e a próxima lição é o começo dela', () => {
    const games: Record<string, unknown> = {};
    const save = ensureCursoSave(games);
    expect(games.curso).toBe(save);
    expect(liberada(save, 'a1-01')).toBe(true);
    expect(liberada(save, 'a1-02')).toBe(false);
    expect(proximaLicao(save)).toEqual({ unidade: UNIDADES[0], bloco: 0 });
  });

  it('cada bloco feito fica gravado; parar no meio volta no mesmo ponto', () => {
    const save = ensureCursoSave({});
    const u = UNIDADES[0]!;
    expect(registrarBloco(save, u, 0)).toBe(false);
    expect(registrarBloco(save, u, 1)).toBe(false);
    expect(proximaLicao(save)?.bloco).toBe(2);
    // Refazer um bloco anterior não desfaz o progresso.
    registrarBloco(save, u, 0);
    expect(ondeContinuar(save, u)).toBe(2);
  });

  it('o último bloco leva à prova; só a prova aprovada libera a seguinte', () => {
    const save = ensureCursoSave({});
    const [u1, u2] = UNIDADES as [(typeof UNIDADES)[number], (typeof UNIDADES)[number]];
    const n = blocosDa(u1).length;
    for (let i = 0; i < n - 1; i++) expect(registrarBloco(save, u1, i)).toBe(false);
    expect(registrarBloco(save, u1, n - 1)).toBe(true);
    expect(concluiuBlocos(save, u1.id)).toBe(true);
    expect(venceu(save, u1.id)).toBe(false);
    expect(liberada(save, u2.id)).toBe(false);
    expect(proximaLicao(save)).toEqual({ unidade: u1, bloco: 0, prova: true });
    // Reprovou: continua trancada.
    registrarProva(save, u1.id, 0.7, false);
    expect(liberada(save, u2.id)).toBe(false);
    registrarProva(save, u1.id, 0.85, true);
    expect(venceu(save, u1.id)).toBe(true);
    expect(liberada(save, u2.id)).toBe(true);
    expect(liberada(save, UNIDADES[2]!.id)).toBe(false);
    expect(proximaLicao(save)).toEqual({ unidade: u2, bloco: 0 });
    // A unidade feita, aberta de novo, começa do início.
    expect(ondeContinuar(save, u1)).toBe(0);
  });

  it('com o curso todo feito, não há próxima lição', () => {
    const save = ensureCursoSave({});
    for (const u of UNIDADES) {
      registrarBloco(save, u, blocosDa(u).length - 1);
      registrarProva(save, u.id, 0.9, true);
    }
    expect(proximaLicao(save)).toBeNull();
  });

  it('unidade já começada antes das provas continua aberta', () => {
    const save = ensureCursoSave({ curso: { feitos: { 'a1-01': 99, 'a1-02': 2 }, concluidas: { 'a1-01': 1 } } });
    expect(liberada(save, 'a1-02')).toBe(true);
    expect(liberada(save, 'a1-03')).toBe(false);
    // A primeira lição pendente é a prova da unidade 1, que ainda não foi feita.
    expect(proximaLicao(save)).toMatchObject({ unidade: UNIDADES[0], prova: true });
  });

  it('a aprovação não se perde com uma prova pior depois, e a melhor nota fica', () => {
    const save = ensureCursoSave({});
    registrarProva(save, 'a1-01', 0.9, true);
    registrarProva(save, 'a1-01', 0.5, false);
    expect(save.provas['a1-01']).toMatchObject({ aprovada: true, melhor: 0.9, tentativas: 2 });
  });

  it('toda unidade de conteúdo termina com o mini-teste, antes da prova', () => {
    for (const u of UNIDADES.filter((x) => !x.revisao)) expect(blocosDa(u).at(-1)?.tipo, u.id).toBe('miniteste');
  });

  it('o mini-teste só pergunta o que a unidade apresentou', () => {
    for (const u of UNIDADES.filter((x) => !x.revisao)) {
      const cards: Record<string, CardState> = {};
      for (const b of blocosDa(u)) apresentar(cards, cartasDoBloco(b), 0);
      const itens = itensDoMiniteste(u, seededRng(7));
      expect(itens.length, u.id).toBeGreaterThan(0);
      expect(itens.length).toBeLessThanOrEqual(PERGUNTAS_DO_MINITESTE);
      for (const i of itens) expect(foiApresentado(cards, i.carta), `${u.id} ${i.id}`).toBe(true);
    }
  });

  // Mudar as partes sem subir VERSAO_DAS_PARTES deixa quem está no meio de uma unidade pular a
  // parte que passou para antes. A impressão abaixo trava a ordem: mudou, sobe a versão e atualiza.
  // A parte Escrever (03/12/2026) entrou sem subir: ela vem logo antes da última parte, então nenhuma
  // contagem `feitos` de quem está no meio passa por cima dela (curso-escrever.test.ts).
  it('a ordem das partes só muda junto com VERSAO_DAS_PARTES', () => {
    const texto = UNIDADES.map((u) =>
      blocosDa(u)
        .map((b) => `${b.id}=${b.tipo === 'palavras' ? b.palavras.map((p) => p.jp).join('') : ''}${kanjiDoBloco(b).map((k) => k.k + k.leitura).join('')}`)
        .join(','),
    ).join('|');
    let h = 0x811c9dc5;
    for (const c of texto) h = Math.imul(h ^ (c.codePointAt(0) as number), 0x01000193) >>> 0;
    expect({ versao: VERSAO_DAS_PARTES, impressao: h.toString(16) }, 'a ordem das partes mudou: suba VERSAO_DAS_PARTES e atualize a impressão').toEqual({ versao: 19, impressao: '1de55939' });
  });

  // O aluno do zero, terceira rodada: na unidade 1, seis pontos de gramática seguidos, sem pausa, e
  // na unidade 3 um Palavras em uso de 22 frases.
  it('no máximo 2 pontos de gramática juntos, 8 frases por Palavras em uso e 3 no montar, sem grupo de um só', () => {
    for (const u of UNIDADES)
      for (const b of blocosDa(u)) {
        if (b.tipo === 'gramatica') expect(b.pontos.length, b.id).toBeLessThanOrEqual(TAMANHO_DAS_PARTES.pontos);
        if (b.tipo === 'uso') expect(b.exemplos.length, b.id).toBeLessThanOrEqual(TAMANHO_DAS_PARTES.uso);
        // O professor (29/11): só 1 frase de montar por ponto. Agora 2 ou 3, e nunca mais de 3 na parte.
        if (b.tipo === 'frases') expect(b.exemplos.length, b.id).toBeGreaterThanOrEqual(2);
        if (b.tipo === 'frases') expect(b.exemplos.length, b.id).toBeLessThanOrEqual(TAMANHO_DAS_PARTES.montar);
      }
    const u1 = blocosDa(UNIDADES[0]!);
    // Depois de cada grupo de gramática com frases para montar, vem o intervalo antes do próximo.
    const grupos = u1.filter((b) => b.tipo === 'gramatica');
    expect(grupos.length).toBeGreaterThanOrEqual(3);
    // A ordem antiga, sem divisão, tinha o mesmo conteúdo (as frases de uso agora vêm em outro lugar).
    const conteudo = (bs: Bloco[]) => bs.flatMap((b) => (b.tipo === 'gramatica' ? b.pontos : [b.tipo])).filter((x) => x !== 'gramatica' && x !== 'uso' && x !== 'aula' && x !== 'frases' && x !== 'formas');
    const usos = (bs: Bloco[]) => bs.flatMap((b) => (b.tipo === 'uso' ? b.exemplos.map((e) => e.jp) : [])).sort();
    for (const u of UNIDADES.slice(0, 12)) {
      const antigos = montarBlocos(u, blocosDa(u).flatMap((b) => (b.tipo === 'palavras' ? b.palavras : [])), TAMANHO_ATE_V7);
      expect(conteudo(blocosDa(u)), u.id).toEqual(conteudo(antigos));
      expect(usos(blocosDa(u)), u.id).toEqual(usos(antigos));
    }
  });

  // Versão 10: o Palavras em uso foi para perto das palavras e o montar mudou de frases. O retrato
  // da ordem verdadeira da versão 9 (tests/fixtures/partes-v9.json, gravado antes da mudança) diz o
  // que a pessoa já tinha feito; quem estava no meio não pode ficar com parte para trás sem fazer.
  it('save da versão 9 (e 8): quem estava no meio segue da primeira parte com algo que ainda não fez', () => {
    const fixa = PARTES_V9 as Record<string, string[][]>;
    const h = (t: string) => {
      let x = 0x811c9dc5;
      for (const c of t) x = Math.imul(x ^ (c.codePointAt(0) as number), 0x01000193) >>> 0;
      return x.toString(16);
    };
    // As mesmas chaves do retrato: o que a parte apresenta ou exercita.
    const chave = (b: Bloco): string[] =>
      b.tipo === 'palavras' ? [...b.palavras.map((p) => `p:${p.jp}`), ...kanjiDoBloco(b).map((k) => `k:${k.k}${k.leitura}`)]
      : b.tipo === 'kanji' ? b.kanji.map((k) => `k:${k.k}${k.leitura}`)
      : b.tipo === 'aula' ? b.quadros.map((q) => `q:${h(q.fala)}`)
      : b.tipo === 'gramatica' ? b.pontos.map((p) => `g:${p}`)
      : b.tipo === 'formas' ? b.pontos.map((p) => `f:${p}`)
      : b.tipo === 'frases' ? [...new Set(b.exemplos.map((e) => `m:${e.ponto}`))]
      : b.tipo === 'uso' ? b.exemplos.map((e) => `u:${e.jp}`)
      : [`b:${b.id}`];
    let voltas = 0;
    for (const u of UNIDADES) {
      const antigos = fixa[u.id];
      expect(antigos, u.id).toBeDefined();
      const bs = blocosDa(u);
      for (const versao of [8, 9])
        for (let f = 1; f < antigos!.length; f++) {
          const feito = new Set(antigos!.slice(0, f).flat());
          const migrado = ensureCursoSave({ curso: { feitos: { [u.id]: f }, partes: versao } }).feitos[u.id] ?? 0;
          for (const b of bs.slice(1, migrado)) for (const x of chave(b)) expect(feito.has(antiga(x)), `${u.id} v${versao} f=${f}: ${x} ficou para trás`).toBe(true);
          expect(migrado, `${u.id} f=${f}`).toBeLessThan(bs.length);
          if (migrado < f) voltas++;
        }
    }
    // Volta, mas não para o começo: quem estava no fim de uma unidade não refaz tudo.
    expect(voltas).toBeGreaterThan(0);
    expect(ensureCursoSave({ curso: { feitos: { 'a1-03': blocosDa(unidadePorId('a1-03')!).length - 1 }, partes: 9 } }).feitos['a1-03']).toBeGreaterThan(5);
  });

  // Versão 11 (auditoria de 29/11): pontos novos, kanji que saíram das unidades 1 a 3 e partes novas.
  // O retrato da versão 10 (tests/fixtures/partes-v10.json, gravado antes) diz o que já foi feito.
  it('save da versão 10: quem estava no meio segue da primeira parte com algo que ainda não fez', () => {
    const fixa = PARTES_V10 as Record<string, string[][]>;
    const h = (t: string) => {
      let x = 0x811c9dc5;
      for (const c of t) x = Math.imul(x ^ (c.codePointAt(0) as number), 0x01000193) >>> 0;
      return x.toString(16);
    };
    const chave = (b: Bloco): string[] =>
      b.tipo === 'palavras' ? [...b.palavras.map((p) => `p:${p.jp}`), ...kanjiDoBloco(b).map((k) => `k:${k.k}${k.leitura}`)]
      : b.tipo === 'kanji' ? b.kanji.map((k) => `k:${k.k}${k.leitura}`)
      : b.tipo === 'aula' ? b.quadros.map((q) => `q:${h(q.fala)}`)
      : b.tipo === 'gramatica' ? b.pontos.map((p) => `g:${p}`)
      : b.tipo === 'formas' ? b.pontos.map((p) => `f:${p}`)
      : b.tipo === 'frases' ? [...new Set(b.exemplos.map((e) => `m:${e.ponto}`))]
      : b.tipo === 'uso' ? b.exemplos.map((e) => `u:${e.jp}`)
      : [`b:${b.id}`];
    for (const u of UNIDADES) {
      const antigos = fixa[u.id];
      expect(antigos, u.id).toBeDefined();
      const bs = blocosDa(u);
      for (let f = 1; f < antigos!.length; f++) {
        const feito = new Set(antigos!.slice(0, f).flat());
        const migrado = ensureCursoSave({ curso: { feitos: { [u.id]: f }, partes: 10 } }).feitos[u.id] ?? 0;
        for (const b of bs.slice(1, migrado)) for (const x of chave(b)) expect(feito.has(antiga(x)), `${u.id} f=${f}: ${x} ficou para trás`).toBe(true);
        expect(migrado, `${u.id} f=${f}`).toBeLessThan(bs.length);
      }
    }
    // O aluno de verdade, na parte 6 da unidade 1: não perde o que fez nem pula nada.
    for (const f of [5, 6]) {
      const migrado = ensureCursoSave({ curso: { feitos: { 'a1-01': f }, partes: 10 } }).feitos['a1-01'] ?? 0;
      const feito = new Set(fixa['a1-01']!.slice(0, f).flat());
      expect(migrado).toBeGreaterThanOrEqual(Math.min(f, 4));
      expect(chave(blocosDa(unidadePorId('a1-01')!)[migrado]!).some((x) => !feito.has(x))).toBe(true);
    }
    // Unidade concluída continua concluída.
    const n = blocosDa(unidadePorId('a1-04')!).length;
    expect(ensureCursoSave({ curso: { feitos: { 'a1-04': fixa['a1-04']!.length }, concluidas: { 'a1-04': 1 }, partes: 10 } }).feitos['a1-04']).toBe(n);
  });

  // Versão 12 (re-revisão de 02/12): palavras e pontos que trocaram de unidade e escuta nas unidades 1
  // a 10. O retrato da 11 (tests/fixtures/partes-v11.json, gravado antes) diz o que já foi feito; a
  // escrita antiga (kana que tinha kanji) não vale mais, porque na 11 a palavra já era em kana.
  it('save da versão 11: quem estava no meio segue da primeira parte com algo que ainda não fez', () => {
    const fixa = PARTES_V11 as Record<string, string[][]>;
    const h = (t: string) => {
      let x = 0x811c9dc5;
      for (const c of t) x = Math.imul(x ^ (c.codePointAt(0) as number), 0x01000193) >>> 0;
      return x.toString(16);
    };
    const chave = (b: Bloco): string[] =>
      b.tipo === 'palavras' ? [...b.palavras.map((p) => `p:${p.jp}`), ...kanjiDoBloco(b).map((k) => `k:${k.k}${k.leitura}`)]
      : b.tipo === 'kanji' ? b.kanji.map((k) => `k:${k.k}${k.leitura}`)
      : b.tipo === 'aula' ? b.quadros.map((q) => `q:${h(q.fala)}`)
      : b.tipo === 'gramatica' ? b.pontos.map((p) => `g:${p}`)
      : b.tipo === 'formas' ? b.pontos.map((p) => `f:${p}`)
      : b.tipo === 'frases' ? [...new Set(b.exemplos.map((e) => `m:${e.ponto}`))]
      : b.tipo === 'uso' ? b.exemplos.map((e) => `u:${e.jp}`)
      : [`b:${b.id}`];
    let iguais = 0;
    let certas = 0;
    for (const u of UNIDADES) {
      const antigos = fixa[u.id];
      expect(antigos, u.id).toBeDefined();
      const bs = blocosDa(u);
      for (let f = 1; f < antigos!.length; f++) {
        const feito = new Set(antigos!.slice(0, f).flat());
        const migrado = ensureCursoSave({ curso: { feitos: { [u.id]: f }, partes: 11 } }).feitos[u.id] ?? 0;
        for (const b of bs.slice(1, migrado)) for (const x of chave(b)) expect(feito.has(x), `${u.id} f=${f}: ${x} ficou para trás`).toBe(true);
        expect(migrado, `${u.id} f=${f}`).toBeLessThan(bs.length);
        // Se tudo até a posição f ficou igual, a pessoa fica onde estava.
        const prefixoIgual = JSON.stringify(antigos!.slice(0, f)) === JSON.stringify(bs.slice(0, f).map(chave));
        if (prefixoIgual) expect(migrado, `${u.id}: nada mudou até a posição ${f}, e ela foi perdida`).toBe(f);
        if (prefixoIgual) certas++;
        if (migrado === f) iguais++;
      }
    }
    // O que não mudou não perde nada: toda posição com as partes de antes iguais fica onde estava
    // (antes o teste pedia só mais de 500 posições iguais no total, e cada unidade que mudava,
    // como a a1-01 do P1-M4, gastava a folga). As que mudaram voltam só até o que ainda falta.
    // Guarda de que o teste não ficou vazio: 150 desde o P1-M8, que pôs frases em Palavras em uso de
    // quase todas as unidades (cada bloco de uso com frase nova muda o prefixo dali em diante).
    expect(certas).toBeGreaterThan(150);
    expect(iguais).toBeGreaterThanOrEqual(certas);
    const n = blocosDa(unidadePorId('a2-08')!).length;
    expect(ensureCursoSave({ curso: { feitos: { 'a2-08': fixa['a2-08']!.length }, concluidas: { 'a2-08': 1 }, partes: 11 } }).feitos['a2-08']).toBe(n);
  });

  // Versão 13 (auditoria dos 5 pilares, 03/12): pontos novos, leituras de kanji e contrastes. O retrato
  // da 12 (tests/fixtures/partes-v12.json, gravado antes) diz o que já foi feito.
  it('save da versão 12: quem estava no meio segue da primeira parte com algo que ainda não fez', () => {
    const fixa = PARTES_V12 as Record<string, string[][]>;
    const h = (t: string) => {
      let x = 0x811c9dc5;
      for (const c of t) x = Math.imul(x ^ (c.codePointAt(0) as number), 0x01000193) >>> 0;
      return x.toString(16);
    };
    const chave = (b: Bloco): string[] =>
      b.tipo === 'palavras' ? [...b.palavras.map((p) => `p:${p.jp}`), ...kanjiDoBloco(b).map((k) => `k:${k.k}${k.leitura}`)]
      : b.tipo === 'kanji' ? b.kanji.map((k) => `k:${k.k}${k.leitura}`)
      : b.tipo === 'aula' ? b.quadros.map((q) => `q:${h(q.fala)}`)
      : b.tipo === 'gramatica' ? b.pontos.map((p) => `g:${p}`)
      : b.tipo === 'formas' ? b.pontos.map((p) => `f:${p}`)
      : b.tipo === 'frases' ? [...new Set(b.exemplos.map((e) => `m:${e.ponto}`))]
      : b.tipo === 'uso' ? b.exemplos.map((e) => `u:${e.jp}`)
      : [`b:${b.id}`];
    let iguais = 0;
    let certas = 0;
    for (const u of UNIDADES) {
      const antigos = fixa[u.id];
      expect(antigos, u.id).toBeDefined();
      const bs = blocosDa(u);
      for (let f = 1; f < antigos!.length; f++) {
        const feito = new Set(antigos!.slice(0, f).flat());
        const migrado = ensureCursoSave({ curso: { feitos: { [u.id]: f }, partes: 12 } }).feitos[u.id] ?? 0;
        for (const b of bs.slice(1, migrado)) for (const x of chave(b)) expect(feito.has(x), `${u.id} f=${f}: ${x} ficou para trás`).toBe(true);
        expect(migrado, `${u.id} f=${f}`).toBeLessThan(bs.length);
        // Se tudo até a posição f ficou igual, a pessoa fica onde estava.
        const prefixoIgual = JSON.stringify(antigos!.slice(0, f)) === JSON.stringify(bs.slice(0, f).map(chave));
        if (prefixoIgual) expect(migrado, `${u.id}: nada mudou até a posição ${f}, e ela foi perdida`).toBe(f);
        if (prefixoIgual) certas++;
        if (migrado === f) iguais++;
      }
    }
    // O que não mudou não perde nada: toda posição com as partes de antes iguais fica onde estava.
    // (antes, só mais de 500 posições iguais no total: cada unidade que mudava gastava a folga.)
    // Guarda de que o teste não ficou vazio: 150 desde o P1-M8, que pôs frases em Palavras em uso de
    // quase todas as unidades (cada bloco de uso com frase nova muda o prefixo dali em diante).
    expect(certas).toBeGreaterThan(150);
    expect(iguais).toBeGreaterThanOrEqual(certas);
    const n = blocosDa(unidadePorId('a2-08')!).length;
    expect(ensureCursoSave({ curso: { feitos: { 'a2-08': fixa['a2-08']!.length }, concluidas: { 'a2-08': 1 }, partes: 12 } }).feitos['a2-08']).toBe(n);
  });

  // Versão 14 (segunda rodada dos 5 pilares, 04/12): cartões das leituras de kanji que faltavam e palavras
  // de volta com kanji. O retrato da 13 (tests/fixtures/partes-v13.json, gravado antes) diz o que já foi feito.
  it('save da versão 13: quem estava no meio segue da primeira parte com algo que ainda não fez', () => {
    const fixa = PARTES_V13 as Record<string, string[][]>;
    const h = (t: string) => {
      let x = 0x811c9dc5;
      for (const c of t) x = Math.imul(x ^ (c.codePointAt(0) as number), 0x01000193) >>> 0;
      return x.toString(16);
    };
    const chave = (b: Bloco): string[] =>
      b.tipo === 'palavras' ? [...b.palavras.map((p) => `p:${p.jp}`), ...kanjiDoBloco(b).map((k) => `k:${k.k}${k.leitura}`)]
      : b.tipo === 'kanji' ? b.kanji.map((k) => `k:${k.k}${k.leitura}`)
      : b.tipo === 'aula' ? b.quadros.map((q) => `q:${h(q.fala)}`)
      : b.tipo === 'gramatica' ? b.pontos.map((p) => `g:${p}`)
      : b.tipo === 'formas' ? b.pontos.map((p) => `f:${p}`)
      : b.tipo === 'frases' ? [...new Set(b.exemplos.map((e) => `m:${e.ponto}`))]
      : b.tipo === 'uso' ? b.exemplos.map((e) => `u:${e.jp}`)
      : [`b:${b.id}`];
    let iguais = 0;
    let certas = 0;
    for (const u of UNIDADES) {
      const antigos = fixa[u.id];
      expect(antigos, u.id).toBeDefined();
      const bs = blocosDa(u);
      for (let f = 1; f < antigos!.length; f++) {
        const feito = new Set(antigos!.slice(0, f).flat());
        const migrado = ensureCursoSave({ curso: { feitos: { [u.id]: f }, partes: 13 } }).feitos[u.id] ?? 0;
        for (const b of bs.slice(1, migrado)) for (const x of chave(b)) expect(feito.has(x), `${u.id} f=${f}: ${x} ficou para trás`).toBe(true);
        expect(migrado, `${u.id} f=${f}`).toBeLessThan(bs.length);
        // Se tudo até a posição f ficou igual, a pessoa fica onde estava.
        const prefixoIgual = JSON.stringify(antigos!.slice(0, f)) === JSON.stringify(bs.slice(0, f).map(chave));
        if (prefixoIgual) expect(migrado, `${u.id}: nada mudou até a posição ${f}, e ela foi perdida`).toBe(f);
        if (prefixoIgual) certas++;
        if (migrado === f) iguais++;
      }
    }
    // O que não mudou não perde nada: toda posição com as partes de antes iguais fica onde estava.
    // (antes, só mais de 500 posições iguais no total: cada unidade que mudava gastava a folga.)
    // Guarda de que o teste não ficou vazio: 150 desde o P1-M8, que pôs frases em Palavras em uso de
    // quase todas as unidades (cada bloco de uso com frase nova muda o prefixo dali em diante).
    expect(certas).toBeGreaterThan(150);
    expect(iguais).toBeGreaterThanOrEqual(certas);
    const n = blocosDa(unidadePorId('a2-08')!).length;
    expect(ensureCursoSave({ curso: { feitos: { 'a2-08': fixa['a2-08']!.length }, concluidas: { 'a2-08': 1 }, partes: 13 } }).feitos['a2-08']).toBe(n);
  });

  // Versão 15 (04/12): as palavras do restaurante na a1-05. O retrato da 14 (tests/fixtures/partes-v14.json,
  // gravado antes) diz o que já foi feito.
  it('save da versão 14: quem estava no meio segue da primeira parte com algo que ainda não fez', () => {
    const fixa = PARTES_V14 as Record<string, string[][]>;
    const h = (t: string) => {
      let x = 0x811c9dc5;
      for (const c of t) x = Math.imul(x ^ (c.codePointAt(0) as number), 0x01000193) >>> 0;
      return x.toString(16);
    };
    const chave = (b: Bloco): string[] =>
      b.tipo === 'palavras' ? [...b.palavras.map((p) => `p:${p.jp}`), ...kanjiDoBloco(b).map((k) => `k:${k.k}${k.leitura}`)]
      : b.tipo === 'kanji' ? b.kanji.map((k) => `k:${k.k}${k.leitura}`)
      : b.tipo === 'aula' ? b.quadros.map((q) => `q:${h(q.fala)}`)
      : b.tipo === 'gramatica' ? b.pontos.map((p) => `g:${p}`)
      : b.tipo === 'formas' ? b.pontos.map((p) => `f:${p}`)
      : b.tipo === 'frases' ? [...new Set(b.exemplos.map((e) => `m:${e.ponto}`))]
      : b.tipo === 'uso' ? b.exemplos.map((e) => `u:${e.jp}`)
      : [`b:${b.id}`];
    let iguais = 0;
    let certas = 0;
    for (const u of UNIDADES) {
      const antigos = fixa[u.id];
      expect(antigos, u.id).toBeDefined();
      const bs = blocosDa(u);
      for (let f = 1; f < antigos!.length; f++) {
        const feito = new Set(antigos!.slice(0, f).flat());
        const migrado = ensureCursoSave({ curso: { feitos: { [u.id]: f }, partes: 14 } }).feitos[u.id] ?? 0;
        for (const b of bs.slice(1, migrado)) for (const x of chave(b)) expect(feito.has(x), `${u.id} f=${f}: ${x} ficou para trás`).toBe(true);
        expect(migrado, `${u.id} f=${f}`).toBeLessThan(bs.length);
        // Se tudo até a posição f ficou igual, a pessoa fica onde estava.
        const prefixoIgual = JSON.stringify(antigos!.slice(0, f)) === JSON.stringify(bs.slice(0, f).map(chave));
        if (prefixoIgual) expect(migrado, `${u.id}: nada mudou até a posição ${f}, e ela foi perdida`).toBe(f);
        if (prefixoIgual) certas++;
        if (migrado === f) iguais++;
      }
    }
    // O que não mudou não perde nada: toda posição com as partes de antes iguais fica onde estava.
    // (antes, só mais de 500 posições iguais no total: cada unidade que mudava gastava a folga.)
    // Guarda de que o teste não ficou vazio: 150 desde o P1-M8, que pôs frases em Palavras em uso de
    // quase todas as unidades (cada bloco de uso com frase nova muda o prefixo dali em diante).
    expect(certas).toBeGreaterThan(150);
    expect(iguais).toBeGreaterThanOrEqual(certas);
    const n = blocosDa(unidadePorId('a2-08')!).length;
    expect(ensureCursoSave({ curso: { feitos: { 'a2-08': fixa['a2-08']!.length }, concluidas: { 'a2-08': 1 }, partes: 14 } }).feitos['a2-08']).toBe(n);
  });

  // Versão 16 (04/12, terceira rodada): palavras vistas em kana voltam com kanji (今日, 今年...). O retrato da 15 (tests/fixtures/partes-v15.json,
  // gravado antes) diz o que já foi feito.
  it('save da versão 15: quem estava no meio segue da primeira parte com algo que ainda não fez', () => {
    const fixa = PARTES_V15 as Record<string, string[][]>;
    const h = (t: string) => {
      let x = 0x811c9dc5;
      for (const c of t) x = Math.imul(x ^ (c.codePointAt(0) as number), 0x01000193) >>> 0;
      return x.toString(16);
    };
    const chave = (b: Bloco): string[] =>
      b.tipo === 'palavras' ? [...b.palavras.map((p) => `p:${p.jp}`), ...kanjiDoBloco(b).map((k) => `k:${k.k}${k.leitura}`)]
      : b.tipo === 'kanji' ? b.kanji.map((k) => `k:${k.k}${k.leitura}`)
      : b.tipo === 'aula' ? b.quadros.map((q) => `q:${h(q.fala)}`)
      : b.tipo === 'gramatica' ? b.pontos.map((p) => `g:${p}`)
      : b.tipo === 'formas' ? b.pontos.map((p) => `f:${p}`)
      : b.tipo === 'frases' ? [...new Set(b.exemplos.map((e) => `m:${e.ponto}`))]
      : b.tipo === 'uso' ? b.exemplos.map((e) => `u:${e.jp}`)
      : [`b:${b.id}`];
    let iguais = 0;
    let certas = 0;
    for (const u of UNIDADES) {
      const antigos = fixa[u.id];
      expect(antigos, u.id).toBeDefined();
      const bs = blocosDa(u);
      for (let f = 1; f < antigos!.length; f++) {
        const feito = new Set(antigos!.slice(0, f).flat());
        const migrado = ensureCursoSave({ curso: { feitos: { [u.id]: f }, partes: 15 } }).feitos[u.id] ?? 0;
        for (const b of bs.slice(1, migrado)) for (const x of chave(b)) expect(feito.has(x), `${u.id} f=${f}: ${x} ficou para trás`).toBe(true);
        expect(migrado, `${u.id} f=${f}`).toBeLessThan(bs.length);
        // Se tudo até a posição f ficou igual, a pessoa fica onde estava.
        const prefixoIgual = JSON.stringify(antigos!.slice(0, f)) === JSON.stringify(bs.slice(0, f).map(chave));
        if (prefixoIgual) expect(migrado, `${u.id}: nada mudou até a posição ${f}, e ela foi perdida`).toBe(f);
        if (prefixoIgual) certas++;
        if (migrado === f) iguais++;
      }
    }
    // O que não mudou não perde nada: toda posição com as partes de antes iguais fica onde estava.
    // (antes, só mais de 500 posições iguais no total: cada unidade que mudava gastava a folga.)
    // Guarda de que o teste não ficou vazio: 150 desde o P1-M8, que pôs frases em Palavras em uso de
    // quase todas as unidades (cada bloco de uso com frase nova muda o prefixo dali em diante).
    expect(certas).toBeGreaterThan(150);
    expect(iguais).toBeGreaterThanOrEqual(certas);
    const n = blocosDa(unidadePorId('a2-08')!).length;
    expect(ensureCursoSave({ curso: { feitos: { 'a2-08': fixa['a2-08']!.length }, concluidas: { 'a2-08': 1 }, partes: 15 } }).feitos['a2-08']).toBe(n);
  });

  // Versão 17 (05/12, quarta rodada): palavras que nunca saíam do kana ganham kanji e cartão de leitura (時々, 明日, 動物...). O retrato da 16 (tests/fixtures/partes-v16.json,
  // gravado antes) diz o que já foi feito.
  it('save da versão 16: quem estava no meio segue da primeira parte com algo que ainda não fez', () => {
    const fixa = PARTES_V16 as Record<string, string[][]>;
    const h = (t: string) => {
      let x = 0x811c9dc5;
      for (const c of t) x = Math.imul(x ^ (c.codePointAt(0) as number), 0x01000193) >>> 0;
      return x.toString(16);
    };
    const chave = (b: Bloco): string[] =>
      b.tipo === 'palavras' ? [...b.palavras.map((p) => `p:${p.jp}`), ...kanjiDoBloco(b).map((k) => `k:${k.k}${k.leitura}`)]
      : b.tipo === 'kanji' ? b.kanji.map((k) => `k:${k.k}${k.leitura}`)
      : b.tipo === 'aula' ? b.quadros.map((q) => `q:${h(q.fala)}`)
      : b.tipo === 'gramatica' ? b.pontos.map((p) => `g:${p}`)
      : b.tipo === 'formas' ? b.pontos.map((p) => `f:${p}`)
      : b.tipo === 'frases' ? [...new Set(b.exemplos.map((e) => `m:${e.ponto}`))]
      : b.tipo === 'uso' ? b.exemplos.map((e) => `u:${e.jp}`)
      : [`b:${b.id}`];
    let iguais = 0;
    let certas = 0;
    for (const u of UNIDADES) {
      const antigos = fixa[u.id];
      expect(antigos, u.id).toBeDefined();
      const bs = blocosDa(u);
      for (let f = 1; f < antigos!.length; f++) {
        const feito = new Set(antigos!.slice(0, f).flat());
        const migrado = ensureCursoSave({ curso: { feitos: { [u.id]: f }, partes: 16 } }).feitos[u.id] ?? 0;
        for (const b of bs.slice(1, migrado)) for (const x of chave(b)) expect(feito.has(x), `${u.id} f=${f}: ${x} ficou para trás`).toBe(true);
        expect(migrado, `${u.id} f=${f}`).toBeLessThan(bs.length);
        // Se tudo até a posição f ficou igual, a pessoa fica onde estava.
        const prefixoIgual = JSON.stringify(antigos!.slice(0, f)) === JSON.stringify(bs.slice(0, f).map(chave));
        if (prefixoIgual) expect(migrado, `${u.id}: nada mudou até a posição ${f}, e ela foi perdida`).toBe(f);
        if (prefixoIgual) certas++;
        if (migrado === f) iguais++;
      }
    }
    // O que não mudou não perde nada: toda posição com as partes de antes iguais fica onde estava.
    // (antes, só mais de 500 posições iguais no total: cada unidade que mudava gastava a folga.)
    // Guarda de que o teste não ficou vazio: 150 desde o P1-M8, que pôs frases em Palavras em uso de
    // quase todas as unidades (cada bloco de uso com frase nova muda o prefixo dali em diante).
    expect(certas).toBeGreaterThan(150);
    expect(iguais).toBeGreaterThanOrEqual(certas);
    const n = blocosDa(unidadePorId('a2-08')!).length;
    expect(ensureCursoSave({ curso: { feitos: { 'a2-08': fixa['a2-08']!.length }, concluidas: { 'a2-08': 1 }, partes: 16 } }).feitos['a2-08']).toBe(n);
  });

  // Versão 18 (melhorias de 05/12): pontos novos (〜がする na a2-12, 〜させていただく na a2-19). O retrato da 17 (tests/fixtures/partes-v17.json,
  // gravado antes) diz o que já foi feito.
  it('save da versão 17: quem estava no meio segue da primeira parte com algo que ainda não fez', () => {
    const fixa = PARTES_V17 as Record<string, string[][]>;
    const h = (t: string) => {
      let x = 0x811c9dc5;
      for (const c of t) x = Math.imul(x ^ (c.codePointAt(0) as number), 0x01000193) >>> 0;
      return x.toString(16);
    };
    const chave = (b: Bloco): string[] =>
      b.tipo === 'palavras' ? [...b.palavras.map((p) => `p:${p.jp}`), ...kanjiDoBloco(b).map((k) => `k:${k.k}${k.leitura}`)]
      : b.tipo === 'kanji' ? b.kanji.map((k) => `k:${k.k}${k.leitura}`)
      : b.tipo === 'aula' ? b.quadros.map((q) => `q:${h(q.fala)}`)
      : b.tipo === 'gramatica' ? b.pontos.map((p) => `g:${p}`)
      : b.tipo === 'formas' ? b.pontos.map((p) => `f:${p}`)
      : b.tipo === 'frases' ? [...new Set(b.exemplos.map((e) => `m:${e.ponto}`))]
      : b.tipo === 'uso' ? b.exemplos.map((e) => `u:${e.jp}`)
      : [`b:${b.id}`];
    let iguais = 0;
    let certas = 0;
    for (const u of UNIDADES) {
      const antigos = fixa[u.id];
      expect(antigos, u.id).toBeDefined();
      const bs = blocosDa(u);
      for (let f = 1; f < antigos!.length; f++) {
        const feito = new Set(antigos!.slice(0, f).flat());
        const migrado = ensureCursoSave({ curso: { feitos: { [u.id]: f }, partes: 17 } }).feitos[u.id] ?? 0;
        for (const b of bs.slice(1, migrado)) for (const x of chave(b)) expect(feito.has(x), `${u.id} f=${f}: ${x} ficou para trás`).toBe(true);
        expect(migrado, `${u.id} f=${f}`).toBeLessThan(bs.length);
        // Se tudo até a posição f ficou igual, a pessoa fica onde estava.
        const prefixoIgual = JSON.stringify(antigos!.slice(0, f)) === JSON.stringify(bs.slice(0, f).map(chave));
        if (prefixoIgual) expect(migrado, `${u.id}: nada mudou até a posição ${f}, e ela foi perdida`).toBe(f);
        if (prefixoIgual) certas++;
        if (migrado === f) iguais++;
      }
    }
    // O que não mudou não perde nada: toda posição com as partes de antes iguais fica onde estava.
    // (antes, só mais de 500 posições iguais no total: cada unidade que mudava gastava a folga.)
    // Guarda de que o teste não ficou vazio: 150 desde o P1-M8, que pôs frases em Palavras em uso de
    // quase todas as unidades (cada bloco de uso com frase nova muda o prefixo dali em diante).
    expect(certas).toBeGreaterThan(150);
    expect(iguais).toBeGreaterThanOrEqual(certas);
    const n = blocosDa(unidadePorId('a2-08')!).length;
    expect(ensureCursoSave({ curso: { feitos: { 'a2-08': fixa['a2-08']!.length }, concluidas: { 'a2-08': 1 }, partes: 17 } }).feitos['a2-08']).toBe(n);
  });

  // Versão 19 (avaliação cega de 08/12): a leitura média nas unidades 10 a 19 do A2. O retrato da 18 (tests/fixtures/partes-v18.json,
  // gravado antes) diz o que já foi feito.
  it('save da versão 18: quem estava no meio segue da primeira parte com algo que ainda não fez', () => {
    const fixa = PARTES_V18 as Record<string, string[][]>;
    const h = (t: string) => {
      let x = 0x811c9dc5;
      for (const c of t) x = Math.imul(x ^ (c.codePointAt(0) as number), 0x01000193) >>> 0;
      return x.toString(16);
    };
    const chave = (b: Bloco): string[] =>
      b.tipo === 'palavras' ? [...b.palavras.map((p) => `p:${p.jp}`), ...kanjiDoBloco(b).map((k) => `k:${k.k}${k.leitura}`)]
      : b.tipo === 'kanji' ? b.kanji.map((k) => `k:${k.k}${k.leitura}`)
      : b.tipo === 'aula' ? b.quadros.map((q) => `q:${h(q.fala)}`)
      : b.tipo === 'gramatica' ? b.pontos.map((p) => `g:${p}`)
      : b.tipo === 'formas' ? b.pontos.map((p) => `f:${p}`)
      : b.tipo === 'frases' ? [...new Set(b.exemplos.map((e) => `m:${e.ponto}`))]
      : b.tipo === 'uso' ? b.exemplos.map((e) => `u:${e.jp}`)
      : [`b:${b.id}`];
    let iguais = 0;
    let certas = 0;
    for (const u of UNIDADES) {
      const antigos = fixa[u.id];
      expect(antigos, u.id).toBeDefined();
      const bs = blocosDa(u);
      for (let f = 1; f < antigos!.length; f++) {
        const feito = new Set(antigos!.slice(0, f).flat());
        const migrado = ensureCursoSave({ curso: { feitos: { [u.id]: f }, partes: 18 } }).feitos[u.id] ?? 0;
        for (const b of bs.slice(1, migrado)) for (const x of chave(b)) expect(feito.has(x), `${u.id} f=${f}: ${x} ficou para trás`).toBe(true);
        expect(migrado, `${u.id} f=${f}`).toBeLessThan(bs.length);
        // Se tudo até a posição f ficou igual, a pessoa fica onde estava.
        const prefixoIgual = JSON.stringify(antigos!.slice(0, f)) === JSON.stringify(bs.slice(0, f).map(chave));
        if (prefixoIgual) expect(migrado, `${u.id}: nada mudou até a posição ${f}, e ela foi perdida`).toBe(f);
        if (prefixoIgual) certas++;
        if (migrado === f) iguais++;
      }
    }
    // O que não mudou não perde nada: toda posição com as partes de antes iguais fica onde estava.
    // (antes, só mais de 500 posições iguais no total: cada unidade que mudava gastava a folga.)
    // Guarda de que o teste não ficou vazio: 150 desde o P1-M8, que pôs frases em Palavras em uso de
    // quase todas as unidades (cada bloco de uso com frase nova muda o prefixo dali em diante).
    expect(certas).toBeGreaterThan(150);
    expect(iguais).toBeGreaterThanOrEqual(certas);
    const n = blocosDa(unidadePorId('a2-08')!).length;
    expect(ensureCursoSave({ curso: { feitos: { 'a2-08': fixa['a2-08']!.length }, concluidas: { 'a2-08': 1 }, partes: 18 } }).feitos['a2-08']).toBe(n);
  });

  it('save da versão 7: quem estava no meio segue da primeira parte com algo que ainda não fez', () => {
    for (const u of UNIDADES.slice(0, 6)) {
      const antigos = montarBlocos(u, blocosDa(u).flatMap((b) => (b.tipo === 'palavras' ? b.palavras : [])), TAMANHO_ATE_V7);
      const bs = blocosDa(u);
      const chave = (b: Bloco): string[] =>
        b.tipo === 'gramatica' ? b.pontos.map((p) => `g${p}`) : b.tipo === 'frases' || b.tipo === 'uso' ? b.exemplos.map((e) => b.tipo + e.jp) : b.tipo === 'aula' ? b.quadros.map((q) => q.fala) : b.tipo === 'formas' ? b.pontos.map((p) => `f${p}`) : [b.id];
      for (let f = 1; f < antigos.length; f++) {
        const feito = new Set(antigos.slice(0, f).flatMap(chave));
        const migrado = ensureCursoSave({ curso: { feitos: { [u.id]: f }, partes: 7 } }).feitos[u.id] ?? 0;
        // Nada antes do ponto de volta ficou sem fazer, e a parte de volta tem algo novo.
        for (const b of bs.slice(1, migrado)) for (const x of chave(b)) expect(feito.has(antiga(x)), `${u.id} f=${f} ${x}`).toBe(true);
        expect(chave(bs[migrado]!).some((x) => !feito.has(x)), `${u.id} f=${f}`).toBe(true);
      }
    }
  });

  // O aluno do zero, segunda rodada: 15 kanji antes da primeira frase da unidade 1.
  it('a primeira frase da unidade 1 vem depois de um lote de palavras e de no máximo 3 kanji (eram 15)', () => {
    const bs = blocosDa(UNIDADES[0]!);
    const primeira = bs.findIndex((b) => b.tipo === 'gramatica');
    expect(bs.slice(0, primeira).filter((b) => b.tipo === 'palavras').length).toBe(1);
    expect(bs.slice(0, primeira).flatMap(kanjiDoBloco).length).toBeLessThanOrEqual(3);
  });

  it('save da versão 6: quem estava no meio volta para a primeira parte com palavra ou kanji que ainda não viu', () => {
    const u = UNIDADES[0]!;
    const antigos = montarBlocos(u, palavrasDa(u), TAMANHO_ATE_V7);
    const bs = blocosDa(u);
    for (let f = 1; f < antigos.length; f++) {
      const vistas = new Set(antigos.slice(0, f).flatMap((b) => [...(b.tipo === 'palavras' ? b.palavras.map((p) => p.jp) : []), ...kanjiDoBloco(b).map((k) => k.k + k.leitura)]));
      const migrado = ensureCursoSave({ curso: { feitos: { [u.id]: f }, partes: 6 } }).feitos[u.id] ?? 0;
      // Tudo o que vem antes de onde a pessoa volta ela já viu.
      for (const b of bs.slice(1, migrado)) {
        for (const p of b.tipo === 'palavras' ? b.palavras : []) expect(vistas.has(p.jp), `f=${f} ${p.jp}`).toBe(true);
        for (const k of kanjiDoBloco(b)) expect(vistas.has(k.k + k.leitura), `f=${f} ${k.k}`).toBe(true);
      }
      expect(migrado).toBeLessThanOrEqual(f);
    }
  });

  // A gramática mudou de lugar: com `feitos` contado na ordem antiga, quem estava no meio pulava
  // o cartão que passou para antes. Agora volta para a primeira parte que não é de palavras.
  it('save da ordem antiga das partes: quem estava no meio volta, sem pular a gramática', () => {
    const u = unidadePorId('a1-05')!;
    const bs = blocosDa(u);
    const primeira = bs.findIndex((b) => b.tipo === 'aula' || b.tipo === 'gramatica');
    const antigo = ensureCursoSave({ curso: { feitos: { 'a1-05': primeira + 4, 'a1-01': 999 } } });
    expect(antigo.feitos['a1-05']).toBe(primeira);
    expect(antigo.feitos['a1-01']).toBe(999);
    expect(antigo.partes).toBe(VERSAO_DAS_PARTES);
    // Tudo antes dela é palavra e kanji, que a ordem nova mantém: nada que a pessoa não viu.
    for (const b of bs.slice(1, primeira)) expect(['palavras', 'kanji']).toContain(b.tipo);
    const atual = ensureCursoSave({ curso: { feitos: { 'a1-05': primeira + 4 }, partes: VERSAO_DAS_PARTES } });
    expect(atual.feitos['a1-05']).toBe(primeira + 4);
  });

  // A unidade 8 do A1 tinha 65 palavras novas e várias do A2 passavam de 50: demais para uma unidade.
  it('nenhuma unidade apresenta mais de 45 palavras novas (a que volta com kanji não conta)', () => {
    const vistas = new Set<string>();
    for (const u of UNIDADES) {
      const novas = palavrasDa(u).filter((p) => !vistas.has(p.kana));
      expect(novas.length, u.id).toBeLessThanOrEqual(45);
      for (const p of palavrasDa(u)) vistas.add(p.kana);
    }
  });

  it('save de antes do limite: unidade concluída que ganhou palavras continua feita', () => {
    const u = unidadePorId('a1-15')!;
    const save = ensureCursoSave({ curso: { feitos: { 'a1-15': 10 }, concluidas: { 'a1-15': 1 }, partes: 2 } });
    expect(save.feitos['a1-15']).toBe(blocosDa(u).length);
  });

  // Palavras do a2-18 foram para o a2-05: quem já tinha passado do a2-05 nunca as veria.
  it('save de antes do limite: quem passou da parte que ganhou palavras de uma unidade ainda não feita volta para ela', () => {
    const u = unidadePorId('a2-05')!;
    const i = parteDasPalavras(u, ['けいざい']);
    expect(i).toBeGreaterThan(0);
    const voltou = ensureCursoSave({ curso: { feitos: { 'a2-05': 999 }, concluidas: { 'a2-05': 1 }, partes: 2 } });
    expect(voltou.feitos['a2-05']).toBe(i);
    // Quem já fez o a2-18 viu as palavras lá: não volta.
    const viu = ensureCursoSave({ curso: { feitos: { 'a2-05': 999, 'a2-18': 5 }, concluidas: { 'a2-05': 1 }, partes: 2 } });
    expect(viu.feitos['a2-05']).toBe(999);
    // Save já na versão nova: nada muda.
    expect(ensureCursoSave({ curso: { feitos: { 'a2-05': 999 }, partes: VERSAO_DAS_PARTES } }).feitos['a2-05']).toBe(999);
  });

  it('save estragado ou de unidade que não existe é limpo', () => {
    const games: Record<string, unknown> = { curso: { feitos: { 'a1-01': 3, 'x-99': 2, 'a1-02': 'muito' }, concluidas: { 'a1-01': -1 } } };
    const save = ensureCursoSave(games);
    expect(save).toEqual({ feitos: { 'a1-01': 3 }, concluidas: {}, provas: {}, partes: VERSAO_DAS_PARTES, modulo0Ordem: VERSAO_DO_MODULO0 });
    expect(ensureCursoSave({ curso: 'lixo' })).toEqual({ feitos: {}, concluidas: {}, provas: {}, partes: VERSAO_DAS_PARTES, modulo0Ordem: VERSAO_DO_MODULO0 });
    const comProva = ensureCursoSave({ curso: { provas: { 'a1-01': { melhor: 2, aprovada: 'sim', tentativas: -3 }, 'x-99': { melhor: 1, aprovada: true, tentativas: 1 } } } });
    expect(comProva.provas).toEqual({ 'a1-01': { melhor: 1, aprovada: false, tentativas: 0 } });
  });
});
