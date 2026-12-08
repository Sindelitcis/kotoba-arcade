/**
 * A prova de fim de unidade e o nivelamento, na tela (a lógica está em prova.ts).
 *
 * Prova: uma questão por vez, sem dizer se acertou até o fim (como numa prova de verdade). Quase
 * todas têm quatro alternativas; as de produção pedem para digitar a palavra em kana ou montar a
 * frase com as peças. Dá para voltar e trocar a resposta. No fim, a nota de cada seção, o que errou
 * (com o que a alternativa marcada é) e, se não passou, o porquê, os cartões do que errou e a
 * prática disso antes de outra prova. Três reprovações no mesmo dia: a próxima fica para amanhã.
 *
 * Nivelamento: seis questões por unidade, com "Não sei". Passou na unidade (5 de 6, com as de
 * gramática), ela conta como feita e a seguinte é testada; a cada 4 puladas, uma checagem de 12
 * questões delas. Não passou, o curso começa nela.
 */
import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { jlptDo, NomeDaUnidade, nomeDaUnidade, oQueAbre, seguinteDe, type Unidade } from '../content/curso';
import { app, commit, cursoAberto, cursoSave } from '../core/app';
import { Apresentacao } from '../core/Apresentacao';
import { avaliar, foiApresentado, notaDaPratica } from '../core/ensino';
import { Furigana, Misto } from '../core/Furigana';
import { lerRomaji } from '../core/kana';
import { MODELOS, TAREFAS } from '../content/curso/tarefas';
import { REGRAS } from '../content/curso/regras';
import { seededRng } from '../core/rng';
import { cartoesParaRever } from './rever';
import { abrirImpresso } from './Impresso';
import { MOEDAS_PROVA, XP_PROVA } from '../jornada/andamento';
import { avaliarPonto, concluiuBlocos, ondeContinuar, palavraDoCurso, registrarProva, venceu } from './motor';
import { pontoDaPeca } from './exercicios';
import { FORMAS } from './formas';
import {
  acertou,
  CHECAGEM_A_CADA,
  corrigir,
  deForma,
  deFrase,
  deItem,
  deProducao,
  digitada,
  errosParaVoltar,
  explicarErro,
  juntarPecas,
  kanjiContam,
  leiturasCertas,
  MINIMOS_JLPT,
  montarProva,
  planoDaProva,
  planoParaImprimir,
  NIVEL_PARA_PASSAR,
  NOME_SECAO,
  NOTA_MINIMA,
  NOTA_MINIMA_DIRETA,
  notaJlpt,
  novaSemente,
  passariaNoJlpt,
  passouNaChecagem,
  passouNoNivelamento,
  leiturasDasQuestoes,
  podeNivelarHoje,
  praticaDosErros,
  provaDoCodigo,
  enunciadoJlpt,
  questoesDaChecagem,
  questoesDeNivelamento,
  deOuvir,
  SECOES,
  SIMULADO,
  UNIDADES_DO_NIVELAMENTO,
  type Prova,
  type Questao,
  type Resultado,
  type Secao,
} from './prova';
import { falasDaQuestao, FraseDaQuestao, OpcaoDeFrase, OpcoesDeHatsuwa } from './QuestaoFrase';
import { tocarSequencia } from '../core/sequencia';
import { falaDoExemplo, montarLinha } from './exemplos';
import { falaDaPalavra } from './cartoes';
import { Icone } from '../core/Icone';
import { useSemLegenda } from '../core/LegendaVoz';
import { useTeclado } from './teclado';
import { classeDaOpcao } from './opcao';
import { erroDaQuestao, registrarErrosDeFrase } from '../professor/erros';
import { anotarProva, ensureDiarioSave } from '../professor/diario';
import { PlanoDaProva, PorQueErrei } from '../professor/PorQueErrei';
import { marcarComoSabida as marcarSabida } from './sabida';
import { diaDe, abrirProva, devePratica, ensureTentativas, esperaAmanha, fecharProva, guardarAndamento, praticou, provaEmAndamento, registrarAprovacao, registrarReprova } from './tentativas';

const pct = (n: number) => `${Math.round(n * 100)}%`;
const tentativas = () => ensureTentativas(app.data.games);

/** O que aparece em destaque na questão. Na de leitura, sem furigana: a leitura é a pergunta. */
export function Destaque({ q }: { q: Questao }) {
  if (deFrase(q)) return <FraseDaQuestao q={q} />;
  if (deForma(q))
    return (
      <>
        <p class="cs-montada" lang="ja" data-testid="pv-forma">
          <Furigana texto={q.forma.de.jp} leitura={q.forma.de.kana} /> → <span class="cs-lacuna">{'　'}</span>
        </p>
        <p class="muted">
          Forma pedida: <span lang="ja">{FORMAS[q.forma.para.forma]}</span> · {q.forma.palavra.pt}
        </p>
      </>
    );
  if (deProducao(q)) return q.tipo === 'montar' && q.frase ? <p class="lc-linha cs-montar-pt">“{q.frase.pt}”</p> : null;
  if (q.tipo === 'palavra') return null;
  return (
    <div class="lc-grande cs-pergunta-jp" lang="ja">
      {q.tipo === 'leitura' ? q.item.jp : q.tipo === 'hyouki' ? q.item.kana : <Furigana texto={q.item.jp} leitura={q.item.kana} />}
    </div>
  );
}

/** O enunciado do JLPT (em kana, como no N5 e no N4), com a tradução embaixo; só no simulado. */
export function EnunciadoJlpt({ q }: { q: Questao }) {
  const e = enunciadoJlpt(q);
  if (!e) return null;
  return (
    <div class="pv-jlpt" data-testid="pv-jlpt">
      <p lang="ja">{e.jp}</p>
      <p class="muted">{e.pt}</p>
    </div>
  );
}

export function TextoOpcao({ q, o }: { q: Questao; o: string }) {
  if (deFrase(q)) return <OpcaoDeFrase q={q} o={o} />;
  if (deForma(q) || deProducao(q)) return <span lang="ja">{o}</span>;
  if (q.tipo === 'palavra') {
    const p = palavraDoCurso(o);
    return <span lang="ja">{p ? <Furigana texto={o} leitura={p.kana} /> : o}</span>;
  }
  return <span lang={q.tipo === 'leitura' || q.tipo === 'hyouki' ? 'ja' : undefined}>{o}</span>;
}

/** A resposta certa, escrita por inteiro, para o resultado. */
function RespostaCerta({ q }: { q: Questao }) {
  if (deProducao(q)) {
    if (q.alvo)
      return (
        <span lang="ja">
          <Furigana texto={q.alvo.jp} leitura={q.alvo.kana} /> ({q.alvo.kana}) = {q.alvo.certa}
        </span>
      );
    return (
      <span lang="ja">
        <Furigana texto={q.frase!.jp} leitura={q.frase!.kana} />
      </span>
    );
  }
  if (deForma(q))
    return (
      <span lang="ja">
        <Furigana texto={q.forma.para.jp} leitura={q.forma.para.kana} />
      </span>
    );
  return <TextoOpcao q={q} o={q.certa} />;
}

/** O ponto de gramática da questão, para reabrir o cartão e dar a nota dele. */
function pontoDa(q: Questao): string | undefined {
  if (deForma(q)) return q.forma.ponto;
  if (deProducao(q)) return q.frase?.ponto;
  if (deFrase(q) && q.tipo === 'completar') return pontoDaPeca(q.certa, q.frase.unidade.ordem) ?? q.frase.ponto;
  return undefined;
}

/**
 * Onde a pessoa responde: as alternativas, o campo de digitar (romaji vira kana, como no ditado) ou
 * as peças do montar. `valor` é a resposta atual; `onResposta` recebe a nova (ou `undefined`).
 */
function Resposta({ q, valor, onResposta, testid, mostrarCerta, onEnter }: { q: Questao; valor: string | undefined; onResposta: (r: string | undefined) => void; testid: string; mostrarCerta?: boolean; onEnter?: () => void }) {
  const [texto, setTexto] = useState('');
  const [postas, setPostas] = useState<number[]>([]);
  const campo = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    setTexto('');
    setPostas([]);
    campo.current?.focus();
  }, [q]);
  if (digitada(q)) {
    const kana = lerRomaji(texto);
    return (
      <>
        <input
          ref={campo}
          class="cs-ditado-campo"
          value={texto}
          onInput={(ev) => {
            const t = (ev.target as HTMLInputElement).value;
            setTexto(t);
            // Do romaji, a leitura que a correção aceita, se houver (kinen pode ser きんえん).
            const k = lerRomaji(t, (x) => acertou(q, x)).trim();
            onResposta(k ? k : undefined);
          }}
          onKeyDown={(ev) => {
            // Na prática do que errou, o Enter do campo confere (o teclado do curso deixa o Enter dele para ele).
            if (onEnter && ev.key === 'Enter' && !ev.isComposing) {
              ev.preventDefault();
              onEnter();
            }
          }}
          aria-label="Sua resposta em kana"
          autocomplete="off"
          spellcheck={false}
          data-testid={`${testid}-campo`}
        />
        <p class="cs-ditado-kana" lang="ja" data-testid={`${testid}-kana`}>
          {kana || valor || ' '}
        </p>
        <p class="muted">Digite em romaji (mizu vira みず) ou use o teclado japonês.</p>
      </>
    );
  }
  if (deProducao(q) && q.pecas) {
    const pecas = q.pecas;
    const atualizar = (novas: number[]) => {
      setPostas(novas);
      onResposta(novas.length > 0 ? juntarPecas(novas.map((k) => pecas[k]!.t)) : undefined);
    };
    return (
      <>
        <div class="cs-montada" lang="ja" data-testid={`${testid}-montada`}>
          {postas.map((k) => (
            <span key={k} class="cs-peca posta">
              <Furigana texto={pecas[k]!.t} leitura={pecas[k]!.kana} />
            </span>
          ))}
          <span class="cs-cursor" aria-hidden="true" />
        </div>
        <div class="cs-pecas" lang="ja">
          {pecas.map((p, k) => (
            <button key={k} class={`cs-peca${postas.includes(k) ? ' usada' : ''}`} disabled={postas.includes(k)} onClick={() => atualizar([...postas, k])} data-testid={`${testid}-peca`} data-t={p.t}>
              <kbd>{k + 1}</kbd> <Furigana texto={p.t} leitura={p.kana} />
            </button>
          ))}
        </div>
        <button class="ghost" disabled={postas.length === 0} onClick={() => atualizar(postas.slice(0, -1))} data-testid={`${testid}-desfazer`}>
          Tirar a última peça
        </button>
      </>
    );
  }
  if (q.tipo === 'hatsuwa' && q.faladasDasOpcoes) return <OpcoesDeHatsuwa q={q} valor={valor} onResposta={onResposta} testid={testid} mostrarCerta={mostrarCerta} />;
  return (
    <div class="lc-opcoes">
      {q.opcoes.map((o, n) => (
        <button
          key={o}
          class={`lc-opcao${classeDaOpcao(o)}${valor === o ? ' escolhida' : ''}${mostrarCerta && o === q.certa ? ' certa' : ''}`}
          aria-pressed={valor === o}
          onClick={() => onResposta(o)}
          data-testid={`${testid}-opcao`}
          data-certa={o === q.certa ? '1' : undefined}
        >
          <kbd>{n + 1}</kbd> <TextoOpcao q={q} o={o} />
        </button>
      ))}
    </div>
  );
}

/** Tecla para a resposta: os números escolhem a alternativa (fora do campo de digitar). */
function teclaDaResposta(q: Questao, tecla: string, ev: KeyboardEvent, onResposta: (r: string | undefined) => void): boolean {
  if (ev.target instanceof HTMLInputElement) return false;
  if (deProducao(q) || !/^[1-9]$/.test(tecla)) return false;
  const o = q.opcoes[Number(tecla) - 1];
  if (o !== undefined) onResposta(o);
  return true;
}

function ouvirQuestao(q: Questao | undefined): void {
  if (!q) return;
  if (deOuvir(q)) void tocarSequencia(falasDaQuestao(q));
  if (deProducao(q) && q.tipo === 'ditado' && q.alvo) void tocarSequencia([{ tipo: 'jp', fala: falaDaPalavra(q.alvo) }]);
}
const temAudio = (q: Questao | undefined) => !!q && (deOuvir(q) || q.tipo === 'ditado');

/* ───────── Prova ───────── */

export function ProvaTela({ unidade, onSair }: { unidade: Unidade; onSair: () => void }) {
  const [semente, setSemente] = useState(() => novaSemente());
  // A prova aberta e não entregue volta igual, com as respostas: sair no meio não sorteia outra.
  const [aberta] = useState(() => provaEmAndamento(tentativas(), unidade.id));
  const [codigoAberto, setCodigoAberto] = useState(() => aberta?.codigo ?? null);
  // Na tela, a revisão pega o mais fraco e a prova volta ao que errou da última vez; isso vai no
  // código (o gabarito dele só abre depois de entregar).
  const prova = useMemo(
    () => (codigoAberto && provaDoCodigo(codigoAberto)) || montarProva(unidade, semente, planoDaProva(unidade, { cards: app.data.cards, now: Date.now(), reaproveitar: tentativas()[unidade.id]?.errados, semKanji: cursoSave().semKanji })),
    [unidade, semente, codigoAberto],
  );
  const [fase, setFase] = useState<'inicio' | 'questoes' | 'resultado' | 'rever' | 'praticar'>('inicio');
  const [i, setI] = useState(() => Math.min(aberta?.i ?? 0, prova.questoes.length - 1));
  const [respostas, setRespostas] = useState<(string | undefined)[]>(() => (aberta?.respostas ?? []).map((r) => r ?? undefined));
  const [tempos, setTempos] = useState<(number | undefined)[]>([]);
  const abertaEm = useRef(Date.now());
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [jaAprovada, setJaAprovada] = useState(false);
  const q = prova.questoes[i];
  const seguinte = seguinteDe(unidade);
  const direta = !unidade.revisao && !concluiuBlocos(cursoSave(), unidade.id) && !venceu(cursoSave(), unidade.id);
  const amanha = esperaAmanha(tentativas(), unidade.id, Date.now());
  const pratica = devePratica(tentativas(), unidade.id);

  const comecar = () => {
    if (amanha || pratica) return;
    const ja = provaEmAndamento(tentativas(), unidade.id)?.codigo === prova.codigo;
    if (!ja) {
      setRespostas([]);
      setI(0);
    }
    setTempos([]);
    setResultado(null);
    abrirProva(tentativas(), unidade.id, prova.codigo);
    commit();
    setFase('questoes');
  };

  useLayoutEffect(() => {
    abertaEm.current = Date.now();
  }, [i, fase]);

  const responder = (r: string | undefined) => {
    const novas = respostas.slice();
    novas[i] = r;
    setRespostas(novas);
    guardarAndamento(tentativas(), unidade.id, novas, i);
    commit();
  };

  const irPara = (n: number) => {
    setI(n);
    guardarAndamento(tentativas(), unidade.id, respostas, n);
    commit();
  };

  const entregar = (tempo: (number | undefined)[]) => {
    const agora = Date.now();
    const res = corrigir(prova, respostas, { direta });
    const antes = venceu(cursoSave(), unidade.id);
    setJaAprovada(antes);
    // A primeira aprovação dá moeda e XP, como as partes (antes passar na prova não dava nada).
    if (res.aprovada && !antes) {
      app.data.profile.coins += MOEDAS_PROVA;
      app.data.profile.xp += XP_PROVA;
    }
    const cards = app.data.cards;
    // Prova direta aprovada: a unidade vale como sabida, e só depois as respostas contam. Antes a
    // conta vinha primeiro, e nada dela contava (nada estava apresentado ainda). Os kanji só entram
    // com 75% das leituras certas.
    if (res.aprovada && direta) marcarSabida(cursoSave(), cards, unidade, kanjiContam(unidade, leiturasCertas(prova, respostas)), agora);
    // Cada resposta conta na memória, como uma revisão (só do que já foi apresentado). Digitar vale
    // mais que escolher; errar a gramática reabre o cartão do ponto.
    prova.questoes.forEach((x, n) => {
      const certa = acertou(x, respostas[n]);
      const carta = deItem(x) ? x.item.carta : deProducao(x) && x.alvo ? x.alvo.carta : null;
      if (carta && foiApresentado(cards, carta)) avaliar(cards, carta, digitada(x) ? notaDaPratica(certa, tempo[n], 'digitado') : { correct: certa }, agora, certa ? undefined : erroDaQuestao(x, respostas[n], unidade.id));
      const ponto = pontoDa(x);
      if (ponto) avaliarPonto(cards, ponto, certa, agora);
    });
    fecharProva(tentativas(), unidade.id);
    if (res.aprovada) registrarAprovacao(tentativas(), unidade.id);
    else if (!antes) registrarReprova(tentativas(), unidade.id, errosParaVoltar(res), agora);
    registrarErrosDeFrase(prova.questoes, respostas, unidade.id, agora);
    registrarProva(cursoSave(), unidade.id, res.nota, res.aprovada);
    anotarProva(ensureDiarioSave(app.data.games, agora), unidade.id, res, agora);
    commit();
    setResultado(res);
    setFase('resultado');
  };

  const proxima = () => {
    if (!q || respostas[i] === undefined) return;
    const t = tempos.slice();
    if (digitada(q) && t[i] === undefined) {
      t[i] = Date.now() - abertaEm.current;
      setTempos(t);
    }
    if (i + 1 < prova.questoes.length) irPara(i + 1);
    else entregar(t);
  };

  const novaProva = () => {
    setCodigoAberto(null);
    setRespostas([]);
    setI(0);
    setSemente(novaSemente());
    setFase('inicio');
  };

  // A escuta e o ditado tocam sozinhos ao abrir a questão (e de novo com R); o texto nunca aparece.
  useSemLegenda(fase === 'questoes' && temAudio(q));
  useLayoutEffect(() => {
    if (fase === 'questoes') ouvirQuestao(q);
  }, [fase, i]);

  const cartoesDoErro = () => cartoesParaRever(resultado?.erradas ?? []);
  const depoisDeRever = () => (devePratica(tentativas(), unidade.id) ? setFase('praticar') : novaProva());
  const rever = () => (cartoesDoErro().length > 0 ? setFase('rever') : depoisDeRever());

  const irParaSeguinte = () => {
    if (seguinte) cursoAberto.value = { unidade: seguinte.id, bloco: ondeContinuar(cursoSave(), seguinte) };
    else onSair();
  };

  useTeclado((tecla, ev) => {
    if (fase === 'rever' || fase === 'praticar') return false;
    if (tecla === 'Escape') {
      onSair();
      return true;
    }
    if (fase === 'inicio' && (tecla === 'Enter' || tecla === ' ')) {
      if (amanha) onSair();
      else if (pratica) setFase('praticar');
      else comecar();
      return true;
    }
    if (fase === 'questoes' && q) {
      if (teclaDaResposta(q, tecla, ev, responder)) return true;
      if (tecla === 'Enter') {
        proxima();
        return true;
      }
      if (ev.target instanceof HTMLInputElement) return false;
      if (tecla === ' ') {
        proxima();
        return true;
      }
      if (tecla === 'ArrowLeft' && i > 0) {
        irPara(i - 1);
        return true;
      }
      if (tecla.toLowerCase() === 'r') {
        ouvirQuestao(q);
        return true;
      }
    }
    if (fase === 'resultado' && resultado && (tecla === 'Enter' || tecla === ' ')) {
      if (resultado.aprovada) irParaSeguinte();
      else rever();
      return true;
    }
    return false;
  });

  if (fase === 'rever' && resultado) {
    const cartoes = cartoesDoErro();
    if (cartoes.length > 0) return <Apresentacao itens={cartoes} modo="de-novo" onFim={depoisDeRever} fim={pratica ? 'Praticar o que errei' : 'Fazer outra prova'} />;
  }

  if (fase === 'praticar')
    return (
      <PraticaDosErros
        unidade={unidade}
        chaves={tentativas()[unidade.id]?.errados ?? []}
        onFim={() => {
          praticou(tentativas(), unidade.id);
          commit();
          novaProva();
        }}
        onSair={onSair}
      />
    );

  if (fase === 'inicio') {
    const corte = direta ? NOTA_MINIMA_DIRETA : NOTA_MINIMA;
    const deEscolher = prova.questoes.filter((x) => !deProducao(x)).length;
    return (
      <div class="koma lc-quadro" data-testid="pv-inicio" data-codigo={prova.codigo}>
        <div class="lc-conteudo">
          <span class="gr-tag">Prova da {nomeDaUnidade(unidade)}</span>
          <h2 class="cs-titulo">{unidade.revisao ? `Simulado do ${unidade.nivel}` : unidade.titulo}</h2>
          <p class="lc-linha">
            {!unidade.revisao && 'Palavras e kanji da unidade, gramática, frases para entender só ouvindo e um pouco de escrever e montar. '}
            {unidade.revisao && `No formato do JLPT ${jlptDo(unidade.nivel)}, em partes: ${(Object.keys(SIMULADO) as Secao[]).map((s) => NOME_SECAO[s].split(' · ')[0]!.toLowerCase()).join(', ')}. Sem tempo marcado. `}
            {prova.questoes.length} questões, {deEscolher} delas com quatro alternativas. Passa com {pct(corte)} ({Math.ceil(prova.questoes.length * corte - 1e-9)} acertos)
            {unidade.revisao ? ' e pelo menos 60% em cada parte' : ' e pelo menos 2 de cada 3 na gramática, na escuta e na produção'}, e então {oQueAbre(unidade)}.
          </p>
          {direta && (
            <p class="lc-linha" data-testid="pv-direta">
              Você ainda não fez as partes desta unidade: a prova cobra tudo o que ela ensina e pede {pct(NOTA_MINIMA_DIRETA)}. Passando, a unidade conta como feita, e as palavras e a gramática dela entram na
              revisão diária (os kanji, se acertar pelo menos 3 de cada 4 leituras).
            </p>
          )}
          {amanha ? (
            <p class="lc-linha" data-testid="pv-amanha">
              Hoje já foram três tentativas desta prova. A próxima abre amanhã: com a cabeça descansada, a prova mede melhor o que você sabe. Até lá, a revisão e as partes da unidade ajudam a firmar.
            </p>
          ) : pratica ? (
            <p class="lc-linha" data-testid="pv-praticar-antes">
              Antes da próxima tentativa, vamos praticar o que ficou errado na última: cada coisa até acertar uma vez. A prova seguinte volta a parte disso, de outro jeito.
            </p>
          ) : codigoAberto ? (
            <p class="lc-linha" data-testid="pv-retomar">
              Esta prova ficou pela metade: ela continua de onde você parou, com as respostas que já deu. Uma prova nova só vem depois de entregar esta.
            </p>
          ) : (
            <p class="lc-linha">O resultado só aparece no fim. Dá para voltar e trocar uma resposta antes de entregar, e sair no meio guarda tudo para continuar depois.</p>
          )}
          <p class="muted">Prefere treinar no papel? A folha impressa é outra prova, com gabarito próprio. Ela serve de treino; para liberar a unidade, a prova é a daqui.</p>
        </div>
        <div class="actions center">
          <button class="ghost" onClick={onSair}>
            Agora não <kbd>Esc</kbd>
          </button>
          <button onClick={() => abrirImpresso({ tipo: 'prova', codigo: montarProva(unidade, novaSemente(), planoParaImprimir(planoDaProva(unidade, { cards: app.data.cards, now: Date.now(), semKanji: cursoSave().semKanji }))).codigo })} data-testid="pv-imprimir">
            Imprimir uma prova para treinar
          </button>
          {!amanha && pratica && (
            <button class="primary" onClick={() => setFase('praticar')} data-testid="pv-praticar">
              Praticar o que errei <kbd>Enter</kbd>
            </button>
          )}
          {!amanha && !pratica && (
            <button class="primary" onClick={comecar} data-testid="pv-comecar">
              {codigoAberto ? 'Continuar' : 'Começar'} <kbd>Enter</kbd>
            </button>
          )}
        </div>
      </div>
    );
  }

  if (fase === 'resultado' && resultado)
    return (
      <div class="koma lc-quadro" data-testid="pv-resultado" data-aprovada={resultado.aprovada ? '1' : '0'}>
        <div class="lc-conteudo">
          <span class="gr-tag">Prova da {nomeDaUnidade(unidade)} · {prova.codigo}</span>
          <h2 class="cs-titulo">
            {resultado.acertos} de {resultado.total} · {pct(resultado.nota)}
          </h2>
          <p class="lc-linha">
            {resultado.aprovada
              ? seguinte
                ? seguinte.nivel === unidade.nivel
                  ? `Passou. A unidade ${seguinte.numero}, ${seguinte.titulo}, está liberada.`
                  : `Passou. O ${unidade.nivel} está completo, e o ${seguinte.nivel} começa: ${seguinte.titulo}.`
                : `Passou. O ${unidade.nivel} está completo.`
              : jaAprovada
                ? `A unidade continua aprovada. Desta vez foram ${pct(resultado.nota)}: vale rever o que errou.`
                : `${resultado.nota >= 0.7 ? 'Faltou pouco' : 'Ainda não'}. Reveja e pratique o que errou, e faça outra prova, com outras questões.`}
          </p>
          <NotaDasSecoes resultado={resultado} />
          {!resultado.aprovada && resultado.motivos.length > 0 && (
            <ul class="pv-erros" data-testid="pv-motivos">
              {resultado.motivos.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          )}
          {unidade.revisao && <NotaDoSimulado prova={prova} respostas={respostas} jlpt={jlptDo(unidade.nivel)} />}
          {unidade.revisao && resultado.aprovada && <PedirCertificado unidade={unidade} />}
          {resultado.aprovada && (TAREFAS[unidade.id]?.length ?? 0) > 0 && (
            <>
              <p class="lc-linha">Para usar fora do curso:</p>
              <ul class="pv-erros" data-testid="pv-tarefas">
                {TAREFAS[unidade.id]!.map((t, i) => {
                  const modelo = (MODELOS[unidade.id]?.[i] ?? []).map((l) => montarLinha(`tarefa ${unidade.id}`, unidade, l));
                  return (
                    <li key={t}>
                      <Misto texto={t} />
                      {modelo.length > 0 && (
                        <details class="pv-modelo" data-testid="pv-modelo">
                          <summary>Ver um jeito de responder</summary>
                          {modelo.map((e) => (
                            <span key={e.jp} lang="ja">
                              <Furigana texto={e.jp} leitura={e.kana} />{' '}
                            </span>
                          ))}
                        </details>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          {resultado.erradas.length > 0 && (
            <>
              <p class="lc-linha">O que errou:</p>
              <ul class="pv-erros" data-testid="pv-erros">
                {resultado.erradas.map((x) => {
                  const marcada = respostas[x.n - 1];
                  const explica = explicarErro(x, marcada);
                  const ponto = pontoDa(x);
                  return (
                    <li key={x.n} data-testid="pv-erro">
                      {x.n}. {x.enunciado}{' '}
                      {/* Na "Qual é ...?" a palavra já é a resposta: mostrá-la antes da seta dava "すぎ → すぎ". */}
                      {deItem(x) && x.tipo !== 'palavra' && (
                        <span lang="ja">
                          <Furigana texto={x.item.jp} leitura={x.item.kana} />{' '}
                        </span>
                      )}
                      {deFrase(x) && (
                        <span lang="ja">
                          <Furigana texto={x.frase.jp} leitura={x.frase.kana} />{' '}
                        </span>
                      )}
                      {/* Na leitura, a tradução da frase que responde só aparece aqui, depois de entregar. */}
                      {deFrase(x) && x.texto && <span class="muted">“{x.frase.pt}” </span>}
                      → <RespostaCerta q={x} />
                      {explica && <span class="muted"> {explica}</span>}{' '}
                      <PorQueErrei erro={erroDaQuestao(x, marcada, unidade.id)} compacto />
                      {ponto && REGRAS[ponto] && (
                        <span class="muted">
                          {' '}
                          <Misto texto={REGRAS[ponto]!.regra} />
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          {!resultado.aprovada && <PlanoDaProva unidade={unidade} resultado={resultado} erradas={resultado.erradas.map((x) => erroDaQuestao(x, respostas[x.n - 1], unidade.id))} />}
        </div>
        <div class="actions center">
          <button class="ghost" onClick={onSair}>
            Ver o curso <kbd>Esc</kbd>
          </button>
          {resultado.aprovada ? (
            <button class="primary" onClick={irParaSeguinte} data-testid="pv-seguir">
              {seguinte ? NomeDaUnidade(seguinte) : 'Ver o curso'} <kbd>Enter</kbd>
            </button>
          ) : (
            <button class="primary" onClick={rever} data-testid="pv-rever">
              Rever o que errei <kbd>Enter</kbd>
            </button>
          )}
        </div>
      </div>
    );

  if (!q) return null;
  const valor = respostas[i];
  return (
    <div class="koma lc-quadro" data-testid="pv-questao" data-n={q.n} data-tipo={q.tipo} data-resposta={deProducao(q) ? q.certa : undefined}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          Questão {q.n} de {prova.questoes.length}
          {` · ${NOME_SECAO[q.secao]}`}
        </span>
        {prova.unidade.revisao && <EnunciadoJlpt q={q} />}
        <p class="lc-enunciado">{q.enunciado}</p>
        <Destaque q={q} />
        {temAudio(q) && (
          <button onClick={() => ouvirQuestao(q)} data-testid="pv-ouvir">
            <Icone nome="volume-2" /> Ouvir de novo <kbd>R</kbd>
          </button>
        )}
        <Resposta q={q} valor={valor} onResposta={responder} testid="pv" />
      </div>
      <div class="actions center">
        <button class="ghost" disabled={i === 0} onClick={() => irPara(i - 1)}>
          ← Anterior
        </button>
        <button class="primary" disabled={valor === undefined} onClick={proxima} data-testid="pv-proxima">
          {i + 1 < prova.questoes.length ? 'Próxima' : 'Entregar'} <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/** A nota de cada seção, com o mínimo das que contam. */
function NotaDasSecoes({ resultado }: { resultado: Resultado }) {
  return (
    <ul class="pv-erros" data-testid="pv-secoes">
      {SECOES.filter((s) => resultado.secoes[s]).map((s) => {
        const n = resultado.secoes[s]!;
        return (
          <li key={s} data-testid="pv-secao" data-secao={s} data-ok={n.acertos >= n.minimo ? '1' : '0'}>
            {NOME_SECAO[s]}: {n.acertos} de {n.total}
            {n.minimo > 0 && ` (pede ${n.minimo})`}
          </li>
        );
      })}
    </ul>
  );
}

/** A nota do simulado na escala do JLPT. */
function NotaDoSimulado({ prova, respostas, jlpt }: { prova: Prova; respostas: readonly (string | undefined)[]; jlpt: 'N5' | 'N4' }) {
  const n = notaJlpt(prova, respostas);
  const m = MINIMOS_JLPT[jlpt];
  return (
    <div class="pv-jlpt" data-testid="pv-jlpt">
      <p class="lc-linha">
        Na escala do JLPT: <b>{n.total} de 180</b> (conhecimento e leitura {n.conhecimento} de 120, escuta {n.escuta} de 60).{' '}
        {passariaNoJlpt(n, jlpt) ? `Acima dos mínimos do ${jlpt} (${m.total} no total, ${m.conhecimento} e ${m.escuta} nas partes).` : `O ${jlpt} pede ${m.total} no total, com ao menos ${m.conhecimento} e ${m.escuta} nas partes.`}
      </p>
      <p class="muted">É uma conta proporcional aos acertos, para ter uma ideia, e a produção fica de fora (o JLPT não tem). A nota oficial é calculada de outro jeito.</p>
    </div>
  );
}

/** Depois do simulado aprovado: o nome para o certificado e o botão que abre a folha. */
function PedirCertificado({ unidade }: { unidade: Unidade }) {
  const [nome, setNome] = useState(cursoSave().nome ?? '');
  const abrir = () => {
    const save = cursoSave();
    const limpo = nome.trim().slice(0, 60);
    if (limpo) save.nome = limpo;
    else delete save.nome;
    commit();
    abrirImpresso({ tipo: 'certificado', unidade: unidade.id });
  };
  return (
    <div class="pv-certificado" data-testid="pv-certificado">
      <label>
        Seu nome no certificado{' '}
        <input value={nome} maxLength={60} onInput={(e) => setNome((e.target as HTMLInputElement).value)} data-testid="pv-nome" />
      </label>
      <button onClick={abrir} data-testid="pv-abrir-certificado">
        Abrir o certificado
      </button>
    </div>
  );
}

/* ───────── Prática do que errou ───────── */

/**
 * Antes da segunda tentativa: cada coisa errada numa pergunta de outro formato, com três
 * alternativas, a certa na tela logo depois, e a que errar volta no fim. Acaba quando cada uma foi
 * acertada uma vez. Nada passa sozinho.
 */
function PraticaDosErros({ unidade, chaves, onFim, onSair }: { unidade: Unidade; chaves: readonly string[]; onFim: () => void; onSair: () => void }) {
  const [fila, setFila] = useState(() => praticaDosErros(unidade, chaves, Math.random));
  const [i, setI] = useState(0);
  const [escolha, setEscolha] = useState<string | undefined>(undefined);
  // Na produção (digitar, montar), a resposta se forma aos poucos e só vale no Conferir.
  const [rascunho, setRascunho] = useState<string | undefined>(undefined);
  const q = fila[i];
  // Prática vazia não conta como feita: volta para a página sem liberar a próxima tentativa.
  useLayoutEffect(() => {
    if (fila.length === 0) onSair();
  }, []);
  useLayoutEffect(() => {
    if (q && temAudio(q)) ouvirQuestao(q);
  }, [i]);
  useSemLegenda(!!q && temAudio(q) && escolha === undefined);

  const escolher = (o: string | undefined) => {
    if (!q || escolha !== undefined || o === undefined) return;
    setEscolha(o);
    const certa = acertou(q, o);
    const cards = app.data.cards;
    if (deItem(q) && foiApresentado(cards, q.item.carta)) avaliar(cards, q.item.carta, notaDaPratica(certa, undefined, q.opcoes.length), Date.now());
    commit();
    if (!certa) setFila((f) => [...f, { ...q, opcoes: [...q.opcoes].reverse() }]);
    if (deFrase(q)) void tocarSequencia(q.tipo === 'conversa' ? falasDaQuestao(q) : [falaDoExemplo(q.frase)]);
  };
  const seguir = () => {
    if (escolha === undefined) return;
    if (i + 1 < fila.length) {
      setI(i + 1);
      setEscolha(undefined);
      setRascunho(undefined);
    } else onFim();
  };
  const producao = !!q && deProducao(q);
  useTeclado((tecla, ev) => {
    if (tecla === 'Escape') {
      onSair();
      return true;
    }
    if (q && escolha === undefined && teclaDaResposta(q, tecla, ev, escolher)) return true;
    if (tecla === 'Enter' && producao && escolha === undefined) {
      escolher(rascunho);
      return true;
    }
    if (ev.target instanceof HTMLInputElement && tecla !== 'Enter') return false;
    if (tecla === 'Enter' || tecla === ' ') {
      seguir();
      return true;
    }
    if (tecla.toLowerCase() === 'r' && q) {
      ouvirQuestao(q);
      return true;
    }
    return false;
  });
  if (!q) return null;
  const certa = escolha !== undefined && acertou(q, escolha);
  return (
    <div class="koma lc-quadro" data-testid="pv-pratica" data-i={i} data-resposta={deProducao(q) ? q.certa : undefined}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          Praticar o que errou · {i + 1} de {fila.length}
        </span>
        <p class="lc-enunciado">{q.enunciado}</p>
        <Destaque q={q} />
        {temAudio(q) && (
          <button onClick={() => ouvirQuestao(q)}>
            <Icone nome="volume-2" /> Ouvir de novo <kbd>R</kbd>
          </button>
        )}
        <Resposta q={q} valor={producao ? (escolha ?? rascunho) : escolha} onResposta={producao ? setRascunho : escolher} testid="pv-pratica" mostrarCerta={escolha !== undefined} onEnter={() => (escolha === undefined ? escolher(rascunho) : seguir())} />
        {escolha !== undefined && (
          <p class={certa ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="pv-pratica-retorno">
            {certa ? (
              'Isso.'
            ) : (
              <>
                A certa é <RespostaCerta q={q} />. {explicarErro(q, escolha) ?? ''} Ela volta no fim.
              </>
            )}
          </p>
        )}
      </div>
      <div class="actions center">
        {producao && escolha === undefined ? (
          <button class="primary" disabled={rascunho === undefined} onClick={() => escolher(rascunho)} data-testid="pv-pratica-conferir">
            Conferir <kbd>Enter</kbd>
          </button>
        ) : (
          <button class="primary" disabled={escolha === undefined} onClick={seguir} data-testid="pv-pratica-seguir">
            Seguir <kbd>Enter</kbd>
          </button>
        )}
      </div>
    </div>
  );
}

/* ───────── Nivelamento ───────── */

const NAO_SEI = 'Não sei';

/** Pula a unidade pelo nivelamento: sabida (com os kanji se a leitura saiu) e aprovada. */
function passarNoNivelamento(u: Unidade, comKanji: boolean): void {
  marcarSabida(cursoSave(), app.data.cards, u, comKanji, Date.now());
  cursoSave().provas[u.id] = { melhor: 1, aprovada: true, tentativas: 0, nivelamento: true };
  commit();
}

interface Pendente {
  u: Unidade;
  comKanji: boolean;
}

export function NivelamentoTela({ onSair }: { onSair: () => void }) {
  const rng = useMemo(() => seededRng(Date.now() >>> 0), []);
  const [fase, setFase] = useState<'inicio' | 'questoes' | 'checagem' | 'fim'>('inicio');
  const [ui, setUi] = useState(0);
  const unidade = UNIDADES_DO_NIVELAMENTO[ui];
  const questoes = useMemo(() => (unidade ? questoesDeNivelamento(unidade, rng) : []), [unidade, rng]);
  const [qi, setQi] = useState(0);
  const [respostas, setRespostas] = useState<(string | undefined)[]>([]);
  // As puladas que esperam a checagem (a cada 4), e as já confirmadas.
  const [pendentes, setPendentes] = useState<Pendente[]>([]);
  const [puladas, setPuladas] = useState<Unidade[]>([]);
  const [checagem, setChecagem] = useState<Questao[]>([]);
  const [paraEm, setParaEm] = useState<Unidade | null>(null);
  const [falhouChecagem, setFalhouChecagem] = useState<Unidade[] | null>(null);
  // Unidades puladas sem acertar o kanji, para o fim dizer o que ficou de fora.
  const [semKanji, setSemKanji] = useState<Unidade[]>([]);
  // Onde o curso começa depois da checagem que veio por parar ou errar com unidades pendentes.
  const [depoisDaChecagem, setDepoisDaChecagem] = useState<{ em: Unidade | null } | null>(null);
  const hoje = diaDe(Date.now());
  const [jaHoje] = useState(() => !podeNivelarHoje(cursoSave().nivelouEm, hoje));
  const lista = fase === 'checagem' ? checagem : questoes;
  const q = lista[qi];

  const confirmar = (ps: readonly Pendente[]) => {
    for (const p of ps) passarNoNivelamento(p.u, p.comKanji);
    setPuladas((xs) => [...xs, ...ps.map((p) => p.u)]);
    setSemKanji((xs) => [...xs, ...ps.filter((p) => !p.comKanji && p.u.kanji.length > 0).map((p) => p.u)]);
    setPendentes([]);
  };

  const abrirChecagem = (ps: readonly Pendente[]) => {
    setPendentes([...ps]);
    setChecagem(questoesDaChecagem(ps.map((p) => p.u), rng));
    setQi(0);
    setRespostas([]);
    setFase('checagem');
  };

  /**
   * O nivelamento acaba em `em`. Unidade pendente nunca é confirmada sem checagem: antes, parar ou
   * errar na 4ª confirmava as 3 anteriores sem conferir nada. A checagem vem com as que houver.
   */
  const terminar = (em: Unidade | null, ps: readonly Pendente[] = pendentes) => {
    if (ps.length > 0) {
      setDepoisDaChecagem({ em });
      abrirChecagem(ps);
      return;
    }
    setParaEm(em);
    setFase('fim');
  };

  const comecar = () => {
    if (jaHoje) return;
    cursoSave().nivelouEm = hoje;
    commit();
    setFase('questoes');
  };

  const irPara = (n: number) => {
    setUi(n);
    setQi(0);
    setRespostas([]);
    setFase('questoes');
  };

  const fecharUnidade = (rs: (string | undefined)[]) => {
    if (!unidade) return;
    if (passouNoNivelamento(questoes, rs)) {
      const comKanji = kanjiContam(unidade, leiturasDasQuestoes(questoes, rs));
      const ps = [...pendentes, { u: unidade, comKanji }];
      if (ps.length >= CHECAGEM_A_CADA) return abrirChecagem(ps);
      if (!UNIDADES_DO_NIVELAMENTO[ui + 1]) return terminar(seguinteDe(unidade), ps);
      setPendentes(ps);
      irPara(ui + 1);
    } else {
      // Respondeu em kana e acertou algo: lê kana, o Continuar não volta ao Módulo 0.
      if (rs.filter((r, n) => questoes[n] && acertou(questoes[n]!, r)).length >= 2 || ui > 0) {
        cursoSave().pulouKana = true;
        commit();
      }
      terminar(unidade);
    }
  };

  const fecharChecagem = (rs: (string | undefined)[]) => {
    const depois = depoisDaChecagem;
    setDepoisDaChecagem(null);
    if (passouNaChecagem(checagem, rs)) {
      const ultima = pendentes[pendentes.length - 1]!.u;
      confirmar(pendentes);
      if (depois) {
        setParaEm(depois.em);
        setFase('fim');
        return;
      }
      const n = UNIDADES_DO_NIVELAMENTO.indexOf(ultima);
      if (!UNIDADES_DO_NIVELAMENTO[n + 1]) {
        setParaEm(seguinteDe(ultima));
        setFase('fim');
        return;
      }
      irPara(n + 1);
    } else {
      // Quatro seguidas por pouco pode ser sorte: o curso começa na primeira delas, sem pular.
      setFalhouChecagem(pendentes.map((p) => p.u));
      const primeira = pendentes[0]!.u;
      setPendentes([]);
      cursoSave().pulouKana = true;
      commit();
      setParaEm(primeira);
      setFase('fim');
    }
  };

  const responder = (o: string) => {
    if (!q) return;
    const rs = [...respostas, o];
    if (qi + 1 < lista.length) {
      setRespostas(rs);
      setQi(qi + 1);
    } else if (fase === 'checagem') fecharChecagem(rs);
    else fecharUnidade(rs);
  };

  const comecarCurso = () => {
    const u = paraEm;
    if (u) cursoAberto.value = { unidade: u.id, bloco: ondeContinuar(cursoSave(), u) };
    else onSair();
  };

  const parar = () => {
    if (fase === 'checagem') fecharChecagem([]);
    else terminar(unidade ?? null);
  };

  useTeclado((tecla, ev) => {
    if (tecla === 'Escape') {
      if (fase === 'questoes' || fase === 'checagem') parar();
      else onSair();
      return true;
    }
    if (fase === 'inicio' && (tecla === 'Enter' || tecla === ' ')) {
      if (jaHoje) onSair();
      else comecar();
      return true;
    }
    if (fase === 'fim' && (tecla === 'Enter' || tecla === ' ')) {
      comecarCurso();
      return true;
    }
    if ((fase === 'questoes' || fase === 'checagem') && q) {
      if (teclaDaResposta(q, tecla, ev, (o) => o !== undefined && responder(o))) return true;
      if (tecla === '0' || tecla.toLowerCase() === 'n') {
        responder(NAO_SEI);
        return true;
      }
    }
    return false;
  });

  if (fase === 'inicio')
    return (
      <div class="koma lc-quadro" data-testid="nv-inicio">
        <div class="lc-conteudo">
          <span class="gr-tag">Nivelamento</span>
          <h2 class="cs-titulo">Já sabe um pouco? Comece do lugar certo.</h2>
          <p class="lc-linha">
            São {questoes.length} perguntas por unidade, em ordem: palavras, gramática e um kanji. Acertou {NIVEL_PARA_PASSAR} de {questoes.length}, com as de gramática, a unidade conta como feita e vem a
            seguinte. A cada {CHECAGEM_A_CADA} unidades puladas vem uma checagem com perguntas delas. Na primeira em que não passar, o curso começa nela.
          </p>
          <p class="lc-linha">Não chute: quando não souber, aperte "Não sei" (tecla 0). Chutar só faz você pular o que ainda precisa aprender.</p>
          <p class="muted">Aqui aparece o que o curso ainda não ensinou. É a única tela que faz isso, e só para quem pediu.</p>
          {jaHoje && (
            <p class="lc-linha" data-testid="nv-amanha">
              Hoje você já fez o nivelamento. Ele abre de novo amanhã; até lá, o curso segue do ponto em que ele parou.
            </p>
          )}
        </div>
        <div class="actions center">
          <button class="ghost" onClick={onSair}>
            Voltar <kbd>Esc</kbd>
          </button>
          {!jaHoje && (
            <button class="primary" onClick={comecar} data-testid="nv-comecar">
              Começar <kbd>Enter</kbd>
            </button>
          )}
        </div>
      </div>
    );

  if (fase === 'fim')
    return (
      <div class="koma lc-quadro" data-testid="nv-fim">
        <div class="lc-conteudo">
          <span class="gr-tag">Nivelamento</span>
          <h2 class="cs-titulo">{paraEm ? `Você começa na ${nomeDaUnidade(paraEm)}` : 'Você passou em todas as unidades'}</h2>
          {falhouChecagem && (
            <p class="lc-linha" data-testid="nv-checagem-falhou">
              A checagem das unidades {falhouChecagem[0]!.ordem} a {falhouChecagem[falhouChecagem.length - 1]!.ordem} não chegou a 80%. Melhor fazer essas unidades pelo caminho: as partes andam rápido no
              que você já sabe.
            </p>
          )}
          <p class="lc-linha">
            {puladas.length > 0
              ? `${puladas.length === 1 ? 'A unidade 1 ficou marcada como feita' : `As unidades 1 a ${puladas.length} ficaram marcadas como feitas`}. As palavras e a gramática entram na revisão diária, espalhadas pelos próximos dias, e cada parte dá para rever pelo mapa.`
              : 'Nenhuma unidade foi pulada. O curso começa do início, com calma.'}
          </p>
          {semKanji.length > 0 && (
            <p class="lc-linha" data-testid="nv-sem-kanji">
              Os kanji {semKanji.length === 1 ? `da ${nomeDaUnidade(semKanji[0]!)}` : `das unidades ${semKanji.map((x) => x.ordem).join(', ')}`} ficaram de fora, porque a leitura não saiu. O Continuar traz as partes desses kanji
              antes de seguir.
            </p>
          )}
        </div>
        <div class="actions center">
          <button class="primary" onClick={comecarCurso} data-testid="nv-seguir">
            {paraEm ? `Ir para a ${nomeDaUnidade(paraEm)}` : 'Ver o curso'} <kbd>Enter</kbd>
          </button>
        </div>
      </div>
    );

  if (!q || !unidade) return null;
  return (
    <div class="koma lc-quadro" data-testid="nv-questao" data-unidade={fase === 'checagem' ? 'checagem' : unidade.id} data-tipo={q.tipo} data-secao={q.secao}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          {fase === 'checagem' ? `Nivelamento · checagem das unidades ${pendentes[0]?.u.ordem} a ${pendentes[pendentes.length - 1]?.u.ordem}` : `Nivelamento · ${nomeDaUnidade(unidade)}`} · {qi + 1} de {lista.length}
        </span>
        <p class="lc-enunciado">{q.enunciado}</p>
        <Destaque q={q} />
        <div class="lc-opcoes">
          {q.opcoes.map((o, n) => (
            <button key={o} class={`lc-opcao${classeDaOpcao(o)}`} onClick={() => responder(o)} data-testid="nv-opcao" data-certa={o === q.certa ? '1' : undefined}>
              <kbd>{n + 1}</kbd> <TextoOpcao q={q} o={o} />
            </button>
          ))}
          <button class="lc-opcao" onClick={() => responder(NAO_SEI)} data-testid="nv-nao-sei">
            <kbd>0</kbd> Não sei
          </button>
        </div>
      </div>
      <div class="actions center">
        <button class="ghost" onClick={parar}>
          Parar aqui <kbd>Esc</kbd>
        </button>
      </div>
    </div>
  );
}
