/**
 * Parte dos Ajustes sobre usar no celular e sem internet: em que pé está, o botão de instalar
 * como app e o pedido para o navegador não apagar o progresso sozinho.
 */
import { useState } from 'preact/hooks';
import { ehIos, instalado, instalar, podeInstalar, progressoProtegido, protegerProgresso, semInternet, type EstadoSemInternet } from './registrar';

export const TEXTO_SEM_INTERNET: Record<EstadoSemInternet, string> = {
  pronto:
    'Pronto: o site abre sem internet neste aparelho, e o progresso continua gravando. Figuras e falas ficam guardadas depois da primeira vez que aparecem, então o que você ainda não viu precisa de internet. A Conversa por voz e a Fuku-sensei sempre precisam.',
  preparando: 'Guardando o site neste aparelho para abrir sem internet.',
  desligado: 'O uso sem internet só liga no site publicado.',
  falhou: 'Não deu para guardar o site neste aparelho agora, então ele ainda não abre sem internet. Ele tenta de novo na próxima vez que você abrir.',
  'sem-suporte': 'Este navegador não guarda o site para usar sem internet.',
};

export function AjustesSemInternet() {
  const [recusado, setRecusado] = useState(false);
  const ios = typeof navigator !== 'undefined' && ehIos(navigator.userAgent, navigator.maxTouchPoints ?? 0);
  const temProtecao = typeof navigator !== 'undefined' && !!navigator.storage?.persist;

  const proteger = async () => setRecusado(!(await protegerProgresso()));

  return (
    <>
      <h3 id="sem-internet-titulo">No celular e sem internet</h3>
      <p class="muted" data-testid="sem-internet">
        {TEXTO_SEM_INTERNET[semInternet.value]}
      </p>
      {instalado.value ? (
        <p class="muted">Aberto como app.</p>
      ) : ios ? (
        <p class="muted" data-testid="instalar-ios">
          No iPhone e no iPad: no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início. Aberto por lá, o progresso não some depois de uns dias sem
          estudar.
        </p>
      ) : null}
      <div class="actions">
        {podeInstalar.value && !instalado.value && (
          <button onClick={() => void instalar()} data-testid="instalar-app">
            Instalar como app
          </button>
        )}
        {temProtecao && progressoProtegido.value !== true && (
          <button onClick={() => void proteger()} data-testid="proteger-progresso">
            Proteger o progresso
          </button>
        )}
      </div>
      {progressoProtegido.value === true ? (
        <p class="muted" data-testid="progresso-protegido">
          O navegador não apaga o progresso sozinho, nem quando falta espaço. Limpar os dados do navegador ainda apaga, então o backup continua valendo.
        </p>
      ) : recusado ? (
        <p class="muted">O navegador não deixou agora. Instalar como app costuma resolver.</p>
      ) : null}
    </>
  );
}
