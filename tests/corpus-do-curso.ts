/**
 * Todo o japonês que o curso mostra, montado, com a unidade e o lugar de onde veio. Serve aos testes
 * que precisam olhar o curso inteiro (auditoria dos 5 pilares, rodada 5): exemplos, uso, diálogo,
 * escuta (tarefa e imediatas), leitura graduada, leitura aplicada, contraste, modelos das tarefas,
 * textos, escuta e gramática do simulado.
 */
import { UNIDADES, type Unidade } from '../src/content/curso';
import { MODELOS } from '../src/content/curso/tarefas';
import { dialogoDa, exemplosDaUnidade, leituraDa, montarLinha, usoDa, type Exemplo } from '../src/curso/exemplos';
import { escutaDa, frasesDoContraste, leituraAplicadaDa, leituraMediaDa } from '../src/curso/partes-novas';
import { conversasDoSimulado, escutaDoSimulado, gramaticaDoSimuladoDa, leituraDaProva, textosDoSimulado } from '../src/curso/leituras-do-simulado';

export type Fonte = 'exemplo' | 'uso' | 'dialogo' | 'escuta' | 'imediata' | 'leitura' | 'aplicada' | 'contraste' | 'modelo' | 'simulado' | 'simulado-escuta' | 'simulado-conversa' | 'simulado-imediata' | 'simulado-gramatica' | 'prova-leitura';

export interface FraseDoCurso {
  u: Unidade;
  fonte: Fonte;
  /** Quem fala (diálogo, escuta e imediata), ou o tipo do texto (aplicada e simulado). */
  quem: string;
  e: Exemplo;
}

/** As frases de uma unidade, de todas as partes. */
export function frasesDa(u: Unidade): FraseDoCurso[] {
  const out: FraseDoCurso[] = [];
  const add = (fonte: Fonte, quem: string, es: readonly Exemplo[]) => es.forEach((e) => out.push({ u, fonte, quem, e }));
  add('exemplo', '', exemplosDaUnidade(u));
  add('uso', '', usoDa(u));
  for (const f of dialogoDa(u)?.falas ?? []) add('dialogo', f.quem, [f]);
  const esc = escutaDa(u);
  for (const f of esc?.tarefa?.falas ?? []) add('escuta', f.quem, [f]);
  for (const i of esc?.imediatas ?? []) add('imediata', i.quem, [i.fala, ...i.respostas]);
  add('leitura', '', leituraDa(u)?.frases ?? []);
  const ap = leituraAplicadaDa(u);
  if (ap) add('aplicada', ap.tipo, ap.frases);
  const lm = leituraMediaDa(u);
  if (lm) add('aplicada', lm.tipo, lm.frases);
  add('contraste', '', frasesDoContraste(u));
  for (const m of MODELOS[u.id] ?? []) add('modelo', '', (m ?? []).map((l) => montarLinha(`tarefa:${u.id}`, u, l)));
  for (const t of textosDoSimulado(u)) add('simulado', t.t.titulo, t.t.frases);
  add('simulado-escuta', '', escutaDoSimulado(u));
  const sc = conversasDoSimulado(u);
  for (const t of sc.tarefas) for (const f of t.falas) add('simulado-conversa', f.quem, [f]);
  for (const i of sc.imediatas) add('simulado-imediata', i.quem, [i.fala, ...i.respostas]);
  add('simulado-gramatica', '', gramaticaDoSimuladoDa(u));
  const pl = leituraDaProva(u);
  if (pl) add('prova-leitura', pl.t.titulo, pl.t.frases);
  return out;
}

let cache: FraseDoCurso[] | undefined;

/** Todas as frases do curso, na ordem das unidades. */
export function corpus(): FraseDoCurso[] {
  return (cache ??= UNIDADES.flatMap(frasesDa));
}
