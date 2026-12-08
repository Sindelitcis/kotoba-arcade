import { describe, expect, it } from 'vitest';
import { REGRAS } from '../src/content/curso/regras';
import { corpus, type FraseDoCurso } from './corpus-do-curso';

/**
 * Rodada 8 da auditoria dos 5 pilares (08/12/2026), pilar 2, B1. O curso ensina (regras tai, te-hoshii
 * e garu) que a vontade de outra pessoa não se diz com たい ou ほしい puros, como se quem fala
 * soubesse por dentro: vai com がる, そう, らしい, と思っています, と言っています ou のです. Os textos
 * narrados e as frases que falam de outra pessoa têm de seguir a mesma regra.
 */

/** Textos corridos: a frase sem sujeito herda o da frase de antes. */
const NARRADOS = new Set<FraseDoCurso['fonte']>(['leitura', 'aplicada', 'simulado', 'prova-leitura']);

/** A vontade (たい, ほしい, てほしい) e a dor (いたい), também no passado e no negativo. */
const VONTADE = /(た|ほし)(い|かった|くない|くなかった)$/u;
const FECHO = /^(です|でした|よ|ね|よね|。|！|!)$/u;
/** O que tira a frase da regra: dito de fora (がる, そう, らしい, よう, みたい), citado ou explicado. */
const DE_FORA = /がる|がって|がり|そう|らしい|ようです|みたい|と(思|おも)って|と(言|い)って|[のん]です|[のん]だ/u;
/** A tradução diz que é quem fala (o texto é um diário ou uma redação). */
const EU_NO_PT = /(?<!\p{L})(quero|gostaria|eu|estou|estava|meu|minha|me)(?!\p{L})/iu;
const OUTRO_NO_PT = /(?<!\p{L})(quer|querem)(?!\p{L})/iu;

/** A última peça antes de です, よ, ね: é vontade se vem de um verbo (行きたい<行く), se é ほしい ou a dor. */
function terminaEmVontade(f: FraseDoCurso): boolean {
  const ps = [...f.e.pecas];
  while (ps.length && FECHO.test(ps.at(-1)!.t)) ps.pop();
  const p = ps.at(-1);
  if (!p || !VONTADE.test(p.t)) return false;
  return /^ほし/u.test(p.t) || Boolean(p.base) || /^(いた|痛)/u.test(p.t);
}

const PRIMEIRA = /^(わたし|私|ぼく|僕|おれ)(たち)?$/u;
const PESSOA =
  /(さん|先生|せんせい|くん|ちゃん|ラファエル|やまだ|たなか|母|父|妹|姉|兄|弟|はは|ちち|いもうと|おとうと|あね|あに|友だち|ともだち|子ども|こども|店長|てんちょう|かれ|彼|かのじょ|彼女|の人|みんな|家族|かぞく|両親|親|学生|がくせい|社員)$/u;

/** O sujeito dito na frase (o que vem antes do primeiro は, が ou も que fecha uma pessoa). */
function sujeito(f: FraseDoCurso): 'eu' | 'outro' | undefined {
  const ps = f.e.pecas.map((p) => p.t);
  for (let i = 0; i < ps.length; i++) {
    if (!['は', 'が', 'も'].includes(ps[i]!)) continue;
    const antes = ps.slice(0, i).join('').replace(/^.*[、,]/u, '');
    if (PRIMEIRA.test(antes)) return 'eu';
    if (PESSOA.test(antes)) return 'outro';
  }
  return undefined;
}

function vontadesDeOutro(): string[] {
  const ruins: string[] = [];
  let texto = '';
  let herdado: 'eu' | 'outro' | undefined;
  for (const f of corpus()) {
    const narrado = NARRADOS.has(f.fonte);
    const chave = `${f.u.id}|${f.fonte}|${f.quem}`;
    if (chave !== texto) {
      texto = chave;
      herdado = undefined;
    }
    const s = sujeito(f) ?? (narrado ? herdado : undefined);
    if (narrado) herdado = s;
    const jp = f.e.jp.trim();
    if (/[か？?]$/u.test(jp) || !terminaEmVontade(f) || DE_FORA.test(jp) || EU_NO_PT.test(f.e.pt)) continue;
    if (s === 'outro' || OUTRO_NO_PT.test(f.e.pt)) ruins.push(`${f.u.id} ${f.fonte}${f.quem ? ` (${f.quem})` : ''}: ${jp}`);
  }
  return ruins;
}

describe('Rodada 8, B1: a vontade de outra pessoa não vai com たい ou ほしい puros', () => {
  it('nenhuma frase de terceira pessoa termina em たい, ほしい ou てほしい sem がる, そう, らしい, と思っています, と言っています ou のです', () => {
    expect(vontadesDeOutro()).toEqual([]);
  });

  it('a regra te-hoshii avisa o mesmo que a たい', () => {
    expect(REGRAS['te-hoshii']?.regra).toMatch(/outra pessoa/u);
    expect(REGRAS['te-hoshii']?.regra).toMatch(/がる|そう|と言っています/u);
  });
});
