/**
 * O retorno da resposta e o "Seguir" sempre à vista. Numa tela de 800x600 eles ficavam abaixo da
 * dobra: o aluno respondia e não via nem a correção nem o botão (auditoria de 29/11/2026).
 *
 * Um observador só, no curso inteiro: quando um retorno (`.lc-retorno[role=status]`) aparece, os
 * botões do quadro dele rolam para dentro da tela, pelo caminho mais curto (`block: 'nearest'`), sem
 * animação. Se já estão à vista, nada se mexe.
 */
import { useEffect } from 'preact/hooks';

export function mostrarRetorno(retorno: Element): void {
  const quadro = retorno.closest('.lc-quadro');
  const alvo = quadro?.querySelector('.actions') ?? retorno;
  alvo.scrollIntoView?.({ block: 'nearest' });
}

function retornosEm(n: Node): Element[] {
  if (!(n instanceof Element)) return [];
  const out = n.matches('.lc-retorno[role="status"]') ? [n] : [];
  return [...out, ...n.querySelectorAll('.lc-retorno[role="status"]')];
}

export function useRetornoAVista(): void {
  useEffect(() => {
    const obs = new MutationObserver((mudancas) => {
      for (const m of mudancas)
        for (const n of m.addedNodes) {
          const r = retornosEm(n)[0];
          if (r) {
            mostrarRetorno(r);
            return;
          }
        }
    });
    obs.observe(document.body, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, []);
}
