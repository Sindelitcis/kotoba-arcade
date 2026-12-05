// @vitest-environment node
/**
 * Auditoria de retenção, segunda rodada (03/12/2026): o que entrou numa unidade depois de a pessoa
 * passar dela (os cumprimentos da a1-01, 18 pontos e 15 leituras da versão 13 das partes) nunca
 * ganhava carta, e os kanji de unidade pulada sem eles (`semKanji`) nunca entravam pelo Continuar.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { apresentar } from '../src/core/ensino';
import { cartaSabida, State, type CardState } from '../src/core/srs';
import { FREIO_TRAVA, proximoPasso, revisaoDeHoje, TRAVA_DIAS } from '../src/curso/hoje';
import { LOTES_DO_MODULO } from '../src/curso/modulo0';
import { avaliarPonto, blocosDa, ensureCursoSave, registrarBloco, registrarProva, type CursoSave } from '../src/curso/motor';
import { cartasQueApresenta, partePendente } from '../src/curso/pendentes';
import { marcarComoSabida } from '../src/curso/sabida';

const T0 = Date.UTC(2026, 11, 3, 20);
const A1 = UNIDADES.filter((u) => u.nivel === UNIDADES[0]!.nivel);

/** Quem fez o A1 inteiro pelo caminho: cada parte apresentou as cartas dela, e cada prova passou. */
function a1Feito(): { save: CursoSave; cards: Record<string, CardState> } {
  const save = ensureCursoSave({});
  save.modulo0 = LOTES_DO_MODULO.length;
  save.viuTeste = true;
  const cards: Record<string, CardState> = {};
  for (const u of A1) {
    blocosDa(u).forEach((b, i) => {
      apresentar(cards, cartasQueApresenta(b), T0);
      registrarBloco(save, u, i);
    });
    registrarProva(save, u.id, 1, true, T0);
  }
  return { save, cards };
}

describe('partes que ficaram para trás', () => {
  it('quem fez tudo pelo caminho não tem nada pendente', () => {
    const { save, cards } = a1Feito();
    expect(partePendente(save, cards)).toBeNull();
    expect(proximoPasso(save, cards, T0 + 1000)).toMatchObject({ tipo: 'unidade', lugar: { unidade: { id: UNIDADES[A1.length]!.id } } });
  });

  it('o cumprimento que entrou na a1-01 depois de a pessoa passar dela vem antes de seguir, e entra na revisão', () => {
    const { save, cards } = a1Feito();
    // Na versão 12 das partes, おはようございます não existia na a1-01: a carta nunca nasceu.
    const u = A1[0]!;
    const bloco = blocosDa(u).findIndex((b) => b.tipo === 'palavras' && b.palavras.some((p) => p.jp === 'おはようございます'));
    expect(bloco).toBeGreaterThanOrEqual(0);
    for (const k of cartasQueApresenta(blocosDa(u)[bloco]!)) delete cards[k];
    expect(partePendente(save, cards)).toEqual({ unidade: u, bloco });
    const passo = proximoPasso(save, cards, T0 + 1000);
    expect(passo).toMatchObject({ tipo: 'unidade', pendente: true, lugar: { unidade: { id: u.id }, bloco } });
    // Feita a parte (a tela apresenta as cartas no fim da apresentação), o curso segue.
    apresentar(cards, cartasQueApresenta(blocosDa(u)[bloco]!), T0 + 2000);
    expect(partePendente(save, cards)).toBeNull();
  });

  it('o ponto de gramática novo numa unidade vencida também vem', () => {
    const { save, cards } = a1Feito();
    const u = A1.find((x) => x.gramatica.includes('nakatta'))!;
    const bloco = blocosDa(u).findIndex((b) => b.tipo === 'gramatica' && b.pontos.includes('nakatta'));
    delete cards['g:nakatta#recall'];
    expect(partePendente(save, cards)).toEqual({ unidade: u, bloco });
  });

  it('o ponto que veio pela parte pendente entra na revisão de hoje e ganha nota (terceira rodada)', () => {
    const { save, cards } = a1Feito();
    // Tudo o que o caminho ensinou já está firme: só o ponto novo fica para trás.
    for (const k of Object.keys(cards)) cards[k] = cartaSabida(cards[k]!, T0, 60);
    const carta = 'g:nakatta#recall';
    delete cards[carta];
    const lugar = partePendente(save, cards)!;
    const T1 = T0 + 1000;
    // A tela só apresenta o cartão do ponto (CursoTela, bloco de gramática).
    apresentar(cards, cartasQueApresenta(blocosDa(lugar.unidade)[lugar.bloco]!), T1);
    expect(cards[carta]!.state).toBe(State.New);
    expect(revisaoDeHoje(save, cards, T1 + 10 * 60_000).pontos).not.toContain('nakatta');
    // Antes, o ponto ficava "New" para sempre e nunca voltava.
    const depois = T1 + 2 * 3_600_000;
    expect(revisaoDeHoje(save, cards, depois).pontos).toContain('nakatta');
    avaliarPonto(cards, 'nakatta', true, depois);
    expect(cards[carta]!.state).not.toBe(State.New);
  });

  it('pulou sem os kanji: o Continuar traz as partes de kanji antes de seguir, e depois tira a unidade de semKanji', () => {
    const save = ensureCursoSave({});
    save.pulouKana = true;
    const cards: Record<string, CardState> = {};
    const puladas = A1.slice(0, 8);
    for (const u of puladas) {
      marcarComoSabida(save, cards, u, u.ordem <= 5, T0);
      registrarProva(save, u.id, 1, true, T0);
    }
    const sem = puladas.filter((u) => u.ordem > 5 && u.kanji.length > 0);
    expect(sem.length).toBeGreaterThan(0);
    expect(save.semKanji).toEqual(sem.map((u) => u.id));
    for (const u of sem) {
      const lugar = partePendente(save, cards);
      expect(lugar?.unidade.id).toBe(u.id);
      // Faz cada parte pendente da unidade, como a tela.
      for (let l = partePendente(save, cards); l?.unidade.id === u.id; l = partePendente(save, cards)) apresentar(cards, cartasQueApresenta(blocosDa(u)[l.bloco]!), T0);
      expect(save.semKanji ?? []).not.toContain(u.id);
    }
    expect(partePendente(save, cards)).toBeNull();
    expect(save.semKanji).toBeUndefined();
  });

  it('migração grande com a fila acima da trava: as partes pendentes de palavras obedecem ao freio (P5-M5)', () => {
    const { save, cards } = a1Feito();
    const DIA = 86_400_000;
    // Tudo o que já existia venceu há 2 dias: a fila passa da trava, sem nada urgente.
    for (const k of Object.keys(cards)) cards[k] = cartaSabida(cards[k]!, T0 - 3 * DIA, 1);
    // A migração trouxe uma parte de palavras nova em cada unidade do A1 (como as 170 palavras da v17).
    const pendentes = A1.map((u) => ({ u, bloco: blocosDa(u).findIndex((b) => b.tipo === 'palavras') })).filter((x) => x.bloco >= 0);
    for (const { u, bloco } of pendentes) for (const k of cartasQueApresenta(blocosDa(u)[bloco]!)) delete cards[k];
    const rev = revisaoDeHoje(save, cards, T0 + DIA);
    expect(rev.vencidos - rev.vencidosKana).toBeGreaterThan(FREIO_TRAVA);
    expect(rev.urgentes).toBe(0);
    // Dez dias de estudo apertando Continuar; a revisão não mexe nas cartas, então a fila fica grande.
    const porDia: number[] = [];
    for (let dia = 1; dia <= 10; dia++) {
      let feitas = 0;
      for (let passo = 0, t = T0 + dia * DIA; passo < 12; passo++, t += 60_000) {
        const p = proximoPasso(save, cards, t);
        if (p?.tipo === 'revisao') save.revisouEm = t;
        else if (p?.tipo === 'unidade' && p.pendente) {
          apresentar(cards, cartasQueApresenta(blocosDa(p.lugar.unidade)[p.lugar.bloco]!), t);
          feitas++;
        } else break;
      }
      porDia.push(feitas);
    }
    // Antes: as pendentes vinham todas no primeiro dia, por cima do freio.
    expect(Math.max(...porDia)).toBeLessThanOrEqual(1);
    for (let d = 0; d + TRAVA_DIAS <= porDia.length; d++) expect(porDia.slice(d, d + TRAVA_DIAS).reduce((a, b) => a + b, 0), `dias ${d + 1} a ${d + TRAVA_DIAS}: ${porDia}`).toBeLessThanOrEqual(1);
    // Mas não param: a trava deixa uma passar de tempos em tempos.
    expect(porDia.reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(2);
  });

  it('pulou com os kanji (nivelamento até o fim do A1): nada pendente', () => {
    const save = ensureCursoSave({});
    save.pulouKana = true;
    const cards: Record<string, CardState> = {};
    for (const u of A1) {
      marcarComoSabida(save, cards, u, true, T0);
      registrarProva(save, u.id, 1, true, T0);
    }
    expect(partePendente(save, cards)).toBeNull();
  });
});
