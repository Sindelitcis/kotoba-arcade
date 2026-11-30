/**
 * O jogo do fliperama aberto antes de o curso ensinar o bastante para ele. Em vez de mostrar o que
 * ainda não foi ensinado (o Memória com 日本の車です no primeiro acesso), a tela diz o que falta e
 * leva de volta ao curso. O recorte em si mora em `curso/ensinado.ts`.
 */
import { signal } from '@preact/signals';
import { useLayoutEffect } from 'preact/hooks';
import { cursoSave, go, screen } from '../core/app';
import { antesDeAbrir, foco } from '../core/foco';
import { Icone } from '../core/Icone';
import { teclaDe } from '../core/teclas';
import { continuarCurso } from '../curso/CursoTela';
import { cursoTerminado, ehJogoDoFliperama, recorteDaMissao, recorteDoJogo, type JogoDoFliperama, type Recorte } from '../curso/ensinado';
import { focoDeTeclado } from '../curso/teclado';

const NOMES: Readonly<Record<JogoDoFliperama, string>> = {
  kanjimon: 'KanjiMon',
  kanabeat: 'Kana Beat',
  roguelike: 'Kotodama',
  aventura: 'Aventura',
  conversa: 'Conversa por voz',
  gramatica: 'Kumitate',
  pecas: 'Kanji em peças',
  kanaimagens: 'Kana em imagens',
  memoria: 'Memória',
  cena: 'Cena Viva',
};

export const foraDoCurso = signal<(Recorte & { tela: JogoDoFliperama }) | null>(null);

/**
 * Liga o recorte: enquanto o curso não termina, todo jogo aberto sem missão nem unidade usa só o
 * que o curso já ensinou. Com o curso todo aprovado, o fliperama fica livre.
 */
export function ligarRecorteDoCurso(): void {
  antesDeAbrir.add((tela) => {
    if (!ehJogoDoFliperama(tela)) {
      // O KanjiDex e o booster ficam dentro do KanjiMon: o recorte dele continua valendo.
      if (tela !== 'kanjidex' && tela !== 'booster') foraDoCurso.value = null;
      return;
    }
    const f = foco.value;
    const save = cursoSave();
    const terminado = cursoTerminado(save);
    // Missão da Jornada: o foco dela continua, só sem o que o curso ainda não ensinou.
    if (f?.missao && !terminado) {
      const r = recorteDaMissao(tela, f, save);
      foco.value = r.foco;
      foraDoCurso.value = r.tem < r.precisa ? { ...r, tela } : null;
      return;
    }
    if ((f && !f.ensinado) || f?.missao || terminado) {
      if (f?.ensinado && !f.missao) foco.value = null;
      foraDoCurso.value = null;
      return;
    }
    const r = recorteDoJogo(tela, save);
    foco.value = r.foco;
    foraDoCurso.value = r.tem < r.precisa ? { ...r, tela } : null;
  });
}

export function AindaNoCurso() {
  const r = foraDoCurso.value;
  useLayoutEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = teclaDe(e);
      if (t === 'Escape') go('hub');
      else if ((t === 'Enter' || t === ' ') && !focoDeTeclado(e.target)) {
        e.preventDefault();
        go('hub');
        continuarCurso();
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);
  if (!r) return null;
  const nome = NOMES[r.tela];
  return (
    <main class="ainda-no-curso" data-testid="ainda-no-curso" data-jogo={r.tela}>
      <section class="panel ainda-no-curso-caixa">
        <span class="hub-rotulo">
          <Icone nome="lock" /> {nome}
        </span>
        <h2>Este jogo abre mais adiante no curso</h2>
        <p>
          Os jogos usam só o que o curso já ensinou, para nada aparecer antes da hora. Este usa {r.oque} e precisa de pelo menos {r.precisa}. Até agora o
          curso ensinou {r.tem}.
        </p>
        <p class="muted">Siga o curso mais um pouco e volte. Nada do que você fez se perde.</p>
        <div class="actions">
          <button
            class="primary"
            onClick={() => {
              go('hub');
              continuarCurso();
            }}
            data-testid="ainda-continuar"
          >
            <Icone nome="play" /> Continuar o curso <kbd>Enter</kbd>
          </button>
          <button class="ghost" onClick={() => go('hub')} data-testid="ainda-voltar">
            Voltar <kbd>Esc</kbd>
          </button>
        </div>
      </section>
    </main>
  );
}

/** Tela do jogo trancado pelo recorte (o `App` mostra no lugar do jogo). */
export const jogoTrancado = (): boolean => !!foraDoCurso.value && foraDoCurso.value.tela === screen.value;
