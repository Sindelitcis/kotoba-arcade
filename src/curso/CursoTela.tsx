/**
 * O curso: o mapa das unidades e o tocador de lição (docs/curso.md, fase 2).
 *
 * O tocador percorre os blocos da unidade (`blocosDa`, em motor.ts). Bloco de palavras ou de
 * kanji: a apresentação (core/Apresentacao.tsx) e, logo depois, a prática com apoio
 * (pratica.ts). Cada bloco feito fica salvo; parar no meio volta no mesmo bloco.
 *
 * Teclas:
 *   Enter, Espaço   seguir (no mapa: continuar o curso)
 *   1, 2, 3         responder na prática
 *   R               ouvir de novo
 *   Esc             parar aqui (no mapa: voltar ao início)
 */
import { ilustracao } from '../games/kanaimagens/Imagem';
import { classeDaOpcao } from './opcao';
import { useRetornoAVista } from './rolar';
import { signal } from '@preact/signals';
import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { NIVEIS, NomeDaUnidade, nomeDaUnidade, oQueAbre, palavrasDa, seguinteDe, UNIDADES, type Palavra, type Unidade } from '../content/curso';
import { app, commit, cursoAberto, cursoSave, go } from '../core/app';
import { codigoAberto, ensureTentativas } from './tentativas';
import { cenaStyle } from '../core/arte';
import { Apresentacao } from '../core/Apresentacao';
import { calar, sfx } from '../core/audio';
import { acertou, errou } from '../core/cor';
import { apresentar, avaliar, itemDe, notaDaPratica } from '../core/ensino';
import { lerRomaji } from '../core/kana';
import { avisoDoKatakana, confereKana } from './exercicios';
import { Furigana, Misto } from '../core/Furigana';
import { Icone } from '../core/Icone';
import { useSemLegenda } from '../core/LegendaVoz';
import { useAprofundar } from '../core/aprofundar/estado';
import { tocarSequencia, type Trecho } from '../core/sequencia';
import { shuffle } from '../core/rng';
import type { Alvo } from '../content/aprofundar/alvo';
import { ganhoDaParte, type Ganho } from './ganho';
import { cartaoDaPalavra, cartaoDaPalavraComKanji, cartaoDoKanji, cartaoDoPonto, falaDaPalavra } from './cartoes';
import { imagemDoCurso } from './figura';
import { figuraUrl, temFigura } from '../core/figuras';
import { aquecimentoDa, avaliarPonto, blocosDa, cartaDaPalavra, cartaDoPonto, cartasDoKanji, concluiuBlocos, estadoDasPartes, explicacaoDoErro, itensAte, itensDaRevisao, itensDoBloco, liberada, NOME_BLOCO, perguntasDeUso, ondeContinuar, pausaDepois, proximaLicao, leiturasVistas, duracaoDaUnidade, registrarBloco, resumoDaParte, soOVisto, revendoParte, unidadePorId, venceu, type Bloco, type ItemPratica } from './motor';
import { previsaoDoNivel, textoDaPrevisao } from './ritmo';
import { avisoDasQueFaltam, avisoDoFreio, avisoDoReforco, avisoDosUrgentes } from './avisos';
import { detalheDoFraco, oQueEstaFraco } from './fracos';
import { abrirImpresso } from './Impresso';
import { lerCodigo, OPCOES_PROVA } from './prova';
import { falaDoExemplo, type Dialogo, type Exemplo, type Leitura } from './exemplos';
import { NivelamentoTela, ProvaTela } from './ProvaTela';
import { useTeclado } from './teclado';
import { consultaAberta } from '../professor/consulta';
import { ConsultaTela } from '../professor/ConsultaTela';
import { BotoesPraticar } from './PraticarUnidade';
import { MaisExemplos, PorQueErrei, TresFrases } from '../professor/PorQueErrei';
import { NumerosView } from './NumerosView';
import { licaoKanaPendente, LICOES_KANA, LOTES_DO_MODULO, perguntasDosKana, posicaoDoLote } from './modulo0';
import { LICAO_SONS } from './sons';
import { DEPOIS_DO_A2 } from '../content/curso/depois-do-a2';
import { SonsTela } from './SonsTela';
import { ModuloZeroTela, TesteDoModulo, TreinoKana } from './ModuloZero';
import { abaInicial, ateOndeFoi, freio, gramaticaDaRevisao, kanaDaRevisao, type EscritaDaRevisao, type TrechoDigitado, podeNivelar, proximoPasso, revisaoDeHoje, revisouHaPouco, type AbaDoMapa } from './hoje';
import { AulaView, CompletarView, DitadoView, FormasView, LeituraView, MontarView } from './BlocosAula';
import { contador } from './contador';
import { minitesteDa } from './escrever';
import { Pratica } from './pratica';
import { AplicadaView, BlocoNovo, FraseDigitada } from './PartesNovas';
import { FrasesDaRevisao } from './FrasesDaRevisao';
import { semearFrases } from './frases-da-revisao';
import type { LeituraAplicada } from './partes-novas';
import './curso.css';
import { soNoTeste } from '../core/teste';

const voltarAoHub = () => {
  cursoAberto.value = null;
  go('hub');
};

/**
 * Abre a unidade no bloco pedido (ou onde ela parou). `refazer`: a unidade inteira de novo, do
 * começo, uma parte atrás da outra (o Enter do fim de cada parte abre a seguinte). `pendente`: parte
 * de unidade já vencida que o Continuar trouxe porque algo nela nunca foi apresentado (`pendentes.ts`).
 */
export function abrirUnidade(u: Unidade, bloco = ondeContinuar(cursoSave(), u), refazer = false, pendente = false): void {
  // Com a fila de revisão grande, parte nova de palavras ou de kanji espera (hoje.ts, `freio`),
  // venha de onde vier: do Continuar, do "seguir" do fim de uma parte ou do mapa.
  if (!refazer && freio(cursoSave(), app.data.cards, Date.now(), { unidade: u, bloco })) {
    commit();
    cursoAberto.value = { unidade: 'hoje', bloco: 0, modo: 'revisao' };
    return;
  }
  cursoAberto.value = { unidade: u.id, bloco, ...(refazer ? { refazer: true as const } : {}), ...(pendente ? { caminho: true as const } : {}) };
}

/** Abre a página da unidade: as partes, para continuar, rever ou refazer. */
export function abrirPaginaDaUnidade(u: Unidade): void {
  cursoAberto.value = { unidade: u.id, bloco: 0, modo: 'unidade' };
}

/** Abre a prova da unidade. */
export function abrirProva(u: Unidade): void {
  cursoAberto.value = { unidade: u.id, bloco: 0, modo: 'prova' };
}

/**
 * Quantas vezes o Continuar abriu algo: a chave das telas que ele pode abrir duas vezes seguidas
 * (a revisão, o teste). Sem ela, a tela não recomeçava e o "Seguir o curso" parecia não fazer nada.
 */
let aberturas = 0;

/** Continua o curso de onde parou (o "Continuar o curso" da tela inicial). */
export function continuarCurso(): void {
  const passo = proximoPasso(cursoSave(), app.data.cards, Date.now());
  aberturas++;
  if (passo?.tipo === 'revisao') cursoAberto.value = { unidade: 'hoje', bloco: 0, modo: 'revisao' };
  else if (passo?.tipo === 'kana') cursoAberto.value = { unidade: passo.licao.id, bloco: 0, modo: 'modulo0' };
  else if (passo?.tipo === 'teste-kana') cursoAberto.value = { unidade: 'modulo0', bloco: 0, modo: 'teste-kana', caminho: true };
  else if (passo?.lugar.prova) abrirProva(passo.lugar.unidade);
  else if (passo) abrirUnidade(passo.lugar.unidade, passo.lugar.bloco, false, passo.pendente === true);
  else cursoAberto.value = null;
  go('curso');
}

/** Abre o nivelamento (da tela inicial, do mapa, da página da unidade). */
export function abrirNivelamento(): void {
  cursoAberto.value = { unidade: '', bloco: 0, modo: 'nivelamento' };
  go('curso');
}

/** Começa pela unidade 1, para quem já lê kana (o Módulo 0 sai do caminho). */
export function comecarPeloA1(): void {
  cursoSave().pulouKana = true;
  commit();
  abrirUnidade(UNIDADES[0]!, 0);
  go('curso');
}

export function CursoTela() {
  const aberto = cursoAberto.value;
  // O retorno da resposta e o Seguir não ficam abaixo da dobra.
  useRetornoAVista();
  // A consulta de gramática por cima do mapa ou da página da unidade (src/professor/ConsultaTela.tsx).
  if (consultaAberta.value) return <ConsultaTela />;
  const sair = () => {
    cursoAberto.value = null;
    commit();
  };
  if (aberto?.modo === 'teste-kana')
    return (
      <main class="lc cs">
        <header class="lc-topo">
          <button class="ghost" onClick={sair}>
            ← Parar aqui <kbd>Esc</kbd>
          </button>
          <div>
            <h1>Módulo 0 · teste</h1>
            <small class="muted">Kana e palavras</small>
          </div>
        </header>
        <TesteDoModulo key={aberturas} onSair={sair} onSeguir={continuarCurso} noCaminho={aberto.caminho === true} />
      </main>
    );
  if (aberto?.modo === 'sons')
    return (
      <main class="lc cs">
        <header class="lc-topo">
          <button class="ghost" onClick={sair}>
            ← Parar aqui <kbd>Esc</kbd>
          </button>
          <div>
            <h1>Módulo 0 · {LICAO_SONS.titulo}</h1>
            <small class="muted">Pronúncia e pares mínimos</small>
          </div>
        </header>
        <SonsTela key={aberturas} onSair={sair} onSeguir={sair} />
      </main>
    );
  const licaoKana = aberto?.modo === 'modulo0' ? LICOES_KANA.find((l) => l.id === aberto.unidade) : undefined;
  if (licaoKana)
    return (
      <main class="lc cs">
        <header class="lc-topo">
          <button class="ghost" onClick={sair}>
            ← Parar aqui <kbd>Esc</kbd>
          </button>
          <div>
            <h1>Módulo 0 · {licaoKana.titulo}</h1>
            <small class="muted">Kana e sons</small>
          </div>
        </header>
        <ModuloZeroTela key={`${licaoKana.id}:${aberturas}`} licao={licaoKana} onSair={sair} onSeguir={continuarCurso} />
      </main>
    );
  if (aberto?.modo === 'revisao')
    return (
      <main class="lc cs">
        <header class="lc-topo">
          <button class="ghost" onClick={sair}>
            ← Parar aqui <kbd>Esc</kbd>
          </button>
          <div>
            <h1>Revisão de hoje</h1>
            <small class="muted">O que está na hora de lembrar</small>
          </div>
        </header>
        <RevisaoDeHojeTela key={aberturas} onSair={sair} />
        <p class="muted cs-revisao-nota">Parar aqui pula a revisão por hoje: o Continuar segue o curso.</p>
      </main>
    );
  if (aberto?.modo === 'nivelamento')
    return (
      <main class="lc cs">
        <NivelamentoTela onSair={sair} />
      </main>
    );
  const u = aberto ? unidadePorId(aberto.unidade) : undefined;
  if (aberto?.modo === 'prova' && u && liberada(cursoSave(), u.id))
    return (
      <main class="lc cs">
        <header class="lc-topo">
          <button class="ghost" onClick={sair}>
            ← Parar aqui <kbd>Esc</kbd>
          </button>
          <div>
            <h1>
              {NomeDaUnidade(u)} · {u.titulo}
            </h1>
            <small class="muted">Prova da unidade</small>
          </div>
        </header>
        <ProvaTela key={u.id} unidade={u} onSair={sair} />
      </main>
    );
  if (aberto?.modo === 'unidade' && u && liberada(cursoSave(), u.id)) return <UnidadePagina key={u.id} unidade={u} />;
  if (aberto && u && liberada(cursoSave(), u.id)) return <Tocador key={`${u.id}:${aberto.bloco}`} unidade={u} bloco={aberto.bloco} />;
  return <Mapa />;
}

/* ───────── Mapa ───────── */

/** A cena do Módulo 0 no Continuar: uma figura de kana (a mesma da tela inicial), não o aeroporto. */
const CENA_DO_KANA = ilustracao('surfista');

/** As lições do Módulo 0, antes do A1. Não trancam nada: quem já lê kana pode pular. */
function ModuloZeroNoMapa({ feitos }: { feitos: number }) {
  const melhor = cursoSave().testeKana;
  return (
    <section class="cs-modulo0" data-testid="cs-modulo0">
      <h2>Módulo 0 · kana e sons</h2>
      <p class="muted">Para quem ainda não lê hiragana e katakana. Qualquer lição feita pode ser refeita. Já lê kana? O teste do módulo, ou a aba A1, leva direto à unidade 1.</p>
      <ol class="cs-unidades cs-licoes-kana">
        {LICOES_KANA.map((l, i) => {
          const posicoes = l.lotes.map(posicaoDoLote);
          const feitosAqui = posicoes.filter((p) => p < feitos).length;
          const feita = feitosAqui === posicoes.length;
          return (
            <li key={l.id}>
              <button
                class={`cs-unidade${feita ? ' feita' : ''}`}
                onClick={() => (cursoAberto.value = { unidade: l.id, bloco: 0, modo: 'modulo0' })}
                data-testid="cs-licao-kana"
                data-id={l.id}
              >
                <span class="cs-num">{i + 1}</span>
                <span class="cs-unidade-txt">
                  <b>{l.titulo}</b>
                  <span class="cs-estado">{feita ? `${feitosAqui} de ${posicoes.length} · feita, pode rever` : `${feitosAqui} de ${posicoes.length}`}</span>
                  <span class="bar cs-barra" aria-hidden="true">
                    <i style={{ width: `${(feitosAqui / posicoes.length) * 100}%` }} />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        <li>
          <button class="cs-unidade" onClick={() => (cursoAberto.value = { unidade: LICAO_SONS.id, bloco: 0, modo: 'sons' })} data-testid="cs-licao-sons">
            <span class="cs-num">{LICOES_KANA.length + 1}</span>
            <span class="cs-unidade-txt">
              <b>{LICAO_SONS.titulo}</b>
              <span class="cs-estado">Pronúncia: vogal longa, っ, ん, e/o no fim e つ, com pares para ouvir</span>
            </span>
          </button>
        </li>
      </ol>
      <div class="cs-material">
        <button class="ghost" onClick={() => (cursoAberto.value = { unidade: 'modulo0', bloco: 0, modo: 'teste-kana' })} data-testid="cs-teste-kana">
          {melhor ? `Refazer o teste do módulo (${Math.round(melhor * 100)}%)` : feitos >= LOTES_DO_MODULO.length ? 'Teste do módulo' : 'Já lê kana? Fazer o teste do módulo'}
        </button>
        <button class="ghost" onClick={() => abrirImpresso({ tipo: 'kana', escrita: 'hiragana' })} data-testid="cs-folha-hiragana">
          Folha de escrita: hiragana
        </button>
        <button class="ghost" onClick={() => abrirImpresso({ tipo: 'kana', escrita: 'katakana' })}>
          Folha de escrita: katakana
        </button>
      </div>
    </section>
  );
}

/** A aba que a pessoa escolheu no mapa. Sem escolha, vale `abaInicial`. */
const abaEscolhida = signal<AbaDoMapa | null>(null);

const ABAS: readonly { id: AbaDoMapa; nome: string }[] = [{ id: 'modulo0', nome: 'Módulo 0 · kana' }, ...NIVEIS.map((n) => ({ id: n.nivel, nome: `${n.nivel} · JLPT ${n.jlpt}` }))];

function Mapa() {
  const save = cursoSave();
  const prox = proximaLicao(save);
  // O Continuar do mapa segue o mesmo caminho do da tela inicial: revisão de hoje, Módulo 0, unidade.
  const passo = proximoPasso(save, app.data.cards, Date.now());
  const comecou = !podeNivelar(save);
  const nada = !comecou && (save.modulo0 ?? 0) === 0;
  const aba = abaEscolhida.value ?? abaInicial(save);
  const previsao = previsaoDoNivel(save, Date.now());
  const ir = () => {
    if (passo) continuarCurso();
  };

  useTeclado((tecla) => {
    if (tecla === 'Escape') {
      voltarAoHub();
      return true;
    }
    if ((tecla === 'Enter' || tecla === ' ') && passo) {
      ir();
      return true;
    }
    return false;
  });

  // Setas trocam de aba, como em qualquer lista de abas.
  const setas = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const i = ABAS.findIndex((a) => a.id === aba);
    const outra = ABAS[(i + (e.key === 'ArrowRight' ? 1 : ABAS.length - 1)) % ABAS.length]!;
    abaEscolhida.value = outra.id;
    document.getElementById(`cs-aba-${outra.id}`)?.focus();
  };

  return (
    <main class="lc cs">
      <header class="lc-topo">
        <button class="ghost" onClick={voltarAoHub}>
          ← Início <kbd>Esc</kbd>
        </button>
        <div>
          <h1>Curso · do kana ao {NIVEIS[NIVEIS.length - 1]!.nivel}</h1>
          <small class="muted">Uma unidade depois da outra. O que já foi feito dá para rever quando quiser.</small>
          {previsao ? (
            <small class="muted cs-previsao" data-testid="cs-previsao">
              {textoDaPrevisao(previsao)}
            </small>
          ) : null}
        </div>
      </header>

      {passo && passo.tipo !== 'unidade' ? (
        <button
          class={`koma jornada-faixa cs-continuar${passo.tipo === 'revisao' ? '' : ' hub-curso-kana'}`}
          style={passo.tipo === 'revisao' || !CENA_DO_KANA ? cenaStyle('aventura-narita') : { '--cena': `url("${CENA_DO_KANA}")` }}
          onClick={ir}
          data-testid="cs-continuar"
          data-passo={passo.tipo}
        >
          <span class="hub-rotulo">
            <Icone nome="play" /> {nada ? 'Começar' : 'Continuar'} <kbd>Enter</kbd>
          </span>
          <span class="jornada-faixa-txt">
            <b>{passo.tipo === 'revisao' ? 'Revisão de hoje' : passo.tipo === 'teste-kana' ? 'Módulo 0 · teste' : `Módulo 0 · ${passo.licao.titulo}`}</b>
            <span>
              {passo.tipo === 'revisao'
                ? 'Primeiro, o que está na hora de rever.'
                : passo.tipo === 'teste-kana'
                  ? 'Um teste curto de kana antes da unidade 1. Dá para pular.'
                  : nada
                    ? 'O curso começa pelo kana, as letras do japonês.'
                    : 'Os kana vêm antes da unidade 1.'}
            </span>
          </span>
        </button>
      ) : prox ? (
        <button class="koma jornada-faixa cs-continuar" style={cenaStyle('aventura-narita')} onClick={ir} data-testid="cs-continuar" data-passo="unidade">
          <span class="hub-rotulo">
            <Icone nome="play" /> Continuar <kbd>Enter</kbd>
          </span>
          <span class="jornada-faixa-txt">
            <b>
              {NomeDaUnidade(prox.unidade)} · {prox.unidade.titulo}
            </b>
            <span>
              {prox.prova ? 'As partes estão feitas. Falta a prova.' : `Parte ${prox.bloco + 1} de ${blocosDa(prox.unidade).length}: ${NOME_BLOCO[(blocosDa(prox.unidade)[prox.bloco] as Bloco).tipo]}`}
            </span>
          </span>
        </button>
      ) : (
        <p class="notice">O curso inteiro está feito, do A1 ao {NIVEIS[NIVEIS.length - 1]!.nivel}. Dá para refazer qualquer unidade.</p>
      )}

      {!comecou && (
        <p class="cs-nivelamento">
          Já estudou japonês antes?{' '}
          <button class="ghost" onClick={() => (cursoAberto.value = { unidade: '', bloco: 0, modo: 'nivelamento' })} data-testid="cs-nivelamento">
            Fazer o nivelamento
          </button>
        </p>
      )}

      <p class="cs-nivelamento">
        Dúvida de gramática?{' '}
        <button class="ghost" onClick={() => (consultaAberta.value = true)} data-testid="cs-abrir-consulta">
          Consulta de gramática
        </button>
      </p>

      <div class="cs-abas" role="tablist" aria-label="Partes do curso" onKeyDown={setas}>
        {ABAS.map((a) => (
          <button
            key={a.id}
            role="tab"
            id={`cs-aba-${a.id}`}
            aria-selected={a.id === aba}
            aria-controls="cs-painel"
            tabIndex={a.id === aba ? 0 : -1}
            class={a.id === aba ? 'ghost cs-aba escolhida' : 'ghost cs-aba'}
            onClick={() => (abaEscolhida.value = a.id)}
            data-testid="cs-aba"
            data-aba={a.id}
          >
            {a.nome}
          </button>
        ))}
      </div>

      <div id="cs-painel" role="tabpanel" aria-labelledby={`cs-aba-${aba}`}>
        {aba === 'modulo0' ? (
          <ModuloZeroNoMapa feitos={save.modulo0 ?? 0} />
        ) : (
          <section class="cs-nivel" data-testid="cs-nivel" data-nivel={aba}>
            <ol class="cs-unidades">
              {UNIDADES.filter((x) => x.nivel === aba).map((x) => {
                const livre = liberada(save, x.id);
                const feita = venceu(save, x.id);
                const total = blocosDa(x).length;
                const feitos = Math.min(save.feitos[x.id] ?? 0, total);
                const faltaProva = !feita && concluiuBlocos(save, x.id);
                const prova = save.provas[x.id];
                return (
                  <li key={x.id}>
                    <button class={`cs-unidade${feita ? ' feita' : ''}${livre ? '' : ' trancada'}`} disabled={!livre} onClick={() => abrirPaginaDaUnidade(x)} data-testid="cs-unidade" data-unidade={x.id}>
                      <span class="cs-num">{x.numero}</span>
                      <span class="cs-unidade-txt">
                        <b>{x.titulo}</b>
                        <span>Consigo {x.consigo}.</span>
                        {livre ? (
                          <span class="cs-estado">
                            {feita
                              ? prova?.nivelamento
                                ? 'Feita pelo nivelamento. Pode rever.'
                                : `Feita · prova ${Math.round((prova?.melhor ?? 0) * 100)}%. Pode rever.`
                              : faltaProva
                                ? 'Partes feitas. Falta a prova.'
                                : feitos > 0
                                  ? `${feitos} de ${total} partes`
                                  : `${total} partes`}
                          </span>
                        ) : (
                          <span class="cs-estado">
                            <Icone nome="lock" /> Libera depois da {nomeDaUnidade(UNIDADES[x.ordem - 2] ?? x)}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            {aba === 'A2' && (
              <details class="cs-depois" data-testid="cs-depois-a2">
                <summary>{DEPOIS_DO_A2.titulo}: o plano para seguir sozinho</summary>
                <p class="muted">{DEPOIS_DO_A2.resumo}</p>
                <ol>
                  {DEPOIS_DO_A2.passos.map((p) => (
                    <li key={p.titulo}>
                      <b>{p.titulo}.</b> {p.texto}
                    </li>
                  ))}
                </ol>
              </details>
            )}
          </section>
        )}
      </div>

      <Gabarito />
    </main>
  );
}

/* ───────── Página da unidade ───────── */

/**
 * As partes da unidade em etapas de até 8 (eram 34 numa lista só): cada etapa com a barra dela.
 * Etapas do mesmo tamanho, para a última não sobrar com uma parte.
 */
export function gruposDePartes(total: number, max = 8): { de: number; ate: number }[] {
  const n = Math.max(1, Math.ceil(total / max));
  const out: { de: number; ate: number }[] = [];
  for (let g = 0; g < n; g++) out.push({ de: Math.round((g * total) / n), ate: Math.round(((g + 1) * total) / n) });
  return out.filter((g) => g.ate > g.de);
}

/**
 * O que a parte ainda trancada traz, só pelo título: quantas palavras e a primeira em kana, quantos
 * kanji, quantas frases. Nada de sentido nem leitura de kanji: isso a parte ensina na hora dela.
 */
export function previaDaParte(b: Bloco): string {
  const n = (k: number, um: string, varios: string) => `${k} ${k === 1 ? um : varios}`;
  switch (b.tipo) {
    case 'palavras':
      return `${n(b.palavras.length, 'palavra', 'palavras')}${b.palavras[0] ? `: ${b.palavras[0].kana}…` : ''}`;
    case 'kanji':
      return n(b.kanji.length, 'kanji', 'kanji');
    case 'gramatica':
    case 'formas':
      return n(b.pontos.length, 'ponto', 'pontos');
    case 'frases':
    case 'uso':
    case 'ditado':
      return n(b.exemplos.length, 'frase', 'frases');
    default:
      return '';
  }
}

/** A unidade por dentro: cada parte, para continuar, rever ou refazer, e o material de apoio. */
function UnidadePagina({ unidade }: { unidade: Unidade }) {
  const save = cursoSave();
  const blocos = blocosDa(unidade);
  const estados = estadoDasPartes(save, unidade);
  const feita = venceu(save, unidade.id);
  const faltaProva = !feita && concluiuBlocos(save, unidade.id);
  const proxima = estados.indexOf('proxima');
  const kana = unidade.ordem === 1 ? licaoKanaPendente(save) : undefined;
  const nivelar = podeNivelar(save);
  // Depois da primeira parte, a caixa do "já sabe?" sai do caminho; os botões ficam no material.
  const comecada = (save.feitos[unidade.id] ?? 0) > 0;
  const grupos = gruposDePartes(blocos.length);
  const voltar = () => {
    cursoAberto.value = null;
  };
  const seguir = () => {
    if (faltaProva) abrirProva(unidade);
    else abrirUnidade(unidade, proxima >= 0 ? proxima : 0, proxima < 0);
  };
  useTeclado((tecla) => {
    if (tecla === 'Escape') {
      voltar();
      return true;
    }
    if (tecla === 'Enter' || tecla === ' ') {
      seguir();
      return true;
    }
    return false;
  });
  const jaSei = () => {
    cursoSave().pulouKana = true;
    commit();
    // Abre de novo para a página se redesenhar sem o aviso.
    abrirPaginaDaUnidade(unidade);
  };

  return (
    <main class="lc cs" data-testid="cs-pagina-unidade" data-unidade={unidade.id}>
      <header class="lc-topo">
        <button class="ghost" onClick={voltar} data-testid="cs-voltar-mapa">
          ← Todas as unidades <kbd>Esc</kbd>
        </button>
        <div>
          <h1>
            {NomeDaUnidade(unidade)} · {unidade.titulo}
          </h1>
          <small class="muted">Consigo {unidade.consigo}.</small>
        </div>
      </header>

      {kana && (
        <div class="notice cs-aviso-kana" data-testid="cs-aviso-kana">
          <p>Esta unidade já usa hiragana e katakana. Se você ainda não lê kana, comece pelo Módulo 0: a próxima lição é “{kana.titulo}”.</p>
          <div class="cs-material">
            <button class="primary" onClick={() => (cursoAberto.value = { unidade: kana.id, bloco: 0, modo: 'modulo0' })} data-testid="cs-ir-modulo0">
              Ir para o Módulo 0
            </button>
            <button class="ghost" onClick={() => (cursoAberto.value = { unidade: 'modulo0', bloco: 0, modo: 'teste-kana' })}>
              Fazer o teste do kana
            </button>
            <button class="ghost" onClick={jaSei} data-testid="cs-ja-sei-kana">
              Já sei ler kana
            </button>
          </div>
        </div>
      )}

      {!feita && !faltaProva && !comecada && (
        <div class="notice cs-ja-sabe" data-testid="cs-ja-sabe">
          <p>Já sabe o que esta unidade ensina? {nivelar ? 'O nivelamento leva você ao lugar certo do curso, ou' : 'Dá para'} fazer a prova direto: passando, a unidade conta como feita.</p>
          <div class="cs-material">
            {nivelar && (
              <button class="ghost" onClick={() => (cursoAberto.value = { unidade: '', bloco: 0, modo: 'nivelamento' })} data-testid="cs-nivelamento-unidade">
                Fazer o nivelamento
              </button>
            )}
            <button class="ghost" onClick={() => abrirProva(unidade)} data-testid="cs-prova-direta">
              Fazer a prova direto
            </button>
          </div>
        </div>
      )}

      {(save.semKanji ?? []).includes(unidade.id) && (
        <p class="notice" data-testid="cs-aviso-sem-kanji">
          Você pulou esta unidade sem os kanji dela. O Continuar traz as partes de kanji dela antes de seguir, porque as próximas unidades usam esses kanji. Elas também estão abertas aqui.
        </p>
      )}

      {!feita && (
        <p class="muted" data-testid="cs-duracao">
          {duracaoDaUnidade(blocos.length)}
        </p>
      )}

      <div class="actions">
        <button class={kana ? 'ghost' : 'primary'} onClick={seguir} data-testid="cs-comecar-unidade">
          {faltaProva ? 'Fazer a prova' : proxima > 0 ? `Continuar da parte ${proxima + 1}` : proxima === 0 ? 'Começar a unidade' : 'Refazer do começo'} <kbd>Enter</kbd>
        </button>
      </div>

      <div class="cs-partes" data-testid="cs-partes">
        {grupos.map((g, n) => {
          const feitasAqui = estados.slice(g.de, g.ate).filter((e) => e === 'feita').length;
          const total = g.ate - g.de;
          return (
            <section key={g.de} class="cs-grupo" data-testid="cs-grupo">
              <header class="cs-grupo-topo">
                <h3>
                  Etapa {n + 1} de {grupos.length} · partes {g.de + 1} a {g.ate}
                </h3>
                <small class="muted">
                  {feitasAqui} de {total} feitas
                </small>
                <span class="bar cs-barra" aria-hidden="true">
                  <i style={{ width: `${(feitasAqui / total) * 100}%` }} />
                </span>
              </header>
              <ol class="cs-grupo-partes">
                {blocos.slice(g.de, g.ate).map((b, k) => {
                  const i = g.de + k;
                  const e = estados[i]!;
                  const resumo = e === 'feita' ? resumoDaParte(b) : [];
                  const previa = e !== 'feita' ? previaDaParte(b) : '';
                  return (
                    <li key={b.id}>
                      <button class={`ghost cs-parte ${e}`} disabled={e === 'trancada'} onClick={() => abrirUnidade(unidade, i)} data-testid="cs-parte-da-unidade" data-estado={e}>
                        <span class="cs-parte-num">{e === 'feita' ? '✓' : i + 1}</span>
                        <span class="cs-parte-txt">
                          {NOME_BLOCO[b.tipo]}
                          {resumo.length > 0 && (
                            <span class="cs-parte-resumo" lang="ja" data-testid="cs-parte-resumo">
                              {' · '}
                              {resumo.map((x, r) => (
                                <span key={r}>
                                  {r > 0 && ' '}
                                  <Furigana texto={x.jp} leitura={x.kana} />
                                </span>
                              ))}
                            </span>
                          )}
                          {previa && (
                            <span class="cs-parte-previa" data-testid="cs-parte-previa">
                              {' · '}
                              {previa}
                            </span>
                          )}
                        </span>
                        <small class="muted">{e === 'feita' ? 'Rever' : e === 'proxima' ? 'A próxima' : <Icone nome="lock" />}</small>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>

      <section class="cs-material-unidade">
        <h2>Prova e material</h2>
        <div class="cs-material">
          {(feita || faltaProva) && (
            <button class="ghost" onClick={() => abrirProva(unidade)} data-testid="cs-prova">
              {feita ? 'Refazer a prova' : 'Fazer a prova'}
            </button>
          )}
          {!feita && !faltaProva && comecada && (
            <button class="ghost" onClick={() => abrirProva(unidade)} data-testid="cs-prova-direta">
              Fazer a prova direto
            </button>
          )}
          {!feita && !faltaProva && comecada && nivelar && (
            <button class="ghost" onClick={() => (cursoAberto.value = { unidade: '', bloco: 0, modo: 'nivelamento' })} data-testid="cs-nivelamento-unidade">
              Fazer o nivelamento
            </button>
          )}
          <button class="ghost" onClick={() => (consultaAberta.value = true)} data-testid="cs-abrir-consulta">
            Consulta de gramática
          </button>
          <button class="ghost" onClick={() => abrirImpresso({ tipo: 'apostila', unidade: unidade.id })} data-testid="cs-apostila">
            Apostila
          </button>
          {unidade.kanji.length > 0 && (
            <button class="ghost" onClick={() => abrirImpresso({ tipo: 'escrita', unidade: unidade.id })}>
              Folha de escrita
            </button>
          )}
          <button class="ghost" onClick={() => abrirImpresso({ tipo: 'cartoes', unidade: unidade.id })}>
            Cartões
          </button>
          {unidade.revisao && feita && (
            <button class="ghost" onClick={() => abrirImpresso({ tipo: 'certificado', unidade: unidade.id })} data-testid="cs-certificado">
              Certificado
            </button>
          )}
        </div>
        {(feita || faltaProva) && <BotoesPraticar unidade={unidade} />}
        {(feita || faltaProva) && <TresFrases unidade={unidade} />}
      </section>
    </main>
  );
}

/** Conferir uma prova feita no papel: o código está no alto da folha. */
function Gabarito() {
  const [texto, setTexto] = useState('');
  const [erro, setErro] = useState(false);
  const [aberta, setAberta] = useState(false);
  const conferir = (e: Event) => {
    e.preventDefault();
    const c = lerCodigo(texto);
    const aberta = !!c && codigoAberto(ensureTentativas(app.data.games), texto);
    setErro(!c);
    setAberta(aberta);
    if (c && !aberta) abrirImpresso({ tipo: 'gabarito', codigo: texto });
  };
  return (
    <form class="cs-gabarito" onSubmit={conferir}>
      <label for="cs-codigo">Fez uma prova no papel? Digite o código do alto da folha para ver o gabarito.</label>
      <div class="cs-gabarito-linha">
        <input id="cs-codigo" value={texto} onInput={(e) => setTexto((e.target as HTMLInputElement).value)} placeholder="U04-K7QH" autocomplete="off" spellcheck={false} data-testid="cs-codigo" />
        <button type="submit">Ver o gabarito</button>
      </div>
      {erro && (
        <p class="lc-retorno" role="status">
          Esse código não existe. Ele começa com a unidade e quatro letras, como U04-K7QH, e às vezes tem mais letras depois. Confira cada uma.
        </p>
      )}
      {aberta && (
        <p class="lc-retorno" role="status" data-testid="cs-codigo-aberto">
          Essa prova ainda está aberta no curso. O gabarito dela abre depois de entregar.
        </p>
      )}
    </form>
  );
}

/* ───────── Tocador ───────── */

function Tocador({ unidade, bloco }: { unidade: Unidade; bloco: number }) {
  const blocos = useMemo(() => blocosDa(unidade), [unidade]);
  const b = blocos[bloco];
  const [feito, setFeito] = useState<{ acertos: number; concluiu: boolean; ganho: Ganho } | null>(null);
  // Parte já feita, aberta de novo pela página da unidade: não conta de novo, e o fim volta para lá.
  const [revendo] = useState(() => revendoParte(cursoSave(), unidade, bloco));
  // "Refazer do começo": revendo em sequência, sem parar à toa nas partes sem exercício.
  const refazendo = revendo && cursoAberto.value?.refazer === true;
  // Parte de unidade vencida que o Continuar trouxe (`pendentes.ts`): é novidade, não revisão.
  const [pendente] = useState(() => revendo && cursoAberto.value?.caminho === true);

  const parar = () => {
    if (revendo) abrirPaginaDaUnidade(unidade);
    else cursoAberto.value = null;
    commit();
  };

  // Esc para em qualquer parte do bloco, até no meio da apresentação.
  useTeclado((tecla) => {
    if (tecla !== 'Escape') return false;
    parar();
    return true;
  });

  const terminar = (acertos = 0) => {
    const concluiu = !revendo && registrarBloco(cursoSave(), unidade, bloco);
    // Cada parte feita paga na hora (antes as moedas só vinham no fim da unidade inteira).
    const ganho = ganhoDaParte(revendo, concluiu, acertos);
    app.data.profile.xp += ganho.xp;
    app.data.profile.coins += ganho.moedas;
    commit();
    // A voz da parte que acabou para, e a legenda dela some.
    calar();
    // Parte sem exercício (objetivo, aula, gramática, notas): a seguinte já abre, sem intervalo.
    if (!concluiu && b && !pausaDepois(b, revendo && !refazendo) && blocos[bloco + 1]) {
      abrirUnidade(unidade, bloco + 1, refazendo);
      return;
    }
    setFeito({ acertos, concluiu, ganho });
  };

  if (!b) {
    cursoAberto.value = null;
    return null;
  }

  return (
    <main class="lc cs">
      <header class="lc-topo">
        <button class="ghost" onClick={parar}>
          ← Parar aqui <kbd>Esc</kbd>
        </button>
        <div>
          <h1>
            {NomeDaUnidade(unidade)} · {unidade.titulo}
          </h1>
          <small class="muted" data-testid="cs-parte">
            Parte {bloco + 1} de {blocos.length} · {NOME_BLOCO[b.tipo]}
          </small>
        </div>
      </header>
      <div class="bar lc-barra" aria-hidden="true">
        <i style={{ width: `${((bloco + (feito ? 1 : 0)) / blocos.length) * 100}%` }} />
      </div>

      {feito ? (
        pendente ? (
          <IntervaloPendente unidade={unidade} onParar={parar} />
        ) : (
          <Intervalo unidade={unidade} bloco={bloco} total={blocos.length} acertos={feito.acertos} concluiu={feito.concluiu} ganho={feito.ganho} revendo={revendo} refazendo={refazendo} onParar={parar} />
        )
      ) : (
        <BlocoView unidade={unidade} bloco={b} revendo={revendo && !pendente} onFim={terminar} />
      )}
    </main>
  );
}

function BlocoView({ unidade, bloco, revendo = false, onFim }: { unidade: Unidade; bloco: Bloco; revendo?: boolean; onFim: (acertos?: number) => void }) {
  // Revendo uma parte já feita, o cartão não diz "Novo".
  const etiqueta = revendo ? 'Revendo' : undefined;
  switch (bloco.tipo) {
    case 'objetivo':
      return <Objetivo unidade={unidade} onFim={onFim} />;
    case 'palavras':
    case 'kanji':
      return <Estudo unidade={unidade} bloco={bloco} etiqueta={etiqueta} onFim={onFim} />;
    case 'gramatica':
      return (
        <Apresentacao
          itens={bloco.pontos.map((p) => cartaoDoPonto(p, unidade.id))}
          etiqueta={etiqueta}
          onFim={() => {
            // O ponto ganha carta de memória: volta na revisão de hoje quando vencer.
            apresentar(app.data.cards, bloco.pontos.map(cartaDoPonto), Date.now());
            onFim();
          }}
          fim="Seguir"
          extra={(it) => <MaisExemplos item={it} />}
        />
      );
    case 'notas':
      return <Notas bloco={bloco} onFim={onFim} />;
    case 'dialogo':
      return <DialogoView dialogo={bloco.dialogo} onFim={onFim} />;
    case 'uso':
      return <UsoView unidade={unidade} exemplos={bloco.exemplos} onFim={onFim} />;
    case 'numeros':
      return <NumerosView onFim={onFim} />;
    case 'revisao':
      return <Revisao unidade={unidade} onFim={onFim} />;
    case 'miniteste':
      return <Miniteste unidade={unidade} onFim={onFim} />;
    case 'aula':
      return <AulaView quadros={bloco.quadros} onFim={onFim} />;
    case 'frases':
      return <MontarView exemplos={bloco.exemplos} onFim={onFim} />;
    case 'completar':
      return <CompletarView unidade={unidade} onFim={onFim} />;
    case 'formas':
      return <FormasView unidade={unidade} pontos={bloco.pontos} onFim={onFim} />;
    case 'ditado':
      return <DitadoView exemplos={bloco.exemplos} onFim={onFim} />;
    case 'leitura':
      return bloco.aplicada ? <LeituraEAplicada leitura={bloco.leitura} aplicada={bloco.aplicada} onFim={onFim} /> : <LeituraView leitura={bloco.leitura} onFim={() => onFim()} />;
    default:
      // Contraste, escuta e leitura aplicada (PartesNovas.tsx).
      return <BlocoNovo unidade={unidade} bloco={bloco} onFim={onFim} />;
  }
}

/** A leitura do A1 e, em seguida, o texto da rua (cartaz, cardápio, placa) da mesma unidade. */
function LeituraEAplicada({ leitura, aplicada, onFim }: { leitura: Leitura; aplicada: LeituraAplicada; onFim: (acertos?: number) => void }) {
  const [rua, setRua] = useState(false);
  return rua ? <AplicadaView leitura={aplicada} onFim={onFim} /> : <LeituraView leitura={leitura} onFim={() => setRua(true)} />;
}

/** Entre um bloco e outro: o que foi feito e o que vem. Enter segue, Esc para. */
function Intervalo({ unidade, bloco, total, acertos, concluiu, ganho, revendo, refazendo = false, onParar }: { unidade: Unidade; bloco: number; total: number; acertos: number; concluiu: boolean; ganho: Ganho; revendo: boolean; refazendo?: boolean; onParar: () => void }) {
  const prox = blocosDa(unidade)[bloco + 1];
  // Refazendo a unidade, o Enter abre a parte seguinte; antes voltava à página e a sequência parava.
  const seguinte = refazendo && prox;
  useTeclado((tecla) => {
    if (!revendo || (tecla !== 'Enter' && tecla !== ' ')) return false;
    if (seguinte) abrirUnidade(unidade, bloco + 1, true);
    else onParar();
    return true;
  });
  if (revendo)
    return (
      <div class="koma lc-quadro" data-testid="cs-intervalo" data-revendo="">
        <div class="lc-conteudo lc-fim">
          <h2 class="cs-titulo">Parte {bloco + 1} revista</h2>
          {acertos > 0 && <p class="lc-linha">{acertos === 1 ? '1 acerto de primeira.' : `${acertos} acertos de primeira.`}</p>}
          <p class="lc-linha">Rever não muda onde você parou no curso.</p>
        </div>
        <div class="actions center">
          <button class={seguinte ? 'ghost' : 'primary'} onClick={onParar} data-testid="cs-voltar-unidade">
            Voltar à unidade {seguinte ? <kbd>Esc</kbd> : <kbd>Enter</kbd>}
          </button>
          {prox && (
            <button class={seguinte ? 'primary' : 'ghost'} onClick={() => abrirUnidade(unidade, bloco + 1, refazendo)} data-testid="cs-rever-proxima">
              Rever a parte {bloco + 2} {seguinte && <kbd>Enter</kbd>}
            </button>
          )}
        </div>
      </div>
    );
  return <IntervaloDoCaminho unidade={unidade} bloco={bloco} total={total} acertos={acertos} concluiu={concluiu} ganho={ganho} onParar={onParar} />;
}

/**
 * O fim de uma parte que tinha ficado para trás numa unidade já vencida. O Enter segue o curso (a
 * próxima que ficou para trás ou a unidade de agora), não a parte seguinte, que já foi feita.
 */
function IntervaloPendente({ unidade, onParar }: { unidade: Unidade; onParar: () => void }) {
  useTeclado((tecla) => {
    if (tecla !== 'Enter' && tecla !== ' ') return false;
    continuarCurso();
    return true;
  });
  return (
    <div class="koma lc-quadro" data-testid="cs-intervalo" data-pendente="">
      <div class="lc-conteudo lc-fim">
        <h2 class="cs-titulo">Parte feita</h2>
        <p class="lc-linha">Esta parte da {nomeDaUnidade(unidade)} tinha ficado para trás. Agora o que ela ensina entra na revisão de hoje, como o resto.</p>
      </div>
      <div class="actions center">
        <button class="ghost" onClick={onParar}>
          Parar aqui <kbd>Esc</kbd>
        </button>
        <button class="primary" onClick={continuarCurso} data-testid="cs-seguir">
          Seguir o curso <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/** O que a parte pagou, em cima do intervalo: "+12 XP  +1 moeda", com uma entrada curta (nada no modo calmo). */
function Ganhou({ ganho }: { ganho: Ganho }) {
  if (ganho.xp === 0 && ganho.moedas === 0) return null;
  return (
    <p class="cs-ganho" data-testid="cs-ganho">
      <span class="cs-ganho-xp">+{ganho.xp} XP</span>
      {ganho.moedas > 0 && (
        <span class="cs-ganho-moeda">
          <span class="coin">●</span> +{ganho.moedas} {ganho.moedas === 1 ? 'moeda' : 'moedas'}
        </span>
      )}
    </p>
  );
}

/** O intervalo de quem segue o curso em ordem. */
function IntervaloDoCaminho({ unidade, bloco, total, acertos, concluiu, ganho, onParar }: { unidade: Unidade; bloco: number; total: number; acertos: number; concluiu: boolean; ganho: Ganho; onParar: () => void }) {
  const seguinte = seguinteDe(unidade);
  const prox = blocosDa(unidade)[bloco + 1];
  const jaVenceu = venceu(cursoSave(), unidade.id);
  const seguir = () => {
    if (!concluiu && prox) abrirUnidade(unidade, bloco + 1);
    else if (!jaVenceu) abrirProva(unidade);
    else if (seguinte) abrirUnidade(seguinte, ondeContinuar(cursoSave(), seguinte));
    else onParar();
  };
  useTeclado((tecla) => {
    if (tecla === 'Enter' || tecla === ' ') {
      seguir();
      return true;
    }
    return false;
  });
  return (
    <div class="koma lc-quadro" data-testid="cs-intervalo">
      <div class="lc-conteudo lc-fim">
        <Ganhou ganho={ganho} />
        {concluiu ? (
          <>
            <h2 class="cs-titulo" data-testid="cs-unidade-feita">
              Partes da {nomeDaUnidade(unidade)} feitas
            </h2>
            <p class="lc-linha">O objetivo era: “Consigo {unidade.consigo}.”</p>
            {jaVenceu ? (
              <p class="lc-linha">A prova desta unidade já foi aprovada. Pode refazê-la pelo mapa quando quiser.</p>
            ) : (
              <p class="lc-linha">
                Agora vem a prova. Passando com 80%, {oQueAbre(unidade)}. Pode fazer agora ou depois: o curso guarda este ponto.
              </p>
            )}
            <BotoesPraticar unidade={unidade} />
            <TresFrases unidade={unidade} />
          </>
        ) : (
          <>
            <h2 class="cs-titulo">
              Parte {bloco + 1} de {total} feita
            </h2>
            {acertos > 0 && <p class="lc-linha">{acertos === 1 ? '1 acerto de primeira.' : `${acertos} acertos de primeira.`}</p>}
            {prox && <p class="lc-linha">A próxima é {NOME_BLOCO[prox.tipo].toLowerCase()}. Pode parar aqui e voltar depois: o curso continua deste ponto.</p>}
          </>
        )}
      </div>
      <div class="actions center">
        <button class="ghost" onClick={onParar}>
          Parar aqui <kbd>Esc</kbd>
        </button>
        <button class="primary" onClick={seguir} data-testid="cs-seguir">
          {concluiu ? (!jaVenceu ? 'Ir para a prova' : seguinte ? NomeDaUnidade(seguinte) : 'Ver o curso') : 'Seguir'} <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/* ───────── Objetivo ───────── */

/** A unidade onde aparece o primeiro kanji: o objetivo dela explica o que é kanji e furigana. */
const PRIMEIRA_COM_KANJI = UNIDADES.find((u) => u.kanji.length > 0);

function Objetivo({ unidade, onFim }: { unidade: Unidade; onFim: () => void }) {
  const anterior = UNIDADES[unidade.ordem - 2];
  // Aquecimento: perguntas das palavras e kanji mais fracos da unidade anterior, antes de começar.
  // Logo depois da revisão de hoje, sem aquecimento: eram 15 perguntas de revisão seguidas.
  const lembrar = useMemo(() => (revisouHaPouco(cursoSave(), Date.now()) ? [] : aquecimentoDa(unidade, app.data.cards, Math.random)), [unidade]);
  // Na unidade 1, o que é kanji e furigana fica numa tela só dela: junto do objetivo eram 101
  // palavras de uma vez (o aluno do zero com TDAH, terceira rodada).
  const [fase, setFase] = useState<'objetivo' | 'kanji' | 'lembrar'>('objetivo');
  const comecar = () => (fase === 'objetivo' && unidade === PRIMEIRA_COM_KANJI ? setFase('kanji') : lembrar.length > 0 ? setFase('lembrar') : onFim());
  useTeclado((tecla) => {
    if (fase === 'lembrar') return false;
    if (tecla === 'Enter' || tecla === ' ') {
      comecar();
      return true;
    }
    return false;
  });
  if (fase === 'lembrar')
    return <PraticaView itens={lembrar} conhecidos={soOVisto(itensAte(unidade.ordem - 1), leiturasVistas(cursoSave()))} cartaoDe={(i) => cartaoDoItem(i, null, unidade)} onFim={() => onFim()} rotulo="Lembrar" />;
  if (fase === 'kanji')
    return (
      <div class="koma lc-quadro" data-testid="cs-o-que-e-kanji">
        <div class="lc-conteudo">
          <span class="gr-tag">Antes de começar</span>
          <h2 class="cs-titulo">Kanji e furigana</h2>
          <p class="lc-linha">Nesta unidade entram os primeiros kanji, os caracteres que o japonês trouxe da China. Cada um tem um sentido e pode ter mais de uma leitura.</p>
          <p class="lc-linha">
            Em cima de todo kanji vem a furigana, a leitura em hiragana pequeno:{' '}
            <span lang="ja" class="cs-kanji-ex">
              <Furigana texto="日本" leitura="にほん" />
            </span>{' '}
            é にほん, “Japão”. Cada kanji volta muitas vezes, e a furigana fica ali até você não precisar mais dela.
          </p>
        </div>
        <div class="actions center">
          <button class="primary" onClick={comecar} data-testid="cs-seguir">
            Começar <kbd>Enter</kbd>
          </button>
        </div>
      </div>
    );
  return (
    <div class="koma lc-quadro" data-testid="cs-objetivo">
      <div class="lc-conteudo">
        <span class="gr-tag">Objetivo</span>
        <h2 class="cs-titulo">Ao final, você vai poder dizer: “Consigo {unidade.consigo}.”</h2>
        {!unidade.revisao && (
          <p class="lc-linha">
            {unidade.palavras.length} palavras, {new Set(unidade.kanji.map((k) => k.k)).size} kanji e {unidade.gramatica.length} {unidade.gramatica.length === 1 ? 'ponto' : 'pontos'} de gramática, em partes curtas.
          </p>
        )}
        {lembrar.length > 0 && (
          <p class="lc-linha" data-testid="cs-aquecimento">
            Antes, {lembrar.length === 1 ? 'uma pergunta' : `${lembrar.length} perguntas`} da {anterior ? nomeDaUnidade(anterior) : ''}, das que
            estão mais fracas na sua memória.
          </p>
        )}
      </div>
      <div class="actions center">
        {lembrar.length > 0 && (
          <button class="ghost" onClick={() => onFim()} data-testid="cs-pular-aquecimento">
            Pular
          </button>
        )}
        <button class="primary" onClick={comecar} data-testid="cs-seguir">
          {unidade === PRIMEIRA_COM_KANJI ? 'Seguir' : 'Começar'} <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/* ───────── Palavras e kanji: apresentar e praticar ───────── */

function Estudo({ unidade, bloco, etiqueta, onFim }: { unidade: Unidade; bloco: Extract<Bloco, { tipo: 'palavras' | 'kanji' }>; etiqueta?: string; onFim: (acertos?: number) => void }) {
  const [fase, setFase] = useState<'apresentar' | 'praticar'>('apresentar');
  const cartoes = useMemo(() => {
    if (bloco.tipo === 'kanji') return bloco.kanji.map((k) => cartaoDoKanji(k, unidade.id));
    return bloco.palavras.map((p) => {
      const k = bloco.kanji?.find((x) => x.k === p.jp);
      return k ? cartaoDaPalavraComKanji(cartaoComFigura(p), k, unidade.id) : cartaoComFigura(p);
    });
  }, [bloco, unidade]);
  const cartas = useMemo(() => (bloco.tipo === 'palavras' ? [...bloco.palavras.map(cartaDaPalavra), ...(bloco.kanji ?? []).flatMap(cartasDoKanji)] : bloco.kanji.flatMap(cartasDoKanji)), [bloco]);

  if (fase === 'apresentar')
    return (
      <Apresentacao
        itens={cartoes}
        etiqueta={etiqueta}
        onFim={() => {
          apresentar(app.data.cards, cartas, Date.now());
          commit();
          setFase('praticar');
        }}
      />
    );
  return <PraticaView itens={itensDoBloco(bloco)} conhecidos={soOVisto(itensAte(unidade.ordem), leiturasVistas(cursoSave(), { unidade, bloco: blocosDa(unidade).indexOf(bloco) }))} cartaoDe={(i) => cartaoDoItem(i, bloco, unidade)} onFim={onFim} />;
}

/** O cartão da palavra, com a figura dela quando o site tem uma. */
function cartaoComFigura(p: Palavra) {
  const f = imagemDoCurso(p, temFigura);
  const img = f ? figuraUrl(f) : undefined;
  return { ...cartaoDaPalavra(p), ...(img ? { img } : {}) };
}

/** O cartão que volta quando a pessoa erra. */
function cartaoDoItem(i: ItemPratica, bloco: Bloco | null, unidade: Unidade) {
  if (i.tipo === 'palavra') {
    const p = (bloco?.tipo === 'palavras' ? bloco.palavras : UNIDADES.flatMap(palavrasDa)).find((x) => `w:${x.jp}` === i.id);
    if (p) return cartaoComFigura(p);
  }
  for (const u of bloco ? [unidade] : UNIDADES) for (const k of u.kanji) if (`k:${k.k}:${k.leitura}` === i.id) return cartaoDoKanji(k, u.id);
  return null;
}

/** Mini-teste: o que a unidade ensinou, com quatro alternativas, como vai ser na prova. */
/** O mini-teste: primeiro as de escolher, depois as palavras digitadas (`minitesteDa`). */
function Miniteste({ unidade, onFim }: { unidade: Unidade; onFim: (acertos?: number) => void }) {
  const { escolher, digitar } = useMemo(() => minitesteDa(unidade, Math.random), [unidade]);
  const [escolhidas, setEscolhidas] = useState<number | null>(escolher.length === 0 ? 0 : null);
  if (escolher.length + digitar.length === 0) return <Vazio texto="Esta unidade não tem palavras para o mini-teste." onFim={onFim} />;
  if (escolhidas === null)
    return (
      <PraticaView
        itens={escolher}
        conhecidos={soOVisto(itensAte(unidade.ordem), leiturasVistas(cursoSave()))}
        cartaoDe={(i) => cartaoDoItem(i, null, unidade)}
        onFim={(a) => (digitar.length > 0 ? setEscolhidas(a) : onFim(a))}
        opcoes={OPCOES_PROVA}
        rotulo="Mini-teste"
      />
    );
  return <EscreverDaRevisao itens={digitar} rotulo="Mini-teste · escrever" onFim={(a) => onFim(escolhidas + a)} />;
}

function Revisao({ unidade, onFim }: { unidade: Unidade; onFim: (acertos?: number) => void }) {
  const itens = useMemo(() => itensDaRevisao(unidade, app.data.cards, Math.random), [unidade]);
  if (itens.length === 0) return <Vazio texto="Ainda não há nada visto para revisar. Faça as unidades antes desta." onFim={onFim} />;
  return <PraticaView itens={itens} conhecidos={soOVisto(itensAte(unidade.ordem), leiturasVistas(cursoSave()))} cartaoDe={(i) => cartaoDoItem(i, null, unidade)} onFim={onFim} />;
}

function PraticaView({
  itens,
  conhecidos,
  cartaoDe,
  onFim,
  opcoes,
  rotulo = 'Prática',
}: {
  itens: ItemPratica[];
  conhecidos: readonly ItemPratica[];
  cartaoDe: (i: ItemPratica) => ReturnType<typeof cartaoDaPalavra> | null;
  onFim: (acertos: number) => void;
  opcoes?: number;
  rotulo?: string;
}) {
  const ref = useRef<Pratica | null>(null);
  ref.current ??= new Pratica(itens, conhecidos, { cards: app.data.cards, now: () => Date.now(), rng: Math.random }, opcoes);
  const pr = ref.current;
  const [, setFrame] = useState(0);
  const redraw = () => setFrame((n) => n + 1);
  const [deNovo, setDeNovo] = useState(false);
  const combo = useRef(0);
  const p = pr.pergunta;
  const item = p?.item;

  // Antes da resposta, só a palavra na pergunta de japonês → português fala: a leitura do kanji e a
  // palavra da pergunta ao contrário seriam a resposta.
  const falaAntes = item?.tipo === 'palavra' && !p?.inversa;
  const ouvir = () => {
    if (item && (falaAntes || pr.resposta)) void tocarSequencia([{ tipo: 'jp', fala: falaDaPalavra(item) }]);
  };

  useLayoutEffect(() => {
    if (falaAntes && !pr.resposta && !deNovo) ouvir();
  }, [p, deNovo]);

  const alvos: Alvo[] = item && pr.resposta ? [item.tipo === 'palavra' ? { t: 'palavra', id: item.id } : { t: 'kanji', c: item.destaque as string, leitura: item.certa }] : [];
  useAprofundar(alvos);

  const responder = (o: string) => {
    const r = pr.responder(o);
    if (!r) return;
    if (r.certa) {
      combo.current++;
      sfx.hit(combo.current);
      acertou(combo.current);
    } else {
      sfx.miss();
      errou();
    }
    commit();
    redraw();
  };

  const seguir = () => {
    if (!pr.resposta) return;
    if (pr.mostrarDeNovo && !deNovo && cartaoDe(pr.mostrarDeNovo)) {
      setDeNovo(true);
      return;
    }
    setDeNovo(false);
    pr.seguir();
    if (pr.fim) onFim(pr.acertos);
    else redraw();
  };

  useTeclado((tecla) => {
    if (tecla === 'Enter' || tecla === ' ') {
      seguir();
      return true;
    }
    if (tecla.toLowerCase() === 'r') {
      ouvir();
      return true;
    }
    if (/^[1-4]$/.test(tecla) && p && !pr.resposta) {
      const o = p.opcoes[Number(tecla) - 1];
      if (o !== undefined) responder(o);
      return true;
    }
    return false;
  });

  if (!p || !item) return null;
  if (deNovo) {
    const c = cartaoDe(item);
    if (c) return <Apresentacao itens={[c]} modo="de-novo" onFim={seguir} />;
  }

  const enunciado = p.inversa
    ? `Qual é “${item.certa}”?`
    : item.tipo === 'palavra'
      ? 'O que quer dizer?'
      : item.jp === item.destaque
        ? `Como se lê ${item.destaque}?`
        : `Em ${item.jp}, como se lê ${item.destaque}?`;
  const kanaDaOpcao = (o: string) => (o === item.jp ? item.kana : p.origem[o]?.kana);
  return (
    <div class="koma lc-quadro" data-testid="cs-pergunta" data-item={item.id} data-inversa={p.inversa ? '1' : undefined}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          {rotulo} · {pr.contador}
        </span>
        <p class="lc-enunciado">{enunciado}</p>
        <div class="lc-grande cs-pergunta-jp" lang="ja">
          {/* A leitura do kanji só aparece depois da resposta: ela é a pergunta. */}
          {p.inversa && !pr.resposta ? '？' : item.tipo === 'palavra' || pr.resposta ? <Furigana texto={item.jp} leitura={item.kana} /> : item.jp}
        </div>
        <div class="lc-opcoes">
          {p.opcoes.map((o, i) => {
            const marca = pr.resposta ? (o === p.certa ? ' certa' : o === pr.resposta.escolhida ? ' errada' : ' apagada') : '';
            return (
              <button key={o} class={`lc-opcao${marca}${classeDaOpcao(o)}`} disabled={!!pr.resposta} onClick={() => responder(o)} data-testid="cs-opcao" data-certa={soNoTeste(o === p.certa ? '1' : undefined)}>
                <kbd>{i + 1}</kbd>{' '}
                {p.inversa ? (
                  <span lang="ja">
                    <Furigana texto={o} leitura={kanaDaOpcao(o) ?? o} />
                  </span>
                ) : (
                  <span lang={item.tipo === 'kanji' ? 'ja' : undefined}>{o}</span>
                )}
              </button>
            );
          })}
        </div>
        {/* Um retorno só: a certa e, no erro, o porquê (antes eram duas caixas vermelhas seguidas). */}
        {pr.resposta && (
          <div class={pr.resposta.certa ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
            <p>
              {pr.resposta.certa ? 'Isso.' : 'A certa é a marcada. Ela volta daqui a pouco.'}{' '}
              <span lang="ja">
                <Furigana texto={item.jp} leitura={item.kana} />
              </span>{' '}
              {item.tipo === 'kanji' ? `: ${item.destaque} = ${item.certa}` : `= ${item.certa}`}
            </p>
            {!pr.resposta.certa && explicacaoDoErro(p, pr.resposta.escolhida) && (
              <p class="lc-explica" data-testid="cs-explica-erro">
                {explicacaoDoErro(p, pr.resposta.escolhida)}
              </p>
            )}
          </div>
        )}
        {pr.resposta && !pr.resposta.certa && pr.ultimoErro && <PorQueErrei erro={{ ...pr.ultimoErro, item: itemDe(item.carta) }} />}
      </div>
      <div class="actions center">
        <button onClick={ouvir} disabled={item.tipo === 'kanji' && !pr.resposta}>
          <Icone nome="volume-2" /> Ouvir <kbd>R</kbd>
        </button>
        <button class="primary" disabled={!pr.resposta} onClick={seguir} data-testid="cs-seguir">
          Seguir <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/**
 * A revisão de hoje (hoje.ts): primeiro os kana, depois as palavras e os kanji. Acabou, o Enter
 * segue o curso de onde parou.
 */
function RevisaoDeHojeTela({ onSair }: { onSair: () => void }) {
  const rev = useMemo(() => revisaoDeHoje(cursoSave(), app.data.cards, Date.now()), []);
  // Cada ponto no formato que cobra o próprio ponto: a forma, a peça dele ou montar a frase.
  const gramatica = useMemo(() => gramaticaDaRevisao(rev.pontos, Math.random), [rev]);
  const lacunas = gramatica.flatMap((g) => (g.tipo === 'lacuna' ? [g.lacuna] : []));
  const formas = gramatica.flatMap((g) => (g.tipo === 'forma' ? [g.forma] : []));
  const montar = gramatica.flatMap((g) => (g.tipo === 'montar' ? [g] : []));
  const digitar = gramatica.flatMap((g) => (g.tipo === 'digitar' ? [g] : []));
  // O cartão de reforço da carta que escapou muitas vezes (hoje.ts, `reforco`), antes das perguntas.
  const reforco = rev.reforco.flatMap((i) => cartaoDoItem(i, null, UNIDADES[0]!) ?? []);
  type Fase = 'kana' | 'reforco' | 'itens' | 'escrever' | 'gramatica' | 'formas' | 'digitar' | 'montar' | 'frases' | 'fim';
  const depoisDe = (f: Fase): Fase => {
    const ordem: Fase[] = ['kana', 'reforco', 'itens', 'escrever', 'gramatica', 'formas', 'digitar', 'montar', 'frases', 'fim'];
    const tem: Record<Fase, boolean> = { kana: rev.kana.length > 0, reforco: reforco.length > 0, itens: rev.itens.length > 0, escrever: rev.escrever.length > 0, gramatica: lacunas.length > 0, formas: formas.length > 0, digitar: digitar.length > 0, montar: montar.length > 0, frases: rev.frases.length > 0, fim: true };
    return ordem.slice(ordem.indexOf(f) + 1).find((x) => tem[x]) ?? 'fim';
  };
  const [fase, setFaseCru] = useState<Fase>(() => (rev.kana.length > 0 ? 'kana' : depoisDe('kana')));
  // A rodada acabou (ou a pessoa parou no meio): a próxima espera a pausa (hoje.ts), e o Continuar
  // leva à lição. Gravado na hora, não num efeito: o Continuar pode vir no mesmo aperto de tecla.
  const marcarRevisada = () => {
    cursoSave().revisouEm = Date.now();
    // As frases das partes feitas desde a última rodada ganham carta (frases-da-revisao.ts).
    semearFrases(cursoSave(), app.data.cards, Date.now());
    commit();
  };
  const setFase = (f: Fase) => {
    if (f === 'fim') marcarRevisada();
    setFaseCru(f);
  };
  const seguir = () => {
    commit();
    continuarCurso();
  };
  const parar = () => {
    marcarRevisada();
    onSair();
  };
  useTeclado((tecla) => {
    if (tecla === 'Escape') {
      parar();
      return true;
    }
    if (fase === 'fim' && (tecla === 'Enter' || tecla === ' ')) {
      seguir();
      return true;
    }
    return false;
  });
  if (fase === 'kana')
    return (
      <TreinoKana
        rotulo="Kana"
        gerar={() => perguntasDosKana(rev.kana, kanaDaRevisao(cursoSave(), app.data.cards), Math.random)}
        onFim={() => {
          commit();
          setFase(depoisDe('kana'));
        }}
      />
    );
  if (fase === 'reforco')
    return (
      <Apresentacao
        itens={reforco}
        modo="de-novo"
        etiqueta="Reforço"
        extra={() => (
          <p class="lc-linha" data-testid="cs-revisao-reforco">
            {avisoDoReforco(reforco.length)}
          </p>
        )}
        onFim={() => setFase(depoisDe('reforco'))}
      />
    );
  if (fase === 'itens')
    return (
      <PraticaView
        itens={rev.itens}
        conhecidos={soOVisto(itensAte(Math.max(1, ateOndeFoi(cursoSave()))), leiturasVistas(cursoSave()))}
        cartaoDe={(i) => cartaoDoItem(i, null, UNIDADES[0]!)}
        onFim={() => setFase(depoisDe('itens'))}
        rotulo="Revisão"
      />
    );
  if (fase === 'escrever') return <EscreverDaRevisao itens={rev.escrever} onFim={() => setFase(depoisDe('escrever'))} />;
  if (fase === 'gramatica') return <CompletarView lacunas={lacunas} rotulo="Revisão de gramática" onFim={() => setFase(depoisDe('gramatica'))} />;
  if (fase === 'formas') return <FormasView unidade={UNIDADES.find((u) => u.ordem === ateOndeFoi(cursoSave())) ?? UNIDADES[0]!} pontos={[]} perguntas={formas} onFim={() => setFase(depoisDe('formas'))} />;
  if (fase === 'digitar') return <DigitarDaRevisao itens={digitar} onFim={() => setFase(depoisDe('digitar'))} />;
  if (fase === 'montar') return <MontarDaRevisao itens={montar} onFim={() => setFase(depoisDe('montar'))} />;
  if (fase === 'frases') return <FrasesDaRevisao frases={rev.frases} onFim={() => setFase('fim')} />;
  return (
    <div class="koma lc-quadro" data-testid="cs-revisao-fim">
      <div class="lc-conteudo">
        <span class="gr-tag">Revisão de hoje</span>
        <h2 class="cs-titulo">Revisão feita.</h2>
        <p class="lc-linha">O que você acabou de lembrar volta mais tarde, cada coisa no seu tempo. Agora o curso segue de onde parou.</p>
        {rev.volta && (
          <p class="lc-linha" data-testid="cs-revisao-volta">
            Bom te ver de volta. Esta rodada foi curta de propósito: o que acumulou vem aos poucos nos próximos dias.
          </p>
        )}
        <FilaDaRevisao />
        <OQueEstaFraco />
      </div>
      <div class="actions center">
        <button class="primary" onClick={seguir} data-testid="cs-revisao-seguir">
          Seguir o curso <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/**
 * A palavra madura volta digitada (hoje.ts, `escrever`): ouvindo (ditado) ou vendo o sentido em
 * português, a pessoa escreve em kana. Lembrar sozinho, não só reconhecer entre 4. A primeira
 * resposta dá a nota (digitado vale "bom", ou "fácil" se veio rápido); errou, a palavra aparece.
 */
/** O que se digita: a leitura do kanji no modo leitura, senão a palavra em kana. */
const respostaDaEscrita = (e: EscritaDaRevisao): string => (e.modo === 'leitura' ? e.item.certa : e.item.kana);
function enunciadoDaEscrita(e: EscritaDaRevisao): string {
  if (e.modo === 'ditado') return 'Ouça a palavra e escreva em kana.';
  if (e.modo === 'leitura') return e.item.jp === e.item.destaque ? `Como se lê ${e.item.destaque}? Escreva em kana.` : `Em ${e.item.jp}, como se lê ${e.item.destaque}? Escreva em kana.`;
  return `Escreva em japonês, em kana: “${e.item.certa}”.`;
}

function EscreverDaRevisao({ itens, onFim, rotulo = 'Revisão · escrever' }: { itens: readonly EscritaDaRevisao[]; onFim: (acertos: number) => void; rotulo?: string }) {
  const [i, setI] = useState(0);
  const acertos = useRef(0);
  const [texto, setTexto] = useState('');
  const [conferido, setConferido] = useState<boolean | null>(null);
  const [aviso, setAviso] = useState('');
  const inicio = useRef(Date.now());
  const campo = useRef<HTMLInputElement>(null);
  const atual = itens[i];
  const ouvir = () => {
    if (atual && (atual.modo === 'ditado' || conferido !== null)) void tocarSequencia([{ tipo: 'jp', fala: falaDaPalavra(atual.item) }]);
  };
  useLayoutEffect(() => {
    inicio.current = Date.now();
    campo.current?.focus();
    if (atual?.modo === 'ditado') ouvir();
  }, [i]);
  const kana = lerRomaji(texto);
  const conferir = () => {
    if (!atual || conferido !== null || !texto.trim()) return;
    const certa = respostaDaEscrita(atual);
    // Com o jp, vale o que o cartão da palavra declara (にっぽん para 日本); a leitura de kanji não.
    const jp = atual.modo === 'leitura' ? undefined : atual.item.jp;
    const dada = lerRomaji(texto, (k) => confereKana(k, certa, jp));
    const ok = confereKana(dada, certa, jp);
    setConferido(ok);
    setAviso(ok && jp ? avisoDoKatakana(dada, jp) : '');
    const enunciado = enunciadoDaEscrita(atual);
    avaliar(app.data.cards, atual.item.carta, notaDaPratica(ok, Date.now() - inicio.current, 'digitado'), Date.now(), ok ? undefined : { exercicio: 'ditado', enunciado, dada, certa });
    commit();
    if (ok) {
      acertou(1);
      acertos.current++;
    } else errou();
    void tocarSequencia([{ tipo: 'jp', fala: falaDaPalavra(atual.item) }]);
  };
  const seguir = () => {
    if (conferido === null) return conferir();
    if (i + 1 < itens.length) {
      setI(i + 1);
      setTexto('');
      setConferido(null);
    } else onFim(acertos.current);
  };
  useTeclado((tecla, ev) => {
    if (tecla === 'Enter') {
      seguir();
      return true;
    }
    if (tecla.toLowerCase() === 'r' && (conferido !== null || ev.target !== campo.current)) {
      ouvir();
      return true;
    }
    return false;
  });
  if (!atual) return null;
  return (
    <div class="koma lc-quadro" data-testid="cs-revisao-escrever" data-modo={atual.modo}>
      <div class="lc-conteudo">
        <span class="gr-tag">{rotulo} · {contador(i, itens.length, itens.length)}</span>
        <p class="lc-enunciado">{enunciadoDaEscrita(atual)}</p>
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
          aria-label="Sua resposta em kana"
          autocomplete="off"
          spellcheck={false}
          data-testid="cs-ditado-campo"
        />
        <p class="cs-ditado-kana" lang="ja" data-testid="cs-ditado-kana">
          {kana || ' '}
        </p>
        {conferido !== null && (
          <>
            <p class={conferido ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
              {conferido ? `Isso.${aviso}` : atual.modo === 'leitura' ? `Ainda não. Ali ${atual.item.destaque} se lê ${atual.item.certa}:` : 'Ainda não. A palavra é esta:'}
            </p>
            <p class="cs-ditado-kana certa" lang="ja">
              <Furigana texto={atual.item.jp} leitura={atual.item.kana} /> · {atual.item.certa}
            </p>
          </>
        )}
      </div>
      <div class="actions center">
        {(atual.modo === 'ditado' || conferido !== null) && (
          <button onClick={ouvir}>
            <Icone nome="volume-2" /> Ouvir <kbd>R</kbd>
          </button>
        )}
        <button class="primary" disabled={!texto.trim()} onClick={seguir} data-testid="cs-seguir">
          {conferido === null ? 'Conferir' : 'Seguir'} <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/**
 * O ponto de forma sem tabela (てください, と思います, つもり) volta como frase com o trecho dele
 * apagado (hoje.ts, `trechoDoPonto`): a pessoa digita o trecho em kana, com a palavra de partida como
 * dica. Lembrar sozinho, não montar com as peças na tela. A primeira resposta dá a nota do ponto.
 */
function DigitarDaRevisao({ itens, onFim }: { itens: readonly { ponto: string; digitar: TrechoDigitado }[]; onFim: () => void }) {
  const [i, setI] = useState(0);
  const [texto, setTexto] = useState('');
  const [conferido, setConferido] = useState<boolean | null>(null);
  const campo = useRef<HTMLInputElement>(null);
  const atual = itens[i];
  useLayoutEffect(() => {
    campo.current?.focus();
  }, [i]);
  const kana = lerRomaji(texto);
  const conferir = () => {
    if (!atual || conferido !== null || !texto.trim()) return;
    const certa = atual.digitar.resposta;
    const ok = confereKana(lerRomaji(texto, (k) => confereKana(k, certa)), certa);
    setConferido(ok);
    avaliarPonto(app.data.cards, atual.ponto, ok, Date.now());
    commit();
    if (ok) acertou(1);
    else errou();
    void tocarSequencia([falaDoExemplo(atual.digitar.exemplo)]);
  };
  const seguir = () => {
    if (conferido === null) return conferir();
    if (i + 1 < itens.length) {
      setI(i + 1);
      setTexto('');
      setConferido(null);
    } else onFim();
  };
  useTeclado((tecla) => {
    if (tecla !== 'Enter') return false;
    seguir();
    return true;
  });
  if (!atual) return null;
  const { exemplo, inicio, fim, dica, resposta } = atual.digitar;
  const pedaco = (ps: readonly { t: string; kana: string }[]) => ps.map((p, n) => <Furigana key={n} texto={p.t} leitura={p.kana} />);
  return (
    <div class="koma lc-quadro" data-testid="cs-revisao-digitar">
      <div class="lc-conteudo">
        <span class="gr-tag">Revisão de gramática · {contador(i, itens.length, itens.length)}</span>
        <p class="lc-enunciado">
          Complete a frase digitando em kana o pedaço que falta.
          {dica.length > 0 && (
            <>
              {' '}Parta de: <span lang="ja">{dica.join('、')}</span>.
            </>
          )}
        </p>
        <p class="cs-ditado-kana" lang="ja">
          {pedaco(exemplo.pecas.slice(0, inicio))}
          <span class="cs-lacuna">{conferido === null ? '＿＿＿' : pedaco(exemplo.pecas.slice(inicio, fim))}</span>
          {pedaco(exemplo.pecas.slice(fim))}
        </p>
        <p class="lc-linha muted">{exemplo.pt}</p>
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
          aria-label="O pedaço que falta, em kana"
          autocomplete="off"
          spellcheck={false}
          data-testid="cs-ditado-campo"
        />
        <p class="cs-ditado-kana" lang="ja" data-testid="cs-ditado-kana">
          {kana || ' '}
        </p>
        {conferido !== null && (
          <p class={conferido ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
            {conferido ? (
              'Isso.'
            ) : (
              <>
                Ainda não. O pedaço é <span lang="ja">{resposta}</span>.
              </>
            )}
          </p>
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
 * O ponto de ordem (hoje.ts, `PONTOS_DE_ORDEM`) volta como frase para montar: uma por vez,
 * e montar sem errar peça conta como acerto do ponto.
 */
function MontarDaRevisao({ itens, onFim }: { itens: readonly { ponto: string; exemplo: Exemplo }[]; onFim: () => void }) {
  const [i, setI] = useState(0);
  const item = itens[i];
  if (!item) return null;
  return (
    <MontarView
      key={i}
      exemplos={[item.exemplo]}
      onFim={(acertos) => {
        avaliarPonto(app.data.cards, item.ponto, acertos > 0, Date.now());
        commit();
        if (i + 1 < itens.length) setI(i + 1);
        else onFim();
      }}
    />
  );
}

/**
 * Quanto falta na fila de revisão e, com o freio ligado (hoje.ts), por que as palavras novas esperam.
 * Sem castigo: é para o que já foi aprendido não escapar.
 */
function FilaDaRevisao() {
  const { faltam, urgentes } = revisaoDeHoje(cursoSave(), app.data.cards, Date.now());
  return (
    <>
      {urgentes > 0 && (
        <p class="lc-linha" data-testid="cs-revisao-urgentes">
          {avisoDosUrgentes(urgentes)}
        </p>
      )}
      {faltam > 0 && (
        <p class="lc-linha" data-testid="cs-revisao-faltam">
          {avisoDasQueFaltam(faltam)}
        </p>
      )}
      {cursoSave().freio && (
        <p class="lc-linha" data-testid="cs-revisao-freio">
          {avisoDoFreio()}
        </p>
      )}
    </>
  );
}

/**
 * O que está fraco (fracos.ts): o que mais escapou da memória e o que venceu há mais tempo. Para o
 * aluno ver onde focar, sem castigo; tudo isso já volta sozinho na revisão.
 */
function OQueEstaFraco() {
  const fracos = oQueEstaFraco(cursoSave(), app.data.cards, Date.now());
  if (fracos.length === 0) return null;
  return (
    <div class="cs-fracos" data-testid="cs-revisao-fracos">
      <p class="lc-linha">O que está mais fraco agora (já volta sozinho nas próximas revisões):</p>
      <ul class="lc-linha">
        {fracos.map((f) => (
          <li key={f.item.carta}>
            {f.item.tipo === 'kanji' && <span lang="ja">{f.item.destaque} em </span>}
            <span lang="ja">
              <Furigana texto={f.item.jp} leitura={f.item.kana} />
            </span>{' '}
            · {f.item.certa} <small class="muted">({detalheDoFraco(f)})</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Vazio({ texto, onFim }: { texto: string; onFim: () => void }) {
  useTeclado((tecla) => {
    if (tecla !== 'Enter' && tecla !== ' ') return false;
    onFim();
    return true;
  });
  return (
    <div class="koma lc-quadro">
      <p class="lc-linha">{texto}</p>
      <div class="actions center">
        <button class="primary" onClick={() => onFim()} data-testid="cs-seguir">
          Seguir <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/* ───────── Notas culturais ───────── */

/** Uma nota por tela: duas juntas passavam de 120 palavras. */
function Notas({ bloco, onFim }: { bloco: Extract<Bloco, { tipo: 'notas' }>; onFim: () => void }) {
  const [i, setI] = useState(0);
  const seguir = () => (i + 1 < bloco.notas.length ? setI(i + 1) : onFim());
  useTeclado((tecla) => {
    if (tecla === 'Enter' || tecla === ' ') {
      seguir();
      return true;
    }
    return false;
  });
  return (
    <div class="koma lc-quadro" data-testid="cs-notas" data-i={i}>
      <div class="lc-conteudo">
        {bloco.notas.length > 1 && (
          <span class="gr-tag">
            Cultura · {i + 1} de {bloco.notas.length}
          </span>
        )}
        {bloco.notas.slice(i, i + 1).map((n) => (
          <section key={n.titulo} class="cs-nota">
            <h2 class="cs-titulo">
              <Misto texto={n.titulo} />
            </h2>
            <p class="lc-linha">
              <Misto texto={n.texto} />
            </p>
            <small class="muted">Fonte: {n.fontes.join('; ')}</small>
          </section>
        ))}
      </div>
      <div class="actions center">
        <button class="primary" onClick={seguir} data-testid="cs-seguir">
          Seguir <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/* ───────── Diálogo ───────── */

/** Uma fala por vez: ela toca, dá um tempo para repetir em voz alta (shadowing) e toca de novo. */
/**
 * Palavras em uso: a frase toca, aparece em japonês, e a pessoa escolhe a tradução. Errou, a frase
 * volta no fim, até cada uma ser entendida uma vez.
 */
export function UsoView({ unidade, exemplos, onFim }: { unidade: Unidade; exemplos: readonly Exemplo[]; onFim: (acertos: number) => void }) {
  const [fila, setFila] = useState(() => perguntasDeUso(unidade, exemplos, Math.random));
  const [base] = useState(fila.length);
  const [voltas, setVoltas] = useState(0);
  const [escolha, setEscolha] = useState<string | null>(null);
  const [acertos, setAcertos] = useState(0);
  const [vistas, setVistas] = useState(0);
  const q = fila[0];
  // A digitada fica muda (e sem legenda) até a resposta: o "Ouvir" mostraria o japonês para copiar.
  const mudo = !!q?.digitar && escolha === null;
  useSemLegenda(mudo);
  const ouvir = () => {
    if (q && !mudo) void tocarSequencia([falaDoExemplo(q.exemplo)]);
  };
  // A digitada (do português para o japonês) só toca depois da resposta: antes seria um ditado.
  useLayoutEffect(() => {
    if (q && !q.digitar) ouvir();
  }, [q]);
  const escolher = (o: string) => {
    if (!q || escolha !== null) return;
    setEscolha(o);
    if (o === q.exemplo.pt) setAcertos((a) => a + 1);
    else setVoltas((v) => v + 1);
    if (q.digitar) ouvir();
  };
  const seguir = () => {
    if (!q || escolha === null) return;
    const resto = fila.slice(1);
    // Errou: a mesma frase volta no fim, com as opções em outra ordem.
    const nova = escolha === q.exemplo.pt ? resto : [...resto, { ...q, opcoes: shuffle(Math.random, q.opcoes) }];
    setEscolha(null);
    setVistas((v) => v + 1);
    if (nova.length === 0) onFim(acertos);
    else setFila(nova);
  };
  useTeclado((tecla) => {
    if (q && !q.digitar && /^[1-3]$/.test(tecla)) {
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
  const certa = escolha === q.exemplo.pt;
  return (
    <div class="koma lc-quadro" data-testid="cs-uso" data-i={vistas}>
      <div class="lc-conteudo">
        <span class="gr-tag">
          Palavras em uso · {contador(vistas, base + voltas, base)}
        </span>
        {!q.digitar && <p class="lc-enunciado">O que quer dizer esta frase?</p>}
        {/* Quem fala, com quem e onde: o registro depende disso (auditoria de 03/12/2026). */}
        {q.exemplo.nota && (
          <p class="lc-ex-nota" data-testid="cs-uso-situacao">
            {q.exemplo.nota}
          </p>
        )}
        {q.digitar && <FraseDigitada key={`${vistas}`} e={q.exemplo} respondida={escolha !== null} onResposta={(ok, dada) => escolher(ok ? q.exemplo.pt : `✗ ${dada}`)} />}
        {(!q.digitar || escolha !== null) && (
          <p class="cs-montada" lang="ja">
            <Furigana texto={q.exemplo.jp} leitura={q.exemplo.kana} />
          </p>
        )}
        {!q.digitar && (
        <div class="cs-pecas">
          {q.opcoes.map((o, n) => (
            <button
              key={o}
              class={`cs-peca${escolha !== null && o === q.exemplo.pt ? ' certa' : ''}${escolha === o && !certa ? ' errada' : ''}`}
              disabled={escolha !== null}
              onClick={() => escolher(o)}
              data-testid="cs-opcao"
              data-certa={soNoTeste(o === q.exemplo.pt ? '1' : undefined)}
            >
              <kbd>{n + 1}</kbd> {o}
            </button>
          ))}
        </div>
        )}
        {escolha !== null && (
          <p class={certa ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
            {certa ? 'Isso.' : q.digitar ? `Um jeito certo é o de cima: ${q.exemplo.jp} Esta volta no fim.` : `Quer dizer: “${q.exemplo.pt}” Esta volta no fim.`}
          </p>
        )}
      </div>
      <div class="actions center">
        <button onClick={ouvir} disabled={mudo} data-testid="cs-uso-ouvir">
          <Icone nome="volume-2" /> Ouvir <kbd>R</kbd>
        </button>
        <button class="primary" disabled={escolha === null} onClick={seguir} data-testid="cs-seguir">
          Seguir <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/**
 * O diálogo em duas fases. Primeiro a conversa inteira, sem tradução, e uma pergunta de
 * compreensão: dá para entender só com o que foi ensinado? Depois, fala por fala, com a tradução,
 * o shadowing (ouvir, repetir no intervalo, ouvir de novo).
 */
function DialogoView({ dialogo: s, onFim }: { dialogo: Dialogo; onFim: () => void }) {
  const [fase, setFase] = useState<'ouvir' | 'pergunta' | 'repetir'>('ouvir');
  const [i, setI] = useState(0);
  const [escolha, setEscolha] = useState<string | null>(null);
  // Ouvir é ouvir: o texto e a legenda ficam escondidos até a resposta, com o texto a um clique
  // para quem travar. Antes o diálogo inteiro aparecia escrito, e dava para ler em vez de ouvir.
  const [verTexto, setVerTexto] = useState(false);
  useSemLegenda((fase === 'ouvir' || (fase === 'pergunta' && escolha === null)) && !verTexto);
  const falas = s.falas;
  const q = s.pergunta;
  const opcoes = useMemo(() => shuffle(Math.random, [q.certa, ...q.erradas]), [q]);
  const tocarTudo = () => {
    const seq: Trecho[] = [];
    falas.forEach((f, n) => {
      if (n > 0) seq.push({ tipo: 'pausa', vezes: 0.6 });
      seq.push(falaDoExemplo(f));
    });
    void tocarSequencia(seq);
  };
  const tocar = (n: number) => {
    const f = falas[n];
    if (!f) return;
    const jp = falaDoExemplo(f);
    void tocarSequencia([jp, { tipo: 'pausa', vezes: 1.2 }, jp]);
  };
  useLayoutEffect(() => {
    if (fase === 'ouvir') tocarTudo();
    else if (fase === 'repetir') tocar(i);
  }, [fase, i]);
  const escolher = (o: string) => {
    if (escolha !== null) return;
    setEscolha(o);
    if (o !== q.certa) {
      const f = falas[q.fala];
      if (f) void tocarSequencia([falaDoExemplo(f)]);
    }
  };
  const seguir = () => {
    if (fase === 'ouvir') setFase('pergunta');
    else if (fase === 'pergunta') {
      if (escolha !== null) setFase('repetir');
    } else if (i + 1 < falas.length) setI(i + 1);
    else onFim();
  };
  useTeclado((tecla) => {
    if (fase === 'pergunta' && /^[1-3]$/.test(tecla)) {
      const o = opcoes[Number(tecla) - 1];
      if (o) escolher(o);
      return true;
    }
    if (tecla === 'Enter' || tecla === ' ') {
      seguir();
      return true;
    }
    if (tecla.toLowerCase() === 'r') {
      if (fase === 'repetir') tocar(i);
      else tocarTudo();
      return true;
    }
    return false;
  });
  const linha = (f: (typeof falas)[number], n: number, comPt: boolean, agora = false) => (
    <li key={n} class={agora ? 'agora' : ''}>
      <span class="lc-quem">{f.quem}</span>
      <span class="lc-fala">
        <Furigana texto={f.jp} leitura={f.kana} />
      </span>
      {comPt && <span class="lc-ex-pt">{f.pt}</span>}
      {comPt && f.nota && (
        <span class="lc-ex-nota" data-testid="cs-dialogo-nota">
          {f.nota}
        </span>
      )}
    </li>
  );
  const resposta = falas[q.fala];
  return (
    <div class="koma lc-quadro" data-testid="cs-dialogo" data-fase={fase}>
      <div class="lc-conteudo">
        <span class="gr-tag">Diálogo · {s.titulo}</span>
        <p class="lc-linha">{s.contexto}</p>
        {fase === 'ouvir' && (
          <>
            <p class="muted">Ouça a conversa inteira, sem ler. O texto e a tradução vêm depois: tente entender só com o que você já sabe.</p>
            {verTexto ? (
              <ol class="cs-falas">{falas.map((f, n) => linha(f, n, false))}</ol>
            ) : (
              <ol class="cs-falas cs-falas-ocultas" data-testid="cs-dialogo-oculto">
                {falas.map((f, n) => (
                  <li key={n}>
                    <span class="lc-quem">{f.quem}</span>
                    <span class="lc-fala muted">……</span>
                  </li>
                ))}
              </ol>
            )}
            {!verTexto && (
              <button class="ghost" onClick={() => setVerTexto(true)} data-testid="cs-dialogo-ver-texto">
                Travou? Ver o texto
              </button>
            )}
          </>
        )}
        {fase === 'pergunta' && (
          <>
            <p class="lc-enunciado" data-testid="cs-dialogo-pergunta">
              {q.pt}
            </p>
            <div class="cs-pecas">
              {opcoes.map((o, n) => (
                <button
                  key={o}
                  class={`cs-peca${escolha !== null && o === q.certa ? ' certa' : ''}${escolha === o && o !== q.certa ? ' errada' : ''}`}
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
              <p class={escolha === q.certa ? 'lc-retorno bom' : 'lc-retorno'} role="status" data-testid="cs-retorno">
                {escolha === q.certa ? 'Isso: você entendeu a conversa.' : `A resposta é: ${q.certa} Está nesta fala:`}
              </p>
            )}
            {escolha !== null && escolha !== q.certa && resposta && (
              <ol class="cs-falas" data-testid="cs-dialogo-resposta">
                {linha(resposta, q.fala, true, true)}
              </ol>
            )}
          </>
        )}
        {fase === 'repetir' && (
          <>
            <p class="muted">Agora fala por fala: ouça, repita em voz alta no intervalo e ouça de novo.</p>
            <ol class="cs-falas">{falas.slice(0, i + 1).map((f, n) => linha(f, n, true, n === i))}</ol>
          </>
        )}
      </div>
      <div class="actions center">
        {fase !== 'pergunta' && (
          <button onClick={() => (fase === 'repetir' ? tocar(i) : tocarTudo())}>
            <Icone nome="volume-2" /> Ouvir <kbd>R</kbd>
          </button>
        )}
        <button class="primary" onClick={seguir} disabled={fase === 'pergunta' && escolha === null} data-testid="cs-seguir">
          {fase === 'ouvir' ? 'Responder' : fase === 'pergunta' ? 'Repetir fala por fala' : i + 1 < falas.length ? 'Próxima fala' : 'Seguir'} <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}
