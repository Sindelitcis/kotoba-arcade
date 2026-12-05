// @vitest-environment node
/**
 * Auditoria dos 5 pilares, quarta rodada (05/12/2026), pilar 4: na bateria de 99 casos o Escrever
 * ainda recusava 7 respostas certas (ひとつ por 一こ, が com o potencial, へやにだれも sem は, 水 sem お,
 * テレビ見ない casual sem partícula, a forma longa したことがありません) e aceitava 2 erradas (空いて
 * para a janela aberta, 取って para tirar foto). Katakana em hiragana valia sem aviso, e o romaji
 * Hepburn com m (shimbun) virava しmぶん.
 *
 * Cada regra é conferida em toda a extensão: todos os exemplos do curso que têm o caso, não só o da
 * bateria.
 */
import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { romajiToHiragana } from '../src/core/kana';
import { conferirFrase, fraseCasual } from '../src/curso/escrever';
import { exemplosDaUnidade, type Exemplo } from '../src/curso/exemplos';
import { avisoDasFaladas, conferirDitado } from '../src/curso/exercicios';

const TODAS = UNIDADES.flatMap(exemplosDaUnidade);
const sem = (s: string) => s.replace(/[。？！、]/gu, '');
function ex(jp: string) {
  const e = TODAS.find((x) => sem(x.jp) === sem(jp));
  if (!e) throw new Error(`exemplo ${jp} sumiu do curso`);
  return e;
}
/** A frase digitada como no exemplo, trocando a peça `i` por `t` (ou tirando a peça, com ''). */
const comPeca = (e: Exemplo, i: number, t: string) => e.pecas.map((p, j) => (j === i ? t : p.t)).join('');

// A bateria da auditoria (scratchpad/pilar4/confere3.mts), sem os casos que ela mesma deu por discutíveis.
const BATERIA: [string, string, 'A' | 'R'][] = [
  ['あなたは先生です', 'せんせいです', 'A'],
  ['わたしははたちです', 'わたしは20さいです', 'A'],
  ['わたしははたちです', 'わたしは20歳です', 'A'],
  ['わたしははたちです', 'わたしはにじゅっさいです', 'A'],
  ['ごぜん九時ですか', '午前９時ですか', 'A'],
  ['ごぜん九時ですか', 'ごぜん8時ですか', 'R'],
  ['ごぜん九時ですか', 'ごご九時ですか', 'R'],
  ['お水をください', 'おみずをください', 'A'],
  ['お水をください', '水をください', 'A'],
  ['くだものをかいます', '果物を買います', 'A'],
  ['くだものをかいます', 'くだものがかいます', 'R'],
  ['くだものをかいます', '果物を飼います', 'R'],
  ['くだものをかいます', 'くだものをかいました', 'R'],
  ['たまごがきらいです', '卵が嫌いです', 'A'],
  ['たまごがきらいです', 'たまごはきらいです', 'A'],
  ['たまごがきらいです', 'たまごがすきです', 'R'],
  ['あさごはんを食べました', '朝ご飯を食べました', 'A'],
  ['あさごはんを食べました', 'あさごはんを食べます', 'R'],
  ['大学へ行きます', '大学に行きます', 'A'],
  ['大学へ行きます', '大学へ生きます', 'R'],
  ['大学へ行きます', 'だいがくへいきません', 'R'],
  ['大学へ行きます', 'だいがくをいきます', 'R'],
  ['東口を出ます', 'ひがしぐちをでます', 'A'],
  ['東口を出ます', '東口から出ます', 'A'],
  ['だれが来ますか', '誰が来ますか', 'A'],
  ['だれが来ますか', 'だれは来ますか', 'R'],
  ['駅はどこですか', 'えきはどこですか', 'A'],
  ['母はうちにいます', '母は家にいます', 'A'],
  ['母はうちにいます', '母はうちでいます', 'R'],
  ['このへやはきれいです', 'この部屋は綺麗です', 'A'],
  ['このへやはきれいです', 'このへやはきれいだ', 'R'],
  ['くつしたはありますか', '靴下はありますか', 'A'],
  ['パンを一こください', 'パンを1個ください', 'A'],
  ['パンを一こください', 'パンをひとつください', 'A'],
  ['パンを一こください', 'パンを二こください', 'R'],
  ['来月は四月です', '来月は4月です', 'A'],
  ['来月は四月です', 'らいげつはしがつです', 'A'],
  ['来月は四月です', 'らいげつはよんがつです', 'R'],
  ['おにぎりが食べたいです', 'おにぎりをたべたいです', 'A'],
  ['おにぎりが食べたいです', 'おにぎりをたべます', 'R'],
  ['名前を書いてください', 'なまえをかいてください', 'A'],
  ['テレビをけして、ねました', 'テレビを消して寝ました', 'A'],
  ['すみません、その人はしりません', 'すみません、その人をしりません', 'A'],
  ['ここに入ってはいけません', 'ここへはいってはいけません', 'A'],
  ['ここに入ってはいけません', 'ここにはいってもいいです', 'R'],
  ['しゃしんをとってもいいですか', '写真を取ってもいいですか', 'R'],
  ['テレビは見ない', 'テレビ見ない？', 'A'],
  ['テレビは見ない', 'テレビを見ない？', 'A'],
  ['テレビは見ない', 'テレビは見る？', 'R'],
  ['こうえんであそぶ', '公園で遊ぶ', 'A'],
  ['こうえんであそぶ', 'こうえんにあそぶ', 'R'],
  ['もう時間がなかった', 'もうじかんがなかった', 'A'],
  ['もう時間がなかった', 'もうじかんがない', 'R'],
  ['いいえ、まだありません', 'いいえ、まだしたことがありません', 'A'],
  ['のどがいたいんです', '喉が痛いんです', 'A'],
  ['もうごはんを食べましたか', 'ごはんをもう食べましたか', 'A'],
  ['もうごはんを食べましたか', 'もうご飯を食べましたか', 'A'],
  ['あしたは雨でしょう', 'あしたは飴でしょう', 'R'],
  ['あきが一番好きです', '秋がいちばん好きです', 'A'],
  ['あした、うみへ行こう', '明日海に行こう', 'A'],
  ['日本ではたらくつもりです', '日本で働くつもりです', 'A'],
  ['このへやはせますぎます', 'この部屋は狭すぎます', 'A'],
  ['まどが開いています', '窓が開いています', 'A'],
  ['まどが開いています', '窓が空いています', 'R'],
  ['まどが開いています', '窓が明いています', 'R'],
  ['まどが開いています', 'まどをあけています', 'R'],
  ['だれにもらいましたか', '誰にもらいましたか', 'A'],
  ['だれにもらいましたか', 'だれからもらいましたか', 'A'],
  ['ここで写真はとれません', 'ここで写真は撮れません', 'A'],
  ['ここで写真はとれません', 'ここでしゃしんがとれません', 'A'],
  ['ここで写真はとれません', 'ここで写真は取れません', 'R'],
  ['うちにかえったら、へんじをします', '家に帰ったら返事をします', 'A'],
  ['雨がふっても、出かけます', '雨が降っても出かけます', 'A'],
  ['雨がふっても、出かけます', '雨がふったら出かけます', 'R'],
  ['コンビニで働くことにしました', 'コンビニではたらくことにしました', 'A'],
  ['コンビニで働くことにしました', 'コンビニで働くことになりました', 'R'],
  ['何をめしあがりますか', '何を召し上がりますか', 'A'],
  ['これはかぜかもしれません', 'これは風邪かもしれません', 'A'],
  ['これはかぜかもしれません', 'これは風かもしれません', 'R'],
  ['みそしるを作ってみました', '味噌汁を作ってみました', 'A'],
  ['みそしるを作ってみました', 'みそしるを作りました', 'R'],
  ['へやにはだれもいません', '部屋には誰もいません', 'A'],
  ['へやにはだれもいません', 'へやにだれもいません', 'A'],
  ['弟はさびしがっています', '弟は寂しがっています', 'A'],
  ['私は母にしかられました', '母に叱られました', 'A'],
  ['私は母にしかられました', '私は母をしかりました', 'R'],
  ['日本に来たばかりです', '日本へ来たばかりです', 'A'],
  ['電気をつけたままねました', '電気を付けたまま寝ました', 'A'],
  ['家の広さが大切です', 'いえのひろさがたいせつです', 'A'],
  ['たなかさん、今日来ないって', '田中さん今日来ないって', 'A'],
  ['もう少し待ったらどう', 'もうすこしまったらどう', 'A'],
  ['まいにち六時におきます', '毎日六時に置きます', 'R'],
  ['まいにち六時におきます', '毎日6時に起きます', 'A'],
  ['ひっこしのまえにダンボールをかっておきます', 'ひっこしのまえにダンボールを買って起きます', 'R'],
  ['ひっこしのまえにダンボールをかっておきます', 'ひっこしのまえにダンボールを買っておきます', 'A'],
  ['来年、ワーキングホリデーのビザをとろうと思っています', '来年、ワーキングホリデーのビザを取ろうと思っています', 'A'],
  ['来年、ワーキングホリデーのビザをとろうと思っています', '来年、ワーキングホリデーのビザを撮ろうと思っています', 'R'],
];

describe('a bateria da auditoria: nenhuma certa recusada, nenhuma errada aceita', () => {
  it('Escrever', () => {
    const errados: string[] = [];
    for (const [modelo, digitado, deve] of BATERIA) {
      const aceita = conferirFrase(digitado, ex(modelo)) !== null;
      if (aceita !== (deve === 'A')) errados.push(`${deve === 'A' ? 'recusou' : 'aceitou'} ${digitado} (modelo ${modelo})`);
    }
    expect(errados).toEqual([]);
  });
});

describe('cada regra vale em todos os exemplos do curso', () => {
  const UM_A_NOVE = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const TSU = ['ひとつ', 'ふたつ', 'みっつ', 'よっつ', 'いつつ', 'むっつ', 'ななつ', 'やっつ', 'ここのつ'];
  const TSU_KANJI = ['一つ', '二つ', '三つ', '四つ', '五つ', '六つ', '七つ', '八つ', '九つ'];
  it('"um pão" com こ (個) também vale com つ (ひとつ, 一つ, 1つ), e o contrário', () => {
    const erros: string[] = [];
    let n = 0;
    for (const e of TODAS)
      e.pecas.forEach((p, i) => {
        const k = UM_A_NOVE.findIndex((d) => p.t === `${d}こ` || p.t === `${d}個`);
        const j = TSU_KANJI.indexOf(p.t) >= 0 ? TSU_KANJI.indexOf(p.t) : TSU.indexOf(p.t);
        if (k >= 0) {
          n++;
          for (const t of [TSU[k]!, TSU_KANJI[k]!, `${k + 1}つ`]) if (!conferirFrase(comPeca(e, i, t), e)) erros.push(`${e.jp}: ${t}`);
        }
        if (j >= 0) {
          n++;
          for (const t of [`${UM_A_NOVE[j]}こ`, `${UM_A_NOVE[j]}個`, `${j + 1}個`]) if (!conferirFrase(comPeca(e, i, t), e)) erros.push(`${e.jp}: ${t}`);
        }
        // O número errado continua errado.
        if (k >= 0 && conferirFrase(comPeca(e, i, TSU[(k + 1) % 9]!), e)) erros.push(`${e.jp}: aceitou ${TSU[(k + 1) % 9]}`);
      });
    expect(n).toBeGreaterThan(3);
    expect(erros).toEqual([]);
  });

  it('水, 金, 酒, べんとう... sem o お também vale (お茶 fica como está); おにぎり e おかし sem お, não', () => {
    const erros: string[] = [];
    let n = 0;
    for (const e of TODAS)
      e.pecas.forEach((p, i) => {
        if (/^お(水|みず|金|かね|酒|さけ|さら|皿|はし|箸|ふろ|風呂|べんとう|弁当)$/u.test(p.t)) {
          n++;
          if (!conferirFrase(comPeca(e, i, p.t.slice(1)), e)) erros.push(`${e.jp}: sem お`);
        }
        if (/^お(にぎり|かし|みやげ|ねがい|いしゃ|てあらい)/u.test(p.t) && conferirFrase(comPeca(e, i, p.t.slice(1)), e)) erros.push(`${e.jp}: aceitou ${p.t.slice(1)}`);
      });
    expect(n).toBeGreaterThan(3);
    expect(erros).toEqual([]);
  });

  it('には, では e にも... o は depois de に e で pode sair', () => {
    const erros: string[] = [];
    let n = 0;
    for (const e of TODAS)
      e.pecas.forEach((p, i) => {
        if (p.t !== 'は' || !['に', 'で'].includes(e.pecas[i - 1]?.t ?? '')) return;
        n++;
        if (!conferirFrase(comPeca(e, i, ''), e)) erros.push(e.jp);
      });
    expect(n).toBeGreaterThan(1);
    expect(erros).toEqual([]);
  });

  it('no potencial, o objeto com は também vale com が (e com を)', () => {
    const erros: string[] = [];
    let n = 0;
    for (const e of TODAS.filter((x) => x.ponto === 'kanoukei'))
      e.pecas.forEach((p, i) => {
        const antes = e.pecas[i - 1];
        if (p.t !== 'は' || !antes || ['あした', '明日', 'きょう', '今日', 'わたし', '私'].includes(antes.t)) return;
        n++;
        if (!conferirFrase(comPeca(e, i, 'が'), e)) erros.push(`${e.jp}: が`);
        if (!conferirFrase(comPeca(e, i, 'を'), e)) erros.push(`${e.jp}: を`);
      });
    expect(n).toBeGreaterThan(0);
    expect(erros).toEqual([]);
  });

  it('na frase casual, は, を e が depois de nome podem sair (テレビ見ない？), na polida não', () => {
    const erros: string[] = [];
    let n = 0;
    for (const e of TODAS)
      e.pecas.forEach((p, i) => {
        const antes = e.pecas[i - 1];
        if (!['は', 'を', 'が'].includes(p.t) || !antes || antes.base !== undefined || /[、]/u.test(antes.t)) return;
        const aceita = conferirFrase(comPeca(e, i, ''), e) !== null;
        if (fraseCasual(e)) {
          n++;
          if (!aceita) erros.push(`casual ${e.jp}: sem ${p.t}`);
        } else if (aceita && p.t !== 'は' && !(p.t === 'を' && /^(し|す|さ)/u.test(e.pecas[i + 1]?.t ?? ''))) erros.push(`polida ${e.jp}: sem ${p.t}`);
      });
    expect(n).toBeGreaterThan(10);
    expect(erros).toEqual([]);
  });

  it('あく (abrir) nunca aceita 空 nem 明; foto nunca aceita 取 nem 録; visto não aceita 撮', () => {
    const erros: string[] = [];
    for (const e of TODAS)
      e.pecas.forEach((p, i) => {
        if (p.base === 'あく' && /^あ/u.test(p.t))
          for (const k of ['空', '明']) if (conferirFrase(comPeca(e, i, k + p.t.slice(1)), e) || conferirDitado(comPeca(e, i, k + p.t.slice(1)), e)) erros.push(`${e.jp}: ${k}`);
        if (p.base === 'とる' && /^と/u.test(p.t)) {
          const foto = e.pecas.some((q) => /写真|しゃしん/u.test(q.t));
          for (const k of foto ? ['取', '録'] : ['撮', '録']) if (conferirFrase(comPeca(e, i, k + p.t.slice(1)), e) || conferirDitado(comPeca(e, i, k + p.t.slice(1)), e)) erros.push(`${e.jp}: ${k}`);
          if (!conferirFrase(comPeca(e, i, (foto ? '撮' : '取') + p.t.slice(1)), e)) erros.push(`${e.jp}: recusou o kanji certo`);
        }
      });
    expect(erros).toEqual([]);
  });

  it('palavra em katakana digitada em hiragana vale, mas com aviso de que se escreve em katakana', () => {
    const erros: string[] = [];
    let n = 0;
    for (const e of TODAS) {
      const kata = e.pecas.filter((p) => /^[ァ-ヺー]+$/u.test(p.t));
      if (kata.length === 0) continue;
      n++;
      const emHiragana = e.pecas.map((p) => (kata.includes(p) ? p.kana.replace(/[ァ-ヶ]/gu, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60)) : p.t)).join('');
      for (const c of [conferirFrase(emHiragana, e), conferirDitado(emHiragana, e)]) {
        if (!c) erros.push(`${e.jp}: recusou ${emHiragana}`);
        else if (!avisoDasFaladas(c).includes(kata[0]!.t)) erros.push(`${e.jp}: sem aviso do katakana`);
      }
      const certo = conferirFrase(e.jp, e);
      if (!certo || avisoDasFaladas(certo).includes('katakana')) erros.push(`${e.jp}: aviso com a frase certa`);
    }
    expect(n).toBeGreaterThan(50);
    expect(erros).toEqual([]);
  });
});

describe('outras respostas certas que o aluno daria', () => {
  const certas: [string, string][] = [
    ['コンビニでアルバイトをしています', 'コンビニでアルバイトしています'],
    ['コンビニでアルバイトをしています', 'コンビニでバイトをしています'],
    ['うちにかえったら、へんじをします', '家に帰ったら返事します'],
    ['あしたは雨でしょう', '明日は雨が降るでしょう'],
    ['あしたは雨でしょう', 'あしたは雨がふるでしょう'],
    ['質問はございますか', 'ご質問はございますか'],
    ['ひまなときは、本を読みます', '暇な時は本を読みます'],
    ['ここでたばこをすうな', 'ここでタバコを吸うな'],
  ];
  for (const [modelo, digitado] of certas) it(`${digitado} vale para ${modelo}`, () => expect(conferirFrase(digitado, ex(modelo))).not.toBeNull());

  it('o を antes do する pode sair em todo exemplo com nome de ação (べんきょうをします = べんきょうします)', () => {
    const erros: string[] = [];
    let n = 0;
    for (const e of TODAS)
      e.pecas.forEach((p, i) => {
        const prox = e.pecas[i + 1];
        const antes = e.pecas[i - 1];
        if (p.t !== 'を' || !prox || !antes || antes.base !== undefined || ['何', 'なに', 'わたし'].includes(antes.t)) return;
        if (!(prox.base === 'する' || /^(します|しまし|しません|して|した|しない|する)/u.test(prox.t))) return;
        n++;
        if (!conferirFrase(comPeca(e, i, ''), e)) erros.push(e.jp);
      });
    expect(n).toBeGreaterThan(10);
    expect(erros).toEqual([]);
  });

  it('e o que muda o sentido continua errado', () => {
    expect(conferirFrase('コンビニでアルバイトをしました', ex('コンビニでアルバイトをしています'))).toBeNull();
    expect(conferirFrase('明日は雪が降るでしょう', ex('あしたは雨でしょう'))).toBeNull();
    expect(conferirFrase('ご質問はありません', ex('質問はございますか'))).toBeNull();
  });
});

describe('o romaji Hepburn com m antes de b, p e m', () => {
  it('shimbun, tempura, sampo, gambatte', () => {
    expect(romajiToHiragana('shimbun', true)).toBe('しんぶん');
    expect(romajiToHiragana('tempura', true)).toBe('てんぷら');
    expect(romajiToHiragana('sampo', true)).toBe('さんぽ');
    expect(romajiToHiragana('gambatte', true)).toBe('がんばって');
    // O m de sempre continua: mama, sumimasen.
    expect(romajiToHiragana('sumimasen', true)).toBe('すみません');
  });
});
