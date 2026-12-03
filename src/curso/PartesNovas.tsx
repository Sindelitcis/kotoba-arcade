/**
 * A tela das partes novas da auditoria de 29/11/2026 (a lógica está em partes-novas.ts):
 *
 * - Contraste: a frase com a lacuna e duas ou três partículas. A resposta toca a frase certa e diz o
 *   porquê; a errada volta no fim.
 * - Escuta: a conversa da tarefa só no áudio, a pergunta "o que vai fazer primeiro?", e depois o texto
 *   com a tradução; em seguida, as respostas imediatas (ouvir uma fala e escolher a resposta).
 * - Leitura aplicada: o aviso ou o e-mail inteiro (T mostra a tradução) e as perguntas.
 */
import { useLayoutEffect, useMemo, useState } from 'preact/hooks';
import type { Unidade } from '../content/curso';
import { Furigana } from '../core/Furigana';
import { Icone } from '../core/Icone';
import { useSemLegenda } from '../core/LegendaVoz';
import { shuffle } from '../core/rng';
import { tocarSequencia, type Trecho } from '../core/sequencia';
import { contador } from './contador';
import { falaDoExemplo, type Exemplo } from './exemplos';
import type { Bloco } from './motor';
import type { Contraste, Escuta, ItemDeContrasteMontado, LeituraAplicada } from './partes-novas';
import { useTeclado } from './teclado';
import './partes-novas.css';

type Fim = (acertos?: number) => void;

/** O bloco novo na tela. CursoTela chama este componente para os tipos que não conhece. */
export function BlocoNovo({ bloco, onFim }: { unidade: Unidade; bloco: Bloco; onFim: Fim }) {
  if (bloco.tipo === 'contraste') return <ContrasteView contraste={bloco.contraste} onFim={onFim} />;
  if (bloco.tipo === 'escuta') return <EscutaView escuta={bloco.escuta} onFim={onFim} />;
  if (bloco.tipo === 'aplicada') return <AplicadaView leitura={bloco.leitura} onFim={onFim} />;
  return null;
}

/** Três a cinco opções de escolha com teclas 1, 2, 3 e o retorno; o mesmo desenho do Palavras em uso. */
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
          data-certa={certa(o) ? '1' : undefined}
        >
          <kbd>{n + 1}</kbd> {rotulo ? rotulo(o) : o}
        </button>
      ))}
    </div>
  );
}

const Frase = ({ e }: { e: Exemplo }) => <Furigana texto={e.jp} leitura={e.kana} />;

/* ───────── Contraste ───────── */

function ContrasteView({ contraste, onFim }: { contraste: Contraste; onFim: Fim }) {
  const [fila, setFila] = useState<ItemDeContrasteMontado[]>(() => [...contraste.itens]);
  const [voltas, setVoltas] = useState(0);
  const [escolha, setEscolha] = useState<string | null>(null);
  const [acertos, setAcertos] = useState(0);
  const [vistas, setVistas] = useState(0);
  const q = fila[0];
  const certa = (o: string) => !!q?.certas.includes(o);
  const escolher = (o: string) => {
    if (!q || escolha !== null) return;
    setEscolha(o);
    if (certa(o)) setAcertos((a) => a + 1);
    else setVoltas((v) => v + 1);
    void tocarSequencia([falaDoExemplo(q.frase)]);
  };
  const seguir = () => {
    if (!q || escolha === null) return;
    const resto = fila.slice(1);
    const nova = certa(escolha) ? resto : [...resto, q];
    setEscolha(null);
    setVistas((v) => v + 1);
    if (nova.length === 0) onFim(acertos);
    else setFila(nova);
  };
  useTeclado((tecla) => {
    if (q && /^[1-3]$/.test(tecla)) {
      const o = q.opcoes[Number(tecla) - 1];
      if (o) escolher(o);
      return true;
    }
    if (tecla === 'Enter' || tecla === ' ') {
      seguir();
      return true;
    }
    if (tecla.toLowerCase() === 'r' && q && escolha !== null) {
      void tocarSequencia([falaDoExemplo(q.frase)]);
      return true;
    }
    return false;
  });
  if (!q) return null;
  const pedaco = (ps: Exemplo['pecas']) => ps.map((p, i) => <Furigana key={i} texto={p.t} leitura={p.kana} />);
  return (
    <div class="koma lc-quadro" data-testid="cs-contraste" data-i={vistas}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          Contraste · {contraste.titulo} · {contador(vistas, contraste.itens.length + voltas, contraste.itens.length)}
        </span>
        <p class="muted">{contraste.lembrete}</p>
        <p class="lc-enunciado">Qual partícula dá este sentido? “{q.pt}”</p>
        <p class="cs-montada" lang="ja">
          {pedaco(q.antes)}
          <b class="cs-lacuna">{escolha === null ? '（　）' : q.certas.join('/')}</b>
          {pedaco(q.depois)}
          {q.frase.jp.slice(-1)}
        </p>
        <Opcoes opcoes={q.opcoes} escolha={escolha} certa={certa} onEscolher={escolher} />
        {escolha !== null && (
          <p class={certa(escolha) ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
            {certa(escolha) ? 'Isso. ' : `Aqui é ${q.certas.join(' ou ')}. `}
            {q.porque}
            {!certa(escolha) && ' Esta volta no fim.'}
          </p>
        )}
      </div>
      <div class="actions center">
        <button class="primary" disabled={escolha === null} onClick={seguir} data-testid="cs-seguir">
          Seguir <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/* ───────── Escuta ───────── */

type FaseDaEscuta = { t: 'tarefa'; respondida: string | null } | { t: 'imediata'; i: number; escolha: string | null };

function EscutaView({ escuta, onFim }: { escuta: Escuta; onFim: Fim }) {
  const [fase, setFase] = useState<FaseDaEscuta>(() => (escuta.tarefa ? { t: 'tarefa', respondida: null } : { t: 'imediata', i: 0, escolha: null }));
  const [acertos, setAcertos] = useState(0);
  const [verTexto, setVerTexto] = useState(false);
  const tarefa = escuta.tarefa;
  const im = fase.t === 'imediata' ? escuta.imediatas[fase.i] : undefined;
  // Escuta é escuta: legenda e texto escondidos até a resposta.
  useSemLegenda(((fase.t === 'tarefa' && fase.respondida === null) || (fase.t === 'imediata' && fase.escolha === null)) && !verTexto);
  const opcoesTarefa = useMemo(() => (tarefa ? shuffle(Math.random, [tarefa.pergunta.certa, ...tarefa.pergunta.erradas]) : []), [tarefa]);
  const opcoesIm = useMemo(() => (im ? shuffle(Math.random, im.respostas.map((r) => r.jp)) : []), [im]);
  const tocarTarefa = () => {
    if (!tarefa) return;
    const seq: Trecho[] = [];
    tarefa.falas.forEach((f, n) => {
      if (n > 0) seq.push({ tipo: 'pausa', vezes: 0.6 });
      seq.push(falaDoExemplo(f));
    });
    void tocarSequencia(seq);
  };
  const tocarIm = () => {
    if (im) void tocarSequencia([falaDoExemplo(im.fala)]);
  };
  const tocar = () => (fase.t === 'tarefa' ? tocarTarefa() : tocarIm());
  useLayoutEffect(tocar, [fase.t, fase.t === 'imediata' ? fase.i : -1]);
  const escolher = (o: string) => {
    if (fase.t === 'tarefa') {
      if (fase.respondida !== null || !tarefa) return;
      if (o === tarefa.pergunta.certa) setAcertos((a) => a + 1);
      setFase({ t: 'tarefa', respondida: o });
    } else {
      if (fase.escolha !== null || !im) return;
      if (o === im.respostas[0]?.jp) setAcertos((a) => a + 1);
      setFase({ ...fase, escolha: o });
      const r = im.respostas.find((x) => x.jp === o);
      if (r) void tocarSequencia([falaDoExemplo(im.fala), { tipo: 'pausa', vezes: 0.4 }, falaDoExemplo(r)]);
    }
  };
  const seguir = () => {
    setVerTexto(false);
    if (fase.t === 'tarefa') {
      if (fase.respondida === null) return;
      if (escuta.imediatas.length > 0) setFase({ t: 'imediata', i: 0, escolha: null });
      else onFim(acertos);
      return;
    }
    if (fase.escolha === null) return;
    if (fase.i + 1 < escuta.imediatas.length) setFase({ t: 'imediata', i: fase.i + 1, escolha: null });
    else onFim(acertos);
  };
  const opcoes = fase.t === 'tarefa' ? opcoesTarefa : opcoesIm;
  useTeclado((tecla) => {
    if (/^[1-3]$/.test(tecla)) {
      const o = opcoes[Number(tecla) - 1];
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
  const respondeu = fase.t === 'tarefa' ? fase.respondida !== null : fase.escolha !== null;
  return (
    <div class="koma lc-quadro" data-testid="cs-escuta" data-fase={fase.t}>
      <div class="lc-conteudo">
        {fase.t === 'tarefa' && tarefa && (
          <>
            <span class="gr-tag">Escuta de tarefa</span>
            <p class="lc-linha">{tarefa.contexto}</p>
            <p class="lc-enunciado" data-testid="cs-escuta-pergunta">
              {tarefa.pergunta.pt}
            </p>
            <p class="muted">Ouça a conversa inteira, sem texto. Dá para ouvir de novo com R.</p>
            <Opcoes opcoes={opcoesTarefa} escolha={fase.respondida} certa={(o) => o === tarefa.pergunta.certa} onEscolher={escolher} />
            {(respondeu || verTexto) && (
              <ol class="cs-falas" data-testid="cs-escuta-texto">
                {tarefa.falas.map((f, n) => (
                  <li key={n} class={respondeu && n === tarefa.pergunta.fala ? 'agora' : ''}>
                    <span class="lc-quem">{f.quem}</span>
                    <span class="lc-fala">
                      <Frase e={f} />
                    </span>
                    {respondeu && <span class="lc-ex-pt">{f.pt}</span>}
                    {respondeu && f.nota && <span class="lc-ex-nota">{f.nota}</span>}
                  </li>
                ))}
              </ol>
            )}
            {respondeu && (
              <p class={fase.respondida === tarefa.pergunta.certa ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
                {fase.respondida === tarefa.pergunta.certa ? 'Isso: você pegou a tarefa.' : `A resposta é: ${tarefa.pergunta.certa} A fala marcada diz isso.`}
              </p>
            )}
          </>
        )}
        {fase.t === 'imediata' && im && (
          <>
            <span class="gr-tag">
              Resposta imediata · {fase.i + 1} de {escuta.imediatas.length}
            </span>
            <p class="lc-enunciado">
              Ouça o que {im.quem} diz e escolha a resposta que cabe.
            </p>
            {(respondeu || verTexto) && (
              <p class="cs-montada" lang="ja" data-testid="cs-escuta-fala">
                <Frase e={im.fala} />
                {respondeu && <span class="lc-ex-pt"> {im.fala.pt}</span>}
              </p>
            )}
            <Opcoes
              opcoes={opcoesIm}
              escolha={fase.escolha}
              certa={(o) => o === im.respostas[0]?.jp}
              onEscolher={escolher}
              rotulo={(o) => {
                const r = im.respostas.find((x) => x.jp === o);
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
              <p class={fase.escolha === im.respostas[0]?.jp ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
                {fase.escolha === im.respostas[0]?.jp ? 'Isso. ' : 'Não é essa. '}
                {im.porque}
              </p>
            )}
          </>
        )}
        {!respondeu && !verTexto && (
          <button class="ghost" onClick={() => setVerTexto(true)} data-testid="cs-escuta-ver-texto">
            Travou? Ver o texto
          </button>
        )}
      </div>
      <div class="actions center">
        <button onClick={tocar}>
          <Icone nome="volume-2" /> Ouvir <kbd>R</kbd>
        </button>
        <button class="primary" disabled={!respondeu} onClick={seguir} data-testid="cs-seguir">
          Seguir <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/* ───────── Leitura aplicada ───────── */

export function AplicadaView({ leitura, onFim }: { leitura: LeituraAplicada; onFim: Fim }) {
  const [i, setI] = useState(-1);
  const [escolha, setEscolha] = useState<string | null>(null);
  const [acertos, setAcertos] = useState(0);
  const [traducao, setTraducao] = useState(false);
  const q = i >= 0 ? leitura.perguntas[i] : undefined;
  const opcoes = useMemo(() => (q ? shuffle(Math.random, [q.certa, ...q.erradas]) : []), [q]);
  const ouvir = () => {
    const seq: Trecho[] = [];
    leitura.frases.forEach((f, n) => {
      if (n > 0) seq.push({ tipo: 'pausa', vezes: 0.5 });
      seq.push(falaDoExemplo(f));
    });
    void tocarSequencia(seq);
  };
  const escolher = (o: string) => {
    if (!q || escolha !== null) return;
    setEscolha(o);
    if (o === q.certa) setAcertos((a) => a + 1);
  };
  const seguir = () => {
    if (i < 0) return setI(0);
    if (escolha === null) return;
    setEscolha(null);
    if (i + 1 < leitura.perguntas.length) setI(i + 1);
    else onFim(acertos + 0);
  };
  useTeclado((tecla) => {
    if (q && /^[1-3]$/.test(tecla)) {
      const o = opcoes[Number(tecla) - 1];
      if (o) escolher(o);
      return true;
    }
    if (tecla === 'Enter' || tecla === ' ') {
      seguir();
      return true;
    }
    if (tecla.toLowerCase() === 't') {
      setTraducao((t) => !t);
      return true;
    }
    if (tecla.toLowerCase() === 'r') {
      ouvir();
      return true;
    }
    return false;
  });
  return (
    <div class="koma lc-quadro" data-testid="cs-aplicada" data-i={i}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          Leitura aplicada · {leitura.tipo}
        </span>
        <h2 class="cs-titulo">{leitura.titulo}</h2>
        <div class="cs-documento" lang="ja">
          {leitura.frases.map((f, n) => (
            <p key={n} class="lc-linha">
              <Frase e={f} />
              {traducao && <span class="lc-ex-pt"> {f.pt}</span>}
            </p>
          ))}
        </div>
        {i < 0 && <p class="muted">Leia o texto inteiro. T mostra a tradução; as perguntas vêm depois, com o texto na tela.</p>}
        {q && (
          <>
            <p class="lc-enunciado" data-testid="cs-aplicada-pergunta">
              {i + 1}. {q.pt}
            </p>
            <Opcoes opcoes={opcoes} escolha={escolha} certa={(o) => o === q.certa} onEscolher={escolher} />
            {escolha !== null && (
              <p class={escolha === q.certa ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
                {escolha === q.certa ? 'Isso.' : `A resposta é: ${q.certa}`}
              </p>
            )}
          </>
        )}
      </div>
      <div class="actions center">
        <button onClick={ouvir}>
          <Icone nome="volume-2" /> Ouvir <kbd>R</kbd>
        </button>
        <button onClick={() => setTraducao((t) => !t)}>
          Tradução <kbd>T</kbd>
        </button>
        <button class="primary" disabled={i >= 0 && escolha === null} onClick={seguir} data-testid="cs-seguir">
          {i < 0 ? 'Responder' : 'Seguir'} <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}
