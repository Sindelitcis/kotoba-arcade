/**
 * てください com amigo (auditoria dos 5 pilares, rodada 5, pilar 2, B1). A a1-13 dava três respostas
 * para "posso pedir assim a um amigo?": a nota do diálogo dizia que soa como ordem, as frases de uso
 * かさ/ペンをかしてください diziam "Entre amigos, tudo bem", e a regra do ponto dizia só "pedido educado".
 *
 * A regra agora diz quando cabe (instrução, atendimento, o pedido que faz parte do papel da pessoa) e
 * quando não cabe (o favor: 〜てくれませんか e 〜てもらえますか com quem está acima ou não se conhece;
 * a forma て sozinha com amigo), e toda nota que fala de てください com amigo diz a mesma coisa.
 */
import { describe, expect, it } from 'vitest';
import { REGRAS } from '../src/content/curso/regras';
import { TAREFAS } from '../src/content/curso/tarefas';
import { USO_DO_PONTO } from '../src/content/aprofundar/gramatica';
import { corpus } from './corpus-do-curso';

// O pedido com てください (o ないでください, de não fazer, é outro ponto).
const TE_KUDASAI = /(?<!ない)[てで]ください/u;
const deTeKudasai = (texto: string, kana = '') => TE_KUDASAI.test(texto) || TE_KUDASAI.test(kana);
const falaDeAmigo = (nota: string) => /amig/i.test(nota);

describe('てください: quando cabe e quando não cabe', () => {
  it('a regra do ponto diz os dois lados', () => {
    const r = REGRAS['te-kudasai']!.regra;
    expect(r).toMatch(/instru/i);
    expect(r).toMatch(/atend/i);
    expect(r).toMatch(/favor/i);
    expect(r).toMatch(/くれませんか/u);
    expect(r).toMatch(/もらえますか/u);
    // Com amigo: só a forma て.
    expect(r).toMatch(/amig/i);
    expect(r).toMatch(/forma て/u);
  });

  it('toda nota sobre てください com amigo diz o mesmo: com amigo, a forma て sozinha', () => {
    const notas = [
      ...corpus().flatMap((f) => (f.e.nota && deTeKudasai(f.e.nota, f.e.kana) ? [{ onde: `${f.u.id} ${f.fonte} ${f.e.jp}`, nota: f.e.nota }] : [])),
      { onde: 'aprofundar te', nota: `${(USO_DO_PONTO as Record<string, { registro: string; noJapao: string }>).te!.registro} ${(USO_DO_PONTO as Record<string, { registro: string; noJapao: string }>).te!.noJapao}` },
    ];
    const ruins: string[] = [];
    for (const { onde, nota } of notas) {
      if (/tudo bem/i.test(nota) && falaDeAmigo(nota)) ruins.push(`${onde}: diz que com amigo tudo bem`);
      // A um amigo, てください não é "ordem": soa formal, distante. O jeito com amigo é a forma て.
      for (const frase of nota.split(/(?<=[.:;])\s/u)) if (falaDeAmigo(frase) && /ordem/i.test(frase)) ruins.push(`${onde}: amigo e ordem na mesma frase`);
      if (falaDeAmigo(nota) && !/forma て|かして|てくれる/u.test(nota)) ruins.push(`${onde}: fala de amigo sem dizer o jeito (a forma て)`);
    }
    expect(ruins).toEqual([]);
  });

  it('a tarefa da a1-13 pede a instrução do professor, que é o que o modelo mostra (名前を書いてください)', () => {
    expect(TAREFAS['a1-13']![0]).toMatch(/professor/);
  });

  it('as frases de uso de favor com てください dizem a cena em que cabem', () => {
    const favores = corpus().filter((f) => f.fonte === 'uso' && /(かして|貸して)ください/u.test(f.e.jp));
    expect(favores.length).toBeGreaterThan(0);
    for (const f of favores) expect(f.e.nota, `${f.u.id} ${f.e.jp}`).toBeTruthy();
  });
});
