import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { KANJI, type Sentence } from '../content';
import { app, aventuraSave, cenaSave, commit, conversaSave, cursoSave, diarioSave, go, gramaticaSave, jornadaSave, pecasSave, kanaBeatSave, kanaImagensSave, kanjimonSave, memoriaSave, replaceSave, roguelikeSave, saved, screen, tick, type Screen } from '../core/app';
import '../professor/professor.css';
import { recadoDaCoruja } from '../professor/coruja';
import { calcularRitmo } from '../professor/ritmo';
import { cenaStyle, type Cena } from '../core/arte';
import { figuraUrl } from '../core/figuras';
import { sfx, speak } from '../core/audio';
import { visitados, type Saves } from '../core/cor';
import { Icone } from '../core/Icone';
import type { ModoFurigana, Ritmo, Tema } from '../core/save';
import { useSubtelaAjuda } from '../core/help/ajuda';
import { AjustesSom } from '../core/som/AjustesSom';
import { AjustesSemInternet } from '../offline/AjustesSemInternet';
import { levelInfo, readingMeter, recentDays } from '../core/progress';
import { EXPLICA_FURIGANA, EXPLICA_RITMO, exportSave, MODOS_FURIGANA, NOME_FURIGANA, NOME_RITMO, RITMOS } from '../core/save';
import { Furigana } from '../core/Furigana';
import { teclaDe } from '../core/teclas';
import { BOOSTER_COST, canOpenBooster } from '../games/kanjimon/engine';
import { etapaDa, proximaMissao } from '../jornada/etapas';
import { licoesAbertas, missaoAbre } from '../jornada/recorte';
import { abrirNivelamento, comecarPeloA1, continuarCurso } from '../curso/CursoTela';
import { focoDeTeclado } from '../curso/teclado';
import { podeNivelar, proximoPasso } from '../curso/hoje';
import { CARTAS_DO_KANJIMON, contagemDoCurso, cenaDoJogarAgora, cursoNovo, destaqueDoCurso } from './destaque';
import { ilustracao } from '../games/kanaimagens/Imagem';
import { textoQuandoAbre } from '../curso/quando-abre';
import { jogoAberto, quandoAbreOJogo } from './jogo-aberto';

interface Tile {
  id: string;
  title: string;
  jp: string;
  blurb: string;
  screen?: Screen;
  /** Atalho de teclado no fliperama. */
  tecla: string;
  cena?: Cena;
  /** Fundo desenhado no estúdio (src/assets/lugares), para os jogos de imagem. */
  figura?: string;
}

const TILES: Tile[] = [
  { id: 'kanjimon', title: 'KanjiMon', jp: '漢字モン', blurb: 'Cace kanji, quebre os selos, complete a coleção.', screen: 'kanjimon', tecla: 'C', cena: 'kanjimon-takao' },
  { id: 'kanaimagens', title: 'Kana em imagens', jp: 'かなの絵', blurb: 'Cada kana é um desenho. Do あ às palavras em katakana.', screen: 'kanaimagens', tecla: 'I', cena: 'aventura-konbini' },
  { id: 'kanabeat', title: 'Kana Beat', jp: 'かなビート', blurb: 'Digite no ritmo. Kana e palavras no tempo da batida.', screen: 'kanabeat', tecla: 'K', cena: 'kanabeat-dotonbori' },
  { id: 'roguelike', title: 'Kotodama', jp: '言霊', blurb: 'Roguelike de cartas. Runs curtas, relíquias e um chefe no topo.', screen: 'roguelike', tecla: 'R', cena: 'kotodama-inari' },
  { id: 'aventura', title: 'Aventura', jp: '冒険', blurb: 'Você chegou ao Japão. Cenas curtas com japonês de verdade.', screen: 'aventura', tecla: 'A', cena: 'aventura-narita' },
  { id: 'gramatica', title: 'Kumitate', jp: '組み立て', blurb: 'Monte frases encaixando partículas e pontas de verbo.', screen: 'gramatica', tecla: 'G', cena: 'kumitate-gion' },
  { id: 'pecas', title: 'Kanji em peças', jp: '漢字パズル', blurb: 'Veja o kanji como desenho feito de peças. Monte, ache e adivinhe.', screen: 'pecas', tecla: 'P', cena: 'pecas-ryoanji' },
  { id: 'memoria', title: 'Memória', jp: '絵合わせ', blurb: 'Ligue imagem e palavra. Do kana ao kanji, e depois só pelo som.', screen: 'memoria', tecla: 'M', figura: 'heya' },
  { id: 'cena', title: 'Cena Viva', jp: '生きた場面', blurb: 'Lugares do Japão cheios de coisas. Ache o que a frase pede.', screen: 'cena', tecla: 'L', figura: 'konbini' },
  { id: 'conversa', title: 'Conversa por voz', jp: '会話', blurb: 'Fale japonês com personagens. A IA fica na nuvem.', screen: 'conversa', tecla: 'V', cena: 'conversa-cafe' },
];

/** Para achar o que abre primeiro: kana, depois as unidades em ordem, por fim o fim do curso. */
const ordemDe = (q: ReturnType<typeof quandoAbreOJogo>): number => (q.tipo === 'kana' ? 0 : q.tipo === 'unidade' ? q.unidade.ordem : 999);

/** A cena de kana do destaque do Módulo 0: o surfista do さ, uma figura aberta e calma. */
const CENA_DO_KANA = ilustracao('surfista');

/** O que cada número do cabeçalho quer dizer (o `title` não aparece no celular: tocar mostra). */
const EXPLICA_STAT = {
  nivel: 'Nível: sobe com o XP que cada parte do curso, cada prova e cada jogo dão.',
  moedas: 'Moedas: vêm de cada parte feita, da primeira aprovação em cada prova e dos jogos. Abrem pacotes de cartas no KanjiMon (Booster).',
  dias: 'Dias em que você estudou nos últimos 7. Faltar um dia não apaga nada.',
} as const;

/** Frases cujo kanji o jogador já encontrou: prova concreta de que dá para ler mais que ontem. */
function readableSentences(): Sentence[] {
  const seen = new Set(KANJI.filter((k) => app.data.cards[`${k.id}#meaning`]).map((k) => k.kanji));
  const all = new Set(KANJI.map((k) => k.kanji));
  const out: Sentence[] = [];
  for (const k of KANJI) {
    for (const s of k.sentences) {
      const needed = [...s.jp].filter((c) => all.has(c));
      if (needed.length > 0 && needed.every((c) => seen.has(c))) out.push(s);
    }
  }
  return out;
}

export function Hub() {
  void tick.value;
  const [showSettings, setShowSettings] = useState(false);
  const [explica, setExplica] = useState<keyof typeof EXPLICA_STAT | null>(null);
  useSubtelaAjuda(showSettings ? 'ajustes' : null);
  const [message, setMessage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const { profile, settings, cards } = app.data;
  const lv = levelInfo(profile.xp);
  const meter = readingMeter(cards);
  const days = recentDays(app.data, Date.now());
  const km = kanjimonSave();
  const sentences = readableSentences();
  const sentence = sentences.length > 0 ? sentences[sentences.length - 1] : undefined;
  const ultimoJogo: Screen =
    profile.lastGame === 'kanabeat' || profile.lastGame === 'roguelike' || profile.lastGame === 'aventura' || profile.lastGame === 'gramatica' || profile.lastGame === 'pecas' || profile.lastGame === 'kanaimagens' || profile.lastGame === 'memoria' || profile.lastGame === 'cena'
      ? profile.lastGame
      : 'kanjimon';
  // "Jogar agora" só destaca jogo aberto: o último jogado, se abrir; senão o primeiro aberto da lista.
  const abertos = new Set(TILES.filter((t) => t.screen && jogoAberto(t.screen, cursoSave())).map((t) => t.screen as Screen));
  const jogaveis: Screen[] = ['kanjimon', 'kanaimagens', 'kanabeat', 'roguelike', 'aventura', 'gramatica', 'pecas', 'memoria', 'cena'];
  const nextGame: Screen | undefined = abertos.has(ultimoJogo) ? ultimoJogo : jogaveis.find((j) => abertos.has(j));
  const primeiroAbre = TILES.map((t) => quandoAbreOJogo(t.screen as string)).sort((a, b) => ordemDe(a) - ordemDe(b))[0];
  const nextLabel = ({ kanabeat: 'Kana Beat · Próxima música', roguelike: 'Kotodama · Nova run', aventura: 'Aventura · Próxima cena', gramatica: 'Kumitate · Nova rodada', pecas: 'Kanji em peças · Nova rodada', kanaimagens: 'Kana em imagens · Nova rodada', memoria: 'Memória · Nova rodada', cena: 'Cena Viva · Nova rodada', kanjimon: 'KanjiMon · Caçada' } as Partial<Record<Screen, string>>)[nextGame ?? 'kanjimon'] ?? '';
  const booster = canOpenBooster(profile, km, cards);
  // Jogos que você já jogou ganham um sinal de visto no cartão.
  const jogados = visitados({ kanjimon: km, kanabeat: kanaBeatSave(), roguelike: roguelikeSave(), aventura: aventuraSave(), gramatica: gramaticaSave(), conversa: conversaSave(), pecas: pecasSave(), kanaimagens: kanaImagensSave(), memoria: memoriaSave(), cena: cenaSave() });
  // Jornada: o caminho principal, com a próxima missão à vista.
  const jornada = jornadaSave();
  const curso = cursoSave();
  const licoes = licoesAbertas(curso);
  const proxima = proximaMissao(jornada, undefined, (m) => missaoAbre(m, curso, licoes));
  const etapaProx = proxima ? etapaDa(proxima.id) : undefined;
  // Curso: a próxima lição, o caminho principal.
  const passo = proximoPasso(cursoSave(), app.data.cards, Date.now());
  const destaque = destaqueDoCurso(cursoSave(), app.data.cards, Date.now());
  // Primeiro acesso: as boas-vindas ficam até a primeira coisa feita (ou o "Já leio kana").
  const boasVindas = cursoNovo(cursoSave()) && !cursoSave().pulouKana;
  // No celular as boas-vindas tomavam a tela e o botão ficava abaixo da dobra: lá os passos 1 e 3 abrem fechados.
  const celular = typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches;
  // O Módulo 0 com uma cena de kana, não o aeroporto.
  const estiloDoDestaque = destaque.rotulo === 'Módulo 0' && CENA_DO_KANA ? { '--cena': `url("${CENA_DO_KANA}")` } : cenaStyle('aventura-narita');
  const conta = contagemDoCurso(cursoSave());

  // Ligado junto com o desenho da tela: tecla apertada logo que a tela aparece não se perde.
  useLayoutEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tecla = teclaDe(e);
      if (tecla === null) return;
      // Na troca de tela este ouvinte ainda vive por um instante: tecla de outro jogo não é do fliperama.
      if (screen.value !== 'hub') return;
      if (showSettings) {
        if (tecla === 'Escape') setShowSettings(false);
        return;
      }
      if (tecla === 'Enter' || tecla === ' ') {
        // Botão escolhido pelo Tab: o Enter e o espaço são dele. Um botão só clicado com o mouse não
        // segura o foco do Enter (antes, o Enter depois de um clique abria o que tinha sido clicado).
        if (focoDeTeclado(e.target)) return;
        e.preventDefault();
        continuarCurso();
      } else if (tecla.toLowerCase() === 'u') go('curso');
      else if (tecla.toLowerCase() === 'd') go('kanjidex');
      else if (tecla.toLowerCase() === 'b' && booster === 'ok') go('booster');
      else if (tecla.toLowerCase() === 'k') go('kanabeat');
      else if (tecla.toLowerCase() === 'c') go('kanjimon');
      else if (tecla.toLowerCase() === 'r') go('roguelike');
      else if (tecla.toLowerCase() === 'a') go('aventura');
      else if (tecla.toLowerCase() === 'v') go('conversa');
      else if (tecla.toLowerCase() === 'g') go('gramatica');
      else if (tecla.toLowerCase() === 'm') go('memoria');
      else if (tecla.toLowerCase() === 'l') go('cena');
      else if (tecla.toLowerCase() === 'j') go('jornada');
      else if (tecla.toLowerCase() === 'o') go('ouvir');
      else if (tecla.toLowerCase() === 'p') go('pecas');
      else if (tecla.toLowerCase() === 'i') go('kanaimagens');
      else if (tecla.toLowerCase() === 'f') go('professor');
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [showSettings, booster, nextGame]);

  // Ajustes é um diálogo: o foco entra nele ao abrir, e quem usa leitor de tela sabe onde está.
  useEffect(() => {
    if (showSettings) settingsRef.current?.querySelector<HTMLElement>('input, button')?.focus();
  }, [showSettings]);

  const escolherTema = (tema: Tema) => {
    settings.tema = tema;
    commit();
    sfx.click();
  };

  const escolherRitmo = (ritmo: Ritmo) => {
    settings.ritmo = ritmo;
    commit();
    sfx.click();
  };

  const escolherFurigana = (modo: ModoFurigana) => {
    settings.furigana = modo;
    commit();
    sfx.click();
  };

  const toggle = (opcao: 'voice' | 'calm') => {
    settings[opcao] = !settings[opcao];
    commit();
    sfx.click();
  };

  const download = () => {
    const blob = new Blob([exportSave(app.data)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `kotoba-arcade-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMessage('Backup salvo na pasta de downloads.');
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    try {
      replaceSave(await file.text());
      setMessage('Save importado.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Não deu para importar.');
    }
  };

  return (
    <main class="hub">
      <header class="hub-top">
        <div class="brand">
          <span class="brand-jp" lang="ja">
            <Furigana texto="言葉" />
          </span>
          <div>
            <h1>Kotoba Arcade</h1>
            <p>Curso de japonês, do kana ao A2, com jogos para praticar.</p>
          </div>
        </div>
        <div class="stats">
          <button class="stat stat-toque" aria-expanded={explica === 'nivel'} onClick={() => setExplica(explica === 'nivel' ? null : 'nivel')} data-testid="stat-nivel">
            <span class="stat-label">
              Nível {lv.level} · {lv.into}/{lv.need}
            </span>
            <span class="bar" aria-hidden="true">
              <i style={{ width: `${(lv.into / lv.need) * 100}%` }} />
            </span>
          </button>
          <button class="stat stat-toque" aria-expanded={explica === 'moedas'} onClick={() => setExplica(explica === 'moedas' ? null : 'moedas')} data-testid="stat-moedas">
            <span class="coin">●</span> <b data-testid="coins">{profile.coins}</b>
            <span class="stat-mini">moedas</span>
          </button>
          <button class="stat stat-toque week" aria-expanded={explica === 'dias'} onClick={() => setExplica(explica === 'dias' ? null : 'dias')} data-testid="stat-dias">
            <span class="stat-label">{days.filter(Boolean).length}/7 dias</span>
            <span class="week-dias" aria-hidden="true">
              {days.map((on, i) => (
                <span key={i} class={on ? 'day on' : 'day'} />
              ))}
            </span>
          </button>
          <button class="icon" onClick={() => setShowSettings(true)} aria-label="Ajustes" title="Ajustes">
            <Icone nome="settings" />
          </button>
        </div>
        {explica && (
          <p class="stat-explica" role="status" data-testid="stat-explica">
            {EXPLICA_STAT[explica]}
          </p>
        )}
      </header>

      {!saved.value && (
        <p class="notice" role="alert" data-testid="save-failed">
          O navegador não deixou gravar o progresso. Ele continua valendo enquanto esta aba estiver aberta: em Ajustes, exporte um backup.
        </p>
      )}

      {boasVindas && (
        <section class="panel boas-vindas" aria-labelledby="bv-titulo" data-testid="boas-vindas">
          <h2 id="bv-titulo">Que bom ter você aqui</h2>
          <ol class="bv-passos">
            <li>
              <details open={!celular} data-testid="bv-o-que-e">
                <summary>
                  <b>O que é</b>
                </summary>
                <span>
                  Um curso de japonês do zero até o A2 (o N4 do JLPT), em partes curtas de uns 5 minutos: palavras com figura, kanji, gramática, frases para montar e
                  diálogos. Os jogos ficam mais embaixo, para praticar o que o curso já ensinou.
                </span>
              </details>
            </li>
            <li>
              <b>Por onde começar</b>
              <span>Se você ainda não lê hiragana e katakana, comece pelo kana. Se já lê, vá direto para a unidade 1.</span>
              <span class="bv-botoes">
                <button class="primary" onClick={continuarCurso} data-testid="bv-kana">
                  Comece pelo kana
                </button>
                <button onClick={comecarPeloA1} data-testid="bv-ja-leio">
                  Já leio kana
                </button>
              </span>
            </li>
            <li>
              <details open={!celular} data-testid="bv-como-funciona">
                <summary>
                  <b>Quanto tempo e como funciona</b>
                </summary>
                <span>
                  Uns 15 a 20 minutos por dia bastam; a página de cada unidade diz quanto ela leva. Cada unidade termina numa prova, e com 80% de acerto a seguinte
                  abre. Uma vez por dia entra uma revisão curta do que está na hora de lembrar. Cada parte feita dá XP, que sobe o seu nível, e moedas, que abrem
                  pacotes de cartas no KanjiMon.
                </span>
              </details>
            </li>
          </ol>
        </section>
      )}

      <button class={`koma jornada-faixa hub-curso${destaque.rotulo === 'Módulo 0' ? ' hub-curso-kana' : ''}`} style={estiloDoDestaque} onClick={continuarCurso} data-testid="hub-curso">
        <span class="hub-rotulo">
          <Icone nome="book-open" /> Curso · {destaque.rotulo} <kbd>Enter</kbd>
        </span>
        <span class="jornada-faixa-txt">
          <b>{destaque.titulo}</b>
          <span>{destaque.linha}</span>
          <span class="hub-onde">
            <span class="hub-onde-txt">{destaque.onde}</span>
            <span class="bar hub-onde-barra" aria-hidden="true">
              <i style={{ width: `${Math.round((destaque.feitos / Math.max(1, destaque.total)) * 100)}%` }} />
            </span>
          </span>
          {destaque.revisao && (
            <span class="hub-selo" data-testid="hub-selo-revisao">
              <Icone nome="sparkles" /> Antes, a revisão de hoje: uns minutos com o que está na hora de lembrar
            </span>
          )}
          <span class="jornada-faixa-prox">
            <Icone nome="play" /> {destaque.botao}
          </span>
        </span>
      </button>
      <div class="hub-secundarios">
        <button class="hub-curso-mapa" onClick={() => go('curso')} data-testid="hub-curso-mapa">
          <Icone nome="map" /> Ver as unidades <kbd>U</kbd>
        </button>
        {passo?.tipo === 'kana' && !boasVindas && (
          <button class="hub-curso-mapa" onClick={comecarPeloA1} data-testid="hub-ja-sei-kana">
            Já sei ler kana: começar pela unidade 1
          </button>
        )}
        {podeNivelar(cursoSave()) && (
          <button class="hub-curso-mapa" onClick={abrirNivelamento} data-testid="hub-nivelamento">
            Já estudou japonês? Fazer o nivelamento
          </button>
        )}
      </div>
      <button class="koma hub-coruja" onClick={() => go('professor')} data-testid="hub-professor">
        <span class="prof-coruja" lang="ja" aria-hidden="true">
          先
        </span>
        <span class="jornada-faixa-txt">
          <b>
            Fuku-sensei, sua professora <kbd>F</kbd>
          </b>
          <span data-testid="hub-recado">{recadoDaCoruja(calcularRitmo(cursoSave(), diarioSave(), profile.daysPlayed, Date.now()))}</span>
        </span>
      </button>

      <section class="fliperama" aria-labelledby="fliperama-titulo">
        <div class="secao-titulo">
          <h2 id="fliperama-titulo">Fliperama</h2>
          <span>Para praticar além do curso. Os jogos usam só o que o curso já ensinou.</span>
        </div>

        <section class="hub-hero">
          <button class="koma jornada-faixa" style={cenaStyle(etapaProx?.cena ?? 'hub-shibuya')} onClick={() => go('jornada')} data-testid="hub-jornada">
            <span class="hub-rotulo">
              <Icone nome="map" /> Jornada <kbd>J</kbd>
            </span>
            <span class="jornada-faixa-txt">
              <b>Missões no Japão</b>
              <span>Situações de 3 a 10 minutos para pôr em uso o que o curso ensina. Não substituem as unidades.</span>
              {proxima && (
                <span class="jornada-faixa-prox">
                  <Icone nome="play" /> {proxima.titulo} · {proxima.minutos} min
                </span>
              )}
            </span>
          </button>

          <div class="hub-lado">
            {nextGame ? (
              <button class="play-now" style={cenaStyle(cenaDoJogarAgora(TILES.find((x) => x.screen === nextGame)?.cena, etapaProx?.cena ?? 'hub-shibuya'))} onClick={() => go(nextGame)} data-testid="play-now">
                <span class="hub-rotulo">
                  <Icone nome="sparkles" /> Jogar agora
                </span>
                <span class="play-now-main">{nextLabel.split(' · ')[0]}</span>
                <span class="play-now-sub">{nextLabel.split(' · ')[1]}</span>
              </button>
            ) : (
              <button class="play-now play-now-trancado" onClick={continuarCurso} data-testid="play-now" data-trancado="sim">
                <span class="hub-rotulo">
                  <Icone nome="lock" /> Jogos
                </span>
                <span class="play-now-main">Abrem com o curso</span>
                <span class="play-now-sub">{primeiroAbre ? `O primeiro: ${textoQuandoAbre(primeiroAbre).toLowerCase()}` : ''}</span>
              </button>
            )}

            <button class="koma ouvir-faixa" onClick={() => go('ouvir')} data-testid="hub-ouvir">
              <span class="jornada-faixa-jp" lang="ja">
                <Furigana texto="聞" />
              </span>
              <span class="jornada-faixa-txt">
                <b>
                  Ouvir <kbd>O</kbd>
                </b>
                <span>Aulas de um a três minutos, sem olhar a tela.</span>
              </span>
            </button>
          </div>
        </section>

        <div class="secao-titulo">
          <h3>Jogos</h3>
          <span>
            {Object.values(jogados).filter(Boolean).length} de {TILES.length} já jogados
          </span>
        </div>

        <section class="tiles">
          {TILES.map((t) => {
            const livre = !t.screen || abertos.has(t.screen);
            return (
            <button
              key={t.id}
              class={`${t.screen ? 'tile' : 'tile soon'}${jogados[t.id as keyof Saves] ? ' jogado' : ''}${livre ? '' : ' trancado'}`}
              data-trancado={livre ? undefined : 'sim'}
              style={t.figura ? { '--cena': `url("${figuraUrl(t.figura)}")` } : cenaStyle(t.cena)}
              data-testid={`tile-${t.id}`}
              disabled={!t.screen}
              onClick={() => t.screen && go(t.screen)}
            >
              <span class="tile-jp" lang="ja">
                <Furigana texto={t.jp} />
              </span>
              <span class="tile-title">
                {t.title}
                <kbd>{t.tecla}</kbd>
              </span>
              <span class="tile-blurb">{t.blurb}</span>
              {!livre && t.screen && (
                <span class="tile-abre" data-testid={`tile-abre-${t.id}`}>
                  <Icone nome="lock" /> {textoQuandoAbre(quandoAbreOJogo(t.screen))}
                </span>
              )}
            </button>
            );
          })}
        </section>

        <section class="row">
          <div class="panel">
            <h2>O que você já lê</h2>
            <div class="meter">
              <div>
                <b data-testid="curso-palavras">{conta.palavras}</b> de {conta.palavrasTotal} palavras do {conta.nivel}
                <div class="bar">
                  <i style={{ width: `${(conta.palavras / Math.max(1, conta.palavrasTotal)) * 100}%` }} />
                </div>
                <small>ensinadas pelo curso até aqui</small>
              </div>
              <div>
                <b data-testid="curso-kanji">{conta.kanji}</b> de {conta.kanjiTotal} kanji do {conta.nivel}
                <div class="bar">
                  <i style={{ width: `${(conta.kanji / Math.max(1, conta.kanjiTotal)) * 100}%` }} />
                </div>
                <small>ensinados pelo curso até aqui</small>
              </div>
            </div>
            <p class="muted hub-nos-jogos">
              Nos jogos você já encontrou <b data-testid="kanji-seen">{meter.kanjiSeen}</b> kanji e <b data-testid="words-seen">{meter.wordsSeen}</b> palavras, e{' '}
              {meter.kanjiKnown + meter.wordsKnown} já estão firmes na memória.
            </p>
            {sentence ? (
              <button class="sentence" onClick={() => speak(sentence.jp)} title="Ouvir">
                <span class="sentence-count">
                  {sentences.length} {sentences.length === 1 ? 'frase' : 'frases'} que você já consegue ler. A mais recente:
                </span>
                <span class="sentence-jp" lang="ja">
                  <Furigana texto={sentence.jp} />
                </span>
                <span class="sentence-pt">
                  {sentence.romaji} · {sentence.pt}
                </span>
              </button>
            ) : (
              <p class="muted">Capture seus primeiros KanjiMon e as frases que você consegue ler aparecem aqui.</p>
            )}
          </div>

          <div class="panel">
            <h2>KanjiMon</h2>
            <p class="muted">
              {km.captures} capturas · coleção do KanjiMon: {Object.keys(km.dex).length} de {CARTAS_DO_KANJIMON} cartas · melhor combo {km.bestCombo}
            </p>
            <div class="actions">
              <button onClick={() => go('kanjimon')}>Caçar</button>
              <button onClick={() => go('kanjidex')}>
                KanjiDex <kbd>D</kbd>
              </button>
              <button disabled={booster !== 'ok'} onClick={() => go('booster')}>
                Booster {km.boosters > 0 ? `(${km.boosters} grátis)` : `(${BOOSTER_COST} moedas)`} <kbd>B</kbd>
              </button>
            </div>
            <small class="muted">Moedas vêm de cada parte feita no curso, da primeira aprovação em cada prova e dos jogos.</small>
            {booster === 'sem-kanji' && <small class="muted">O booster abre depois que você encontrar 3 kanji.</small>}
          </div>
        </section>
      </section>

      {showSettings && (
        <div class="modal" onClick={() => setShowSettings(false)}>
          <div class="modal-box" ref={settingsRef} role="dialog" aria-modal="true" aria-labelledby="ajustes-titulo" onClick={(e) => e.stopPropagation()}>
            <h2 id="ajustes-titulo">Ajustes</h2>
            <AjustesSom />
            <label class="check">
              <input type="checkbox" checked={settings.calm} onChange={() => toggle('calm')} data-testid="ajuste-calmo" />
              <span>Modo calmo</span>
              <small>Menos movimento e faíscas. A informação continua toda na tela.</small>
            </label>
            <h3 id="ritmo-titulo">Ritmo de estudo</h3>
            <p class="muted">Quanto o site oferece sozinho a ficha completa (o Aprofundar) do que você errou ou acabou de ver.</p>
            <div class="segmento" role="group" aria-labelledby="ritmo-titulo">
              {RITMOS.map((r) => (
                <button key={r} aria-pressed={settings.ritmo === r} onClick={() => escolherRitmo(r)} data-testid={`ritmo-${r}`}>
                  {NOME_RITMO[r]}
                </button>
              ))}
            </div>
            <p class="muted">{EXPLICA_RITMO[settings.ritmo]}</p>
            <h3 id="furigana-titulo">Leitura em cima do kanji</h3>
            <div class="segmento" role="group" aria-labelledby="furigana-titulo">
              {MODOS_FURIGANA.map((m) => (
                <button key={m} aria-pressed={settings.furigana === m} onClick={() => escolherFurigana(m)} data-testid={`furigana-${m}`}>
                  {NOME_FURIGANA[m]}
                </button>
              ))}
            </div>
            <p class="muted">{EXPLICA_FURIGANA[settings.furigana]}</p>
            <h3 id="tema-titulo">Tema</h3>
            <div class="segmento" role="group" aria-labelledby="tema-titulo">
              {(
                [
                  ['auto', 'Do sistema', null],
                  ['claro', 'Claro', 'sun'],
                  ['escuro', 'Escuro', 'moon'],
                ] as const
              ).map(([valor, nome, icone]) => (
                <button key={valor} aria-pressed={settings.tema === valor} onClick={() => escolherTema(valor)}>
                  {icone && <Icone nome={icone} />} {nome}
                </button>
              ))}
            </div>
            <AjustesSemInternet />
            <h3 id="progresso-titulo">Seu progresso</h3>
            <p class="muted" data-testid="ajustes-progresso">
              O progresso fica guardado só neste navegador. Limpar os dados do navegador ou trocar de aparelho apaga tudo, então exporte um backup de vez em quando: é
              um arquivo que você guarda e importa aqui depois.
            </p>
            <p class="muted">
              Também existe uma cópia automática na nuvem, que só funciona depois de entrar com a senha da nuvem. Se a Conversa por voz ou a Fuku-sensei pedirem
              senha, é essa mesma. Sem ela, vale só o backup.
            </p>
            <div class="actions">
              <button onClick={download} data-testid="exportar-backup">
                Exportar backup
              </button>
              <button onClick={() => fileRef.current?.click()} data-testid="importar-backup">
                Importar backup
              </button>
              <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => void upload((e.target as HTMLInputElement).files?.[0])} />
            </div>
            {message && <p class="notice">{message}</p>}
            <button class="ghost" onClick={() => setShowSettings(false)}>
              Fechar <kbd>Esc</kbd>
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
