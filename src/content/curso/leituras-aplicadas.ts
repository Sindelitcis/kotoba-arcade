/**
 * Leitura aplicada do A2 (auditoria de 29/11/2026): um texto da vida real por unidade (aviso, cartaz,
 * e-mail do 店長, folheto da prefeitura), de 150 a 300 caracteres, com 2 ou 3 perguntas de
 * compreensão em português. Só com o que já foi ensinado até a unidade
 * (tests/curso-partes-novas.test.ts confere peça por peça e o tamanho).
 */
import type { ExemploLinha } from './exemplos';

export interface PerguntaDaLeitura {
  pt: string;
  certa: string;
  erradas: readonly [string, string];
}

export interface LeituraAplicadaLinhas {
  /** O tipo do texto, como aparece no alto: "Aviso do prédio", "E-mail do gerente". */
  tipo: string;
  titulo: string;
  /** As linhas do texto; cada uma é uma frase em peças. */
  frases: readonly ExemploLinha[];
  perguntas: readonly PerguntaDaLeitura[];
}

export const LEITURAS_APLICADAS: Readonly<Record<string, LeituraAplicadaLinhas>> = {};
