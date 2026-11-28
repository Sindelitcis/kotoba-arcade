/**
 * Os botões "Praticar esta unidade" (no fim da unidade e no mapa) e a faixa que fica no canto do
 * jogo enquanto ele roda só com a unidade, com o caminho de volta para o curso.
 */
import { cursoAberto, go, screen } from '../core/app';
import { foco } from '../core/foco';
import type { Unidade } from '../content/curso';
import { cenaDaUnidade, idDaCena } from './conversa-da-unidade';
import { focarUnidade, focoDaUnidade, jogosDaUnidade } from './praticar';

export function praticarNoJogo(u: Unidade, tela: Parameters<typeof go>[0]): void {
  focarUnidade(u);
  cursoAberto.value = null;
  go(tela);
}

/** A Conversa por voz com a cena do diálogo da unidade: a pessoa fala de si com a IA. */
export function conversarSobre(u: Unidade): void {
  foco.value = { ...focoDaUnidade(u), conversa: idDaCena(u) };
  cursoAberto.value = null;
  go('conversa');
}

/** `compacto`: a versão do mapa, uma linha de botões pequenos junto da apostila e dos cartões. */
export function BotoesPraticar({ unidade, compacto }: { unidade: Unidade; compacto?: boolean }) {
  const jogos = jogosDaUnidade(unidade);
  const conversa = cenaDaUnidade(unidade);
  if (jogos.length === 0 && !conversa) return null;
  return (
    <div class={`cs-praticar${compacto ? ' compacto' : ''}`} data-testid="cs-praticar">
      {compacto ? <span class="cs-praticar-rotulo">Treinar num jogo:</span> : <p class="lc-linha">Treinar esta unidade num jogo, só com o que ela ensinou:</p>}
      <div class="cs-praticar-jogos">
        {jogos.map((j) => (
          <button key={j.tela} class="ghost" onClick={() => praticarNoJogo(unidade, j.tela)} data-testid="cs-praticar-jogo" data-jogo={j.tela} title={j.treina}>
            {j.nome}
            {!compacto && <small>{j.treina}</small>}
          </button>
        ))}
        {conversa && (
          <button class="ghost" onClick={() => conversarSobre(unidade)} data-testid="cs-conversar" title="falar de você com a IA, sobre o tema da unidade">
            Conversar sobre a unidade
            {!compacto && <small>falar de você com a IA, sobre o tema da unidade</small>}
          </button>
        )}
      </div>
    </div>
  );
}

/** No jogo aberto pelo curso: de que unidade é o treino, e a volta. */
export function FaixaTreino() {
  const f = foco.value;
  if (!f?.unidade || screen.value === 'curso' || screen.value === 'hub') return null;
  return (
    <div class="faixa-treino" data-testid="faixa-treino">
      <span>Treino da {f.titulo}</span>
      <button class="ghost" onClick={() => go('hub')} data-testid="faixa-treino-voltar">
        Voltar ao curso
      </button>
    </div>
  );
}
