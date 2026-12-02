/** Estado do app no navegador: save carregado, tela atual e gravação. */
import { signal } from '@preact/signals';
import { ensureAventuraSave, type AventuraSave } from '../games/aventura/engine';
import { ensureCenaSave, type CenaSave } from '../games/cena/engine';
import { ensureConversaSave, type ConversaSave } from '../games/conversa/engine';
import { ensureGramaticaSave, type GramaticaSave } from '../games/gramatica/engine';
import { ensureKanaBeatSave, type KanaBeatSave } from '../games/kanabeat/engine';
import { ensureKanaImagensSave, type KanaImagensSave } from '../games/kanaimagens/engine';
import { ensureKanjimonSave, type KanjimonSave } from '../games/kanjimon/engine';
import { ensurePecasSave, type PecasSave } from '../games/pecas/engine';
import { ensureMemoriaSave, type MemoriaSave } from '../games/memoria/engine';
import { ensureRoguelikeSave, type RoguelikeSave } from '../games/roguelike/engine';
import { ensureOuvirSave, type OuvirSave } from '../ouvir/save';
import { ensureJornadaSave, registrarMissao, type JornadaSave } from '../jornada/etapas';
import { ensureCursoSave, type CursoSave } from '../curso/motor';
import { espelharLeitura, migrarLeiturasPorPar } from '../curso/leituras-por-par';
import { anotarErro, anotarPassos, anotarResposta, ensureDiarioSave, type DiarioSave } from '../professor/diario';
import { passosFeitos } from '../professor/ritmo';
import { ouvintesDeAvaliacao, ouvintesDeErro } from './ensino';
import { antesDeAbrir, foco } from './foco';
import { markPlayed } from './progress';
import { importSave, loadSave, writeSave, type SaveData } from './save';

export type Screen = 'professor' | 'hub' | 'kanjimon' | 'kanjidex' | 'booster' | 'kanabeat' | 'roguelike' | 'aventura' | 'conversa' | 'gramatica' | 'jornada' | 'licao' | 'pecas' | 'kanaimagens' | 'memoria' | 'cena' | 'ouvir' | 'curso';

export const app: { data: SaveData } = { data: loadSave(localStorage, Date.now()) };

/** Muda a cada gravação. Componentes leem `tick.value` para redesenhar. */
export const tick = signal(0);
export const screen = signal<Screen>('hub');

/** false quando a última gravação foi recusada pelo navegador. O fliperama avisa e sugere o backup. */
export const saved = signal(true);

export function commit(): void {
  const agora = Date.now();
  anotarPassos(ensureDiarioSave(app.data.games, agora), passosFeitos(cursoSave()), agora);
  saved.value = writeSave(localStorage, app.data, agora);
  tick.value++;
  for (const fn of depoisDeGravar) fn(app.data, agora);
}

/** Quem quer saber de cada gravação (a cópia na nuvem, `src/professor/nuvem.ts`). */
export const depoisDeGravar = new Set<(data: SaveData, agora: number) => void>();

// A carta de leitura agora é uma por par kanji e leitura: o save antigo ganha as do par, e cada
// resposta nelas vale também para a carta do kanji, que os jogos e a furigana usam.
migrarLeiturasPorPar(app.data.cards, ensureCursoSave(app.data.games));
ouvintesDeAvaliacao.add((chave, _certa, agora, outcome) => espelharLeitura(app.data.cards, chave, outcome, agora));

// Toda resposta de qualquer parte do site entra no diário do professor.
ouvintesDeAvaliacao.add((chave, certa, agora) => anotarResposta(ensureDiarioSave(app.data.games, agora), chave, certa, agora));
// E o erro do curso, com a pergunta e as respostas, entra nos erros recentes (a professora lê).
ouvintesDeErro.add((chave, detalhe, agora) => anotarErro(ensureDiarioSave(app.data.games, agora), chave, detalhe, agora));

export function diarioSave(): DiarioSave {
  return ensureDiarioSave(app.data.games);
}

/** Unidade do curso aberta no tocador e o bloco em que ela está. `null`: o mapa das unidades. */
/** O que o curso tem aberto. `unidade`: a página da unidade, com as partes para rever ou refazer. */
export const cursoAberto = signal<{ unidade: string; bloco: number; modo?: 'prova' | 'nivelamento' | 'modulo0' | 'sons' | 'revisao' | 'teste-kana' | 'unidade'; caminho?: true; refazer?: true } | null>(null);

/** Lição em quadrinhos aberta e a missão da Jornada que a abriu. */
export const licaoAberta = signal<{ licao: string; missao: string } | null>(null);

export function go(next: Screen): void {
  // Jogo aberto por uma missão da Jornada: a saída dele volta para a Jornada e conta a missão.
  const f = foco.value;
  if (next === 'hub' && f) {
    foco.value = null;
    if (f.missao) {
      registrarMissao(jornadaSave(), f.missao);
      next = 'jornada';
    } else if (f.unidade) next = 'curso';
  }
  // Conversar com o professor não é estudar: não marca o dia nem vira o "último jogo".
  if (next === 'professor') commit();
  else if (next !== 'hub' && next !== 'jornada') {
    if (next !== 'licao' && next !== 'ouvir' && next !== 'curso') app.data.profile.lastGame = next === 'kanjidex' || next === 'booster' ? 'kanjimon' : next;
    markPlayed(app.data, Date.now());
    commit();
  } else if (next === 'jornada') commit();
  for (const fn of antesDeAbrir) fn(next);
  screen.value = next;
}

export function replaceSave(text: string): void {
  app.data = importSave(text, Date.now());
  commit();
}

export function kanjimonSave(): KanjimonSave {
  return ensureKanjimonSave(app.data.games);
}

export function kanaBeatSave(): KanaBeatSave {
  return ensureKanaBeatSave(app.data.games);
}

export function aventuraSave(): AventuraSave {
  return ensureAventuraSave(app.data.games);
}

export function conversaSave(): ConversaSave {
  return ensureConversaSave(app.data.games);
}

export function roguelikeSave(): RoguelikeSave {
  return ensureRoguelikeSave(app.data.games);
}

export function kanaImagensSave(): KanaImagensSave {
  return ensureKanaImagensSave(app.data.games);
}

export function gramaticaSave(): GramaticaSave {
  return ensureGramaticaSave(app.data.games);
}

export function jornadaSave(): JornadaSave {
  return ensureJornadaSave(app.data.games);
}

export function pecasSave(): PecasSave {
  return ensurePecasSave(app.data.games);
}

export function memoriaSave(): MemoriaSave {
  return ensureMemoriaSave(app.data.games);
}

export function ouvirSave(): OuvirSave {
  return ensureOuvirSave(app.data.games);
}

export function cursoSave(): CursoSave {
  return ensureCursoSave(app.data.games);
}

export function cenaSave(): CenaSave {
  return ensureCenaSave(app.data.games);
}
