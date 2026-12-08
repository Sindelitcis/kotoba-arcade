/** O diário, o ritmo, o contexto e a conversa do professor (src/professor/). */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { avaliar, apresentar } from '../src/core/ensino';
import { dayKey } from '../src/core/progress';
import { emptySave } from '../src/core/save';
import { blocosDa, ensureCursoSave } from '../src/curso/motor';
import { LOTES_DO_MODULO } from '../src/curso/modulo0';
import { frasesDaUnidade } from '../src/curso/frases-da-revisao';
import { anotarPassos, anotarResposta, ensureDiarioSave, PAUSA_MAX_MS } from '../src/professor/diario';
import { calcularRitmo, passosFeitos, passosTotais } from '../src/professor/ritmo';
import { dominio, estruturaDoCurso, nomeDoItem, retratoDoAluno } from '../src/professor/contexto';
import { ATALHO_FALHA, dolaresDo, ensureProfessorSave, guardarRecado, paraMandar, pedeRevisaoDoCurso, PEDIDO_AO_ABRIR, precisaCumprimentar, registrarUso, separarDiretor, anotarResposta as anotarFala } from '../src/professor/cliente';
import { recadoDaCoruja } from '../src/professor/coruja';
import { copiaEhMelhor } from '../src/professor/nuvem';

const DIA = 86_400_000;
const T0 = new Date(2026, 10, 29, 10, 0).getTime();

describe('diário', () => {
  it('conta respostas, acertos e minutos; pausa longa não vira estudo', () => {
    const d = ensureDiarioSave({}, T0);
    anotarResposta(d, 'w:山#meaning', true, T0);
    anotarResposta(d, 'w:山#reading', false, T0 + 60_000);
    anotarResposta(d, 'w:川#meaning', true, T0 + 60_000 + PAUSA_MAX_MS + 1);
    const hoje = d.dias[dayKey(T0)]!;
    expect(hoje.respostas).toBe(3);
    expect(hoje.certas).toBe(2);
    // 20 s da primeira + 1 min + 20 s da que veio depois da pausa.
    expect(hoje.minutos).toBeCloseTo(1 + 40 / 60, 1);
    // O item junta as habilidades: 山 teve um acerto e um erro.
    expect(d.itens['w:山']).toEqual({ c: 1, e: 1, u: T0 + 60_000, ue: T0 + 60_000 });
  });

  it('toda resposta dada pelo avaliar() entra no diário', async () => {
    const { ouvintesDeAvaliacao } = await import('../src/core/ensino');
    const vistos: string[] = [];
    const fn = (k: string, c: boolean) => void vistos.push(`${k}:${c}`);
    ouvintesDeAvaliacao.add(fn);
    const cards = {};
    apresentar(cards, ['w:山#meaning'], T0);
    avaliar(cards, 'w:山#meaning', { correct: false }, T0);
    ouvintesDeAvaliacao.delete(fn);
    expect(vistos).toEqual(['w:山#meaning:false']);
  });

  it('passos do dia só crescem e o começo do diário vira a base', () => {
    const d = ensureDiarioSave({}, T0);
    anotarPassos(d, 10, T0);
    anotarPassos(d, 12, T0 + 1000);
    anotarPassos(d, 11, T0 + 2000);
    expect(d.base).toBe(10);
    expect(d.dias[dayKey(T0)]!.passos).toBe(12);
    // Dia seguinte sem andar: não cria dia vazio.
    anotarPassos(d, 12, T0 + DIA);
    expect(d.dias[dayKey(T0 + DIA)]).toBeUndefined();
  });

  it('save estragado vira diário limpo, sem perder o que dá para ler', () => {
    const g: Record<string, unknown> = { diario: { dias: { '2026-11-01': { respostas: 'x', certas: 2, minutos: 3 }, lixo: {} } } };
    const d = ensureDiarioSave(g, T0);
    expect(Object.keys(d.dias)).toEqual(['2026-11-01']);
    expect(d.dias['2026-11-01']!.respostas).toBe(0);
    expect(d.itens).toEqual({});
  });
});

describe('ritmo e previsão', () => {
  it('o total conta o Módulo 0, cada parte e cada prova', () => {
    expect(passosTotais()).toBe(LOTES_DO_MODULO.length + UNIDADES.reduce((n, u) => n + blocosDa(u).length + 1, 0));
  });

  it('nesse ritmo: passos que faltam divididos pelos passos por dia corrido', () => {
    const save = emptySave(T0 - 30 * DIA);
    const curso = ensureCursoSave(save.games);
    const d = ensureDiarioSave(save.games, T0 - 30 * DIA);
    anotarPassos(d, 0, T0 - 30 * DIA);
    curso.pulouKana = true; // passos de agora = lotes do Módulo 0
    const feitos = passosFeitos(curso);
    // 14 passos nos últimos 14 dias: 1 por dia.
    d.dias[dayKey(T0 - 14 * DIA)] = { respostas: 1, certas: 1, minutos: 5, passos: feitos - 14 };
    const r = calcularRitmo(curso, d, [dayKey(T0 - 1 * DIA), dayKey(T0)], T0);
    expect(r.passosNaJanela).toBe(14);
    expect(r.porDia).toBe(1);
    expect(r.previsao).toBe(dayKey(T0 + (passosTotais() - feitos) * DIA));
    expect(r.sequencia).toBe(2);
    expect(r.diasSemEstudar).toBe(0);
  });

  it('sem ritmo, nada de previsão inventada', () => {
    const save = emptySave(T0);
    const r = calcularRitmo(ensureCursoSave(save.games), ensureDiarioSave(save.games, T0), [], T0);
    expect(r.previsao).toBeNull();
    expect(r.diasSemEstudar).toBeNull();
    expect(recadoDaCoruja(r)).toContain('Fuku');
  });

  it('a coruja cobra quem sumiu', () => {
    const save = emptySave(T0);
    const r = calcularRitmo(ensureCursoSave(save.games), ensureDiarioSave(save.games, T0), [dayKey(T0 - 5 * DIA)], T0);
    expect(r.diasSemEstudar).toBe(5);
    expect(recadoDaCoruja(r)).toMatch(/5 dias/);
  });
});

describe('contexto', () => {
  it('a estrutura tem todas as unidades, com partes, gramática e palavras', () => {
    const e = estruturaDoCurso();
    for (const u of UNIDADES) expect(e).toContain(`[${u.id}]`);
    expect(e).toContain('MÓDULO 0');
    expect(e).toMatch(/Partes: .*› Prova/);
    expect(e).toMatch(/Palavras \(\d+\):/);
  });

  it('o retrato mostra o que precisa de reforço, com acertos, erros e data', () => {
    const save = emptySave(T0 - 10 * DIA);
    const curso = ensureCursoSave(save.games);
    const d = ensureDiarioSave(save.games, T0 - 10 * DIA);
    apresentar(save.cards, ['w:あに#meaning', 'w:やま#meaning'], T0 - 3 * DIA);
    for (let i = 0; i < 3; i++) anotarResposta(d, 'w:あに#meaning', false, T0 - 2 * DIA + i);
    anotarResposta(d, 'w:あに#meaning', true, T0 - 2 * DIA + 10);
    save.profile.daysPlayed.push(dayKey(T0 - 2 * DIA));
    const texto = retratoDoAluno(save, curso, T0);
    expect(texto).toContain('あに: 1✓ 3✗');
    expect(texto).toContain(`último erro ${dayKey(T0 - 2 * DIA)}`);
    expect(texto).toContain(`${dayKey(T0 - 2 * DIA)}: 4 resp., 25%`);
    expect(texto).toContain('Último estudo há 2 dia(s)');
    expect(dominio(save.cards, d, T0).fracos.map((f) => f.item)).toEqual(['w:あに']);
  });

  it('nomes legíveis dos itens', () => {
    expect(nomeDoItem('w:名前')).toBe('名前');
    expect(nomeDoItem('k:山')).toBe('kanji 山');
    expect(nomeDoItem('g:desu')).toMatch(/^gramática desu/);
  });

  it('as frases da revisão (P5-M8) têm nome: a fala da resposta imediata, a frase do contraste, o título da nota', () => {
    const todas = UNIDADES.flatMap(frasesDaUnidade);
    for (const tipo of ['imediata', 'contraste', 'nota'] as const) expect(todas.some((f) => f.tipo === tipo)).toBe(true);
    for (const f of todas) {
      const nome = nomeDoItem(f.carta);
      expect(nome).not.toBe(f.carta);
      expect(nome).toContain(f.tipo === 'imediata' ? f.imediata.fala.jp : f.tipo === 'contraste' ? f.item.frase.jp : f.nota.titulo);
      expect(nome).toContain(f.unidade.id);
    }
    expect(nomeDoItem('f:esc:nada:0')).toBe('f:esc:nada:0');
  });
});

describe('conversa', () => {
  it('o recado para o diretor sai da resposta e só é guardado quando o aluno confirma, uma vez', () => {
    const s = ensureProfessorSave({});
    const resp = 'Boa! Mas achei uma falha.\n[[diretor]] Unidade a1-03: usa 何人 antes do contador 人.';
    expect(separarDiretor(resp)).toEqual({ texto: 'Boa! Mas achei uma falha.', diretor: 'Unidade a1-03: usa 何人 antes do contador 人.', unidade: 'a1-03' });
    anotarFala(s, resp, T0);
    // Antes, a resposta guardava o recado sozinha (cliente.ts:56-60).
    expect(s.diretor).toHaveLength(0);
    expect(guardarRecado(s, 'Unidade a1-03: usa 何人 antes do contador 人.', T0)).toBe(true);
    expect(guardarRecado(s, 'Unidade a1-03: usa 何人 antes do contador 人.', T0 + 1)).toBe(false);
    expect(s.diretor).toHaveLength(1);
  });

  it('recado sem unidade que existe não vira recado', () => {
    expect(separarDiretor('Oi.\n[[diretor]] O curso tem um problema.').diretor).toBeNull();
    expect(separarDiretor('Oi.\n[[diretor]] [a1-99] Unidade que não existe.').diretor).toBeNull();
    expect(separarDiretor('Oi.\n[[diretor]] [a2-05] Falta um exemplo.').unidade).toBe('a2-05');
  });

  it('o modo profundo só liga no atalho ou com "diretor"', () => {
    // C8: "errada" ligava o raciocínio high e a pergunta esperava uns 20 s.
    expect(pedeRevisaoDoCurso('por que está errada?')).toBe(false);
    expect(pedeRevisaoDoCurso('Por que errei? Em "x" eu marquei は, e a certa era が.')).toBe(false);
    expect(pedeRevisaoDoCurso('tem alguma falha aqui?')).toBe(false);
    expect(pedeRevisaoDoCurso(ATALHO_FALHA)).toBe(true);
    expect(pedeRevisaoDoCurso('quero mandar um recado ao diretor')).toBe(true);
  });

  it('o pedido escondido do cumprimento sai do histórico depois do dia dele', () => {
    const s = ensureProfessorSave({});
    s.mensagens.push(
      { role: 'user', content: PEDIDO_AO_ABRIR, em: T0, oculta: true },
      { role: 'assistant', content: 'Bom dia!', em: T0 + 1 },
      { role: 'user', content: 'o que estudo?', em: T0 + 2 },
      { role: 'assistant', content: 'A unidade 2.', em: T0 + 3 },
      { role: 'user', content: PEDIDO_AO_ABRIR, em: T0 + DIA, oculta: true },
    );
    expect(paraMandar(s, T0).map((m) => m.content)).toContain(PEDIDO_AO_ABRIR);
    const amanha = paraMandar(s, T0 + DIA);
    // O de ontem saiu; o de hoje fica. A resposta de ontem continua.
    expect(amanha.filter((m) => m.content.includes(PEDIDO_AO_ABRIR))).toHaveLength(1);
    expect(amanha[0]).toEqual({ role: 'user', content: 'o que estudo?' });
    expect(amanha.map((m) => m.role)).toEqual(['user', 'assistant', 'user']);
  });

  it('o custo de cada resposta vai para o contador do dia', () => {
    const s = ensureProfessorSave({});
    registrarUso(s, { entrada: 1000, cache: 800, saida: 300, raciocinio: 200 }, 4000, T0);
    registrarUso(s, undefined, 1000, T0 + 1);
    const c = s.custo[dayKey(T0)]!;
    expect(c).toEqual({ respostas: 2, entrada: 1000, cache: 800, saida: 300, raciocinio: 200, ms: 5000 });
    expect(dolaresDo(c)).toBeCloseTo((800 * 0.006 + 200 * 0.3 + 300 * 1.2) / 1e6, 10);
  });

  it('save do professor de antes do contador de custo ganha o contador vazio', () => {
    const games: Record<string, unknown> = { professor: { mensagens: [{ role: 'user', content: 'oi', em: T0 }], diretor: [] } };
    const s = ensureProfessorSave(games);
    expect(s.custo).toEqual({});
    expect(s.mensagens).toHaveLength(1);
    const lixo = ensureProfessorSave({ professor: { mensagens: [], diretor: [], custo: { x: 1, '2026-11-29': { respostas: 'a', ms: 5 } } } });
    expect(lixo.custo).toEqual({ '2026-11-29': { respostas: 0, entrada: 0, cache: 0, saida: 0, raciocinio: 0, ms: 5 } });
  });

  it('o save do professor é o mesmo objeto entre um desenho e outro (a resposta não se perde)', () => {
    // Bug de 29/11: cada desenho da tela criava um objeto novo, e a resposta que chegava
    // depois do pedido ia para o objeto velho, fora do save. Ela nunca aparecia.
    const games: Record<string, unknown> = {};
    const a = ensureProfessorSave(games);
    const b = ensureProfessorSave(games);
    expect(b).toBe(a);
    anotarFala(a, 'oi', T0);
    expect(ensureProfessorSave(games).mensagens).toHaveLength(1);
  });

  it('a conversa mandada começa pelo aluno e cumprimenta uma vez por dia', () => {
    const s = ensureProfessorSave({});
    expect(precisaCumprimentar(s, T0)).toBe(true);
    s.mensagens.push({ role: 'assistant', content: 'oi', em: T0 }, { role: 'user', content: 'e aí?', em: T0 + 1 });
    expect(paraMandar(s).map((m) => m.role)).toEqual(['user']);
    expect(precisaCumprimentar(s, T0 + 60_000)).toBe(false);
    expect(precisaCumprimentar(s, T0 + DIA)).toBe(true);
  });

  it('cópia da nuvem bem mais completa não é sobrescrita pelo navegador limpo', () => {
    const cheio = emptySave(T0);
    for (let i = 0; i < 40; i++) cheio.cards[`w:${i}#meaning`] = {} as never;
    expect(copiaEhMelhor(emptySave(T0), cheio)).toBe(true);
    expect(copiaEhMelhor(cheio, cheio)).toBe(false);
  });
});

describe('próximo passo do retrato', () => {
  it('quem começa do zero vai para o Módulo 0, como o Continuar da tela inicial', () => {
    // Bug de 29/11: o retrato usava só as unidades e a professora mandava para a unidade 1.
    const save = emptySave(T0);
    const texto = retratoDoAluno(save, ensureCursoSave(save.games), T0);
    expect(texto).toMatch(/Próximo passo no site: Módulo 0, lição m0-1/);
  });
});
