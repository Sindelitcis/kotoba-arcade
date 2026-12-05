/**
 * Leitura graduada: um texto curto por unidade, feito só com o que o curso ensinou até ela
 * (tests/curso-leituras.test.ts confere peça por peça, como nos exemplos). Primeiro a pessoa lê
 * o texto inteiro; depois faz o shadowing, frase por frase: ouve, repete junto, ouve de novo.
 *
 * As frases usam a mesma notação de peças dos exemplos (exemplos.ts).
 */
import type { ExemploLinha } from './exemplos';
import { LEITURAS_A2 } from './leituras-a2';

export interface LeituraLinhas {
  titulo: string;
  frases: readonly ExemploLinha[];
}

const LEITURAS_A1: Readonly<Record<string, LeituraLinhas>> = {
  'a1-01': {
    titulo: 'O Rafael se apresenta',
    frases: [
      { pecas: ['はじめまして'], pt: 'Muito prazer.' },
      { pecas: ['わたし', 'は', 'ラファエル', 'です'], pt: 'Eu sou o Rafael.' },
      { pecas: ['ブラジル人', 'です'], pt: 'Sou brasileiro.' },
      { pecas: ['日本語', 'の', '学生', 'です'], pt: 'Sou estudante de japonês.' },
      { pecas: ['よろしくおねがいします'], pt: 'Conto com você.' },
    ],
  },
  'a1-02': {
    titulo: 'O professor Tanaka',
    frases: [
      { pecas: ['わたし', 'の', '日本語', 'の', '先生', 'は', 'たなか', '先生', 'です'], pt: 'O meu professor de japonês é o professor Tanaka.' },
      { pecas: ['たなか', '先生', 'は', '五十さい=ごじゅっさい<五', 'です'], pt: 'O professor Tanaka tem cinquenta anos.' },
      { pecas: ['やまだ', 'さん', 'は', '十九さい=じゅうきゅうさい<九', 'です'], pt: 'A Yamada tem dezenove anos.' },
      { pecas: ['わたし', 'は', 'はたち', 'です'], pt: 'Eu tenho vinte anos.' },
    ],
  },
  'a1-03': {
    titulo: 'Que dia é hoje?',
    frases: [
      { pecas: ['あした', 'は', '火曜日', 'です'], pt: 'Amanhã é terça-feira.' },
      { pecas: ['きょう', 'は', '月曜日', 'です'], pt: 'Hoje é segunda-feira.' },
      { pecas: ['いま', '、', 'ごぜん', '九時', 'です'], pt: 'Agora são nove da manhã.' },
      { pecas: ['きょう', 'は', 'ごご', '一時', 'から', '四時', 'まで', 'です'], pt: 'Hoje é da uma às quatro da tarde.' },
    ],
  },
  'a1-04': {
    titulo: 'Na konbini',
    frases: [
      { pecas: ['この', 'おにぎり', 'は', '百円', 'です'], pt: 'Este onigiri custa cem ienes.' },
      { pecas: ['お水', 'は', 'いくら', 'です', 'か'], pt: 'Quanto custa a água?' },
      { pecas: ['お水', 'も', '百円', 'です'], pt: 'A água também custa cem ienes.' },
      { pecas: ['おにぎり', 'を', 'ください'], pt: 'Um onigiri, por favor.' },
      { pecas: ['ありがとうございます'], pt: 'Obrigado.' },
      { pecas: ['この', 'コンビニ', 'の', 'おにぎり', 'は', 'おいしい', 'です'], pt: 'As onigiri desta konbini são gostosas.' },
      { pecas: ['おかし', 'も', '安い', 'です'], pt: 'Os doces também são baratos.' },
      { pecas: ['おべんとう', 'は', '高い', 'です'], pt: 'O bentô é caro.' },
    ],
  },
  'a1-05': {
    titulo: 'Do que eu gosto',
    frases: [
      { pecas: ['わたし', 'は', 'くだもの', 'が', '大好き', 'です'], pt: 'Eu adoro fruta.' },
      { pecas: ['まいにち', 'くだもの', 'を', '食べます=たべます<食べる'], pt: 'Como fruta todo dia.' },
      { pecas: ['にく', 'も', '好き', 'です'], pt: 'Gosto de carne também.' },
      { pecas: ['コーヒー', 'は', '好き', 'じゃありません'], pt: 'De café eu não gosto.' },
      { pecas: ['あさごはん', 'は', 'パン', 'と', 'たまご', 'です'], pt: 'O café da manhã é pão e ovo.' },
      { pecas: ['ひるごはん', 'は', 'カレー', 'です'], pt: 'O almoço é curry.' },
      { pecas: ['ばんごはん', 'は', 'さかな', 'と', 'やさい', 'です'], pt: 'O jantar é peixe e legumes.' },
    ],
  },
  'a1-06': {
    titulo: 'Meu dia',
    frases: [
      { pecas: ['まいにち', '七時=しちじ<七', 'に', 'おきます<おきる'], pt: 'Todo dia acordo às sete.' },
      { pecas: ['九時', 'から', '五時=ごじ<五', 'まで', 'はたらきます<はたらく'], pt: 'Trabalho das nove às cinco.' },
      { pecas: ['よる', 'は', 'うち', 'で', '本', 'を', '読みます=よみます<読む'], pt: 'À noite leio livros em casa.' },
      { pecas: ['十一時=じゅういちじ<十', 'に', 'ねます<ねる'], pt: 'Durmo às onze.' },
      { pecas: ['あさ', '、', 'シャワー', 'を', 'あびます<あびる'], pt: 'De manhã, tomo banho de chuveiro.' },
      { pecas: ['ひる', 'は', 'パン', 'を', '食べます=たべます<食べる'], pt: 'No almoço, como pão.' },
      { pecas: ['ときどき', 'テレビ', 'を', '見ます=みます<見る'], pt: 'Às vezes vejo televisão.' },
      { pecas: ['きのう', 'は', 'あまり', 'べんきょうしませんでした<べんきょうする'], pt: 'Ontem não estudei muito.' },
    ],
  },
  'a1-07': {
    titulo: 'Visita ao Tanaka',
    frases: [
      { pecas: ['あした', '、', 'たなか', '先生', 'の', 'うち', 'へ', '行きます=いきます<行く'], pt: 'Amanhã vou à casa do professor Tanaka.' },
      { pecas: ['ちかてつ', 'で', '行きます=いきます<行く'], pt: 'Vou de metrô.' },
      { pecas: ['先生', 'は', '北口', 'に', '来ます'], pt: 'O professor vem até a saída norte.' },
      { pecas: ['よる', '、', 'バス', 'で', 'うち', 'へ', 'かえります<かえる'], pt: 'À noite volto para casa de ônibus.' },
      { pecas: ['きっぷ', 'は', '駅', 'で', 'かいます<かう'], pt: 'Compro a passagem na estação.' },
      { pecas: ['駅', 'から', '先生', 'の', 'うち', 'まで', 'あるきます<あるく'], pt: 'Da estação até a casa do professor, vou a pé.' },
      { pecas: ['タクシー', 'に', 'は', 'のりません<のる'], pt: 'Táxi eu não pego.' },
    ],
  },
  'a1-08': {
    titulo: 'Perto de casa',
    frases: [
      { pecas: ['わたし', 'の', 'うち', 'の', 'ちかく', 'に', 'コンビニ', 'が', 'あります'], pt: 'Perto da minha casa tem uma konbini.' },
      { pecas: ['コンビニ', 'の', 'となり', 'に', '駅', 'が', 'あります'], pt: 'Ao lado da konbini fica a estação.' },
      { pecas: ['うち', 'に', 'ねこ', 'が', 'います'], pt: 'Em casa tem um gato.' },
      { pecas: ['ねこ', 'は', 'いつも', 'つくえ', 'の', '上', 'に', 'います'], pt: 'O gato está sempre em cima da mesa.' },
      { pecas: ['へや', 'に', 'つくえ', 'と', 'いす', 'が', 'あります'], pt: 'No quarto há uma mesa e uma cadeira.' },
      { pecas: ['まど', 'の', 'よこ', 'に', 'ベッド', 'が', 'あります'], pt: 'Ao lado da janela há uma cama.' },
      { pecas: ['いぬ', 'は', 'いません<います'], pt: 'Cachorro não tem.' },
    ],
  },
  'a1-09': {
    titulo: 'Minha família',
    frases: [
      { pecas: ['わたし', 'の', 'かぞく', 'は', '四人=よにん<四', 'です'], pt: 'Minha família tem quatro pessoas.' },
      { pecas: ['父', 'は', '会社員', 'です'], pt: 'Meu pai é funcionário de empresa.' },
      { pecas: ['母', 'は', '日本語', 'の', '先生', 'です'], pt: 'Minha mãe é professora de japonês.' },
      { pecas: ['きょうだい', 'が', '一人', 'います'], pt: 'Tenho um irmão.' },
      { pecas: ['いもうと', 'は', '学生', 'です'], pt: 'Minha irmã mais nova é estudante.' },
      { pecas: ['かぞく', 'は', 'みんな', 'ブラジル', 'に', 'います'], pt: 'A família está toda no Brasil.' },
      { pecas: ['わたし', 'は', '一人', 'で', '日本', 'に', 'います'], pt: 'Eu estou sozinho no Japão.' },
    ],
  },
  'a1-10': {
    titulo: 'Minha casa',
    frases: [
      { pecas: ['わたし', 'の', 'うち', 'は', '小さい', 'です'], pt: 'Minha casa é pequena.' },
      { pecas: ['とても', 'ふるい', 'です'], pt: 'É muito velha.' },
      { pecas: ['うち', 'の', 'ちかく', 'は', 'しずか', 'です'], pt: 'Perto de casa é tranquilo.' },
      { pecas: ['ちかく', 'に', '大きい', '駅', 'が', 'あります'], pt: 'Perto tem uma estação grande.' },
      { pecas: ['へや', 'は', 'せまくて<せまい', '、', 'あかるい', 'です'], pt: 'O quarto é apertado e claro.' },
      { pecas: ['まど', 'が', '大きい', 'です'], pt: 'A janela é grande.' },
      { pecas: ['駅', 'の', 'ちかく', 'は', 'とても', 'にぎやか', 'です'], pt: 'Perto da estação é bem movimentado.' },
    ],
  },
  'a1-11': {
    titulo: 'Um boné vermelho',
    frases: [
      { pecas: ['すみません', '、', '赤い=あかい<赤', 'ぼうし', 'は', 'あります', 'か'], pt: 'Com licença, tem boné vermelho?' },
      { pecas: ['はい', '、', 'あります'], pt: 'Sim, tem.' },
      { pecas: ['この', 'ぼうし', 'は', 'いくら', 'です', 'か'], pt: 'Quanto custa este boné?' },
      { pecas: ['この', '赤い=あかい<赤', 'ぼうし', 'に', 'します'], pt: 'Vou levar este boné vermelho.' },
      { pecas: ['青い', 'シャツ', 'も', 'ほしい', 'です'], pt: 'Também quero uma camisa azul.' },
      { pecas: ['でも', '、', 'シャツ', 'は', '高い', 'です'], pt: 'Mas a camisa é cara.' },
      { pecas: ['きょう', 'は', 'ぼうし', 'だけ', 'かいます<かう'], pt: 'Hoje compro só o boné.' },
    ],
  },
  'a1-12': {
    titulo: 'Um convite',
    frases: [
      { pecas: ['こんしゅう', 'の', '土曜日', '、', 'ひま', 'です', 'か'], pt: 'Você está livre neste sábado?' },
      { pecas: ['いっしょに', 'ばんごはん', 'を', '食べません=たべません<食べる', 'か'], pt: 'Não quer jantar comigo?' },
      { pecas: ['土曜日', 'は', 'ちょっと', 'いそがしい', 'です'], pt: 'No sábado estou um pouco ocupado.' },
      { pecas: ['日曜日', 'に', '行きましょう=いきましょう<行く'], pt: 'Vamos no domingo.' },
      { pecas: ['駅', 'の', 'ちかく', 'に', 'いい', 'レストラン', 'が', 'あります'], pt: 'Perto da estação há um restaurante bom.' },
      { pecas: ['七時=しちじ<七', 'に', '駅', 'で', '会いましょう=あいましょう<会う'], pt: 'Vamos nos encontrar na estação às sete.' },
    ],
  },
  'a1-13': {
    titulo: 'Na aula',
    frases: [
      { pecas: ['先生', 'は', 'いつも', 'ゆっくり', '話します=はなします<話す'], pt: 'O professor sempre fala devagar.' },
      { pecas: ['本', 'を', 'あけて<あける', 'ください'], pt: 'Abram o livro, por favor.' },
      { pecas: ['ここ', 'に', 'すわって<すわる', 'ください'], pt: 'Sente aqui, por favor.', tambem: ['で'] },
      { pecas: ['もう一度', '聞いて=きいて<聞く', 'ください'], pt: 'Ouça mais uma vez.' },
      { pecas: ['まど', 'を', 'しめて<しめる', 'ください'], pt: 'Fechem a janela, por favor.' },
      { pecas: ['電話', 'は', 'かばん', 'に', 'いれて<いれる', 'ください'], pt: 'Guardem o telefone na bolsa, por favor.' },
      { pecas: ['先生', 'の', '話', 'は', 'とても', 'おもしろい', 'です'], pt: 'A conversa do professor é muito interessante.' },
    ],
  },
  'a1-14': {
    titulo: 'Trabalho e casa',
    frases: [
      { pecas: ['わたし', 'は', 'みせ', 'で', 'アルバイト', 'を', 'しています'], pt: 'Eu trabalho meio período numa loja.' },
      { pecas: ['駅', 'の', 'ちかく', 'に', 'すんでいます'], pt: 'Moro perto da estação.' },
      { pecas: ['やまだ', 'さん', 'は', 'レストラン', 'で', 'アルバイト', 'を', 'しています'], pt: 'A Yamada trabalha meio período num restaurante.' },
      { pecas: ['たなか', '先生', 'は', 'けっこんしています'], pt: 'O professor Tanaka é casado.' },
      { pecas: ['わたし', 'は', '学校', 'で', '日本語', 'を', 'ならっています<ならう'], pt: 'Eu estou aprendendo japonês na escola.' },
      { pecas: ['しゅくだい', 'が', 'たくさん', 'あります'], pt: 'Tenho muita lição de casa.' },
    ],
  },
  'a1-15': {
    titulo: 'No onsen',
    frases: [
      { pecas: ['おんせん', 'に', '入っても=はいっても<入る', 'いい', 'です', 'か'], pt: 'Posso entrar no onsen?' },
      { pecas: ['はい', '、', '入っても=はいっても<入る', 'いい', 'です'], pt: 'Sim, pode entrar.' },
      { pecas: ['くつ', 'を', 'ぬいで<ぬぐ', 'ください'], pt: 'Tire os sapatos, por favor.' },
      { pecas: ['ここ', 'に', 'ゴミ', 'を', '出しては=だしては<出す', 'いけません'], pt: 'Não pode deixar lixo aqui.' },
      { pecas: ['おんせん', 'で', 'しゃしん', 'を', 'とって<とる', 'は', 'いけません'], pt: 'No onsen não se pode tirar foto.' },
      { pecas: ['たばこ', 'も', 'すって<すう', 'は', 'いけません'], pt: 'Também não se pode fumar.' },
      { pecas: ['くつ', 'は', 'ここ', 'に', '入れて=いれて<入れる', 'ください'], pt: 'Ponham os sapatos aqui, por favor.' },
    ],
  },
  'a1-16': {
    titulo: 'Mensagem para um amigo',
    frases: [
      { pecas: ['あした', '、', 'ひま'], fim: '？', pt: 'Está livre amanhã?' },
      { pecas: ['うん', '、', 'ひま', 'だ', 'よ'], pt: 'Sim, estou livre.' },
      { pecas: ['いっしょに', 'えいが', 'を', '見る'], fim: '？', pt: 'Vamos ver um filme juntos?' },
      { pecas: ['いい', 'ね'], pt: 'Boa!' },
      { pecas: ['えいが', 'は', '何時', 'から', 'はじまる'], fim: '？', pt: 'O filme começa a que horas?' },
      { pecas: ['七時=しちじ<七', '半', 'から', 'だ', 'よ'], pt: 'Começa às sete e meia.' },
      { pecas: ['ごはん', 'も', 'いっしょに', '食べない=たべない<食べる'], fim: '？', pt: 'Vamos jantar juntos também?' },
      { pecas: ['うん', '、', '駅', 'の', 'ちかく', 'の', 'レストラン', 'で', 'いい'], fim: '？', pt: 'Vamos. Pode ser o restaurante perto da estação?' },
    ],
  },
  'a1-17': {
    titulo: 'O que eu ainda não fiz',
    frases: [
      { pecas: ['わたし', 'は', '日本', 'で', 'おんせん', 'に', '入った=はいった<入る', 'こと', 'が', 'あります'], pt: 'No Japão, eu já entrei num onsen.' },
      { pecas: ['日本', 'の', 'えいが', 'を', '見た=みた<見る', 'こと', 'も', 'あります'], pt: 'Também já vi filmes japoneses.' },
      { pecas: ['でも', '、', '日本', 'の', 'うみ', 'に', '行った=いった<行く', 'こと', 'が', 'ありません<あります'], pt: 'Mas nunca fui à praia no Japão.' },
      { pecas: ['ことし', '、', 'うみ', 'に', '行きたい=いきたい<行く', 'です'], pt: 'Este ano quero ir à praia.' },
      { pecas: ['日本', 'の', '本', 'は', 'まだ', '読んだ=よんだ<読む', 'こと', 'が', 'ありません<あります'], pt: 'Livro japonês eu ainda não li.' },
      { pecas: ['日本語', 'を', 'もっと', 'べんきょうします<べんきょうする'], pt: 'Vou estudar mais japonês.' },
    ],
  },
  'a1-18': {
    titulo: 'Resfriado',
    frases: [
      { pecas: ['きのう', 'から', 'のど', 'が', 'いたい', 'です'], pt: 'Estou com dor de garganta desde ontem.' },
      { pecas: ['ねつ', 'も', 'あります'], pt: 'Também estou com febre.' },
      { pecas: ['びょういん', 'に', '行きました=いきました<行く'], pt: 'Fui ao hospital.' },
      { pecas: ['薬', 'を', '飲んで=のんで<飲む', '、', 'ねます<ねる'], pt: 'Tomo o remédio e vou dormir.' },
      { pecas: ['あした', 'は', '学校', 'を', '休みます=やすみます<休む'], pt: 'Amanhã vou faltar à escola.' },
      { pecas: ['よく', 'ねた<ねる', 'ほう', 'が', 'いい', 'です'], pt: 'É melhor dormir bem.' },
      { pecas: ['おさけ', 'は', '飲まない=のまない<飲む', 'ほう', 'が', 'いい', 'です'], pt: 'É melhor não beber álcool.' },
    ],
  },
  'a1-19': {
    titulo: 'O tempo',
    frases: [
      { pecas: ['今日', 'は', 'いい', '天気', 'です', 'ね'], pt: 'Hoje o tempo está bom, né?' },
      { pecas: ['あした', 'は', 'くもり', 'でしょう'], pt: 'Amanhã deve ficar nublado.' },
      { pecas: ['わたし', 'は', 'なつ', 'が', '一番', '好き', 'です'], pt: 'O verão é a estação de que mais gosto.' },
      { pecas: ['日本', 'の', 'なつ', 'は', 'とても', 'あつい', 'です'], pt: 'O verão do Japão é muito quente.' },
      { pecas: ['ふゆ', 'は', 'あまり', '好き', 'じゃありません'], pt: 'Do inverno eu não gosto muito.' },
      { pecas: ['はる', 'は', 'はな', 'が', 'きれい', 'だ', 'と', 'おもいます<おもう'], pt: 'Acho que na primavera as flores são bonitas.' },
    ],
  },
};

export const LEITURAS: Readonly<Record<string, LeituraLinhas>> = { ...LEITURAS_A1, ...LEITURAS_A2 };
