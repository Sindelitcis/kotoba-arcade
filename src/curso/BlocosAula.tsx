/**
 * Os blocos da unidade que vêm dos exemplos de gramática:
 * - a aula falada: um quadro por vez, o professor na Voz 1 e o exemplo em japonês;
 * - montar frases: as peças embaralhadas de um exemplo, a pessoa põe na ordem;
 * - completar: a frase com uma peça apagada, quatro opções;
 * - formas: transformar o verbo ou o adjetivo (食べる → 食べます), quatro opções em kana;
 * - ditado: a frase só no áudio, a pessoa escreve em kana;
 * - leitura graduada: o texto inteiro e, depois, o shadowing frase por frase.
 * Nada passa sozinho: Enter segue, R repete (docs/ensino.md, "Calma").
 */
import { contador } from './contador';
import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Unidade } from '../content/curso';
import type { QuadroAula } from '../content/curso/aulas';
import { REGRAS } from '../content/curso/regras';
import { Furigana, Misto } from '../core/Furigana';
import { Icone } from '../core/Icone';
import { useSemLegenda } from '../core/LegendaVoz';
import { lerRomaji } from '../core/kana';
import { tocarSequencia } from '../core/sequencia';
import { avisoDasFaladas, certasDa, chegouPerto, completarDa, conferirDitado, type Lacuna } from './exercicios';
import { app, commit } from '../core/app';
import { avaliarPonto, cartaDoPonto } from './motor';
import { confereForma, FORMAS, NOME_DO_TIPO, perguntasDeForma, type PerguntaDeForma } from './formas';
import { exemplosDoPonto, falaDoExemplo, falaEscrita, trechosDoQuadro, type Exemplo, type Leitura } from './exemplos';
import { useTeclado } from './teclado';
import { perguntasDaLeitura } from './partes-novas';
import { juntarPecas, ordensAceitas, pecasDoMontar, SOBRAS_NA_PRATICA } from './prova';
import { dicaDoMontar, erroDaForma, erroDoCompletar, erroDoDitado, erroDoMontar } from '../professor/erros';
import { registrarErro } from '../core/ensino';
import { PorQueErrei } from '../professor/PorQueErrei';
import { soNoTeste } from '../core/teste';

function ExemploNaTela({ e }: { e: Exemplo }) {
  return (
    <p class="ap-exemplo cs-aula-ex">
      <span class="ap-ex-jp" lang="ja">
        <Furigana texto={e.jp} leitura={e.kana} />
      </span>
      <span class="ap-ex-pt">{e.pt}</span>
      {e.nota && <span class="muted"> {e.nota}</span>}
    </p>
  );
}

export function AulaView({ quadros, onFim }: { quadros: readonly QuadroAula[]; onFim: () => void }) {
  const [i, setI] = useState(0);
  const q = quadros[i];
  const ex = q?.ex ? exemplosDoPonto(q.ex)[0] : undefined;
  const tocar = () => {
    if (q) void tocarSequencia(trechosDoQuadro(q.fala, ex));
  };
  useLayoutEffect(tocar, [i]);
  const seguir = () => {
    if (i + 1 < quadros.length) setI(i + 1);
    else onFim();
  };
  useTeclado((tecla) => {
    if (tecla === 'Enter' || tecla === ' ') {
      seguir();
      return true;
    }
    if (tecla.toLowerCase() === 'r') {
      tocar();
      return true;
    }
    if (tecla === 'ArrowLeft' && i > 0) {
      setI(i - 1);
      return true;
    }
    return false;
  });
  if (!q) return null;
  return (
    <div class="koma lc-quadro" data-testid="cs-aula" data-i={i}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          Aula · {i + 1} de {quadros.length}
        </span>
        <p class="lc-linha cs-aula-fala">
          <Misto texto={falaEscrita(q.fala)} />
        </p>
        {q.tela && (
          <p class="cs-aula-tela" lang="ja">
            <Misto texto={q.tela} />
          </p>
        )}
        {ex && <ExemploNaTela e={ex} />}
      </div>
      <div class="actions center">
        <button class="ghost" disabled={i === 0} onClick={() => setI(i - 1)}>
          ← <kbd>←</kbd>
        </button>
        <button onClick={tocar}>
          <Icone nome="volume-2" /> Ouvir <kbd>R</kbd>
        </button>
        <button class="primary" onClick={seguir} data-testid="cs-seguir">
          {i + 1 < quadros.length ? 'Seguir' : 'Fim da aula'} <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/* ───────── Montar frases ───────── */

/**
 * Montar frases: toda peça entra onde a pessoa puser, e a frase só é conferida no fim (Enter). Antes a
 * peça errada não entrava, então a frase sempre terminava certa e montar virava tentativa e erro
 * (auditoria dos 5 pilares, segunda rodada, pilar 4). Vale qualquer ordem certa (`ordensAceitas`); a
 * errada mostra a certa e volta uma vez no fim. Backspace (ou clicar na peça posta) tira a última.
 */
export function MontarView({ exemplos, onFim }: { exemplos: readonly Exemplo[]; onFim: (acertos: number) => void }) {
  const [fila, setFila] = useState<readonly Exemplo[]>(exemplos);
  const [i, setI] = useState(0);
  const e = fila[i];
  const pecas = useMemo(() => (e ? pecasDoMontar(e, Math.random) : []), [e, i]);
  /** Quantas peças a frase tem (as outras sobram). */
  const daFrase = pecas.filter((p) => p.n >= 0).length;
  const [postas, setPostas] = useState<number[]>([]);
  const [conferida, setConferida] = useState<null | { certa: boolean; sobra?: string; dica?: string }>(null);
  const [ultimoErro, setUltimoErro] = useState<ReturnType<typeof erroDoMontar> | null>(null);
  const [acertos, setAcertos] = useState(0);
  const [voltou] = useState(() => new Set<number>());
  const cheia = postas.length === daFrase && daFrase > 0;
  const deVolta = i >= exemplos.length;

  const ouvir = () => {
    if (e && conferida) void tocarSequencia([falaDoExemplo(e)]);
  };

  const por = (k: number) => {
    if (!pecas[k] || conferida || cheia || postas.includes(k)) return;
    setPostas([...postas, k]);
  };

  const tirar = () => {
    if (!conferida && postas.length > 0) setPostas(postas.slice(0, -1));
  };

  const conferir = () => {
    if (!e || !cheia || conferida) return;
    const montada = postas.map((k) => pecas[k]!);
    const certa = ordensAceitas(e).includes(juntarPecas(montada.map((p) => p.t)));
    const sobra = montada.find((p) => p.n < 0)?.t;
    const dica = certa || sobra ? undefined : dicaDoMontar(e, montada.map((p) => p.t));
    setConferida(sobra ? { certa, sobra } : { certa, ...(dica ? { dica } : {}) });
    if (certa && !deVolta) setAcertos((a) => a + 1);
    if (!certa) {
      // A primeira peça fora do lugar vai para a professora (o resto costuma ser o mesmo engano).
      const vaga = montada.findIndex((p, j) => p.n !== j);
      const dada = montada[vaga]!;
      const devia = pecas.find((p) => p.n === vaga)!;
      const erro = erroDoMontar(e, montada.slice(0, vaga).map((p) => p.t).join(''), dada.t, devia.t, { daPeca: dada.n, vaga, total: daFrase }, dica);
      setUltimoErro(erro);
      registrarErro(cartaDoPonto(e.ponto), erro, Date.now());
      // Volta uma vez no fim, para montar de novo depois de ver a certa.
      if (!voltou.has(i) && !deVolta) {
        voltou.add(i);
        setFila((f) => [...f, e]);
      }
    }
    void tocarSequencia([falaDoExemplo(e)]);
  };

  const seguir = () => {
    if (!conferida) return conferir();
    if (i + 1 < fila.length) {
      setI(i + 1);
      setPostas([]);
      setConferida(null);
      setUltimoErro(null);
    } else onFim(acertos);
  };

  useTeclado((tecla) => {
    // Cada peça guarda o seu número: antes os números eram contados só entre as livres e mudavam a
    // cada peça posta, e uma tecla apertada por reflexo punha a peça errada.
    if (/^[1-9]$/.test(tecla)) {
      const k = Number(tecla) - 1;
      if (k < pecas.length && !postas.includes(k)) por(k);
      return true;
    }
    if (tecla === 'Backspace') {
      tirar();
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

  if (!e) return null;
  const montadaJp = postas.map((k) => pecas[k]!);
  return (
    <div class="koma lc-quadro" data-testid="cs-montar" data-i={i}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          Montar frases · {Math.min(i + 1, exemplos.length)} de {exemplos.length}
          {deVolta ? ' · de novo' : ''}
        </span>
        <p class="lc-enunciado">Monte em japonês e confira no fim. {pecas.length - daFrase === SOBRAS_NA_PRATICA ? 'Duas peças sobram.' : pecas.length > daFrase ? 'Uma peça sobra.' : ''}</p>
        <p class="lc-linha cs-montar-pt">“{e.pt}”</p>
        <div class={`cs-montada${conferida && !conferida.certa ? ' errada' : ''}`} lang="ja" data-testid="cs-montada">
          {conferida?.certa ? (
            <Furigana texto={e.jp} leitura={e.kana} />
          ) : (
            montadaJp.map((p, j) => (
              <button
                key={postas[j]}
                class="cs-peca posta"
                disabled={!!conferida || j !== montadaJp.length - 1}
                onClick={tirar}
                aria-label={j === montadaJp.length - 1 && !conferida ? 'tirar esta peça' : undefined}
              >
                <Furigana texto={p.t} leitura={p.kana} />
              </button>
            ))
          )}
          {!conferida && !cheia && <span class="cs-cursor" aria-hidden="true" />}
        </div>
        {!conferida && (
          <div class="cs-pecas" lang="ja">
            {pecas.map((p, k) =>
              postas.includes(k) ? (
                <button key={k} class="cs-peca usada" disabled data-testid="cs-peca-usada" aria-label="peça já posta">
                  <kbd>{k + 1}</kbd> <Furigana texto={p.t} leitura={p.kana} />
                </button>
              ) : (
                <button key={k} class="cs-peca" onClick={() => por(k)} data-testid="cs-peca" data-t={p.t} data-n={soNoTeste(p.n)}>
                  <kbd>{k + 1}</kbd> <Furigana texto={p.t} leitura={p.kana} />
                </button>
              ),
            )}
          </div>
        )}
        {!conferida && postas.length > 0 && (
          <p class="muted so-teclado">
            <kbd>Backspace</kbd> tira a última peça.{cheia ? ' Enter confere.' : ''}
          </p>
        )}
        {conferida && !conferida.certa && (
          <div class="lc-retorno" role="status" data-testid="cs-retorno">
            <p>{conferida.sobra ? <>A peça <span lang="ja">{conferida.sobra}</span> sobrava: ela não entra nesta frase.</> : <>Não é essa a ordem. <span data-testid="cs-montar-dica">{conferida.dica}</span></>}</p>
            <p class="cs-montada-certa" lang="ja" data-testid="cs-montar-certa">
              <Furigana texto={e.jp} leitura={e.kana} />
            </p>
            <p>{deVolta ? 'Ouça e repita em voz alta.' : 'Ouça e repita em voz alta. Ela volta no fim para você montar de novo.'}</p>
          </div>
        )}
        {ultimoErro && <PorQueErrei erro={ultimoErro} />}
        {conferida?.certa && (
          <p class="lc-retorno bom" role="status" data-testid="cs-retorno">
            Isso. Ouça e repita em voz alta.
          </p>
        )}
      </div>
      <div class="actions center">
        <button onClick={ouvir} disabled={!conferida}>
          <Icone nome="volume-2" /> Ouvir <kbd>R</kbd>
        </button>
        {conferida ? (
          <button class="primary" onClick={seguir} data-testid="cs-seguir">
            Seguir <kbd>Enter</kbd>
          </button>
        ) : (
          <button class="primary" disabled={!cheia} onClick={conferir} data-testid="cs-conferir">
            Conferir <kbd>Enter</kbd>
          </button>
        )}
      </div>
    </div>
  );
}

/* ───────── Formas ───────── */

/**
 * Transformar a forma: a palavra numa forma, a pessoa escolhe a outra. Errou: aparece a forma certa
 * escrita, a regra, e a pergunta volta uma vez no fim (como no treino de kana).
 */
export function FormasView({ unidade, pontos, perguntas, onFim }: { unidade: Unidade; pontos: readonly string[]; perguntas?: readonly PerguntaDeForma[]; onFim: (acertos: number) => void }) {
  // `perguntas`: a revisão de hoje já escolhe uma por ponto (hoje.ts, gramaticaDaRevisao).
  const [fila, setFila] = useState(() => (perguntas ? [...perguntas] : perguntasDeForma(unidade, Math.random, 8, pontos, true)));
  const [base] = useState(fila.length);
  const [i, setI] = useState(0);
  const [escolha, setEscolha] = useState<string | null>(null);
  const [acertos, setAcertos] = useState(0);
  const [voltou] = useState(() => new Set<number>());
  const [texto, setTexto] = useState('');
  const q = fila[i];

  const escolher = (o: string) => {
    if (!q || escolha !== null) return;
    setEscolha(o);
    avaliarPonto(app.data.cards, q.ponto, o === q.para.kana, Date.now(), erroDaForma(q, o, unidade.id));
    commit();
    if (o === q.para.kana) setAcertos((a) => a + 1);
    else if (!voltou.has(i)) {
      voltou.add(fila.length);
      setFila((f) => [...f, { ...q, opcoes: [...q.opcoes].reverse() }]);
    }
  };
  // A digitada: o que a pessoa escreveu vira a escolha (a certa em kana, se confere).
  const conferir = () => {
    if (!q || escolha !== null || !texto.trim()) return;
    escolher(confereForma(texto, q) ? q.para.kana : lerRomaji(texto.trim()) || texto.trim());
  };
  const seguir = () => {
    if (escolha === null) return;
    setTexto('');
    if (i + 1 < fila.length) {
      setI(i + 1);
      setEscolha(null);
    } else onFim(acertos);
  };
  useTeclado((tecla) => {
    if (q && !q.digitar && /^[1-4]$/.test(tecla)) {
      const o = q.opcoes[Number(tecla) - 1];
      if (o) escolher(o);
      return true;
    }
    if (tecla === 'Enter' || tecla === ' ') {
      seguir();
      return true;
    }
    return false;
  });

  if (!q) return null;
  const certa = escolha === q.para.kana;
  return (
    <div class="koma lc-quadro" data-testid="cs-formas" data-i={i}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          Formas · {contador(i, fila.length, base)}
        </span>
        <p class="lc-enunciado">
          Passe para a forma <b lang={/[぀-ヿ]/u.test(FORMAS[q.para.forma]) ? 'ja' : 'pt-BR'}>{FORMAS[q.para.forma]}</b>:
        </p>
        <p class="cs-montada" lang="ja">
          <Furigana texto={q.de.jp} leitura={q.de.kana} /> → <span class={`cs-lacuna${escolha === null ? '' : certa ? ' certa' : ' errada'}`}>{escolha === null ? '　' : <Furigana texto={q.para.jp} leitura={q.para.kana} />}</span>
        </p>
        <p class="lc-linha cs-montar-pt">{q.palavra.pt}</p>
        {q.digitar ? (
          <div class="cs-formas-digitar">
            <input
              class="cs-ditado-campo"
              value={texto}
              disabled={escolha !== null}
              onInput={(ev) => setTexto((ev.target as HTMLInputElement).value)}
              onKeyDown={(ev) => {
                if (ev.key === 'Enter' && escolha === null) {
                  ev.preventDefault();
                  conferir();
                }
              }}
              aria-label="A forma, digitada"
              spellcheck={false}
              autoComplete="off"
              data-testid="cs-formas-texto"
              data-certa={soNoTeste(q.para.kana)}
            />
            <p class="cs-ditado-kana" lang="ja">
              {texto.trim() ? lerRomaji(texto.trim()) : ' '}
            </p>
          </div>
        ) : (
        <div class="cs-pecas" lang="ja">
          {q.opcoes.map((o, n) => (
            <button
              key={o}
              class={`cs-peca${escolha !== null && o === q.para.kana ? ' certa' : ''}${escolha === o && !certa ? ' errada' : ''}`}
              disabled={escolha !== null}
              onClick={() => escolher(o)}
              data-testid="cs-opcao"
              data-certa={soNoTeste(o === q.para.kana ? '1' : undefined)}
            >
              <kbd>{n + 1}</kbd> {o}
            </button>
          ))}
        </div>
        )}
        {escolha !== null && (
          <p class={certa ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
            {certa ? 'Isso.' : <>É {q.para.kana} (<Furigana texto={q.de.jp} leitura={q.de.kana} /> é {NOME_DO_TIPO[q.palavra.tipo]}). <Misto texto={q.como} />{voltou.has(i) ? '' : ' Esta volta no fim.'}</>}
          </p>
        )}
        {escolha !== null && !certa && <PorQueErrei erro={erroDaForma(q, escolha, unidade.id)} />}
      </div>
      <div class="actions center">
        {q.digitar && escolha === null ? (
          <button class="primary" disabled={!texto.trim()} onClick={conferir} data-testid="cs-conferir">
            Conferir <kbd>Enter</kbd>
          </button>
        ) : (
          <button class="primary" disabled={escolha === null} onClick={seguir} data-testid="cs-seguir">
            Seguir <kbd>Enter</kbd>
          </button>
        )}
      </div>
    </div>
  );
}

/* ───────── Completar ───────── */

export function CompletarView({ unidade, lacunas: dadas, rotulo = 'Completar', onFim }: { unidade?: Unidade; lacunas?: readonly Lacuna[]; rotulo?: string; onFim: (acertos: number) => void }) {
  const lacunas = useMemo(() => dadas ?? (unidade ? completarDa(unidade, Math.random) : []), [unidade, dadas]);
  const [i, setI] = useState(0);
  const [escolha, setEscolha] = useState<string | null>(null);
  const [acertos, setAcertos] = useState(0);
  const l = lacunas[i];

  const escolher = (o: string) => {
    if (!l || escolha !== null) return;
    setEscolha(o);
    const ok = certasDa(l).includes(o);
    if (ok) setAcertos((a) => a + 1);
    avaliarPonto(app.data.cards, l.exemplo.ponto, ok, Date.now(), erroDoCompletar(l, o));
    commit();
    void tocarSequencia([falaDoExemplo(l.exemplo)]);
  };
  const seguir = () => {
    if (escolha === null) return;
    if (i + 1 < lacunas.length) {
      setI(i + 1);
      setEscolha(null);
    } else onFim(acertos);
  };

  useTeclado((tecla) => {
    if (l && /^[1-4]$/.test(tecla)) {
      const o = l.opcoes[Number(tecla) - 1];
      if (o) escolher(o);
      return true;
    }
    if (tecla === 'Enter' || tecla === ' ') {
      seguir();
      return true;
    }
    if (tecla.toLowerCase() === 'r' && l && escolha !== null) {
      void tocarSequencia([falaDoExemplo(l.exemplo)]);
      return true;
    }
    return false;
  });

  if (!l) return null;
  const certas = certasDa(l);
  const certa = escolha !== null && certas.includes(escolha);
  const pedacos = (ps: readonly { t: string; kana: string }[]) => ps.map((p, k) => <Furigana key={k} texto={p.t} leitura={p.kana} />);
  return (
    <div class="koma lc-quadro" data-testid="cs-completar" data-i={i} data-ponto={l.exemplo.ponto}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          {rotulo} · {i + 1} de {lacunas.length}
        </span>
        <p class="lc-enunciado">{l.porque ? 'Qual partícula dá este sentido?' : 'Qual peça falta?'}</p>
        <p class="cs-montada" lang="ja">
          {pedacos(l.antes)}
          <span class={`cs-lacuna${escolha === null ? '' : certa ? ' certa' : ' errada'}`} data-testid="cs-lacuna">
            {escolha === null ? '　' : <Furigana texto={l.resposta.t} leitura={l.resposta.kana} />}
          </span>
          {pedacos(l.depois)}
          {l.exemplo.jp.slice(-1)}
        </p>
        <p class="lc-linha cs-montar-pt">“{l.exemplo.pt}”</p>
        <div class="cs-pecas" lang="ja">
          {l.opcoes.map((o, n) => (
            <button
              key={o}
              class={`cs-peca${escolha !== null && certas.includes(o) ? ' certa' : ''}${escolha === o && !certa ? ' errada' : ''}`}
              disabled={escolha !== null}
              onClick={() => escolher(o)}
              data-testid="cs-opcao"
              data-t={o}
              data-certa={soNoTeste(certas.includes(o) ? '1' : undefined)}
            >
              <kbd>{n + 1}</kbd> {o}
            </button>
          ))}
        </div>
        {/* Um retorno só: a peça certa e, no erro, a regra do ponto (só dizer a peça não ensina por quê). */}
        {escolha !== null && (
          <div class={certa ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
            <p>{certa ? (l.porque ? `Isso. ${l.porque}` : 'Isso.') : `A peça é ${certas.join(' ou ')}. ${l.porque ? `${l.porque} ` : ''}Ouça a frase inteira e repita.`}</p>
            {!certa && !l.porque && REGRAS[l.exemplo.ponto] && (
              <p class="lc-explica" data-testid="cs-explica-erro" lang="pt">
                <Misto texto={REGRAS[l.exemplo.ponto]!.regra} />
              </p>
            )}
          </div>
        )}
        {escolha !== null && !certa && <PorQueErrei erro={erroDoCompletar(l, escolha)} />}
      </div>
      <div class="actions center">
        <button class="primary" disabled={escolha === null} onClick={seguir} data-testid="cs-seguir">
          Seguir <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/* ───────── Ditado ───────── */

export function DitadoView({ exemplos, onFim }: { exemplos: readonly Exemplo[]; onFim: (acertos: number) => void }) {
  // A frase errada volta uma vez no fim, depois das outras: a pessoa já viu a certa e tenta de novo.
  const [fila, setFila] = useState<number[]>(() => exemplos.map((_, n) => n));
  const [i, setI] = useState(0);
  const [texto, setTexto] = useState('');
  const [conferido, setConferido] = useState<boolean | null>(null);
  const [aviso, setAviso] = useState('');
  const [perto, setPerto] = useState(false);
  const [acertos, setAcertos] = useState(0);
  const campo = useRef<HTMLInputElement>(null);
  const e = exemplos[fila[i] ?? -1];
  const deNovo = fila.indexOf(fila[i] ?? -1) < i;
  useSemLegenda(conferido === null);
  const ouvir = () => {
    if (e) void tocarSequencia([falaDoExemplo(e)]);
  };
  useLayoutEffect(() => {
    ouvir();
    campo.current?.focus();
  }, [i]);

  const kana = lerRomaji(texto);
  const conferir = () => {
    if (!e || conferido !== null || !texto.trim()) return;
    // Do romaji, a leitura que confere (kinen pode ser きんえん): o Hepburn e o teclado japonês valem.
    const dada = lerRomaji(texto, (k) => conferirDitado(k, e) !== null);
    const c = conferirDitado(dada, e);
    const ok = c !== null;
    setConferido(ok);
    setAviso(avisoDasFaladas(c));
    setPerto(!ok && chegouPerto(dada, [e.kana, e.jp]));
    // Só a primeira tentativa conta na nota; a segunda é para fixar.
    if (ok && !deNovo) setAcertos((a) => a + 1);
    if (!ok && !deNovo) setFila((f) => [...f, f[i]!]);
    if (!ok && !deNovo) registrarErro(cartaDoPonto(e.ponto), erroDoDitado(e, dada), Date.now());
  };
  const seguir = () => {
    if (conferido === null) return conferir();
    if (i + 1 < fila.length) {
      setI(i + 1);
      setTexto('');
      setConferido(null);
    } else onFim(acertos);
  };

  useTeclado((tecla, ev) => {
    if (tecla === 'Enter') {
      seguir();
      return true;
    }
    // No campo, as letras são do ditado; o R repete o áudio fora dele ou depois de conferir.
    if (tecla.toLowerCase() === 'r' && (conferido !== null || ev.target !== campo.current)) {
      ouvir();
      return true;
    }
    return false;
  });

  if (!e) return null;
  return (
    <div class="koma lc-quadro" data-testid="cs-ditado" data-i={i} data-de-novo={deNovo ? 'sim' : undefined}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          Ditado · {contador(i, fila.length, exemplos.length)}
        </span>
        <p class="lc-enunciado">Ouça e escreva a frase. Digite em romaji (watashi vira わたし) ou use o teclado japonês, com ou sem kanji.</p>
        <input
          ref={campo}
          class="cs-ditado-campo"
          value={texto}
          disabled={conferido !== null}
          onInput={(ev) => setTexto((ev.target as HTMLInputElement).value)}
          onKeyDown={(ev) => {
            // O teclado do curso deixa o Enter do campo para o campo: aqui ele confere.
            if (ev.key === 'Enter' && !ev.isComposing) {
              ev.preventDefault();
              seguir();
            }
          }}
          aria-label="Sua frase"
          autocomplete="off"
          spellcheck={false}
          data-testid="cs-ditado-campo"
        />
        <p class="cs-ditado-kana" lang="ja" data-testid="cs-ditado-kana">
          {kana || ' '}
        </p>
        {conferido !== null && (
          <>
            <p class={conferido ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
              {conferido
                ? `Isso, igual ao áudio.${aviso}`
                : deNovo
                  ? 'Ainda não. Compare com a frase certa e ouça de novo.'
                  : `${perto ? 'Quase.' : 'Não é essa a frase.'} Compare com a frase certa e ouça de novo. Ela volta no fim para você tentar outra vez.`}
            </p>
            <ExemploNaTela e={e} />
            <p class="cs-ditado-kana certa" lang="ja">
              {e.kana}
            </p>
          </>
        )}
      </div>
      <div class="actions center">
        <button onClick={ouvir}>
          <Icone nome="volume-2" /> Ouvir <kbd>R</kbd>
        </button>
        <button class="primary" disabled={!texto.trim()} onClick={seguir} data-testid="cs-seguir">
          {conferido === null ? 'Conferir' : 'Seguir'} <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/* ───────── Leitura graduada e shadowing ───────── */

/** Shadowing: a frase, uma pausa para falar junto e a frase de novo. */
export const trechosDoShadowing = (e: Exemplo) => [falaDoExemplo(e), { tipo: 'pausa' as const, vezes: 1.5 }, falaDoExemplo(e)];

export function LeituraView({ leitura, onFim }: { leitura: Leitura; onFim: () => void }) {
  const [fase, setFase] = useState<'ler' | 'perguntas' | 'shadowing'>('ler');
  const [i, setI] = useState(0);
  const [traducao, setTraducao] = useState(false);
  // As perguntas do texto vêm antes da tradução: com ela na tela, elas não mediriam a leitura.
  const perguntas = useMemo(() => perguntasDaLeitura(leitura, Math.random), [leitura]);
  const [respondeu, setRespondeu] = useState(perguntas.length === 0);
  const [pi, setPi] = useState(0);
  const [escolha, setEscolha] = useState<string | null>(null);
  // A frase escolhida pelas setas, na leitura: antes ouvir uma frase sozinha pedia o mouse.
  const [marcada, setMarcada] = useState(-1);
  const frases = leitura.frases;
  const e = frases[i];

  const ouvirTudo = () => void tocarSequencia(frases.flatMap((f, k) => (k === 0 ? [falaDoExemplo(f)] : [{ tipo: 'pausa' as const, vezes: 0.5 }, falaDoExemplo(f)])));
  const ouvirFrase = () => {
    if (e) void tocarSequencia(trechosDoShadowing(e));
  };
  useLayoutEffect(() => {
    if (fase === 'shadowing') ouvirFrase();
  }, [fase, i]);

  const seguir = () => {
    if (fase === 'ler' && !respondeu) setFase('perguntas');
    else if (fase === 'ler') {
      setFase('shadowing');
      setI(0);
    } else if (fase === 'perguntas') {
      if (escolha === null) return;
      setEscolha(null);
      if (pi + 1 < perguntas.length) setPi(pi + 1);
      else {
        setRespondeu(true);
        setFase('ler');
      }
    } else if (i + 1 < frases.length) setI(i + 1);
    else onFim();
  };

  useTeclado((tecla) => {
    if (fase === 'ler' && (tecla === 'ArrowDown' || tecla === 'ArrowUp')) {
      const n = tecla === 'ArrowDown' ? Math.min(frases.length - 1, marcada + 1) : Math.max(0, marcada - 1);
      setMarcada(n);
      const f = frases[n];
      if (f) void tocarSequencia([falaDoExemplo(f)]);
      return true;
    }
    if (tecla === 'Enter' || tecla === ' ') {
      seguir();
      return true;
    }
    if (tecla.toLowerCase() === 'r') {
      if (fase === 'ler') ouvirTudo();
      else ouvirFrase();
      return true;
    }
    if (tecla.toLowerCase() === 't' && respondeu) {
      setTraducao((t) => !t);
      return true;
    }
    if (fase === 'perguntas' && escolha === null && /^[1-4]$/.test(tecla)) {
      const o = perguntas[pi]?.opcoes[Number(tecla) - 1];
      if (o) setEscolha(o);
      return true;
    }
    return false;
  });

  const pq = perguntas[pi];
  if (fase === 'perguntas' && pq)
    return (
      <div class="koma lc-quadro" data-testid="cs-leitura-pergunta" data-i={pi}>
        <div class="lc-conteudo">
          <span class="gr-tag">
            Leitura · pergunta {pi + 1} de {perguntas.length}
          </span>
          <div class="cs-leitura-texto" lang="ja">
            {frases.map((f) => (
              <p key={f.jp} class={`cs-leitura-frase${escolha !== null && f === pq.frase ? ' marcada' : ''}`}>
                <Furigana texto={f.jp} leitura={f.kana} />
              </p>
            ))}
          </div>
          <p class="lc-enunciado">Qual destas frases o texto diz?</p>
          <div class="cs-pecas">
            {pq.opcoes.map((o, n) => (
              <button
                key={o}
                class={`cs-peca${escolha !== null && o === pq.certa ? ' certa' : ''}${escolha === o && o !== pq.certa ? ' errada' : ''}`}
                disabled={escolha !== null}
                onClick={() => setEscolha(o)}
                data-testid="cs-opcao"
                data-certa={soNoTeste(o === pq.certa ? '1' : undefined)}
              >
                <kbd>{n + 1}</kbd> {o}
              </button>
            ))}
          </div>
          {escolha !== null && (
            <p class={escolha === pq.certa ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
              {escolha === pq.certa ? 'Isso.' : `O texto diz: ${pq.certa}`} <span lang="ja">{pq.frase.jp}</span>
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

  if (fase === 'ler')
    return (
      <div class="koma lc-quadro" data-testid="cs-leitura">
        <div class="lc-conteudo">
          <span class="gr-tag">Leitura</span>
          <h3 class="cs-leitura-titulo">{leitura.titulo}</h3>
          <p class="lc-enunciado">Leia o texto. Para ouvir uma frase, clique nela ou use as setas ↑ e ↓.</p>
          <div class="cs-leitura-texto" lang="ja">
            {frases.map((f, k) => (
              <button
                key={f.jp}
                class={`cs-leitura-frase${k === marcada ? ' marcada' : ''}`}
                data-testid="cs-leitura-frase"
                aria-current={k === marcada ? 'true' : undefined}
                onClick={() => {
                  setMarcada(k);
                  void tocarSequencia([falaDoExemplo(f)]);
                }}
              >
                <Furigana texto={f.jp} leitura={f.kana} />
                {traducao && (
                  <span class="cs-leitura-pt" lang="pt-BR">
                    {f.pt}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
        <div class="actions center">
          {respondeu && (
            <button onClick={() => setTraducao(!traducao)} data-testid="cs-traducao">
              {traducao ? 'Esconder a tradução' : 'Ver a tradução'} <kbd>T</kbd>
            </button>
          )}
          <button onClick={ouvirTudo}>
            <Icone nome="volume-2" /> Ouvir tudo <kbd>R</kbd>
          </button>
          <button class="primary" onClick={seguir} data-testid="cs-seguir">
            {respondeu ? 'Shadowing' : 'Perguntas'} <kbd>Enter</kbd>
          </button>
        </div>
      </div>
    );

  if (!e) return null;
  return (
    <div class="koma lc-quadro" data-testid="cs-shadowing" data-i={i}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          Shadowing · {i + 1} de {frases.length}
        </span>
        <p class="lc-enunciado">Ouça e fale junto, logo atrás da voz. Na pausa, repita sozinho.</p>
        <ExemploNaTela e={e} />
      </div>
      <div class="actions center">
        <button onClick={ouvirFrase}>
          <Icone nome="volume-2" /> Ouvir de novo <kbd>R</kbd>
        </button>
        <button class="primary" onClick={seguir} data-testid="cs-seguir">
          {i + 1 < frases.length ? 'Próxima frase' : 'Fim da leitura'} <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}
