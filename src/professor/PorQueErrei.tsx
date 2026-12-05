/**
 * A professora dentro do curso, nos momentos em que ela ajuda (docs/professor.md, "Momentos"):
 *
 * - `PorQueErrei`: no retorno de erro da prática, do completar, das formas, do montar e da prova;
 * - `PlanoDaProva`: no fim da prova reprovada, um plano de 10 minutos com o que errou;
 * - `TresFrases`: no fim da unidade, 3 frases do aluno corrigidas no modo Correção;
 * - `MaisExemplos`: no cartão de gramática.
 *
 * Todos abrem um painel na própria tela, sem tirar o aluno da parte: a pergunta continua esperando
 * e o Seguir continua igual. Cada um manda só o contexto do momento (`local.ts`), atrás da mesma
 * senha da Conversa; sem sessão, o painel pede a senha ali mesmo. Nada abre nem segue sozinho.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Unidade } from '../content/curso';
import { UNIDADES } from '../content/curso';
import type { ItemNovo } from '../content/ensino';
import { app, commit, cursoSave } from '../core/app';
import { escrevendoNaProfessora } from '../core/help/ajuda';
import { entrar, procurarNuvem } from '../games/conversa/cliente';
import { AVISO_DA_FALHA, ensureProfessorSave, ErroProfessor, GUARDADAS, guardarRecado, perguntarNoMomento, recadoGuardado, separarDiretor } from './cliente';
import type { Resultado } from '../curso/prova';
import type { ErroParaExplicar } from './erros';
import { aberturaDaEscritaLivre, aberturaDasTresFrases, contextoDaEscritaLivre, contextoDaProva, contextoDasTresFrases, contextoDoErro, contextoDosExemplos, type PedidoLocal } from './local';
import { TextoDaFuku } from './TextoDaFuku';
import './professor.css';

type Fase = 'fechado' | 'procurando' | 'senha' | 'fora' | 'pronto';
type Msg = { role: 'user' | 'assistant'; content: string };

/** Campo do painel: enquanto tem o foco, as teclas do curso (1-4, R, Enter) são dele. */
const campo = {
  onFocus: () => void (escrevendoNaProfessora.value = true),
  onBlur: () => void (escrevendoNaProfessora.value = false),
  onKeyDown: (e: KeyboardEvent) => e.stopPropagation(),
};

interface PropsPainel {
  rotulo: string;
  pedido: () => PedidoLocal;
  testid: string;
  compacto?: boolean;
  /** Só o painel já aberto aparece; o botão fechado some (o montar depois de a frase ficar certa). */
  soAberto?: boolean;
  /** Quando o aluno escreve primeiro (3 frases): o que aparece no campo e como vira mensagem. */
  pedirTexto?: { dica: string; mensagem: (t: string) => string };
  /** Abre (e manda a `abertura`) sem esperar o clique. */
  abrirSozinho?: boolean;
  /** Avisa quando a primeira resposta chega ou quando não deu (fora do ar, falha, senha). */
  aoTerminar?: (respondeu: boolean) => void;
}

/**
 * A resposta no painel, com o recado para o diretor separado (como na tela da tecla F). Antes a
 * linha "[[diretor]] ..." aparecia crua aqui.
 */
function RespostaDaFuku({ texto }: { texto: string }) {
  const { texto: corpo, diretor } = separarDiretor(texto);
  const [, refazer] = useState(0);
  const prof = ensureProfessorSave(app.data.games);
  return (
    <>
      <TextoDaFuku texto={corpo} />
      {diretor && (
        <div class="prof-diretor" data-testid="prof-diretor">
          <b>Para levar ao diretor:</b> {diretor}{' '}
          {recadoGuardado(prof, diretor) ? (
            <span class="muted" data-testid="prof-diretor-guardado">
              Guardado.
            </span>
          ) : (
            <button
              class="primary small"
              data-testid="prof-diretor-confirmar"
              onClick={() => {
                if (guardarRecado(prof, diretor, Date.now())) commit();
                refazer((n) => n + 1);
              }}
            >
              Confirmar e guardar
            </button>
          )}
        </div>
      )}
    </>
  );
}

/** O painel: abre com um clique, procura a sessão, manda e mostra a resposta chegando. */
export function PainelFuku({ rotulo, pedido, testid, compacto, soAberto, pedirTexto, abrirSozinho, aoTerminar }: PropsPainel) {
  const [fase, setFase] = useState<Fase>('fechado');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [parcial, setParcial] = useState('');
  const [pensando, setPensando] = useState(false);
  const [falha, setFalha] = useState('');
  const [texto, setTexto] = useState('');
  const [senha, setSenha] = useState('');
  const [aviso, setAviso] = useState('');
  const fixo = useRef<PedidoLocal | null>(null);
  useEffect(() => () => void (escrevendoNaProfessora.value = false), []);

  const mandar = async (conteudo: string, antes: Msg[]) => {
    const p = fixo.current;
    if (!p || pensando || !conteudo.trim()) return;
    const pergunta: Msg = { role: 'user', content: conteudo.trim() };
    const lista = [...antes, pergunta];
    setMsgs(lista);
    setTexto('');
    setFalha('');
    setParcial('');
    setPensando(true);
    const prof = ensureProfessorSave(app.data.games);
    try {
      const r = await perguntarNoMomento(p, lista, prof, Date.now(), { aoReceber: setParcial });
      setMsgs([...lista, { role: 'assistant', content: r }]);
      aoTerminar?.(true);
      // A conversa do momento também fica na conversa da professora (tecla F).
      prof.mensagens.push({ role: 'user', content: pergunta.content, em: Date.now() }, { role: 'assistant', content: r, em: Date.now() });
      prof.mensagens = prof.mensagens.slice(-GUARDADAS);
      commit();
    } catch (e) {
      const motivo = e instanceof ErroProfessor ? e.motivo : 'ia';
      setMsgs(antes);
      if (!p.abertura || antes.length) setTexto(pergunta.content);
      setFalha(AVISO_DA_FALHA[motivo]);
      if (motivo === 'sessao') setFase('senha');
      aoTerminar?.(false);
    } finally {
      setPensando(false);
      setParcial('');
    }
  };

  const pronto = () => {
    setFase('pronto');
    const p = fixo.current;
    if (p?.abertura && msgs.length === 0) void mandar(p.abertura, []);
  };

  const abrir = async () => {
    fixo.current ??= pedido();
    setFase('procurando');
    const n = await procurarNuvem();
    if (n.tipo === 'pronto') pronto();
    else {
      setFase(n.tipo === 'senha' ? 'senha' : 'fora');
      aoTerminar?.(false);
    }
  };
  useEffect(() => {
    if (abrirSozinho) void abrir();
  }, []);

  const mandarSenha = async () => {
    if (!senha) return;
    const r = await entrar(senha);
    if (r.ok) {
      setSenha('');
      setAviso('');
      escrevendoNaProfessora.value = false;
      pronto();
      return;
    }
    setAviso(r.erro === 'senha' ? 'Senha errada.' : r.erro === 'tentativas' ? `Muitas tentativas. Espere ${Math.ceil(r.esperar / 60)} min.` : 'A nuvem não respondeu.');
  };

  if (fase === 'fechado' && soAberto) return null;
  if (fase === 'fechado')
    return (
      <button class={`ghost small prof-momento-botao${compacto ? ' compacto' : ''}`} onClick={() => void abrir()} data-testid={testid}>
        {rotulo}
      </button>
    );

  const respondeu = msgs.some((m) => m.role === 'assistant');
  return (
    <section class="prof-momento" data-testid={`${testid}-painel`} data-fase={fase} aria-live="polite">
      <header class="prof-momento-topo">
        <span class="prof-coruja mini" lang="ja" aria-hidden="true">
          先
        </span>
        <b>Fuku-sensei</b>
        <button class="ghost small" onClick={() => setFase('fechado')} aria-label="Fechar o painel da professora">
          Fechar
        </button>
      </header>
      {fase === 'procurando' && <p class="muted">Procurando a professora…</p>}
      {fase === 'fora' && (
        <p class="muted">
          A professora só funciona no site publicado, com internet.{' '}
          <button class="ghost small" onClick={() => void abrir()}>
            Tentar de novo
          </button>
        </p>
      )}
      {fase === 'senha' && (
        <form
          class="cv-form"
          data-testid={`${testid}-senha`}
          onSubmit={(e) => {
            e.preventDefault();
            void mandarSenha();
          }}
        >
          <span class="muted">A professora usa a senha da Conversa.</span>
          <input type="password" value={senha} onInput={(e) => setSenha((e.target as HTMLInputElement).value)} placeholder="Senha" autocomplete="current-password" aria-label="Senha da professora" {...campo} />
          <button type="submit" class="primary small" disabled={!senha}>
            Entrar
          </button>
          {aviso && <span role="alert">{aviso}</span>}
        </form>
      )}
      {fase === 'pronto' && (
        <>
          {msgs.map((m, i) =>
            m.role === 'assistant' ? (
              <div key={i} class="prof-msg ela" data-testid="prof-momento-resposta">
                <RespostaDaFuku texto={m.content} />
              </div>
            ) : i > 0 || pedirTexto ? (
              <div key={i} class="prof-msg eu">
                <TextoDaFuku texto={m.content} />
              </div>
            ) : null,
          )}
          {pensando && (
            <div class="prof-msg ela pensando">{parcial ? <TextoDaFuku texto={separarDiretor(parcial).texto} /> : <p>A coruja está pensando…</p>}</div>
          )}
          {falha && (
            <p class="notice" role="alert">
              {falha}
            </p>
          )}
          {(respondeu || pedirTexto || falha) && (
            <form
              class="prof-form"
              onSubmit={(e) => {
                e.preventDefault();
                void mandar(!respondeu && pedirTexto ? pedirTexto.mensagem(texto) : texto, msgs);
              }}
            >
              <textarea
                value={texto}
                rows={pedirTexto && !respondeu ? 3 : 1}
                maxLength={1500}
                placeholder={pedirTexto && !respondeu ? pedirTexto.dica : 'Responder à Fuku…'}
                aria-label="Mensagem para a professora"
                data-testid={`${testid}-campo`}
                onInput={(e) => setTexto((e.target as HTMLTextAreaElement).value)}
                {...campo}
              />
              <button type="submit" class="primary small" disabled={pensando || !texto.trim()} data-testid={`${testid}-mandar`}>
                Mandar
              </button>
            </form>
          )}
        </>
      )}
    </section>
  );
}

/** O botão do retorno de erro. Uma pergunta nova (outro erro) começa um painel novo. */
export function PorQueErrei({ erro, compacto, soAberto }: { erro: ErroParaExplicar; compacto?: boolean; soAberto?: boolean }) {
  return <PainelFuku key={`${erro.enunciado}|${erro.dada}`} rotulo="Por que errei?" testid="prof-por-que" compacto={compacto} soAberto={soAberto} pedido={() => contextoDoErro(erro, cursoSave())} />;
}

/** A escrita livre do fim da unidade: o texto do aluno vai para a Fuku assim que ele manda. */
export function CorrecaoDaEscritaLivre({ unidade, tarefa, texto, aoTerminar }: { unidade: Unidade; tarefa: { pedido: string; modelo: readonly { jp: string; kana: string; pt: string }[] }; texto: string; aoTerminar: (respondeu: boolean) => void }) {
  return (
    <PainelFuku
      rotulo="A Fuku corrige"
      testid="prof-escrita-livre"
      abrirSozinho
      aoTerminar={aoTerminar}
      pedido={() => ({ ...contextoDaEscritaLivre(unidade, tarefa, cursoSave()), abertura: aberturaDaEscritaLivre(texto) })}
    />
  );
}

/** No fim da prova reprovada: o plano de 10 minutos com o que errou, a melhor nota e as tentativas. */
export function PlanoDaProva({ unidade, erradas, resultado }: { unidade: Unidade; erradas: readonly ErroParaExplicar[]; resultado?: Resultado }) {
  if (!erradas.length) return null;
  return <PainelFuku rotulo="Plano de 10 minutos com a Fuku" testid="prof-plano" pedido={() => contextoDaProva(unidade, erradas, cursoSave(), resultado)} />;
}

/** No fim da unidade: a tarefa de produção livre, corrigida no modo Correção. */
export function TresFrases({ unidade }: { unidade: Unidade }) {
  if (!unidade.gramatica.length || unidade.revisao) return null;
  return (
    <PainelFuku
      rotulo="Escreva 3 frases e a Fuku corrige"
      testid="prof-tres-frases"
      pedido={() => contextoDasTresFrases(unidade, cursoSave())}
      pedirTexto={{ dica: 'Três frases suas com a gramática desta unidade, uma por linha (em kana ou romaji). Se quiser, diga com quem está falando.', mensagem: aberturaDasTresFrases }}
    />
  );
}

/** O ponto do cartão de gramática do curso (`curso:<unidade>:gramatica:<ponto>`). */
export function pontoDoCartao(item: ItemNovo): { ponto: string; unidade: Unidade } | null {
  const m = /^curso:([^:]+):gramatica:(.+)$/.exec(item.chaves[0] ?? '');
  const u = m ? UNIDADES.find((x) => x.id === m[1]) : undefined;
  return m && u ? { ponto: m[2] as string, unidade: u } : null;
}

/** "Mais exemplos" no cartão de gramática. */
export function MaisExemplos({ item }: { item: ItemNovo }) {
  const c = pontoDoCartao(item);
  if (!c) return null;
  return <PainelFuku key={item.chaves[0]} rotulo="Mais exemplos com a Fuku" testid="prof-mais-exemplos" pedido={() => contextoDosExemplos(c.ponto, c.unidade, cursoSave())} />;
}
