/**
 * Escuta de tarefa e resposta imediata (auditoria de 29/11/2026), no formato do 聴解 do JLPT:
 *
 * - tarefa (課題理解): uma conversa de 6 a 10 falas, só no áudio, e uma pergunta do tipo "o que a
 *   pessoa vai fazer primeiro?". O texto só aparece depois da resposta.
 * - imediatas (即時応答): uma fala só no áudio e três respostas em japonês; a pessoa escolhe a que
 *   cabe. A errada explica por que não serve.
 *
 * Só com o que já foi ensinado até a unidade (tests/curso-partes-novas.test.ts).
 */
import type { FalaDoDialogo, PerguntaDoDialogo } from './dialogos';
import type { ExemploLinha } from './exemplos';

export interface TarefaDeEscuta {
  contexto: string;
  falas: readonly FalaDoDialogo[];
  pergunta: PerguntaDoDialogo;
}

export interface RespostaImediata {
  /** Quem fala e o que diz (só no áudio). */
  quem: string;
  fala: ExemploLinha;
  /** A primeira é a certa (a tela embaralha). */
  respostas: readonly [ExemploLinha, ExemploLinha, ExemploLinha];
  /** Por que a certa é a certa. */
  porque: string;
}

export interface EscutaLinhas {
  tarefa?: TarefaDeEscuta;
  imediatas: readonly RespostaImediata[];
}

export const ESCUTAS: Readonly<Record<string, EscutaLinhas>> = {};
