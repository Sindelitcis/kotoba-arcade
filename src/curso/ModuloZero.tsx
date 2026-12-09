/**
 * A tela do Módulo 0 (a lógica está em modulo0.ts): a introdução da lição e, para cada lote,
 * a apresentação dos kana (com o desenho do Kana em imagens) e um treino curto. Enquanto ela está
 * aberta, a legenda da voz mostra o romaji: o kana ainda é novo.
 */
import { classeDaOpcao } from './opcao';
import { contador } from './contador';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { kanaItem } from '../content/kana';
import { app, commit, cursoAberto, cursoSave } from '../core/app';
import { podeNivelar } from './hoje';
import { Apresentacao } from '../core/Apresentacao';
import { calar, speakWord } from '../core/audio';
import { useSemLegenda } from '../core/LegendaVoz';
import type { ItemNovo } from '../content/ensino';
import { apresentar, avaliar, foiApresentado, notaDaPratica } from '../core/ensino';
import { Icone } from '../core/Icone';
import { legendaComRomaji } from '../core/legenda';
import { Imagem } from '../games/kanaimagens/Imagem';
import '../games/kanaimagens/kanaimagens.css';
import { inicioDaLicao, itensDoLote, kanaAte, kanaDoLote, LOTES_DO_MODULO, palavrasDaLicao, perguntasDoLote, perguntasDosKana, posicaoDoLote, retornoDoKana, TESTE_KANA, testeDoModulo, type LicaoKana, type PerguntaKana, type QuestaoDoTeste } from './modulo0';
import { useTeclado } from './teclado';
import { tocarSequencia, type Tocador } from '../core/sequencia';
import { shuffle } from '../core/rng';
import { trechosDoTextoMisto } from '../content/falaMista';
import { soNoTeste } from '../core/teste';

/**
 * As mesmas opções em outra ordem sorteada, para a pergunta que volta. Antes ela voltava com a ordem
 * só invertida, e o aluno podia lembrar a posição em vez do kana.
 */
export function outraOrdem<T>(opcoes: readonly T[], rng: () => number = Math.random): T[] {
  if (opcoes.length < 2) return [...opcoes];
  for (;;) {
    const nova = shuffle(rng, opcoes);
    if (nova.some((o, i) => o !== opcoes[i]) && nova.findIndex((o) => o === opcoes[0]) !== 0) return nova;
  }
}

const desenho = (item: ItemNovo) => (item.alvo.t === 'kana' ? <Imagem item={kanaItem(item.alvo.id)} letra={false} class="ki-grande" /> : null);

/**
 * O treino de kana: uma pergunta por kana, ouvindo ou lendo, e palavras inteiras para ler. O errado
 * volta uma vez no fim da fila, e o erro de kana mostra de novo o desenho dele. Serve ao lote do
 * Módulo 0, à leitura de palavras no fim da lição, à revisão de hoje e, com `teste`, ao teste do
 * módulo: ali nada volta e só a primeira resposta conta.
 */
export function TreinoKana({
  gerar,
  onFim,
  rotulo = 'Treino',
  teste,
}: {
  gerar: () => (PerguntaKana | QuestaoDoTeste)[];
  onFim: (resultado: { acertos: number; total: number; errados: string[] }) => void;
  rotulo?: string;
  teste?: boolean;
}) {
  const [perguntas, setPerguntas] = useState<QuestaoDoTeste[]>(() => gerar().map((q) => ('tipo' in q ? q : { tipo: 'kana', p: q })));
  const [total] = useState(perguntas.length);
  const [voltaram, setVoltaram] = useState<ReadonlySet<string>>(new Set());
  const [acertos, setAcertos] = useState(0);
  const [errados, setErrados] = useState<string[]>([]);
  const [i, setI] = useState(0);
  const [escolha, setEscolha] = useState<string | null>(null);
  const q = perguntas[i];
  const id = q ? (q.tipo === 'kana' ? q.p.kana.id : `palavra:${q.p.kana}`) : '';
  useSemLegenda(q?.tipo === 'kana' && q.p.modo === 'ouvir' && escolha === null);
  const ouvir = () => {
    if (q?.tipo === 'kana') void speakWord(q.p.kana.fala);
    // A palavra só fala depois da resposta: antes, a voz entregaria a leitura.
    else if (q && escolha !== null) void speakWord(q.p.kana);
  };
  useEffect(() => {
    if (q?.tipo === 'kana' && q.p.modo === 'ouvir') ouvir();
  }, [i]);

  const escolher = (o: string) => {
    if (!q || escolha !== null) return;
    setEscolha(o);
    const acertou = o === q.p.certa;
    const primeira = !voltaram.has(id);
    if (acertou && primeira) setAcertos((a) => a + 1);
    if (!acertou && primeira) {
      setErrados((e) => [...e, q.tipo === 'kana' ? q.p.kana.char : q.p.kana]);
      setVoltaram(new Set([...voltaram, id]));
      if (!teste) setPerguntas([...perguntas, { ...q, p: { ...q.p, opcoes: outraOrdem(q.p.opcoes) } } as QuestaoDoTeste]);
    }
    if (q.tipo === 'kana') {
      const cards = app.data.cards;
      // A nota segue o formato: acertar entre 2 ou 3 é "difícil", não "bom" (ensino.ts, notaDaPratica).
      if (foiApresentado(cards, q.p.kana.carta)) avaliar(cards, q.p.kana.carta, notaDaPratica(acertou, undefined, q.p.opcoes.length), Date.now());
      // Depois da resposta, a voz fala o kana: o som fica ligado à letra.
      void speakWord(q.p.kana.fala);
    } else void speakWord(q.p.kana);
  };
  const seguir = () => {
    if (escolha === null) return;
    // A voz da resposta não passa para a pergunta seguinte, nem a legenda dela.
    calar();
    if (i + 1 < perguntas.length) {
      setI(i + 1);
      setEscolha(null);
    } else onFim({ acertos, total, errados });
  };
  useTeclado((tecla) => {
    if (q && /^[1-4]$/.test(tecla)) {
      const o = q.p.opcoes[Number(tecla) - 1];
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
  useEffect(() => {
    if (perguntas.length === 0) onFim({ acertos: 0, total: 0, errados: [] });
  }, [perguntas]);
  if (!q) return null;
  const certa = escolha === q.p.certa;
  const ouvindo = q.tipo === 'kana' && q.p.modo === 'ouvir';
  return (
    <div class="koma lc-quadro" data-testid="m0-treino" data-i={i} data-tipo={q.tipo}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          {rotulo} · {contador(i, perguntas.length, total)}
        </span>
        {ouvindo ? (
          <>
            <p class="lc-enunciado">Ouça. Qual kana é este som?</p>
            <button onClick={ouvir} data-testid="m0-ouvir">
              <Icone nome="volume-2" /> Ouvir <kbd>R</kbd>
            </button>
          </>
        ) : (
          <>
            <p class="lc-enunciado">{q.tipo === 'palavra' ? 'Como se lê esta palavra?' : 'Como se lê?'}</p>
            <p class={q.tipo === 'palavra' ? 'lc-grande m0-palavra' : 'lc-grande'} lang="ja" data-testid="m0-escrito">
              {q.tipo === 'kana' ? q.p.kana.char : q.p.kana}
            </p>
          </>
        )}
        <div class="lc-opcoes">
          {q.p.opcoes.map((o, n) => (
            <button
              key={o}
              class={`lc-opcao${classeDaOpcao(o)}${escolha !== null && o === q.p.certa ? ' certa' : ''}${escolha === o && !certa ? ' errada' : ''}`}
              disabled={escolha !== null}
              onClick={() => escolher(o)}
              data-testid="m0-opcao"
              data-certa={soNoTeste(o === q.p.certa ? '1' : undefined)}
              lang={ouvindo ? 'ja' : undefined}
            >
              <kbd>{n + 1}</kbd> {o}
            </button>
          ))}
        </div>
        {escolha !== null && q.tipo === 'kana' && (
          <div class={certa ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="m0-retorno">
            {!certa && <Imagem item={q.p.kana} letra class="ki-grande" />}
            <p>{retornoDoKana(q.p.kana, certa)}</p>
            {!certa && (
              <p class="muted">
                {q.p.kana.mnemonico}
                {teste ? '' : ' Ele volta no fim do treino.'}
              </p>
            )}
          </div>
        )}
        {escolha !== null && q.tipo === 'palavra' && (
          <div class={certa ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="m0-retorno">
            <p>
              {certa ? 'Isso.' : `Lê-se ${q.p.certa}.`} <span lang="ja">{q.p.kana}</span> quer dizer “{q.p.pt}”.
              {!certa && !teste ? ' Ela volta no fim.' : ''}
            </p>
          </div>
        )}
      </div>
      <div class="actions center">
        {q.tipo === 'palavra' && escolha !== null && (
          <button onClick={ouvir}>
            <Icone nome="volume-2" /> Ouvir <kbd>R</kbd>
          </button>
        )}
        <button class="primary" disabled={escolha === null} onClick={seguir} data-testid="m0-seguir">
          Seguir <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/** "Lote 2 de 7", com a barra da lição: sem isso, uma lição de 37 kana não dizia quanto faltava. */
function LoteDaLicao({ licao, posicao, feito = false }: { licao: LicaoKana; posicao: number; feito?: boolean }) {
  const i = licao.lotes.indexOf(LOTES_DO_MODULO[posicao]?.id ?? '');
  const n = licao.lotes.length;
  return (
    <div class="m0-lote" data-testid="m0-lote">
      <small class="muted">
        Lote {i + 1} de {n}
      </small>
      <div class="bar lc-barra" aria-hidden="true">
        <i style={{ width: `${((i + (feito ? 1 : 0)) / n) * 100}%` }} />
      </div>
    </div>
  );
}

/**
 * A lição de kana. `onSeguir` é o que o fim da lição abre com Enter (o Continuar: a próxima lição);
 * o Esc volta ao mapa. Antes o fim levava ao mapa, uma tela cheia, e era preciso outro Enter.
 */
export function ModuloZeroTela({ licao, onSair, onSeguir = onSair }: { licao: LicaoKana; onSair: () => void; onSeguir?: () => void }) {
  const [posicao, setPosicao] = useState(() => inicioDaLicao(licao, cursoSave().modulo0 ?? 0));
  const comecoDaLicao = posicaoDoLote(licao.lotes[0] as string);
  // Lição reaberta no meio: primeiro onde parou e um lembrete dos kana já vistos nela.
  const [fase, setFase] = useState<'intro' | 'retomada' | 'lembrete' | 'apresentar' | 'treino' | 'pausa' | 'palavras' | 'fim'>(posicao === comecoDaLicao ? 'intro' : 'retomada');
  const jaVistos = useMemo(() => (posicao > comecoDaLicao ? kanaAte(posicao - 1).slice(kanaAte(comecoDaLicao - 1).length) : []), []);
  // No fim da lição, palavras inteiras escritas só com os kana já vistos.
  const palavras = useMemo(() => palavrasDaLicao(licao, Math.random), [licao]);
  const itens = useMemo(() => itensDoLote(posicao), [posicao]);

  // A legenda mostra o romaji só aqui.
  useEffect(() => {
    legendaComRomaji.value = true;
    return () => {
      legendaComRomaji.value = false;
    };
  }, []);

  const loteFeito = () => {
    const save = cursoSave();
    save.modulo0 = Math.max(save.modulo0 ?? 0, posicao + 1);
    commit();
    const seguinte = LOTES_DO_MODULO[posicao + 1];
    // Entre um lote e outro, uma pausa: um bom ponto para parar, como o intervalo das unidades.
    if (seguinte && licao.lotes.includes(seguinte.id)) setFase('pausa');
    else setFase(palavras.length > 0 ? 'palavras' : 'fim');
  };
  const proximoLote = () => {
    setPosicao(posicao + 1);
    setFase('apresentar');
  };

  // A introdução é falada: o português na voz em português, o kana na japonesa.
  const tocador = useRef<Tocador | null>(null);
  const ouvirIntro = () => {
    tocador.current?.parar();
    tocador.current = tocarSequencia(trechosDoTextoMisto(licao.intro));
  };
  useEffect(() => {
    if (fase !== 'intro') return;
    ouvirIntro();
    return () => tocador.current?.parar();
  }, [fase]);

  useTeclado((tecla) => {
    if (tecla === 'Escape') {
      onSair();
      return true;
    }
    if (fase === 'intro' && tecla.toLowerCase() === 'r') {
      ouvirIntro();
      return true;
    }
    if ((fase === 'intro' || fase === 'retomada' || fase === 'pausa' || fase === 'fim') && (tecla === 'Enter' || tecla === ' ')) {
      if (fase === 'intro') setFase('apresentar');
      else if (fase === 'retomada') setFase(jaVistos.length > 0 ? 'lembrete' : 'apresentar');
      else if (fase === 'pausa') proximoLote();
      else onSeguir();
      return true;
    }
    if (fase === 'retomada' && tecla.toLowerCase() === 'p') {
      setFase('apresentar');
      return true;
    }
    return false;
  });

  if (fase === 'intro')
    return (
      <div class="koma lc-quadro" data-testid="m0-intro">
        <div class="lc-conteudo">
          <span class="gr-tag">Módulo 0 · kana e sons</span>
          <h2 class="cs-titulo">{licao.titulo}</h2>
          <p class="lc-linha" lang="pt-BR">
            {licao.intro}
          </p>
          <p class="muted">Enquanto o kana é novo, a legenda embaixo da tela mostra o romaji (o som escrito com as nossas letras) junto com a voz.</p>
        </div>
        <div class="actions center">
          <button onClick={ouvirIntro} data-testid="m0-ouvir-intro">
            <Icone nome="volume-2" /> Ouvir <kbd>R</kbd>
          </button>
          <button class="primary" onClick={() => setFase('apresentar')} data-testid="m0-comecar">
            Começar <kbd>Enter</kbd>
          </button>
        </div>
      </div>
    );
  if (fase === 'retomada') {
    const i = licao.lotes.indexOf(LOTES_DO_MODULO[posicao]?.id ?? '');
    return (
      <div class="koma lc-quadro" data-testid="m0-retomada">
        <div class="lc-conteudo">
          <span class="gr-tag">Módulo 0 · {licao.titulo}</span>
          <h2 class="cs-titulo">Você parou no lote {i + 1} de {licao.lotes.length}.</h2>
          {jaVistos.length > 0 && (
            <p class="lc-linha">
              Já viu nesta lição: <span lang="ja">{jaVistos.map((k) => k.char).join(' ')}</span>. Antes de seguir, um lembrete rápido deles.
            </p>
          )}
        </div>
        <div class="actions center">
          <button class="ghost" onClick={() => setFase('apresentar')} data-testid="m0-pular-lembrete">
            Seguir direto <kbd>P</kbd>
          </button>
          <button class="primary" onClick={() => setFase(jaVistos.length > 0 ? 'lembrete' : 'apresentar')} data-testid="m0-lembrar">
            {jaVistos.length > 0 ? 'Relembrar' : 'Seguir'} <kbd>Enter</kbd>
          </button>
        </div>
      </div>
    );
  }
  if (fase === 'lembrete') return <TreinoKana key="lembrete" rotulo="Lembrete" gerar={() => perguntasDosKana(jaVistos, kanaAte(posicao - 1), Math.random)} onFim={() => setFase('apresentar')} />;
  if (fase === 'pausa')
    return (
      <div class="koma lc-quadro" data-testid="m0-pausa">
        <LoteDaLicao licao={licao} posicao={posicao} feito />
        <div class="lc-conteudo">
          <span class="gr-tag">Módulo 0 · {licao.titulo}</span>
          <h2 class="cs-titulo">
            Lote {licao.lotes.indexOf(LOTES_DO_MODULO[posicao]?.id ?? '') + 1} de {licao.lotes.length} feito: <span lang="ja">{kanaDoLote(LOTES_DO_MODULO[posicao]!).map((k) => k.char).join(' ')}</span>
          </h2>
          <p class="lc-linha">Pode parar aqui e voltar depois: a lição continua do próximo lote.</p>
        </div>
        <div class="actions center">
          <button class="ghost" onClick={onSair} data-testid="m0-parar">
            Parar aqui <kbd>Esc</kbd>
          </button>
          <button class="primary" onClick={proximoLote} data-testid="m0-proximo-lote">
            Próximo lote <kbd>Enter</kbd>
          </button>
        </div>
      </div>
    );
  if (fase === 'fim')
    return (
      <div class="koma lc-quadro" data-testid="m0-fim">
        <div class="lc-conteudo">
          <span class="gr-tag">Módulo 0</span>
          <h2 class="cs-titulo">Lição feita: {licao.titulo}</h2>
          <p class="lc-linha">Os kana desta lição voltam na revisão de hoje, no começo do curso, quando chegar a hora de cada um. Para treinar mais, o Kana em imagens e o Kana Beat usam as mesmas cartas.</p>
        </div>
        <div class="actions center">
          <button class="ghost" onClick={onSair} data-testid="m0-mapa">
            Ver o mapa <kbd>Esc</kbd>
          </button>
          <button class="primary" onClick={onSeguir} data-testid="m0-voltar">
            Seguir o curso <kbd>Enter</kbd>
          </button>
        </div>
      </div>
    );
  if (fase === 'apresentar')
    return (
      <>
        <LoteDaLicao licao={licao} posicao={posicao} />
        <Apresentacao
          key={posicao}
          itens={itens}
          visual={desenho}
          onFim={() => {
            // Só os kana viram carta: o cartão da vogal longa é explicação.
            apresentar(app.data.cards, itens.filter((x) => x.alvo.t === 'kana').flatMap((x) => x.chaves), Date.now());
            commit();
            setFase('treino');
          }}
        />
      </>
    );
  if (fase === 'palavras') return <TreinoKana key="palavras" rotulo="Ler palavras" gerar={() => palavras.map((p) => ({ tipo: 'palavra', p }) as const)} onFim={() => setFase('fim')} />;
  return (
    <>
      <LoteDaLicao licao={licao} posicao={posicao} />
      <TreinoKana key={posicao} gerar={() => perguntasDoLote(posicao, Math.random)} onFim={loteFeito} />
    </>
  );
}

/**
 * O teste do Módulo 0: kana de todas as lições e palavras inteiras, sem nada voltar. Passa com 80%,
 * como as provas das unidades. Não tranca nada: mostra se a pessoa já lê bem o bastante para a
 * unidade 1 e o que rever.
 */
export function TesteDoModulo({ onSair, onSeguir = onSair, noCaminho = false }: { onSair: () => void; onSeguir?: () => void; noCaminho?: boolean }) {
  const [fase, setFase] = useState<'inicio' | 'teste' | 'resultado' | 'treino'>('inicio');
  const [rodada, setRodada] = useState(0);
  const [resultado, setResultado] = useState<{ acertos: number; total: number; errados: string[] } | null>(null);
  const nota = resultado && resultado.total > 0 ? resultado.acertos / resultado.total : 0;
  const passou = nota >= TESTE_KANA.passa;
  const fim = (r: { acertos: number; total: number; errados: string[] }) => {
    setResultado(r);
    const save = cursoSave();
    if (r.total > 0) save.testeKana = Math.max(save.testeKana ?? 0, r.acertos / r.total);
    save.viuTeste = true;
    commit();
    setFase('resultado');
  };
  const pular = () => {
    cursoSave().viuTeste = true;
    commit();
    onSeguir();
  };
  useTeclado((tecla) => {
    if (tecla === 'Escape') {
      onSair();
      return true;
    }
    if (fase === 'inicio' && noCaminho && tecla.toLowerCase() === 'p') {
      pular();
      return true;
    }
    if (fase !== 'teste' && (tecla === 'Enter' || tecla === ' ')) {
      if (fase === 'inicio' || !passou) {
        setRodada((n) => n + 1);
        setFase('teste');
      } else onSeguir();
      return true;
    }
    return false;
  });
  // Os kana errados no teste: o treino apresenta e treina só eles, e eles passam a voltar na revisão.
  // Antes o teste listava os combinados errados, dizia "Passou" e nada os trazia de volta.
  const kanaErrados = useMemo(() => {
    const todos = kanaAte(LOTES_DO_MODULO.length - 1);
    return todos.filter((k) => resultado?.errados.includes(k.char));
  }, [resultado]);
  const treinarErrados = () => {
    apresentar(app.data.cards, kanaErrados.map((k) => k.carta), Date.now());
    commit();
    setFase('treino');
  };
  if (fase === 'teste') return <TreinoKana key={rodada} rotulo="Teste" teste gerar={() => testeDoModulo(Math.random)} onFim={fim} />;
  if (fase === 'treino') return <TreinoKana key="errados" rotulo="Os que errou" gerar={() => perguntasDosKana(kanaErrados, kanaAte(LOTES_DO_MODULO.length - 1), Math.random, 2)} onFim={() => setFase('resultado')} />;
  if (fase === 'inicio')
    return (
      <div class="koma lc-quadro" data-testid="m0-teste-inicio">
        <div class="lc-conteudo">
          <span class="gr-tag">Módulo 0 · teste</span>
          <h2 class="cs-titulo">Teste do Módulo 0</h2>
          {noCaminho && <p class="lc-linha">Você fez todas as lições de kana. Antes da unidade 1, um teste curto mostra se já dá para ler sem tropeçar.</p>}
          <p class="lc-linha">
            {TESTE_KANA.kana} kana de todas as lições, ouvindo e lendo, e {TESTE_KANA.palavras} palavras inteiras para ler. Nada volta e só a primeira resposta conta. Passa com{' '}
            {Math.round(TESTE_KANA.passa * 100)}%.
          </p>
        </div>
        <div class="actions center">
          {noCaminho ? (
            <button class="ghost" onClick={pular} data-testid="m0-teste-pular">
              Pular o teste <kbd>P</kbd>
            </button>
          ) : (
            <button class="ghost" onClick={onSair}>
              Agora não <kbd>Esc</kbd>
            </button>
          )}
          <button class="primary" onClick={() => setFase('teste')} data-testid="m0-teste-comecar">
            Começar <kbd>Enter</kbd>
          </button>
        </div>
      </div>
    );
  return (
    <div class="koma lc-quadro" data-testid="m0-teste-resultado" data-passou={passou ? '1' : '0'}>
      <div class="lc-conteudo">
        <span class="gr-tag">Módulo 0 · teste</span>
        <h2 class="cs-titulo">
          {resultado?.acertos} de {resultado?.total} · {Math.round(nota * 100)}%
        </h2>
        <p class="lc-linha">{passou ? 'Passou. Você já lê kana o bastante para a unidade 1.' : `Ainda não chegou a ${Math.round(TESTE_KANA.passa * 100)}%. Reveja os que errou e tente de novo: o teste muda a cada vez.`}</p>
        {resultado && resultado.errados.length > 0 && (
          <p class="lc-linha" data-testid="m0-teste-errados">
            Errou: <span lang="ja">{resultado.errados.join('、')}</span>
          </p>
        )}
      </div>
      <div class="actions center">
        {kanaErrados.length > 0 && (
          <button class="ghost" onClick={treinarErrados} data-testid="m0-teste-treinar">
            Treinar os que errou
          </button>
        )}
        {passou && podeNivelar(cursoSave()) && (
          <button class="ghost" onClick={() => (cursoAberto.value = { unidade: '', bloco: 0, modo: 'nivelamento' })} data-testid="m0-teste-nivelamento">
            Sabe mais que kana? Nivelamento
          </button>
        )}
        <button class={passou ? 'ghost' : 'primary'} onClick={() => (setRodada((n) => n + 1), setFase('teste'))} data-testid="m0-teste-refazer">
          Fazer de novo {!passou && <kbd>Enter</kbd>}
        </button>
        <button class={passou ? 'primary' : 'ghost'} onClick={onSeguir} data-testid="m0-teste-sair">
          Seguir o curso {passou && <kbd>Enter</kbd>}
        </button>
      </div>
    </div>
  );
}
