/**
 * Os textos da prova da unidade (melhorias de 05/12/2026, P4-M2): a prova lia o mesmo texto da parte
 * de leitura, que a pessoa já tinha lido com a tradução, e quem lembrava a tradução acertava sem ler
 * o japonês. Cada texto daqui é outra história, com as mesmas pessoas e os papéis de sempre, feita só
 * com o que o curso ensinou até a unidade (tests/curso-prova-leitura-nova.test.ts). A tradução não
 * aparece na prova; no resultado, a da frase que responde aparece junto da questão errada.
 *
 * As perguntas são em português, como as de `curso/compreensao.ts`; `apoio` é a frase que responde.
 */
import type { TextoDoSimuladoLinhas } from './leituras-simulado';

const DA_PROVA_A1: Readonly<Record<string, TextoDoSimuladoLinhas>> = {
  'a1-01': {
    titulo: 'O professor se apresenta',
    frases: [
      { pecas: ['みなさん', '、', 'はじめまして'], pt: 'Muito prazer, pessoal.' },
      { pecas: ['わたし', 'は', 'たなか', 'です'], pt: 'Eu sou o Tanaka.' },
      { pecas: ['日本人', 'です'], pt: 'Sou japonês.' },
      { pecas: ['先生', 'です'], pt: 'Sou professor.' },
      { pecas: ['よろしくおねがいします'], pt: 'Conto com vocês.' },
    ],
    perguntas: [
      { pergunta: 'O que o Tanaka faz?', certa: 'É professor', erradas: ['É estudante', 'É funcionário de empresa', 'É estudante de intercâmbio'], apoio: 3 },
      { pergunta: 'Qual é a nacionalidade do Tanaka?', certa: 'Japonês', erradas: ['Brasileiro', 'Chinês', 'Coreano'], apoio: 2 },
    ],
  },
  'a1-02': {
    titulo: 'A Kimura e o Suzuki',
    frases: [
      { pecas: ['きむら', 'さん', 'は', '日本人', 'です'], pt: 'A senhora Kimura é japonesa.' },
      { pecas: ['きむら', 'さん', 'は', 'かいしゃいん', 'です'], pt: 'A senhora Kimura é funcionária de empresa.' },
      { pecas: ['きむら', 'さん', 'は', '四十さい=よんじゅっさい<四', 'です'], pt: 'A senhora Kimura tem quarenta anos.' },
      { pecas: ['すずき', 'さん', 'も', 'かいしゃいん', 'です'], pt: 'O senhor Suzuki também é funcionário de empresa.' },
      { pecas: ['すずき', 'さん', 'は', '三十九さい=さんじゅうきゅうさい<九', 'です'], pt: 'O senhor Suzuki tem trinta e nove anos.' },
    ],
    perguntas: [
      { pergunta: 'Quantos anos tem a Kimura?', certa: 'Quarenta', erradas: ['Cinquenta', 'Trinta e nove', 'Dezenove'], apoio: 2 },
      { pergunta: 'O que o Suzuki faz?', certa: 'É funcionário de empresa', erradas: ['É professor de japonês', 'É estudante', 'É médico'], apoio: 3 },
    ],
  },
  'a1-03': {
    titulo: 'Terça-feira',
    frases: [
      { pecas: ['きょう', 'は', '火曜日', 'です'], pt: 'Hoje é terça-feira.' },
      { pecas: ['いま', '、', 'ごご', '三時=さんじ<三', 'はん', 'です'], pt: 'Agora são três e meia da tarde.' },
      { pecas: ['あした', 'は', '水曜日', 'です'], pt: 'Amanhã é quarta-feira.' },
      { pecas: ['あした', 'は', 'ごぜん', '十時=じゅうじ<十', 'から', 'ごご', '二時=にじ<二', 'まで', 'です'], pt: 'Amanhã é das dez da manhã às duas da tarde.' },
      { pecas: ['金曜日', 'は', 'ごぜん', '九時', 'から', 'です'], pt: 'Na sexta é a partir das nove da manhã.' },
    ],
    perguntas: [
      { pergunta: 'Que dia é hoje?', certa: 'Terça-feira', erradas: ['Segunda-feira', 'Quarta-feira', 'Domingo'], apoio: 0 },
      { pergunta: 'Que horas são agora?', certa: 'Três e meia da tarde', erradas: ['Nove da manhã', 'Duas da tarde', 'Dez e meia da manhã'], apoio: 1 },
    ],
  },
  'a1-04': {
    titulo: 'O pão e a água',
    frases: [
      { pecas: ['いらっしゃいませ'], pt: 'Seja bem-vindo.' },
      { pecas: ['この', 'パン', 'は', 'いくら', 'です', 'か'], pt: 'Quanto custa este pão?' },
      { pecas: ['パン', 'は', '二百円=にひゃくえん<百円', 'です'], pt: 'O pão custa duzentos ienes.' },
      { pecas: ['お水', 'を', '三本', 'ください'], pt: 'Três águas, por favor.' },
      { pecas: ['おべんとう', 'は', '安い', 'です'], pt: 'O bentô é barato.' },
      { pecas: ['はし', 'も', 'ください'], pt: 'O hashi também, por favor.' },
    ],
    perguntas: [
      { pergunta: 'Quanto custa o pão?', certa: 'Duzentos ienes', erradas: ['Cem ienes', 'Mil ienes', 'Trezentos ienes'], apoio: 2 },
      { pergunta: 'Quantas águas a pessoa pede?', certa: 'Três', erradas: ['Uma', 'Duas', 'Cinco'], apoio: 3 },
    ],
  },
  'a1-05': {
    titulo: 'A Yamada e a comida',
    frases: [
      { pecas: ['やまだ', 'さん', 'は', 'さかな', 'が', '大好き', 'です'], pt: 'A Yamada adora peixe.' },
      { pecas: ['にく', 'は', 'きらい', 'です'], pt: 'De carne ela não gosta.' },
      { pecas: ['まいにち', 'おちゃ', 'を', '飲みます=のみます<飲む'], pt: 'Ela toma chá todo dia.' },
      { pecas: ['コーヒー', 'は', '飲みません=のみません<飲む'], pt: 'Café ela não toma.' },
      { pecas: ['ひるごはん', 'は', 'おにぎり', 'です'], pt: 'O almoço é onigiri.' },
      { pecas: ['ばんごはん', 'は', 'やさい', 'と', 'たまご', 'です'], pt: 'O jantar é verdura e ovo.' },
    ],
    perguntas: [
      { pergunta: 'Do que a Yamada não gosta?', certa: 'De carne', erradas: ['De peixe', 'De café', 'De fruta'], apoio: 1 },
      { pergunta: 'O que a Yamada come no almoço?', certa: 'Onigiri', erradas: ['Curry com arroz', 'Pão com ovo', 'Peixe e verdura'], apoio: 4 },
    ],
  },
  'a1-06': {
    titulo: 'O dia do professor',
    frases: [
      { pecas: ['たなか', '先生', 'は', 'まいにち', '六時=ろくじ<六', 'に', 'おきます<おきる'], pt: 'O professor Tanaka acorda às seis todo dia.' },
      { pecas: ['あさ', '、', 'しんぶん', 'を', '読みます=よみます<読む'], pt: 'De manhã, lê o jornal.' },
      { pecas: ['よる', 'は', 'うち', 'で', 'テレビ', 'を', '見ます=みます<見る'], pt: 'À noite, vê televisão em casa.' },
      { pecas: ['ときどき', 'ラジオ', 'を', '聞きます=ききます<聞く'], pt: 'Às vezes ouve rádio.' },
      { pecas: ['十時=じゅうじ<十', 'に', 'ねます<ねる'], pt: 'Dorme às dez.' },
      { pecas: ['きのう', 'は', 'あまり', 'はたらきませんでした<はたらく'], pt: 'Ontem não trabalhou muito.' },
    ],
    perguntas: [
      { pergunta: 'A que horas o Tanaka acorda?', certa: 'Às seis da manhã', erradas: ['Às sete', 'Às dez da noite', 'Às onze'], apoio: 0 },
      { pergunta: 'O que o Tanaka faz de manhã?', certa: 'Lê o jornal', erradas: ['Lê livros em casa', 'Vê televisão em casa', 'Toma banho de chuveiro'], apoio: 1 },
    ],
  },
  'a1-07': {
    titulo: 'A Yamada volta para casa',
    frases: [
      { pecas: ['やまだ', 'さん', 'は', '東口', 'で', 'バス', 'に', 'のります<のる'], pt: 'A Yamada pega o ônibus na saída leste.' },
      { pecas: ['つぎ', 'の', '駅', 'で', 'おります<おりる'], pt: 'Ela desce na próxima estação.' },
      { pecas: ['駅', 'から', 'うち', 'まで', 'あるきます<あるく'], pt: 'Da estação até em casa, vai a pé.' },
      { pecas: ['電車', 'は', '高い', 'です'], pt: 'O trem é caro.' },
      { pecas: ['よる', 'は', 'くるま', 'で', 'かえります<かえる'], pt: 'À noite, volta de carro.' },
    ],
    perguntas: [
      { pergunta: 'Onde a Yamada pega o ônibus?', certa: 'Na saída leste', erradas: ['Na saída norte da estação', 'Na saída oeste da estação', 'Na frente da konbini'], apoio: 0 },
      { pergunta: 'Como a Yamada volta para casa à noite?', certa: 'De carro', erradas: ['De ônibus', 'De metrô e de táxi', 'De bicicleta'], apoio: 4 },
    ],
  },
  'a1-08': {
    titulo: 'A casa da Yamada',
    frases: [
      { pecas: ['やまだ', 'さん', 'の', 'うち', 'は', '駅', 'の', 'ちかく', 'に', 'あります'], pt: 'A casa da Yamada fica perto da estação.' },
      { pecas: ['うち', 'に', 'いぬ', 'が', 'います'], pt: 'Em casa tem um cachorro.' },
      { pecas: ['いぬ', 'は', 'いつも', 'ドア', 'の', 'よこ', 'に', 'います'], pt: 'O cachorro está sempre ao lado da porta.' },
      { pecas: ['へや', 'に', 'テーブル', 'と', 'ベッド', 'が', 'あります'], pt: 'No quarto há uma mesa e uma cama.' },
      { pecas: ['かばん', 'は', 'いす', 'の', '下', 'に', 'あります'], pt: 'A bolsa está embaixo da cadeira.' },
      { pecas: ['ねこ', 'は', 'いません<います'], pt: 'Gato não tem.' },
    ],
    perguntas: [
      { pergunta: 'Onde o cachorro sempre está?', certa: 'Ao lado da porta', erradas: ['Em cima da mesa', 'Embaixo da cama', 'Do lado de fora da casa'], apoio: 2 },
      { pergunta: 'Onde está a bolsa?', certa: 'Embaixo da cadeira', erradas: ['Em cima da mesa', 'Ao lado da porta', 'Na cama'], apoio: 4 },
    ],
  },
  'a1-09': {
    titulo: 'A família do professor',
    frases: [
      { pecas: ['たなか', '先生', 'の', 'かぞく', 'は', '三人', 'です'], pt: 'A família do professor Tanaka tem três pessoas.' },
      { pecas: ['おくさん', 'は', '会社員', 'です'], pt: 'A esposa dele é funcionária de empresa.' },
      { pecas: ['子ども', 'が', '一人', 'います'], pt: 'Eles têm um filho.' },
      { pecas: ['子ども', 'は', '男の子', 'です'], pt: 'O filho é um menino.' },
      { pecas: ['男の子', 'は', '八さい=はっさい<八', 'です'], pt: 'O menino tem oito anos.' },
      { pecas: ['いぬ', 'も', 'います'], pt: 'Também têm um cachorro.' },
    ],
    perguntas: [
      { pergunta: 'Quantas pessoas tem a família do Tanaka?', certa: 'Três', erradas: ['Quatro', 'Cinco', 'Seis'], apoio: 0 },
      { pergunta: 'O que a esposa do Tanaka faz?', certa: 'É funcionária de empresa', erradas: ['É professora de japonês', 'É estudante', 'É médica'], apoio: 1 },
    ],
  },
  'a1-10': {
    titulo: 'A casa do professor',
    frases: [
      { pecas: ['たなか', '先生', 'の', 'うち', 'は', '大きくて=おおきくて<大きい', '、', 'あたらしい', 'です'], pt: 'A casa do professor Tanaka é grande e nova.' },
      { pecas: ['うち', 'の', 'ちかく', 'は', 'とても', 'にぎやか', 'です'], pt: 'Perto da casa é muito movimentado.' },
      { pecas: ['へや', 'は', 'ひろい', 'です'], pt: 'Os quartos são espaçosos.' },
      { pecas: ['でも', '、', 'まど', 'は', '小さい', 'です'], pt: 'Mas a janela é pequena.' },
      { pecas: ['駅', 'は', 'すこし', 'とおい', 'です'], pt: 'A estação fica um pouco longe.' },
    ],
    perguntas: [
      { pergunta: 'Como é a casa do Tanaka?', certa: 'Grande e nova', erradas: ['Pequena e muito velha', 'Pequena e escura', 'Grande e muito velha'], apoio: 0 },
      { pergunta: 'Como é a janela?', certa: 'Pequena', erradas: ['Grande', 'Escura', 'Muito comprida'], apoio: 3 },
    ],
  },
  'a1-11': {
    titulo: 'Sapato preto ou branco',
    frases: [
      { pecas: ['すみません', '、', '黒い=くろい<黒', 'くつ', 'は', 'あります', 'か'], pt: 'Com licença, tem sapato preto?' },
      { pecas: ['はい', '、', 'あります'], pt: 'Sim, tem.' },
      { pecas: ['この', 'くつ', 'は', '一万円=いちまんえん<一万', 'です'], pt: 'Este sapato custa dez mil ienes.' },
      { pecas: ['すこし', '高い', 'です'], pt: 'É um pouco caro.' },
      { pecas: ['白い=しろい<白', 'くつ', 'は', '安い', 'です'], pt: 'O sapato branco é barato.' },
      { pecas: ['白い=しろい<白', 'くつ', 'に', 'します'], pt: 'Vou levar o sapato branco.' },
    ],
    perguntas: [
      { pergunta: 'Quanto custa o sapato preto?', certa: 'Dez mil ienes', erradas: ['Quinhentos ienes', 'Cem ienes', 'Cinco mil ienes'], apoio: 2 },
      { pergunta: 'No fim, o que a pessoa leva?', certa: 'O sapato branco', erradas: ['O sapato preto', 'Um boné', 'Nada'], apoio: 5 },
    ],
  },
  'a1-12': {
    titulo: 'Um filme no sábado',
    frases: [
      { pecas: ['来週', 'の', '金曜日', '、', 'えいが', 'を', '見ません=みません<見る', 'か'], pt: 'Não quer ver um filme na sexta da semana que vem?' },
      { pecas: ['金曜日', 'は', 'ちょっと', 'いそがしい', 'です'], pt: 'Na sexta estou um pouco ocupado.' },
      { pecas: ['土曜日', 'は', 'ひま', 'です'], pt: 'No sábado estou livre.' },
      { pecas: ['土曜日', 'に', '行きましょう=いきましょう<行く'], pt: 'Vamos no sábado.' },
      { pecas: ['えいがかん', 'は', 'デパート', 'の', '中', 'に', 'あります'], pt: 'O cinema fica dentro da loja de departamentos.' },
      { pecas: ['二時=にじ<二', 'に', 'えいがかん', 'の', '前', 'で', '会いましょう=あいましょう<会う'], pt: 'Vamos nos encontrar às duas na frente do cinema.' },
    ],
    perguntas: [
      { pergunta: 'Quando eles vão ver o filme?', certa: 'No sábado', erradas: ['Na sexta-feira', 'No domingo', 'Na segunda-feira'], apoio: 3 },
      { pergunta: 'Onde eles vão se encontrar?', certa: 'Na frente do cinema', erradas: ['Na estação', 'Dentro da loja de departamentos', 'No restaurante'], apoio: 5 },
    ],
  },
  'a1-13': {
    titulo: 'Recado do professor',
    frases: [
      { pecas: ['あした', 'は', '九時', 'に', '駅', 'の', '北口', 'で', 'まって<まつ', 'ください'], pt: 'Amanhã, esperem na saída norte da estação às nove, por favor.' },
      { pecas: ['お水', 'を', 'もって<もつ', '来て=きて<来る', 'ください'], pt: 'Tragam água, por favor.' },
      { pecas: ['わたし', 'は', '八時=はちじ<八', 'はん', 'に', '来ます'], pt: 'Eu chego às oito e meia.' },
      { pecas: ['もう一度', '言います=いいます<言う'], pt: 'Vou dizer mais uma vez.' },
      { pecas: ['九時', 'に', '北口', 'です'], pt: 'Às nove, na saída norte.' },
    ],
    perguntas: [
      { pergunta: 'Onde é para esperar?', certa: 'Na saída norte da estação', erradas: ['Na saída sul da estação', 'Na frente da escola', 'Dentro do trem'], apoio: 0 },
      { pergunta: 'O que é para levar?', certa: 'Água', erradas: ['O livro', 'O telefone', 'Uma bolsa'], apoio: 1 },
    ],
  },
  'a1-14': {
    titulo: 'A konbini',
    frases: [
      { pecas: ['わたし', 'の', 'アルバイト', 'は', 'コンビニ', 'です'], pt: 'Meu trabalho de meio período é numa konbini.' },
      { pecas: ['あさ', '六時=ろくじ<六', 'から', '十時=じゅうじ<十', 'まで', 'はたらきます<はたらく'], pt: 'Trabalho das seis às dez da manhã.' },
      { pecas: ['きむら', 'さん', 'は', '会社員', 'です'], pt: 'A senhora Kimura é funcionária de empresa.' },
      { pecas: ['きむら', 'さん', 'は', 'コンビニ', 'の', 'ちかく', 'に', 'すんでいます'], pt: 'A senhora Kimura mora perto da konbini.' },
      { pecas: ['きむら', 'さん', 'は', 'よく', 'コンビニ', 'に', '来ます'], pt: 'A senhora Kimura vem muito à konbini.' },
      { pecas: ['わたし', 'は', 'まいにち', '日本語', 'を', 'べんきょうします<べんきょうする'], pt: 'Eu estudo japonês todo dia.' },
    ],
    perguntas: [
      { pergunta: 'Onde a pessoa trabalha meio período?', certa: 'Numa konbini', erradas: ['Numa loja', 'Num café', 'Na estação'], apoio: 0 },
      { pergunta: 'Onde a Kimura mora?', certa: 'Perto da konbini', erradas: ['Perto da estação grande', 'Num apartamento longe', 'Na escola'], apoio: 3 },
    ],
  },
  'a1-15': {
    titulo: 'Na biblioteca',
    frases: [
      { pecas: ['としょかん', 'で', '本', 'を', '読んでも=よんでも<読む', 'いい', 'です'], pt: 'Na biblioteca, pode ler livros.' },
      { pecas: ['でも', '、', '食べもの', 'を', '食べては=たべては<食べる', 'いけません'], pt: 'Mas não pode comer.' },
      { pecas: ['電話', 'を', 'かけては<かける', 'いけません'], pt: 'Não pode telefonar.' },
      { pecas: ['しゃしん', 'を', 'とっても<とる', 'いい', 'です'], pt: 'Pode tirar foto.' },
      { pecas: ['としょかん', 'は', 'ごご', '五時=ごじ<五', 'に', 'しまります<しまる'], pt: 'A biblioteca fecha às cinco da tarde.' },
    ],
    perguntas: [
      { pergunta: 'O que não pode na biblioteca?', certa: 'Comer', erradas: ['Ler livros', 'Tirar foto', 'Entrar de sapato'], apoio: 1 },
      { pergunta: 'A que horas a biblioteca fecha?', certa: 'Às cinco da tarde', erradas: ['Às sete da noite', 'Às três da tarde', 'À uma'], apoio: 4 },
    ],
  },
  'a1-16': {
    titulo: 'Mensagem sobre a festa',
    frases: [
      { pecas: ['土曜日', '、', 'パーティー', 'に', '来る'], fim: '？', pt: 'Vem à festa no sábado?' },
      { pecas: ['うん', '、', '行く', 'よ'], pt: 'Sim, eu vou.' },
      { pecas: ['パーティー', 'は', '何時', 'から'], fim: '？', pt: 'A festa é a partir de que horas?' },
      { pecas: ['六時=ろくじ<六', 'から', 'だ', 'よ'], pt: 'É a partir das seis.' },
      { pecas: ['ギター', 'も', 'もって<もつ', '来て=きて<来る'], pt: 'Traz o violão também.' },
      { pecas: ['いい', 'よ'], pt: 'Tudo bem.' },
    ],
    perguntas: [
      { pergunta: 'A festa começa a que horas?', certa: 'Às seis', erradas: ['Às sete e meia', 'Às cinco e meia', 'Ao meio-dia'], apoio: 3 },
      { pergunta: 'O que a pessoa pede para levar?', certa: 'O violão', erradas: ['A câmera', 'Comida', 'Bebida'], apoio: 4 },
    ],
  },
  'a1-17': {
    titulo: 'A Yamada e o Brasil',
    frases: [
      { pecas: ['やまだ', 'さん', 'は', 'ブラジル', 'に', '行った=いった<行く', 'こと', 'が', 'ありません<あります'], pt: 'A Yamada nunca foi ao Brasil.' },
      { pecas: ['でも', '、', 'ブラジル', 'の', 'りょうり', 'を', '食べた=たべた<食べる', 'こと', 'が', 'あります'], pt: 'Mas já comeu comida brasileira.' },
      { pecas: ['きょねん', '、', 'はじめて', 'ひこうき', 'に', 'のりました<のる'], pt: 'No ano passado, andou de avião pela primeira vez.' },
      { pecas: ['来年', '、', 'ブラジル', 'に', '行きます=いきます<行く'], pt: 'No ano que vem, ela vai ao Brasil.' },
    ],
    perguntas: [
      { pergunta: 'O que a Yamada já fez?', certa: 'Comeu comida brasileira', erradas: ['Foi ao Brasil', 'Entrou num onsen', 'Foi à praia no Japão'], apoio: 1 },
      { pergunta: 'Quando a Yamada vai ao Brasil?', certa: 'No ano que vem', erradas: ['Este ano', 'Na semana que vem', 'Amanhã'], apoio: 3 },
    ],
  },
  'a1-18': {
    titulo: 'A Yamada faltou',
    frases: [
      { pecas: ['今日', '、', 'やまだ', 'さん', 'は', '学校', 'を', '休みました=やすみました<休む'], pt: 'Hoje a Yamada faltou à escola.' },
      { pecas: ['あたま', 'が', 'いたい', 'んです'], pt: 'É que ela está com dor de cabeça.' },
      { pecas: ['おなか', 'も', 'いたい', 'んです'], pt: 'A barriga também dói.' },
      { pecas: ['もう', '薬', 'を', '飲みました=のみました<飲む'], pt: 'Ela já tomou o remédio.' },
      { pecas: ['あした', 'は', '来ます'], pt: 'Amanhã ela vem.' },
      { pecas: ['ゆっくり', '休んだ=やすんだ<休む', 'ほう', 'が', 'いい', 'です'], pt: 'É melhor ela descansar bem.' },
    ],
    perguntas: [
      { pergunta: 'O que a Yamada sente?', certa: 'Dor de cabeça', erradas: ['Dor de garganta', 'Febre', 'Dor nos pés'], apoio: 1 },
      { pergunta: 'O que a Yamada já fez?', certa: 'Tomou o remédio', erradas: ['Foi ao hospital', 'Foi à escola', 'Dormiu'], apoio: 3 },
    ],
  },
  'a1-19': {
    titulo: 'Chuva e outono',
    frases: [
      { pecas: ['今日', 'は', '雨', 'です'], pt: 'Hoje está chovendo.' },
      { pecas: ['あした', 'も', '雨', 'でしょう'], pt: 'Amanhã também deve chover.' },
      { pecas: ['やまだ', 'さん', 'は', 'あき', 'が', '一番', '好き', 'です'], pt: 'A Yamada gosta mais do outono.' },
      { pecas: ['あき', 'は', 'すずしくて<すずしい', '、', 'きれい', 'です'], pt: 'O outono é fresco e bonito.' },
      { pecas: ['わたし', 'は', 'ふゆ', 'より', 'なつ', 'が', '好き', 'です'], pt: 'Eu gosto mais do verão do que do inverno.' },
      { pecas: ['ブラジル', 'の', 'ふゆ', 'は', 'あまり', 'さむくない<さむい', 'です'], pt: 'O inverno do Brasil não é muito frio.' },
    ],
    perguntas: [
      { pergunta: 'Que estação a Yamada prefere?', certa: 'O outono', erradas: ['O verão', 'O inverno', 'A primavera'], apoio: 2 },
      { pergunta: 'Como vai estar o tempo amanhã?', certa: 'Deve chover', erradas: ['Nublado', 'Sol', 'Neve'], apoio: 1 },
    ],
  },
};


const DA_PROVA_A2: Readonly<Record<string, TextoDoSimuladoLinhas>> = {
  'a2-01': {
    titulo: 'A folga da Yamada',
    frases: [
      { pecas: ['やまだ', 'さん', 'は', '来週', 'の', '休み', 'に', '山', 'へ', '行く', 'つもり', 'です'], pt: 'Na folga da semana que vem, a Yamada pretende ir à montanha.' },
      { pecas: ['山', 'で', 'しゃしん', 'を', 'とろう<とる', 'と', '思っています=おもっています<思う'], pt: 'Ela está pensando em tirar fotos na montanha.' },
      { pecas: ['電車', 'は', 'あさ', '七時=しちじ<七', 'に', '出る=でる<出る', 'よてい', 'です'], pt: 'O trem está marcado para sair às sete da manhã.' },
      { pecas: ['ラファエル', 'も', 'いっしょに', '行こう=いこう<行く', 'と', '思いました=おもいました<思う'], pt: 'O Rafael também pensou em ir junto.' },
      { pecas: ['でも', '、', '来週', 'は', 'テスト', 'が', 'あります'], pt: 'Mas na semana que vem ele tem prova.' },
      { pecas: ['ラファエル', 'は', 'うち', 'で', 'べんきょうする', 'つもり', 'です'], pt: 'O Rafael pretende estudar em casa.' },
    ],
    perguntas: [
      { pergunta: 'A que horas sai o trem?', certa: 'Às sete da manhã', erradas: ['Às nove da manhã', 'Às sete da noite', 'Ao meio-dia'], apoio: 2 },
      { pergunta: 'Por que o Rafael não vai junto?', certa: 'Tem prova na semana que vem', erradas: ['Tem trabalho na semana que vem', 'Está doente', 'Não tem dinheiro'], apoio: 4 },
    ],
  },
  'a2-02': {
    titulo: 'O quarto da Yamada',
    frases: [
      { pecas: ['やまだ', 'さん', 'の', 'へや', 'は', '学校', 'から', 'とおい', 'です'], pt: 'O quarto da Yamada fica longe da escola.' },
      { pecas: ['毎日', 'バス', 'で', '一時間=いちじかん<時間', 'かかります<かかる'], pt: 'Todo dia leva uma hora de ônibus.' },
      { pecas: ['へや', 'は', 'せまい', 'です', 'が', '、', 'きれい', 'です'], pt: 'O quarto é apertado, mas é limpo.' },
      { pecas: ['でも', '、', 'まど', 'が', '小さすぎます=ちいさすぎます<小さい'], pt: 'Mas a janela é pequena demais.' },
      { pecas: ['やまだ', 'さん', 'は', 'あたらしい', 'へや', 'を', 'さがしています<さがす'], pt: 'A Yamada está procurando um quarto novo.' },
      { pecas: ['安くて=やすくて<安い', '、', '大きい', 'へや', 'が', 'ほしい', 'と', '思っています=おもっています<思う'], pt: 'Ela quer um quarto barato e grande.' },
    ],
    perguntas: [
      { pergunta: 'Quanto tempo a Yamada leva até a escola?', certa: 'Uma hora de ônibus', erradas: ['Trinta minutos a pé', 'Uma hora de trem', 'Dez minutos de bicicleta'], apoio: 1 },
      { pergunta: 'Qual é o problema do quarto?', certa: 'A janela é pequena demais', erradas: ['O quarto é sujo', 'O aluguel é caro', 'Não bate sol'], apoio: 3 },
    ],
  },
  'a2-03': {
    titulo: 'A vizinha',
    frases: [
      { pecas: ['となり', 'の', 'きむら', 'さん', 'は', 'やさしい', '人', 'です'], pt: 'A vizinha, a senhora Kimura, é uma pessoa gentil.' },
      { pecas: ['きのう', '、', 'きむら', 'さん', 'に', 'くだもの', 'を', 'もらいました<もらう'], pt: 'Ontem o Rafael ganhou frutas da senhora Kimura.' },
      { pecas: ['ラファエル', 'は', 'きむら', 'さん', 'に', 'ブラジル', 'の', 'コーヒー', 'を', 'あげました<あげる'], pt: 'O Rafael deu café do Brasil para a senhora Kimura.' },
      { pecas: ['日曜日', 'に', 'は', 'いっしょに', 'ばんごはん', 'を', '食べます=たべます<食べる'], pt: 'No domingo, eles vão jantar juntos.' },
      { pecas: ['ラファエル', 'は', 'おさけ', 'を', 'かって<かう', 'おきます<おく'], pt: 'O Rafael vai comprar saquê antes.' },
    ],
    perguntas: [
      { pergunta: 'O que o Rafael ganhou da Kimura?', certa: 'Frutas', erradas: ['Café do Brasil', 'Doces japoneses', 'Saquê'], apoio: 1 },
      { pergunta: 'O que eles vão fazer no domingo?', certa: 'Jantar juntos', erradas: ['Almoçar juntos', 'Fazer a mudança', 'Ir ao mercado'], apoio: 3 },
    ],
  },
  'a2-04': {
    titulo: 'O livro de kanji',
    frases: [
      { pecas: ['ラファエル', 'は', 'ひらがな', 'と', 'カタカナ', 'が', '読めます=よめます<読む'], pt: 'O Rafael consegue ler hiragana e katakana.' },
      { pecas: ['でも', '、', 'かんじ', 'は', 'まだ', 'あまり', '読めません=よめません<読む'], pt: 'Mas kanji ele ainda quase não consegue ler.' },
      { pecas: ['日本語', 'で', '電話', 'を', 'かける', 'こと', 'が', 'できます<できる'], pt: 'Ele consegue telefonar em japonês.' },
      { pecas: ['明日=あした', 'の', 'テスト', 'が', 'できる', 'かどうか', '分かりません=わかりません<分かる'], pt: 'Ele não sabe se vai conseguir fazer a prova de amanhã.' },
      { pecas: ['たなか', '先生', 'は', 'ラファエル', 'に', 'かんじ', 'の', '本', 'を', '貸して=かして<貸す', 'くれました<くれる'], pt: 'O professor Tanaka emprestou um livro de kanji ao Rafael.' },
    ],
    perguntas: [
      { pergunta: 'O que o Rafael consegue ler?', certa: 'Hiragana e katakana', erradas: ['Muitos kanji', 'Só hiragana', 'Livros em japonês'], apoio: 0 },
      { pergunta: 'O que o Tanaka fez?', certa: 'Emprestou um livro de kanji', erradas: ['Deu um livro de kanji', 'Corrigiu a prova', 'Ensinou katakana a turma toda'], apoio: 4 },
    ],
  },
  'a2-05': {
    titulo: 'A encomenda da mãe',
    frases: [
      { pecas: ['ブラジル', 'の', '母', 'から', 'にもつ', 'が', '来ました=きました<来る'], pt: 'Chegou uma encomenda da mãe, do Brasil.' },
      { pecas: ['中', 'に', 'は', 'コーヒー', 'と', 'おかし', 'が', 'ありました<あります'], pt: 'Dentro tinha café e doces.' },
      { pecas: ['ラファエル', 'は', 'すぐに', '母', 'に', '電話', 'を', 'かけました<かける'], pt: 'O Rafael ligou logo para a mãe.' },
      { pecas: ['さむく<さむい', 'なったら<なる', '、', '母', 'は', 'セーター', 'も', '送る=おくる<送る', 'つもり', 'です'], pt: 'Quando esfriar, a mãe pretende mandar um suéter também.' },
      { pecas: ['コーヒー', 'なら', '、', '日本', 'で', 'も', 'かえます<かう'], pt: 'Café, dá para comprar no Japão também.' },
    ],
    perguntas: [
      { pergunta: 'O que tinha na encomenda?', certa: 'Café e doces', erradas: ['Um suéter', 'Roupas e livros', 'Café e uma carta'], apoio: 1 },
      { pergunta: 'Quando a mãe vai mandar o suéter?', certa: 'Quando esfriar', erradas: ['No mês que vem', 'No Natal', 'Depois do Natal'], apoio: 3 },
    ],
  },
  'a2-06': {
    titulo: 'Os sapatos caros',
    frases: [
      { pecas: ['やまだ', 'さん', 'は', 'くつ', 'が', 'ほしい', 'と', '思っていました=おもっていました<思う'], pt: 'A Yamada queria uns sapatos.' },
      { pecas: ['でも', '、', 'その', 'くつ', 'は', '高すぎました=たかすぎました<高い'], pt: 'Mas aqueles sapatos eram caros demais.' },
      { pecas: ['さいふ', 'に', 'は', '五百円=ごひゃくえん<百円', 'しか', 'ありませんでした<あります'], pt: 'Na carteira, ela só tinha quinhentos ienes.' },
      { pecas: ['やまだ', 'さん', 'は', '何', 'も', '買いませんでした=かいませんでした<買う'], pt: 'A Yamada não comprou nada.' },
      { pecas: ['明日=あした', 'は', '時間', 'が', 'ある<あります', 'ので', '、', 'また', '見に=みに<見る', '行きます=いきます<行く'], pt: 'Amanhã ela tem tempo, então vai olhar de novo.' },
    ],
    perguntas: [
      { pergunta: 'Por que a Yamada não comprou os sapatos?', certa: 'Eram caros demais', erradas: ['Eram pequenos demais', 'Não gostou da cor', 'A loja estava fechada'], apoio: 1 },
      { pergunta: 'Quanto dinheiro ela tinha?', certa: 'Só quinhentos ienes', erradas: ['Mil ienes', 'Três mil e quinhentos ienes', 'Nenhum dinheiro'], apoio: 2 },
    ],
  },
  'a2-07': {
    titulo: 'O bico da Yamada',
    frases: [
      { pecas: ['やまだ', 'さん', 'も', 'アルバイト', 'を', 'する', 'こと', 'に', 'しました<する'], pt: 'A Yamada também decidiu arrumar um bico.' },
      { pecas: ['旅行', 'の', 'ため', 'に', 'お金', 'を', 'ためたい<ためる', 'と', '思っています=おもっています<思う'], pt: 'Ela quer juntar dinheiro para viajar.' },
      { pecas: ['学校', 'の', '近く', 'の', 'レストラン', 'に', 'きめました<きめる'], pt: 'Escolheu um restaurante perto da escola.' },
      { pecas: ['仕事', 'は', '土曜日', 'と', '日曜日', 'です'], pt: 'O trabalho é no sábado e no domingo.' },
      { pecas: ['土曜日', 'は', '午後=ごご', '五時=ごじ<五', 'から', '十時=じゅうじ<十', 'まで', 'です'], pt: 'No sábado, é das cinco da tarde às dez.' },
    ],
    perguntas: [
      { pergunta: 'Por que a Yamada quer um bico?', certa: 'Para viajar', erradas: ['Para pagar o aluguel', 'Para comprar roupas', 'Para ajudar a mãe'], apoio: 1 },
      { pergunta: 'Em que dias ela trabalha?', certa: 'Sábado e domingo', erradas: ['De segunda a sexta', 'Só no sábado', 'Todos os dias'], apoio: 3 },
    ],
  },
  'a2-08': {
    titulo: 'Na sala do professor',
    frases: [
      { pecas: ['ラファエル', 'は', 'たなか', '先生', 'の', 'へや', 'へ', '行きました=いきました<行く'], pt: 'O Rafael foi à sala do professor Tanaka.' },
      { pecas: ['先生', 'は', 'コーヒー', 'を', 'めしあがって<めしあがる', 'いました<います'], pt: 'O professor estava tomando café.' },
      { pecas: ['ラファエル', 'は', '先生', 'に', 'しゅくだい', 'を', '見て=みて<見る', 'もらいました<もらう'], pt: 'O professor olhou a lição de casa do Rafael.' },
      { pecas: ['まちがい', 'が', '三つ', 'ありました<あります'], pt: 'Tinha três erros.' },
      { pecas: ['ラファエル', 'は', '先生', 'に', 'おれい', 'を', '言いました=いいました<言う'], pt: 'O Rafael agradeceu ao professor.' },
    ],
    perguntas: [
      { pergunta: 'O que o professor estava fazendo?', certa: 'Tomando café', erradas: ['Lendo o jornal', 'Corrigindo provas', 'Almoçando'], apoio: 1 },
      { pergunta: 'Quantos erros tinha?', certa: 'Três', erradas: ['Um', 'Dois', 'Cinco'], apoio: 3 },
    ],
  },
  'a2-09': {
    titulo: 'Um dia corrido',
    frases: [
      { pecas: ['けさ', '、', 'ラファエル', 'は', '電車', 'に', 'のりおくれて<のりおくれる', 'しまいました<しまう'], pt: 'Hoje de manhã, o Rafael perdeu o trem.' },
      { pecas: ['店', 'に', 'ちょっと', 'おくれて<おくれる', '着きました=つきました<着く'], pt: 'Chegou à loja um pouco atrasado.' },
      { pecas: ['店長', 'は', 'ラファエル', 'に', 'レジ', 'の', '仕事', 'を', 'させました<する'], pt: 'O gerente pôs o Rafael para trabalhar no caixa.' },
      { pecas: ['午後=ごご', 'は', '人', 'が', '多くて=おおくて<多い', '、', 'とても', 'いそがしかった<いそがしい', 'です'], pt: 'À tarde, tinha muita gente e foi muito corrido.' },
      { pecas: ['仕事', 'が', '終わって=おわって<終わる', 'から', '、', 'ラファエル', 'は', 'すぐに', 'ねて<ねる', 'しまいました<しまう'], pt: 'Depois do trabalho, o Rafael acabou dormindo logo.' },
    ],
    perguntas: [
      { pergunta: 'O que aconteceu de manhã?', certa: 'O Rafael perdeu o trem', erradas: ['O Rafael caiu', 'O trem parou', 'O Rafael acordou cedo'], apoio: 0 },
      { pergunta: 'O que o gerente pôs o Rafael para fazer?', certa: 'Trabalhar no caixa', erradas: ['Limpar a loja', 'Arrumar os produtos', 'Fazer café para os clientes'], apoio: 2 },
    ],
  },
  'a2-10': {
    titulo: 'O horário da konbini',
    frases: [
      { pecas: ['コンビニ', 'で', 'は', 'いろいろ', 'な', 'こと', 'を', 'おぼえなければ<おぼえる', 'なりません<なる'], pt: 'Na konbini, é preciso aprender várias coisas.' },
      { pecas: ['店長', 'は', 'ラファエル', 'に', '早く=はやく<早い', '来る=くる<来る', 'ように', '言いました=いいました<言う'], pt: 'O gerente disse ao Rafael para chegar cedo.' },
      { pecas: ['仕事', 'は', '九時', 'から', 'です'], pt: 'O trabalho começa às nove.' },
      { pecas: ['ラファエル', 'は', '八時=はちじ<八', '半=はん', 'に', '家', 'を', '出ました=でました<出る'], pt: 'O Rafael saiu de casa às oito e meia.' },
      { pecas: ['もう', '店', 'に', '着いた=ついた<着く', 'はず', 'です'], pt: 'Ele já deve ter chegado à loja.' },
    ],
    perguntas: [
      { pergunta: 'O que o gerente pediu?', certa: 'Chegar cedo', erradas: ['Falar mais alto', 'Usar uniforme', 'Chegar às nove'], apoio: 1 },
      { pergunta: 'A que horas o Rafael saiu de casa?', certa: 'Às oito e meia', erradas: ['Às nove e quinze', 'Às oito', 'Às sete e meia'], apoio: 3 },
    ],
  },
  'a2-11': {
    titulo: 'O professor faltou',
    frases: [
      { pecas: ['今日', '、', 'たなか', '先生', 'は', '学校', 'を', '休みました=やすみました<休む'], pt: 'Hoje o professor Tanaka faltou à escola.' },
      { pecas: ['かぜ', 'を', 'ひいた<ひく', 'そうです'], pt: 'Dizem que ele pegou um resfriado.' },
      { pecas: ['ねつ', 'も', 'ある<あります', 'らしい', 'です'], pt: 'Parece que ele também está com febre.' },
      { pecas: ['明日=あした', 'も', '来ない=こない<来る', 'かもしれません'], pt: 'Pode ser que ele não venha amanhã também.' },
      { pecas: ['みんな', 'で', '先生', 'に', '手紙', 'を', '書きました=かきました<書く'], pt: 'Todos escreveram uma carta para o professor.' },
    ],
    perguntas: [
      { pergunta: 'Por que o Tanaka faltou?', certa: 'Pegou um resfriado', erradas: ['Quebrou a perna', 'Foi viajar com a família', 'Pegou uma gripe forte'], apoio: 1 },
      { pergunta: 'O que a turma fez?', certa: 'Escreveu uma carta', erradas: ['Foi visitar o professor', 'Ligou para o professor', 'Levou remédio para o professor'], apoio: 4 },
    ],
  },
  'a2-12': {
    titulo: 'O primeiro bentô',
    frases: [
      { pecas: ['やまだ', 'さん', 'は', 'ラファエル', 'に', 'おべんとう', 'の', '作り方=つくりかた<作る', 'を', 'おしえました<おしえる'], pt: 'A Yamada ensinou o Rafael a fazer bentô.' },
      { pecas: ['ラファエル', 'は', 'はじめて', 'おべんとう', 'を', '作って=つくって<作る', 'みました<みる'], pt: 'O Rafael fez um bentô pela primeira vez.' },
      { pecas: ['やまだ', 'さん', 'と', '話しながら=はなしながら<話す', '作りました=つくりました<作る'], pt: 'Fez conversando com a Yamada.' },
      { pecas: ['たまご', 'が', 'ちょっと', 'かたく<かたい', 'なりました'], pt: 'O ovo ficou um pouco duro.' },
      { pecas: ['でも', '、', 'とても', 'おいしかった<おいしい', 'です'], pt: 'Mas ficou muito gostoso.' },
    ],
    perguntas: [
      { pergunta: 'O que a Yamada ensinou?', certa: 'A fazer bentô', erradas: ['A fazer curry', 'A usar o hashi', 'A fazer sushi'], apoio: 0 },
      { pergunta: 'O que deu errado?', certa: 'O ovo ficou duro', erradas: ['O arroz ficou duro', 'O ovo caiu no chão', 'Ficou salgado demais'], apoio: 3 },
    ],
  },
  'a2-13': {
    titulo: 'Sábado de chuva',
    frases: [
      { pecas: ['土曜日', 'は', '雨', 'でした'], pt: 'No sábado estava chovendo.' },
      { pecas: ['ラファエル', 'は', 'うち', 'で', '本', 'を', '読んだり=よんだり<読む', '、', 'テレビ', 'を', '見たり=みたり<見る', 'しました<する'], pt: 'O Rafael leu livros e viu TV em casa.' },
      { pecas: ['ラファエル', 'は', '本', 'を', '読む', 'の', 'が', '好き', 'です'], pt: 'O Rafael gosta de ler livros.' },
      { pecas: ['ばん', 'に', 'やまだ', 'さん', 'から', '電話', 'が', 'ありました<あります'], pt: 'À noite, a Yamada ligou.' },
      { pecas: ['明日=あした', 'は', 'いっしょに', '何か', '食べに=たべに<食べる', '行きます=いきます<行く'], pt: 'Amanhã os dois vão comer alguma coisa juntos.' },
    ],
    perguntas: [
      { pergunta: 'O que o Rafael fez no sábado?', certa: 'Leu livros e viu TV', erradas: ['Foi ao karaokê', 'Saiu com a Yamada', 'Jogou futebol'], apoio: 1 },
      { pergunta: 'O que eles vão fazer amanhã?', certa: 'Comer alguma coisa juntos', erradas: ['Ver um filme no cinema juntos', 'Estudar juntos', 'Ir ao karaokê'], apoio: 4 },
    ],
  },
  'a2-14': {
    titulo: 'A turma do Tanaka',
    frases: [
      { pecas: ['たなか', '先生', 'の', 'クラス', 'で', 'は', '毎週', 'テスト', 'が', 'あります'], pt: 'Na turma do professor Tanaka, tem prova toda semana.' },
      { pecas: ['先生', 'は', 'やさしい', 'です', 'が', '、', 'きびしい', 'です'], pt: 'O professor é gentil, mas rigoroso.' },
      { pecas: ['ラファエル', 'は', '日本', 'の', 'ニュース', 'が', '少し', '分かる=わかる<分かる', 'ように', 'なりました'], pt: 'O Rafael passou a entender um pouco do noticiário japonês.' },
      { pecas: ['じゅぎょう', 'に', 'おくれた<おくれる', 'こと', 'は', 'ありません<あります'], pt: 'Ele nunca chegou atrasado à aula.' },
      { pecas: ['でも', '、', 'しゅくだい', 'を', 'わすれる', 'こと', 'が', 'あります'], pt: 'Mas às vezes ele esquece a lição de casa.' },
    ],
    perguntas: [
      { pergunta: 'O que tem toda semana na turma do Tanaka?', certa: 'Prova', erradas: ['Redação', 'Excursão', 'Ditado'], apoio: 0 },
      { pergunta: 'O que às vezes o Rafael esquece?', certa: 'A lição de casa', erradas: ['O livro', 'O caderno de kanji', 'O dinheiro do almoço'], apoio: 4 },
    ],
  },
  'a2-15': {
    titulo: 'A mãe do Rafael',
    frases: [
      { pecas: ['ラファエル', 'の', '母', 'は', 'ブラジル', 'で', '先生', 'を', 'しています'], pt: 'A mãe do Rafael é professora no Brasil.' },
      { pecas: ['ラファエル', 'は', '前', 'は', 'よく', '母', 'に', 'しかられました<しかる'], pt: 'Antigamente, o Rafael levava muita bronca da mãe.' },
      { pecas: ['でも', '、', '今', 'は', '毎週', '母', 'と', '電話', 'で', '話します=はなします<話す'], pt: 'Mas agora ele fala com a mãe por telefone toda semana.' },
      { pecas: ['母', 'は', 'ラファエル', 'に', '早く=はやく<早い', '帰って=かえって<帰る', '来て=きて<来る', 'ほしがっています<ほしい'], pt: 'A mãe quer que o Rafael volte logo.' },
      { pecas: ['でも', '、', 'ラファエル', 'は', 'もう', '少し', '日本', 'に', 'いたい<います', 'と', '思っています=おもっています<思う'], pt: 'Mas o Rafael quer ficar mais um pouco no Japão.' },
    ],
    perguntas: [
      { pergunta: 'O que a mãe do Rafael faz?', certa: 'É professora', erradas: ['É médica', 'Tem uma padaria', 'É dona de casa'], apoio: 0 },
      { pergunta: 'O que a mãe quer?', certa: 'Que o Rafael volte logo', erradas: ['Que o Rafael ligue mais', 'Visitar o Japão', 'Que o Rafael fique no Japão'], apoio: 3 },
    ],
  },
  'a2-16': {
    titulo: 'A Yamada se perdeu',
    frases: [
      { pecas: ['日曜日', '、', 'やまだ', 'さん', 'が', 'ラファエル', 'の', '店', 'へ', '来ました=きました<来る'], pt: 'No domingo, a Yamada foi à loja do Rafael.' },
      { pecas: ['駅', 'を', '出て=でて<出る', '、', '右', 'へ', 'まがる', 'と', '、', '店', 'が', 'あります'], pt: 'Saindo da estação e virando à direita, fica a loja.' },
      { pecas: ['でも', '、', 'やまだ', 'さん', 'は', '左', 'へ', 'まがって<まがる', 'しまいました<しまう'], pt: 'Mas a Yamada virou à esquerda.' },
      { pecas: ['やまだ', 'さん', 'は', 'ラファエル', 'に', '電話', 'を', 'かけました<かける'], pt: 'A Yamada ligou para o Rafael.' },
      { pecas: ['ラファエル', 'は', '駅', 'まで', 'むかえに<むかえる', '行きました=いきました<行く'], pt: 'O Rafael foi buscar a Yamada na estação.' },
    ],
    perguntas: [
      { pergunta: 'Onde fica a loja?', certa: 'Saindo da estação, à direita', erradas: ['Saindo da estação, à esquerda', 'Em frente ao parque', 'Ao lado do banco, perto do correio'], apoio: 1 },
      { pergunta: 'O que o Rafael fez?', certa: 'Buscou a Yamada na estação', erradas: ['Ligou para a Yamada', 'Esperou na loja', 'Mandou um mapa'], apoio: 4 },
    ],
  },
  'a2-17': {
    titulo: 'A janela aberta',
    frases: [
      { pecas: ['きのう', 'は', 'とても', 'さむかった<さむい', 'です'], pt: 'Ontem estava muito frio.' },
      { pecas: ['ラファエル', 'は', 'まど', 'を', '開けた=あけた<開ける', 'まま', 'ねて<ねる', 'しまいました<しまう'], pt: 'O Rafael dormiu com a janela aberta.' },
      { pecas: ['けさ', '、', 'かぜ', 'を', 'ひいて<ひく', 'しまいました<しまう'], pt: 'Hoje cedo, ele pegou um resfriado.' },
      { pecas: ['だから', '、', '今日', 'は', '学校', 'に', '行かないで=いかないで<行く', '、', 'うち', 'で', 'ねて<ねる', 'います'], pt: 'Por isso, hoje não foi à escola e está deitado em casa.' },
      { pecas: ['ラファエル', 'が', 'ねて<ねる', 'いる<います', 'あいだ', 'に', '、', 'やまだ', 'さん', 'から', '電話', 'が', 'ありました<あります'], pt: 'Enquanto o Rafael dormia, a Yamada ligou.' },
    ],
    perguntas: [
      { pergunta: 'Por que o Rafael ficou resfriado?', certa: 'Dormiu com a janela aberta', erradas: ['Saiu na chuva', 'Dormiu sem cobertor', 'Tomou sorvete'], apoio: 1 },
      { pergunta: 'O que o Rafael fez hoje?', certa: 'Está deitado em casa', erradas: ['Foi à escola', 'Foi ao médico perto da estação', 'Saiu com a Yamada'], apoio: 3 },
    ],
  },
  'a2-18': {
    titulo: 'O tufão',
    frases: [
      { pecas: ['テレビ', 'で', '、', '明日=あした', '台風', 'が', '来る=くる<来る', 'と', '言っていました=いっていました<言う'], pt: 'Na TV, disseram que amanhã vem um tufão.' },
      { pecas: ['やまだ', 'さん', 'によると', '、', '明日=あした', 'は', '学校', 'が', '休み', 'です'], pt: 'Segundo a Yamada, amanhã não tem aula.' },
      { pecas: ['でも', '、', 'コンビニ', 'は', '休み', 'じゃありません'], pt: 'Mas a konbini não fecha.' },
      { pecas: ['ラファエル', 'は', '少し', 'しんぱい', 'です'], pt: 'O Rafael está um pouco preocupado.' },
      { pecas: ['でも', '、', 'この', '台風', 'は', 'きょねん', 'の', '台風', 'ほど', '大きくない=おおきくない<大きい', 'そうです'], pt: 'Mas dizem que este tufão não é tão grande quanto o do ano passado.' },
    ],
    perguntas: [
      { pergunta: 'O que disseram na TV?', certa: 'Amanhã vem um tufão', erradas: ['Vem um terremoto', 'Amanhã vai nevar', 'Hoje vem um tufão'], apoio: 0 },
      { pergunta: 'Como é este tufão?', certa: 'Não é tão grande quanto o do ano passado', erradas: ['Muito mais forte que o tufão do ano passado', 'Igual ao do ano passado', 'O maior dos últimos anos'], apoio: 4 },
    ],
  },
  'a2-19': {
    titulo: 'O fim do curso',
    frases: [
      { pecas: ['もうすぐ', 'たなか', '先生', 'の', 'クラス', 'が', '終わります=おわります<終わる'], pt: 'A turma do professor Tanaka já vai acabar.' },
      { pecas: ['さいしょ', 'の', 'じゅぎょう', 'で', '、', 'ラファエル', 'は', 'みんな', 'の', '前', 'で', '歌', 'を', '歌わされました=うたわされました<歌う'], pt: 'Na primeira aula, o Rafael foi obrigado a cantar na frente de todos.' },
      { pecas: ['とても', 'はずかしかった<はずかしい', 'です'], pt: 'Ele ficou com muita vergonha.' },
      { pecas: ['でも', '、', 'その', 'じゅぎょう', 'で', 'やまだ', 'さん', 'と', '友だち', 'に', 'なりました'], pt: 'Mas nessa aula ficou amigo da Yamada.' },
      { pecas: ['もっと', '写真', 'を', 'とれば<とる', 'よかった<いい', 'と', '言っています=いっています<言う'], pt: 'Ele diz que devia ter tirado mais fotos.' },
    ],
    perguntas: [
      { pergunta: 'O que o Rafael teve de fazer na primeira aula?', certa: 'Cantar na frente de todos', erradas: ['Se apresentar em japonês', 'Ler um texto', 'Cantar sozinho em casa'], apoio: 1 },
      { pergunta: 'Com quem ele ficou amigo?', certa: 'Com a Yamada', erradas: ['Com o professor Tanaka', 'Com a Kimura', 'Com o gerente'], apoio: 3 },
    ],
  },
};

export const LEITURAS_DA_PROVA: Readonly<Record<string, TextoDoSimuladoLinhas>> = { ...DA_PROVA_A1, ...DA_PROVA_A2 };
