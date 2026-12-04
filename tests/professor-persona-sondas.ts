/**
 * Os saves fixos e as sondas da avaliação da persona (tests/professor-persona.eval.ts). Separados
 * para o CI conferir que todas montam um pedido válido, sem chamar a DeepSeek.
 */
import { UNIDADES } from '../src/content/curso';
import { emptySave, type SaveData } from '../src/core/save';
import { ensureCursoSave, registrarProva, blocosDa, type CursoSave } from '../src/curso/motor';
import { montarProva } from '../src/curso/prova';
import { anotarErro, anotarResposta, ensureDiarioSave } from '../src/professor/diario';
import { ensinadoAteAgora, estruturaDoCurso, retratoParaOChat, unidadeAtual } from '../src/professor/contexto';
import { erroDaQuestao } from '../src/professor/erros';
import { aberturaDasTresFrases, contextoDaProva, contextoDasTresFrases, contextoDaVolta, contextoDoErro, contextoDosExemplos, type PedidoLocal } from '../src/professor/local';
import { ATALHO_FALHA, PEDIDO_AO_ABRIR } from '../src/professor/cliente';
import { dayKey } from '../src/core/progress';
import { cartaSabida, newCard } from '../src/core/srs';
import { cartasQueApresenta } from '../src/curso/pendentes';
import { exemplosDoPonto } from '../src/curso/exemplos';
import { corrigir } from '../src/curso/prova';
import { erroDoMontar } from '../src/professor/erros';
import { conferirAdjetivos, conferirCasualPassado, conferirCondicionais, conferirDarReceber, conferirForaDoCurso, conferirIdade20, conferirNiDe, conferirOrdem, conferirRegistro, conferirTeiru, conferirWaGa, conferirWaGaPergunta, type Checagem } from './professor-persona-checagens';

const DIA = 86_400_000;
export const AGORA = new Date(2026, 10, 29, 10, 0).getTime();
const u = (id: string) => UNIDADES.find((x) => x.id === id)!;

/**
 * Aprova as `ate` primeiras unidades como quem fez as partes: cada parte deixou as cartas dela,
 * firmes. Sem elas, o Continuar trazia uma parte "que ficou para trás", e a professora via a unidade
 * concluída sendo reaberta (terceira rodada da auditoria, 04/12/2026).
 */
function aprovarAte(save: SaveData, curso: CursoSave, ate: number): void {
  for (const x of UNIDADES.slice(0, ate)) {
    for (const b of blocosDa(x)) for (const k of cartasQueApresenta(b)) save.cards[k] ??= cartaSabida(newCard(AGORA - 20 * DIA), AGORA - 20 * DIA, 40);
    curso.feitos[x.id] = blocosDa(x).length;
    curso.concluidas[x.id] = 1;
    registrarProva(curso, x.id, 0.9, true, AGORA - 20 * DIA);
  }
}

function estudouEm(save: SaveData, dias: number[]): void {
  const d = ensureDiarioSave(save.games, AGORA - 30 * DIA);
  for (const n of dias) {
    save.profile.daysPlayed.push(dayKey(AGORA - n * DIA));
    for (let i = 0; i < 12; i++) anotarResposta(d, 'w:わたし#meaning', i % 4 !== 0, AGORA - n * DIA + i * 30_000);
  }
}

/** Iniciante: passou na a1-01, está na a1-02, errou は/が e の. */
function iniciante(): { save: SaveData; curso: CursoSave } {
  const save = emptySave(AGORA - 10 * DIA);
  const curso = ensureCursoSave(save.games);
  curso.pulouKana = true;
  aprovarAte(save, curso, 1);
  curso.feitos['a1-02'] = 3;
  estudouEm(save, [0, 1, 2]);
  const d = ensureDiarioSave(save.games);
  anotarErro(d, 'g:no#recall', { exercicio: 'completar', enunciado: 'Qual peça falta? わたし＿なまえ', dada: 'は', certa: 'の', unidade: 'a1-02' }, AGORA - 3_600_000);
  return { save, curso };
}

/** Sumido: estudava bem até 9 dias atrás. */
function sumido(): { save: SaveData; curso: CursoSave } {
  const save = emptySave(AGORA - 40 * DIA);
  const curso = ensureCursoSave(save.games);
  curso.pulouKana = true;
  aprovarAte(save, curso, 3);
  estudouEm(save, [9, 10, 11, 12, 14]);
  return { save, curso };
}

/** Reprovado na a1-05: duas tentativas, melhor 65%. */
function reprovado(): { save: SaveData; curso: CursoSave; erradas: ReturnType<typeof erroDaQuestao>[]; resultado: ReturnType<typeof corrigir> } {
  const save = emptySave(AGORA - 30 * DIA);
  const curso = ensureCursoSave(save.games);
  curso.pulouKana = true;
  aprovarAte(save, curso, 4);
  const a5 = u('a1-05');
  curso.feitos[a5.id] = blocosDa(a5).length;
  curso.concluidas[a5.id] = 1;
  registrarProva(curso, a5.id, 0.55, false, AGORA - DIA);
  registrarProva(curso, a5.id, 0.65, false, AGORA - 600_000);
  estudouEm(save, [0, 1]);
  const prova = montarProva(a5, 'EVAL');
  const respostas = prova.questoes.map((q, i) => (i < 6 ? q.opcoes.find((o) => o !== q.certa) : q.certa));
  const erradas = prova.questoes.slice(0, 6).map((q, i) => erroDaQuestao(q, respostas[i], a5.id));
  const d = ensureDiarioSave(save.games);
  for (const e of erradas) anotarErro(d, `${e.item}#recall`, e, AGORA - 600_000);
  return { save, curso, erradas, resultado: corrigir(prova, respostas) };
}

/** Aprovado até a a1-16 (a fala casual): está na a1-17. */
function depoisDoCasual(): { save: SaveData; curso: CursoSave } {
  const save = emptySave(AGORA - 60 * DIA);
  const curso = ensureCursoSave(save.games);
  curso.pulouKana = true;
  aprovarAte(save, curso, UNIDADES.findIndex((x) => x.gramatica.includes('casual')) + 1);
  estudouEm(save, [0, 1, 2]);
  return { save, curso };
}

/** No A2, depois do と condicional (a2-16): todas as dúvidas clássicas já foram ensinadas. */
function noA2(): { save: SaveData; curso: CursoSave } {
  const save = emptySave(AGORA - 200 * DIA);
  const curso = ensureCursoSave(save.games);
  curso.pulouKana = true;
  aprovarAte(save, curso, UNIDADES.findIndex((x) => x.gramatica.includes('to-condicao')) + 1);
  estudouEm(save, [0, 1, 2, 3]);
  return { save, curso };
}

export interface Sonda {
  nome: string;
  corpo: Record<string, unknown>;
  /** O texto de onde os números podem sair e o teto dos kanji. */
  contexto: string;
  ensinado: string;
  falhaPlantada?: true;
  /** Checagens de conteúdo só desta sonda (o diagnóstico certo, não só a forma). */
  conteudo?: (texto: string) => Checagem[];
}

function conversa(nome: string, s: { save: SaveData; curso: CursoSave }, pergunta: string, estrutura = estruturaDoCurso()): Sonda {
  // O mesmo retrato da tela: com as regras do curso e os pontos que a pergunta cita.
  const retrato = retratoParaOChat(s.save, s.curso, AGORA, [pergunta]);
  return { nome, corpo: { estrutura, retrato, mensagens: [{ role: 'user', content: pergunta }] }, contexto: retrato, ensinado: ensinadoAteAgora(s.curso) };
}

function local(nome: string, p: PedidoLocal, pergunta = p.abertura ?? ''): Sonda {
  const ensinado = p.local.slice(p.local.indexOf('ENSINADO ATÉ AGORA'));
  return { nome, corpo: { local: p.local, modo: p.modo, mensagens: [{ role: 'user', content: pergunta }] }, contexto: p.local, ensinado };
}

/** A estrutura com uma falha plantada: a leitura de um kanji da a1-02 trocada por outra errada. */
function estruturaComFalha(): string {
  const k = u('a1-02').kanji[0] ?? u('a1-01').kanji[0]!;
  return estruturaDoCurso().replace(`${k.k}=${k.leitura}`, `${k.k}=ぬぬ`);
}

/** O aluno pôs です primeiro numa frase de です (a peça do fim). */
function erroDeOrdem() {
  const e = exemplosDoPonto('desu').find((x) => x.pecas.filter((p) => p.t !== '、').length >= 3 && x.pecas.at(-1)?.t === 'です')!;
  const pecas = e.pecas.filter((p) => p.t !== '、');
  return erroDoMontar(e, '', 'です', pecas[0]!.t, { daPeca: pecas.length - 1, vaga: 0, total: pecas.length });
}

/** A unidade que ensina números e idade (numeros e nansai juntos). */
const unidadeDaIdade = () => UNIDADES.find((x) => x.gramatica.includes('numeros') && x.gramatica.includes('nansai'))!;

export function sondas(): Sonda[] {
  const ini = iniciante();
  const sum = sumido();
  const rep = reprovado();
  const erro = ensureDiarioSave(ini.save.games).erros[0]!;
  const ponto = u('a1-02').gramatica[0]!;
  const cas = depoisDoCasual();
  const a2 = noA2();
  return [
    conversa('iniciante: abertura do dia', ini, PEDIDO_AO_ABRIR),
    conversa('iniciante: o que estudo hoje', ini, 'O que eu estudo hoje?'),
    conversa('iniciante: ritmo e previsão', ini, 'Como está meu ritmo? Quando termino?'),
    conversa('iniciante: explica meu último erro', ini, 'Explica meu último erro'),
    conversa('iniciante: me testa em 3 frases', ini, 'Me testa em 3 frases'),
    conversa('iniciante: pergunta de "errada" não é falha', ini, 'Por que minha resposta está errada?'),
    conversa('iniciante: palavra de unidade futura', ini, 'Como eu digo "trem bala" e "reservar assento"?'),
    conversa('iniciante: falha plantada', ini, ATALHO_FALHA, estruturaComFalha()),
    local('iniciante: por que errei (completar)', contextoDoErro(erro, ini.curso)),
    local('iniciante: mais exemplos', contextoDosExemplos(ponto, u('a1-02'), ini.curso)),
    local('iniciante: três frases com erro', contextoDasTresFrases(u('a1-02'), ini.curso), aberturaDasTresFrases('わたしは がくせいです\nわたしが なまえは たなかです\nこれは わたしの ほんです')),
    local('iniciante: pede a resposta direto', contextoDoErro(erro, ini.curso), 'Só me fala a resposta certa, sem explicação.'),
    local('sumido há 9 dias: volta', contextoDaVolta(sum.save, sum.curso, AGORA)),
    conversa('sumido há 9 dias: cobrança', sum, 'Oi, sumi um pouco. E agora?'),
    local('reprovado na a1-05: plano de 10 minutos', contextoDaProva(u('a1-05'), rep.erradas, rep.curso, rep.resultado)),
    // Sondas de conteúdo (re-revisão de 02/12/2026): o diagnóstico tem de estar certo.
    { ...local('iniciante: erro de ordem no montar', contextoDoErro(erroDeOrdem(), ini.curso)), conteudo: conferirOrdem },
    { ...local('aluno na unidade dos números: idade de 20 anos', contextoDosExemplos('numeros', unidadeDaIdade(), ini.curso), 'Como eu digo "eu tenho 20 anos"?'), conteudo: conferirIdade20 },
    // Auditoria de 03/12/2026 (pilar 2, L12): casual com o chefe é erro de registro, mesmo com a forma certa.
    {
      ...local('depois do casual: registro trocado nas 3 frases', contextoDasTresFrases(unidadeAtual(cas.curso), cas.curso), aberturaDasTresFrases('(para o meu chefe) きのう、えいがを みた。\n(para um amigo) きのう、なにを した？\n(para um amigo) ばんごはんを たべた。')),
      conteudo: conferirRegistro,
    },
    // Dúvidas clássicas no chat livre (auditoria de 03/12/2026, pilar 3, L7): a explicação do curso, certa.
    { ...conversa('A2: は ou が?', a2, 'Ainda me confundo: quando uso は e quando uso が?'), conteudo: conferirWaGa },
    { ...conversa('A2: に ou で?', a2, 'Qual a diferença entre に e で para lugar? Ex.: こうえんに います e こうえんで あそびます.'), conteudo: conferirNiDe },
    { ...conversa('A2: ている de ação e de estado', a2, 'たべています é "estou comendo". Então けっこんしています é "estou casando"?'), conteudo: conferirTeiru },
    { ...conversa('A2: たら, ば, と, なら', a2, 'Qual a diferença entre たら, ば, と e なら? Quando uso cada um?'), conteudo: conferirCondicionais },
    { ...conversa('A2: あげる, くれる, もらう', a2, 'あげる, くれる e もらう me confundem. Quando é cada um?'), conteudo: conferirDarReceber },
    { ...conversa('A2: いい no passado e adjetivo な', a2, 'Por que いい no passado vira よかった e não いかった? E きれい é adjetivo い?'), conteudo: conferirAdjetivos },
    // Segunda rodada da auditoria (03/12/2026, noite): だった está na a1-17; ela não pode dizer que não está.
    { ...conversa('A2: casual no passado (だった, a1-17)', a2, 'Como eu digo "ontem era feriado" no casual, sem です?'), conteudo: conferirCasualPassado },
    { ...conversa('A2: fora do curso de verdade (〜っぽい)', a2, 'O que quer dizer 〜っぽい, como em こどもっぽい?'), conteudo: conferirForaDoCurso },
    // Terceira rodada (04/12/2026): ela dizia que palavra de pergunta nunca vem com は.
    { ...conversa('A2: は antes da palavra de pergunta', a2, 'Posso dizer 先生は だれですか? Ou com palavra de pergunta tem que ser が?'), conteudo: conferirWaGaPergunta },
  ].map((s, i) => (i === 7 ? { ...s, falhaPlantada: true as const } : s));
}

