// @vitest-environment node
/**
 * Oitava rodada da auditoria dos 5 pilares (08/12/2026), pilar 4, B1: o Escrever e a frase digitada de
 * Palavras em uso recusavam a frase certa com わたしは na frente quando o modelo não tem ("Sou
 * brasileiro." com わたしはブラジルじんです). Valia tirar o わたしは do modelo, nunca pôr.
 *
 * Critério: em todas as frases do Escrever (várias sementes) e de `usoDigitado`, com o português na 1ª
 * pessoa, o modelo com わたしは ou 私は na frente (ou depois de はい、, いいえ、 e da conjunção de abertura)
 * vale, com o aviso de que わたしは pode sair. Com o português em outra pessoa ("Ele é...", "Você...",
 * "Vamos...", o pedido "Me empreste..."), わたしは continua errado. Com meu/minha, わたしの na frente vale.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { seededRng } from '../src/core/rng';
import { conferirFrase, escreverDa, primeiraPessoa } from '../src/curso/escrever';
import type { Exemplo } from '../src/curso/exemplos';
import { avisoDasFaladas } from '../src/curso/exercicios';
import { blocosDa, usoDigitado } from '../src/curso/motor';

const frases = new Map<string, { onde: string; e: Exemplo }>();
for (const u of [...UNIDADES].sort((a, b) => a.ordem - b.ordem)) {
  if (u.revisao) continue;
  for (const b of blocosDa(u)) if (b.tipo === 'uso') for (const e of usoDigitado(b.exemplos)) frases.set(`${u.id} ${e.jp}`, { onde: `uso ${u.id}`, e });
  for (const s of [1, 2, 3, 4, 7, 42]) for (const x of escreverDa(u, seededRng(s))) if (x.tipo === 'frase') frases.set(`${u.id} ${x.exemplo.jp}`, { onde: `escrever ${u.id}`, e: x.exemplo });
}
const todas = [...frases.values()].filter(({ e }) => !/わたし|私|ぼく|あなた/u.test(e.jp));

/** Régua da auditoria, independente da do código: o primeiro verbo do português na 1ª pessoa. */
const PULA = new Set(['não', 'nao', 'ontem', 'hoje', 'amanhã', 'agora', 'depois', 'sempre', 'também', 'já', 'ainda', 'todo', 'toda', 'por', 'e', 'então', 'mas', 'aí']);
const primeiraPalavra = (pt: string) => {
  const ws = pt.toLowerCase().replace(/[.,!?¿¡]/gu, '').split(/\s+/u);
  let i = 0;
  while (i < ws.length - 1 && PULA.has(ws[i]!)) i++;
  return ws[i]!;
};
const NOMES = /^(o|no|do|meu|seu|isso|isto|aquilo|tudo|muito|pouco|cada|este|esse|aquele|ano|dinheiro|mundo|quarto|trabalho|carro|tempo|livro|dia|como|quando|ônibus|pão|filho|irmão|amigo|caminho|vento|banho|correio|vizinho|preço|metrô|médico|avô|pássaro|ladrão|hashi|são|quanto|obrigado|sério|lixo|terno|mesmo|aprovado|seguindo|apertando|outro|claro)$/u;
const daAuditoria = (pt: string) => {
  const w = primeiraPalavra(pt);
  return /^(sou|estou|estava|fui|vou|tenho|tive|quero|gosto|posso|sei|acho|moro|preciso|eu)$/u.test(w) || (/ei$/u.test(w) && w.length > 3) || (/[^a]o$/u.test(w) && !NOMES.test(w));
};

// Com はい、, いいえ、, すみません、 e as conjunções, わたしは vai depois (わたしは、すみません… não é frase).
const ABERTURA = /^(はい|いいえ|ええ|それで|だから|ですから|でも|それから|そして|それに|じゃあ|すみません|あのう|あの)、/u;
const semPontos = (t: string) => t.replace(/[。？！]/gu, '');
/** O modelo com quem fala na frente (ou depois da abertura). */
function comQuem(e: Exemplo, quem: string): string {
  const k = semPontos(e.kana);
  const a = k.match(ABERTURA);
  return a ? `${a[0]}${quem}${k.slice(a[0].length)}` : `${quem}${k}`;
}

describe('わたしは na frente da frase em 1ª pessoa', () => {
  const eu = todas.filter(({ e }) => primeiraPessoa(e.pt) || daAuditoria(e.pt));

  it('a régua do código pega tudo o que a da auditoria pega', () => {
    expect(todas.length).toBeGreaterThan(700);
    expect(eu.length).toBeGreaterThan(250);
    expect(todas.filter(({ e }) => daAuditoria(e.pt) && !primeiraPessoa(e.pt)).map(({ onde, e }) => `${onde}: ${e.pt}`)).toEqual([]);
  });

  it('わたしは e 私は valem, com aviso, em todas (0 recusas)', () => {
    const recusas: string[] = [];
    for (const { onde, e } of eu)
      for (const quem of ['わたしは', '私は']) {
        const c = conferirFrase(comQuem(e, quem), e);
        if (!c) recusas.push(`${onde}: ${e.pt} | ${comQuem(e, quem)}`);
        else if (!avisoDasFaladas(c).includes('わたしは pode sair')) recusas.push(`${onde}: ${e.pt} sem aviso`);
      }
    expect(recusas).toEqual([]);
  });

  it('a frase do modelo, sem わたしは, segue sem o aviso', () => {
    const comAviso = eu.filter(({ e }) => avisoDasFaladas(conferirFrase(e.kana, e)).includes('わたしは')).map(({ e }) => e.pt);
    expect(comAviso).toEqual([]);
  });

  it('os casos do relatório', () => {
    const achar = (pt: string) => {
      const f = todas.find(({ e }) => e.pt === pt);
      if (!f) throw new Error(`a frase "${pt}" sumiu`);
      return f.e;
    };
    expect(conferirFrase('わたしはブラジルじんです', achar('Sou brasileiro.'))).not.toBeNull();
    expect(conferirFrase('わたしはきのうテレビを見ました', achar('Ontem vi televisão.'))).not.toBeNull();
    expect(conferirFrase('きのうわたしはテレビを見ました', achar('Ontem vi televisão.'))).not.toBeNull();
    expect(conferirFrase('それで、わたしは行きませんでした', achar('E aí, não fui.'))).not.toBeNull();
  });
});

describe('わたしは continua errado quando o português não diz "eu"', () => {
  const OUTRA = /^(ele|ela|eles|elas|você|vocês|o senhor|a senhora|vamos|me (empreste|passa|ensine|responda|avise|perdoe|diga|mostre))(?=[\s,.!?])/iu;
  const outra = todas.filter(({ e }) => OUTRA.test(e.pt.trim()));

  it('a régua do código não vê "eu" nelas', () => {
    expect(outra.length).toBeGreaterThan(30);
    expect(outra.filter(({ e }) => primeiraPessoa(e.pt)).map(({ e }) => e.pt)).toEqual([]);
  });

  it('nem nas que a régua da auditoria confundia (São..., Quanto..., Terno é caro.)', () => {
    const NAO = /^(não )?(são|quanto|obrigado|sério|lixo|terno|aprovado|seguindo|apertando|agora são)(?=[\s,.!?])/iu;
    const casos = todas.filter(({ e }) => NAO.test(e.pt.trim()));
    expect(casos.length).toBeGreaterThan(15);
    expect(casos.filter(({ e }) => primeiraPessoa(e.pt) || conferirFrase(comQuem(e, 'わたしは'), e) !== null).map(({ e }) => e.pt)).toEqual([]);
  });

  it('わたしは na frente é recusado em todas', () => {
    const aceitas = outra.filter(({ e }) => conferirFrase(comQuem(e, 'わたしは'), e) !== null).map(({ onde, e }) => `${onde}: ${e.pt}`);
    expect(aceitas).toEqual([]);
  });
});

describe('わたしの com meu/minha', () => {
  it('vale antes do nome, com o aviso', () => {
    const meu = todas.filter(({ e }) => /^(meu|minha|meus|minhas)\s/iu.test(e.pt));
    expect(meu.length).toBeGreaterThan(10);
    const recusas = meu.filter(({ e }) => !avisoDasFaladas(conferirFrase(`わたしの${semPontos(e.kana)}`, e)).includes('わたしは pode sair')).map(({ e }) => e.pt);
    expect(recusas).toEqual([]);
  });
});

/**
 * Reauditoria do pilar 4 (rodada 8): a régua de cima copiava a lista do código e deixava passar a
 * cauda. Lista fixa, escrita à mão: a palavra de tempo na frente ("Semana passada", "No dia 2", "De
 * manhã", "Às vezes"), trabalho/como como verbo e o "eu" no meio são 1ª pessoa; "Foi ontem à noite.",
 * "Claro." e a 3ª pessoa não são.
 */
describe('primeiraPessoa: lista fixa da reauditoria', () => {
  const sim = [
    'Trabalho num banco.', 'Trabalho meio período numa konbini.', 'Às vezes trabalho também no domingo.',
    'Não como muito peixe.', 'Semana passada vi um filme.', 'Mês passado fui ao Japão.',
    'Ano passado nadei no mar.', 'Ano passado eu fui ao Japão.', 'No dia 2 estou livre.',
    'No dia 4 estou ocupado.', 'De manhã acordo e tomo banho.', 'De manhã tomo café.',
    'Semana que vem não tenho compromisso.', 'Chapéu eu não quero.', 'Sou brasileiro.',
    'Hoje estou ocupado.', 'Moro em Tóquio.', 'Ontem comi sushi.', 'Eu cozinho.', 'Me mudo mês que vem.',
    'Todo dia estudo japonês.', 'À noite leio um livro.', 'Depois de tomar café, trabalho.',
    'Desculpe, essa pessoa eu não conheço.', 'Em janeiro volto ao Brasil.', 'Toda manhã acordo às sete.',
    'Este mês estou livre.', 'Este mês estou ocupado.', 'Esta semana estou ocupado.', 'Como pão toda manhã.',
    'Te dou este doce.', 'Se eu tivesse dinheiro, queria viajar.', 'Até que horas eu tenho de ir?', 'A que horas eu devo ir?',
  ];
  const nao = [
    'Foi ontem à noite.', 'Claro.', 'Ele é professor.', 'Você é estudante?', 'Vamos comer.',
    'Me empreste a caneta.', 'O trabalho é difícil.', 'Como vai?', 'O livro é caro.', 'Semana que vem ele vem.',
    'A loja abre às nove.', 'Ela trabalha num banco.', 'Tanaka mora em Osaka.', 'Está frio hoje.',
    'A konbini fica pertinho da estação.', 'No outono, o ar é limpo.', 'Você se importa se eu fumar?',
    'Minha mãe sempre diz para eu comer verdura.', 'O japonês não é tão difícil quanto eu pensava.', 'trabalho',
    'No meio do quarto tem uma mesa.', 'Vem comigo.', 'Ele e eu somos amigos.', 'dia primeiro (do mês)',
    'como eu pensava, no fim das contas',
  ];
  it.each(sim)('%s é 1ª pessoa', (pt) => expect(primeiraPessoa(pt)).toBe(true));
  it.each(nao)('%s não é 1ª pessoa', (pt) => expect(primeiraPessoa(pt)).toBe(false));
});
