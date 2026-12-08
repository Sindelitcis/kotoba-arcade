/**
 * P1-M7 (escuta): a 発話表現 do simulado era leitura disfarçada de escuta, com as três falas escritas.
 * No JLPT a pessoa vê a situação e ouve as falas. Aqui: toda questão da seção de escuta tem áudio, as
 * três falas tocam, e nenhuma aparece escrita antes de responder (na tela e na folha).
 */
import { render } from 'preact';
import { afterEach, describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { OpcoesDeHatsuwa, falasDaQuestao } from '../src/curso/QuestaoFrase';
import { audioDaQuestao, deFrase, deOuvir, montarProva, type QuestaoDeFrase } from '../src/curso/prova';
import { Impresso } from '../src/curso/Impresso';

const SEMENTES = ['K7QH', 'AB12', 'ZZ99', 'M3N4'];
const simulados = UNIDADES.filter((u) => u.revisao);

describe('a 発話表現 tem áudio', () => {
  it('toda questão da seção de escuta do simulado (e das provas) tem áudio, e a hatsuwa toca as três falas', () => {
    let hatsuwas = 0;
    for (const u of UNIDADES) for (const s of SEMENTES) {
      const p = montarProva(u, s);
      for (const q of p.questoes.filter((x) => x.secao === 'escuta')) {
        expect(deOuvir(q), `${u.id} ${s} ${q.tipo}`).toBe(true);
        expect(audioDaQuestao(q).length, `${u.id} ${s} ${q.tipo}`).toBeGreaterThan(0);
        if (q.tipo === 'hatsuwa') {
          hatsuwas++;
          expect(audioDaQuestao(q).map((e) => e.jp)).toEqual(q.opcoes);
          expect(falasDaQuestao(q).filter((t) => t.tipo !== 'pausa')).toHaveLength(3);
        }
      }
    }
    expect(hatsuwas).toBeGreaterThan(0);
  });

  describe('o texto das falas só aparece depois de responder', () => {
    afterEach(() => render(null, document.body));
    const hatsuwa = (): QuestaoDeFrase => {
      for (const u of simulados) for (const s of SEMENTES) {
        const q = montarProva(u, s).questoes.find((x) => x.tipo === 'hatsuwa');
        if (q && deFrase(q)) return q;
      }
      throw new Error('sem hatsuwa');
    };
    const texto = () => document.body.textContent ?? '';

    it('na tela: 3 botões de fala e nenhuma fala escrita antes; depois, as falas', () => {
      const q = hatsuwa();
      render(<OpcoesDeHatsuwa q={q} valor={undefined} onResposta={() => {}} testid="pv" />, document.body);
      expect(document.querySelectorAll('[data-testid=pv-opcao]')).toHaveLength(3);
      expect(document.querySelectorAll('[data-testid=pv-ouvir-opcao]')).toHaveLength(3);
      for (const o of q.opcoes) expect(texto()).not.toContain(o);
      // Rodada 8, M2: com a prova aberta, marcar uma resposta (que ainda pode ser trocada) não mostra o texto.
      render(<OpcoesDeHatsuwa q={q} valor={q.opcoes[0]} onResposta={() => {}} testid="pv" />, document.body);
      for (const o of q.opcoes) expect(texto()).not.toContain(o);
      render(<OpcoesDeHatsuwa q={q} valor={q.opcoes[0]} onResposta={() => {}} testid="pv" mostrarCerta />, document.body);
      for (const o of q.opcoes) expect(texto().replace(/[\s]/g, '')).toContain(o.replace(/\s/g, ''));
    });

    it('na folha: as falas não vêm escritas e o QR tem um botão por questão de escuta, a hatsuwa inclusive', () => {
      const u = simulados[0]!;
      const p = montarProva(u, 'K7QH');
      render(<Impresso pedido={{ tipo: 'prova', codigo: p.codigo }} />, document.body);
      const qs = [...document.querySelectorAll('.im-questao')];
      p.questoes.forEach((q, i) => {
        if (q.tipo === 'hatsuwa') for (const o of q.opcoes) expect(qs[i]!.textContent).not.toContain(o);
      });
      render(<Impresso pedido={{ tipo: 'escuta', codigo: p.codigo }} />, document.body);
      const ouvir = document.querySelectorAll('[data-testid=im-ouvir]').length;
      expect(ouvir).toBe(p.questoes.filter((q) => q.secao === 'escuta' || q.tipo === 'ditado').length);
    });
  });
});
