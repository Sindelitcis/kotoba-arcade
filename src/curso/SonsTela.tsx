/**
 * A lição "Sons que o brasileiro troca" do Módulo 0 (o conteúdo está em sons.ts). Para cada som:
 * a explicação falada e os pares para ouvir um depois do outro. No fim, o treino: toca uma palavra do
 * par e a pessoa escolhe qual das duas ouviu. A errada volta uma vez no fim da fila.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { calar, speakWord } from '../core/audio';
import { Icone } from '../core/Icone';
import { useSemLegenda } from '../core/LegendaVoz';
import { tocarSequencia, type Tocador, type Trecho } from '../core/sequencia';
import { trechosDoTextoMisto } from '../content/falaMista';
import { contador } from './contador';
import { LICAO_SONS, perguntasDosPares, SONS_TROCADOS, type PalavraDoPar, type PerguntaDoPar } from './sons';
import { useTeclado } from './teclado';
import { soNoTeste } from '../core/teste';

/** As duas palavras do par, uma depois da outra, com uma pausa no meio. */
const doisJuntos = (par: readonly [PalavraDoPar, PalavraDoPar]): Trecho[] => [
  { tipo: 'jp', fala: { texto: par[0].kana, voz: 'palavra', kana: par[0].kana } },
  { tipo: 'pausa', vezes: 1 },
  { tipo: 'jp', fala: { texto: par[1].kana, voz: 'palavra', kana: par[1].kana } },
];

export function SonsTela({ onSair, onSeguir }: { onSair: () => void; onSeguir: () => void }) {
  const [som, setSom] = useState(0);
  const [treino, setTreino] = useState(false);
  const [fim, setFim] = useState<{ acertos: number; total: number } | null>(null);
  const tocador = useRef<Tocador | null>(null);
  const s = SONS_TROCADOS[som]!;
  const ouvirExplicacao = () => {
    tocador.current?.parar();
    tocador.current = tocarSequencia(trechosDoTextoMisto(s.explica));
  };
  const ouvirPar = (par: readonly [PalavraDoPar, PalavraDoPar]) => {
    tocador.current?.parar();
    tocador.current = tocarSequencia(doisJuntos(par));
  };
  useEffect(() => {
    if (treino || fim) return;
    ouvirExplicacao();
    return () => tocador.current?.parar();
  }, [som, treino, fim]);
  const proximo = () => {
    calar();
    if (som + 1 < SONS_TROCADOS.length) setSom(som + 1);
    else setTreino(true);
  };
  useTeclado((tecla) => {
    if (tecla === 'Escape') {
      onSair();
      return true;
    }
    if (treino || fim) {
      if (fim && (tecla === 'Enter' || tecla === ' ')) {
        onSeguir();
        return true;
      }
      return false;
    }
    if (tecla === 'Enter' || tecla === ' ') {
      proximo();
      return true;
    }
    if (tecla.toLowerCase() === 'r') {
      ouvirExplicacao();
      return true;
    }
    if (/^[1-9]$/.test(tecla)) {
      const par = s.pares[Number(tecla) - 1];
      if (par) ouvirPar(par);
      return !!par;
    }
    return false;
  });

  if (fim)
    return (
      <div class="koma lc-quadro" data-testid="m0-sons-fim">
        <div class="lc-conteudo">
          <span class="gr-tag">{LICAO_SONS.titulo}</span>
          <h2 class="cs-titulo">
            {fim.acertos} de {fim.total} de primeira
          </h2>
          <p class="lc-linha">
            {fim.acertos === fim.total
              ? 'O ouvido já separa esses sons. Na fala, conte o tempo do っ, do ん e da vogal longa.'
              : 'Esses sons pedem tempo de ouvido. A lição fica aqui no Módulo 0 para refazer quando quiser.'}
          </p>
        </div>
        <div class="actions center">
          <button
            onClick={() => {
              setFim(null);
              setTreino(true);
            }}
          >
            Treinar de novo
          </button>
          <button class="primary" onClick={onSeguir} data-testid="m0-sons-seguir">
            Seguir <kbd>Enter</kbd>
          </button>
        </div>
      </div>
    );

  if (treino) return <TreinoDosPares onFim={setFim} />;

  return (
    <div class="koma lc-quadro" data-testid="m0-sons" data-som={s.id}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          {LICAO_SONS.titulo} · {som + 1} de {SONS_TROCADOS.length}
        </span>
        <h2 class="cs-titulo">{s.titulo}</h2>
        <p class="lc-linha" lang="pt-BR">
          {s.explica}
        </p>
        <p class="muted">Ouça os pares. Cada um toca as duas palavras, uma depois da outra.</p>
        <div class="lc-opcoes">
          {s.pares.map((par, n) => (
            <button key={par[0].kana} class="lc-opcao" onClick={() => ouvirPar(par)} data-testid="m0-sons-par">
              <kbd>{n + 1}</kbd> <span lang="ja">{par[0].kana}</span> ({par[0].pt}) · <span lang="ja">{par[1].kana}</span> ({par[1].pt})
            </button>
          ))}
        </div>
      </div>
      <div class="actions center">
        <button onClick={ouvirExplicacao}>
          <Icone nome="volume-2" /> Ouvir <kbd>R</kbd>
        </button>
        <button class="primary" onClick={proximo} data-testid="m0-sons-proximo">
          {som + 1 < SONS_TROCADOS.length ? 'Próximo som' : 'Treinar'} <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

function TreinoDosPares({ onFim }: { onFim: (r: { acertos: number; total: number }) => void }) {
  const [fila, setFila] = useState<PerguntaDoPar[]>(() => perguntasDosPares(Math.random));
  const [total] = useState(fila.length);
  const [i, setI] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const [voltaram, setVoltaram] = useState<ReadonlySet<string>>(new Set());
  const [escolha, setEscolha] = useState<string | null>(null);
  const q = fila[i]!;
  // Antes da resposta, a legenda entregaria a palavra.
  useSemLegenda(escolha === null);
  const ouvir = () => void speakWord(q.certa.kana);
  useEffect(() => {
    ouvir();
  }, [i]);
  const escolher = (kana: string) => {
    if (escolha !== null) return;
    setEscolha(kana);
    const primeira = !voltaram.has(q.certa.kana);
    if (kana === q.certa.kana) {
      if (primeira) setAcertos((a) => a + 1);
    } else if (primeira) {
      setVoltaram(new Set([...voltaram, q.certa.kana]));
      setFila([...fila, { ...q, opcoes: [q.opcoes[1], q.opcoes[0]] }]);
    }
  };
  const seguir = () => {
    if (escolha === null) return;
    calar();
    if (i + 1 < fila.length) {
      setI(i + 1);
      setEscolha(null);
    } else onFim({ acertos, total });
  };
  useTeclado((tecla) => {
    if (/^[12]$/.test(tecla)) {
      escolher(q.opcoes[Number(tecla) - 1]!.kana);
      return true;
    }
    if (tecla === 'Enter' || tecla === ' ') {
      seguir();
      return true;
    }
    if (tecla.toLowerCase() === 'r') {
      ouvir();
      return true;
    }
    return false;
  });
  const certa = escolha === q.certa.kana;
  const outra = q.opcoes.find((o) => o.kana !== q.certa.kana)!;
  return (
    <div class="koma lc-quadro" data-testid="m0-sons-treino" data-i={i}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          Treino · {contador(i, fila.length, total)}
        </span>
        <p class="lc-enunciado">Ouça. Qual das duas palavras é?</p>
        <button onClick={ouvir}>
          <Icone nome="volume-2" /> Ouvir <kbd>R</kbd>
        </button>
        <div class="lc-opcoes">
          {q.opcoes.map((o, n) => (
            <button
              key={o.kana}
              class={`lc-opcao${escolha !== null && o.kana === q.certa.kana ? ' certa' : ''}${escolha === o.kana && !certa ? ' errada' : ''}`}
              disabled={escolha !== null}
              onClick={() => escolher(o.kana)}
              data-testid="m0-sons-opcao"
              data-certa={soNoTeste(o.kana === q.certa.kana ? '1' : undefined)}
              lang="ja"
            >
              <kbd>{n + 1}</kbd> {o.kana}
            </button>
          ))}
        </div>
        {escolha !== null && (
          <div class={certa ? 'lc-retorno bom' : 'lc-retorno'} role="status">
            <p>
              {certa ? 'Isso.' : 'Não.'} Tocou <span lang="ja">{q.certa.kana}</span> ({q.certa.pt}); a outra é <span lang="ja">{outra.kana}</span> ({outra.pt}).
            </p>
            <p class="muted">{q.som.titulo}{!certa ? '. Este par volta no fim.' : ''}</p>
          </div>
        )}
      </div>
      <div class="actions center">
        {escolha !== null && (
          <button onClick={() => void tocarSequencia(doisJuntos(q.opcoes))}>
            <Icone nome="volume-2" /> Ouvir as duas
          </button>
        )}
        <button class="primary" disabled={escolha === null} onClick={seguir} data-testid="m0-sons-seguir-treino">
          Seguir <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}
