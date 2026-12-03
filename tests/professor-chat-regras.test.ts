/**
 * A conversa livre (tecla F) com as regras do curso (auditoria de 03/12/2026, pilar 3, L5): antes ela
 * recebia só o nome dos pontos e explicava は e が com as palavras dela.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { REGRAS } from '../src/content/curso/regras';
import { emptySave } from '../src/core/save';
import { blocosDa, ensureCursoSave, registrarProva } from '../src/curso/motor';
import { MAX_RETRATO_CLIENTE, retratoParaOChat } from '../src/professor/contexto';
import { pontosDaPergunta, TITULO_REGRAS } from '../src/professor/pontos';
import { ensureProfessorSave, perguntarAoProfessor } from '../src/professor/cliente';
import { lerPedido, MAX_RETRATO } from '../nuvem/professor';

const DIA = 86_400_000;
const T0 = new Date(2026, 11, 3, 10, 0).getTime();

function alunoAte(n: number) {
  const save = emptySave(T0 - 60 * DIA);
  const curso = ensureCursoSave(save.games);
  curso.pulouKana = true;
  for (const u of UNIDADES.slice(0, n)) {
    curso.feitos[u.id] = blocosDa(u).length;
    curso.concluidas[u.id] = 1;
    registrarProva(curso, u.id, 0.9, true, T0 - 2 * DIA);
  }
  return { save, curso };
}

describe('pontos que a pergunta cita', () => {
  it('as dúvidas clássicas apontam para o ponto do curso', () => {
    expect(pontosDaPergunta('Qual a diferença entre は e が?')[0]).toBe('wa-ga');
    expect(pontosDaPergunta('wa ou ga?')).toContain('wa-ga');
    expect(pontosDaPergunta('Quando uso に e quando uso で?')[0]).toBe('contraste-ni-de');
    expect(pontosDaPergunta('たべている é ação ou estado?')).toContain('te-imasu');
    expect(pontosDaPergunta('Qual a diferença entre たら, ば, と e なら?')).toEqual(expect.arrayContaining(['tara', 'ba', 'to-condicao', 'nara']));
    expect(pontosDaPergunta('O que é condicional?')).toEqual(expect.arrayContaining(['tara', 'ba', 'to-condicao', 'nara']));
    expect(pontosDaPergunta('あげる, くれる e もらう me confundem')[0]).toBe('ageru-kureru-morau');
    expect(pontosDaPergunta('あげる, くれる e もらう me confundem')).not.toContain('ukemi');
    expect(pontosDaPergunta('Por que いい vira よかった?')).toEqual(expect.arrayContaining(['adj-i', 'adj-negativo-passado']));
  });

  it('conversa sem gramática não puxa ponto nenhum', () => {
    expect(pontosDaPergunta('Oi, tudo bem? Como estou indo?')).toEqual([]);
  });
});

describe('retrato da conversa livre com as regras do curso', () => {
  it('leva a regra de cada ponto já ensinado, antes do retrato (fica no cache)', () => {
    const { save, curso } = alunoAte(8);
    const r = retratoParaOChat(save, curso, T0, ['Qual a diferença entre は e が?']);
    expect(r.startsWith(TITULO_REGRAS)).toBe(true);
    expect(r.indexOf(TITULO_REGRAS)).toBeLessThan(r.indexOf('RETRATO DO ALUNO'));
    expect(r).toContain(REGRAS['wa']!.regra);
    expect(r).toContain(REGRAS['wa-ga']!.regra);
    // A regra de um ponto do A2 não vai sem a pergunta citar.
    expect(r).not.toContain(REGRAS['tara']!.regra);
  });

  it('o ponto que a pergunta cita vem no fim com um exemplo do curso; o de depois, com a unidade', () => {
    const { save, curso } = alunoAte(8);
    const r = retratoParaOChat(save, curso, T0, ['Qual a diferença entre たら e ば?']);
    const fim = r.slice(r.indexOf('PONTOS QUE A PERGUNTA CITA'));
    expect(r.indexOf('PONTOS QUE A PERGUNTA CITA')).toBeGreaterThan(r.indexOf('RETRATO DO ALUNO'));
    expect(fim).toContain(REGRAS['tara']!.regra);
    expect(fim).toMatch(/ainda não ensinado: vem na unidade a2-/);
    const ensinado = retratoParaOChat(save, curso, T0, ['wa ou ga?']);
    expect(ensinado.slice(ensinado.indexOf('PONTOS QUE A PERGUNTA CITA'))).toMatch(/wa-ga: a regra está em REGRAS DO CURSO\.\n {2}· exemplo do curso: /);
  });

  it('sem pergunta de gramática, não há o bloco do fim', () => {
    const { save, curso } = alunoAte(2);
    expect(retratoParaOChat(save, curso, T0, ['Como estou indo?'])).not.toContain('PONTOS QUE A PERGUNTA CITA');
  });

  it('no fim do curso cabe no limite da rota, com todas as regras', () => {
    const { save, curso } = alunoAte(UNIDADES.length - 1);
    const r = retratoParaOChat(save, curso, T0, ['Qual a diferença entre たら, ば, と e なら? E あげる e くれる?']);
    expect(r.length).toBeLessThanOrEqual(MAX_RETRATO_CLIENTE);
    expect(MAX_RETRATO_CLIENTE).toBeLessThan(MAX_RETRATO);
    for (const g of UNIDADES.flatMap((u) => u.gramatica)) expect(r, g).toContain(REGRAS[g]!.regra);
    expect(typeof lerPedido({ estrutura: 'x', retrato: r, mensagens: [{ role: 'user', content: 'oi' }] })).toBe('object');
  });

  it('a tela manda o retrato com as regras e os pontos da última pergunta', async () => {
    const { save, curso } = alunoAte(8);
    const enviados: string[] = [];
    const f = (async (_u: string, init?: RequestInit) => {
      enviados.push(String(init?.body));
      return new Response(JSON.stringify({ texto: 'Hoo!' }), { headers: { 'Content-Type': 'application/json' } });
    }) as unknown as typeof fetch;
    const s = ensureProfessorSave({});
    s.mensagens.push({ role: 'user', content: 'Qual a diferença entre は e が?', em: T0 });
    await perguntarAoProfessor(save, curso, s, T0, { f, base: '/api' });
    const corpo = JSON.parse(enviados[0]!) as { retrato: string };
    expect(corpo.retrato).toContain(REGRAS['wa-ga']!.regra);
    expect(corpo.retrato).toContain('PONTOS QUE A PERGUNTA CITA');
  });
});

// Auditoria de 03/12/2026: pilar 1, L10 ("a professora manda conferir fora") e pilar 3, L6 (recusa o que não está no curso).
describe('a persona responde pelo curso', () => {
  it('não manda conferir fora o que o curso ensina', async () => {
    const { PERSONA } = await import('../nuvem/professor');
    expect(PERSONA).not.toMatch(/sugira conferir/);
    expect(PERSONA).toContain('Nunca mande o aluno conferir fora o que o curso ensina');
    expect(PERSONA).toContain('REGRAS DO CURSO ou PONTOS QUE A PERGUNTA CITA');
  });

  it('explica o que ainda não foi ensinado ou não está no curso, sem cobrar e sem recusar', async () => {
    const { PERSONA } = await import('../nuvem/professor');
    expect(PERSONA).toContain('Se ele perguntar de um ponto que ainda não foi ensinado, explique mesmo assim');
    expect(PERSONA).toMatch(/não está no curso \(だった.*\): não recuse/);
  });
});
