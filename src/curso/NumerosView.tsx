/**
 * A parte Ouvir números (numeros.ts): toca o número ou o telefone e a pessoa escolhe como ele se
 * escreve. Errou: mostra a certa com o kana do que foi dito, e a pergunta volta no fim.
 */
import { useLayoutEffect, useState } from 'preact/hooks';
import { Icone } from '../core/Icone';
import { useSemLegenda } from '../core/LegendaVoz';
import { shuffle } from '../core/rng';
import { tocarSequencia } from '../core/sequencia';
import { contador } from './contador';
import { rodadaDeNumeros } from './numeros';
import { useTeclado } from './teclado';
import { soNoTeste } from '../core/teste';

export function NumerosView({ onFim }: { onFim: (acertos: number) => void }) {
  const [fila, setFila] = useState(() => rodadaDeNumeros(Math.random));
  const [base] = useState(fila.length);
  const [voltas, setVoltas] = useState(0);
  const [escolha, setEscolha] = useState<string | null>(null);
  const [acertos, setAcertos] = useState(0);
  const [vistas, setVistas] = useState(0);
  const q = fila[0];
  // A legenda mostraria よんじゅうご enquanto a pessoa escolhe entre 45 e 54: vira leitura, não escuta.
  useSemLegenda(escolha === null);
  const ouvir = () => {
    if (q) void tocarSequencia([{ tipo: 'jp', fala: q.fala }]);
  };
  useLayoutEffect(ouvir, [q]);
  const escolher = (o: string) => {
    if (!q || escolha !== null) return;
    setEscolha(o);
    if (o === q.certa) setAcertos((a) => a + 1);
    else setVoltas((v) => v + 1);
  };
  const seguir = () => {
    if (!q || escolha === null) return;
    const resto = fila.slice(1);
    const nova = escolha === q.certa ? resto : [...resto, { ...q, opcoes: shuffle(Math.random, q.opcoes) }];
    setEscolha(null);
    setVistas((v) => v + 1);
    if (nova.length === 0) onFim(acertos);
    else setFila(nova);
  };
  useTeclado((tecla) => {
    if (q && /^[1-4]$/.test(tecla)) {
      const o = q.opcoes[Number(tecla) - 1];
      if (o) escolher(o);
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
  if (!q) return null;
  const certa = escolha === q.certa;
  const telefone = q.certa.includes('-');
  return (
    <div class="koma lc-quadro" data-testid="cs-numeros" data-i={vistas}>
      <div class="lc-conteudo">
        <span class="gr-tag">Ouvir números · {contador(vistas, base + voltas, base)}</span>
        <p class="lc-enunciado">{telefone ? 'Qual é o telefone?' : 'Que número foi dito?'}</p>
        {vistas === 0 && escolha === null && (
          <p class="lc-linha">
            O número vem montado em peças, como na aula: よんじゅうご é 4, 10, 5. No telefone, cada algarismo é dito sozinho, e の separa os grupos.
          </p>
        )}
        <div class="cs-pecas">
          {q.opcoes.map((o, n) => (
            <button
              key={o}
              class={`cs-peca${escolha !== null && o === q.certa ? ' certa' : ''}${escolha === o && !certa ? ' errada' : ''}`}
              disabled={escolha !== null}
              onClick={() => escolher(o)}
              data-testid="cs-opcao"
              data-certa={soNoTeste(o === q.certa ? '1' : undefined)}
            >
              <kbd>{n + 1}</kbd> {o}
            </button>
          ))}
        </div>
        {escolha !== null && (
          <p class={certa ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
            {certa ? 'Isso: ' : `Era ${q.certa}: `}
            <span lang="ja">{q.kana}</span>
            {certa ? '.' : '. Este volta no fim.'}
          </p>
        )}
      </div>
      <div class="actions center">
        <button onClick={ouvir}>
          <Icone nome="volume-2" /> Ouvir <kbd>R</kbd>
        </button>
        <button class="primary" disabled={escolha === null} onClick={seguir} data-testid="cs-seguir">
          Seguir <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}
