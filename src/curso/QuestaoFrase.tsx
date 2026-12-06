/**
 * As questões de frase da prova (prova.ts), iguais na tela e no papel: a frase com a lacuna (sem a
 * tradução quando a questão pede), o texto da leitura (sem furigana no kanji do nível) e, na escuta,
 * nada escrito (a frase só aparece no gabarito).
 */
import { Furigana } from '../core/Furigana';
import type { Trecho } from '../core/sequencia';
import { falaDoExemplo } from './exemplos';
import { audioDaQuestao, type Questao, type QuestaoDeFrase } from './prova';

/** O que toca na questão de ouvir: a conversa fala por fala, com uma pausa entre elas. */
export function falasDaQuestao(q: Questao): Trecho[] {
  return audioDaQuestao(q).flatMap((e, k): Trecho[] => (k > 0 ? [{ tipo: 'pausa', vezes: 0.5 }, falaDoExemplo(e)] : [falaDoExemplo(e)]));
}

export function FraseDaQuestao({ q }: { q: QuestaoDeFrase }) {
  if (q.tipo === 'completar')
    return (
      <>
        <p class="cs-montada pv-frase" lang="ja" data-testid="pv-frase">
          {(q.antes ?? []).map((p, k) => (
            <Furigana key={k} texto={p.t} leitura={p.kana} />
          ))}
          <span class="cs-lacuna">{'　'}</span>
          {(q.depois ?? []).map((p, k) => (
            <Furigana key={k} texto={p.t} leitura={p.kana} />
          ))}
          {q.frase.jp.slice(-1)}
        </p>
        {!q.semTraducao && <p class="muted">“{q.frase.pt}”</p>}
      </>
    );
  // Na conversa, só a situação em português (as falas tocam e não aparecem).
  // 言い換え: a frase de cima, sem a tradução; 用法: a palavra; 発話表現: a situação.
  if (q.tipo === 'iikae')
    return (
      <p class="cs-montada pv-frase" lang="ja" data-testid="pv-frase">
        <Furigana texto={q.frase.jp} leitura={q.frase.kana} sem={q.semFurigana} />
      </p>
    );
  if (q.tipo === 'youhou' && q.palavra)
    return (
      <div class="lc-grande cs-pergunta-jp" lang="ja" data-testid="pv-palavra">
        <Furigana texto={q.palavra.t} leitura={q.palavra.kana} />
      </div>
    );
  if ((q.tipo === 'conversa' || q.tipo === 'hatsuwa') && q.contexto)
    return (
      <p class="muted" data-testid="pv-contexto">
        {q.contexto}
      </p>
    );
  if ((q.tipo === 'texto' || q.tipo === 'compreensao') && q.texto)
    return (
      <div class="pv-texto" lang="ja" data-testid="pv-texto">
        <p class="pv-texto-titulo" lang="pt-BR">
          {q.texto.titulo}
        </p>
        <p>
          {q.texto.frases.map((f) => (
            <Furigana key={f.jp} texto={f.jp} leitura={f.kana} sem={q.semFurigana} />
          ))}
        </p>
      </div>
    );
  return null;
}

/** Uma alternativa: peça em japonês (com furigana) no completar, português nas outras. */
export function OpcaoDeFrase({ q, o }: { q: QuestaoDeFrase; o: string }) {
  if (q.tipo === 'completar' || q.tipo === 'imediata' || q.tipo === 'iikae' || q.tipo === 'youhou' || q.tipo === 'hatsuwa')
    return (
      <span lang="ja">
        <Furigana texto={o} leitura={q.leituras?.[o]} sem={q.semFurigana} />
      </span>
    );
  return <span>{o}</span>;
}
