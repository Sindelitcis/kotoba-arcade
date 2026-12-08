/**
 * Os erros do curso em texto, do jeito que a professora precisa: o que apareceu, o que a pessoa
 * respondeu e o que era o certo. Cada exercício do curso chama a sua função no ponto em que dá a
 * nota (ou, nos que não dão nota, no erro), e a mesma descrição vai para o "Por que errei?".
 */
import { palavrasDa, UNIDADES, type Unidade } from '../content/curso';
import { registrarErro, type DetalheResposta } from '../core/ensino';
import type { Exemplo, Peca } from '../curso/exemplos';
import type { Lacuna } from '../curso/exercicios';
import type { PerguntaDeForma } from '../curso/formas';
import { FORMAS } from '../curso/formas';
import { cartaDoPonto } from '../curso/motor';
import { acertou, deForma, deFrase, deItem, deProducao, type Questao } from '../curso/prova';

/** Um erro pronto para explicar: o detalhe e o item (`g:desu`, `w:名前`, `k:山`). */
export type ErroParaExplicar = DetalheResposta & { item: string };

const juntar = (ps: readonly Peca[]) => ps.map((p) => p.t).join('');
const itemDoPonto = (ponto: string) => `g:${ponto}`;

export function erroDoCompletar(l: Lacuna, dada: string): ErroParaExplicar {
  return {
    item: itemDoPonto(l.exemplo.ponto),
    exercicio: 'completar',
    enunciado: `Qual peça falta? ${juntar(l.antes)}＿${juntar(l.depois)}${l.exemplo.jp.slice(-1)} (“${l.exemplo.pt}”)`,
    dada,
    certa: l.resposta.t,
    unidade: l.exemplo.unidade.id,
  };
}

export function erroDaForma(q: PerguntaDeForma, dada: string, unidade: string): ErroParaExplicar {
  return {
    item: itemDoPonto(q.ponto),
    exercicio: 'formas',
    enunciado: `Passe ${q.de.jp} (${q.de.kana}, “${q.palavra.pt}”) para a forma ${FORMAS[q.para.forma]}`,
    dada,
    certa: q.para.kana,
    unidade,
  };
}

/** A dica que o montar mostra quando a peça vem fora de ordem (e que vai junto para a professora). */
export const DICA_DO_MONTAR = 'Pense na ordem do japonês: o verbo e o que fecha a frase, como です e か, ficam no fim.';

/** Onde a peça escolhida entraria e onde o aluno tentou pôr (contando de 0). */
export interface PosicaoNoMontar {
  /** A posição da peça escolhida na frase certa. */
  daPeca: number;
  /** Quantas peças já estavam postas (a vaga que ele tentou preencher). */
  vaga: number;
  total: number;
}

/**
 * Montar: a peça posta fora de ordem. `postas` é o que já estava montado. Todas as peças são da
 * frase, então o erro é sempre de ORDEM: antes ia só "dada/certa", e a professora entendeu que です
 * tinha ido "no lugar da palavra que faltava".
 */
export function erroDoMontar(e: Exemplo, postas: string, dada: string, certa: string, pos?: PosicaoNoMontar): ErroParaExplicar {
  const onde = pos && pos.daPeca < 0
    ? `Tipo de erro: PALAVRA. Escolheu ${dada} como peça nº ${pos.vaga + 1}, mas ${dada} era uma das peças que sobram: não entra nesta frase. `
    : pos
    ? `Tipo de erro: ORDEM. Escolheu ${dada} como peça nº ${pos.vaga + 1}; ela é a peça nº ${pos.daPeca + 1} de ${pos.total}${pos.daPeca + 1 === pos.total ? ' (vai no fim)' : ''}. `
    : 'Tipo de erro: ORDEM. ';
  return {
    item: itemDoPonto(e.ponto),
    exercicio: 'montar',
    enunciado: `${onde}Monte em japonês: “${e.pt}” (frase certa: ${e.jp}). Já tinha montado: ${postas || 'nada'}. Dica que o curso mostrou: "${DICA_DO_MONTAR}"`,
    dada,
    certa,
    unidade: e.unidade.id,
  };
}

/** Mesmas letras em outra ordem: o erro da frase montada é de ORDEM, não de palavra. */
const mesmasPecas = (a: string, b: string) => {
  const so = (s: string) => [...s.replace(/[\s、。]/g, '')].sort().join('');
  return a !== b && so(a) === so(b);
};

export function erroDoDitado(e: Exemplo, escrito: string): ErroParaExplicar {
  return { item: itemDoPonto(e.ponto), exercicio: 'ditado', enunciado: `Ditado: ouvir a frase e escrever em kana (“${e.pt}”)`, dada: escrito, certa: e.kana, unidade: e.unidade.id };
}

/** A questão da prova errada. O enunciado leva o japonês que estava em destaque. */
export function erroDaQuestao(q: Questao, dada: string | undefined, unidade: string): ErroParaExplicar {
  const marcou = dada ?? '(sem resposta)';
  if (deItem(q)) {
    const it = q.item;
    const destaque = q.tipo === 'palavra' ? '' : ` ${it.jp}${it.jp !== it.kana ? ` (${it.kana})` : ''}`;
    return { item: it.id.startsWith('k:') ? it.id.split(':').slice(0, 2).join(':') : it.id, exercicio: 'prova', enunciado: `${q.enunciado}${destaque}`, dada: marcou, certa: q.certa, unidade };
  }
  if (deForma(q)) return { item: itemDoPonto(q.forma.ponto), exercicio: 'prova', enunciado: `${q.enunciado} ${q.forma.de.jp} → ?`, dada: marcou, certa: q.certa, unidade };
  if (deProducao(q)) {
    const alvo = q.alvo;
    const item = alvo ? alvo.id : q.frase ? itemDoPonto(q.frase.ponto) : 'producao';
    const base = q.tipo === 'ditado' ? `(só no áudio) ${alvo?.jp ?? ''}` : q.tipo === 'montar' ? `“${q.frase?.pt ?? ''}”` : (alvo?.certa ?? '');
    const certa = q.aceitas[0] ?? q.certa;
    const ordem = q.tipo === 'montar' && !!dada && !q.aceitas.includes(dada) && mesmasPecas(dada, certa);
    return { item, exercicio: 'prova', enunciado: `${ordem ? 'Tipo de erro: ORDEM (as peças certas, na ordem errada). ' : ''}${q.enunciado} ${base}`.trim(), dada: marcou, certa, unidade };
  }
  const frase = q.tipo === 'completar' && q.antes && q.depois ? `${juntar(q.antes)}＿${juntar(q.depois)}${q.frase.jp.slice(-1)}` : q.tipo === 'escuta' || q.tipo === 'imediata' ? `(só no áudio) ${q.frase.jp}` : q.tipo === 'conversa' ? `(conversa só no áudio) ${(q.falas ?? []).map((f) => f.jp).join(' ')}` : q.frase.jp;
  return { item: itemDoPonto(q.frase.ponto), exercicio: 'prova', enunciado: `${q.enunciado} ${frase}`, dada: marcou, certa: q.certa, unidade };
}

/**
 * As questões de frase da prova não passam pelo `avaliar()` (não têm carta própria): o erro delas
 * vai direto para os erros recentes.
 */
export function registrarErrosDeFrase(questoes: readonly Questao[], respostas: readonly (string | undefined)[], unidade: string, agora: number): void {
  questoes.forEach((q, n) => {
    // As de item e de produção com palavra passam pelo avaliar(); aqui só as que não têm carta.
    if (deItem(q) || (deProducao(q) && q.alvo) || acertou(q, respostas[n])) return;
    const ponto = deFrase(q) ? q.frase.ponto : deForma(q) ? q.forma.ponto : deProducao(q) ? q.frase?.ponto : undefined;
    if (!ponto) return;
    registrarErro(cartaDoPonto(ponto), erroDaQuestao(q, respostas[n], unidade), agora);
  });
}

/** A unidade em que o item é ensinado: a palavra, o kanji ou o ponto de gramática. */
export function unidadeDoItem(item: string): Unidade | undefined {
  const i = item.indexOf(':');
  const tipo = item.slice(0, i);
  const resto = item.slice(i + 1);
  // O texto da leitura da unidade (g:leitura:a1-04), na seção de leitura da prova.
  if (tipo === 'g' && resto.startsWith('escuta:')) return UNIDADES.find((u) => u.id === resto.slice('escuta:'.length));
  if (tipo === 'g' && resto.startsWith('prova-leitura:')) return UNIDADES.find((u) => u.id === resto.slice('prova-leitura:'.length));
  if (tipo === 'g' && resto.startsWith('leitura:')) return UNIDADES.find((u) => u.id === resto.slice('leitura:'.length));
  if (tipo === 'g') return UNIDADES.find((u) => u.gramatica.includes(resto));
  if (tipo === 'k') {
    const k = resto.split(':')[0];
    return UNIDADES.find((u) => u.kanji.some((x) => x.k === k));
  }
  if (tipo === 'w') return UNIDADES.find((u) => palavrasDa(u).some((p) => p.jp === resto));
  return undefined;
}
