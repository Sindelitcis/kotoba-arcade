// @vitest-environment node
/**
 * Auditoria dos 5 pilares, terceira rodada (04/12/2026): a regra de は/が dizia que a palavra de
 * pergunta "nunca vem com は", e o próprio curso usa 先生は だれですか e これは だれですか. A
 * professora repetiu a regra e depois pediu "quem é o professor?". O certo: a palavra de pergunta
 * não leva は (だれは ✗), mas o assunto antes dela leva (あの人は だれですか).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONTRASTES, LACUNA } from '../src/content/curso/contrastes';
import { REGRAS } from '../src/content/curso/regras';

const PERGUNTA = /(だれ|なに|なん|何|どれ|どこ)/u;
/** A afirmação errada sobre a palavra de pergunta (a da relativa, "quem faz a ação vai com が, nunca com は", está certa). */
const ERRADO = /(pergunta|だれ|どれ|なに|何)[^.:]*(: [^.]*)?(nunca (vem )?com は|sempre com が)/u;

describe('は/が com palavra de pergunta', () => {
  it('nenhuma regra, contraste ou explicação diz que a palavra de pergunta nunca vem com は', () => {
    for (const [id, r] of Object.entries(REGRAS)) expect(r.regra, id).not.toMatch(ERRADO);
    for (const [id, c] of Object.entries(CONTRASTES)) for (const it of c.itens) expect(it.porque, `${id}: ${it.pt}`).not.toMatch(ERRADO);
    for (const f of ['src/curso/exercicios.ts', 'nuvem/professor.ts']) expect(readFileSync(f, 'utf8'), f).not.toMatch(ERRADO);
  });

  it('a regra de は ou が ensina o assunto com は antes da pergunta, que o curso usa', () => {
    expect(REGRAS['wa-ga']!.regra).toMatch(/は だれですか/u);
    const curso = ['src/content/curso/frases-uso.ts', 'src/content/curso/escutas.ts'].map((f) => readFileSync(f, 'utf8')).join('\n');
    expect(curso).toMatch(/'は', 'だれ'/u);
  });

  it('o contraste da a1-09 tem os dois lados: だれ＿ pede が e あの人＿だれ pede は', () => {
    const itens = CONTRASTES['a1-09']!.itens;
    const comeco = itens.find((i) => PERGUNTA.test(i.pecas[0] ?? '') && i.pecas[1] === LACUNA)!;
    expect(comeco.certas).toEqual(['が']);
    const depois = itens.find((i) => PERGUNTA.test(i.pecas[i.pecas.indexOf(LACUNA) + 1] ?? ''))!;
    expect(depois.certas).toEqual(['は']);
  });
});
