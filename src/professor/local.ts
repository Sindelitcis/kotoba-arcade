/**
 * Os contextos locais da professora: em vez do curso inteiro (uns 32 mil tokens), só o que o
 * momento pede. Cada um leva o ENSINADO ATÉ AGORA (o teto dos exemplos) e, quando há, a AULA do
 * ponto, do jeito que o curso ensinou (regra de content/curso/regras.ts e exemplos do curso).
 *
 * - `contextoDoErro`: o "Por que errei?" do retorno de erro (modo Tutora);
 * - `contextoDaProva`: o plano de 10 minutos depois da prova reprovada (Coach);
 * - `contextoDasTresFrases`: as 3 frases do fim da unidade (Correção);
 * - `contextoDosExemplos`: o "Mais exemplos" do cartão de gramática (Tutora);
 * - `contextoDaVolta`: a sessão de volta depois de 3 dias ou mais sem estudar (Coach).
 *
 * Funções puras: os testes montam um save e conferem o texto (tests/professor-local.test.ts).
 */
import { GRAMATICA, palavrasDa, UNIDADES, type Unidade } from '../content/curso';
import { REGRAS } from '../content/curso/regras';
import type { SaveData } from '../core/save';
import { exemplosDoPonto } from '../curso/exemplos';
import { proximoPasso } from '../curso/hoje';
import type { CursoSave } from '../curso/motor';
import { NOME_CURTO, SECOES, type Resultado } from '../curso/prova';
import { dayKey } from '../core/progress';
import { dominio, ensinadoAteAgora, errosRecentes, linhaDoErro, nomeDoItem, unidadeAtual } from './contexto';
import { ensureDiarioSave, type TentativaDeProva } from './diario';
import { unidadeDoItem, type ErroParaExplicar } from './erros';
import { calcularRitmo, dataBr } from './ritmo';

/** Os modos da persona (nuvem/professor.ts). */
export type ModoDaProfessora = 'tutora' | 'correcao' | 'coach';

export interface PedidoLocal {
  modo: ModoDaProfessora;
  /** O contexto em texto (vai como dado, depois da persona). */
  local: string;
  /** A primeira mensagem do aluno, já escrita (o painel manda sozinho). Sem ela, o aluno escreve. */
  abertura?: string;
}

/** Limite do contexto local (o servidor recusa acima de `MAX_LOCAL` em nuvem/professor.ts). */
export const MAX_LOCAL_CLIENTE = 24_000;
const EXEMPLOS_NA_AULA = 4;

const corta = (s: string) => (s.length > MAX_LOCAL_CLIENTE ? `${s.slice(0, MAX_LOCAL_CLIENTE - 2)} …` : s);

const unidadePorId = (id?: string) => (id ? UNIDADES.find((u) => u.id === id) : undefined);

/** Como o curso ensina o item: a regra e os exemplos do ponto, ou a palavra e o kanji. */
export function aulaDoItem(item: string): string {
  const i = item.indexOf(':');
  const tipo = item.slice(0, i);
  const resto = item.slice(i + 1);
  const u = unidadeDoItem(item);
  const l: string[] = [`AULA (como o curso ensinou ${nomeDoItem(item)}${u ? `, na unidade ${u.id}` : ''}; siga esta explicação e estes termos)`];
  if (tipo === 'g') {
    const r = REGRAS[resto];
    l.push(`- Ponto: ${resto} = ${r?.pt ?? GRAMATICA[resto] ?? '?'}`);
    if (r) l.push(`- Regra do curso: ${r.regra}`);
    const ex = exemplosDoPonto(resto).slice(0, EXEMPLOS_NA_AULA);
    if (ex.length) {
      l.push('- Exemplos do curso:');
      for (const e of ex) l.push(`  · ${e.jp} (${e.kana}) = ${e.pt}`);
    }
  } else if (tipo === 'w') {
    const p = UNIDADES.flatMap(palavrasDa).find((x) => x.jp === resto);
    if (p) l.push(`- Palavra: ${p.jp}${p.jp !== p.kana ? ` (${p.kana})` : ''} = ${p.pt}${p.nota ? `. ${p.nota}` : ''}`);
  } else if (tipo === 'k') {
    const k = resto.split(':')[0];
    for (const un of UNIDADES) for (const x of un.kanji) if (x.k === k) l.push(`- Kanji ${x.k}: leitura ${x.leitura} em ${x.em} (unidade ${un.id})`);
  }
  if (l.length === 1) l.push('- O curso não tem uma aula separada deste item.');
  return l.join('\n');
}

/**
 * As regras dos outros pontos da unidade. O cartão de `numeros` mandava só a regra dele, e a
 * professora inventou "にじゅうさい" para 20 anos; a regra de `nansai`, da mesma unidade, diz はたち.
 */
export function regrasDaUnidade(u: Unidade | undefined, menos?: string): string {
  const pontos = (u?.gramatica ?? []).filter((g) => g !== menos);
  if (!u || !pontos.length) return '';
  const l = [`REGRAS DOS OUTROS PONTOS DA UNIDADE ${u.id} (se um exemplo usar um destes pontos, siga a regra dele)`];
  for (const g of pontos) {
    const r = REGRAS[g];
    l.push(`- ${g} = ${r?.pt ?? GRAMATICA[g] ?? '?'}${r ? `. Regra do curso: ${r.regra}` : ''}`);
  }
  return l.join('\n');
}

const pontoDoItem = (item: string) => (item.startsWith('g:') ? item.slice(2) : undefined);

/** "Por que errei?": o erro, a aula do ponto, as regras da unidade e o teto. Modo Tutora. */
export function contextoDoErro(erro: ErroParaExplicar, curso: CursoSave): PedidoLocal {
  const u = unidadePorId(erro.unidade) ?? unidadeDoItem(erro.item);
  const outras = regrasDaUnidade(u, pontoDoItem(erro.item));
  const local = ['ERRO (o aluno acabou de errar esta pergunta e ainda está nela)', linhaDoErro(erro), '', aulaDoItem(erro.item), ...(outras ? ['', outras] : []), '', ensinadoAteAgora(curso, u)].join('\n');
  return { modo: 'tutora', local: corta(local), abertura: aberturaDoErro(erro) };
}

/** A pergunta que aparece como do aluno: diz o que errou, para a conversa guardada fazer sentido. */
export function aberturaDoErro(e: ErroParaExplicar): string {
  return `Por que errei? Em "${e.enunciado}" eu marquei ${e.dada || '(nada)'}, e a certa era ${e.certa}.`;
}

const pct = (x: number) => `${Math.round(x * 100)}%`;

/**
 * A nota da tentativa e as seções. Antes ia só "Para passar: 80%", e ela disse "65%, faltam 15
 * pontinhos" para uma tentativa de 24% com três seções abaixo do mínimo.
 */
export function linhasDaTentativa(t: Pick<TentativaDeProva, 'acertos' | 'total' | 'nota' | 'corte' | 'secoes' | 'motivos'>, recuo = ''): string[] {
  const l = [`${recuo}- Nota desta tentativa: ${pct(t.nota)} (${t.acertos} de ${t.total}). Para passar: ${pct(t.corte)} no total e o mínimo de cada seção.`];
  const secoes = SECOES.filter((s) => t.secoes[s]);
  if (secoes.length) {
    l.push(`${recuo}- Seções:`);
    for (const s of secoes) {
      const n = t.secoes[s]!;
      l.push(`${recuo}  · ${NOME_CURTO[s]}: ${n.acertos} de ${n.total}${n.minimo > 0 ? ` (pede ${n.minimo}; ${n.acertos >= n.minimo ? 'passou' : 'abaixo do mínimo'})` : ''}`);
    }
  }
  if (t.motivos.length) l.push(`${recuo}- Por que não passou: ${t.motivos.join(' ')}`);
  return l;
}

/** Prova reprovada: a nota e as seções desta tentativa, os itens errados, a melhor nota e as tentativas. Modo Coach. */
export function contextoDaProva(unidade: Unidade, erradas: readonly ErroParaExplicar[], curso: CursoSave, tentativa?: Resultado): PedidoLocal {
  const p = curso.provas[unidade.id];
  const l: string[] = [`PROVA REPROVADA da unidade ${unidade.id} (${unidade.titulo})`];
  if (tentativa) l.push(...linhasDaTentativa(tentativa));
  l.push(`- Melhor nota até agora: ${pct(p?.melhor ?? 0)}. Tentativas: ${p?.tentativas ?? 0}.${tentativa ? '' : ' Para passar: 80% e o mínimo de cada seção.'}`);
  l.push('- O plano é para praticar o que errou; a prova só vem depois disso.');
  l.push(`- Errou ${erradas.length} questão(ões) nesta tentativa:`);
  for (const e of erradas) l.push(`  ${linhaDoErro(e)}`);
  // A aula dos pontos de gramática que mais caíram, no máximo três: o resto o plano cobre pelo nome.
  const itens = [...new Set(erradas.map((e) => e.item))];
  const pontos = itens.filter((i) => i.startsWith('g:')).slice(0, 3);
  for (const i of pontos) l.push('', aulaDoItem(i));
  l.push('', ensinadoAteAgora(curso, unidade));
  return {
    modo: 'coach',
    local: corta(l.join('\n')),
    abertura: `Não passei na prova da unidade ${unidade.numero}. Me monta um plano de 10 minutos com o que eu errei antes de eu tentar de novo?`,
  };
}

/** Fim da unidade: o aluno escreve 3 frases com a gramática dela e a professora corrige. Modo Correção. */
export function contextoDasTresFrases(unidade: Unidade, curso: CursoSave): PedidoLocal {
  const l: string[] = [`TAREFA DE PRODUÇÃO do fim da unidade ${unidade.id} (${unidade.titulo}): o aluno escreve 3 frases suas usando a gramática da unidade. Corrija cada uma.`];
  l.push(`- Objetivo da unidade: "Consigo ${unidade.consigo}."`);
  for (const g of unidade.gramatica) {
    const r = REGRAS[g];
    l.push(`- ${g} = ${r?.pt ?? GRAMATICA[g] ?? '?'}${r ? `. Regra do curso: ${r.regra}` : ''}`);
    const ex = exemplosDoPonto(g)[0];
    if (ex) l.push(`  · exemplo do curso: ${ex.jp} (${ex.kana}) = ${ex.pt}`);
  }
  // Auditoria de 03/12/2026 (pilar 2, L12): casual com o chefe passava sem aviso.
  l.push('- REGISTRO: se ele disser com quem fala (ou a frase deixar claro: 先生, chefe, amigo), confira se o registro combina. Registro trocado é erro da categoria registro, mesmo com a gramática certa.');
  const casual = UNIDADES.find((x) => x.gramatica.includes('casual'));
  if (casual && casual.ordem < unidade.ordem) l.push(`  · casual = ${REGRAS['casual']?.pt ?? GRAMATICA['casual']}. Regra do curso: ${REGRAS['casual']?.regra ?? ''}`);
  l.push('', ensinadoAteAgora(curso, unidade));
  return { modo: 'correcao', local: corta(l.join('\n')) };
}

/**
 * A escrita livre do fim da unidade (parte Escrever, "Sua vez"): a tarefa de uso, o jeito de
 * responder do curso e as regras da unidade. A Fuku lê o que o aluno escreveu e corrige. Modo
 * Correção. Auditoria de 05/12/2026 (pilar 4, B6): antes ninguém lia o texto dele.
 */
export function contextoDaEscritaLivre(unidade: Unidade, tarefa: { pedido: string; modelo: readonly { jp: string; kana: string; pt: string }[] }, curso: CursoSave): PedidoLocal {
  const l: string[] = [`ESCRITA LIVRE do fim da unidade ${unidade.id} (${unidade.titulo}). A tarefa pedida ao aluno: "${tarefa.pedido}"`];
  l.push('Corrija o que ele escreveu: o que está certo, o que está errado e como fica certo, com o que ele já aprendeu. Se não respondeu à tarefa, diga. Não reescreva tudo no lugar dele.');
  l.push(`- Objetivo da unidade: "Consigo ${unidade.consigo}."`);
  l.push('- Um jeito de responder do curso (não é o único):');
  for (const e of tarefa.modelo) l.push(`  · ${e.jp} (${e.kana}) = ${e.pt}`);
  for (const g of unidade.gramatica) {
    const r = REGRAS[g];
    l.push(`- ${g} = ${r?.pt ?? GRAMATICA[g] ?? '?'}${r ? `. Regra do curso: ${r.regra}` : ''}`);
  }
  l.push('- REGISTRO: confira se o registro combina com a situação da tarefa. Registro trocado é erro da categoria registro, mesmo com a gramática certa.');
  l.push('', ensinadoAteAgora(curso, unidade));
  return { modo: 'correcao', local: corta(l.join('\n')) };
}

/** O que o aluno escreveu na escrita livre vira a mensagem para a Fuku. */
export const aberturaDaEscritaLivre = (texto: string) => `Escrevi isto para a tarefa. Corrige?\n${texto.trim()}`;

/** Pedido escrito do aluno para as 3 frases (o que ele digitou vai junto). */
export const aberturaDasTresFrases = (frases: string) => `Escrevi minhas 3 frases. Corrige?\n${frases.trim()}`;

/** "Mais exemplos" no cartão de gramática. Modo Tutora. */
export function contextoDosExemplos(ponto: string, unidade: Unidade, curso: CursoSave): PedidoLocal {
  const outras = regrasDaUnidade(unidade, ponto);
  const local = [`CARTÃO DE GRAMÁTICA aberto agora: ${ponto}`, '', aulaDoItem(`g:${ponto}`), ...(outras ? ['', outras] : []), '', ensinadoAteAgora(curso, unidade)].join('\n');
  return { modo: 'tutora', local: corta(local), abertura: `Me dá mais 3 exemplos de ${ponto} (${REGRAS[ponto]?.pt ?? GRAMATICA[ponto] ?? ponto}), diferentes dos do cartão.` };
}

/** Volta depois de dias sem estudar: o ritmo, o próximo passo, os erros e os itens mais fracos. Modo Coach. */
export function contextoDaVolta(save: SaveData, curso: CursoSave, agora: number): PedidoLocal {
  const diario = ensureDiarioSave(save.games, agora);
  const r = calcularRitmo(curso, diario, save.profile.daysPlayed, agora);
  const dom = dominio(save.cards, diario, agora);
  const passo = proximoPasso(curso, save.cards, agora);
  const l: string[] = ['VOLTA DEPOIS DE UMA PAUSA'];
  l.push(`- Dias sem estudar: ${r.diasSemEstudar ?? 'nunca estudou'}. Curso: ${r.feitos} de ${r.total} passos. Previsão de término: ${r.previsao ? dataBr(r.previsao) : 'sem ritmo para prever'}.`);
  const proximo =
    passo?.tipo === 'revisao'
      ? `a revisão de hoje (${passo.revisao.kana.length + passo.revisao.itens.length} itens e ${passo.revisao.pontos.length} pontos vencidos)`
      : passo?.tipo === 'unidade'
        ? `[${passo.lugar.unidade.id}] ${passo.lugar.unidade.titulo}${passo.lugar.prova ? ', a prova' : `, parte ${passo.lugar.bloco + 1}`}`
        : passo?.tipo === 'kana'
          ? `Módulo 0, lição ${passo.licao.id}`
          : passo?.tipo === 'teste-kana'
            ? 'o teste do Módulo 0'
            : 'o curso está feito';
  l.push(`- Próximo passo no site (o botão Continuar): ${proximo}.`);
  // Ela mandava "faça as 3 primeiras questões da prova" para quem tinha acabado de reprovar.
  const atual = unidadeAtual(curso);
  const prova = curso.provas[atual.id];
  if (prova && !prova.aprovada && prova.tentativas > 0) {
    l.push(`- A prova da ${atual.id} foi reprovada (melhor nota ${Math.round(prova.melhor * 100)}%, ${prova.tentativas} tentativa(s)). Antes de refazer, ele pratica o que errou (a revisão de hoje e as partes da unidade com esses pontos). Não mande refazer a prova direto.`);
    const ult = diario.ultimaProva;
    if (ult && ult.unidade === atual.id && !ult.aprovada) {
      l.push(`- A última tentativa, em ${dataBr(dayKey(ult.em))}:`);
      l.push(...linhasDaTentativa(ult, '  '));
    }
  }
  if (dom.fracos.length) l.push(`- Mais fracos: ${dom.fracos.slice(0, 10).map((f) => `${f.nome} (${f.certas}✓ ${f.erradas}✗)`).join('; ')}`);
  l.push('', errosRecentes(diario), '', ensinadoAteAgora(curso));
  return {
    modo: 'coach',
    local: corta(l.join('\n')),
    abertura: '(O aluno voltou depois de dias sem estudar e abriu a conversa. Cumprimente, cobre com humor de coruja e monte uma sessão de volta de 10 minutos, passo a passo, começando pelo botão Continuar (ou pela prática do que errou, se a última prova foi reprovada).)',
  };
}
