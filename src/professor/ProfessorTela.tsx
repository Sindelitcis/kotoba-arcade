/**
 * A tela do professor particular: o painel do ritmo (local, sem IA), a conversa com a Fuku-sensei
 * (DeepSeek, pela nuvem) e os recados para o diretor do curso.
 *
 * A resposta aparece enquanto chega (stream). Depois de `DIAS_PARA_VOLTA` dias sem estudar, a
 * abertura é a sessão de volta de 10 minutos (contexto local, `contextoDaVolta`), com o botão que
 * começa pelo Continuar do curso.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { app, commit, cursoSave, diarioSave, go, replaceSave, screen, tick } from '../core/app';
import { dayKey } from '../core/progress';
import { teclaDe } from '../core/teclas';
import { entrar, procurarNuvem } from '../games/conversa/cliente';
import { exportSave } from '../core/save';
import { continuarCurso } from '../curso/CursoTela';
import { dominio } from './contexto';
import { calcularRitmo, dataBr } from './ritmo';
import {
  anotarResposta,
  ATALHO_FALHA,
  AVISO_DA_FALHA,
  DIAS_PARA_VOLTA,
  dolaresDo,
  ensureProfessorSave,
  ErroProfessor,
  guardarRecado,
  PEDIDO_AO_ABRIR,
  pedeRevisaoDoCurso,
  perguntarAoProfessor,
  perguntarNoMomento,
  paraMandar,
  precisaCumprimentar,
  recadoGuardado,
  separarDiretor,
  type MensagemProf,
} from './cliente';
import { contextoDaVolta, type PedidoLocal } from './local';
import { consultaAberta } from './consulta';
import { copiaMelhor, religar, ultimaCopia } from './nuvem';
import { TextoDaFuku } from './TextoDaFuku';
import './professor.css';

type Fase = 'procurando' | 'senha' | 'fora' | 'pronto';

/** Os atalhos: três do ritmo, três pedagógicos e o da revisão do curso (o único que liga o modo profundo). */
export const ATALHOS = [
  'O que eu estudo hoje?',
  'Como está meu ritmo? Quando termino?',
  'Quais palavras eu preciso reforçar?',
  'Explica meu último erro',
  'Me testa em 3 frases',
  'Exemplos do ponto de hoje',
  ATALHO_FALHA,
];


export function ProfessorTela() {
  void tick.value;
  const [fase, setFase] = useState<Fase>('procurando');
  const [senha, setSenha] = useState('');
  const [aviso, setAviso] = useState('');
  const [texto, setTexto] = useState('');
  const [pensando, setPensando] = useState(false);
  const [parcial, setParcial] = useState('');
  const [falha, setFalha] = useState('');
  const [volta, setVolta] = useState(false);
  const fimRef = useRef<HTMLDivElement>(null);
  const prof = ensureProfessorSave(app.data.games);
  const agora = Date.now();
  const ritmo = calcularRitmo(cursoSave(), diarioSave(), app.data.profile.daysPlayed, agora);
  const dom = dominio(app.data.cards, diarioSave(), agora);
  const custo = prof.custo[dayKey(agora)];

  const procurar = async () => {
    setFase('procurando');
    const n = await procurarNuvem();
    setFase(n.tipo === 'pronto' ? 'pronto' : n.tipo === 'senha' ? 'senha' : 'fora');
  };
  useEffect(() => void procurar(), []);

  /** `local`: o pedido vai só com o contexto do momento (a sessão de volta), não com o curso inteiro. */
  const mandar = async (conteudo: string, oculta = false, local?: PedidoLocal) => {
    if (pensando || !conteudo.trim()) return;
    const m: MensagemProf = { role: 'user', content: conteudo.trim(), em: Date.now(), ...(oculta ? { oculta: true as const } : {}) };
    prof.mensagens.push(m);
    commit();
    setTexto('');
    setFalha('');
    setParcial('');
    setPensando(true);
    try {
      const op = { aoReceber: setParcial };
      const r = local ? await perguntarNoMomento(local, paraMandar(prof, Date.now()), prof, Date.now(), op) : await perguntarAoProfessor(app.data, cursoSave(), prof, Date.now(), op);
      anotarResposta(prof, r, Date.now());
      commit();
    } catch (e) {
      const motivo = e instanceof ErroProfessor ? e.motivo : 'ia';
      // A pergunta que falhou sai: senão a próxima iria com duas perguntas seguidas.
      prof.mensagens = prof.mensagens.filter((x) => x !== m);
      commit();
      if (!oculta) setTexto(m.content);
      setFalha(AVISO_DA_FALHA[motivo]);
      if (motivo === 'sessao') setFase('senha');
    } finally {
      setPensando(false);
      setParcial('');
    }
  };

  // Primeira vez no dia: a coruja começa a conversa. Sumido há dias: a sessão de volta de 10 min.
  useEffect(() => {
    if (fase === 'pronto' && precisaCumprimentar(prof, Date.now())) {
      const sumido = (ritmo.diasSemEstudar ?? 0) >= DIAS_PARA_VOLTA;
      if (sumido) {
        const p = contextoDaVolta(app.data, cursoSave(), Date.now());
        setVolta(true);
        void mandar(p.abertura ?? PEDIDO_AO_ABRIR, true, p);
      } else void mandar(PEDIDO_AO_ABRIR, true);
    }
    if (fase === 'pronto') void religar(app.data);
  }, [fase]);

  useEffect(() => fimRef.current?.scrollIntoView?.({ block: 'end' }), [prof.mensagens.length, pensando, parcial]);

  useLayoutEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (screen.value !== 'professor' || teclaDe(e) !== 'Escape') return;
      go('hub');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const mandarSenha = async () => {
    if (!senha) return;
    const r = await entrar(senha);
    if (r.ok) {
      setSenha('');
      setAviso('');
      setFase('pronto');
      return;
    }
    setAviso(r.erro === 'senha' ? `Senha errada.${r.restam > 0 ? ` Mais ${r.restam} tentativa(s) antes de uma pausa.` : ''}` : r.erro === 'tentativas' ? `Muitas tentativas. Espere ${Math.ceil(r.esperar / 60)} min.` : 'A nuvem não respondeu.');
  };

  const trazerCopia = () => {
    const c = copiaMelhor.value;
    if (!c) return;
    replaceSave(exportSave(c.save));
    copiaMelhor.value = null;
    void religar(app.data);
  };

  const confirmarRecado = (diretor: string) => {
    if (guardarRecado(prof, diretor, Date.now())) commit();
  };

  const comecarVolta = () => continuarCurso();
  // Sem ela (teto, saldo, internet), a regra de cada ponto continua na consulta do curso.
  const abrirConsulta = () => {
    consultaAberta.value = true;
    go('curso');
  };

  const visiveis = prof.mensagens.filter((m) => !m.oculta);
  const voltar = (
    <button class="ghost" onClick={() => go('hub')}>
      ← Início <kbd>Esc</kbd>
    </button>
  );

  return (
    <main class="prof" data-testid="professor" data-phase={fase}>
      <header class="km-top">{voltar}</header>

      <section class="prof-painel" data-testid="prof-painel">
        <div class="prof-coruja" lang="ja" aria-hidden="true">
          先
        </div>
        <div class="prof-numeros">
          <h2>Fuku-sensei</h2>
          <div class="prof-stats">
            <span>
              <b data-testid="prof-feitos">{Math.round((ritmo.feitos / ritmo.total) * 100)}%</b> do curso ({ritmo.feitos}/{ritmo.total} passos)
            </span>
            <span>
              <b>{ritmo.diasEstudados}</b> de 14 dias estudados
            </span>
            <span>
              <b>{ritmo.sequencia}</b> {ritmo.sequencia === 1 ? 'dia seguido' : 'dias seguidos'}
            </span>
            <span data-testid="prof-previsao">
              Nesse ritmo, termina em <b>{ritmo.previsao ? dataBr(ritmo.previsao) : '—'}</b>
            </span>
            <span>
              <b>{dom.firmes.length}</b> itens firmes · <b>{dom.fracos.length}</b> para reforçar
            </span>
          </div>
          {dom.fracos.length > 0 && (
            <p class="prof-fracos" lang="ja">
              Reforçar: {dom.fracos.slice(0, 6).map((f) => f.nome.replace(/^kanji /, '')).join(' · ')}
            </p>
          )}
          <p class="prof-custo" data-testid="prof-custo">
            {custo
              ? `Hoje: ${custo.respostas} ${custo.respostas === 1 ? 'resposta' : 'respostas'}, uns US$ ${dolaresDo(custo).toFixed(4)} (no máximo), ${Math.round(custo.ms / custo.respostas / 100) / 10} s em média.`
              : 'Hoje a professora ainda não gastou nada.'}
          </p>
        </div>
      </section>

      {copiaMelhor.value && (
        <p class="notice" role="alert" data-testid="prof-copia">
          A cópia na nuvem tem mais progresso que este navegador ({Object.keys(copiaMelhor.value.save.cards).length} cartas, de {new Date(copiaMelhor.value.em).toLocaleString('pt-BR')}).{' '}
          <button class="primary small" onClick={trazerCopia} data-testid="prof-trazer">
            Trazer o progresso da nuvem
          </button>
        </p>
      )}

      {fase === 'procurando' && <p class="muted">Procurando a nuvem…</p>}
      {fase === 'fora' && (
        <section class="av-panel">
          <p>A nuvem não respondeu. O professor só funciona no site publicado, com internet.</p>
          <button class="primary" onClick={() => void procurar()}>
            Tentar de novo
          </button>
        </section>
      )}
      {fase === 'senha' && (
        <section class="av-panel" data-testid="prof-senha">
          <p>O professor usa a mesma senha da Conversa. Este navegador lembra por 30 dias.</p>
          <form
            class="cv-form"
            onSubmit={(e) => {
              e.preventDefault();
              void mandarSenha();
            }}
          >
            <input type="password" value={senha} onInput={(e) => setSenha((e.target as HTMLInputElement).value)} placeholder="Senha" autocomplete="current-password" aria-label="Senha" />
            <button type="submit" class="primary" disabled={!senha}>
              Entrar
            </button>
          </form>
          {aviso && (
            <p class="notice" role="alert">
              {aviso}
            </p>
          )}
        </section>
      )}

      {fase === 'pronto' && (
        <section class="prof-chat" data-testid="prof-chat">
          <div class="prof-msgs" aria-live="polite">
            {visiveis.length === 0 && !pensando && <p class="muted">Pergunte o que quiser sobre o seu estudo.</p>}
            {visiveis.map((m, i) => {
              const { texto: corpo, diretor } = m.role === 'assistant' ? separarDiretor(m.content) : { texto: m.content, diretor: null };
              const guardado = diretor ? recadoGuardado(prof, diretor) : false;
              return (
                <div key={`${m.em}-${i}`} class={`prof-msg ${m.role === 'user' ? 'eu' : 'ela'}`} data-testid={m.role === 'user' ? 'prof-msg-eu' : 'prof-msg-ela'}>
                  <TextoDaFuku texto={corpo} />
                  {diretor && (
                    <div class="prof-diretor" data-testid="prof-diretor">
                      <b>Para levar ao diretor:</b> {diretor}{' '}
                      {guardado ? (
                        <span class="muted" data-testid="prof-diretor-guardado">
                          Guardado.
                        </span>
                      ) : (
                        <button class="primary small" onClick={() => confirmarRecado(diretor)} data-testid="prof-diretor-confirmar">
                          Confirmar e guardar
                        </button>
                      )}{' '}
                      <button class="ghost small" onClick={() => void navigator.clipboard?.writeText(diretor)}>
                        Copiar
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            {pensando && (
              <div class="prof-msg ela pensando" data-testid="prof-pensando">
                {parcial ? (
                  <TextoDaFuku texto={separarDiretor(parcial).texto} />
                ) : (
                  <p>{pedeRevisaoDoCurso(prof.mensagens[prof.mensagens.length - 1]?.content ?? '') ? 'A coruja está lendo o curso inteiro… (uns 20 segundos)' : 'A coruja está pensando…'}</p>
                )}
              </div>
            )}
            <div ref={fimRef} />
          </div>
          {volta && !pensando && (
            <button class="primary" onClick={comecarVolta} data-testid="prof-volta">
              Começar os 10 minutos
            </button>
          )}
          {falha && (
            <p class="notice" role="alert" data-testid="prof-falha">
              {falha}{' '}
              <button class="ghost small" onClick={abrirConsulta} data-testid="prof-consulta">
                Abrir a consulta de gramática
              </button>
            </p>
          )}
          <div class="prof-atalhos">
            {ATALHOS.map((a) => (
              <button key={a} class="ghost small" disabled={pensando} onClick={() => void mandar(a)}>
                {a}
              </button>
            ))}
          </div>
          <form
            class="prof-form"
            onSubmit={(e) => {
              e.preventDefault();
              void mandar(texto);
            }}
          >
            <textarea
              value={texto}
              rows={2}
              maxLength={2000}
              placeholder="Escreva para a Fuku-sensei…"
              aria-label="Mensagem para o professor"
              data-testid="prof-campo"
              onInput={(e) => setTexto((e.target as HTMLTextAreaElement).value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void mandar(texto);
                }
              }}
            />
            <button type="submit" class="primary" disabled={pensando || !texto.trim()} data-testid="prof-mandar">
              Mandar
            </button>
          </form>
          {prof.diretor.length > 0 && (
            <details class="prof-lista-diretor" data-testid="prof-lista-diretor">
              <summary>Recados para o diretor ({prof.diretor.length})</summary>
              <ul>
                {prof.diretor.map((d) => (
                  <li key={d.em}>
                    {new Date(d.em).toLocaleDateString('pt-BR')}: {d.texto}
                  </li>
                ))}
              </ul>
            </details>
          )}
          <p class="muted prof-rodape">{ultimaCopia.value ? `Progresso salvo na nuvem em ${new Date(ultimaCopia.value).toLocaleString('pt-BR')}.` : 'O progresso vai para a nuvem enquanto você estuda.'}</p>
        </section>
      )}
    </main>
  );
}
