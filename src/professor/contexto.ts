/**
 * O que o professor lê antes de responder, em texto simples:
 *
 * - `estruturaDoCurso()`: o curso inteiro, unidade por unidade (partes, gramática, kanji, palavras).
 *   Não muda entre pedidos, então vai primeiro e a DeepSeek cobra quase nada por ele (cache);
 * - `retratoParaOChat()`: o retrato com as regras do curso (os pontos ensinados e os que a pergunta
 *   cita, `pontos.ts`), para a tecla F;
 * - `retratoDoAluno()`: o desempenho de verdade: unidades, provas, ritmo, previsão, dias de estudo,
 *   o que está firme e o que precisa de reforço, com acertos, erros e datas, o que já foi ensinado
 *   (`ensinadoAteAgora`, o teto dos exemplos dela) e os erros recentes com a pergunta e as respostas.
 *
 * Funções puras: os testes montam um save e conferem o texto.
 */
import { GRAMATICA, nomeDaUnidade, palavrasDa, UNIDADES, type Unidade } from '../content/curso';
import { dayKey } from '../core/progress';
import { State, type CardState } from '../core/srs';
import { itemDe } from '../core/ensino';
import type { SaveData } from '../core/save';
import { LICOES_KANA, LOTES_DO_MODULO } from '../curso/modulo0';
import { proximoPasso } from '../curso/hoje';
import { blocosDa, NOME_BLOCO, proximaLicao, venceu, type CursoSave } from '../curso/motor';
import { fraseDaCarta } from '../curso/frases-da-revisao';
import { ensureDiarioSave, ERROS_GUARDADOS, type DiarioSave, type ErroRecente, type ItemDoDiario } from './diario';
import { calcularRitmo, dataBr, type Ritmo } from './ritmo';
import { regrasDaPergunta, regrasEnsinadas } from './pontos';

const DIA_MS = 86_400_000;
/** Estabilidade (dias) a partir da qual o item conta como dominado. */
export const ESTAVEL_DIAS = 21;
export const MAX_FRACOS = 40;
export const MAX_FIRMES = 400;
export const DIAS_NO_RETRATO = 45;

let estruturaPronta: string | null = null;

/** O curso inteiro em texto. Montado uma vez: o conteúdo não muda com a página aberta. */
export function estruturaDoCurso(): string {
  if (estruturaPronta) return estruturaPronta;
  const l: string[] = [];
  l.push(`ESTRUTURA DO CURSO KOTOBA ARCADE (${UNIDADES.length} unidades + Módulo 0)`);
  l.push('Ordem: Módulo 0 (kana) → A1 (JLPT N5, 20 unidades) → A2 (JLPT N4, 20 unidades). Cada unidade tem partes em ordem e termina numa prova de 80% que libera a seguinte. A última de cada nível é revisão/simulado do JLPT.');
  // Ela disse "pular não dá", e o curso tem os dois caminhos.
  l.push('Quem já sabe pode pular: (1) o Módulo 0 não tranca o A1; (2) o nivelamento, enquanto nenhuma unidade foi feita (no mapa, na tela inicial, na página da unidade e no fim do teste do kana), faz 6 questões por unidade, em ordem, com "Não sei"; com 5 de 6 a unidade é pulada, e a cada 4 puladas vem uma checagem de 12 questões que pede 80%; (3) a prova direta, na página de uma unidade ainda não feita ("Fazer a prova direto"), pede 90% e os mínimos de cada seção. A unidade pulada entra na revisão.');
  l.push('');
  l.push(`MÓDULO 0 — kana (${LOTES_DO_MODULO.length} lotes):`);
  for (const m of LICOES_KANA) l.push(`- ${m.id}: ${m.titulo} (${m.lotes.length} lotes)`);
  for (const u of UNIDADES) {
    l.push('');
    l.push(`[${u.id}] ${u.nivel} ${nomeDaUnidade(u)} — ${u.titulo}${u.revisao ? ' (revisão)' : ''}`);
    l.push(`Consigo: ${u.consigo}`);
    l.push(`Partes: ${blocosDa(u).map((b) => NOME_BLOCO[b.tipo]).join(' › ')} › Prova`);
    if (u.gramatica.length) l.push(`Gramática: ${u.gramatica.map((g) => `${g} (${GRAMATICA[g] ?? '?'})`).join('; ')}`);
    if (u.kanji.length) l.push(`Kanji: ${u.kanji.map((k) => `${k.k}=${k.leitura}`).join(' ')}`);
    const ps = palavrasDa(u);
    if (ps.length) l.push(`Palavras (${ps.length}): ${ps.map((p) => (p.jp === p.kana ? `${p.jp}=${p.pt}` : `${p.jp}(${p.kana})=${p.pt}`)).join('; ')}`);
    if (u.notas.length) l.push(`Cultura: ${u.notas.map((n) => n.titulo).join('; ')}`);
  }
  estruturaPronta = l.join('\n');
  return estruturaPronta;
}

/** Nome legível de um item de carta: `w:名前` → 名前, `k:山` → kanji 山, `g:desu` → gramática desu (…). */
export function nomeDoItem(item: string): string {
  const i = item.indexOf(':');
  const tipo = i > 0 ? item.slice(0, i) : '';
  const resto = i > 0 ? item.slice(i + 1) : item;
  if (tipo === 'w') return resto;
  if (tipo === 'k') return `kanji ${resto}`;
  if (tipo === 'g') return `gramática ${resto} (${GRAMATICA[resto] ?? resto})`;
  // As frases da revisão (P5-M8): a resposta imediata pela fala, o contraste pela frase, a nota pelo título.
  if (tipo === 'f') {
    const f = fraseDaCarta(item);
    if (f?.tipo === 'imediata') return `resposta imediata a ${f.imediata.fala.jp} (unidade ${f.unidade.id})`;
    if (f?.tipo === 'contraste') return `contraste ${f.item.frase.jp} (unidade ${f.unidade.id})`;
    if (f?.tipo === 'nota') return `nota ${f.nota.titulo} (unidade ${f.unidade.id})`;
  }
  return item;
}

const data = (ms: number) => dayKey(ms);

/* ───────── Ensinado até agora ───────── */

/**
 * A unidade em que o aluno está: a primeira liberada e ainda não aprovada (a mesma do Continuar).
 * `pelo menos`: a unidade de um erro ou de uma tela aberta, quando vem depois (a prova direta).
 */
export function unidadeAtual(curso: CursoSave, peloMenos?: Unidade): Unidade {
  const u = proximaLicao(curso)?.unidade ?? (UNIDADES[UNIDADES.length - 1] as Unidade);
  return peloMenos && peloMenos.ordem > u.ordem ? peloMenos : u;
}

const palavraComLeitura = (p: { jp: string; kana: string }) => (p.jp === p.kana ? p.jp : `${p.jp}(${p.kana})`);

function conteudoDe(us: readonly Unidade[], recuo: string): string[] {
  const l: string[] = [];
  const pontos = us.flatMap((u) => u.gramatica);
  // O kanji com a leitura e a palavra em que ela aparece, sem parênteses colados no kanji solto:
  // "日(に) 本(ほん)" fazia a professora escrever 日(に)ほん e 三十(さんじゅっさい).
  const kanji = us.flatMap((u) => u.kanji.map((k) => `${k.k} = ${k.leitura}, em ${k.em}`));
  const palavras = us.flatMap((u) => palavrasDa(u).map(palavraComLeitura));
  l.push(`${recuo}Gramática (${pontos.length}): ${pontos.length ? pontos.map((g) => `${g} = ${GRAMATICA[g] ?? '?'}`).join('; ') : 'nenhuma'}`);
  l.push(`${recuo}Kanji (${kanji.length}; nos exemplos, a leitura vai depois da palavra inteira, como nas Palavras): ${kanji.length ? kanji.join('; ') : 'nenhum'}`);
  l.push(`${recuo}Palavras (${palavras.length}): ${palavras.length ? palavras.join('、') : 'nenhuma'}`);
  return l;
}

/**
 * O teto dos exemplos da professora: o que as unidades já aprovadas liberaram e o que a unidade
 * atual tem. Vai no retrato e em todo contexto local ("Por que errei?", três frases, etc.).
 */
export function ensinadoAteAgora(curso: CursoSave, peloMenos?: Unidade): string {
  const atual = unidadeAtual(curso, peloMenos);
  const antes = UNIDADES.filter((u) => u.ordem < atual.ordem);
  const l: string[] = ['ENSINADO ATÉ AGORA (exemplos em japonês só com isto; o resto ainda não foi ensinado)'];
  const m0 = curso.pulouKana ? 'disse que já lê kana e pulou o Módulo 0' : `Módulo 0: ${Math.min(curso.modulo0 ?? 0, LOTES_DO_MODULO.length)} de ${LOTES_DO_MODULO.length} lotes`;
  l.push(`- Kana: ${m0}.`);
  if (antes.length) {
    l.push(`- Liberado pelas unidades ${antes[0]!.id} a ${antes[antes.length - 1]!.id}:`);
    l.push(...conteudoDe(antes, '  '));
  } else l.push('- Nenhuma unidade concluída ainda.');
  const total = blocosDa(atual).length;
  const feitas = venceu(curso, atual.id) ? total : Math.min(curso.feitos[atual.id] ?? 0, total);
  l.push(`- A unidade atual, [${atual.id}] ${atual.titulo} (${feitas} de ${total} partes feitas), tem:`);
  l.push(...conteudoDe([atual], '  '));
  const depois = UNIDADES.find((u) => u.ordem === atual.ordem + 1);
  if (depois) l.push(`- Da ${depois.id} em diante, nada foi ensinado: se precisar, diga "isso vem na unidade ${depois.id} ou depois" e não cobre.`);
  return l.join('\n');
}

/* ───────── Erros recentes ───────── */

const NOME_DO_EXERCICIO: Readonly<Record<ErroRecente['exercicio'], string>> = { pratica: 'prática', completar: 'completar', formas: 'formas', montar: 'montar frases', ditado: 'ditado', prova: 'prova' };

/** Um erro numa linha: data, exercício, unidade, item, pergunta, o que marcou e o certo. */
export function linhaDoErro(e: Omit<ErroRecente, 'em'> & { em?: number }): string {
  const onde = [e.em !== undefined ? data(e.em) : '', NOME_DO_EXERCICIO[e.exercicio], e.unidade ?? '', nomeDoItem(e.item)].filter(Boolean).join(' · ');
  return `- ${onde}: "${e.enunciado}" → marcou ${e.dada || '(nada)'}; a certa é ${e.certa}`;
}

export function errosRecentes(d: DiarioSave): string {
  const l = [`ERROS RECENTES (do mais novo ao mais velho; até ${ERROS_GUARDADOS})`];
  if (!d.erros.length) l.push('- nenhum registrado ainda');
  for (const e of [...d.erros].reverse()) l.push(linhaDoErro(e));
  return l.join('\n');
}

interface SituacaoDoItem {
  item: string;
  /** A menor estabilidade entre as cartas do item (a habilidade mais fraca manda). */
  estab: number;
  lapsos: number;
  emPratica: boolean;
  d?: ItemDoDiario;
}

function situacoes(cards: Readonly<Record<string, CardState>>, diario: DiarioSave): SituacaoDoItem[] {
  const por = new Map<string, SituacaoDoItem>();
  for (const [k, c] of Object.entries(cards)) {
    const item = itemDe(k);
    const s = por.get(item) ?? { item, estab: Infinity, lapsos: 0, emPratica: false };
    s.estab = Math.min(s.estab, c.state === State.Review ? c.stability : 0);
    s.lapsos += c.lapses;
    if (c.state !== State.Review) s.emPratica = true;
    por.set(item, s);
  }
  for (const s of por.values()) {
    const d = diario.itens[s.item];
    if (d) s.d = d;
  }
  return [...por.values()];
}

/** Quanto o item precisa de reforço: erros recentes pesam mais. */
function pesoDoFraco(s: SituacaoDoItem, agora: number): number {
  const e = s.d?.e ?? 0;
  const c = s.d?.c ?? 0;
  const taxa = e + c > 0 ? e / (e + c) : 0;
  const recente = s.d?.ue ? Math.max(0, 1 - (agora - s.d.ue) / (14 * DIA_MS)) : 0;
  return e * 2 + s.lapsos * 2 + taxa * 5 + recente * 3 + (s.emPratica ? 1 : 0);
}

export interface Dominio {
  firmes: string[];
  fracos: { item: string; nome: string; certas: number; erradas: number; ultimoErro?: string; lapsos: number }[];
  apresentados: number;
  emPratica: number;
}

export function dominio(cards: Readonly<Record<string, CardState>>, diario: DiarioSave, agora: number): Dominio {
  const sit = situacoes(cards, diario);
  const firmes = sit.filter((s) => !s.emPratica && s.estab >= ESTAVEL_DIAS && (s.d?.ue === undefined || agora - s.d.ue > 7 * DIA_MS)).map((s) => s.item);
  const fracos = sit
    .filter((s) => (s.d?.e ?? 0) > 0 || s.lapsos > 0)
    .sort((a, b) => pesoDoFraco(b, agora) - pesoDoFraco(a, agora))
    .slice(0, MAX_FRACOS)
    .map((s) => ({ item: s.item, nome: nomeDoItem(s.item), certas: s.d?.c ?? 0, erradas: s.d?.e ?? 0, ...(s.d?.ue ? { ultimoErro: data(s.d.ue) } : {}), lapsos: s.lapsos }));
  return { firmes, fracos, apresentados: sit.length, emPratica: sit.filter((s) => s.emPratica).length };
}

function linhaDaUnidade(c: CursoSave, id: string): string | null {
  const u = UNIDADES.find((x) => x.id === id);
  if (!u) return null;
  const total = blocosDa(u).length;
  const feitos = Math.min(c.feitos[id] ?? 0, total);
  const p = c.provas[id];
  if (!feitos && !p) return null;
  const prova = p
    ? `prova: melhor ${Math.round(p.melhor * 100)}%, ${p.tentativas} tentativa(s), ${p.aprovada ? `aprovada${p.quando ? ` em ${data(p.quando)}` : ''}${p.nivelamento ? ' (pelo nivelamento)' : ''}` : 'ainda não aprovada'}`
    : 'prova: não feita';
  return `- [${id}] ${u.titulo}: partes ${venceu(c, id) ? total : feitos}/${total}; ${prova}`;
}

export function retratoDoAluno(save: SaveData, curso: CursoSave, agora: number, ritmo?: Ritmo): string {
  const diario = ensureDiarioSave(save.games, agora);
  const r = ritmo ?? calcularRitmo(curso, diario, save.profile.daysPlayed, agora);
  const dom = dominio(save.cards, diario, agora);
  const l: string[] = [];
  const hoje = new Date(agora);
  l.push(`RETRATO DO ALUNO (agora: ${data(agora)} ${String(hoje.getHours()).padStart(2, '0')}:${String(hoje.getMinutes()).padStart(2, '0')}, horário dele)`);
  l.push(`Começou a usar o site em ${data(save.createdAt)}. Diário detalhado desde ${data(diario.desde)}.`);
  l.push('');
  l.push('RITMO');
  l.push(`- Curso: ${r.feitos} de ${r.total} passos feitos (${Math.round((r.feitos / r.total) * 100)}%). Passo = uma parte de unidade, uma prova ou um lote do Módulo 0.`);
  l.push(`- Últimos 14 dias: estudou em ${r.diasEstudados} dias, ${r.passosNaJanela} passos (${r.porDia} por dia corrido), ${r.minutosPorDiaEstudado} min em média nos dias de estudo.`);
  l.push(`- Sequência atual: ${r.sequencia} dia(s). ${r.diasSemEstudar === null ? 'Ainda não estudou.' : r.diasSemEstudar === 0 ? 'Estudou hoje.' : `Último estudo há ${r.diasSemEstudar} dia(s).`}`);
  l.push(`- Previsão de término nesse ritmo: ${r.previsao ? dataBr(r.previsao) : 'sem ritmo suficiente para prever'}. Meta pessoal: chegar falando no working holiday no Japão no fim de 2027.`);
  l.push('');
  l.push('ONDE ESTÁ');
  const m0 = curso.pulouKana ? 'disse que já lê kana (pulou)' : `${Math.min(curso.modulo0 ?? 0, LOTES_DO_MODULO.length)}/${LOTES_DO_MODULO.length} lotes${curso.testeKana ? `, teste ${Math.round(curso.testeKana * 100)}%` : ''}`;
  l.push(`- Módulo 0: ${m0}`);
  // O mesmo caminho do "Continuar o curso" da tela inicial (curso/hoje.ts).
  const passo = proximoPasso(curso, save.cards, agora);
  if (passo?.tipo === 'revisao') l.push(`- Próximo passo no site: a revisão de hoje (${passo.revisao.kana.length + passo.revisao.itens.length} itens e ${passo.revisao.pontos.length} pontos de gramática vencidos).`);
  else if (passo?.tipo === 'kana') l.push(`- Próximo passo no site: Módulo 0, lição ${passo.licao.id} (${passo.licao.titulo}).`);
  else if (passo?.tipo === 'teste-kana') l.push('- Próximo passo no site: o teste do Módulo 0 (dá para pular).');
  else if (passo?.tipo === 'unidade') {
    const prox = passo.lugar;
    const b = blocosDa(prox.unidade)[prox.bloco];
    // A parte que ficou para trás (pendentes.ts) reabre unidade concluída de propósito: sem dizer isso,
    // a professora via a unidade fechada sendo reaberta e avisava falha do curso (terceira rodada).
    const atras = passo.pendente ? ' — parte que ficou para trás: a unidade já foi concluída, mas algo desta parte (conteúdo novo ou kanji de unidade pulada) nunca foi apresentado; não é falha' : '';
    l.push(`- Próximo passo no site: [${prox.unidade.id}] ${prox.unidade.titulo}, ${prox.prova ? 'a prova' : `parte ${prox.bloco + 1} (${b ? NOME_BLOCO[b.tipo] : '?'})`}${atras}`);
  } else l.push('- Próximo passo: o curso está todo feito.');
  for (const u of UNIDADES) {
    const linha = linhaDaUnidade(curso, u.id);
    if (linha) l.push(linha);
  }
  l.push('');
  l.push(ensinadoAteAgora(curso));
  l.push('');
  l.push('DOMÍNIO');
  l.push(`- Itens apresentados: ${dom.apresentados}; ainda em prática: ${dom.emPratica}; firmes (memória de ${ESTAVEL_DIAS}+ dias, sem erro na última semana): ${dom.firmes.length}.`);
  if (dom.fracos.length) {
    l.push('- Precisam de reforço (do mais fraco ao menos), com acertos/erros e último erro:');
    for (const f of dom.fracos) l.push(`  · ${f.nome}: ${f.certas}✓ ${f.erradas}✗${f.lapsos ? `, esqueceu ${f.lapsos}x depois de saber` : ''}${f.ultimoErro ? `, último erro ${f.ultimoErro}` : ''}`);
  } else l.push('- Nenhum item com erro registrado ainda.');
  if (dom.firmes.length) l.push(`- Firmes: ${dom.firmes.slice(0, MAX_FIRMES).map(nomeDoItem).join(', ')}${dom.firmes.length > MAX_FIRMES ? ' …' : ''}`);
  l.push('');
  l.push(errosRecentes(diario));
  l.push('');
  l.push(`DIAS DE ESTUDO (últimos ${DIAS_NO_RETRATO}; data: respostas, % de acerto, minutos, passos do curso ao fim do dia)`);
  const dias = new Set(save.profile.daysPlayed.filter((d) => d >= data(agora - (DIAS_NO_RETRATO - 1) * DIA_MS)));
  for (const k of Object.keys(diario.dias)) if (k >= data(agora - (DIAS_NO_RETRATO - 1) * DIA_MS)) dias.add(k);
  const ordem = [...dias].sort();
  if (!ordem.length) l.push('- nenhum');
  for (const k of ordem) {
    const x = diario.dias[k];
    l.push(x ? `- ${k}: ${x.respostas} resp., ${x.respostas ? Math.round((x.certas / x.respostas) * 100) : 0}%, ${Math.round(x.minutos)} min${x.passos !== undefined ? `, ${x.passos} passos` : ''}` : `- ${k}: abriu o site (antes do diário)`);
  }
  const antigos = save.profile.daysPlayed.filter((d) => d < data(agora - (DIAS_NO_RETRATO - 1) * DIA_MS)).length;
  if (antigos) l.push(`- e mais ${antigos} dia(s) de estudo antes disso.`);
  return l.join('\n');
}

/* ───────── O retrato da conversa livre ───────── */

/** O servidor recusa o retrato acima de `MAX_RETRATO` (80 mil, nuvem/professor.ts): fica uma folga. */
export const MAX_RETRATO_CLIENTE = 76_000;
/** Teto das regras dos pontos ensinados no chat (as 162 regras somam uns 38 mil caracteres). */
export const MAX_REGRAS_NO_CHAT = 42_000;
export const MAX_REGRAS_DA_PERGUNTA = 6_000;

/**
 * O retrato da tecla F com as regras do curso. As regras dos pontos ensinados vêm antes do retrato
 * (mudam só com a unidade e ficam no cache da DeepSeek); os pontos que a pergunta cita vêm no fim.
 * `perguntas`: as últimas mensagens do aluno, a mais nova por último.
 */
export function retratoParaOChat(save: SaveData, curso: CursoSave, agora: number, perguntas: readonly string[], ritmo?: Ritmo): string {
  const retrato = retratoDoAluno(save, curso, agora, ritmo);
  const atual = unidadeAtual(curso);
  const resta = Math.max(0, MAX_RETRATO_CLIENTE - retrato.length - 4);
  const ensinadas = regrasEnsinadas(atual, Math.min(MAX_REGRAS_NO_CHAT, Math.max(0, resta - MAX_REGRAS_DA_PERGUNTA)));
  // O ponto cuja regra já foi acima só aponta para ela; o que ficou de fora vem com a regra inteira.
  const final = regrasDaPergunta(atual, [...perguntas].reverse(), ensinadas.pontos, Math.min(MAX_REGRAS_DA_PERGUNTA, Math.max(0, resta - ensinadas.texto.length)));
  return [ensinadas.texto, retrato, ...(final ? [final] : [])].join('\n\n');
}
