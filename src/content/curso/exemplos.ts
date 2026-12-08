import { EXEMPLOS_A2 } from './exemplos-a2';

/**
 * Exemplos dos pontos de gramática do A1 (os do A2 ficam em exemplos-a2.ts), feitos só com o que o curso já ensinou até a unidade
 * do ponto (tests/curso-exemplos.test.ts confere peça por peça).
 *
 * Cada frase vem em peças, na ordem. A peça é:
 * - uma palavra do vocabulário (`学生`), com a leitura do curso;
 * - uma forma de palavra do vocabulário, com a base depois de `<` (`食べます=たべます<食べる`);
 *   com kanji, a leitura vem depois de `=`;
 * - um pedaço de gramática em kana (`は`, `です`, `ください`...), da lista `GRAMATICA_EM_KANA`;
 * - um nome de pessoa da lista `NOMES`.
 *
 * As peças também viram o exercício de montar a frase.
 */

export interface ExemploLinha {
  pecas: string[];
  /** Fim da frase: 。 (padrão) ou ？ na fala casual. */
  fim?: '。' | '？';
  pt: string;
  /**
   * Comentário de quem ensina (registro, uso). Fica fora de `pt` porque a tradução vira opção de
   * resposta na escuta e no "Palavras em uso", e lá o comentário entregaria ou poluiria a opção.
   */
  nota?: string;
  /**
   * Peças que também ficariam certas no lugar de alguma peça desta frase, para o completar nunca
   * pôr como errada (ここにすわる e ここですわる estão as duas certas).
   */
  tambem?: string[];
}

/** Pedaços de gramática que entram como peça sem estar no vocabulário. */
export const GRAMATICA_EM_KANA: ReadonlySet<string> = new Set([
  '、', 'は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'か', 'や', 'よ', 'ね', 'より',
  'だ', 'です', 'でした', 'じゃありません', 'じゃありませんでした', 'ではありません', 'じゃない', 'だった', 'じゃなかった', 'さん', 'します', 'しています', 'いけません', 'こと', 'ほう',
  'んです', 'なりました', 'でしょう',
  // A2
  'し', 'という', 'って', 'かどうか', 'なら', 'ので', 'のに', 'しか', 'ため', 'ように', 'ございます',
  'でございます', 'かもしれません', 'はず', 'ようです', 'みたい', 'そうです', 'らしい', 'ほど', 'ぐらい',
  'かな', 'まま', 'ところ', 'ばかり', 'までに', 'あいだ', 'うちに', 'とき', 'な', 'けど',
]);

/** Nomes que podem aparecer nos exemplos (escritos em kana: o kanji deles não é do curso). */
export const NOMES: ReadonlySet<string> = new Set(['ラファエル', 'たなか', 'やまだ', 'きむら', 'すずき']);

const EXEMPLOS_A1: Readonly<Record<string, readonly ExemploLinha[]>> = {
  /* Unidade 1 */
  desu: [
    { pecas: ['わたし', 'は', '学生', 'です'], pt: 'Eu sou estudante.' },
    { pecas: ['わたし', 'は', 'ブラジル人', 'です'], pt: 'Eu sou brasileiro.' },
    { pecas: ['わたし', 'は', 'ラファエル', 'です'], pt: 'Eu sou o Rafael.' },
    { pecas: ['たなか', '先生', 'は', '日本人', 'です'], pt: 'O professor Tanaka é japonês.' },
    { pecas: ['わたし', 'は', 'かいしゃいん', 'です'], pt: 'Eu sou funcionário de empresa.' },
  ],
  wa: [
    { pecas: ['たなか', 'さん', 'は', '先生', 'です'], pt: 'O senhor Tanaka é professor.' },
    { pecas: ['やまだ', 'さん', 'は', 'かいしゃいん', 'です'], pt: 'A senhora Yamada é funcionária de empresa.' },
    { pecas: ['たなか', 'さん', 'は', 'かいしゃいん', 'です'], pt: 'O senhor Tanaka é funcionário de empresa.' },
    { pecas: ['たなか', 'さん', 'は'], fim: '？', pt: 'E o Tanaka?', nota: 'Só o assunto com は e o tom de pergunta: "e o Tanaka?". Serve para devolver a pergunta.' },
    { pecas: ['あなた', 'は', '先生', 'です'], pt: 'Você é professor.', nota: 'あなた existe, mas quase não se usa com quem você sabe o nome: o japonês chama a pessoa pelo nome (ラファエルさんは) ou tira o sujeito. Ele aparece em formulário, em pergunta de livro, e às vezes da esposa para o marido.' },
  ],
  ka: [
    { pecas: ['たなか', 'さん', 'は', '日本人', 'です', 'か'], pt: 'O senhor Tanaka é japonês?' },
    { pecas: ['何人', 'です', 'か'], pt: 'De que nacionalidade você é?' },
    { pecas: ['たなか', 'さん', 'は', '先生', 'です', 'か'], pt: 'O Tanaka é professor?' },
    { pecas: ['だれ', 'です', 'か'], pt: 'Quem é?' },
    { pecas: ['どなた', 'です', 'か'], pt: 'Quem é o senhor?', nota: 'どなた é o だれ educado.' },
  ],
  'ja-arimasen': [
    { pecas: ['いいえ', '、', 'わたし', 'は', '日本人', 'じゃありません'], pt: 'Não, eu não sou japonês.' },
    { pecas: ['わたし', 'は', '先生', 'じゃありません'], pt: 'Eu não sou professor.' },
    { pecas: ['わたし', 'は', '学生', 'じゃありません'], pt: 'Eu não sou estudante.' },
    { pecas: ['たなか', 'さん', 'は', 'かいしゃいん', 'じゃありません'], pt: 'O Tanaka não é funcionário de empresa.' },
    { pecas: ['いいえ', '、', '先生', 'じゃありません'], pt: 'Não, não sou professor.' },
    { pecas: ['たなか', 'さん', 'は', '学生', 'ではありません'], pt: 'O Tanaka não é estudante.', nota: 'では é a forma escrita e mais formal de じゃ: avisos, livros e o JLPT usam では.' },
  ],
  no: [
    { pecas: ['わたし', 'の', 'なまえ', 'は', 'ラファエル', 'です'], pt: 'Meu nome é Rafael.' },
    { pecas: ['日本語', 'の', '先生', 'です'], pt: 'É professor de japonês.' },
    { pecas: ['先生', 'の', 'なまえ', 'は', '何=なん', 'です', 'か'], pt: 'Qual é o nome do professor?' },
    { pecas: ['やまだ', 'さん', 'の', '国', 'は', '日本', 'です'], pt: 'O país da Yamada é o Japão.' },
    { pecas: ['やまだ', 'さん', 'は', 'だいがく', 'の', '先生', 'です'], pt: 'A Yamada é professora da universidade.' },
  ],
  mo: [
    { pecas: ['わたし', 'も', 'ブラジル人', 'です'], pt: 'Eu também sou brasileiro.' },
    { pecas: ['やまだ', 'さん', 'も', '学生', 'です', 'か'], pt: 'A Yamada também é estudante?' },
    { pecas: ['たなか', 'さん', 'も', '日本人', 'です'], pt: 'O Tanaka também é japonês.' },
    { pecas: ['わたし', 'も', '学生', 'じゃありません'], pt: 'Eu também não sou estudante.' },
    { pecas: ['ラファエル', 'さん', 'も', 'りゅうがくせい', 'です', 'か'], pt: 'Rafael também é estudante de intercâmbio?' },
  ],
  san: [
    { pecas: ['やまだ', 'さん', 'は', '日本人', 'です'], pt: 'A senhora Yamada é japonesa.' },
    { pecas: ['はい', '、', 'ラファエル', 'です'], pt: 'Sim, sou o Rafael.', nota: 'Sem さん: é o próprio nome.' },
    { pecas: ['たなか', 'さん', 'は', '学生', 'です'], pt: 'O Tanaka é estudante.' },
    { pecas: ['やまだ', 'さん', 'は', '先生', 'です'], pt: 'A senhora Yamada é professora.' },
    { pecas: ['やまだ', 'さん', 'は'], fim: '？', pt: 'E você, Yamada?', nota: 'Para devolver a pergunta, o japonês usa o nome com さん, e não あなた.' },
    { pecas: ['ラファエル', 'さん', 'は', 'ブラジル人', 'です'], pt: 'O Rafael é brasileiro.', nota: 'Falando de outra pessoa, o nome ganha さん.' },
  ],

  aisatsu: [
    { pecas: ['おはようございます', '、', '先生'], pt: 'Bom dia, professor.' },
    { pecas: ['こんにちは', '、', 'みなさん'], pt: 'Olá, pessoal.' },
    { pecas: ['こんばんは', '、', 'たなか', '先生'], pt: 'Boa noite, professor Tanaka.' },
    { pecas: ['みなさん', '、', 'さようなら'], pt: 'Tchau, pessoal.' },
    { pecas: ['おやすみなさい', '、', '先生'], pt: 'Boa noite, professor.', nota: 'É o boa noite de quem vai dormir ou de quem se despede tarde da noite.' },
    { pecas: ['すみません', '、', 'ありがとうございます'], pt: 'Desculpe o incômodo, obrigado.' },
    { pecas: ['すみません', '、', 'たなか', 'さん', 'は'], fim: '？', pt: 'Com licença, e o Tanaka?', nota: 'Quem chega e procura alguém diz só o nome com は: o resto fica no ar.' },
  ],

  /* Unidade 2 */
  numeros: [
    { pecas: ['先生', 'は', '四十さい=よんじゅっさい<四', 'です'], pt: 'O professor tem quarenta anos.' },
    { pecas: ['いくつ', 'です', 'か'], pt: 'Quantos são?', nota: 'Também serve para perguntar a idade.' },
    { pecas: ['十', 'です'], pt: 'São dez.' },
    { pecas: ['一', 'じゃありません', '、', '四', 'です'], pt: 'Não é um, é quatro.' },
    { pecas: ['せん', 'じゃありません', '、', 'ひゃく', 'です'], pt: 'Não é mil, é cem.' },
  ],
  nansai: [
    { pecas: ['何さい', 'です', 'か'], pt: 'Quantos anos você tem?' },
    { pecas: ['わたし', 'は', '三十さい=さんじゅっさい<三', 'です'], pt: 'Eu tenho trinta anos.' },
    { pecas: ['たなか', 'さん', 'は', '何さい', 'です', 'か'], pt: 'Quantos anos tem o Tanaka?' },
    { pecas: ['わたし', 'は', 'はたち', 'です'], pt: 'Eu tenho vinte anos.' },
    { pecas: ['いいえ', '、', '十九さい=じゅうきゅうさい<九', 'です'], pt: 'Não, tenho dezenove.' },
  ],

  /* Unidade 3 */
  horas: [
    { pecas: ['いま', '、', '何時', 'です', 'か'], pt: 'Que horas são agora?' },
    { pecas: ['ごご', '四時', 'はん', 'です'], pt: 'São quatro e meia da tarde.' },
    { pecas: ['いま', '、', '一時', 'です'], pt: 'Agora é uma hora.' },
    { pecas: ['ごぜん', '九時', 'です', 'か'], pt: 'São nove da manhã?' },
    { pecas: ['いま', '、', '四時', '五分', 'です'], pt: 'Agora são quatro e cinco.' },
    { pecas: ['ちょうど', '九時', 'です'], pt: 'São nove em ponto.' },
  ],
  'kara-made': [
    { pecas: ['九時', 'から', '五時=ごじ<五', 'まで', 'です'], pt: 'É das nove às cinco.' },
    { pecas: ['月曜日', 'から', '金曜日', 'まで', 'です'], pt: 'É de segunda a sexta.' },
    { pecas: ['何時', 'から', '何時', 'まで', 'です', 'か'], pt: 'É de que horas até que horas?' },
    { pecas: ['ごぜん', '九時', 'から', 'です'], pt: 'É a partir das nove da manhã.' },
    { pecas: ['あした', 'から', 'です'], pt: 'É a partir de amanhã.' },
  ],
  youbi: [
    { pecas: ['きょう', 'は', '何曜日', 'です', 'か'], pt: 'Que dia da semana é hoje?' },
    { pecas: ['あした', 'は', '土曜日', 'です'], pt: 'Amanhã é sábado.' },
    { pecas: ['あさって', 'は', '月曜日', 'です'], pt: 'Depois de amanhã é segunda.' },
    { pecas: ['きょう', 'は', '金曜日', 'じゃありません'], pt: 'Hoje não é sexta.' },
    { pecas: ['きょう', 'は', '木曜日', 'です', 'か'], pt: 'Hoje é quinta?' },
  ],

  /* Unidade 4 */
  kosoado: [
    { pecas: ['これ', 'は', 'パン', 'です'], pt: 'Isto é pão.' },
    { pecas: ['それ', 'は', 'おにぎり', 'です', 'か'], pt: 'Isso aí é onigiri?' },
    { pecas: ['あれ', 'は', '何=なん', 'です', 'か'], pt: 'O que é aquilo?' },
    { pecas: ['これ', 'は', 'おにぎり', 'じゃありません'], pt: 'Isto não é onigiri.' },
    { pecas: ['それ', 'は', 'わたし', 'の', 'さいふ', 'です'], pt: 'Isso é a minha carteira.' },
  ],
  'kono-sono': [
    { pecas: ['この', 'パン', 'は', 'いくら', 'です', 'か'], pt: 'Quanto custa este pão?' },
    { pecas: ['あの', 'コンビニ', 'は', '安い', 'です'], pt: 'Aquela konbini é barata.' },
    { pecas: ['この', 'おにぎり', 'は', '百円', 'です'], pt: 'Este onigiri custa cem ienes.' },
    { pecas: ['その', 'さいふ', 'は', '高い', 'です'], pt: 'Essa carteira é cara.' },
    { pecas: ['あの', 'おべんとう', 'は', '安い', 'です', 'か'], pt: 'Aquele bentô é barato?' },
  ],
  ikura: [
    { pecas: ['これ', 'は', 'いくら', 'です', 'か'], pt: 'Quanto custa isto?' },
    { pecas: ['おにぎり', 'は', '百円', 'です'], pt: 'O onigiri custa cem ienes.' },
    { pecas: ['この', 'おべんとう', 'は', 'いくら', 'です', 'か'], pt: 'Quanto custa este bentô?' },
    { pecas: ['きって', 'は', 'いくら', 'です', 'か'], pt: 'Quanto custa o selo?' },
    { pecas: ['それ', 'は', '千円=せんえん<千', 'です'], pt: 'Isso custa mil ienes.' },
  ],
  'wo-kudasai': [
    { pecas: ['ふくろ', 'を', 'ください'], pt: 'Uma sacola, por favor.' },
    { pecas: ['すみません', '、', 'レシート', 'を', 'ください'], pt: 'Com licença, a nota fiscal, por favor.' },
    { pecas: ['おにぎり', 'を', '二つ', 'ください'], pt: 'Dois onigiri, por favor.' },
    { pecas: ['お水', 'を', 'ください'], pt: 'Água, por favor.' },
    { pecas: ['これ', 'を', 'ください'], pt: 'Me dá isto, por favor.' },
  ],
  'yo-ne': [
    { pecas: ['この', 'おにぎり', '、', 'おいしい', 'です', 'ね'], pt: 'Este onigiri é gostoso, né?' },
    { pecas: ['この', 'パン', 'は', '安い', 'です', 'よ'], pt: 'Este pão é barato, viu?' },
    { pecas: ['それ', 'は', '百円', 'です', 'よ'], pt: 'Isso custa cem ienes, viu?' },
    { pecas: ['あの', 'おべんとう', 'は', '高い', 'です', 'ね'], pt: 'Aquele bentô é caro, né?' },
    { pecas: ['これ', 'は', 'お水', 'じゃありません', 'よ'], pt: 'Isto não é água, viu?' },
  ],
  josuushi: [
    { pecas: ['おにぎり', 'を', '二こ=にこ<こ', 'ください'], pt: 'Dois onigiris, por favor.' },
    { pecas: ['お水', 'を', '一本', 'ください'], pt: 'Uma garrafa de água, por favor.' },
    { pecas: ['きって', 'を', '三まい=さんまい<まい', 'ください'], pt: 'Três selos, por favor.' },
    { pecas: ['お水', 'を', '三本', 'ください'], pt: 'Três garrafas de água, por favor.' },
    { pecas: ['シャツ', 'を', '二まい=にまい<まい', 'ください'], pt: 'Duas camisas, por favor.' },
    { pecas: ['パン', 'を', '一こ=いっこ<こ', 'ください'], pt: 'Um pão, por favor.' },
  ],

  /* Unidade 5 */
  masu: [
    { pecas: ['わたし', 'は', 'パン', 'を', '食べます=たべます<食べる'], pt: 'Eu como pão.' },
    { pecas: ['まいにち', 'コーヒー', 'を', '飲みます=のみます<飲む'], pt: 'Tomo café todo dia.' },
    { pecas: ['わたし', 'は', 'にく', 'を', '食べます=たべます<食べる'], pt: 'Eu como carne.' },
    { pecas: ['ばんごはん', 'を', 'つくります<つくる'], pt: 'Eu faço o jantar.' },
    { pecas: ['コーヒー', 'を', '飲みます=のみます<飲む', 'か'], pt: 'Você toma café?' },
  ],
  wo: [
    { pecas: ['おちゃ', 'を', '飲みます=のみます<飲む'], pt: 'Tomo chá.' },
    { pecas: ['やさい', 'を', '食べます=たべます<食べる'], pt: 'Como verdura.' },
    { pecas: ['くだもの', 'を', 'かいます<かう'], pt: 'Compro fruta.' },
    { pecas: ['ぎゅうにゅう', 'を', '飲みます=のみます<飲む', 'か'], pt: 'Você bebe leite?' },
    { pecas: ['カレー', 'を', 'つくります<つくる'], pt: 'Faço curry.' },
  ],
  'ga-suki': [
    { pecas: ['わたし', 'は', 'さかな', 'が', '好き', 'です'], pt: 'Eu gosto de peixe.' },
    { pecas: ['たまご', 'が', 'きらい', 'です'], pt: 'Não gosto de ovo.' },
    { pecas: ['やさい', 'が', '大好き', 'です'], pt: 'Adoro verdura.' },
    { pecas: ['たなか', 'さん', 'は', 'おさけ', 'が', '好き', 'です', 'か'], pt: 'O Tanaka gosta de bebida alcoólica?' },
    { pecas: ['からい', 'もの', 'が', 'きらい', 'です'], pt: 'Não gosto de comida apimentada.' },
    { pecas: ['コーヒー', 'が', '好き', 'じゃありません'], pt: 'Não gosto de café.' },
  ],
  'to-ya': [
    { pecas: ['あさごはん', 'は', 'パン', 'と', 'コーヒー', 'です'], pt: 'O café da manhã é pão e café.' },
    { pecas: ['にく', 'や', 'さかな', 'を', '食べます=たべます<食べる'], pt: 'Como carne, peixe e outras coisas.' },
    { pecas: ['ひるごはん', 'は', 'おにぎり', 'と', 'おちゃ', 'です'], pt: 'O almoço é onigiri e chá.' },
    { pecas: ['たなか', 'さん', 'と', 'ごはん', 'を', '食べます=たべます<食べる'], pt: 'Vou comer com o Tanaka.', nota: 'Com pessoa, と é "com".' },
    { pecas: ['やさい', 'や', 'くだもの', 'が', '好き', 'です'], pt: 'Gosto de verdura, fruta e coisas assim.' },
  ],

  /* Unidade 6 */
  'masu-negativo-passado': [
    { pecas: ['きのう', 'は', 'べんきょうしませんでした<べんきょうする'], pt: 'Ontem eu não estudei.' },
    { pecas: ['あさごはん', 'を', '食べました=たべました<食べる'], pt: 'Tomei o café da manhã.' },
    { pecas: ['きのう', 'テレビ', 'を', '見ました=みました<見る'], pt: 'Ontem vi televisão.' },
    { pecas: ['きのう', '、', '何=なに', 'を', 'しました<する', 'か'], pt: 'O que você fez ontem?' },
    { pecas: ['けさ', 'シャワー', 'を', 'あびませんでした<あびる'], pt: 'Hoje de manhã não tomei banho.' },
  ],
  deshita: [
    { pecas: ['きのう', 'は', '休み', 'でした'], pt: 'Ontem foi folga.' },
    { pecas: ['きのう', 'は', '休み', 'じゃありませんでした'], pt: 'Ontem não foi folga.' },
    { pecas: ['きのう', 'は', '日曜日', 'でした'], pt: 'Ontem foi domingo.' },
    { pecas: ['先生', 'は', '日本人', 'でした', 'か'], pt: 'O professor era japonês?' },
    { pecas: ['きのう', 'は', '金曜日', 'じゃありませんでした'], pt: 'Ontem não foi sexta.' },
  ],
  'ni-tempo': [
    { pecas: ['まいにち', '六時=ろくじ<六', 'に', 'おきます<おきる'], pt: 'Todo dia eu acordo às seis.' },
    { pecas: ['十時=じゅうじ<十', 'に', 'ねます<ねる'], pt: 'Durmo às dez.' },
    { pecas: ['何時', 'に', 'ねます<ねる', 'か'], pt: 'A que horas você dorme?' },
    { pecas: ['日曜日', 'に', 'せんたく', 'を', 'します'], pt: 'No domingo eu lavo roupa.' },
    { pecas: ['七時=しちじ<七', 'に', 'あさごはん', 'を', '食べました=たべました<食べる'], pt: 'Tomei o café da manhã às sete.' },
  ],
  frequencia: [
    { pecas: ['ときどき', 'コーヒー', 'を', '飲みます=のみます<飲む'], pt: 'Às vezes eu tomo café.' },
    { pecas: ['さかな', 'は', 'あまり', '食べません=たべません<食べる'], pt: 'Não como muito peixe.' },
    { pecas: ['いつも', '七時=しちじ<七', 'に', 'おきます<おきる'], pt: 'Sempre acordo às sete.' },
    { pecas: ['テレビ', 'は', 'ぜんぜん', '見ません=みません<見る'], pt: 'Não vejo televisão nunca.' },
    { pecas: ['いつも', 'あさごはん', 'を', '食べます=たべます<食べる'], pt: 'Sempre tomo café da manhã.' },
    { pecas: ['よく', 'ラジオ', 'を', '聞きます=ききます<聞く'], pt: 'Escuto muito rádio.' },
  ],
  'de-lugar': [
    { pecas: ['うち', 'で', 'べんきょうします<べんきょうする'], pt: 'Estudo em casa.' },
    { pecas: ['いつも', 'うち', 'で', '本', 'を', '読みます=よみます<読む'], pt: 'Sempre leio livros em casa.' },
    { pecas: ['コンビニ', 'で', 'おにぎり', 'を', 'かいました<かう'], pt: 'Comprei onigiri na konbini.' },
    { pecas: ['大学', 'で', '日本語', 'を', 'べんきょうします<べんきょうする'], pt: 'Estudo japonês na universidade.' },
    { pecas: ['きのう', 'は', 'うち', 'で', '休みました=やすみました<休む'], pt: 'Ontem descansei em casa.' },
  ],

  /* Unidade 7 */
  'he-ni-destino': [
    { pecas: ['駅', 'へ', '行きます=いきます<行く'], pt: 'Vou para a estação.' },
    { pecas: ['あした', 'コンビニ', 'に', '行きます=いきます<行く'], pt: 'Amanhã vou à konbini.' },
    { pecas: ['大学', 'へ', '行きます=いきます<行く'], pt: 'Vou para a universidade.' },
    { pecas: ['きのう', '駅', 'に', '行きました=いきました<行く'], pt: 'Ontem fui à estação.' },
    { pecas: ['あした', 'は', 'コンビニ', 'へ', '行きません=いきません<行く'], pt: 'Amanhã não vou à konbini.' },
  ],
  'de-meio': [
    { pecas: ['電車', 'で', '行きます=いきます<行く'], pt: 'Vou de trem.' },
    { pecas: ['バス', 'で', 'うち', 'へ', 'かえります<かえる'], pt: 'Volto para casa de ônibus.' },
    { pecas: ['タクシー', 'で', '駅', 'へ', '行きます=いきます<行く'], pt: 'Vou de táxi para a estação.' },
    { pecas: ['何=なに', 'で', '行きます=いきます<行く', 'か'], pt: 'Você vai de quê?' },
    { pecas: ['じてんしゃ', 'で', '大学', 'に', '行きます=いきます<行く'], pt: 'Vou de bicicleta para a universidade.' },
  ],
  'iku-kuru-kaeru': [
    { pecas: ['たなか', 'さん', 'は', 'あした', '来ます'], pt: 'O Tanaka vem amanhã.' },
    { pecas: ['九時', 'に', 'うち', 'に', 'かえります<かえる'], pt: 'Volto para casa às nove.' },
    { pecas: ['やまだ', 'さん', 'は', 'きょう', '来ません=きません<来る'], pt: 'A Yamada não vem hoje.' },
    { pecas: ['何時', 'に', 'かえります<かえる', 'か'], pt: 'A que horas você volta para casa?' },
    { pecas: ['たなか', 'さん', 'は', '日曜日', 'に', '来ました=きました<来る'], pt: 'O Tanaka veio no domingo.' },
  ],
  'wo-keiro': [
    { pecas: ['駅', 'で', '電車', 'を', 'おります<おりる'], pt: 'Desço do trem na estação.' },
    { pecas: ['あさ', '、', 'うち', 'を', '出ます=でます<出る'], pt: 'De manhã, saio de casa.' },
    { pecas: ['東口', 'を', '出ます=でます<出る'], pt: 'Saio pela saída leste.' },
    { pecas: ['バス', 'は', '駅', 'を', '出ました=でました<出る'], pt: 'O ônibus saiu da estação.' },
    { pecas: ['タクシー', 'を', 'おりました<おりる'], pt: 'Desci do táxi.' },
  ],
  'ni-iku-mokuteki': [
    { pecas: ['駅', 'へ', 'きっぷ', 'を', 'かい<かう', 'に', '行きます=いきます<行く'], pt: 'Vou à estação comprar o bilhete.' },
    { pecas: ['電車', 'を', '見=み<見る', 'に', '行きます=いきます<行く'], pt: 'Vou ver os trens passarem.' },
    { pecas: ['うち', 'へ', 'ごはん', 'を', '食べ=たべ<食べる', 'に', 'かえります<かえる'], pt: 'Volto para casa para comer.' },
    { pecas: ['たなか', 'さん', 'は', 'コーヒー', 'を', '飲み=のみ<飲む', 'に', '来ました=きました<来る'], pt: 'O Tanaka veio tomar um café.' },
    { pecas: ['コンビニ', 'へ', 'パン', 'を', 'かい<かう', 'に', '行きました=いきました<行く'], pt: 'Fui à konbini comprar pão.' },
  ],

  /* Unidade 8 */
  'aru-iru': [
    { pecas: ['つくえ', 'の', '上', 'に', '本', 'が', 'あります'], pt: 'Tem um livro em cima da mesa.' },
    { pecas: ['いす', 'の', '下', 'に', 'ねこ', 'が', 'います'], pt: 'Tem um gato embaixo da cadeira.' },
    { pecas: ['つくえ', 'の', '上', 'に', 'ねこ', 'が', 'います'], pt: 'Tem um gato em cima da mesa.' },
    { pecas: ['ねこ', 'は', 'あそこ', 'に', 'います'], pt: 'O gato está ali.' },
    { pecas: ['うち', 'に', 'いぬ', 'は', 'いません<います'], pt: 'Em casa não tem cachorro.' },
    { pecas: ['かぎ', 'は', 'かばん', 'の', '中', 'に', 'あります'], pt: 'A chave está dentro da bolsa.' },
  ],
  'ga-sujeito': [
    { pecas: ['あそこ', 'に', 'いぬ', 'が', 'います'], pt: 'Tem um cachorro ali.' },
    { pecas: ['駅', 'の', 'ちかく', 'に', 'コンビニ', 'が', 'あります'], pt: 'Tem uma konbini perto da estação.' },
    { pecas: ['ドア', 'の', '前', 'に', 'ねこ', 'が', 'います'], pt: 'Tem um gato na frente da porta.' },
    { pecas: ['あそこ', 'に', 'たなか', 'さん', 'が', 'います'], pt: 'O Tanaka está ali.' },
    { pecas: ['だれ', 'が', '来ます', 'か'], pt: 'Quem vem?' },
  ],
  'posicao-no': [
    { pecas: ['かばん', 'の', '中', 'に', 'お金', 'が', 'あります'], pt: 'Tem dinheiro dentro da bolsa.' },
    { pecas: ['駅', 'の', '右', 'に', 'コンビニ', 'が', 'あります'], pt: 'Tem uma konbini à direita da estação.' },
    { pecas: ['ベッド', 'の', '上', 'に', 'ねこ', 'が', 'います'], pt: 'Tem um gato em cima da cama.' },
    { pecas: ['テーブル', 'の', '下', 'に', 'かばん', 'が', 'あります'], pt: 'Tem uma bolsa embaixo da mesa.' },
    { pecas: ['コンビニ', 'の', 'となり', 'に', '何=なに', 'が', 'あります', 'か'], pt: 'O que tem ao lado da konbini?' },
    { pecas: ['いぬ', 'は', '車', 'の', 'うしろ', 'に', 'います'], pt: 'O cachorro está atrás do carro.' },
  ],
  doko: [
    { pecas: ['トイレ', 'は', 'どこ', 'です', 'か'], pt: 'Onde fica o banheiro?' },
    { pecas: ['出口', 'は', 'あそこ', 'です'], pt: 'A saída é lá.' },
    { pecas: ['駅', 'は', 'どこ', 'です', 'か'], pt: 'Onde fica a estação?' },
    { pecas: ['かぎ', 'は', 'ここ', 'です'], pt: 'A chave está aqui.' },
    { pecas: ['すみません', '、', '出口', 'は', 'どちら', 'です', 'か'], pt: 'Com licença, onde fica a saída?', nota: 'どちら é o どこ educado.' },
  ],
  'contraste-ni-de': [
    { pecas: ['うち', 'に', 'います'], pt: 'Estou em casa.', nota: 'います é estar: o lugar vai com に.' },
    { pecas: ['うち', 'で', '食べます=たべます<食べる'], pt: 'Como em casa.', nota: 'Comer é uma ação: o lugar dela vai com で.' },
    { pecas: ['へや', 'で', 'べんきょうします<べんきょうする'], pt: 'Estudo no quarto.' },
    { pecas: ['駅', 'で', '電車', 'に', 'のります<のる'], pt: 'Pego o trem na estação.', nota: 'で é onde a ação acontece; に é onde se entra (o trem).' },
    { pecas: ['へや', 'に', 'ねこ', 'が', 'います'], pt: 'Tem um gato no quarto.' },
    { pecas: ['コンビニ', 'で', 'パン', 'を', 'かいます<かう'], pt: 'Compro pão na konbini.' },
  ],

  /* Unidade 9 */
  'contador-nin': [
    { pecas: ['ごかぞく<かぞく', 'は', '何人=なんにん', 'です', 'か'], pt: 'Quantas pessoas tem na sua família?' },
    { pecas: ['友だち', 'が', '三人', 'います'], pt: 'Tenho três amigos.' },
    { pecas: ['おとうと', 'が', '一人', 'います'], pt: 'Tenho um irmão mais novo.' },
    { pecas: ['わたし', 'の', 'かぞく', 'は', '三人', 'です'], pt: 'Minha família tem três pessoas.' },
    { pecas: ['一人', 'で', '来ました=きました<来る'], pt: 'Vim sozinho.' },
    { pecas: ['きょうだい', 'は', '何人', 'です', 'か'], pt: 'Quantos irmãos você tem?' },
  ],
  'uchi-soto': [
    { pecas: ['母', 'は', '先生', 'です'], pt: 'Minha mãe é professora.' },
    { pecas: ['たなか', 'さん', 'の', 'お母さん', 'は', '先生', 'です', 'か'], pt: 'A mãe do Tanaka é professora?' },
    { pecas: ['父', 'は', '会社員', 'です'], pt: 'Meu pai é funcionário de empresa.' },
    { pecas: ['たなか', 'さん', 'の', 'おにいさん', 'は', '学生', 'です', 'か'], pt: 'O irmão mais velho do Tanaka é estudante?' },
    { pecas: ['あに', 'は', '日本', 'に', 'います'], pt: 'Meu irmão mais velho está no Japão.' },
    { pecas: ['おくさん', 'は', '日本人', 'です', 'か'], pt: 'Sua esposa é japonesa?' },
  ],
  'aisatsu-ie': [
    { pecas: ['お母さん', '、', 'いってきます'], pt: 'Mãe, já vou!' },
    { pecas: ['はい', '、', 'いってらっしゃい'], pt: 'Tá, vai lá e volta bem!' },
    { pecas: ['お父さん', '、', 'ただいま'], pt: 'Pai, cheguei!' },
    { pecas: ['ラファエル', 'さん', '、', 'おかえりなさい'], pt: 'Que bom que voltou, Rafael.' },
    { pecas: ['お母さん', '、', 'ごめんなさい'], pt: 'Desculpa, mãe.' },
    { pecas: ['お父さん', '、', 'ありがとう'], pt: 'Valeu, pai.' },
  ],
  'wa-ga': [
    { pecas: ['だれ', 'が', 'たなか', 'さん', 'です', 'か'], pt: 'Quem é o Tanaka?', nota: 'だれ é o sujeito da pergunta: o foco está nela, então leva が.' },
    { pecas: ['わたし', 'が', 'たなか', 'です'], pt: 'O Tanaka sou eu.', nota: 'A resposta a "quem?" também vem com が.' },
    { pecas: ['父', 'は', '学生', 'じゃありません'], pt: 'Meu pai não é estudante.', nota: 'Aqui o pai é o assunto: は, e a informação vem depois.' },
    { pecas: ['どの', '人', 'が', 'お母さん', 'です', 'か'], pt: 'Qual pessoa é a sua mãe?' },
    { pecas: ['あの', '人', 'が', '母', 'です'], pt: 'A minha mãe é aquela pessoa.' },
    { pecas: ['母', 'は', 'うち', 'に', 'います'], pt: 'Minha mãe está em casa.' },
  ],

  /* Unidade 10 */
  'adj-i': [
    { pecas: ['この', '本', 'は', 'おもしろい', 'です'], pt: 'Este livro é interessante.' },
    { pecas: ['日本語', 'は', 'むずかしい', 'です'], pt: 'Japonês é difícil.' },
    { pecas: ['この', 'へや', 'は', 'ひろい', 'です'], pt: 'Este quarto é espaçoso.' },
    { pecas: ['あの', '車', 'は', '大きい', 'です', 'か'], pt: 'Aquele carro é grande?' },
    { pecas: ['駅', 'は', 'とおい', 'です'], pt: 'A estação é longe.' },
    { pecas: ['おもしろい', '本', 'です'], pt: 'É um livro interessante.' },
  ],
  'adj-na': [
    { pecas: ['この', '駅', 'は', 'しずか', 'です'], pt: 'Esta estação é tranquila.' },
    { pecas: ['たなか', 'さん', 'は', 'ゆうめいな<ゆうめい', '先生', 'です'], pt: 'O Tanaka é um professor famoso.' },
    { pecas: ['この', 'まち', 'は', 'にぎやか', 'です'], pt: 'Este bairro é movimentado.' },
    { pecas: ['この', 'へや', 'は', 'きれい', 'です'], pt: 'Este quarto é limpo.' },
    { pecas: ['しずかな<しずか', 'へや', 'です'], pt: 'É um quarto silencioso.' },
    { pecas: ['たなか', 'さん', 'は', 'げんき', 'です', 'か'], pt: 'O Tanaka está bem?' },
  ],
  'adj-negativo-passado': [
    { pecas: ['この', '車', 'は', '高くない=たかくない<高い', 'です'], pt: 'Este carro não é caro.' },
    { pecas: ['その', '本', 'は', 'おもしろかった<おもしろい', 'です'], pt: 'Esse livro foi interessante.' },
    { pecas: ['この', 'へや', 'は', 'ひろくない<ひろい', 'です'], pt: 'Este quarto não é espaçoso.' },
    { pecas: ['きのう', 'の', 'ばんごはん', 'は', 'おいしかった<おいしい', 'です'], pt: 'O jantar de ontem estava gostoso.' },
    { pecas: ['この', 'まち', 'は', 'しずか', 'じゃありません'], pt: 'Este bairro não é tranquilo.' },
    { pecas: ['その', 'まち', 'は', 'きれい', 'でした'], pt: 'Essa cidade era bonita.' },
  ],
  'adj-te': [
    { pecas: ['この', 'へや', 'は', 'ひろくて<ひろい', 'あかるい', 'です'], pt: 'Este quarto é espaçoso e claro.' },
    { pecas: ['この', 'まち', 'は', 'しずかで<しずか', 'きれい', 'です'], pt: 'Este bairro é tranquilo e bonito.' },
    { pecas: ['この', '車', 'は', '小さくて=ちいさくて<小さい', 'べんり', 'です'], pt: 'Este carro é pequeno e prático.' },
    { pecas: ['この', 'パン', 'は', '安くて=やすくて<安い', 'おいしい', 'です'], pt: 'Este pão é barato e gostoso.' },
    { pecas: ['たなか', 'さん', 'は', 'げんきで<げんき', 'おもしろい', '先生', 'です'], pt: 'O Tanaka é um professor animado e divertido.' },
    { pecas: ['この', 'かばん', 'は', 'よくて<いい', '安い', 'です'], pt: 'Esta bolsa é boa e barata.' },
  ],

  /* Unidade 11 */
  'arimasu-ka': [
    { pecas: ['白い=しろい<白', 'シャツ', 'は', 'あります', 'か'], pt: 'Vocês têm camisa branca?' },
    { pecas: ['もうすこし', '大きい', 'サイズ', 'は', 'あります', 'か'], pt: 'Tem um tamanho um pouco maior?' },
    { pecas: ['くつした', 'は', 'あります', 'か'], pt: 'Vocês têm meias?' },
    { pecas: ['赤い=あかい<赤', 'かさ', 'は', 'あります', 'か'], pt: 'Tem guarda-chuva vermelho?' },
    { pecas: ['もっと', '小さい', 'サイズ', 'は', 'あります', 'か'], pt: 'Tem um tamanho menor?' },
    { pecas: ['すみません', '、', 'めがね', 'は', 'ありません<あります'], pt: 'Desculpe, óculos nós não temos.' },
  ],
  'ni-shimasu': [
    { pecas: ['これ', 'に', 'します'], pt: 'Vou levar este.' },
    { pecas: ['この', '青い=あおい<青', 'かさ', 'に', 'します'], pt: 'Vou levar este guarda-chuva azul.' },
    { pecas: ['この', '白い=しろい<白', 'シャツ', 'に', 'します'], pt: 'Vou levar esta camisa branca.' },
    { pecas: ['どれ', 'に', 'します', 'か'], pt: 'Qual você vai levar?' },
    { pecas: ['わたし', 'は', 'コーヒー', 'に', 'します'], pt: 'Eu vou de café.', nota: 'No restaurante, に します é o que se pede.' },
  ],
  hoshii: [
    { pecas: ['あたらしい', 'くつ', 'が', 'ほしい', 'です'], pt: 'Quero sapatos novos.' },
    { pecas: ['黒い=くろい<黒', 'かばん', 'が', 'ほしい', 'です'], pt: 'Quero uma bolsa preta.' },
    { pecas: ['何=なに', 'が', 'ほしい', 'です', 'か'], pt: 'O que você quer?' },
    { pecas: ['ぼうし', 'は', 'ほしくない<ほしい', 'です'], pt: 'Chapéu eu não quero.' },
    { pecas: ['もっと', '大きい', 'かばん', 'が', 'ほしい', 'です'], pt: 'Quero uma bolsa maior.' },
  ],

  'ga-contraste': [
    { pecas: ['この', 'シャツ', 'は', '高い', 'です', 'が', '、', 'いい', 'です'], pt: 'Esta camisa é cara, mas é boa.' },
    { pecas: ['高い', 'です', 'が', '、', 'おいしい', 'です'], pt: 'É caro, mas é gostoso.' },
    { pecas: ['日本語', 'は', 'むずかしい', 'です', 'が', '、', 'おもしろい', 'です'], pt: 'Japonês é difícil, mas é interessante.' },
    { pecas: ['くつ', 'は', 'ありません<あります', 'が', '、', 'ぼうし', 'は', 'あります'], pt: 'Sapatos não temos, mas chapéus temos.' },
    { pecas: ['白い', 'シャツ', 'が', 'ほしい', 'です', 'が', '、', 'サイズ', 'が', 'ありません<あります'], pt: 'Quero uma camisa branca, mas não tem o tamanho.' },
  ],

  /* Unidade 12 */
  masenka: [
    { pecas: ['いっしょに', 'えいが', 'を', '見ません=みません<見る', 'か'], pt: 'Não quer ver um filme comigo?' },
    { pecas: ['あした', '、', 'コーヒー', 'を', '飲みません=のみません<飲む', 'か'], pt: 'Vamos tomar um café amanhã?' },
    { pecas: ['日曜日', 'に', 'こうえん', 'へ', '行きません=いきません<行く', 'か'], pt: 'Não quer ir ao parque no domingo?' },
    { pecas: ['いっしょに', 'ひるごはん', 'を', '食べません=たべません<食べる', 'か'], pt: 'Vamos almoçar juntos?' },
    { pecas: ['来週', '、', '会いません=あいません<会う', 'か'], pt: 'Vamos nos encontrar semana que vem?' },
  ],
  mashou: [
    { pecas: ['いっしょに', '行きましょう=いきましょう<行く'], pt: 'Vamos juntos.' },
    { pecas: ['土曜日', 'に', 'えいが', 'を', '見ましょう=みましょう<見る'], pt: 'Vamos ver um filme no sábado.' },
    { pecas: ['駅', 'で', '会いましょう=あいましょう<会う'], pt: 'Vamos nos encontrar na estação.' },
    { pecas: ['ちょっと', '休みましょう=やすみましょう<休む'], pt: 'Vamos descansar um pouco.' },
    { pecas: ['何時', 'に', '会いましょう=あいましょう<会う', 'か'], pt: 'A que horas a gente se encontra?' },
  ],
  tai: [
    { pecas: ['日本', 'に', '行きたい=いきたい<行く', 'です'], pt: 'Quero ir ao Japão.' },
    { pecas: ['おにぎり', 'が', '食べたい=たべたい<食べる', 'です'], pt: 'Quero comer onigiri.' },
    { pecas: ['何=なに', 'が', '食べたい=たべたい<食べる', 'です', 'か'], pt: 'O que você quer comer?' },
    { pecas: ['きょう', 'は', '出かけたくない=でかけたくない<出かける', 'です'], pt: 'Hoje não quero sair.' },
    { pecas: ['日本', 'で', 'はたらきたい<はたらく', 'です'], pt: 'Quero trabalhar no Japão.' },
  ],
  datas: [
    { pecas: ['きょう', 'は', '何月', '何日', 'です', 'か'], pt: 'Que dia do mês é hoje?' },
    { pecas: ['来月', 'は', '四月', 'です'], pt: 'Mês que vem é abril.' },
    { pecas: ['こんげつ', 'は', '何月', 'です', 'か'], pt: 'Que mês é este?' },
    { pecas: ['休み', 'は', '五日', 'から', '十日', 'まで', 'です'], pt: 'A folga é do dia 5 ao dia 10.' },
    { pecas: ['先月', 'は', '一月', 'でした'], pt: 'Mês passado foi janeiro.' },
    { pecas: ['来月', 'の', '二十日', 'に', '会いましょう=あいましょう<会う'], pt: 'Vamos nos encontrar no dia 20 do mês que vem.' },
  ],

  /* Unidade 13 */
  'te-forma': [
    { pecas: ['ごはん', 'を', '食べて=たべて<食べる', '、', 'ねます<ねる'], pt: 'Janto e vou dormir.' },
    { pecas: ['うち', 'に', 'かえって<かえる', '、', '本', 'を', '読みます=よみます<読む'], pt: 'Volto para casa e leio um livro.' },
    { pecas: ['あさ', 'おきて<おきる', '、', 'シャワー', 'を', 'あびます<あびる'], pt: 'De manhã acordo e tomo banho.' },
    { pecas: ['駅', 'へ', '行って=いって<行く', '、', '電車', 'に', 'のります<のる'], pt: 'Vou à estação e pego o trem.' },
    { pecas: ['テレビ', 'を', 'けして<けす', '、', 'ねました<ねる'], pt: 'Desliguei a televisão e fui dormir.' },
  ],
  'te-kudasai': [
    { pecas: ['ゆっくり', '話して=はなして<話す', 'ください'], pt: 'Fale devagar, por favor.' },
    { pecas: ['もう一度', '言って=いって<言う', 'ください'], pt: 'Diga mais uma vez, por favor.' },
    { pecas: ['ここ', 'に', 'すわって<すわる', 'ください'], pt: 'Sente aqui, por favor.' },
    { pecas: ['まど', 'を', 'あけて<あける', 'ください'], pt: 'Abra a janela, por favor.' },
    { pecas: ['名前', 'を', '書いて=かいて<書く', 'ください'], pt: 'Escreva o nome, por favor.' },
  ],

  /* Unidade 14 */
  'te-imasu': [
    { pecas: ['いま', '、', '本', 'を', '読んでいます=よんでいます<読む'], pt: 'Agora estou lendo um livro.' },
    { pecas: ['コンビニ', 'で', 'アルバイト', 'を', 'しています'], pt: 'Trabalho meio período numa konbini.' },
    { pecas: ['やまだ', 'さん', 'は', 'ぎんこう', 'で', 'はたらいています<はたらく'], pt: 'A Yamada trabalha num banco.' },
    { pecas: ['たなか', 'さん', 'を', 'しっています', 'か'], pt: 'Você conhece o Tanaka?' },
    { pecas: ['父', 'は', '日本', 'に', 'すんでいます'], pt: 'Meu pai mora no Japão.' },
    { pecas: ['すみません', '、', 'その', '人', 'は', 'しりません'], pt: 'Desculpe, essa pessoa eu não conheço.', nota: 'O não de しっています é しりません.' },
  ],

  /* Unidade 15 */
  'temo-ii': [
    { pecas: ['しゃしん', 'を', 'とっても<とる', 'いい', 'です', 'か'], pt: 'Posso tirar foto?' },
    { pecas: ['ここ', 'に', 'すわっても<すわる', 'いい', 'です', 'か'], pt: 'Posso sentar aqui?', tambem: ['で'] },
    { pecas: ['トイレ', 'を', 'つかっても<つかう', 'いい', 'です', 'か'], pt: 'Posso usar o banheiro?' },
    { pecas: ['はい', '、', 'とっても<とる', 'いい', 'です'], pt: 'Sim, pode tirar.' },
    { pecas: ['まど', 'を', 'あけても<あける', 'いい', 'です', 'か'], pt: 'Posso abrir a janela?' },
  ],
  'tewa-ikenai': [
    { pecas: ['ここ', 'で', 'たばこ', 'を', 'すっては<すう', 'いけません'], pt: 'Aqui não se pode fumar.' },
    { pecas: ['おんせん', 'で', 'しゃしん', 'を', 'とっては<とる', 'いけません'], pt: 'No onsen não se pode tirar foto.' },
    { pecas: ['ここ', 'に', '入っては=はいっては<入る', 'いけません'], pt: 'Não pode entrar aqui.' },
    { pecas: ['でんき', 'を', 'けしては<けす', 'いけません'], pt: 'Não pode apagar a luz.' },
  ],

  /* Unidade 16 */
  'jisho-kei': [
    { pecas: ['あした', '、', 'えいが', 'を', '見る'], pt: 'Amanhã vou ver um filme.', nota: 'Fala casual.' },
    { pecas: ['まいにち', '日本語', 'を', 'べんきょうする'], pt: 'Estudo japonês todo dia.', nota: 'Fala casual.' },
    { pecas: ['あした', '、', '何=なに', 'を', 'する'], fim: '？', pt: 'O que você vai fazer amanhã?' },
    { pecas: ['こうえん', 'で', 'あそぶ'], pt: 'Vou brincar no parque.' },
    { pecas: ['まいにち', 'はしる'], pt: 'Corro todo dia.' },
  ],
  'nai-kei': [
    { pecas: ['きょう', 'は', 'コーヒー', 'を', '飲まない=のまない<飲む'], pt: 'Hoje não vou tomar café.' },
    { pecas: ['あした', 'は', '行かない=いかない<行く'], pt: 'Amanhã não vou.' },
    { pecas: ['にく', 'は', '食べない=たべない<食べる'], pt: 'Carne eu não como.' },
    { pecas: ['テレビ', 'は', '見ない=みない<見る'], fim: '？', pt: 'Você não vê televisão?' },
    { pecas: ['きょう', 'は', 'およがない<およぐ'], pt: 'Hoje não vou nadar.' },
    { pecas: ['お金', 'が', 'ない<あります'], pt: 'Não tenho dinheiro.', nota: 'O não de ある é só ない (nunca あらない).' },
  ],
  'naide-kudasai': [
    { pecas: ['ここ', 'に', 'すわらないで<すわる', 'ください'], pt: 'Não sente aqui, por favor.', tambem: ['で'] },
    { pecas: ['けさないで<けす', 'ください'], pt: 'Não desligue, por favor.' },
    { pecas: ['しゃしん', 'を', 'とらないで<とる', 'ください'], pt: 'Não tire foto, por favor.' },
    { pecas: ['わすれないで<わすれる', 'ください'], pt: 'Não esqueça, por favor.' },
    { pecas: ['ここ', 'で', 'たばこ', 'を', 'すわないで<すう', 'ください'], pt: 'Não fume aqui, por favor.' },
  ],
  casual: [
    { pecas: ['きょう', '、', 'たのしい'], fim: '？', pt: 'Está se divertindo hoje?', nota: 'Entre amigos.' },
    { pecas: ['あした', 'は', '休み', 'だ', 'よ'], pt: 'Amanhã é folga, viu?', nota: 'Palavra de coisa: です vira だ.' },
    { pecas: ['うん', '、', 'たのしい'], pt: 'Estou, sim.' },
    { pecas: ['あした', '、', 'ひま'], fim: '？', pt: 'Amanhã você está livre?' },
    { pecas: ['ううん', '、', 'いそがしい'], pt: 'Não, estou ocupado.' },
    { pecas: ['ううん', '、', '休み', 'じゃない'], pt: 'Não, não é folga.', nota: 'じゃありません vira じゃない na fala casual.' },
    { pecas: ['コーヒー', '、', '飲む'], fim: '？', pt: 'Vai um café?', nota: 'Entre amigos, は e を costumam cair: コーヒー(を)飲む？' },
  ],
  kedo: [
    { pecas: ['日本語', 'は', 'むずかしい', 'けど', '、', 'おもしろい', 'です'], pt: 'Japonês é difícil, mas é interessante.' },
    { pecas: ['この', 'みせ', 'は', '高い', 'けど', '、', 'おいしい', 'よ'], pt: 'Esta loja é cara, mas é gostosa, viu?' },
    { pecas: ['行きたい=いきたい<行く', 'けど', '、', '時間', 'が', 'ない<あります'], pt: 'Quero ir, mas não tenho tempo.' },
    { pecas: ['この', 'パン', 'は', '安い', 'けど', '、', 'おいしくない<おいしい'], pt: 'Este pão é barato, mas não é gostoso.' },
    { pecas: ['高い', 'です', 'けど', '、', 'いい', 'くつ', 'です', 'よ'], pt: 'É caro, mas é um sapato bom.' },
  ],

  /* Unidade 17 */
  'ta-kei': [
    { pecas: ['きのう', '、', 'えいが', 'を', '見た=みた<見る'], pt: 'Ontem eu vi um filme.' },
    { pecas: ['きょねん', '、', '日本', 'に', '行った=いった<行く'], pt: 'Ano passado eu fui ao Japão.' },
    { pecas: ['きのう', 'は', 'どこ', 'に', '行った=いった<行く'], fim: '？', pt: 'Aonde você foi ontem?' },
    { pecas: ['きょねん', '、', 'うみ', 'で', 'およいだ<およぐ'], pt: 'Ano passado nadei no mar.' },
    { pecas: ['駅', 'で', '友だち', 'に', '会った=あった<会う'], pt: 'Encontrei um amigo na estação.' },
  ],
  nakatta: [
    { pecas: ['きのう', 'は', '休み', 'だった'], pt: 'Ontem foi folga.' },
    { pecas: ['きのう', 'は', 'ひま', 'じゃなかった'], pt: 'Ontem eu não estava livre.' },
    { pecas: ['きのう', '、', 'テレビ', 'を', '見なかった=みなかった<見る'], pt: 'Ontem não vi televisão.' },
    { pecas: ['きょねん', 'は', '日本', 'に', '行かなかった=いかなかった<行く'], pt: 'Ano passado eu não fui ao Japão.' },
    { pecas: ['その', 'えいが', 'は', 'おもしろくなかった<おもしろい'], pt: 'Aquele filme não foi interessante.' },
    { pecas: ['もう', '時間', 'が', 'なかった<あります'], pt: 'Já não tinha tempo.' },
  ],
  'ta-koto-ga-aru': [
    { pecas: ['おんせん', 'に', '入った=はいった<入る', 'こと', 'が', 'あります'], pt: 'Já entrei num onsen.' },
    { pecas: ['日本', 'に', '行った=いった<行く', 'こと', 'が', 'あります', 'か'], pt: 'Você já foi ao Japão?' },
    { pecas: ['ひこうき', 'に', 'のった<のる', 'こと', 'が', 'あります'], pt: 'Já andei de avião.' },
    { pecas: ['日本', 'の', 'おさけ', 'を', '飲んだ=のんだ<飲む', 'こと', 'が', 'あります', 'か'], pt: 'Você já tomou saquê japonês?' },
    { pecas: ['いいえ', '、', 'まだ', 'ありません<あります'], pt: 'Não, ainda nunca fiz isso.', nota: 'Para experiência, a resposta "ainda não" é まだありません.' },
  ],
  'mae-ni-ato-de': [
    { pecas: ['ねる', 'まえに', '本', 'を', '読みます=よみます<読む'], pt: 'Antes de dormir, leio um livro.' },
    { pecas: ['ごはん', 'を', '食べた=たべた<食べる', 'あとで', '、', 'べんきょうします<べんきょうする'], pt: 'Depois de comer, estudo.' },
    { pecas: ['ねる', 'まえに', 'シャワー', 'を', 'あびます<あびる'], pt: 'Antes de dormir, tomo banho.' },
    { pecas: ['しゅくだい', 'を', 'した<する', 'あとで', '、', 'テレビ', 'を', '見ます=みます<見る'], pt: 'Depois de fazer a lição, vejo televisão.' },
    { pecas: ['日本', 'に', '行く', 'まえに', '、', '日本語', 'を', 'べんきょうします<べんきょうする'], pt: 'Antes de ir ao Japão, estudo japonês.' },
  ],
  'te-kara': [
    { pecas: ['うち', 'に', 'かえって<かえる', 'から', '、', 'ごはん', 'を', '食べます=たべます<食べる'], pt: 'Depois de voltar para casa, janto.' },
    { pecas: ['コーヒー', 'を', '飲んで=のんで<飲む', 'から', '、', '仕事', 'を', 'します'], pt: 'Depois de tomar café, trabalho.' },
    { pecas: ['シャワー', 'を', 'あびて<あびる', 'から', 'ねます<ねる'], pt: 'Tomo banho e depois durmo.' },
    { pecas: ['てがみ', 'を', '書いて=かいて<書く', 'から', '、', 'ポスト', 'に', '入れます=いれます<入れる'], pt: 'Depois de escrever a carta, ponho na caixa de correio.' },
  ],
  'mada-mou': [
    { pecas: ['もう', 'ごはん', 'を', '食べました=たべました<食べる', 'か'], pt: 'Você já comeu?' },
    { pecas: ['いいえ', '、', 'まだ', 'です'], pt: 'Não, ainda não.' },
    { pecas: ['もう', 'しゅくだい', 'を', 'しました<する'], pt: 'Já fiz a lição de casa.' },
    { pecas: ['まだ', '食べていません=たべていません<食べる'], pt: 'Ainda não comi.' },
    { pecas: ['もう', '九時', 'です', 'よ'], pt: 'Já são nove horas, viu?' },
  ],

  /* Unidade 18 */
  'hou-ga-ii': [
    { pecas: ['薬', 'を', '飲んだ=のんだ<飲む', 'ほう', 'が', 'いい', 'です'], pt: 'É melhor tomar o remédio.' },
    { pecas: ['びょういん', 'に', '行った=いった<行く', 'ほう', 'が', 'いい', 'です', 'よ'], pt: 'É melhor ir ao hospital, viu?' },
    { pecas: ['今日', 'は', '休んだ=やすんだ<休む', 'ほう', 'が', 'いい', 'です'], pt: 'É melhor descansar hoje.' },
    { pecas: ['おさけ', 'は', '飲まない=のまない<飲む', 'ほう', 'が', 'いい', 'です'], pt: 'É melhor não beber álcool.' },
    { pecas: ['いしゃ', 'に', '見せた=みせた<見せる', 'ほう', 'が', 'いい', 'です', 'よ'], pt: 'É melhor mostrar para o médico, viu?' },
  ],
  ndesu: [
    { pecas: ['あたま', 'が', 'いたい', 'んです'], pt: 'É que estou com dor de cabeça.' },
    { pecas: ['ねつ', 'が', 'ある<あります', 'んです'], pt: 'É que estou com febre.' },
    { pecas: ['のど', 'が', 'いたい', 'んです'], pt: 'É que estou com dor de garganta.' },
    { pecas: ['薬', 'が', 'ほしい', 'んです'], pt: 'É que eu queria um remédio.' },
    { pecas: ['どうして', '行かない=いかない<行く', 'んです', 'か'], pt: 'Por que você não vai?' },
  ],
  'meishi-shuushoku': [
    { pecas: ['きのう', 'かった<かう', '薬', 'を', '飲みました=のみました<飲む'], pt: 'Tomei o remédio que comprei ontem.' },
    { pecas: ['日本語', 'を', '話す', 'いしゃ', 'が', 'います', 'か'], pt: 'Tem algum médico que fale japonês?' },
    { pecas: ['これ', 'は', '友だち', 'が', '書いた=かいた<書く', '本', 'です'], pt: 'Este é o livro que meu amigo escreveu.' },
    { pecas: ['きのう', '来なかった=こなかった<来る', '人', 'は', 'だれ', 'です', 'か'], pt: 'Quem foi que não veio ontem?' },
    { pecas: ['よく', 'ねる', '人', 'は', '元気', 'です'], pt: 'Quem dorme bem tem saúde.' },
  ],
  'kara-motivo': [
    { pecas: ['ねつ', 'が', 'あります', 'から', '、', '学校', 'に', '行きません=いきません<行く'], pt: 'Como estou com febre, não vou à escola.' },
    { pecas: ['かぜ', 'です', 'から', '、', 'うち', 'に', 'かえります<かえる'], pt: 'Como estou resfriado, vou para casa.' },
    { pecas: ['あたま', 'が', 'いたい', 'です', 'から', '、', '休みます=やすみます<休む'], pt: 'Vou descansar porque estou com dor de cabeça.' },
    { pecas: ['つかれました<つかれる', 'から', '、', 'もう', 'ねます<ねる'], pt: 'Estou cansado, então já vou dormir.' },
    { pecas: ['あした', 'は', 'テスト', 'です', 'から', '、', 'べんきょうします<べんきょうする'], pt: 'Amanhã tem prova, por isso vou estudar.' },
  ],

  /* Unidade 19 */
  deshou: [
    { pecas: ['あした', 'は', '雨', 'でしょう'], pt: 'Amanhã provavelmente vai chover.' },
    { pecas: ['あした', 'は', 'さむい', 'でしょう'], pt: 'Amanhã provavelmente vai fazer frio.' },
    { pecas: ['あさって', 'は', 'はれ', 'でしょう'], pt: 'Depois de amanhã provavelmente vai fazer tempo bom.' },
    { pecas: ['あした', 'は', 'くもり', 'でしょう'], pt: 'Amanhã provavelmente vai ficar nublado.' },
    { pecas: ['こんばん', 'は', 'ゆき', 'でしょう'], pt: 'Hoje à noite provavelmente vai nevar.' },
    { pecas: ['山', 'は', 'さむい', 'でしょう', 'ね'], pt: 'Na montanha deve estar frio, né?' },
  ],
  'to-omoimasu': [
    { pecas: ['あした', 'は', '雨', 'だ', 'と', 'おもいます<おもう'], pt: 'Acho que amanhã chove.' },
    { pecas: ['日本', 'の', 'なつ', 'は', 'あつい', 'と', 'おもいます<おもう'], pt: 'Acho que o verão do Japão é quente.' },
    { pecas: ['たなか', 'さん', 'は', '来ない=こない<来る', 'と', 'おもいます<おもう'], pt: 'Acho que o Tanaka não vem.' },
    { pecas: ['あの', '人', 'は', '先生', 'じゃない', 'と', 'おもいます<おもう'], pt: 'Acho que aquela pessoa não é professor.' },
    { pecas: ['どう', 'おもいます<おもう', 'か'], pt: 'O que você acha?' },
  ],
  'yori-hikaku': [
    { pecas: ['なつ', 'は', 'ふゆ', 'より', 'あつい', 'です'], pt: 'O verão é mais quente que o inverno.' },
    { pecas: ['バス', 'より', '電車', 'の', 'ほう', 'が', '安い', 'です'], pt: 'O trem é mais barato que o ônibus.' },
    { pecas: ['ふゆ', 'より', 'なつ', 'の', 'ほう', 'が', '好き', 'です'], pt: 'Gosto mais do verão que do inverno.' },
    { pecas: ['電車', 'と', 'バス', 'と', 'どちら', 'が', 'はやい', 'です', 'か'], pt: 'O que é mais rápido, o trem ou o ônibus?' },
    { pecas: ['今日', 'は', 'きのう', 'より', 'さむい', 'です'], pt: 'Hoje está mais frio que ontem.' },
  ],
  ichiban: [
    { pecas: ['あき', 'が', '一番', '好き', 'です'], pt: 'O outono é a estação de que mais gosto.' },
    { pecas: ['かぞく', 'の', '中', 'で', '、', '母', 'が', '一番', 'やさしい', 'です'], pt: 'Na família, minha mãe é a mais gentil.' },
    { pecas: ['一年', 'で', 'いつ', 'が', '一番', 'さむい', 'です', 'か'], pt: 'Qual é a época mais fria do ano?' },
    { pecas: ['くだもの', 'の', '中', 'で', '何=なに', 'が', '一番', '好き', 'です', 'か'], pt: 'De que fruta você mais gosta?' },
    { pecas: ['この', '川', 'が', '一番', '長い', 'です'], pt: 'Este rio é o mais comprido.' },
  ],
  'ku-naru': [
    { pecas: ['さむく<さむい', 'なりました', 'ね'], pt: 'Esfriou, né?' },
    { pecas: ['はる', 'に', 'なりました'], pt: 'Chegou a primavera.' },
    { pecas: ['あたたかく<あたたかい', 'なりました'], pt: 'Esquentou.' },
    { pecas: ['そら', 'が', 'くらく<くらい', 'なりました'], pt: 'O céu escureceu.' },
    { pecas: ['日本語', 'が', 'じょうずに<じょうず', 'なりました', 'ね'], pt: 'Seu japonês melhorou, né?' },
    { pecas: ['だんだん', 'あつく<あつい', 'なります<なる'], pt: 'Vai esquentando aos poucos.' },
  ],
};

export const EXEMPLOS: Readonly<Record<string, readonly ExemploLinha[]>> = { ...EXEMPLOS_A1, ...EXEMPLOS_A2 };
