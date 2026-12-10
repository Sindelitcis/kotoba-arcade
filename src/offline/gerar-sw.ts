/**
 * Monta o `sw.js` publicado a partir do molde `src/offline/sw.js` e da lista de arquivos que o
 * build gerou (plugin `swDoSite` em `vite.config.ts`). Sem dependência de Node, para o teste
 * usar igual.
 */

/** O que entra na instalação: o código e as fontes (o resto vem na primeira vez que aparece). */
export function guardarNaInstalacao(arquivos: readonly string[]): string[] {
  return arquivos.filter((a) => a.startsWith('assets/') && /\.(js|css|woff2?)$/.test(a)).sort();
}

/** Um número curto que muda quando a lista muda: faz o navegador ver que o `sw.js` é outro. */
export function versaoDaLista(arquivos: readonly string[]): string {
  let h = 2166136261;
  for (const c of [...arquivos].sort().join('\n')) {
    h ^= c.codePointAt(0) ?? 0;
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(36);
}

/** O `sw.js` pronto: o molde com a versão, o que guardar na instalação e os arquivos da versão. */
export function gerarSw(molde: string, arquivos: readonly string[]): string {
  const daVersao = arquivos.filter((a) => a.startsWith('assets/')).sort();
  const marcas = ["'__VERSAO__'", '/*__GUARDAR__*/ []', '/*__ATUAIS__*/ []'];
  for (const m of marcas) if (!molde.includes(m)) throw new Error(`O molde do sw.js perdeu a marca ${m}`);
  return molde
    .replace("'__VERSAO__'", JSON.stringify(versaoDaLista(daVersao)))
    .replace('/*__GUARDAR__*/ []', JSON.stringify(guardarNaInstalacao(daVersao)))
    .replace('/*__ATUAIS__*/ []', JSON.stringify(daVersao));
}
