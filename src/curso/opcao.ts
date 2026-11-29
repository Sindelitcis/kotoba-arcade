/**
 * Alternativa só de kana (a leitura de um kanji, um kana do Módulo 0) fica grande: em 1,12rem os
 * traços de ぬ e め, ろ e る se confundiam (auditoria de 29/11/2026).
 */
const SO_KANA = /^[\u3041-\u309f\u30a0-\u30ffー・\s]+$/u;

export const ehSoKana = (texto: string): boolean => SO_KANA.test(texto.trim());

/** A classe extra do botão da alternativa. */
export const classeDaOpcao = (texto: string): string => (ehSoKana(texto) ? ' so-kana' : '');
