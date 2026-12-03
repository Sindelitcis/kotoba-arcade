/**
 * A consulta de gramática (`consulta.ts`): busca e lista dos pontos do curso com a regra do cartão,
 * para quando a professora não está (ou para conferir sem perguntar). Abre por cima do curso
 * (mapa, página da unidade) e pela tela da professora.
 */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { cursoSave } from '../core/app';
import { Furigana, Misto } from '../core/Furigana';
import { escrevendoNaProfessora } from '../core/help/ajuda';
import { partesDoPonto } from '../curso/motor';
import { buscarNaConsulta, consultaAberta, itensDaConsulta, ondeVem, type ItemDaConsulta } from './consulta';

const fechar = () => {
  escrevendoNaProfessora.value = false;
  consultaAberta.value = false;
};

function Ponto({ i }: { i: ItemDaConsulta }) {
  const { grande, pt } = partesDoPonto(i.ponto);
  return (
    <article class={`koma cs-consulta-ponto${i.ensinado ? '' : ' trancada'}`} data-testid="cs-consulta-ponto" data-ponto={i.ponto} data-ensinado={i.ensinado ? '1' : undefined}>
      <h3>
        <Misto texto={grande} /> <small class="muted">{i.pt ?? pt}</small>
      </h3>
      {i.ensinado ? (
        <>
          {i.regra && (
            <p>
              <Misto texto={i.regra} />
            </p>
          )}
          {i.exemplo && (
            <p class="cs-consulta-exemplo">
              <span lang="ja">
                <Furigana texto={i.exemplo.jp} leitura={i.exemplo.kana} />
              </span>{' '}
              <span class="muted">{i.exemplo.pt}</span>
            </p>
          )}
          <small class="muted">{i.unidade.id}</small>
        </>
      ) : (
        <p class="muted" data-testid="cs-consulta-vem">
          {ondeVem(i)}.
        </p>
      )}
    </article>
  );
}

export function ConsultaTela() {
  const [busca, setBusca] = useState('');
  const itens = useMemo(() => itensDaConsulta(cursoSave()), []);
  const achados = useMemo(() => buscarNaConsulta(itens, busca), [itens, busca]);
  const campo = useRef<HTMLInputElement>(null);

  useEffect(() => {
    campo.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      fechar();
    };
    addEventListener('keydown', onKey);
    return () => {
      removeEventListener('keydown', onKey);
      escrevendoNaProfessora.value = false;
    };
  }, []);

  const ensinados = achados.filter((i) => i.ensinado);
  const depois = achados.filter((i) => !i.ensinado);
  return (
    <main class="lc cs" data-testid="cs-consulta">
      <header class="lc-topo">
        <button class="ghost" onClick={fechar} data-testid="cs-consulta-fechar">
          ← Voltar <kbd>Esc</kbd>
        </button>
        <div>
          <h1>Consulta de gramática</h1>
          <small class="muted">A regra de cada ponto, do jeito que o curso ensinou.</small>
        </div>
      </header>
      <label class="cs-consulta-busca">
        Procurar (は, たら, ている, condicional, adjetivo…){' '}
        <input
          ref={campo}
          type="search"
          value={busca}
          onInput={(e) => setBusca((e.target as HTMLInputElement).value)}
          onFocus={() => void (escrevendoNaProfessora.value = true)}
          onBlur={() => void (escrevendoNaProfessora.value = false)}
          autocomplete="off"
          spellcheck={false}
          data-testid="cs-consulta-campo"
        />
      </label>
      <p class="muted" role="status" data-testid="cs-consulta-total">
        {ensinados.length} {ensinados.length === 1 ? 'ponto ensinado' : 'pontos ensinados'}
        {busca.trim() ? ' encontrados' : ''}
        {depois.length ? `, ${depois.length} ainda por vir` : ''}.
      </p>
      {ensinados.map((i) => (
        <Ponto key={i.ponto} i={i} />
      ))}
      {!ensinados.length && <p class="notice">Nenhum ponto ensinado com isso ainda.</p>}
      {depois.length > 0 &&
        (busca.trim() ? (
          depois.map((i) => <Ponto key={i.ponto} i={i} />)
        ) : (
          <details class="cs-depois">
            <summary>Ainda vêm ({depois.length})</summary>
            {depois.map((i) => (
              <Ponto key={i.ponto} i={i} />
            ))}
          </details>
        ))}
    </main>
  );
}
