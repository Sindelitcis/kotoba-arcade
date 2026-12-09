/**
 * A tela das partes novas da auditoria de 29/11/2026 (a lógica está em partes-novas.ts):
 *
 * - Contraste: a frase com a lacuna e quatro partículas. A resposta toca a frase certa e diz o
 *   porquê; a errada volta no fim.
 * - Escuta: a conversa da tarefa só no áudio, a pergunta "o que vai fazer primeiro?", e depois o texto
 *   com a tradução; em seguida, as respostas imediatas (ouvir uma fala e escolher a resposta).
 * - Leitura aplicada: o aviso ou o e-mail inteiro (T mostra a tradução) e as perguntas.
 * - Escrever (escrever.ts): do português para o japonês digitando, e a escrita livre, sem pular.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Unidade } from '../content/curso';
import { app, commit } from '../core/app';
import { avaliar, foiApresentado, notaDaPratica, registrarErro } from '../core/ensino';
import { Furigana, Misto } from '../core/Furigana';
import { lerRomaji } from '../core/kana';
import { CorrecaoDaEscritaLivre, TresFrases } from '../professor/PorQueErrei';
import { procurarNuvem } from '../games/conversa/cliente';
import { Icone } from '../core/Icone';
import { useSemLegenda } from '../core/LegendaVoz';
import { shuffle } from '../core/rng';
import { tocarSequencia, type Trecho } from '../core/sequencia';
import { contador } from './contador';
import { falaDoExemplo, type Exemplo } from './exemplos';
import { avaliarPonto, cartaDoPonto, type Bloco } from './motor';
import { comparaComModelo, conferirFrase, escreverDa, faltaNaEscritaLivre, fraseCasual, outrosJeitos, tarefaLivreDa, type ItemDeEscrever, type TarefaLivre } from './escrever';
import { avisoDasFaladas, avisoDoKatakana, chegouPerto, confereKana } from './exercicios';
import type { Contraste, Escuta, ItemDeContrasteMontado, LeituraAplicada } from './partes-novas';
import { useTeclado } from './teclado';
import './partes-novas.css';
import { soNoTeste } from '../core/teste';

type Fim = (acertos?: number) => void;

/** O bloco novo na tela. CursoTela chama este componente para os tipos que não conhece. */
export function BlocoNovo({ unidade, bloco, onFim }: { unidade: Unidade; bloco: Bloco; onFim: Fim }) {
  if (bloco.tipo === 'contraste') return <ContrasteView contraste={bloco.contraste} onFim={onFim} />;
  if (bloco.tipo === 'escuta') return <EscutaView escuta={bloco.escuta} onFim={onFim} />;
  if (bloco.tipo === 'aplicada') return <AplicadaView leitura={bloco.leitura} onFim={onFim} />;
  if (bloco.tipo === 'escrever') return <EscreverView unidade={unidade} onFim={onFim} />;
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
          data-certa={soNoTeste(certa(o) ? '1' : undefined)}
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
    if (q && /^[1-4]$/.test(tecla)) {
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
        <p class="lc-enunciado">
          {contraste.pergunta} “{q.pt}”
        </p>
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

export function EscutaView({ escuta, onFim }: { escuta: Escuta; onFim: Fim }) {
  const [fase, setFase] = useState<FaseDaEscuta>(() => (escuta.tarefa ? { t: 'tarefa', respondida: null } : { t: 'imediata', i: 0, escolha: null }));
  const [acertos, setAcertos] = useState(0);
  const tarefa = escuta.tarefa;
  const im = fase.t === 'imediata' ? escuta.imediatas[fase.i] : undefined;
  // Escuta é escuta: legenda e texto escondidos até a resposta.
  useSemLegenda((fase.t === 'tarefa' && fase.respondida === null) || (fase.t === 'imediata' && fase.escolha === null));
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
  // "Não entendi" é uma resposta, e errada: o texto só aparece depois de responder, e ver o texto
  // antes de tentar não vale acerto (sétima rodada da auditoria, pilar 4, M6). Antes, "Travou? Ver o
  // texto" mostrava tudo e a pessoa ainda marcava a certa lendo.
  const naoSei = () => {
    if (fase.t === 'tarefa') {
      if (fase.respondida === null) setFase({ t: 'tarefa', respondida: '' });
    } else if (fase.escolha === null) setFase({ ...fase, escolha: '' });
  };
  const seguir = () => {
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
            {respondeu && (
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
            {respondeu && (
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
        {!respondeu && (
          <button class="ghost" onClick={naoSei} data-testid="cs-escuta-ver-texto">
            Não entendi: ver o texto (conta como erro)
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

/* ───────── Escrever ───────── */

const ptDo = (it: ItemDeEscrever) => (it.tipo === 'palavra' ? it.item.certa : it.exemplo.pt);

/**
 * Escrever: palavras e frases do português para o japonês (romaji vira kana, ou o teclado japonês,
 * com ou sem kanji); a errada mostra a certa e volta uma vez no fim. Depois, "Sua vez": a tarefa da
 * unidade em escrita livre, corrigida pela Fuku ou comparada com um jeito de responder.
 */
/**
 * "Sua vez", a escrita livre do fim da unidade. Não tem pular, com ou sem rede, e o envio pede 2
 * frases de japonês (`faltaNaEscritaLivre`). Com a professora no ar, o texto vai para a Fuku, que
 * corrige, e o modelo aparece junto; sem rede, a pessoa compara com o modelo depois de escrever.
 * Auditorias de 05/12/2026 (pilar 4, B6 da quarta rodada e M7 da sétima).
 */
export function EscritaLivre({ unidade, livre, onFim }: { unidade: Unidade; livre: TarefaLivre; onFim: () => void }) {
  const [texto, setTexto] = useState('');
  const [rede, setRede] = useState<'procurando' | 'sim' | 'nao'>('procurando');
  const [comparou, setComparou] = useState(false);
  const [mandou, setMandou] = useState(false);
  const [fuku, setFuku] = useState<'esperando' | 'respondeu' | 'falhou'>('esperando');
  useEffect(() => {
    let vivo = true;
    void procurarNuvem().then(
      (n) => vivo && setRede(n.tipo === 'pronto' ? 'sim' : 'nao'),
      () => vivo && setRede('nao'),
    );
    return () => void (vivo = false);
  }, []);
  const linhas = texto.split('\n').map((l) => lerRomaji(l));
  const escrito = linhas.filter((l) => l.trim()).join('\n');
  const comp = comparou || mandou ? comparaComModelo(linhas.join(''), livre.modelo) : null;
  const podeSeguir = comparou || (mandou && fuku !== 'esperando');
  const falta = faltaNaEscritaLivre(texto, livre.modelo);
  useTeclado((tecla) => {
    if (tecla === 'Enter' && podeSeguir) {
      onFim();
      return true;
    }
    return false;
  });
  return (
    <div class="koma lc-quadro" data-testid="cs-escrever-livre" data-rede={rede}>
      <div class="lc-conteudo">
        <span class="gr-tag">Escrever · Sua vez</span>
        <p class="lc-enunciado">
          <Misto texto={livre.pedido} />
        </p>
        <p class="muted">
          {rede === 'sim'
            ? 'Escreva do seu jeito, em duas frases curtas ou mais. A Fuku lê e corrige.'
            : 'Escreva do seu jeito, em duas frases curtas ou mais. Sem a professora no ar, depois você compara com um jeito de responder.'}
        </p>
        <textarea class="cs-ditado-campo" rows={3} value={texto} disabled={comparou || mandou} onInput={(ev) => setTexto((ev.target as HTMLTextAreaElement).value)} aria-label="Suas frases" spellcheck={false} data-testid="cs-escrever-texto" />
        <p class="cs-ditado-kana" lang="ja" data-testid="cs-escrever-kana">
          {linhas.filter((l) => l.trim()).join('　') || ' '}
        </p>
        {!comparou && !mandou && texto.trim() !== '' && falta && (
          <p class="muted" data-testid="cs-escrever-falta">
            {falta}
          </p>
        )}
        {mandou && <CorrecaoDaEscritaLivre unidade={unidade} tarefa={livre} texto={escrito} aoTerminar={(ok) => setFuku(ok ? 'respondeu' : 'falhou')} />}
        {comp && (
          <div class="lc-retorno" role="status" data-testid="cs-escrever-modelo">
            <p>Um jeito de responder:</p>
            {livre.modelo.map((e) => (
              <p key={e.jp} lang="ja">
                <Frase e={e} /> <span class="lc-ex-pt">{e.pt}</span>
              </p>
            ))}
            {comp.usou.length > 0 && (
              <p>
                Do modelo, você usou:{' '}
                <span lang="ja">{comp.usou.map((p) => p.t).join('、')}</span>.
              </p>
            )}
            {comp.faltou.length > 0 && (
              <p class="muted">
                O modelo também usa: <span lang="ja">{comp.faltou.slice(0, 5).map((p) => p.t).join('、')}</span>. Não precisa ser igual: compare e veja se o seu diz o que você queria.
              </p>
            )}
          </div>
        )}
        {comparou && <TresFrases unidade={unidade} />}
      </div>
      <div class="actions center">
        {podeSeguir ? (
          <button class="primary" onClick={onFim} data-testid="cs-seguir">
            Seguir <kbd>Enter</kbd>
          </button>
        ) : mandou ? (
          <p class="muted">A Fuku está lendo…</p>
        ) : rede === 'sim' ? (
          <button class="primary" disabled={falta !== ''} onClick={() => setMandou(true)} data-testid="cs-escrever-fuku">
            Mandar para a Fuku
          </button>
        ) : (
          <button class="primary" disabled={falta !== ''} onClick={() => setComparou(true)} data-testid="cs-escrever-comparar">
            Comparar com o modelo
          </button>
        )}
      </div>
    </div>
  );
}

function EscreverView({ unidade, onFim }: { unidade: Unidade; onFim: Fim }) {
  const itens = useMemo(() => escreverDa(unidade, Math.random), [unidade]);
  const livre = useMemo(() => tarefaLivreDa(unidade), [unidade]);
  const [fila, setFila] = useState<number[]>(() => itens.map((_, n) => n));
  const [i, setI] = useState(0);
  const [texto, setTexto] = useState('');
  const [conferido, setConferido] = useState<{ ok: boolean; aviso: string; perto?: boolean } | null>(null);
  const [acertos, setAcertos] = useState(0);
  const [fase, setFase] = useState<'traduzir' | 'livre'>(itens.length > 0 ? 'traduzir' : 'livre');
  const inicio = useRef(Date.now());
  const campo = useRef<HTMLInputElement>(null);
  const it = itens[fila[i] ?? -1];
  const deNovo = fila.indexOf(fila[i] ?? -1) < i;
  useLayoutEffect(() => {
    inicio.current = Date.now();
    campo.current?.focus();
  }, [i, fase]);

  const kana = lerRomaji(texto);
  const conferir = () => {
    if (!it || conferido !== null || !texto.trim()) return;
    const agora = Date.now();
    const cards = app.data.cards;
    let ok: boolean;
    let aviso = '';
    let perto = false;
    if (it.tipo === 'palavra') {
      const kana = lerRomaji(texto, (k) => confereKana(k, it.item.kana, it.item.jp));
      ok = confereKana(kana, it.item.kana, it.item.jp);
      perto = !ok && chegouPerto(kana, [it.item.kana, it.item.jp]);
      if (ok) aviso = avisoDoKatakana(kana, it.item.jp);
      if (!deNovo && foiApresentado(cards, it.item.carta))
        avaliar(cards, it.item.carta, notaDaPratica(ok, agora - inicio.current, 'digitado'), agora, ok ? undefined : { exercicio: 'pratica', enunciado: `Escrever em japonês: “${it.item.certa}”`, dada: kana, certa: it.item.kana, unidade: unidade.id });
    } else {
      const kana = lerRomaji(texto, (k) => conferirFrase(k, it.exemplo) !== null);
      const c = conferirFrase(kana, it.exemplo);
      ok = c !== null;
      aviso = avisoDasFaladas(c);
      perto = !ok && chegouPerto(kana, [it.exemplo.kana, it.exemplo.jp]);
      const detalhe = { exercicio: 'montar' as const, enunciado: `Escrever a frase em japonês: “${it.exemplo.pt}”`, dada: kana, certa: it.exemplo.jp, unidade: unidade.id };
      if (!deNovo) avaliarPonto(cards, it.exemplo.ponto, ok, agora, detalhe);
      else if (!ok) registrarErro(cartaDoPonto(it.exemplo.ponto), detalhe, agora);
    }
    commit();
    setConferido({ ok, aviso, perto });
    if (ok && !deNovo) setAcertos((a) => a + 1);
    if (!ok && !deNovo) setFila((f) => [...f, f[i]!]);
    if (it.tipo === 'frase') void tocarSequencia([falaDoExemplo(it.exemplo)]);
  };
  const seguir = () => {
    if (fase === 'livre') return onFim(acertos);
    if (conferido === null) return conferir();
    setTexto('');
    setConferido(null);
    if (i + 1 < fila.length) setI(i + 1);
    else if (livre) setFase('livre');
    else onFim(acertos);
  };
  useTeclado((tecla) => {
    if (tecla === 'Enter' && fase === 'traduzir') {
      seguir();
      return true;
    }
    return false;
  });

  if (fase === 'livre' && livre) return <EscritaLivre unidade={unidade} livre={livre} onFim={() => onFim(acertos)} />;

  if (!it) return null;
  const jeitos = it.tipo === 'frase' ? outrosJeitos(it.exemplo) : [];
  return (
    <div class="koma lc-quadro" data-testid="cs-escrever" data-i={i} data-tipo={it.tipo} data-resposta={soNoTeste(it.tipo === 'palavra' ? it.item.kana : it.exemplo.kana)} data-de-novo={deNovo ? 'sim' : undefined}>
      <div class="lc-conteudo">
        <span class="gr-tag">Escrever · {contador(i, fila.length, itens.length)}</span>
        <p class="lc-enunciado" data-testid="cs-escrever-enunciado">
          {it.tipo === 'palavra' ? 'Escreva a palavra em japonês:' : fraseCasual(it.exemplo) ? 'Escreva a frase em japonês, na forma casual (de amigo, sem です nem ます):' : 'Escreva a frase em japonês:'}
        </p>
        <p class="lc-linha cs-montar-pt" data-testid="cs-escrever-pt">
          “{ptDo(it)}”
        </p>
        <input
          ref={campo}
          class="cs-ditado-campo"
          value={texto}
          disabled={conferido !== null}
          onInput={(ev) => setTexto((ev.target as HTMLInputElement).value)}
          onKeyDown={(ev) => {
            if (ev.key === 'Enter' && !ev.isComposing) {
              ev.preventDefault();
              seguir();
            }
          }}
          aria-label="Em japonês"
          autocomplete="off"
          spellcheck={false}
          data-testid="cs-escrever-campo"
        />
        <p class="cs-ditado-kana" lang="ja" data-testid="cs-escrever-kana">
          {kana || ' '}
        </p>
        <p class="muted so-teclado">Digite em romaji (watashi vira わたし) ou use o teclado japonês, com ou sem kanji.</p>
        {conferido !== null && (
          <div class={conferido.ok ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
            <p>
              {conferido.ok ? `Isso.${conferido.aviso}` : deNovo ? 'Ainda não. Compare com a certa.' : `${conferido.perto ? 'Quase.' : 'Não é essa.'} Compare com a certa; ela volta no fim para você tentar de novo.`}
            </p>
            <p lang="ja">
              {it.tipo === 'palavra' ? <Furigana texto={it.item.jp} leitura={it.item.kana} /> : <Frase e={it.exemplo} />} <span class="lc-ex-pt">({it.tipo === 'palavra' ? it.item.kana : it.exemplo.kana})</span>
            </p>
            {jeitos.length > 0 && <p class="muted">Também vale: {jeitos.join('; ')}.</p>}
          </div>
        )}
      </div>
      <div class="actions center">
        <button class="primary" disabled={!texto.trim()} onClick={seguir} data-testid="cs-seguir">
          {conferido === null ? 'Conferir' : 'Seguir'} <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/**
 * Uma frase do português para o japonês, digitada (romaji vira kana, ou o teclado japonês), com a
 * mesma correção do Escrever (`conferirFrase`). Usada em Palavras em uso, uma pergunta de cada 3.
 */
export function FraseDigitada({ e, respondida, onResposta }: { e: Exemplo; respondida: boolean; onResposta: (ok: boolean, dada: string) => void }) {
  const [texto, setTexto] = useState('');
  const [aviso, setAviso] = useState('');
  const kana = lerRomaji(texto, (k) => conferirFrase(k, e) !== null);
  const conferir = () => {
    if (respondida || !texto.trim()) return;
    const c = conferirFrase(kana, e);
    // O certo com detalhe (わたしは que pode sair, katakana, partícula como se fala) ganha o aviso.
    setAviso(avisoDasFaladas(c).trim());
    onResposta(c !== null, kana);
  };
  return (
    <div class="cs-uso-digitar">
      <p class="lc-enunciado">{fraseCasual(e) ? 'Escreva em japonês, na forma casual (de amigo, sem です nem ます):' : 'Escreva em japonês:'}</p>
      <p class="cs-montada" data-testid="cs-uso-pt">
        {e.pt}
      </p>
      <input
        class="cs-ditado-campo"
        value={texto}
        disabled={respondida}
        onInput={(ev) => setTexto((ev.target as HTMLInputElement).value)}
        onKeyDown={(ev) => {
          if (ev.key === 'Enter' && !respondida) {
            ev.preventDefault();
            conferir();
          }
        }}
        aria-label="A frase em japonês"
        spellcheck={false}
        autoComplete="off"
        data-testid="cs-uso-texto"
        data-kana={soNoTeste(e.kana)}
      />
      <p class="cs-ditado-kana" lang="ja">
        {texto.trim() ? kana : ' '}
      </p>
      {!respondida && (
        <button class="primary" disabled={!texto.trim()} onClick={conferir} data-testid="cs-conferir">
          Conferir <kbd>Enter</kbd>
        </button>
      )}
      {respondida && aviso && (
        <p class="lc-enunciado" data-testid="cs-uso-aviso">
          {aviso}
        </p>
      )}
    </div>
  );
}
