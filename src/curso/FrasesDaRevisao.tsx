/**
 * As frases vencidas da revisão de hoje (frases-da-revisao.ts) na tela: a resposta imediata da escuta,
 * o contraste de partículas e a nota, cada uma no formato da parte de onde veio (P5-M8).
 */
import { useLayoutEffect, useMemo, useState } from 'preact/hooks';
import { app, commit } from '../core/app';
import { acertou, errou } from '../core/cor';
import { Furigana, Misto } from '../core/Furigana';
import { Icone } from '../core/Icone';
import { useSemLegenda } from '../core/LegendaVoz';
import { shuffle } from '../core/rng';
import { tocarSequencia } from '../core/sequencia';
import { falaDoExemplo, type Exemplo } from './exemplos';
import { avaliarFrase, type FraseDaRevisao } from './frases-da-revisao';
import { useTeclado } from './teclado';
import './partes-novas.css';
import { soNoTeste } from '../core/teste';

/** As opções com teclas 1 a 4, no mesmo desenho das partes (PartesNovas.tsx). */
function Opcoes({ opcoes, escolha, certa, onEscolher, rotulo }: { opcoes: readonly string[]; escolha: string | null; certa: (o: string) => boolean; onEscolher: (o: string) => void; rotulo?: (o: string) => preact.ComponentChildren }) {
  return (
    <div class="cs-pecas">
      {opcoes.map((o, n) => (
        <button
          key={o}
          class={`cs-peca${escolha !== null && certa(o) ? ' certa' : ''}${escolha === o && !certa(o) ? ' errada' : ''}`}
          disabled={escolha !== null}
          onClick={() => onEscolher(o)}
          data-testid="cs-opcao"
          data-certa={soNoTeste(certa(o) ? '1' : undefined)}
        >
          <kbd>{n + 1}</kbd> {rotulo ? rotulo(o) : o}
        </button>
      ))}
    </div>
  );
}

const Frase = ({ e }: { e: Exemplo }) => <Furigana texto={e.jp} leitura={e.kana} />;

/**
 * As frases vencidas da revisão de hoje (frases-da-revisao.ts), uma por vez e no formato da parte de
 * onde vieram: ouvir a fala e escolher a resposta (sem texto até responder), escolher a partícula do
 * contraste, ou lembrar a nota pelo título e dizer se lembrou. A primeira resposta dá a nota.
 */
export function FrasesDaRevisao({ frases, onFim }: { frases: readonly FraseDaRevisao[]; onFim: () => void }) {
  const [i, setI] = useState(0);
  const [escolha, setEscolha] = useState<string | null>(null);
  const [aberta, setAberta] = useState(false);
  const f = frases[i];
  useSemLegenda(f?.tipo === 'imediata' && escolha === null);
  const opcoes = useMemo(() => (f?.tipo === 'imediata' ? shuffle(Math.random, f.imediata.respostas.map((r) => r.jp)) : f?.tipo === 'contraste' ? [...f.item.opcoes] : []), [f]);
  const certa = (o: string) => (f?.tipo === 'imediata' ? o === f.imediata.respostas[0]?.jp : f?.tipo === 'contraste' ? f.item.certas.includes(o) : o === 'lembrei');
  const tocar = () => {
    if (f?.tipo === 'imediata') void tocarSequencia([falaDoExemplo(f.imediata.fala)]);
    if (f?.tipo === 'contraste' && escolha !== null) void tocarSequencia([falaDoExemplo(f.item.frase)]);
  };
  useLayoutEffect(() => {
    if (f?.tipo === 'imediata') tocar();
  }, [i]);
  const escolher = (o: string) => {
    if (!f || escolha !== null) return;
    setEscolha(o);
    const ok = certa(o);
    avaliarFrase(app.data.cards, f, ok, Date.now());
    commit();
    if (ok) acertou(1);
    else errou();
    if (f.tipo === 'imediata') {
      const r = f.imediata.respostas.find((x) => x.jp === o);
      if (r) void tocarSequencia([falaDoExemplo(f.imediata.fala), { tipo: 'pausa', vezes: 0.4 }, falaDoExemplo(r)]);
    }
    if (f.tipo === 'contraste') void tocarSequencia([falaDoExemplo(f.item.frase)]);
  };
  const seguir = () => {
    if (!f) return onFim();
    if (f.tipo === 'nota' && !aberta) return setAberta(true);
    if (escolha === null) return;
    setEscolha(null);
    setAberta(false);
    if (i + 1 < frases.length) setI(i + 1);
    else onFim();
  };
  const opcoesDaVez = f?.tipo === 'nota' ? (aberta ? ['lembrei', 'nao'] : []) : opcoes;
  useTeclado((tecla) => {
    if (/^[1-4]$/.test(tecla)) {
      const o = opcoesDaVez[Number(tecla) - 1];
      if (o) escolher(o);
      return true;
    }
    if (tecla === 'Enter' || tecla === ' ') {
      seguir();
      return true;
    }
    if (tecla.toLowerCase() === 'r') {
      tocar();
      return true;
    }
    return false;
  });
  if (!f) return null;
  const respondeu = escolha !== null;
  const pedaco = (ps: Exemplo['pecas']) => ps.map((p, n) => <Furigana key={n} texto={p.t} leitura={p.kana} />);
  return (
    <div class="koma lc-quadro" data-testid="cs-revisao-frases" data-tipo={f.tipo}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          Revisão · {f.tipo === 'imediata' ? 'resposta imediata' : f.tipo === 'contraste' ? 'contraste' : 'nota'} · {i + 1} de {frases.length}
        </span>
        {f.tipo === 'imediata' && (
          <>
            <p class="lc-enunciado">Ouça o que {f.imediata.quem} diz e escolha a resposta que cabe.</p>
            {respondeu && (
              <p class="cs-montada" lang="ja" data-testid="cs-escuta-fala">
                <Frase e={f.imediata.fala} />
                <span class="lc-ex-pt"> {f.imediata.fala.pt}</span>
              </p>
            )}
            <Opcoes
              opcoes={opcoes}
              escolha={escolha}
              certa={certa}
              onEscolher={escolher}
              rotulo={(o) => {
                const r = f.imediata.respostas.find((x) => x.jp === o);
                return r ? (
                  <span lang="ja">
                    <Frase e={r} />
                    {respondeu && <small class="muted"> ({r.pt})</small>}
                  </span>
                ) : (
                  o
                );
              }}
            />
            {respondeu && (
              <p class={certa(escolha) ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
                {certa(escolha) ? 'Isso. ' : 'Não é essa. '}
                {f.imediata.porque}
              </p>
            )}
          </>
        )}
        {f.tipo === 'contraste' && (
          <>
            <p class="lc-enunciado">
              {f.pergunta} “{f.item.pt}”
            </p>
            <p class="cs-montada" lang="ja">
              {pedaco(f.item.antes)}
              <b class="cs-lacuna">{respondeu ? f.item.certas.join('/') : '（　）'}</b>
              {pedaco(f.item.depois)}
              {f.item.frase.jp.slice(-1)}
            </p>
            <Opcoes opcoes={opcoes} escolha={escolha} certa={certa} onEscolher={escolher} />
            {respondeu && (
              <p class={certa(escolha) ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
                {certa(escolha) ? 'Isso. ' : `Aqui é ${f.item.certas.join(' ou ')}. `}
                {f.item.porque}
              </p>
            )}
          </>
        )}
        {f.tipo === 'nota' && (
          <>
            <p class="lc-enunciado">Você lembra o que diz esta nota?</p>
            <h3 class="cs-titulo">
              <Misto texto={f.nota.titulo} />
            </h3>
            {!aberta && <p class="muted">Tente lembrar antes de abrir.</p>}
            {aberta && (
              <>
                <p class="lc-linha" data-testid="cs-nota-texto">
                  <Misto texto={f.nota.texto} />
                </p>
                <Opcoes opcoes={['lembrei', 'nao']} escolha={escolha} certa={certa} onEscolher={escolher} rotulo={(o) => (o === 'lembrei' ? 'Lembrei' : 'Não lembrei')} />
              </>
            )}
          </>
        )}
      </div>
      <div class="actions center">
        {f.tipo !== 'nota' && (
          <button onClick={tocar} disabled={f.tipo === 'contraste' && !respondeu}>
            <Icone nome="volume-2" /> Ouvir <kbd>R</kbd>
          </button>
        )}
        <button class="primary" disabled={f.tipo === 'nota' ? aberta && !respondeu : !respondeu} onClick={seguir} data-testid="cs-seguir">
          {f.tipo === 'nota' && !aberta ? 'Ver a nota' : 'Seguir'} <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}
