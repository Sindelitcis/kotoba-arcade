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
      { pecas: ['はじめまして'], pt: 'Muito prazer.' },
      { pecas: ['わたし', 'は', 'たなか', 'です'], pt: 'Eu sou o Tanaka.' },
      { pecas: ['日本人', 'です'], pt: 'Sou japonês.' },
      { pecas: ['日本語', 'の', '先生', 'です'], pt: 'Sou professor de japonês.' },
      { pecas: ['ブラジル人', 'じゃありません'], pt: 'Não sou brasileiro.' },
      { pecas: ['よろしくおねがいします'], pt: 'Conto com vocês.' },
    ],
    perguntas: [
      { pergunta: 'O que o Tanaka faz?', certa: 'É professor de japonês', erradas: ['É estudante de japonês', 'É funcionário de empresa', 'É estudante'], apoio: 3 },
      { pergunta: 'Qual é a nacionalidade do Tanaka?', certa: 'Japonês', erradas: ['Brasileiro', 'Chinês', 'Coreano'], apoio: 2 },
    ],
  },
  'a1-02': {
    titulo: 'A Kimura e o Suzuki',
    frases: [
      { pecas: ['きむら', 'さん', 'は', '日本人', 'です'], pt: 'A senhora Kimura é japonesa.' },
      { pecas: ['きむら', 'さん', 'は', '会社員', 'です'], pt: 'A senhora Kimura é funcionária de empresa.' },
      { pecas: ['きむら', 'さん', 'は', '四十さい=よんじゅっさい<四', 'です'], pt: 'A senhora Kimura tem quarenta anos.' },
      { pecas: ['すずき', 'さん', 'も', '会社員', 'です'], pt: 'O senhor Suzuki também é funcionário de empresa.' },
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
      { pecas: ['よる', 'は', '車', 'で', 'かえります<かえる'], pt: 'À noite, volta de carro.' },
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
      { pecas: ['来年', '、', 'ブラジル', 'に', '行きたい=いきたい<行く', 'です'], pt: 'No ano que vem, quer ir ao Brasil.' },
    ],
    perguntas: [
      { pergunta: 'O que a Yamada já fez?', certa: 'Comeu comida brasileira', erradas: ['Foi ao Brasil', 'Entrou num onsen', 'Foi à praia no Japão'], apoio: 1 },
      { pergunta: 'Quando a Yamada quer ir ao Brasil?', certa: 'No ano que vem', erradas: ['Este ano', 'Na semana que vem', 'Amanhã'], apoio: 3 },
    ],
  },
  'a1-18': {
    titulo: 'A Yamada faltou',
    frases: [
      { pecas: ['今日', '、', 'やまだ', 'さん', 'は', '学校', 'を', '休みました=やすみました<休む'], pt: 'Hoje a Yamada faltou à escola.' },
      { pecas: ['あたま', 'が', 'いたい', 'んです'], pt: 'É que ela está com dor de cabeça.' },
      { pecas: ['おなか', 'も', 'いたい', 'です'], pt: 'A barriga também dói.' },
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

export const LEITURAS_DA_PROVA: Readonly<Record<string, TextoDoSimuladoLinhas>> = { ...DA_PROVA_A1 };
