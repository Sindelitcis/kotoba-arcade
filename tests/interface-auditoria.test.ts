/**
 * Auditoria de interface de 29/11/2026: o destaque da tela inicial diz onde o aluno está, a parte
 * dá moeda e XP, a página da unidade agrupa as partes, as alternativas só em kana ficam maiores, o
 * retorno da resposta rola para a vista e o "Jogar agora" não repete a cena da Jornada.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { gruposDePartes, previaDaParte } from '../src/curso/CursoTela';
import { ganhoDaParte, MOEDAS_PARTE } from '../src/curso/ganho';
import { blocosDa, ensureCursoSave, VERSAO_DAS_PARTES } from '../src/curso/motor';
import { classeDaOpcao, ehSoKana } from '../src/curso/opcao';
import { mostrarRetorno } from '../src/curso/rolar';
import { XP_ACERTO, XP_LICAO } from '../src/jornada/andamento';
import { cenaDoJogarAgora, contagemDoCurso, cursoNovo, destaqueDoCurso } from '../src/hub/destaque';

const u1 = UNIDADES[0]!;

describe('destaque da tela inicial', () => {
  it('progresso zerado: curso novo, começa pelo Módulo 0', () => {
    const s = ensureCursoSave({});
    expect(cursoNovo(s)).toBe(true);
    const d = destaqueDoCurso(s, {}, Date.now());
    expect(d.rotulo).toBe('Módulo 0');
    expect(d.onde).toMatch(/^Lição 1 de \d+$/);
    expect(d.botao).toBe('Começar o Módulo 0');
    expect(d.revisao).toBe(false);
  });

  it('no meio da unidade 1 diz a parte e o total', () => {
    const s = ensureCursoSave({ curso: { pulouKana: true, partes: VERSAO_DAS_PARTES, feitos: { [u1.id]: 5 } } });
    expect(cursoNovo(s)).toBe(false);
    const d = destaqueDoCurso(s, {}, Date.now());
    const total = blocosDa(u1).length;
    expect(d.onde.startsWith(`Parte 6 de ${total}`)).toBe(true);
    expect(d.feitos).toBe(5);
    expect(d.total).toBe(total);
    expect(d.botao).toBe('Continuar');
  });

  it('a contagem do curso começa em zero e cresce com as partes feitas', () => {
    expect(contagemDoCurso(ensureCursoSave({})).palavras).toBe(0);
    const s = ensureCursoSave({ curso: { pulouKana: true, partes: VERSAO_DAS_PARTES, feitos: { [u1.id]: blocosDa(u1).length } } });
    expect(contagemDoCurso(s).palavras).toBeGreaterThan(0);
  });

  it('o "Jogar agora" nunca usa a mesma cena da faixa da Jornada', () => {
    expect(cenaDoJogarAgora('kanjimon-takao', 'hub-shibuya')).toBe('kanjimon-takao');
    expect(cenaDoJogarAgora('hub-shibuya', 'hub-shibuya')).not.toBe('hub-shibuya');
    expect(cenaDoJogarAgora(undefined, 'aventura-shinjuku')).not.toBe('aventura-shinjuku');
  });
});

describe('recompensa por parte', () => {
  it('parte nova dá XP e moeda; revisão não dá moeda', () => {
    expect(ganhoDaParte(false, false, 3)).toEqual({ xp: XP_LICAO + 3 * XP_ACERTO, moedas: MOEDAS_PARTE });
    expect(ganhoDaParte(true, false, 3).moedas).toBe(0);
    expect(ganhoDaParte(false, true, 0).moedas).toBeGreaterThan(MOEDAS_PARTE);
  });
});

describe('página da unidade', () => {
  it('34 partes viram etapas de no máximo 8, sem buraco nem repetição', () => {
    const g = gruposDePartes(34);
    expect(g[0]!.de).toBe(0);
    expect(g[g.length - 1]!.ate).toBe(34);
    for (let i = 1; i < g.length; i++) expect(g[i]!.de).toBe(g[i - 1]!.ate);
    expect(Math.max(...g.map((x) => x.ate - x.de))).toBeLessThanOrEqual(8);
  });

  it('a prévia da parte trancada não entrega sentido nem leitura de kanji', () => {
    for (const b of blocosDa(u1)) {
      const p = previaDaParte(b);
      expect(p).not.toMatch(/[\u4e00-\u9faf]/);
    }
  });
});

describe('alternativas e retorno', () => {
  it('alternativa só em kana ganha a classe maior', () => {
    expect(ehSoKana('がっこう')).toBe(true);
    expect(classeDaOpcao('カメラ')).toBe(' so-kana');
    expect(classeDaOpcao('学校')).toBe('');
    expect(classeDaOpcao('escola')).toBe('');
  });

  it('o retorno rola os botões do quadro para a vista pelo caminho mais curto', () => {
    document.body.innerHTML = '<div class="lc-quadro"><div class="lc-retorno" role="status"></div><div class="actions"></div></div>';
    const actions = document.querySelector('.actions') as HTMLElement;
    const rolar = vi.fn();
    actions.scrollIntoView = rolar;
    mostrarRetorno(document.querySelector('.lc-retorno')!);
    expect(rolar).toHaveBeenCalledWith({ block: 'nearest' });
  });
});

describe('CSS da auditoria', () => {
  const curso = readFileSync('src/curso/curso.css', 'utf8');
  const estilos = readFileSync('src/styles.css', 'utf8');
  it('unidade trancada sem opacidade (contraste legível)', () => {
    const regra = curso.match(/\.cs-unidade\.trancada\s*\{[^}]*\}/g) ?? [];
    for (const r of regra) expect(r).not.toMatch(/opacity:\s*0\.\d/);
  });
  it('furigana nunca abaixo de 11px', () => {
    expect(estilos).toMatch(/rt\s*\{[^}]*font-size:\s*max\(0\.55em,\s*11px\)/);
    for (const m of estilos.matchAll(/(?:^|[\s,>])rt\s*\{[^}]*font-size:\s*([^;]+);/gm)) expect(m[1]).toMatch(/max\(|inherit/);
  });
});
