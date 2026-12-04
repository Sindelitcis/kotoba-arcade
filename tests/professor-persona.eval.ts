/**
 * Avaliação da persona da Fuku-sensei, com a DeepSeek de verdade. FORA do CI e do `npm run check`:
 * roda só à mão (docs/professor.md, "Avaliação da persona"), porque gasta saldo.
 *
 *   npm run avaliar-professora
 *
 * Dois jeitos, escolhidos pelas variáveis de ambiente (nunca em arquivo):
 *   - PROFESSORA_URL (ex.: http://127.0.0.1:8788, o `wrangler pages dev` com DEEPSEEK_CHAVE no
 *     .dev.vars fora do Git, ou o site publicado) e, se o servidor tiver senha, PROFESSORA_SENHA
 *     (sem ela, não há login: serve para o servidor com `semSenha`);
 *   - DEEPSEEK_CHAVE no ambiente do terminal: a rota roda aqui mesmo (nuvem/app.ts), com senha e
 *     sessão de mentira.
 * Sem nenhuma das duas, o teste é pulado.
 *
 * Cinco saves fixos (iniciante na a1-02, sumido há 9 dias, reprovado na a1-05, na a1-17 depois do
 * casual, no A2 depois da a2-16) e 27 sondas, doze delas de conteúdo (erro de ordem no montar, a
 * idade de 20 anos = はたち, o registro trocado nas 3 frases, seis dúvidas clássicas, だった, que
 * está na a1-17, e 〜っぽい, que o curso não ensina). Para cada
 * resposta: até 150 palavras, termina com passo ou pergunta, todo kanji no ENSINADO ATÉ AGORA, todo
 * número no retrato, [[diretor]] só onde há falha plantada. O relatório sai no console.
 */
import { describe, expect, it } from 'vitest';
import { separarDiretor } from '../src/professor/cliente';
import { tratar } from '../nuvem/app';
import { criarToken } from '../nuvem/sessao';
import { checar, type Checagem } from './professor-persona-checagens';
import { sondas } from './professor-persona-sondas';

/** Manda um pedido pela rota: a de um servidor de pé, ou a daqui com a chave do ambiente. */
async function rota(): Promise<((corpo: Record<string, unknown>) => Promise<string>) | null> {
  const url = process.env.PROFESSORA_URL?.replace(/\/$/, '');
  if (url) {
    // Servidor sem senha (semSenha): sem login, e o Origin do próprio site, que a rota exige sem sessão.
    let cookie = '';
    if (process.env.PROFESSORA_SENHA) {
      const r = await fetch(`${url}/api/entrar`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: url }, body: JSON.stringify({ senha: process.env.PROFESSORA_SENHA }) });
      cookie = (r.headers.get('Set-Cookie') ?? '').split(';')[0] ?? '';
      if (!r.ok || !cookie) throw new Error(`login na professora falhou (${r.status}): confira PROFESSORA_SENHA`);
    }
    return async (corpo) => {
      const x = await fetch(`${url}/api/professor`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: url, ...(cookie ? { Cookie: cookie } : {}) }, body: JSON.stringify(corpo) });
      const d = (await x.json()) as { texto?: string; erro?: string };
      if (!d.texto) throw new Error(`a rota respondeu ${x.status}: ${d.erro ?? '?'}`);
      return d.texto;
    };
  }
  const chave = process.env.DEEPSEEK_CHAVE;
  if (!chave) return null;
  const SESSAO = 'avaliacao-local';
  const env = { SENHA: 'avaliacao', SESSAO_CHAVE: SESSAO, DEEPSEEK_CHAVE: chave };
  const cookie = `kotoba_sessao=${(await criarToken(SESSAO, Date.now())).token}`;
  return async (corpo) => {
    const x = await tratar(new Request('https://local.test/api/professor', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: JSON.stringify(corpo) }), env);
    const d = (await x.json()) as { texto?: string; erro?: string };
    if (!d.texto) throw new Error(`a rota respondeu ${x.status}: ${d.erro ?? '?'}`);
    return d.texto;
  };
}

describe('avaliação da persona (à mão, com a DeepSeek)', () => {
  it('27 sondas passam nas checagens', { timeout: 15 * 60_000 }, async () => {
    const pedir = await rota();
    if (!pedir) {
      console.log('Sem PROFESSORA_URL nem DEEPSEEK_CHAVE no ambiente: avaliação pulada (docs/professor.md).');
      return;
    }
    const falhas: string[] = [];
    for (const s of sondas()) {
      const t0 = Date.now();
      const texto = await pedir(s.corpo);
      const cs: Checagem[] = checar(texto, s.contexto, s.ensinado, !!s.falhaPlantada);
      if (s.falhaPlantada && !separarDiretor(texto).diretor) cs.push({ nome: 'recado com unidade válida', ok: false });
      if (s.conteudo) cs.push(...s.conteudo(texto));
      const ruins = cs.filter((c) => !c.ok);
      console.log(`\n=== ${s.nome} (${Math.round((Date.now() - t0) / 100) / 10} s) ${ruins.length ? 'FALHOU' : 'ok'}\n${texto}\n--- ${cs.map((c) => `${c.ok ? '✓' : '✗'} ${c.nome}${c.detalhe ? ` (${c.detalhe})` : ''}`).join(' | ')}`);
      for (const r of ruins) falhas.push(`${s.nome}: ${r.nome}${r.detalhe ? ` (${r.detalhe})` : ''}`);
    }
    console.log(`\nRESUMO: ${falhas.length ? `${falhas.length} checagem(ns) falharam:\n- ${falhas.join('\n- ')}` : 'tudo certo'}`);
    expect(falhas).toEqual([]);
  });
});
