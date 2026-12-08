import { useLayoutEffect, useRef } from 'preact/hooks';
import { screen } from '../core/app';
import { camadaAberta } from '../core/help/ajuda';
import { teclaDe } from '../core/teclas';

/** Uma tecla por vez: quem está na tela registra o que faz com ela. */
export type Teclado = (tecla: string, e: KeyboardEvent) => boolean;

export function useTeclado(fn: Teclado): void {
  const ref = useRef(fn);
  ref.current = fn;
  // Antes da pintura: tecla apertada logo que a tela aparece não se perde.
  useLayoutEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Uma tecla, uma ação: a que outra tela já tratou não vale aqui. O Enter da última resposta da
      // revisão terminava a prática e, no mesmo aperto, o "Seguir o curso" da tela que ela abria.
      if (e.defaultPrevented) return;
      if (screen.value !== 'curso' || camadaAberta.value || e.ctrlKey || e.altKey || e.metaKey) return;
      const tecla = teclaDe(e);
      if (tecla === null) return;
      if ((tecla === 'Enter' || tecla === ' ') && focoDeTeclado(e.target)) return;
      if (ref.current(tecla, e)) e.preventDefault();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);
}

/**
 * Botão escolhido pelo Tab: o Enter e o espaço são dele. Botão que ficou com o foco depois de um
 * clique do mouse não: o aluno clicava em Ouvir, apertava Enter para começar e o áudio tocava de novo.
 */
export function focoDeTeclado(alvo: EventTarget | null): boolean {
  if (!(alvo instanceof HTMLElement)) return false;
  // Campo desligado (a frase digitada já conferida) não usa o Enter: ele é do "Seguir".
  const campo = alvo.closest('input, textarea, select');
  if (campo) return !(campo as HTMLInputElement).disabled;
  const botao = alvo.closest('button, a[href]');
  if (!botao) return false;
  // Botão desligado não faz nada com o Enter. A peça do montar vira botão desligado ao ser posta e
  // ficava com o foco: no GitHub Actions o Enter ia para ela, e a frase montada nunca era conferida.
  if (botao instanceof HTMLButtonElement && botao.disabled) return false;
  try {
    return botao.matches(':focus-visible');
  } catch {
    return true;
  }
}
