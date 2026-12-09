/**
 * O que só existe para os testes automáticos: a marca da opção certa (`data-certa`), a resposta das
 * questões digitadas (`data-resposta`) e o número das peças do montar (`data-n`). No site publicado
 * nada disso sai no HTML: bastava abrir o inspetor para ver a resposta da prova (avaliação cega de
 * 08/12/2026). Vale no `npm run dev`, no Vitest (modo test) e no build do e2e (`--mode e2e`).
 */
export const MODO_TESTE: boolean = import.meta.env.DEV || import.meta.env.MODE === 'test' || import.meta.env.MODE === 'e2e';

/** O valor no modo de teste; no build de produção, `undefined` (o atributo nem aparece). */
export const soNoTeste = <T,>(valor: T): T | undefined => (MODO_TESTE ? valor : undefined);
