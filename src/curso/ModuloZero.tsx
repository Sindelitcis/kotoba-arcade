/**
 * A tela do Módulo 0 (a lógica está em modulo0.ts): a introdução da lição e, para cada lote,
 * a apresentação dos kana (com o desenho do Kana em imagens) e um treino curto. Enquanto ela está
 * aberta, a legenda da voz mostra o romaji: o kana ainda é novo.
 */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { kanaItem } from '../content/kana';
import { app, commit, cursoSave } from '../core/app';
import { Apresentacao } from '../core/Apresentacao';
import { calar, speakWord } from '../core/audio';
import { useSemLegenda } from '../core/LegendaVoz';
import type { ItemNovo } from '../content/ensino';
import { apresentar, avaliar, foiApresentado } from '../core/ensino';
import { Icone } from '../core/Icone';
import { legendaComRomaji } from '../core/legenda';
import { Imagem } from '../games/kanaimagens/Imagem';
import '../games/kanaimagens/kanaimagens.css';
import { inicioDaLicao, itensDoLote, LOTES_DO_MODULO, palavrasDaLicao, perguntasDoLote, posicaoDoLote, retornoDoKana, TESTE_KANA, testeDoModulo, type LicaoKana, type PerguntaKana, type QuestaoDoTeste } from './modulo0';
import { useTeclado } from './teclado';
import { tocarSequencia, type Tocador } from '../core/sequencia';
import { shuffle } from '../core/rng';
import { trechosDoTextoMisto } from '../content/falaMista';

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
      if (foiApresentado(cards, q.p.kana.carta)) avaliar(cards, q.p.kana.carta, { correct: acertou }, Date.now());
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
          {rotulo} · {i + 1} de {perguntas.length}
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
              class={`lc-opcao${escolha !== null && o === q.p.certa ? ' certa' : ''}${escolha === o && !certa ? ' errada' : ''}`}
              disabled={escolha !== null}
              onClick={() => escolher(o)}
              data-testid="m0-opcao"
              data-certa={o === q.p.certa ? '1' : undefined}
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

export function ModuloZeroTela({ licao, onSair }: { licao: LicaoKana; onSair: () => void }) {
  const [posicao, setPosicao] = useState(() => inicioDaLicao(licao, cursoSave().modulo0 ?? 0));
  const comecoDaLicao = posicaoDoLote(licao.lotes[0] as string);
  const [fase, setFase] = useState<'intro' | 'apresentar' | 'treino' | 'palavras' | 'fim'>(posicao === comecoDaLicao ? 'intro' : 'apresentar');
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
    const prox = posicao + 1;
    const seguinte = LOTES_DO_MODULO[prox];
    if (seguinte && licao.lotes.includes(seguinte.id)) {
      setPosicao(prox);
      setFase('apresentar');
    } else setFase(palavras.length > 0 ? 'palavras' : 'fim');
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
    if ((fase === 'intro' || fase === 'fim') && (tecla === 'Enter' || tecla === ' ')) {
      if (fase === 'intro') setFase('apresentar');
      else onSair();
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
  if (fase === 'fim')
    return (
      <div class="koma lc-quadro" data-testid="m0-fim">
        <div class="lc-conteudo">
          <span class="gr-tag">Módulo 0</span>
          <h2 class="cs-titulo">Lição feita: {licao.titulo}</h2>
          <p class="lc-linha">Os kana desta lição voltam na revisão de hoje, no começo do curso, quando chegar a hora de cada um. Para treinar mais, o Kana em imagens e o Kana Beat usam as mesmas cartas.</p>
        </div>
        <div class="actions center">
          <button class="primary" onClick={onSair} data-testid="m0-voltar">
            Voltar ao curso <kbd>Enter</kbd>
          </button>
        </div>
      </div>
    );
  if (fase === 'apresentar')
    return (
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
    );
  if (fase === 'palavras') return <TreinoKana key="palavras" rotulo="Ler palavras" gerar={() => palavras.map((p) => ({ tipo: 'palavra', p }) as const)} onFim={() => setFase('fim')} />;
  return <TreinoKana key={posicao} gerar={() => perguntasDoLote(posicao, Math.random)} onFim={loteFeito} />;
}

/**
 * O teste do Módulo 0: kana de todas as lições e palavras inteiras, sem nada voltar. Passa com 80%,
 * como as provas das unidades. Não tranca nada: mostra se a pessoa já lê bem o bastante para a
 * unidade 1 e o que rever.
 */
export function TesteDoModulo({ onSair }: { onSair: () => void }) {
  const [fase, setFase] = useState<'inicio' | 'teste' | 'resultado'>('inicio');
  const [rodada, setRodada] = useState(0);
  const [resultado, setResultado] = useState<{ acertos: number; total: number; errados: string[] } | null>(null);
  const nota = resultado && resultado.total > 0 ? resultado.acertos / resultado.total : 0;
  const passou = nota >= TESTE_KANA.passa;
  const fim = (r: { acertos: number; total: number; errados: string[] }) => {
    setResultado(r);
    const save = cursoSave();
    if (r.total > 0) save.testeKana = Math.max(save.testeKana ?? 0, r.acertos / r.total);
    commit();
    setFase('resultado');
  };
  useTeclado((tecla) => {
    if (tecla === 'Escape') {
      onSair();
      return true;
    }
    if (fase !== 'teste' && (tecla === 'Enter' || tecla === ' ')) {
      if (fase === 'inicio' || !passou) {
        setRodada((n) => n + 1);
        setFase('teste');
      } else onSair();
      return true;
    }
    return false;
  });
  if (fase === 'teste') return <TreinoKana key={rodada} rotulo="Teste" teste gerar={() => testeDoModulo(Math.random)} onFim={fim} />;
  if (fase === 'inicio')
    return (
      <div class="koma lc-quadro" data-testid="m0-teste-inicio">
        <div class="lc-conteudo">
          <span class="gr-tag">Módulo 0 · teste</span>
          <h2 class="cs-titulo">Teste do Módulo 0</h2>
          <p class="lc-linha">
            {TESTE_KANA.kana} kana de todas as lições, ouvindo e lendo, e {TESTE_KANA.palavras} palavras inteiras para ler. Nada volta e só a primeira resposta conta. Passa com{' '}
            {Math.round(TESTE_KANA.passa * 100)}%.
          </p>
        </div>
        <div class="actions center">
          <button class="ghost" onClick={onSair}>
            Agora não <kbd>Esc</kbd>
          </button>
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
        <button class={passou ? 'ghost' : 'primary'} onClick={() => (setRodada((n) => n + 1), setFase('teste'))} data-testid="m0-teste-refazer">
          Fazer de novo {!passou && <kbd>Enter</kbd>}
        </button>
        <button class={passou ? 'primary' : 'ghost'} onClick={onSair} data-testid="m0-teste-sair">
          Voltar ao curso {passou && <kbd>Enter</kbd>}
        </button>
      </div>
    </div>
  );
}
