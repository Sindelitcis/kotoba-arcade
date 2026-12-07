/**
 * Textos do simulado (auditoria dos 5 pilares, 03/12/2026): o simulado do N5 e o do N4 liam a
 * leitura graduada das próprias unidades, que o aluno já tinha lido, ouvido e traduzido. Estes
 * textos não aparecem em nenhuma unidade: o simulado mede leitura de texto novo. Ficam na chave
 * da unidade de revisão do nível e só usam o que o nível ensinou (tests/curso-partes-novas.test.ts).
 * As perguntas são em português, como as de `curso/compreensao.ts`; `apoio` é a frase que responde.
 */
import type { ExemploLinha } from './exemplos';

export interface PerguntaDoSimulado {
  pergunta: string;
  certa: string;
  erradas: readonly [string, string, string];
  apoio: number;
}

export interface TextoDoSimuladoLinhas {
  titulo: string;
  frases: readonly ExemploLinha[];
  perguntas: readonly PerguntaDoSimulado[];
}

export const LEITURAS_DO_SIMULADO: Readonly<Record<string, readonly TextoDoSimuladoLinhas[]>> = {
  'a1-20': [
    {
      titulo: 'O fim de semana',
      frases: [
        { pecas: ['土曜日', 'の', 'あさ', '、', '友だち', 'と', 'こうえん', 'へ', '行きました=いきました<行く'], pt: 'Sábado de manhã, fui ao parque com um amigo.' },
        { pecas: ['こうえん', 'は', '大きくて=おおきくて<大きい', '、', 'きれい', 'でした'], pt: 'O parque era grande e bonito.' },
        { pecas: ['ひるごはん', 'は', 'こうえん', 'の', 'ちかく', 'の', 'みせ', 'で', 'カレー', 'を', '食べました=たべました<食べる'], pt: 'No almoço, comemos curry numa loja perto do parque.' },
        { pecas: ['カレー', 'は', 'すこし', 'からかった<からい', 'です'], pt: 'O curry estava um pouco apimentado.' },
        { pecas: ['午後', '三時=さんじ<三', 'ごろ', 'うち', 'へ', 'かえりました<かえる'], pt: 'Voltei para casa por volta das três da tarde.' },
        { pecas: ['日曜日', 'は', 'うち', 'で', '本', 'を', '読みました=よみました<読む'], pt: 'No domingo, li um livro em casa.' },
      ],
      perguntas: [
        { pergunta: 'Aonde a pessoa foi no sábado?', certa: 'Ao parque', erradas: ['A uma loja de roupas', 'Ao banco', 'À estação'], apoio: 0 },
        { pergunta: 'Como estava o curry?', certa: 'Um pouco apimentado', erradas: ['Muito doce', 'Frio', 'Sem gosto'], apoio: 3 },
        { pergunta: 'O que a pessoa fez no domingo?', certa: 'Leu um livro em casa', erradas: ['Foi ao parque de novo', 'Comeu curry', 'Trabalhou'], apoio: 5 },
      ],
    },
    {
      titulo: 'Recado da Yamada',
      frases: [
        { pecas: ['ラファエル', 'さん', 'へ'], pt: 'Para o Rafael.' },
        { pecas: ['あした', 'は', '十時=じゅうじ<十', 'に', '駅', 'の', '東口', 'で', '会わない=あわない<会う'], fim: '？', pt: 'Amanhã, que tal a gente se encontrar às dez na saída leste da estação?' },
        { pecas: ['えいが', 'は', '十一時=じゅういちじ<十', 'から', '一時', 'まで', 'です'], pt: 'O filme é das onze à uma.' },
        { pecas: ['一時', 'ごろ', 'いっしょに', 'ひるごはん', 'を', '食べない=たべない<食べる'], fim: '？', pt: 'Por volta da uma, que tal almoçar juntos?' },
        { pecas: ['えいがかん', 'の', 'となり', 'の', 'みせ', 'が', 'おいしい', 'よ'], pt: 'O restaurante do lado do cinema é gostoso.' },
        { pecas: ['やまだ', 'より'], pt: 'Da Yamada.' },
      ],
      perguntas: [
        { pergunta: 'Onde os dois vão se encontrar?', certa: 'Na saída leste da estação', erradas: ['Na saída oeste da estação', 'Na frente do cinema', 'Na casa da Yamada'], apoio: 1 },
        { pergunta: 'A que horas o filme termina?', certa: 'À uma', erradas: ['Às dez', 'Às onze', 'Às três'], apoio: 2 },
        { pergunta: 'Onde fica o restaurante?', certa: 'Do lado do cinema', erradas: ['Dentro da estação', 'Perto do parque', 'Na frente da escola'], apoio: 4 },
      ],
    },
    {
      titulo: 'A família do Suzuki',
      frases: [
        { pecas: ['すずき', 'さん', 'の', 'かぞく', 'は', '四人=よにん<人', 'です'], pt: 'A família do Suzuki tem quatro pessoas.' },
        { pecas: ['お父さん', 'は', '会社員', 'です'], pt: 'O pai é funcionário de empresa.' },
        { pecas: ['毎日', '電車', 'で', '会社', 'へ', '行きます=いきます<行く'], pt: 'Todo dia vai à empresa de trem.' },
        { pecas: ['お母さん', 'は', '日本語', 'の', '先生', 'です'], pt: 'A mãe é professora de japonês.' },
        { pecas: ['いもうと', 'さん', 'は', '十五さい=じゅうごさい<五', 'です'], pt: 'A irmã mais nova tem quinze anos.' },
        { pecas: ['日曜日', 'は', 'みんな', 'で', 'ばんごはん', 'を', 'つくります<つくる'], pt: 'No domingo, todos fazem o jantar juntos.' },
      ],
      perguntas: [
        { pergunta: 'Quantas pessoas há na família do Suzuki?', certa: 'Quatro', erradas: ['Três', 'Cinco', 'Seis'], apoio: 0 },
        { pergunta: 'Como o pai vai ao trabalho?', certa: 'De trem', erradas: ['De ônibus', 'De carro', 'A pé'], apoio: 2 },
        { pergunta: 'O que a mãe faz?', certa: 'É professora de japonês', erradas: ['É funcionária de empresa', 'É estudante', 'É médica'], apoio: 3 },
      ],
    },
    {
      titulo: 'Aviso da aula',
      frases: [
        { pecas: ['来週', 'の', '月曜日', 'は', '休み', 'です'], pt: 'Na segunda-feira que vem não tem aula.' },
        { pecas: ['火曜日', 'の', 'じゅぎょう', 'は', '九時', 'から', 'です'], pt: 'A aula de terça é a partir das nove.' },
        { pecas: ['きょうしつ', 'は', '二かい=にかい<かい', 'です'], pt: 'A sala é no segundo andar.' },
        { pecas: ['この', 'たてもの', 'に', 'は', 'エレベーター', 'が', 'ありません<あります'], pt: 'Este prédio não tem elevador.' },
        { pecas: ['かいだん', 'で', '来て=きて<来る', 'ください'], pt: 'Venham pela escada.' },
        { pecas: ['じしょ', 'と', 'ノート', 'を', 'もって<もつ', '来て=きて<来る', 'ください'], pt: 'Tragam dicionário e caderno.' },
      ],
      perguntas: [
        { pergunta: 'Que dia não tem aula?', certa: 'Na segunda que vem', erradas: ['Na terça-feira que vem', 'No sábado', 'Amanhã'], apoio: 0 },
        { pergunta: 'Em que andar fica a sala?', certa: 'No segundo andar', erradas: ['No primeiro andar', 'No terceiro andar', 'No subsolo'], apoio: 2 },
        { pergunta: 'O que é preciso levar?', certa: 'Dicionário e caderno', erradas: ['Livro didático, caneta e borracha', 'Só o caderno', 'Nada'], apoio: 5 },
      ],
    },
    {
      titulo: 'Carta para a família',
      frases: [
        { pecas: ['お父さん', '、', 'お母さん', '、', '元気', 'です', 'か'], fim: '？', pt: 'Pai, mãe, tudo bem?' },
        { pecas: ['わたし', 'は', '毎日', '日本語', 'の', '学校', 'へ', '行って=いって<行く', 'います'], pt: 'Eu vou todo dia à escola de japonês.' },
        { pecas: ['学校', 'は', '駅', 'の', 'ちかく', 'に', 'あります'], pt: 'A escola fica perto da estação.' },
        { pecas: ['クラス', 'に', 'は', '学生', 'が', '十人=じゅうにん<人', 'います'], pt: 'Na turma há dez alunos.' },
        { pecas: ['先生', 'は', 'とても', 'やさしい', 'です'], pt: 'O professor é muito gentil.' },
        { pecas: ['きのう', 'は', '友だち', 'と', '山', 'へ', '行きました=いきました<行く'], pt: 'Ontem fui à montanha com um amigo.' },
        { pecas: ['山', 'の', '上', 'は', 'とても', 'さむかった<さむい', 'です'], pt: 'No alto da montanha estava muito frio.' },
        { pecas: ['来月', '、', 'また', 'てがみ', 'を', '書きます=かきます<書く'], pt: 'No mês que vem escrevo outra carta.' },
      ],
      perguntas: [
        { pergunta: 'Onde fica a escola?', certa: 'Perto da estação', erradas: ['Perto do parque', 'Ao lado do hospital', 'Longe de casa'], apoio: 2 },
        { pergunta: 'Quantos alunos há na turma?', certa: 'Dez', erradas: ['Quatro', 'Cinco', 'Vinte'], apoio: 3 },
        { pergunta: 'Como estava o alto da montanha?', certa: 'Muito frio', erradas: ['Muito quente', 'Cheio de gente', 'Com chuva'], apoio: 6 },
      ],
    },
    {
      titulo: 'A casa nova',
      frases: [
        { pecas: ['わたし', 'は', 'あたらしい', 'アパート', 'に', 'すんでいます'], pt: 'Eu moro num prédio novo.' },
        { pecas: ['アパート', 'は', '駅', 'から', 'ちかくて<ちかい', '、', 'べんり', 'です'], pt: 'O prédio é perto da estação e prático.' },
        { pecas: ['へや', 'は', '二かい=にかい<かい', 'に', 'あります'], pt: 'O apartamento fica no segundo andar.' },
        { pecas: ['へや', 'は', 'あまり', 'ひろく<ひろい', 'ありません<あります'], pt: 'O apartamento não é muito espaçoso.' },
        { pecas: ['でも', '、', 'まど', 'が', '大きくて=おおきくて<大きい', '、', 'あかるい', 'です'], pt: 'Mas a janela é grande, e ele é claro.' },
        { pecas: ['アパート', 'の', '前', 'に', 'コンビニ', 'が', 'あります'], pt: 'Na frente do prédio há uma konbini.' },
        { pecas: ['コンビニ', 'の', 'となり', 'に', 'きっさてん', 'が', 'あります'], pt: 'Ao lado da konbini há um café.' },
        { pecas: ['日曜日', 'は', 'その', 'きっさてん', 'で', 'コーヒー', 'を', '飲みます=のみます<飲む'], pt: 'No domingo, tomo café nesse café.' },
      ],
      perguntas: [
        { pergunta: 'Por que o apartamento é claro?', certa: 'A janela é grande', erradas: ['Fica no segundo andar', 'Tem muitas luzes', 'Fica perto da estação'], apoio: 4 },
        { pergunta: 'O que há na frente do prédio?', certa: 'Uma konbini', erradas: ['Um café', 'Uma estação', 'Um parque'], apoio: 5 },
        { pergunta: 'O que a pessoa faz no domingo?', certa: 'Toma café no café', erradas: ['Vai à estação pegar o trem', 'Lava a roupa na lavanderia', 'Dorme até tarde em casa'], apoio: 7 },
      ],
    },
  ],
  'a2-20': [
    {
      titulo: 'Aviso para os moradores',
      frases: [
        { pecas: ['この', 'アパート', 'に', '住んで=すんで<住む', 'いる', 'みなさん', 'へ'], pt: 'Para todos que moram neste prédio.' },
        { pecas: ['さいきん', '、', 'ガラス', 'を', '月曜日', 'に', '出す=だす<出す', '人', 'が', 'います'], pt: 'Ultimamente, tem gente pondo vidro na segunda.' },
        { pecas: ['ガラス', 'は', '水曜日', '、', 'ダンボール', 'は', '金曜日', 'です'], pt: 'Vidro é na quarta; papelão, na sexta.' },
        { pecas: ['夜', '十時=じゅうじ<十', 'から', '朝', '七時=しちじ<七', 'まで', 'は', '、', 'せんたくき', 'を', '使わないで=つかわないで<使う', 'ください'], pt: 'Das dez da noite às sete da manhã, não usem a máquina de lavar.' },
        { pecas: ['音', 'が', 'となり', 'の', 'へや', 'まで', '聞こえる=きこえる<聞こえる', 'から', 'です'], pt: 'É que o barulho chega até o apartamento do lado.' },
        { pecas: ['自転車', 'は', '入口', 'の', '前', 'に', 'おかないで<おく', 'ください'], pt: 'Não deixem bicicleta na frente da entrada.' },
        { pecas: ['にわ', 'に', 'おいて<おく', 'ください'], pt: 'Deixem no jardim.' },
        { pecas: ['友だち', 'を', 'へや', 'に', 'よぶ', 'とき', 'は', '、', '夜', '十時=じゅうじ<十', 'まで', 'に', 'して<する', 'ください'], pt: 'Quem chamar amigos ao apartamento, que seja até as dez da noite.' },
        { pecas: ['分からない=わからない<分かる', 'こと', 'が', 'あったら<あります', '、', '電話', 'を', 'ください'], pt: 'Se tiverem alguma dúvida, liguem.' },
        { pecas: ['みなさん', '、', 'よろしくおねがいします'], pt: 'Contamos com todos vocês.' },
      ],
      perguntas: [
        { pergunta: 'Qual é o problema que o aviso conta?', certa: 'Gente pondo vidro no dia errado', erradas: ['Gente fazendo festa até de madrugada', 'Bicicletas roubadas na frente do prédio', 'Falta de água'], apoio: 1 },
        { pergunta: 'Por que não se pode usar a máquina de lavar à noite?', certa: 'Porque o barulho chega ao apartamento do lado', erradas: ['Porque gasta muita luz', 'Porque a água acaba', 'Porque a máquina é velha'], apoio: 4 },
        { pergunta: 'Onde se deve deixar a bicicleta?', certa: 'No jardim', erradas: ['Na frente da entrada', 'Dentro do apartamento', 'Na estação'], apoio: 6 },
      ],
    },
    {
      titulo: 'Mensagem do gerente',
      frases: [
        { pecas: ['ラファエル', 'さん', '、', 'おつかれさまです'], pt: 'Rafael, bom trabalho.' },
        { pecas: ['来週', 'の', '仕事', 'の', '時間', 'が', 'かわりました<かわる'], pt: 'O horário de trabalho da semana que vem mudou.' },
        { pecas: ['火曜日', 'は', '三時=さんじ<三', 'から', '八時=はちじ<八', 'まで', 'に', 'なりました<なる'], pt: 'Na terça, passou a ser das três às oito.' },
        { pecas: ['木曜日', 'は', '休み', 'に', 'なりました<なる'], pt: 'A quinta virou folga.' },
        { pecas: ['それで', '、', '土曜日', 'の', '朝', '七時=しちじ<七', 'から', '来られます=こられます<来る', 'か'], fim: '？', pt: 'Então, você consegue vir no sábado às sete da manhã?' },
        { pecas: ['土曜日', 'は', '新しい', '人', 'が', '来る', 'ので', '、', '仕事', 'を', '教えて=おしえて<教える', 'あげて<あげる', 'ください'], pt: 'No sábado vem uma pessoa nova; ensine o serviço a ela, por favor.' },
        { pecas: ['むり', 'な', 'とき', 'は', '、', '明日', 'まで', 'に', '電話', 'して<する', 'ください'], pt: 'Se não der, me ligue até amanhã.' },
        { pecas: ['店長', 'より'], pt: 'Do gerente.' },
      ],
      perguntas: [
        { pergunta: 'O que mudou na quinta-feira?', certa: 'Virou folga', erradas: ['Começa às três', 'Vai até as oito', 'Vem uma pessoa nova'], apoio: 3 },
        { pergunta: 'O que o gerente pede para sábado?', certa: 'Ensinar o serviço a uma pessoa nova', erradas: ['Chegar mais tarde', 'Limpar a loja sozinho', 'Faltar ao trabalho'], apoio: 5 },
        { pergunta: 'Se o Rafael não puder ir, o que deve fazer?', certa: 'Ligar até amanhã', erradas: ['Mandar outra pessoa', 'Ir na quinta', 'Não fazer nada'], apoio: 6 },
      ],
    },
    {
      titulo: 'Um dia no hospital',
      frases: [
        { pecas: ['きのう', 'の', '朝', 'から', 'あたま', 'が', 'いたくて<いたい', '、', 'ねつ', 'も', 'ありました<あります'], pt: 'Desde ontem de manhã, eu estava com dor de cabeça e febre.' },
        { pecas: ['会社', 'を', '休んで=やすんで<休む', '、', '近く', 'の', '病院', 'へ', '行きました=いきました<行く'], pt: 'Faltei ao trabalho e fui a um hospital perto de casa.' },
        { pecas: ['病院', 'は', 'こんで<こむ', 'いて<いる', '、', '長い', 'あいだ', '待ちました=まちました<待つ'], pt: 'O hospital estava cheio, e esperei muito tempo.' },
        { pecas: ['医者', 'に', 'かぜ', 'だ', 'と', '言われました=いわれました<言う'], pt: 'O médico disse que era resfriado.' },
        { pecas: ['薬', 'を', 'もらって<もらう', '、', 'うち', 'へ', '帰りました=かえりました<帰る'], pt: 'Peguei o remédio e voltei para casa.' },
        { pecas: ['薬', 'は', 'ご飯', 'を', '食べた=たべた<食べる', 'あとで', '、', '一日', 'に', '三回=さんかい<一回', '飲みます=のみます<飲む'], pt: 'O remédio, tomo três vezes por dia, depois de comer.' },
        { pecas: ['今日', 'は', 'ねつ', 'も', 'もう', 'ありません<あります'], pt: 'Hoje já não tenho febre.' },
        { pecas: ['少し', '元気', 'に', 'なりました<なる'], pt: 'Melhorei um pouco.' },
        { pecas: ['明日', 'から', 'また', '会社', 'へ', '行く=いく<行く', 'つもり', 'です'], pt: 'Pretendo voltar ao trabalho a partir de amanhã.' },
      ],
      perguntas: [
        { pergunta: 'Por que a pessoa faltou ao trabalho?', certa: 'Estava com dor de cabeça e febre', erradas: ['Tinha uma entrevista de emprego às dez', 'Precisava ir à prefeitura resolver papéis', 'Estava de férias'], apoio: 0 },
        { pergunta: 'Como estava o hospital?', certa: 'Cheio, e ela esperou muito', erradas: ['Vazio, e ela foi atendida logo', 'Fechado', 'Longe de casa'], apoio: 2 },
        { pergunta: 'Quando ela toma o remédio?', certa: 'Três vezes por dia, depois de comer', erradas: ['Uma vez por dia, de manhã', 'Antes de dormir', 'Só quando tem febre'], apoio: 5 },
      ],
    },
    {
      titulo: 'A festa de verão do bairro',
      frases: [
        { pecas: ['八月=はちがつ<八', 'の', '十五日=じゅうごにち<一日', 'と', '十六日=じゅうろくにち<一日', 'に', '、', '駅', 'の', '前', 'の', '公園', 'で', 'おまつり', 'が', 'あります'], pt: 'Nos dias 15 e 16 de agosto, haverá uma festa no parque em frente à estação.' },
        { pecas: ['午後', '四時=よじ<四', 'から', '夜', '九時=くじ<九', 'まで', 'です'], pt: 'É das quatro da tarde às nove da noite.' },
        { pecas: ['いろいろな<いろいろ', '店', 'が', '出て=でて<出る', '、', '食べもの', 'や', '飲みもの', 'を', '売ります=うります<売る'], pt: 'Vai haver várias barracas vendendo comida e bebida.' },
        { pecas: ['雨', 'の', 'とき', 'は', '、', '十七日=じゅうしちにち<一日', 'に', 'なります<なる'], pt: 'Se chover, passa para o dia 17.' },
        { pecas: ['公園', 'に', 'は', 'ちゅうしゃじょう', 'が', 'ありません<あります'], pt: 'O parque não tem estacionamento.' },
        { pecas: ['車', 'で', '来ないで=こないで<来る', 'ください'], pt: 'Não venham de carro.' },
        { pecas: ['駅', 'から', '歩いて=あるいて<歩く', '五分', 'です'], pt: 'Da estação são cinco minutos a pé.' },
        { pecas: ['子ども', 'も', '大人', 'も', '、', 'ぜひ', '来て=きて<来る', 'ください'], pt: 'Crianças e adultos, venham sem falta.' },
      ],
      perguntas: [
        { pergunta: 'Onde vai ser a festa?', certa: 'No parque em frente à estação', erradas: ['Dentro da estação', 'Numa escola', 'Na prefeitura'], apoio: 0 },
        { pergunta: 'O que acontece se chover?', certa: 'A festa passa para o dia 17', erradas: ['A festa é cancelada', 'A festa vai para dentro da estação', 'A festa começa mais cedo'], apoio: 3 },
        { pergunta: 'Por que não se deve ir de carro?', certa: 'O parque não tem estacionamento', erradas: ['A rua do parque vai estar fechada para obras', 'A festa é muito perto', 'É proibido no bairro'], apoio: 4 },
      ],
    },
    {
      titulo: 'Um mês de trabalho',
      frases: [
        { pecas: ['アルバイト', 'を', '始めて=はじめて<始める', 'から', '、', '一か月', 'に', 'なりました<なる'], pt: 'Faz um mês que comecei o bico.' },
        { pecas: ['さいしょ', 'は', '、', 'レジ', 'の', '使い方=つかいかた<使う', 'が', '分からなくて=わからなくて<分かる', '、', 'こまりました<こまる'], pt: 'No começo, eu não sabia usar o caixa e passei aperto.' },
        { pecas: ['でも', '、', '店長', 'が', 'ていねい', 'に', '教えて=おしえて<教える', 'くれました<くれる'], pt: 'Mas o gerente me ensinou com paciência.' },
        { pecas: ['今', 'は', '一人', 'で', 'レジ', 'が', 'できる', 'ように', 'なりました<なる'], pt: 'Agora consigo cuidar do caixa sozinho.' },
        { pecas: ['店', 'に', 'は', 'いろいろな<いろいろ', '国', 'の', 'おきゃくさま', 'が', '来ます=きます<来る'], pt: 'Vêm à loja clientes de vários países.' },
        { pecas: ['先週', 'は', 'おきゃくさま', 'に', 'ありがとう', 'と', '言われて=いわれて<言う', '、', 'うれしかった<うれしい', 'です'], pt: 'Na semana passada, um cliente me agradeceu, e fiquei feliz.' },
        { pecas: ['来月', 'から', 'は', '、', '朝', 'の', '仕事', 'も', 'する', 'こと', 'に', 'なりました<なる'], pt: 'A partir do mês que vem, vou trabalhar de manhã também.' },
        { pecas: ['朝', 'は', '六時=ろくじ<六', 'に', '起きなければ=おきなければ<起きる', 'なりません<なる'], pt: 'De manhã, preciso acordar às seis.' },
        { pecas: ['それで', '、', '夜', 'は', '早く=はやく<早い', 'ねる', 'ように', 'して<する', 'います'], pt: 'Por isso, procuro dormir cedo.' },
      ],
      perguntas: [
        { pergunta: 'O que foi difícil no começo?', certa: 'Usar o caixa', erradas: ['Falar com o gerente', 'Chegar cedo', 'Limpar a loja'], apoio: 1 },
        { pergunta: 'O que muda no mês que vem?', certa: 'Vai trabalhar de manhã também', erradas: ['Vai virar gerente', 'Vai trabalhar só à noite e nos fins de semana', 'Vai mudar para uma loja maior, perto de casa'], apoio: 6 },
        { pergunta: 'A que horas precisa acordar?', certa: 'Às seis', erradas: ['Às sete', 'Às cinco', 'Às oito'], apoio: 7 },
      ],
    },
    {
      titulo: 'Viagem de fim de semana',
      frases: [
        { pecas: ['先週', 'の', '土曜日', 'と', '日曜日', 'に', '、', '友だち', 'と', '二人', 'で', '旅行', 'しました<する'], pt: 'No sábado e no domingo passados, viajei com um amigo, só nós dois.' },
        { pecas: ['朝', '早く=はやく<早い', 'うち', 'を', '出て=でて<出る', '、', '電車', 'で', '三時間=さんじかん<時間', 'かかりました<かかる'], pt: 'Saímos cedo de casa, e o trem levou três horas.' },
        { pecas: ['着いて=ついて<着く', 'すぐに', '、', '有名な=ゆうめいな<有名', '公園', 'へ', '行きました=いきました<行く'], pt: 'Assim que chegamos, fomos a um parque famoso.' },
        { pecas: ['公園', 'は', 'とても', '広くて=ひろくて<広い', '、', '木', 'が', 'たくさん', 'ありました<あります'], pt: 'O parque era muito grande e tinha muitas árvores.' },
        { pecas: ['昼ご飯', 'は', '駅', 'の', '近く', 'の', '店', 'で', 'カレー', 'を', '食べました=たべました<食べる'], pt: 'No almoço, comemos curry numa loja perto da estação.' },
        { pecas: ['夜', 'は', '旅館', 'に', 'とまりました<とまる'], pt: 'À noite, ficamos num ryokan.' },
        { pecas: ['日曜日', 'は', '雨', 'が', 'ふって<ふる', 'いた<いる', 'ので', '、', 'あまり', '外', 'に', '出ません=でません<出る', 'でした'], pt: 'No domingo estava chovendo, então quase não saímos.' },
        { pecas: ['でも', '、', '友だち', 'と', 'いろいろな<いろいろ', '話', 'が', 'できて<できる', '、', '楽しかった=たのしかった<楽しい', 'です'], pt: 'Mas deu para conversar sobre muita coisa com o amigo, e foi divertido.' },
        { pecas: ['また', '行きたい=いきたい<行く', 'と', '思います=おもいます<思う'], pt: 'Acho que quero ir de novo.' },
        { pecas: ['日曜日', 'の', '夜', 'おそく<おそい', 'うち', 'に', '帰りました=かえりました<帰る'], pt: 'No domingo, voltei para casa tarde da noite.' },
        { pecas: ['旅館', 'の', '人', 'は', 'とても', 'やさしかった<やさしい', 'です'], pt: 'O pessoal do ryokan era muito gentil.' },
        { pecas: ['土曜日', 'の', '夜', 'は', '、', '魚', 'と', '野菜', 'の', '料理', 'が', '出ました=でました<出る'], pt: 'No sábado à noite, serviram um prato de peixe e legumes.' },
        { pecas: ['友だち', 'は', '魚', 'が', 'きらい', 'な', 'ので', '、', '肉', 'を', 'たのみました<たのむ'], pt: 'O amigo não gosta de peixe, então pediu carne.' },
        { pecas: ['ご飯', 'を', '食べて=たべて<食べる', 'から', '、', '旅館', 'の', 'おふろ', 'に', '入りました=はいりました<入る'], pt: 'Depois de comer, entramos no ofurô do ryokan.' },
        { pecas: ['おふろ', 'は', '広くて=ひろくて<広い', '、', 'とても', 'きれい', 'でした'], pt: 'O ofurô era espaçoso e muito bonito.' },
        { pecas: ['おふろ', 'から', '出て=でて<出る', '、', '友だち', 'と', 'おそく<おそい', 'まで', '話しました=はなしました<話す'], pt: 'Depois do ofurô, conversei com o amigo até tarde.' },
        { pecas: ['日曜日', 'の', '朝', 'は', '旅館', 'で', '本', 'を', '読んだり=よんだり<読む', '、', 'テレビ', 'を', '見たり=みたり<見る', 'して<する', 'いました<いる'], pt: 'Na manhã de domingo, ficamos no ryokan lendo livro e vendo televisão.' },
        { pecas: ['午後', 'は', '駅', 'の', '近く', 'の', '店', 'で', '、', '家族', 'の', 'おみやげ', 'を', '買いました=かいました<買う'], pt: 'À tarde, compramos lembranças para a família numa loja perto da estação.' },
        { pecas: ['帰り', 'の', '電車', 'で', 'は', '、', '友だち', 'も', 'わたし', 'も', 'すぐに', 'ねて<ねる', 'しまいました<しまう'], pt: 'No trem de volta, o amigo e eu acabamos dormindo logo.' },
        { pecas: ['月曜日', 'は', '仕事', 'でした', 'が', '、', '少し', 'つかれて<つかれる', 'いました<いる'], pt: 'Na segunda-feira tinha trabalho, mas eu estava um pouco cansado.' },
        { pecas: ['今度', 'は', '春', 'に', '、', 'さくら', 'を', '見に=みに<見る', '行く=いく<行く', 'つもり', 'です'], pt: 'Da próxima vez, pretendo ir na primavera para ver as cerejeiras.' },
      ],
      perguntas: [
        { pergunta: 'Quanto tempo levou o trem?', certa: 'Três horas', erradas: ['Uma hora', 'Duas horas', 'Cinco horas'], apoio: 1 },
        { pergunta: 'Onde eles passaram a noite de sábado?', certa: 'Num ryokan', erradas: ['Num hotel', 'Na casa de um amigo', 'No trem'], apoio: 5 },
        { pergunta: 'Por que quase não saíram no domingo?', certa: 'Estava chovendo', erradas: ['Estavam cansados', 'Fazia muito calor', 'O trem atrasou'], apoio: 6 },
        { pergunta: 'Por que o amigo pediu carne?', certa: 'Porque não gosta de peixe', erradas: ['Porque o peixe acabou', 'Porque a carne era mais barata', 'Porque o ryokan só tinha carne'], apoio: 12 },
        { pergunta: 'O que fizeram no domingo à tarde?', certa: 'Compraram lembranças para a família', erradas: ['Foram ao parque de novo', 'Entraram no ofurô', 'Viram as cerejeiras'], apoio: 17 },
      ],
    },
  ],
};

/**
 * Escuta do simulado (segunda rodada dos 5 pilares, 04/12/2026): a escuta usava frases de exemplo que
 * o aluno já tinha estudado. Estas frases não aparecem em nenhuma unidade; vêm antes das estudadas.
 */
export const ESCUTAS_DO_SIMULADO: Readonly<Record<string, readonly ExemploLinha[]>> = {
  'a1-20': [
      { pecas: ['あした', 'の', 'あさ', '、', '駅', 'の', '前', 'で', 'まって<まつ', 'います'], pt: 'Amanhã de manhã, espero na frente da estação.' },
      { pecas: ['この', 'みせ', 'の', 'パン', 'は', '安くて=やすくて<安い', 'おいしい', 'です'], pt: 'O pão desta loja é barato e gostoso.' },
      { pecas: ['きのう', 'は', '雨', 'でした', 'から', '、', 'うち', 'で', '本', 'を', '読みました=よみました<読む'], pt: 'Ontem choveu, então li um livro em casa.' },
      { pecas: ['先生', 'に', 'しつもん', 'が', 'あります'], pt: 'Tenho uma pergunta para o professor.' },
      { pecas: ['ここ', 'で', 'しゃしん', 'を', 'とって<とる', 'も', 'いい', 'です', 'か'], fim: '？', pt: 'Posso tirar foto aqui?' },
      { pecas: ['いもうと', 'は', 'ギター', 'が', 'じょうず', 'です'], pt: 'Minha irmã toca violão bem.' },
      { pecas: ['日曜日', 'に', 'いっしょに', 'えいが', 'を', '見ませんか=みませんか<見る'], fim: '？', pt: 'Vamos ver um filme juntos no domingo?' },
      { pecas: ['この', 'ぼうし', 'は', 'あまり', '大きくない=おおきくない<大きい', 'です'], pt: 'Este boné não é muito grande.' },
      { pecas: ['のど', 'が', 'いたい', 'から', '、', '今日', 'は', '休みます=やすみます<休む'], pt: 'Estou com dor de garganta, então hoje vou faltar.' },
      { pecas: ['駅', 'から', '学校', 'まで', 'バス', 'で', '行きます=いきます<行く'], pt: 'Da estação até a escola, vou de ônibus.' },
      { pecas: ['へや', 'の', '電気', 'を', 'つけて<つける', 'ください'], pt: 'Acenda a luz do quarto, por favor.' },
      { pecas: ['日本', 'の', 'なつ', 'は', 'ブラジル', 'より', 'あつい', 'です', 'か'], fim: '？', pt: 'O verão do Japão é mais quente que o do Brasil?' },
  ],
  'a2-20': [
      { pecas: ['この', '薬', 'は', 'ご飯', 'の', 'あとで', '飲んで=のんで<飲む', 'ください'], pt: 'Tome este remédio depois da refeição.' },
      { pecas: ['電車', 'が', 'おくれて<おくれる', '、', '会社', 'に', 'ちこくしました<ちこくする'], pt: 'O trem atrasou, e cheguei atrasado à empresa.' },
      { pecas: ['ゴミ', 'は', '日曜日', 'に', '出さないで=ださないで<出す', 'ください'], pt: 'Não ponha o lixo no domingo, por favor.' },
      { pecas: ['雨', 'が', 'ふりそう<ふる', 'です', 'から', '、', 'かさ', 'を', '持って=もって<持つ', '行きます=いきます<行く'], pt: 'Parece que vai chover, então vou levar guarda-chuva.' },
      { pecas: ['店長', 'に', '明日', '休んで=やすんで<休む', 'も', 'いい', 'か', '聞いて=きいて<聞く', 'みます<みる'], pt: 'Vou perguntar ao gerente se posso faltar amanhã.' },
      { pecas: ['日本', 'に', '来て=きて<来る', 'から', '、', 'もう', '一年', 'に', 'なります<なる'], pt: 'Já faz um ano que vim ao Japão.' },
      { pecas: ['この', '漢字', 'の', '読み方=よみかた<読む', 'を', '教えて=おしえて<教える', 'くれません<くれる', 'か'], fim: '？', pt: 'Pode me ensinar a leitura deste kanji?' },
      { pecas: ['うち', 'に', '着いたら=ついたら<着く', '、', '電話', 'を', 'ください'], pt: 'Quando chegar em casa, me ligue.' },
      { pecas: ['先週', '、', '友だち', 'に', 'にもつ', 'を', '運んで=はこんで<運ぶ', 'もらいました<もらう'], pt: 'Na semana passada, um amigo carregou minhas coisas para mim.' },
      { pecas: ['明日', 'は', '台風', 'が', '来る=くる<来る', 'かもしれません'], pt: 'Talvez amanhã venha um tufão.' },
      { pecas: ['もっと', '日本語', 'が', '話せる=はなせる<話す', 'ように', 'なりたい<なる', 'です'], pt: 'Quero conseguir falar melhor o japonês.' },
      { pecas: ['この', 'へや', 'で', 'は', 'たばこ', 'を', 'すわないで<すう', 'ください'], pt: 'Não fume nesta sala, por favor.' },
  ],
};
