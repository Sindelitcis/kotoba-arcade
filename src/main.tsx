import './core/mudanca';
import { effect } from '@preact/signals';
import { render } from 'preact';
import { app, depoisDeGravar, screen } from './core/app';
import { loadVoices } from './core/audio';
import { zerar } from './core/cor';
import { HelpButton } from './core/help/HelpButton';
import { LegendaVoz } from './core/LegendaVoz';
import { ligarSom } from './core/som/climas';
import { Aprofundar } from './core/aprofundar/Aprofundar';
import './core/tema';
import { AventuraGame } from './games/aventura/AventuraGame';
import { CenaGame } from './games/cena/CenaGame';
import { ConversaGame } from './games/conversa/ConversaGame';
import { GramaticaGame } from './games/gramatica/GramaticaGame';
import { KanaBeatGame } from './games/kanabeat/KanaBeatGame';
import { KanaImagensGame } from './games/kanaimagens/KanaImagensGame';
import { Booster } from './games/kanjimon/Booster';
import { Dex } from './games/kanjimon/Dex';
import { KanjiMonGame } from './games/kanjimon/KanjiMonGame';
import { PecasGame } from './games/pecas/PecasGame';
import { MemoriaGame } from './games/memoria/MemoriaGame';
import { RoguelikeGame } from './games/roguelike/RoguelikeGame';
import { CursoTela } from './curso/CursoTela';
import { FaixaTreino } from './curso/PraticarUnidade';
import { Impresso, pedidoDoEndereco } from './curso/Impresso';
import { Hub } from './hub/Hub';
import { AindaNoCurso, jogoTrancado, ligarRecorteDoCurso } from './hub/AindaNoCurso';
import { JornadaTela } from './jornada/JornadaTela';
import { LicaoTela } from './jornada/LicaoTela';
import { OuvirTela } from './ouvir/OuvirTela';
import { ProfessorTela } from './professor/ProfessorTela';
import { aoGravar, conferirCopia, enviarPendente } from './professor/nuvem';
import { ligarSemInternet } from './offline/registrar';
import './styles.css';

// O manifesto das vozes gravadas já vem antes da primeira fala.
void loadVoices();

// Estudar sem internet e instalar como app (src/offline/).
ligarSemInternet();

// Os jogos do fliperama usam só o que o curso já ensinou (src/curso/ensinado.ts).
ligarRecorteDoCurso();

function App() {
  if (jogoTrancado()) return <AindaNoCurso />;
  switch (screen.value) {
    case 'kanjimon':
      return <KanjiMonGame />;
    case 'kanjidex':
      return <Dex />;
    case 'booster':
      return <Booster />;
    case 'kanabeat':
      return <KanaBeatGame />;
    case 'roguelike':
      return <RoguelikeGame />;
    case 'aventura':
      return <AventuraGame />;
    case 'conversa':
      return <ConversaGame />;
    case 'gramatica':
      return <GramaticaGame />;
    case 'memoria':
      return <MemoriaGame />;
    case 'cena':
      return <CenaGame />;
    case 'jornada':
      return <JornadaTela />;
    case 'licao':
      return <LicaoTela />;
    case 'pecas':
      return <PecasGame />;
    case 'kanaimagens':
      return <KanaImagensGame />;
    case 'ouvir':
      return <OuvirTela />;
    case 'curso':
      return <CursoTela />;
    case 'professor':
      return <ProfessorTela />;
    default:
      return <Hub />;
  }
}

// Trocar de tela zera o brilho do combo.
effect(() => {
  void screen.value;
  zerar();
});

// A cópia do progresso na nuvem: confere ao abrir, depois acompanha as gravações (src/professor/nuvem.ts).
depoisDeGravar.add(aoGravar);
void conferirCopia(app.data);
addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') enviarPendente();
});

// Trilha de cada tela, som de troca de tela e de menu (src/core/som/climas.ts).
ligarSom();

/** A tela e, num canto, o botão de ajuda dela. */
function Raiz() {
  return (
    <>
      <App />
      <HelpButton tela={screen.value} />
      <FaixaTreino />
      <Aprofundar />
      <LegendaVoz />
    </>
  );
}

// Material impresso do curso (?imprimir=..., ?gabarito=...): página própria, sem o resto do site.
const pedido = pedidoDoEndereco(location.search);
render(pedido ? <Impresso pedido={pedido} /> : <Raiz />, document.getElementById('app') as HTMLElement);
