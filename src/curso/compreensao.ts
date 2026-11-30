/**
 * Perguntas de compreensão da leitura do simulado (prova.ts): duas por texto da leitura graduada
 * (quem, onde, por quê, o quê), escritas à mão, em português, só sobre o que o texto conta. `apoio`
 * é a frase do texto que responde (vai no gabarito). Texto sem perguntas aqui cai na pergunta
 * antiga, "qual destas frases o texto diz".
 */
export interface PerguntaDeCompreensao {
  pergunta: string;
  certa: string;
  erradas: readonly [string, string, string];
  apoio: number;
}

export const COMPREENSAO: Readonly<Record<string, readonly PerguntaDeCompreensao[]>> = {};

export function compreensaoDo(unidade: string): readonly PerguntaDeCompreensao[] {
  return COMPREENSAO[unidade] ?? [];
}
