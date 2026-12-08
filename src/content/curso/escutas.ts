/**
 * Escuta de tarefa e resposta imediata (auditoria de 29/11/2026), no formato do 聴解 do JLPT:
 *
 * - tarefa (課題理解): uma conversa de 6 a 10 falas, só no áudio, e uma pergunta do tipo "o que a
 *   pessoa vai fazer primeiro?". O texto só aparece depois da resposta.
 * - imediatas (そくじおうとう): uma fala só no áudio e três respostas em japonês; a pessoa escolhe a que
 *   cabe. A errada explica por que não serve.
 *
 * Só com o que já foi ensinado até a unidade (tests/curso-partes-novas.test.ts).
 */
import type { FalaDoDialogo, PerguntaDoDialogo } from './dialogos';
import type { ExemploLinha } from './exemplos';

export interface TarefaDeEscuta {
  contexto: string;
  falas: readonly FalaDoDialogo[];
  pergunta: PerguntaDoDialogo;
}

export interface RespostaImediata {
  /** Quem fala e o que diz (só no áudio). */
  quem: string;
  fala: ExemploLinha;
  /** A primeira é a certa (a tela embaralha). */
  respostas: readonly [ExemploLinha, ExemploLinha, ExemploLinha];
  /** Por que a certa é a certa. */
  porque: string;
}

export interface EscutaLinhas {
  tarefa?: TarefaDeEscuta;
  imediatas: readonly RespostaImediata[];
}

export const ESCUTAS: Readonly<Record<string, EscutaLinhas>> = {
  'a2-01': {
    tarefa: {
      contexto: 'A amiga Yamada pergunta ao Rafael sobre as férias de verão. Entre os dois, casual.',
      falas: [
        { quem: 'Yamada', pecas: ['なつ休み', 'は', '何', 'を', 'する'], fim: '？', pt: 'O que você vai fazer nas férias de verão?' },
        { quem: 'Rafael', pecas: ['しま', 'へ', '行こう=いこう<行く', 'と', '思ってる=おもってる<思う'], pt: 'Tô pensando em ir para uma ilha.' },
        { quem: 'Yamada', pecas: ['いい', 'じゃん'], pt: 'Que legal!', nota: 'じゃん: "não é que…!", "né?". Só entre amigos, no casual; nunca com professor, cliente ou chefe.' },
        { quem: 'Yamada', pecas: ['ひこうき', 'の', 'きっぷ', 'は', 'もう', 'よやくした<よやくする'], fim: '？', pt: 'Já reservou a passagem de avião?' },
        { quem: 'Rafael', pecas: ['ううん', '、', 'きのう', 'は', 'ひま', 'じゃなかった', 'から', '、', 'まだ'], pt: 'Não, ontem eu não estava livre, então ainda não.' },
        { quem: 'Rafael', pecas: ['あした', 'ひこうき', 'を', 'よやくして<よやくする', '、', 'それから', 'りょかん', 'を', 'さがす', 'つもり'], pt: 'Amanhã vou reservar o avião e depois procurar uma pousada.' },
        { quem: 'Yamada', pecas: ['しま', 'の', 'けしき', 'は', 'きっと', 'きれい', 'だ', 'よ'], pt: 'A paisagem da ilha com certeza é linda.' },
      ],
      pergunta: { pt: 'O que o Rafael vai fazer primeiro?', certa: 'Reservar a passagem de avião.', erradas: ['Procurar uma pousada.', 'Ir ao aeroporto pegar o avião.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Amigo',
        fala: { pecas: ['いっしょに', 'けんぶつしよう<けんぶつする'], pt: 'Vamos passear juntos!' },
        respostas: [
          { pecas: ['うん', '、', '行こう=いこう<行く'], pt: 'Vamos!' },
          { pecas: ['けんぶつ', 'は', 'たのしかった<たのしい'], pt: 'O passeio foi divertido.' },
          { pecas: ['うん', '、', 'けんぶつした<けんぶつする'], pt: 'É, passeei.' },
        ],
        porque: 'É um convite com a forma de vamos, entre amigos: aceita-se do mesmo jeito, 行こう.',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['出発', 'は', '何時', 'です', 'か'], pt: 'A que horas é a partida?' },
        respostas: [
          { pecas: ['九時', 'の', 'よてい', 'です'], pt: 'Está marcada para as nove.' },
          { pecas: ['空港', 'です'], pt: 'É o aeroporto.' },
          { pecas: ['旅行', 'に', '行きます=いきます<行く'], pt: 'Vou viajar.' },
        ],
        porque: 'A pergunta é a hora; 九時のよていです responde com a hora marcada.',
      },
    ],
  },
  'a2-02': {
    tarefa: {
      contexto: 'Na imobiliária, o Rafael vê dois apartamentos.',
      falas: [
        { quem: 'Corretor', pecas: ['この', 'マンション', 'は', '駅前', 'です'], pt: 'Este prédio fica em frente à estação.' },
        { quem: 'Corretor', pecas: ['やちん', 'は', '八万円=はちまんえん<一万', 'です'], pt: 'O aluguel é oitenta mil ienes.' },
        { quem: 'Rafael', pecas: ['ちょっと', '高すぎます=たかすぎます<高い'], pt: 'É caro demais.' },
        { quem: 'Corretor', pecas: ['この', 'へや', 'は', 'どう', 'です', 'か'], fim: '？', pt: 'E este aqui?' },
        { quem: 'Corretor', pecas: ['駅', 'から', '少し', 'とおい', 'です', 'が', '、', 'やちん', 'は', '五万円=ごまんえん<一万', 'です'], pt: 'É um pouco longe da estação, mas o aluguel é cinquenta mil.' },
        { quem: 'Rafael', pecas: ['ひあたり', 'も', 'いい', 'し', '、', '広い', 'です', 'ね'], pt: 'Pega sol e é espaçoso, né.' },
        { quem: 'Rafael', pecas: ['この', 'へや', 'に', 'します'], pt: 'Fico com este.' },
      ],
      pergunta: { pt: 'Qual apartamento o Rafael escolhe?', certa: 'O de cinquenta mil, longe da estação.', erradas: ['O de oitenta mil, em frente à estação.', 'Nenhum dos dois.'], fala: 6 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['あたらしい', 'へや', 'は', 'どう', 'です', 'か'], fim: '？', pt: 'Que tal o quarto novo?' },
        respostas: [
          { pecas: ['明るくて=あかるくて<明るい', '住みやすい=すみやすい<住む', 'です'], pt: 'É claro e bom de morar.' },
          { pecas: ['駅前', 'に', '住みます=すみます<住む'], pt: 'Vou morar em frente à estação.' },
          { pecas: ['あたらしい', 'へや', 'に', '住みたい=すみたい<住む', 'です'], pt: 'Quero morar num quarto novo.' },
        ],
        porque: 'A pergunta pede uma opinião sobre o quarto: a resposta diz como ele é.',
      },
      {
        quem: 'Corretor',
        fala: { pecas: ['この', 'へや', 'は', 'せまそう<せまい', 'です', 'ね'], pt: 'Este quarto parece apertado, né.' },
        respostas: [
          { pecas: ['ええ', '、', 'でも', 'やちん', 'が', '安い', 'です'], pt: 'É, mas o aluguel é barato.' },
          { pecas: ['いいえ', '、', 'せまい', 'です'], pt: 'Não, é apertado.' },
          { pecas: ['はい', '、', 'せまく<せまい', 'ありません<あります'], pt: 'Sim, não é apertado.' },
        ],
        porque: 'Concorda que parece apertado e mostra o lado bom: ええ、でも…',
      },
    ],
  },
  'a2-03': {
    tarefa: {
      contexto: 'No dia seguinte à mudança, uma colega da escola pergunta como foi.',
      falas: [
        { quem: 'Colega', pecas: ['ひっこし', 'は', 'たいへん', 'でした', 'ね'], pt: 'A mudança foi puxada, né.' },
        { quem: 'Rafael', pecas: ['となり', 'の', '人', 'が', 'かぐ', 'を', '運んで=はこんで<運ぶ', 'くれました<くれる'], pt: 'O vizinho carregou os móveis para mim.' },
        { quem: 'Colega', pecas: ['ダンボール', 'は', 'もう', 'すてました<すてる', 'か'], fim: '？', pt: 'Já jogou fora as caixas?' },
        { quem: 'Rafael', pecas: ['いいえ', '、', 'まだ', 'です'], pt: 'Não, ainda não.' },
        { quem: 'Rafael', pecas: ['今日', 'は', 'となり', 'の', '人', 'に', 'あいさつします<あいさつする'], pt: 'Hoje vou cumprimentar o vizinho.' },
        { quem: 'Rafael', pecas: ['ダンボール', 'は', 'その', 'あとで', 'すてます<すてる'], pt: 'As caixas eu jogo fora depois.' },
        { quem: 'Colega', pecas: ['おかし', 'を', '持っていって=もっていって<持っていく', 'ください'], pt: 'Leve um docinho.' },
      ],
      pergunta: { pt: 'O que o Rafael vai fazer primeiro?', certa: 'Cumprimentar o vizinho.', erradas: ['Jogar fora as caixas.', 'Carregar os móveis com o Tanaka.'], fala: 4 },
    },
    imediatas: [
      {
        quem: 'Vizinho',
        fala: { pecas: ['にもつ', 'を', '持ちましょう=もちましょう<持つ', 'か'], fim: '？', pt: 'Quer que eu leve a bagagem?' },
        respostas: [
          { pecas: ['すみません', '、', 'ありがとうございます'], pt: 'Desculpe o incômodo, obrigado.' },
          { pecas: ['はい', '、', '持ちました=もちました<持つ'], pt: 'Sim, levei.' },
          { pecas: ['いいえ', '、', '持ちません=もちません<持つ'], pt: 'Não, não levo.' },
        ],
        porque: '持ちましょうか é uma oferta de ajuda: aceita-se agradecendo.',
      },
      {
        quem: 'Amiga',
        fala: { pecas: ['その', 'かさ', '、', 'だれ', 'に', 'もらった<もらう', 'の'], fim: '？', pt: 'De quem você ganhou esse guarda-chuva?' },
        respostas: [
          { pecas: ['母', 'が', 'くれた<くれる'], pt: 'Minha mãe me deu.' },
          { pecas: ['母', 'に', 'あげた<あげる'], pt: 'Dei para minha mãe.' },
          { pecas: ['かさ', 'を', '貸した=かした<貸す'], pt: 'Emprestei o guarda-chuva.' },
        ],
        porque: 'A pergunta é de quem você ganhou: quem deu para mim vem com くれる.',
      },
    ],
  },
  'a2-04': {
    tarefa: {
      contexto: 'Na prefeitura, o Rafael vai fazer o registro de endereço.',
      falas: [
        { quem: 'Rafael', pecas: ['すみません', '、', 'じゅうしょ', 'の', 'とどけ', 'は', 'どこ', 'です', 'か'], fim: '？', pt: 'Com licença, onde é o registro de endereço?' },
        { quem: 'Funcionária', pecas: ['あそこ', 'の', 'まどぐち', 'です'], pt: 'É naquele guichê.' },
        { quem: 'Funcionária', pecas: ['ざいりゅうカード', 'は', 'お持ち=おもち<持つ', 'です', 'か'], fim: '？', pt: 'O senhor está com o cartão de residente?' },
        { quem: 'Rafael', pecas: ['はい', '、', 'これ', 'です'], pt: 'Sim, aqui está.' },
        { quem: 'Funcionária', pecas: ['こちら', 'の', '紙', 'に', 'じゅうしょ', 'と', '名前', 'を', '書いて=かいて<書く', 'ください'], pt: 'Escreva o endereço e o nome neste papel.' },
        { quem: 'Rafael', pecas: ['名前', 'は', 'カタカナ', 'で', '書いても=かいても<書く', 'いい', 'です', 'か'], fim: '？', pt: 'Posso escrever o nome em katakana?' },
        { quem: 'Funcionária', pecas: ['はい', '、', 'いい', 'です', 'よ'], pt: 'Pode, sim.' },
        { quem: 'Funcionária', pecas: ['書いて=かいて<書く', 'から', '、', 'もう一度', 'ここ', 'へ', '来て=きて<来る', 'ください'], pt: 'Depois de escrever, volte aqui.' },
      ],
      pergunta: { pt: 'O que o Rafael tem de fazer agora?', certa: 'Preencher o papel com endereço e nome.', erradas: ['Ir a outro guichê no andar de cima e esperar.', 'Mostrar o passaporte.'], fala: 4 },
    },
    imediatas: [
      {
        quem: 'Funcionária',
        fala: { pecas: ['日本語', 'が', '読めます=よめます<読む', 'か'], fim: '？', pt: 'Você consegue ler japonês?' },
        respostas: [
          { pecas: ['少し', '読めます=よめます<読む'], pt: 'Consigo ler um pouco.' },
          { pecas: ['はい', '、', '読みました=よみました<読む'], pt: 'Sim, li.' },
          { pecas: ['日本語', 'を', '読んで=よんで<読む', 'ください'], pt: 'Leia japonês, por favor.' },
        ],
        porque: 'A pergunta é se você consegue: responde-se com o potencial, 読めます.',
      },
      {
        quem: 'Funcionária',
        fala: { pecas: ['ここ', 'に', 'サイン', 'を', 'して<する', 'ください'], pt: 'Assine aqui, por favor.' },
        respostas: [
          { pecas: ['はい', '、', '分かりました=わかりました<分かる'], pt: 'Certo, entendi.' },
          { pecas: ['はい', '、', 'サイン', 'を', 'しました<する'], pt: 'Sim, assinei.' },
          { pecas: ['サイン', 'を', 'して<する', 'ください'], pt: 'Assine, por favor.' },
        ],
        porque: 'É um pedido: a resposta natural é aceitar, はい、分かりました.',
      },
    ],
  },
  'a2-05': {
    tarefa: {
      contexto: 'No correio, o Rafael quer mandar um pacote para o Brasil.',
      falas: [
        { quem: 'Rafael', pecas: ['この', 'こづつみ', 'を', 'ブラジル', 'に', '送りたい=おくりたい<送る', 'んです'], pt: 'Queria mandar este pacote para o Brasil.' },
        { quem: 'Atendente', pecas: ['ひこうき', 'なら', '、', '一週間', 'で', 'とどきます<とどく'], pt: 'De avião, chega em uma semana.' },
        { quem: 'Atendente', pecas: ['でも', '、', 'りょうきん', 'は', '少し', '高く=たかく<高い', 'なります<なる'], pt: 'Mas a tarifa fica um pouco mais cara.' },
        { quem: 'Rafael', pecas: ['いくら', 'です', 'か'], fim: '？', pt: 'Quanto é?' },
        { quem: 'Atendente', pecas: ['三千円=さんぜんえん<千', 'です'], pt: 'São três mil ienes.' },
        { quem: 'Rafael', pecas: ['お金', 'を', 'おろして<おろす', 'から', '、', 'また', '来ます=きます<来る'], pt: 'Vou sacar dinheiro e volto.' },
        { quem: 'Atendente', pecas: ['銀行', 'は', 'となり', 'です', 'よ'], pt: 'O banco é aqui do lado.' },
        { quem: 'Atendente', pecas: ['五時=ごじ<五', 'まで', 'に', '来たら=きたら<来る', '、', 'だいじょうぶ', 'です'], pt: 'Se voltar até as cinco, tudo bem.' },
      ],
      pergunta: { pt: 'O que o Rafael vai fazer agora?', certa: 'Sacar dinheiro no banco.', erradas: ['Mandar o pacote de navio.', 'Voltar amanhã.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['切手', 'が', 'ほしい', 'んです', 'が'], pt: 'Eu queria uns selos...' },
        respostas: [
          { pecas: ['切手', 'なら', '、', 'あそこ', 'の', 'まどぐち', 'です', 'よ'], pt: 'Se é selo, é naquele guichê.' },
          { pecas: ['切手', 'を', 'あげました<あげる'], pt: 'Dei os selos.' },
          { pecas: ['友だち', 'から', '切手', 'を', 'たくさん', 'もらいました<もらう'], pt: 'Ganhei muitos selos de um amigo.' },
        ],
        porque: 'なら pega o assunto que a pessoa trouxe (selo) e responde a partir dele.',
      },
      {
        quem: 'Funcionária do banco',
        fala: { pecas: ['あんしょうばんごう', 'を', 'わすれたら<わすれる', '、', 'まどぐち', 'へ', '来て=きて<来る', 'ください'], pt: 'Se esquecer a senha, venha ao guichê.' },
        respostas: [
          { pecas: ['はい', '、', '分かりました=わかりました<分かる'], pt: 'Certo, entendi.' },
          { pecas: ['あんしょうばんごう', 'を', 'わすれましょう<わすれる'], pt: 'Vamos esquecer a senha.' },
          { pecas: ['はい', '、', 'わすれました<わすれる'], pt: 'Sim, esqueci.' },
        ],
        porque: 'É uma instrução para o caso de esquecer a senha: responde-se que entendeu.',
      },
    ],
  },
  'a2-06': {
    tarefa: {
      contexto: 'Na loja de roupas, o Rafael quer trocar uma camisa.',
      falas: [
        { quem: 'Rafael', pecas: ['すみません', '、', 'きのう', 'この', 'シャツ', 'を', '買いました=かいました<買う'], pt: 'Com licença, comprei esta camisa ontem.' },
        { quem: 'Rafael', pecas: ['でも', '、', 'きつい', 'ので', '、', 'こうかんしたい<こうかんする', 'んです'], pt: 'Mas está apertada, então queria trocar.' },
        { quem: 'Vendedora', pecas: ['レシート', 'は', 'お持ち=おもち<持つ', 'です', 'か'], fim: '？', pt: 'Está com a nota fiscal?' },
        { quem: 'Rafael', pecas: ['はい', '、', 'これ', 'です'], pt: 'Sim, aqui está.' },
        { quem: 'Vendedora', pecas: ['大きい', 'サイズ', 'は', '一つ', 'しか', 'ありません<あります', 'が', '、', 'いい', 'です', 'か'], fim: '？', pt: 'Do tamanho maior só tem uma, tudo bem?' },
        { quem: 'Rafael', pecas: ['はい', '、', 'しちゃくしつ', 'は', 'どこ', 'です', 'か'], fim: '？', pt: 'Tudo bem. Onde é o provador?' },
        { quem: 'Vendedora', pecas: ['あの', 'ドア', 'を', '開けたら=あけたら<開ける', '、', '右', 'に', 'あります'], pt: 'Abrindo aquela porta, fica à direita.' },
      ],
      pergunta: { pt: 'Para onde o Rafael vai agora?', certa: 'Para o provador.', erradas: ['Para o caixa, pegar o dinheiro de volta.', 'Para outra loja.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Vendedora',
        fala: { pecas: ['げんきん', 'しか', '使えません=つかえません<使う'], pt: 'Só aceitamos dinheiro vivo.' },
        respostas: [
          { pecas: ['カード', 'は', 'だめ', 'です', 'か'], fim: '？', pt: 'Cartão não dá?' },
          { pecas: ['げんきん', 'を', '使いました=つかいました<使う'], pt: 'Usei dinheiro vivo.' },
          { pecas: ['はい', '、', 'カード', 'を', '使います=つかいます<使う'], pt: 'Certo, vou usar o cartão.' },
        ],
        porque: 'しか…ません diz que só o dinheiro vivo serve: o natural é confirmar se o cartão não dá mesmo.',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['新しい', 'のに', '、', 'もう', 'こわれました<こわれる'], pt: 'É novo e já quebrou!' },
        respostas: [
          { pecas: ['店', 'で', 'こうかんして<こうかんする', 'もらいましょう<もらう'], pt: 'Vamos pedir para trocar na loja.' },
          { pecas: ['ほんとう', 'です', 'か', '、', 'それ', 'は', 'とても', 'よかった<いい', 'です', 'ね'], pt: 'Sério? Que ótimo, hein.' },
          { pecas: ['もう', '買いました=かいました<買う'], pt: 'Já comprei.' },
        ],
        porque: 'のに traz a queixa: uma coisa nova quebrou. A resposta útil propõe a troca.',
      },
    ],
  },
  'a2-07': {
    tarefa: {
      contexto: 'O bico na loja paga pouco, e o Rafael liga para a konbini em frente à estação, que procura funcionário.',
      falas: [
        { quem: 'Gerente', pecas: ['はい', '、', '駅前', 'の', 'コンビニ', 'です'], pt: 'Konbini da estação, pois não.', nota: 'Quem atende fala primeiro e diz o nome do lugar: はい、〇〇です.' },
        { quem: 'Rafael', pecas: ['すみません', '、', 'ラファエル', 'です'], pt: 'Com licença, aqui é o Rafael.', nota: 'Quem liga diz o nome logo no começo, porque do outro lado ainda não sabem quem é. Aqui a loja já atendeu com o nome dela, então não precisa de もしもし.' },
        { quem: 'Rafael', pecas: ['アルバイト', 'の', 'ぼしゅう', 'を', '見て=みて<見る', '、', '電話', 'しました<する'], pt: 'Vi o anúncio da vaga e liguei.' },
        { quem: 'Gerente', pecas: ['シフト', 'は', 'あさ', 'です', 'が', '、', 'だいじょうぶ', 'です', 'か'], fim: '？', pt: 'O turno é de manhã, tudo bem?' },
        { quem: 'Rafael', pecas: ['はい', '、', '午後', 'は', '日本語', 'を', 'べんきょうして<べんきょうする', 'います'], pt: 'Tudo, à tarde eu estudo japonês.' },
        { quem: 'Gerente', pecas: ['明日', 'の', '三時=さんじ<三', 'に', 'めんせつ', 'に', '来て=きて<来る', 'もらえます<もらう', 'か'], fim: '？', pt: 'Pode vir para a entrevista amanhã às três?' },
        { quem: 'Rafael', pecas: ['はい', '、', 'だいじょうぶ', 'です'], pt: 'Sim, posso.' },
        { quem: 'Gerente', pecas: ['りれきしょ', 'を', 'わすれない<わすれる', 'ように', '持ってきて=もってきて<持ってくる', 'ください'], pt: 'Não esqueça de trazer o currículo.' },
        { quem: 'Rafael', pecas: ['はい', '、', '分かりました=わかりました<分かる'], pt: 'Certo, entendi.' },
      ],
      pergunta: { pt: 'O que o Rafael precisa levar amanhã?', certa: 'O currículo.', erradas: ['O passe de trem.', 'O uniforme.'], fala: 7 },
    },
    imediatas: [
      {
        quem: 'Gerente',
        fala: { pecas: ['どうして', 'ここ', 'で', '働きたい=はたらきたい<働く', 'んです', 'か'], fim: '？', pt: 'Por que você quer trabalhar aqui?' },
        respostas: [
          { pecas: ['日本語', 'の', 'れんしゅう', 'の', 'ため', 'です'], pt: 'É para treinar o japonês.' },
          { pecas: ['きょねん', 'の', '三月=さんがつ<三', 'まで', 'ここ', 'で', '働きました=はたらきました<働く'], pt: 'Trabalhei aqui até março do ano passado.' },
          { pecas: ['はい', '、', '働きます=はたらきます<働く'], pt: 'Sim, vou trabalhar.' },
        ],
        porque: 'どうして pergunta o motivo; 〜ためです responde com o objetivo.',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['来月', 'から', '工場', 'で', '働く', 'こと', 'に', 'なりました'], pt: 'Ficou decidido: a partir do mês que vem, vou trabalhar na fábrica.' },
        respostas: [
          { pecas: ['よかった<いい', 'です', 'ね'], pt: 'Que bom!' },
          { pecas: ['工場', 'で', '働いて=はたらいて<働く', 'ください'], pt: 'Trabalhe na fábrica.' },
          { pecas: ['来月', 'は', 'ひま', 'です'], pt: 'Mês que vem estou livre.' },
        ],
        porque: 'É uma notícia boa para a pessoa: o natural é se alegrar com ela, よかったですね.',
      },
    ],
  },
  'a2-08': {
    tarefa: {
      contexto: 'O Rafael também tentou uma vaga num hotel e telefona para lá antes da entrevista. A recepcionista atende.',
      falas: [
        { quem: 'Recepcionista', pecas: ['はい', '、', 'ホテル', 'みどり', 'で', 'ございます'], pt: 'Hotel Midori, pois não.' },
        { quem: 'Rafael', pecas: ['私=わたくし', '、', 'ラファエル', 'と', 'もうします<もうす', 'が'], pt: 'Aqui é o Rafael.', nota: 'Num telefonema formal, depois que atendem, vai direto ao nome: 私（わたくし）、〜と申しますが. わたくし é o 私 da fala bem formal. O が no fim deixa a frase aberta, como quem pede licença para continuar.' },
        { quem: 'Rafael', pecas: ['すずき', 'ぶちょう', 'は', 'いらっしゃいます<いらっしゃる', 'か'], fim: '？', pt: 'A senhora Suzuki, a chefe de departamento, está?' },
        { quem: 'Recepcionista', pecas: ['もうしわけありません', '、', 'すずき', 'は', '今', '出かけて=でかけて<出かける', 'おります<おる'], pt: 'Sinto muito, a Suzuki saiu agora.', nota: 'Para quem é de fora, a recepcionista fala da própria chefe sem o título (すずき, não すずきぶちょう) e com humildade: おります, e não いらっしゃいます.' },
        { quem: 'Recepcionista', pecas: ['三時=さんじ<三', 'に', 'は', 'かえって<かえる', 'まいります<まいる'], pt: 'Às três ela volta.', nota: 'かえってまいります: o かえります humilde, porque a chefe é da casa.' },
        { quem: 'Rafael', pecas: ['また', '三時=さんじ<三', 'に', '電話', 'いたします<いたす'], pt: 'Ligo de novo às três.' },
        { quem: 'Rafael', pecas: ['しつれいします'], pt: 'Com licença.', nota: 'No telefone formal, しつれいします também é o tchau: diz-se antes de desligar.' },
      ],
      pergunta: { pt: 'Quando o Rafael vai ligar de novo?', certa: 'Às três.', erradas: ['Agora mesmo.', 'Amanhã de manhã.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Cliente',
        fala: { pecas: ['トイレ', 'は', 'どこ', 'です', 'か'], fim: '？', pt: 'Onde é o banheiro?' },
        respostas: [
          { pecas: ['あちら', 'でございます'], pt: 'Fica ali, senhor.' },
          { pecas: ['トイレ', 'に', 'まいります<まいる'], pt: 'Vou ao banheiro.' },
          { pecas: ['どこ', 'でございます', 'か'], pt: 'Onde fica, senhor?' },
        ],
        porque: 'No atendimento, a resposta vem com でございます: あちらでございます.',
      },
      {
        quem: 'Visitante',
        fala: { pecas: ['ぶちょう', 'は', 'いらっしゃいます<いらっしゃる', 'か'], fim: '？', pt: 'O chefe está?' },
        respostas: [
          { pecas: ['しょうしょう', 'おまち<まつ', 'ください'], pt: 'Aguarde um instante, por favor.' },
          { pecas: ['ぶちょう', 'に', 'まいります<まいる'], pt: 'Vou até o chefe.' },
          { pecas: ['いいえ', '、', 'わたし', 'は', 'いらっしゃいません<いらっしゃる'], pt: 'Não, eu não estou.' },
        ],
        porque: 'Antes de chamar o chefe, a recepção pede que a pessoa espere com a frase fixa do atendimento: しょうしょうおまちください. いらっしゃる nunca vai para você mesmo.',
      },
    ],
  },
  'a2-09': {
    tarefa: {
      contexto: 'No primeiro dia na konbini, a senpai explica a manhã ao Rafael.',
      falas: [
        { quem: 'Senpai', pecas: ['九時', 'に', 'パン', 'が', 'とどきます<とどく'], pt: 'Às nove chegam os pães.' },
        { quem: 'Senpai', pecas: ['その', 'まえに', '、', 'この', 'たな', 'を', 'かたづけて<かたづける', 'おいて<おく', 'ください'], pt: 'Antes disso, deixe esta prateleira arrumada.' },
        { quem: 'Rafael', pecas: ['はい', '、', '分かりました=わかりました<分かる'], pt: 'Certo, entendi.' },
        { quem: 'Rafael', pecas: ['すみません', '、', 'そうじ', 'の', 'どうぐ', 'が', 'どこ', 'に', 'ある<あります', 'か', '、', 'おしえて<おしえる', 'くれません<くれる', 'か'], fim: '？', pt: 'Com licença, pode me dizer onde ficam as coisas de limpeza?' },
        { quem: 'Senpai', pecas: ['レジ', 'の', '後ろ', 'です'], pt: 'Atrás do caixa.' },
        { quem: 'Rafael', pecas: ['レジ', 'も', 'わたし', 'に', 'やらせて<やる', 'ください'], pt: 'Me deixe fazer o caixa também.' },
        { quem: 'Senpai', pecas: ['レジ', 'は', '明日', 'から', 'です'], pt: 'O caixa é a partir de amanhã.' },
        { quem: 'Senpai', pecas: ['パン', 'が', 'とどいたら<とどく', '、', 'たな', 'に', 'ならべて<ならべる', 'ください'], pt: 'Quando os pães chegarem, ponha na prateleira.' },
      ],
      pergunta: { pt: 'O que o Rafael deve fazer antes das nove?', certa: 'Arrumar a prateleira.', erradas: ['Pôr os pães na prateleira.', 'Trabalhar no caixa.'], fala: 1 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['おつかれさまです'], pt: 'Bom trabalho.' },
        respostas: [
          { pecas: ['おつかれさまです'], pt: 'Bom trabalho.' },
          { pecas: ['いただきます'], pt: '(antes de comer)' },
          { pecas: ['はじめまして'], pt: 'Muito prazer.' },
        ],
        porque: 'Entre colegas, おつかれさまです se responde com a mesma frase.',
      },
      {
        quem: 'Senpai',
        fala: { pecas: ['レジ', 'は', 'もう', '使えます=つかえます<使う', 'か'], fim: '？', pt: 'Já consegue mexer no caixa?' },
        respostas: [
          { pecas: ['すみません', '、', 'まだ', 'です'], pt: 'Desculpe, ainda não.' },
          { pecas: ['はい', '、', '使って=つかって<使う', 'しまいました<しまう'], pt: 'Sim, acabei usando sem querer.' },
          { pecas: ['レジ', 'は', 'あちら', 'です'], pt: 'O caixa é ali.' },
        ],
        porque: 'Ainda não consegue: すみません、まだです. Com てしまう viria a ideia de sem querer, que não cabe aqui.',
      },
    ],
  },
  'a2-10': {
    tarefa: {
      contexto: 'Na fábrica, o chefe explica as regras de segurança.',
      falas: [
        { quem: 'Chefe', pecas: ['工場', 'に', '入る', 'まえに', '、', 'かならず', 'てぶくろ', 'を', 'して<する', 'ください'], pt: 'Antes de entrar na fábrica, ponha as luvas sem falta.' },
        { quem: 'Chefe', pecas: ['マスク', 'も', 'しなければ<する', 'なりません<なる'], pt: 'A máscara também é obrigatória.' },
        { quem: 'Rafael', pecas: ['せいふく', 'も', '着なければ=きなければ<着る', 'なりません<なる', 'か'], fim: '？', pt: 'O uniforme também é obrigatório?' },
        { quem: 'Chefe', pecas: ['いいえ', '、', '今日', 'は', 'きなくても<きる', 'いい', 'です'], pt: 'Não, hoje não precisa.' },
        { quem: 'Chefe', pecas: ['きかい', 'が', '止まったら=とまったら<止まる', '、', 'さわらないで<さわる', 'ください'], pt: 'Se a máquina parar, não toque nela.' },
        { quem: 'Chefe', pecas: ['わたし', 'に', 'ほうこくして<ほうこくする', 'ください'], pt: 'E me avise.' },
        { quem: 'Rafael', pecas: ['はい', '、', '分かりました=わかりました<分かる'], pt: 'Certo, entendi.' },
      ],
      pergunta: { pt: 'O que fazer se a máquina parar?', certa: 'Não tocar e avisar o chefe.', erradas: ['Desligar a máquina e ligar de novo.', 'Tirar as luvas.'], fala: 4 },
    },
    imediatas: [
      {
        quem: 'Chefe',
        fala: { pecas: ['ここ', 'は', 'きんえん', 'です', 'よ'], pt: 'Aqui é proibido fumar.' },
        respostas: [
          { pecas: ['すみません', '、', '知りませんでした=しりませんでした<知る'], pt: 'Desculpe, eu não sabia.' },
          { pecas: ['ここ', 'で', 'すっても<すう', 'いい', 'です', 'か'], fim: '？', pt: 'Posso fumar aqui?' },
          { pecas: ['きんえん', 'は', 'どこ', 'です', 'か'], pt: 'Onde é o proibido fumar?' },
        ],
        porque: 'É o aviso de uma regra: o certo é pedir desculpa, すみません、知りませんでした.',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['明日', 'は', '早く=はやく<早い', '来なくても=こなくても<来る', 'いい', 'です', 'よ'], pt: 'Amanhã não precisa vir cedo.' },
        respostas: [
          { pecas: ['ほんとう', 'です', 'か'], fim: '？', pt: 'Sério?' },
          { pecas: ['早く=はやく<早い', '来ました=きました<来る'], pt: 'Vim cedo.' },
          { pecas: ['はい', '、', '来なければ=こなければ<来る', 'なりません<なる'], pt: 'Sim, tenho de vir.' },
        ],
        porque: 'A pessoa diz que não precisa vir cedo; a reação natural é a surpresa, ほんとうですか.',
      },
    ],
  },
  'a2-11': {
    tarefa: {
      contexto: 'Na recepção do hospital.',
      falas: [
        { quem: 'Recepcionista', pecas: ['今日', 'は', 'どう', 'しました<する', 'か'], fim: '？', pt: 'O que houve hoje?' },
        { quem: 'Rafael', pecas: ['きのう', 'から', 'せき', 'が', '出て=でて<出る', '、', 'ねつ', 'も', 'あります'], pt: 'Desde ontem estou com tosse, e tenho febre também.' },
        { quem: 'Rafael', pecas: ['インフルエンザ', 'かもしれません'], pt: 'Pode ser gripe.' },
        { quem: 'Recepcionista', pecas: ['ほけんしょう', 'は', 'お持ち=おもち<持つ', 'です', 'か'], fim: '？', pt: 'O senhor tem a carteirinha do seguro?' },
        { quem: 'Rafael', pecas: ['はい', '、', 'これ', 'です'], pt: 'Sim, aqui está.' },
        { quem: 'Recepcionista', pecas: ['しんさつ', 'の', 'まえに', '、', 'こちら', 'の', '紙', 'に', 'お書き=おかき<書く', 'ください'], pt: 'Antes da consulta, preencha este papel.' },
        { quem: 'Recepcionista', pecas: ['書いたら=かいたら<書く', '、', 'あちら', 'で', 'お待ち=おまち<待つ', 'ください'], pt: 'Depois de preencher, aguarde ali.' },
      ],
      pergunta: { pt: 'O que o Rafael deve fazer antes da consulta?', certa: 'Preencher um papel.', erradas: ['Tomar uma injeção.', 'Ir à farmácia.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['ねむそう<ねむい', 'です', 'ね'], pt: 'Você parece estar com sono.' },
        respostas: [
          { pecas: ['ええ', '、', 'ゆうべ', 'おそく<おそい', 'ねました<ねる'], pt: 'É, ontem dormi tarde.' },
          { pecas: ['いいえ', '、', 'ねむい', 'です'], pt: 'Não, estou com sono.' },
          { pecas: ['はい', '、', 'ねて<ねる', 'ください'], pt: 'Sim, durma.' },
        ],
        porque: 'A amiga acha que você está com sono: confirma-se e diz o motivo.',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['やまだ', 'さん', 'は', '今日', '休み', 'らしい', 'です', 'よ'], pt: 'Parece que a Yamada não vem hoje.' },
        respostas: [
          { pecas: ['かぜ', 'でしょう', 'か'], fim: '？', pt: 'Será que é resfriado?' },
          { pecas: ['やまだ', 'さん', 'は', '来ました=きました<来る', 'よ'], pt: 'A Yamada veio, sim.' },
          { pecas: ['はい', '、', '休みました=やすみました<休む'], pt: 'Sim, eu faltei.' },
        ],
        porque: 'らしい traz algo que se ouviu dizer; o natural é imaginar o motivo.',
      },
    ],
  },
  'a2-12': {
    tarefa: {
      contexto: 'A amiga Yamada ensina o Rafael a fazer missoshiru, no casual.',
      falas: [
        { quem: 'Yamada', pecas: ['まず', 'なべ', 'で', 'ゆ', 'を', 'わかして<わかす', 'ね'], pt: 'Primeiro, ferve água na panela.' },
        { quem: 'Yamada', pecas: ['ゆ', 'が', 'わいたら<わく', '、', '野菜', 'を', '入れる'], pt: 'Quando a água ferver, põe as verduras.' },
        { quem: 'Rafael', pecas: ['みそ', 'は', 'いつ', '入れる'], fim: '？', pt: 'E o missô, quando eu ponho?' },
        { quem: 'Yamada', pecas: ['野菜', 'が', 'やわらかく<やわらかい', 'なって<なる', 'から', 'だ', 'よ'], pt: 'Depois que as verduras ficarem macias.' },
        { quem: 'Yamada', pecas: ['みそ', 'を', '入れたら=いれたら<入れる', '、', 'わかさないで<わかす', 'ね'], pt: 'Depois de pôr o missô, não deixa ferver.' },
        { quem: 'Rafael', pecas: ['ちょっと', '味', 'を', '見ても=みても<見る', 'いい'], fim: '？', pt: 'Posso provar um pouco?' },
        { quem: 'Yamada', pecas: ['いい', 'よ'], pt: 'Pode.' },
        { quem: 'Rafael', pecas: ['おいしい', 'ね'], pt: 'Tá gostoso.' },
      ],
      pergunta: { pt: 'Quando se põe o missô?', certa: 'Depois que as verduras ficam macias.', erradas: ['Antes de ferver a água, junto com o sal.', 'Junto com as verduras.'], fala: 3 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['この', 'ケーキ', '、', '食べて=たべて<食べる', 'みて<みる', 'ください'], pt: 'Prove este bolo.' },
        respostas: [
          { pecas: ['いただきます'], pt: 'Obrigado, vou provar.' },
          { pecas: ['ごちそうさまでした'], pt: '(depois de comer)' },
          { pecas: ['ケーキ', 'を', '作って=つくって<作る', 'ください'], pt: 'Faça um bolo.' },
        ],
        porque: 'Antes de provar o que oferecem, diz-se いただきます.',
      },
      {
        quem: 'Mãe',
        fala: { pecas: ['テレビ', 'を', '見ながら=みながら<見る', '食べないで=たべないで<食べる'], pt: 'Não come vendo TV.', nota: 'Mãe e filho falam no casual: 食べないで, sem ください.' },
        respostas: [
          { pecas: ['うん', '、', '分かった=わかった<分かる'], pt: 'Tá, entendi.' },
          { pecas: ['テレビ', 'を', '見た=みた<見る'], pt: 'Vi TV.' },
          { pecas: ['うん', '、', '食べよう=たべよう<食べる'], pt: 'Tá, vamos comer.' },
        ],
        porque: 'É uma bronca da mãe: o natural é aceitar, no mesmo casual dela.',
      },
    ],
  },
  'a2-13': {
    tarefa: {
      contexto: 'Depois do passeio, o Rafael e a amiga Yamada jantam num restaurante. O atendente fala no tom da loja com os clientes, e curto com a cozinha.',
      falas: [
        { quem: 'Atendente', pecas: ['いらっしゃいませ<いらっしゃる', '、', 'なんめいさま', 'です', 'か'], fim: '？', pt: 'Bem-vindos. Quantas pessoas?' },
        { quem: 'Rafael', pecas: ['二人=ふたり', 'です'], pt: 'Duas.' },
        { quem: 'Atendente', pecas: ['こちら', 'へ', 'どうぞ'], pt: 'Por aqui, por favor.' },
        { quem: 'Atendente', pecas: ['ごちゅうもん', 'は', 'おきまり', 'です', 'か'], fim: '？', pt: 'Já decidiram o pedido?' },
        { quem: 'Rafael', pecas: ['カレー', 'を', '二つ', 'おねがいします'], pt: 'Dois curries, por favor.' },
        { quem: 'Atendente', pecas: ['かしこまりました'], pt: 'Pois não.' },
        { quem: 'Atendente', pecas: ['カレー', '二つ', 'おねがいします'], pt: 'Dois curries! (para a cozinha)', nota: 'Entre a equipe, o pedido vai para a cozinha numa frase curta, sem o tom da loja. Com o cliente, é かしこまりました e しょうしょうおまちください.' },
        { quem: 'Cozinheiro', pecas: ['はい', '、', 'カレー', '二つ'], pt: 'Certo, dois curries. (da cozinha)' },
        { quem: 'Rafael', pecas: ['すみません', '、', 'お会計', 'を', 'おねがいします'], pt: 'Com licença, a conta, por favor.', nota: 'Em muitos restaurantes a conta se paga no caixa da entrada, e não na mesa.' },
      ],
      pergunta: { pt: 'O que o Rafael pede?', certa: 'Dois curries.', erradas: ['Um curry e um chá.', 'Duas sopas de missô.'], fala: 4 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['日曜日', 'は', '何', 'を', 'しました<する', 'か'], fim: '？', pt: 'O que você fez no domingo?' },
        respostas: [
          { pecas: ['映画', 'を', '見たり=みたり<見る', '、', 'ゲーム', 'を', 'したり<する', 'しました<する'], pt: 'Vi filme, joguei videogame...' },
          { pecas: ['日曜日', 'は', 'いっしょに', '映画', 'を', '見ましょう=みましょう<見る', 'か'], fim: '？', pt: 'No domingo, vamos ver um filme juntos?' },
          { pecas: ['日曜日', 'に', 'します'], pt: 'Vou deixar para domingo.' },
        ],
        porque: 'A pergunta é sobre o passado: 〜たり〜たりしました conta algumas coisas que você fez.',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['何か', '飲みます=のみます<飲む', 'か'], fim: '？', pt: 'Quer beber alguma coisa?' },
        respostas: [
          { pecas: ['お茶', 'を', 'ください'], pt: 'Um chá, por favor.' },
          { pecas: ['はい', '、', '飲みました=のみました<飲む'], pt: 'Sim, bebi.' },
          { pecas: ['どこか', 'へ', '行きます=いきます<行く'], pt: 'Vou a algum lugar.' },
        ],
        porque: 'É uma oferta: diz-se o que quer, お茶をください.',
      },
    ],
  },
  'a2-14': {
    tarefa: {
      contexto: 'O professor fala com o Rafael antes da prova.',
      falas: [
        { quem: 'Professor', pecas: ['来週', 'は', '漢字', 'の', '試験', 'です', 'よ'], pt: 'Semana que vem tem prova de kanji.' },
        { quem: 'Rafael', pecas: ['どこ', 'から', 'どこ', 'まで', 'です', 'か'], fim: '？', pt: 'De onde até onde?' },
        { quem: 'Professor', pecas: ['テキスト', 'の', '三', 'から', '五', 'まで', 'です'], pt: 'Das lições três a cinco do livro.' },
        { quem: 'Rafael', pecas: ['まだ', 'よく', '書けません=かけません<書く'], pt: 'Ainda não consigo escrever bem.' },
        { quem: 'Professor', pecas: ['毎日', '少し', 'ずつ', '書く', 'ように', 'して<する', 'ください'], pt: 'Procure escrever um pouco todo dia.' },
        { quem: 'Professor', pecas: ['まず', 'ふくしゅう', 'から', '始めなさい=はじめなさい<始める'], pt: 'Comece pela revisão.', nota: '〜なさい é a ordem de quem tem autoridade: o professor à turma, os pais aos filhos, e as instruções das provas. Fora disso, entre adultos, soa mandão: o normal é 〜てください.' },
        { quem: 'Rafael', pecas: ['はい', '、', 'がんばります<がんばる'], pt: 'Certo, vou me esforçar.' },
      ],
      pergunta: { pt: 'O que o professor manda fazer primeiro?', certa: 'Começar pela revisão.', erradas: ['Ler o dicionário.', 'Fazer a redação sobre o fim de semana.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Professor',
        fala: { pecas: ['作文', 'は', 'もう', '出しました=だしました<出す', 'か'], fim: '？', pt: 'Já entregou a redação?' },
        respostas: [
          { pecas: ['すみません', '、', '明日', '出します=だします<出す'], pt: 'Desculpe, entrego amanhã.' },
          { pecas: ['作文', 'を', '出して=だして<出す', 'ください'], pt: 'Entregue a redação.' },
          { pecas: ['いいえ', '、', 'もう', '出しました=だしました<出す'], pt: 'Não, já entreguei.' },
        ],
        porque: 'Ainda não entregou: pede-se desculpa e diz quando vai entregar.',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['日本語', 'が', '上手に=じょうずに<上手', 'なりました', 'ね'], pt: 'Seu japonês melhorou, né.' },
        respostas: [
          { pecas: ['いいえ', '、', 'まだまだ', 'です'], pt: 'Que nada, ainda falta muito.' },
          { pecas: ['はい', '、', '上手', 'です'], pt: 'Sim, eu sou bom.' },
          { pecas: ['日本語', 'が', '上手に=じょうずに<上手', 'なりたい<なる', 'です'], pt: 'Quero ficar bom em japonês.' },
        ],
        porque: 'Diante de um elogio, o costume é responder com modéstia: いいえ、まだまだです. Só まだです seria "ainda não", como de uma tarefa por fazer.',
      },
    ],
  },
  'a2-15': {
    tarefa: {
      contexto: 'O Rafael conta para a amiga Yamada sobre a família, no casual.',
      falas: [
        { quem: 'Yamada', pecas: ['ラファエル', 'の', '家族', 'は', '何人=なんにん'], fim: '？', pt: 'Quantas pessoas tem a sua família?' },
        { quem: 'Rafael', pecas: ['父', 'と', '母', 'と', '妹', 'が', 'いる'], pt: 'Tenho pai, mãe e uma irmã mais nova.' },
        { quem: 'Yamada', pecas: ['妹', 'さん', 'は', '何さい'], fim: '？', pt: 'Quantos anos tem a sua irmã?' },
        { quem: 'Rafael', pecas: ['高校生', 'だ', 'よ'], pt: 'Tá no ensino médio.' },
        { quem: 'Rafael', pecas: ['妹', 'は', '日本', 'に', '来たがって=きたがって<来る', 'いる'], pt: 'Minha irmã tá louca para vir ao Japão.' },
        { quem: 'Yamada', pecas: ['いい', 'ね'], pt: 'Que legal.' },
        { quem: 'Rafael', pecas: ['でも', '、', '母', 'に', 'だめ', 'と', '言われちゃった=いわれちゃった<言う'], pt: 'Mas minha mãe disse que não pode.' },
        { quem: 'Rafael', pecas: ['それに', '、', '母', 'は', '今', '病気', 'だ', 'よ'], pt: 'E a minha mãe tá doente agora.' },
        { quem: 'Yamada', pecas: ['お母さん', '、', 'お大事に', 'ね'], pt: 'Melhoras pra sua mãe.', nota: 'Entre amigos, お大事にね. Para a mãe do outro, お母さん; para a sua, 母.' },
      ],
      pergunta: { pt: 'Quem quer vir ao Japão?', certa: 'A irmã mais nova do Rafael.', erradas: ['A mãe do Rafael.', 'O pai do Rafael.'], fala: 4 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['どう', 'した<する', 'んです', 'か'], fim: '？', pt: 'O que aconteceu?' },
        respostas: [
          { pecas: ['犬', 'が', '死んで=しんで<死ぬ', 'しまった<しまう', 'んです'], pt: 'É que meu cachorro morreu.' },
          { pecas: ['犬', 'を', 'しかりました<しかる'], pt: 'Dei bronca no cachorro.' },
          { pecas: ['犬', 'と', 'いっしょに', 'たくさん', 'あそびました<あそぶ'], pt: 'Brinquei muito com o cachorro.' },
        ],
        porque: 'どうしたんですか é o que se diz a quem parece mal: pergunta o que houve, e 〜んです explica.',
      },
      {
        quem: 'Mãe',
        fala: { pecas: ['へや', 'を', 'かたづけて<かたづける', 'ほしい', 'な'], pt: 'Queria que você arrumasse o quarto.', nota: 'Mãe falando com o filho: casual, e o な no fim deixa o pedido mais suave.' },
        respostas: [
          { pecas: ['うん', '、', 'あとで', 'かたづける'], pt: 'Tá, arrumo depois.' },
          { pecas: ['へや', 'が', 'ほしい'], pt: 'Quero um quarto.' },
          { pecas: ['かたづけて<かたづける', 'もらった<もらう'], pt: 'Arrumaram pra mim.' },
        ],
        porque: '〜てほしい é um pedido: responde-se dizendo que vai fazer.',
      },
    ],
  },
  'a2-16': {
    tarefa: {
      contexto: 'Na estação, o trem do Rafael está atrasado. Ele pergunta ao funcionário como chegar à fábrica a tempo.',
      falas: [
        { quem: 'Funcionário da estação', pecas: ['すみません', '、', '電車', 'は', '三十分=さんじゅっぷん<三', 'おくれて<おくれる', 'います'], pt: 'Desculpem, o trem está trinta minutos atrasado.', nota: 'Com atraso, a estação pede desculpas. No alto-falante, a forma é mais formal ainda: もうしわけありません.' },
        { quem: 'Rafael', pecas: ['九時', 'までに', '工場', 'に', '着かなければ=つかなければ<着く', 'ならない<なる', 'んです', 'が'], pt: 'É que eu preciso chegar à fábrica até as nove...' },
        { quem: 'Funcionário da estação', pecas: ['それ', 'なら', '、', 'つぎ', 'の', '駅', 'で', 'ちかてつ', 'に', 'のりかえて<のりかえる', 'ください'], pt: 'Então, na próxima estação, faça baldeação para o metrô.', nota: 'のりかえる é trocar de trem ou de linha no meio do caminho. Quando uma linha atrasa, o funcionário costuma indicar outra.' },
        { quem: 'Rafael', pecas: ['すみません', '、', 'もう一度', '言って=いって<言う', 'もらえます<もらう', 'か'], fim: '？', pt: 'Desculpe, pode dizer de novo?' },
        { quem: 'Funcionário da estação', pecas: ['つぎ', 'の', '駅', 'で', 'ちかてつ', 'に', 'のりかえ', 'です'], pt: 'Na próxima estação, baldeação para o metrô.' },
        { quem: 'Rafael', pecas: ['ちかてつ', 'は', 'おくれて<おくれる', 'いません<いる', 'か'], fim: '？', pt: 'O metrô não está atrasado?' },
        { quem: 'Funcionário da estação', pecas: ['はい', '、', 'ちかてつ', 'は', 'だいじょうぶ', 'です'], pt: 'Não, o metrô está normal.', nota: 'Na pergunta negativa, はい confirma o que foi dito: "certo, não está atrasado". Por isso a tradução é "não".' },
        { quem: 'Funcionário da estação', pecas: ['この', 'きっぷ', 'で', 'のれます<のる'], pt: 'Dá para ir com este bilhete.' },
        { quem: 'Rafael', pecas: ['分かりました=わかりました<分かる', '、', 'ありがとうございます'], pt: 'Entendi, obrigado.' },
      ],
      pergunta: { pt: 'O que o funcionário manda o Rafael fazer?', certa: 'Passar para o metrô na próxima estação.', erradas: ['Esperar o trem na mesma plataforma.', 'Pegar o ônibus na saída da estação.'], fala: 2 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['くらく<くらい', 'ならない<なる', 'うちに', '帰りましょう=かえりましょう<帰る'], pt: 'Vamos voltar antes que escureça.' },
        respostas: [
          { pecas: ['そう', 'です', 'ね'], pt: 'É, vamos.' },
          { pecas: ['くらい', 'です', 'ね'], pt: 'Está escuro, né.' },
          { pecas: ['帰りました=かえりました<帰る'], pt: 'Voltei.' },
        ],
        porque: 'É uma proposta para agora, enquanto ainda está claro: concorda-se, そうですね.',
      },
      {
        quem: 'Policial',
        fala: { pecas: ['何', 'を', 'さがして<さがす', 'いる', 'んです', 'か'], fim: '？', pt: 'O que você está procurando?' },
        respostas: [
          { pecas: ['駅', 'まで', 'の', '道', 'を', 'さがして<さがす', 'います'], pt: 'Estou procurando o caminho para a estação.' },
          { pecas: ['駅', 'に', 'いる', 'んです'], pt: 'É que estou na estação.' },
          { pecas: ['さがしましょう<さがす'], pt: 'Vamos procurar.' },
        ],
        porque: 'A pergunta é o que você procura: diz-se o que é.',
      },
    ],
  },
  'a2-17': {
    tarefa: {
      contexto: 'A amiga Yamada e o Rafael combinam o hanami, no casual.',
      falas: [
        { quem: 'Yamada', pecas: ['さくら', 'が', 'さきはじめた<さく'], pt: 'As cerejeiras começaram a florir.' },
        { quem: 'Yamada', pecas: ['今度', 'の', '土曜日', '、', '花見', 'に', '行かない=いかない<行く'], fim: '？', pt: 'Bora no hanami no sábado?' },
        { quem: 'Rafael', pecas: ['いい', 'ね'], pt: 'Boa.' },
        { quem: 'Rafael', pecas: ['何', 'を', '持っていく=もっていく<持っていく'], fim: '？', pt: 'O que eu levo?' },
        { quem: 'Yamada', pecas: ['おべんとう', 'は', 'わたし', 'が', '作る=つくる<作る'], pt: 'A marmita eu faço.' },
        { quem: 'Yamada', pecas: ['ラファエル', 'は', 'お茶', 'を', '買って=かって<買う', 'きて<来る', 'ね'], pt: 'Você compra o chá e traz, tá?' },
        { quem: 'Yamada', pecas: ['人', 'が', '多い', 'から', '、', '朝', '九時', 'に', '公園', 'で', '会わなきゃ=あわなきゃ<会う'], pt: 'Como fica cheio, temos que nos encontrar no parque às nove da manhã.' },
      ],
      pergunta: { pt: 'O que o Rafael vai levar?', certa: 'Chá.', erradas: ['A marmita.', 'Uma toalha.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['今', '何', 'を', 'して<する', 'いる', 'んです', 'か'], fim: '？', pt: 'O que você está fazendo agora?' },
        respostas: [
          { pecas: ['今', '昼ご飯', 'を', '食べている=たべている<食べる', 'ところ', 'です'], pt: 'Estou almoçando.' },
          { pecas: ['昼ご飯', 'を', '食べましょう=たべましょう<食べる'], pt: 'Vamos almoçar.' },
          { pecas: ['はい', '、', '毎日', 'ここ', 'で', '昼ご飯', 'を', '食べて=たべて<食べる', 'います'], pt: 'Sim, almoço aqui todo dia.' },
        ],
        porque: 'A pergunta é o que você está fazendo agora: 〜ているところです diz que você está no meio da ação. Com 何 na pergunta, はい não responde nada.',
      },
      {
        quem: 'Mãe',
        fala: { pecas: ['まど', 'を', '開けた=あけた<開ける', 'まま', '出かけないで=でかけないで<出かける', 'ね'], pt: 'Não sai deixando a janela aberta, hein.', nota: 'Mãe e filho: casual, sem ください.' },
        respostas: [
          { pecas: ['分かった=わかった<分かる', '、', 'しめる', 'よ'], pt: 'Tá, vou fechar.' },
          { pecas: ['まど', 'を', '開けた=あけた<開ける'], pt: 'Abri a janela.' },
          { pecas: ['出かけよう=でかけよう<出かける'], pt: 'Vamos sair.' },
        ],
        porque: '〜たまま é deixar do jeito que está: a mãe reclama da janela aberta, e o certo é fechar.',
      },
    ],
  },
  'a2-18': {
    tarefa: {
      contexto: 'O professor Tanaka comenta uma notícia com o Rafael.',
      falas: [
        { quem: 'Tanaka', pecas: ['ニュース', 'を', '見ました=みました<見る', 'か'], fim: '？', pt: 'Você viu o noticiário?' },
        { quem: 'Tanaka', pecas: ['きのう', 'の', 'じしん', 'は', '大きかった=おおきかった<大きい', 'そうです', 'ね'], pt: 'Dizem que o terremoto de ontem foi grande, né.' },
        { quem: 'Rafael', pecas: ['ええ', '、', 'わたし', 'の', '町', 'も', 'ゆれました<ゆれる'], pt: 'É, no meu bairro também tremeu.' },
        { quem: 'Tanaka', pecas: ['ニュース', 'によると', '、', 'けが', 'を', 'した<する', '人', 'は', '少ない', 'そうです'], pt: 'Segundo o noticiário, pouca gente se feriu.' },
        { quem: 'Rafael', pecas: ['よかった<いい', 'です', 'ね'], pt: 'Que bom.' },
        { quem: 'Tanaka', pecas: ['じしん', 'の', 'じゅんび', 'を', 'して<する', 'おいた<おく', 'ほう', 'が', 'いい', 'です', 'よ'], pt: 'É bom deixar preparado o kit de terremoto.' },
        { quem: 'Rafael', pecas: ['そう', 'です', 'ね'], pt: 'É verdade.' },
        { quem: 'Rafael', pecas: ['今夜', '、', 'お水', 'を', '買って=かって<買う', 'おきます<おく'], pt: 'Hoje à noite vou comprar água para deixar em casa.' },
      ],
      pergunta: { pt: 'O que o Rafael vai fazer hoje à noite?', certa: 'Comprar água.', erradas: ['Ver o noticiário.', 'Ligar para o Tanaka.'], fala: 7 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['この', '問題', '、', 'どう', '思います=おもいます<思う', 'か'], fim: '？', pt: 'O que você acha deste problema?' },
        respostas: [
          { pecas: ['わたし', 'は', 'むずかしい', 'と', '思います=おもいます<思う'], pt: 'Eu acho difícil.' },
          { pecas: ['はい', '、', '思います=おもいます<思う'], pt: 'Sim, acho.' },
          { pecas: ['どう', 'しました<する', 'か'], fim: '？', pt: 'O que houve?' },
        ],
        porque: 'Pedem a sua opinião: 〜と思います.',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['今日', 'は', 'きのう', 'ほど', 'さむく<さむい', 'ありません<あります', 'ね'], pt: 'Hoje não está tão frio quanto ontem, né.' },
        respostas: [
          { pecas: ['そう', 'です', 'ね'], pt: 'É verdade.' },
          { pecas: ['ええ', '、', 'きのう', 'より', 'さむい', 'です', 'ね'], pt: 'É, está mais frio que ontem.' },
          { pecas: ['はい', '、', 'さむく<さむい', 'なりました'], pt: 'Sim, esfriou.' },
        ],
        porque: 'É um comentário sobre o tempo: concorda-se, そうですね.',
      },
    ],
  },
  'a2-19': {
    tarefa: {
      contexto: 'Na festa de despedida, o Rafael conversa com a amiga Yamada, no casual. Ele volta para o Brasil.',
      falas: [
        { quem: 'Yamada', pecas: ['日本', 'の', 'せいかつ', 'は', 'どう', 'だった'], fim: '？', pt: 'Como foi a vida no Japão?' },
        { quem: 'Rafael', pecas: ['さいしょ', 'は', '日本語', 'が', '上手', 'じゃなかった', 'から', '、', 'たいへん', 'だった'], pt: 'No começo foi difícil, porque meu japonês não era bom.' },
        { quem: 'Rafael', pecas: ['店長', 'に', 'よく', 'そうじ', 'を', 'させられた<する'], pt: 'O gerente vivia me fazendo limpar.' },
        { quem: 'Yamada', pecas: ['でも', '、', '日本語', 'が', '上手に=じょうずに<上手', 'なった<なる', 'ね'], pt: 'Mas o seu japonês melhorou, né.' },
        { quem: 'Rafael', pecas: ['もっと', '漢字', 'を', '勉強すれば=べんきょうすれば<勉強する', 'よかった<いい'], pt: 'Devia ter estudado mais kanji.' },
        { quem: 'Yamada', pecas: ['ブラジル', 'に', 'もどって<もどる', 'から', '、', '学校', 'に', '通ったら=かよったら<通う', 'どう'], fim: '？', pt: 'Depois de voltar para o Brasil, que tal frequentar uma escola?' },
        { quem: 'Rafael', pecas: ['そう', 'だ', 'ね', '、', 'しらべなきゃ<しらべる'], pt: 'É mesmo, preciso pesquisar.' },
      ],
      pergunta: { pt: 'O que a Yamada sugere?', certa: 'Frequentar uma escola no Brasil.', erradas: ['Voltar ao Japão para estudar.', 'Trabalhar mais na loja.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Amigo',
        fala: { pecas: ['明日', '雨', 'かな'], fim: '？', pt: 'Será que chove amanhã?' },
        respostas: [
          { pecas: ['てんきよほう', 'を', '見たら=みたら<見る', 'どう'], fim: '？', pt: 'Que tal ver a previsão do tempo?' },
          { pecas: ['雨', 'だった'], pt: 'Choveu.' },
          { pecas: ['明日', 'に', 'する'], pt: 'Deixo para amanhã.' },
        ],
        porque: 'かな é uma dúvida em voz alta, entre amigos; a resposta útil diz como saber: 〜たらどう？ (com quem não é próximo, 〜たらどうですか).',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['長い', 'あいだ', 'おせわになりました'], pt: 'Obrigado por tudo durante esse tempo.' },
        respostas: [
          { pecas: ['こちらこそ', '、', 'おせわになりました'], pt: 'Eu é que agradeço por tudo.' },
          { pecas: ['おせわになります'], pt: 'Conto com você desde já.' },
          { pecas: ['はじめまして', '、', 'どうぞ', 'よろしくおねがいします'], pt: 'Muito prazer, conto com você.' },
        ],
        porque: 'Na despedida, devolve-se o agradecimento: こちらこそ、おせわになりました. おせわになります é para o começo.',
      },
    ],
  },
  'a1-01': {
    tarefa: {
      contexto: 'Numa festa da escola, a Yamada conhece um rapaz.',
      falas: [
        { quem: 'Yamada', pecas: ['はじめまして', '、', 'やまだ', 'です'], pt: 'Muito prazer, sou a Yamada.' },
        { quem: 'Rapaz', pecas: ['はじめまして'], pt: 'Muito prazer.' },
        { quem: 'Yamada', pecas: ['日本人', 'です', 'か'], fim: '？', pt: 'Você é japonês?' },
        { quem: 'Rapaz', pecas: ['いいえ', '、', 'ブラジル人', 'です'], pt: 'Não, sou brasileiro.' },
        { quem: 'Rapaz', pecas: ['りゅうがくせい', 'です'], pt: 'Sou estudante de intercâmbio.' },
        { quem: 'Yamada', pecas: ['わたし', 'は', '日本人', 'です'], pt: 'Eu sou japonesa.' },
      ],
      pergunta: { pt: 'Quem é o rapaz?', certa: 'Um estudante de intercâmbio brasileiro.', erradas: ['Um japonês que trabalha numa empresa.', 'Um professor de inglês.'], fala: 4 },
    },
    imediatas: [
      {
        quem: 'Funcionária',
        fala: { pecas: ['学生', 'です', 'か'], fim: '？', pt: 'O senhor é estudante?' },
        respostas: [
          { pecas: ['はい', '、', '学生', 'です'], pt: 'Sim, sou estudante.' },
          { pecas: ['はい', '、', '先生', 'です'], pt: 'Sim, sou professor.' },
          { pecas: ['いいえ', '、', '学生', 'です'], pt: 'Não, sou estudante.' },
        ],
        porque: 'はい confirma o que foi perguntado: はい、学生です. いいえ com 学生です se contradiz.',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['ラファエル', 'さん', 'は', '何人', 'です', 'か'], fim: '？', pt: 'Rafael, de que país você é?' },
        respostas: [
          { pecas: ['ブラジル人', 'です'], pt: 'Sou brasileiro.' },
          { pecas: ['わたし', 'は', '学生', 'です'], pt: 'Sou estudante.' },
          { pecas: ['はい', '、', 'ブラジル', 'です'], pt: 'Sim, Brasil.' },
        ],
        porque: '何人 (なにじん) pergunta a nacionalidade: responde-se com o país e 人.',
      },
      {
        quem: 'Professor',
        fala: { pecas: ['よろしくおねがいします'], pt: 'Conto com você.' },
        respostas: [
          { pecas: ['こちらこそ', '、', 'よろしくおねがいします'], pt: 'Eu é que conto com você.' },
          { pecas: ['いいえ', '、', 'わたし', 'は', 'ブラジル人', 'です'], pt: 'Não, eu sou brasileiro.' },
          { pecas: ['どうぞ'], pt: 'Fique à vontade.' },
        ],
        porque: 'よろしくおねがいします se devolve: こちらこそ、よろしくおねがいします.',
      },
    ],
  },
  'a1-02': {
    tarefa: {
      contexto: 'Na secretaria da escola, a funcionária confere a ficha do Rafael.',
      falas: [
        { quem: 'Funcionária', pecas: ['ラファエル', 'さん', 'です', 'か'], fim: '？', pt: 'É o Rafael?' },
        { quem: 'Rafael', pecas: ['はい'], pt: 'Sim.' },
        { quem: 'Funcionária', pecas: ['何さい', 'です', 'か'], fim: '？', pt: 'Quantos anos você tem?' },
        { quem: 'Rafael', pecas: ['二十五さい=にじゅうごさい<五', 'です'], pt: 'Tenho vinte e cinco.' },
        { quem: 'Funcionária', pecas: ['でんわばんごう', 'は', 'ゼロ', '八', 'ゼロ', 'の', '五', '五', '一', '二', 'です', 'か'], fim: '？', pt: 'O telefone é 080-5512?' },
        { quem: 'Rafael', pecas: ['いいえ', '、', 'ゼロ', '九', 'ゼロ', 'です'], pt: 'Não, é 090.' },
        { quem: 'Funcionária', pecas: ['どうも'], pt: 'Obrigada.' },
      ],
      pergunta: { pt: 'Como começa o telefone do Rafael?', certa: '090.', erradas: ['080.', '050.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['何さい', 'です', 'か'], fim: '？', pt: 'Quantos anos você tem?' },
        respostas: [
          { pecas: ['はたち', 'です'], pt: 'Tenho vinte.' },
          { pecas: ['二十', 'です'], pt: 'É o número vinte.' },
          { pecas: ['二つ', 'です'], pt: 'São duas (coisas).' },
        ],
        porque: 'Vinte anos tem nome próprio, はたち. 二十 sozinho é só o número.',
      },
      {
        quem: 'Funcionária',
        fala: { pecas: ['でんわばんごう', 'は', '何=なん', 'です', 'か'], fim: '？', pt: 'Qual é o seu telefone?' },
        respostas: [
          { pecas: ['ゼロ', '九', 'ゼロ', 'の', '一', '二', '三', '四', 'です'], pt: 'É 090-1234.' },
          { pecas: ['十九さい=じゅうきゅうさい<九', 'です'], pt: 'Tenho dezenove anos.' },
          { pecas: ['ゼロ', 'です'], pt: 'É zero.' },
        ],
        porque: 'Pedem o número de telefone: responde-se com os algarismos, um por um.',
      },
    ],
  },
  'a1-03': {
    tarefa: {
      contexto: 'O professor Tanaka avisa o horário da aula de sábado.',
      falas: [
        { quem: 'Tanaka', pecas: ['あした', 'は', '土曜日', 'です'], pt: 'Amanhã é sábado.' },
        { quem: 'Tanaka', pecas: ['あした', 'は', 'ごご', '一時', 'から', '四時', 'まで', 'です'], pt: 'Amanhã é da uma às quatro da tarde.' },
        { quem: 'Rafael', pecas: ['一時', 'から', 'です', 'か'], fim: '？', pt: 'Começa à uma?' },
        { quem: 'Tanaka', pecas: ['はい', '、', '一時', 'から', 'です'], pt: 'Sim, à uma.' },
        { quem: 'Rafael', pecas: ['あさって', 'は', '何時', 'から', 'です', 'か'], fim: '？', pt: 'E depois de amanhã, a partir de que horas?' },
        { quem: 'Tanaka', pecas: ['あさって', 'は', '日曜日', 'です'], pt: 'Depois de amanhã é domingo.' },
      ],
      pergunta: { pt: 'Até que horas é a aula de amanhã?', certa: 'Até as quatro.', erradas: ['Até a uma.', 'Até o meio-dia.'], fala: 1 },
    },
    imediatas: [
      {
        quem: 'Amigo',
        fala: { pecas: ['いま', '何時', 'です', 'か'], fim: '？', pt: 'Que horas são agora?' },
        respostas: [
          { pecas: ['三時=さんじ<三', 'はん', 'です'], pt: 'Três e meia.' },
          { pecas: ['月曜日', 'です'], pt: 'É segunda-feira.' },
          { pecas: ['はい', '、', 'いま', 'です'], pt: 'Sim, é agora.' },
        ],
        porque: '何時 pergunta a hora: responde-se com o número e 時.',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['きょう', 'は', '何曜日', 'です', 'か'], fim: '？', pt: 'Que dia da semana é hoje?' },
        respostas: [
          { pecas: ['水曜日', 'です'], pt: 'Quarta-feira.' },
          { pecas: ['九時', 'です'], pt: 'São nove horas.' },
          { pecas: ['あした', 'です'], pt: 'É amanhã.' },
        ],
        porque: '何曜日 pergunta o dia da semana: 月曜日, 火曜日, 水曜日...',
      },
    ],
  },
  'a1-04': {
    tarefa: {
      contexto: 'Na padaria, o Rafael aponta para os pães.',
      falas: [
        { quem: 'Rafael', pecas: ['すみません', '、', 'その', 'パン', 'は', 'いくら', 'です', 'か'], fim: '？', pt: 'Com licença, quanto é esse pão?' },
        { quem: 'Atendente', pecas: ['これ', 'は', '百円', 'です'], pt: 'Este é cem ienes.' },
        { quem: 'Rafael', pecas: ['いいえ', '、', 'あの', 'パン', 'です'], pt: 'Não, aquele pão lá.' },
        { quem: 'Atendente', pecas: ['あの', 'パン', 'は', '三百円=さんびゃくえん<百円', 'です'], pt: 'Aquele é trezentos ienes.' },
        { quem: 'Rafael', pecas: ['あの', 'パン', 'を', 'ください'], pt: 'Quero aquele pão.' },
        { quem: 'Atendente', pecas: ['ありがとうございます'], pt: 'Obrigada.' },
      ],
      pergunta: { pt: 'Quanto custa o pão que o Rafael compra?', certa: 'Trezentos ienes.', erradas: ['Cem ienes.', 'Duzentos ienes.'], fala: 3 },
    },
    imediatas: [
      {
        quem: 'Cliente',
        fala: { pecas: ['これ', 'は', 'いくら', 'です', 'か'], fim: '？', pt: 'Quanto custa isto?' },
        respostas: [
          { pecas: ['五百円=ごひゃくえん<百円', 'です'], pt: 'Quinhentos ienes.' },
          { pecas: ['これ', 'を', 'ください'], pt: 'Quero isto.' },
          { pecas: ['この', 'パン', 'です'], pt: 'É este pão.' },
        ],
        porque: 'いくら pergunta o preço: responde-se com o valor e 円.',
      },
      {
        quem: 'Atendente',
        fala: { pecas: ['この', 'おにぎり', 'は', 'おいしい', 'です', 'よ'], pt: 'Este onigiri é gostoso, viu.' },
        respostas: [
          { pecas: ['その', 'おにぎり', 'を', 'ください'], pt: 'Quero esse onigiri.' },
          { pecas: ['この', 'おにぎり', 'を', 'ください'], pt: 'Quero este onigiri.' },
          { pecas: ['いいえ', '、', 'おいしい', 'です'], pt: 'Não, é gostoso.' },
        ],
        porque: 'Para ela, o onigiri está perto (この). Para você, a mesma coisa está perto dela: その.',
      },
    ],
  },
  'a1-05': {
    tarefa: {
      contexto: 'Na lanchonete, a Yamada e o Rafael fazem o pedido.',
      falas: [
        { quem: 'Yamada', pecas: ['ラファエル', 'さん', 'は', 'コーヒー', 'が', '好き', 'です', 'か'], fim: '？', pt: 'Rafael, você gosta de café?' },
        { quem: 'Rafael', pecas: ['いいえ', '、', 'コーヒー', 'は', '好き', 'じゃありません'], pt: 'Não, de café eu não gosto.', nota: 'きらい é forte, quase "detesto". Para dizer que não gosta, 好きじゃありません.' },
        { quem: 'Rafael', pecas: ['こうちゃ', 'が', '好き', 'です'], pt: 'Gosto de chá preto.' },
        { quem: 'Yamada', pecas: ['わたし', 'は', 'コーヒー', 'を', '飲みます=のみます<飲む'], pt: 'Eu vou tomar café.' },
        { quem: 'Yamada', pecas: ['パン', 'と', 'たまご', 'も', '食べます=たべます<食べる'], pt: 'E vou comer pão e ovo também.' },
        { quem: 'Rafael', pecas: ['こうちゃ', 'と', 'パン', 'を', 'ください'], pt: 'Chá preto e pão, por favor.' },
      ],
      pergunta: { pt: 'O que o Rafael pede?', certa: 'Chá preto e pão.', erradas: ['Café e pão.', 'Café com pão e ovo.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Amigo',
        fala: { pecas: ['にく', 'が', '好き', 'です', 'か'], fim: '？', pt: 'Você gosta de carne?' },
        respostas: [
          { pecas: ['はい', '、', '大好き', 'です'], pt: 'Gosto, adoro.' },
          { pecas: ['いいえ', '、', '好き', 'です'], pt: 'Não, gosto.' },
          { pecas: ['にく', 'を', 'ください'], pt: 'Carne, por favor.' },
        ],
        porque: 'Pergunta de sim ou não sobre gostar: はい、大好きです. いいえ com 好きです se contradiz.',
      },
      {
        quem: 'Amiga',
        fala: { pecas: ['何', 'を', '飲みます=のみます<飲む', 'か'], fim: '？', pt: 'O que você vai beber?' },
        respostas: [
          { pecas: ['おちゃ', 'を', '飲みます=のみます<飲む'], pt: 'Vou tomar chá.' },
          { pecas: ['はい', '、', '飲みます=のみます<飲む'], pt: 'Sim, vou beber.' },
          { pecas: ['ごはん', 'を', '食べます=たべます<食べる'], pt: 'Vou comer arroz.' },
        ],
        porque: 'Com 何 na pergunta, はい não responde: diz-se o que vai beber.',
      },
    ],
  },
  'a1-06': {
    tarefa: {
      contexto: 'Na segunda-feira, a Yamada conta como foi o domingo.',
      falas: [
        { quem: 'Rafael', pecas: ['やまだ', 'さん', '、', '日曜日', 'は', '何', 'を', 'しました<する', 'か'], fim: '？', pt: 'Yamada, o que você fez no domingo?' },
        { quem: 'Yamada', pecas: ['あさ', 'は', 'うち', 'で', 'そうじ', 'を', 'しました<する'], pt: 'De manhã, limpei a casa.' },
        { quem: 'Yamada', pecas: ['ひる', 'は', 'かいもの', 'を', 'しました<する'], pt: 'À tarde, fiz compras.' },
        { quem: 'Rafael', pecas: ['よる', 'は', '何', 'を', 'しました<する', 'か'], fim: '？', pt: 'E à noite?' },
        { quem: 'Yamada', pecas: ['よる', 'は', 'テレビ', 'を', '見ました=みました<見る'], pt: 'À noite, vi televisão.' },
        { quem: 'Yamada', pecas: ['ぜんぜん', 'べんきょうしませんでした<べんきょうする'], pt: 'Não estudei nada.' },
      ],
      pergunta: { pt: 'O que a Yamada fez de manhã?', certa: 'Limpou a casa.', erradas: ['Fez compras.', 'Viu televisão.'], fala: 1 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['まいあさ', '何時', 'に', 'おきます<おきる', 'か'], fim: '？', pt: 'A que horas você acorda toda manhã?' },
        respostas: [
          { pecas: ['七時=しちじ<七', 'に', 'おきます<おきる'], pt: 'Acordo às sete.' },
          { pecas: ['はい', '、', 'おきます<おきる'], pt: 'Sim, acordo.' },
          { pecas: ['きのう', 'おきました<おきる'], pt: 'Acordei ontem.' },
        ],
        porque: '何時に pergunta a hora: responde-se com a hora e に.',
      },
      {
        quem: 'Amigo',
        fala: { pecas: ['よく', 'テレビ', 'を', '見ます=みます<見る', 'か'], fim: '？', pt: 'Você vê muita televisão?' },
        respostas: [
          { pecas: ['いいえ', '、', 'あまり', '見ません=みません<見る'], pt: 'Não, não vejo muito.' },
          { pecas: ['はい', '、', 'あまり', '見ます=みます<見る'], pt: 'Sim, vejo pouco.' },
          { pecas: ['いいえ', '、', 'よく', '見ます=みます<見る'], pt: 'Não, vejo muito.' },
        ],
        porque: 'あまり pede o verbo no negativo: あまり見ません. いいえ com よく見ます se contradiz.',
      },
    ],
  },
  'a1-07': {
    tarefa: {
      contexto: 'A Yamada pergunta dos planos do Rafael para amanhã.',
      falas: [
        { quem: 'Yamada', pecas: ['あした', '駅', 'へ', '行きます=いきます<行く', 'か'], fim: '？', pt: 'Amanhã você vai à estação?' },
        { quem: 'Rafael', pecas: ['はい', '、', 'きっぷ', 'を', 'かい<かう', 'に', '行きます=いきます<行く'], pt: 'Vou, vou comprar a passagem.' },
        { quem: 'Yamada', pecas: ['じてんしゃ', 'で', '行きます=いきます<行く', 'か'], fim: '？', pt: 'Vai de bicicleta?' },
        { quem: 'Rafael', pecas: ['いいえ', '、', 'バス', 'で', '行きます=いきます<行く'], pt: 'Não, vou de ônibus.' },
        { quem: 'Rafael', pecas: ['それから', '、', 'うち', 'へ', 'かえります<かえる'], pt: 'Depois, volto para casa.' },
      ],
      pergunta: { pt: 'Como o Rafael vai à estação?', certa: 'De ônibus.', erradas: ['De bicicleta.', 'De trem.'], fala: 3 },
    },
    imediatas: [
      {
        quem: 'Professor',
        fala: { pecas: ['何=なに', 'で', '来ました=きました<来る', 'か'], fim: '？', pt: 'Como você veio?' },
        respostas: [
          { pecas: ['ちかてつ', 'で', '来ました=きました<来る'], pt: 'Vim de metrô.' },
          { pecas: ['駅', 'へ', '来ました=きました<来る'], pt: 'Vim para a estação.' },
          { pecas: ['はい', '、', '来ました=きました<来る'], pt: 'Sim, vim.' },
        ],
        porque: '何で pergunta o meio: responde-se com o transporte e で.',
      },
      {
        quem: 'Amiga',
        fala: { pecas: ['あした', '何時', 'に', 'うち', 'へ', 'かえります<かえる', 'か'], fim: '？', pt: 'A que horas você volta para casa amanhã?' },
        respostas: [
          { pecas: ['六時=ろくじ<六', 'に', 'かえります<かえる'], pt: 'Volto às seis.' },
          { pecas: ['バス', 'で', 'かえります<かえる'], pt: 'Volto de ônibus.' },
          { pecas: ['はい', '、', 'かえります<かえる'], pt: 'Sim, volto.' },
        ],
        porque: 'A pergunta é a hora (何時に): responde-se com a hora, e não com o meio.',
      },
    ],
  },
  'a1-08': {
    tarefa: {
      contexto: 'Na rua, o Rafael procura uma konbini.',
      falas: [
        { quem: 'Rafael', pecas: ['すみません', '、', 'コンビニ', 'は', 'どこ', 'です', 'か'], fim: '？', pt: 'Com licença, onde tem uma konbini?' },
        { quem: 'Mulher', pecas: ['駅', 'の', '前', 'に', 'あります'], pt: 'Fica em frente à estação.' },
        { quem: 'Rafael', pecas: ['駅', 'は', 'どこ', 'です', 'か'], fim: '？', pt: 'E onde fica a estação?' },
        { quem: 'Mulher', pecas: ['あそこ', 'です'], pt: 'É ali.' },
        { quem: 'Mulher', pecas: ['駅', 'の', 'ちかく', 'に', 'トイレ', 'も', 'あります'], pt: 'Perto da estação também tem banheiro.' },
        { quem: 'Rafael', pecas: ['ありがとうございます'], pt: 'Obrigado.' },
        { quem: 'Mulher', pecas: ['いいえ', '、', 'どういたしまして'], pt: 'Não há de quê.', nota: 'どういたしまして: "de nada". É a resposta de manual; no dia a dia, muita gente diz só いいえ.' },
      ],
      pergunta: { pt: 'Onde fica a konbini?', certa: 'Em frente à estação.', erradas: ['Ao lado da estação.', 'Atrás da estação.'], fala: 1 },
    },
    imediatas: [
      {
        quem: 'Cliente',
        fala: { pecas: ['トイレ', 'は', 'どこ', 'です', 'か'], fim: '？', pt: 'Onde é o banheiro?' },
        respostas: [
          { pecas: ['あちら', 'です'], pt: 'É ali.' },
          { pecas: ['トイレ', 'が', 'あります'], pt: 'Tem banheiro.' },
          { pecas: ['はい', '、', 'あります'], pt: 'Sim, tem.' },
        ],
        porque: 'どこ pergunta o lugar: responde-se com o lugar, あちらです.',
      },
      {
        quem: 'Amigo',
        fala: { pecas: ['へや', 'に', 'だれ', 'が', 'います', 'か'], fim: '？', pt: 'Quem está no quarto?' },
        respostas: [
          { pecas: ['先生', 'が', 'います'], pt: 'O professor está lá.' },
          { pecas: ['いす', 'が', 'あります'], pt: 'Tem uma cadeira.' },
          { pecas: ['はい', '、', 'います'], pt: 'Sim, tem gente.' },
        ],
        porque: 'だれ pergunta a pessoa, e pessoa fica com います. あります é para coisa.',
      },
    ],
  },
  'a1-09': {
    tarefa: {
      contexto: 'Na festa da escola, o professor Tanaka conta quem veio.',
      falas: [
        { quem: 'Rafael', pecas: ['きょう', 'は', '何人=なんにん', '来ました=きました<来る', 'か'], fim: '？', pt: 'Quantas pessoas vieram hoje?' },
        { quem: 'Tanaka', pecas: ['十人=じゅうにん<十', '来ました=きました<来る'], pt: 'Vieram dez pessoas.' },
        { quem: 'Tanaka', pecas: ['先生', 'は', '三人=さんにん<三', 'です'], pt: 'Professores são três.' },
        { quem: 'Rafael', pecas: ['やまだ', 'さん', 'の', 'お母さん', 'も', 'います', 'か'], fim: '？', pt: 'A mãe da Yamada também está aqui?' },
        { quem: 'Tanaka', pecas: ['はい', '、', 'あそこ', 'に', 'います'], pt: 'Está, ali.' },
        { quem: 'Rafael', pecas: ['あの', '女の人', 'です', 'か'], fim: '？', pt: 'Aquela mulher?' },
        { quem: 'Tanaka', pecas: ['いいえ', '、', 'あの', '人', 'は', 'やまだ', 'さん', 'の', 'おねえさん', 'です'], pt: 'Não, aquela é a irmã mais velha da Yamada.' },
      ],
      pergunta: { pt: 'Quantos professores vieram?', certa: 'Três.', erradas: ['Dez.', 'Dois.'], fala: 2 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['ごかぞく<かぞく', 'は', '何人=なんにん', 'です', 'か'], fim: '？', pt: 'Quantas pessoas tem a sua família?' },
        respostas: [
          { pecas: ['四人=よにん<四', 'です'], pt: 'Somos quatro.' },
          { pecas: ['四つ', 'です'], pt: 'São quatro (coisas).' },
          { pecas: ['はい', '、', 'います'], pt: 'Sim, tenho.' },
        ],
        porque: 'Gente se conta com 人: 四人 (よにん). 四つ é para coisa.',
      },
      {
        quem: 'Amiga',
        fala: { pecas: ['これ', 'は', 'だれ', 'です', 'か'], fim: '？', pt: 'Quem é esta? (olhando uma foto)' },
        respostas: [
          { pecas: ['わたし', 'の', '母', 'です'], pt: 'É a minha mãe.' },
          { pecas: ['わたし', 'の', 'お母さん', 'です'], pt: 'É a minha mãe (com お e さん).' },
          { pecas: ['わたし', 'です'], pt: 'Sou eu.' },
        ],
        porque: 'Falando da própria mãe com alguém de fora, diz-se 母. お母さん é a mãe dos outros.',
      },
      {
        quem: 'Mãe',
        fala: { pecas: ['いってきます'], pt: 'Já vou! (a mãe sai para o trabalho; você fica em casa)', nota: 'いってきます: quem sai de casa, ou do trabalho, e vai voltar. Diz-se na porta.' },
        respostas: [
          { pecas: ['はい', '、', 'いってらっしゃい'], pt: 'Tá, vai com cuidado.', nota: 'いってらっしゃい: a resposta de quem fica em casa. Na volta, a dupla é ただいま e おかえりなさい.' },
          { pecas: ['おかえりなさい'], pt: 'Bem-vinda de volta.' },
          { pecas: ['ただいま'], pt: 'Cheguei.' },
        ],
        porque: 'Quem sai diz いってきます, e quem fica responde いってらっしゃい. おかえりなさい e ただいま são da volta.',
      },
      {
        quem: 'Yamada',
        fala: { pecas: ['ただいま'], pt: 'Cheguei! (a Yamada chega na casa dela; você está em casa, de visita)' },
        respostas: [
          { pecas: ['おかえりなさい'], pt: 'Bem-vinda de volta.' },
          { pecas: ['いってらっしゃい'], pt: 'Vai com cuidado.' },
          { pecas: ['いってきます'], pt: 'Já vou.' },
        ],
        porque: 'Quem chega em casa diz ただいま, e quem está lá responde おかえりなさい. Na saída é o contrário: いってきます, e quem fica diz いってらっしゃい.',
      },
    ],
  },
  'a1-10': {
    tarefa: {
      contexto: 'O Rafael conta ao professor Tanaka como foi o passeio de ontem.',
      falas: [
        { quem: 'Tanaka', pecas: ['きのう', 'の', 'まち', 'は', 'にぎやか', 'でした', 'か'], fim: '？', pt: 'A cidade ontem estava movimentada?' },
        { quem: 'Rafael', pecas: ['はい', '、', 'とても', 'にぎやか', 'でした'], pt: 'Estava, muito movimentada.' },
        { quem: 'Rafael', pecas: ['でも', '、', 'へや', 'は', 'せまかった<せまい', 'です'], pt: 'Mas o quarto era apertado.' },
        { quem: 'Tanaka', pecas: ['りょうり', 'は', 'おいしかった<おいしい', 'です', 'か'], fim: '？', pt: 'E a comida, estava gostosa?' },
        { quem: 'Rafael', pecas: ['いいえ', '、', 'あまり', 'おいしくなかった<おいしい', 'です'], pt: 'Não, não estava muito gostosa.' },
        { quem: 'Rafael', pecas: ['でも', '、', '高くなかった=たかくなかった<高い', 'です'], pt: 'Mas não foi cara.' },
      ],
      pergunta: { pt: 'Como estava a comida?', certa: 'Não muito gostosa.', erradas: ['Muito gostosa.', 'Cara.'], fala: 4 },
    },
    imediatas: [
      {
        quem: 'Amiga',
        fala: { pecas: ['その', 'かばん', '、', 'あたらしい', 'です', 'ね'], pt: 'Essa bolsa é nova, né.' },
        respostas: [
          { pecas: ['ええ', '、', 'きのう', 'かいました<かう'], pt: 'É, comprei ontem.' },
          { pecas: ['いいえ', '、', 'あたらしい', 'です'], pt: 'Não, é nova.' },
          { pecas: ['はい', '、', 'ふるい', 'です'], pt: 'Sim, é velha.' },
        ],
        porque: 'Ela comenta com ね: concorda-se e conta algo a mais. いいえ com あたらしいです se contradiz.',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['日本語', 'は', 'むずかしい', 'です', 'か'], fim: '？', pt: 'Japonês é difícil?' },
        respostas: [
          { pecas: ['はい', '、', 'でも', 'おもしろい', 'です'], pt: 'É, mas é interessante.' },
          { pecas: ['はい', '、', 'むずかしくない<むずかしい', 'です'], pt: 'Sim, não é difícil.' },
          { pecas: ['いいえ', '、', 'むずかしい', 'です'], pt: 'Não, é difícil.' },
        ],
        porque: 'はい confirma que é difícil, e でも acrescenta o outro lado. Sim ou não tem de combinar com o resto.',
      },
    ],
  },
  'a1-11': {
    tarefa: {
      contexto: 'O Rafael compra uma camisa.',
      falas: [
        { quem: 'Rafael', pecas: ['シャツ', 'は', 'あります', 'か'], fim: '？', pt: 'Tem camisa?' },
        { quem: 'Vendedora', pecas: ['はい', '、', '白い', 'シャツ', 'と', '黒い', 'シャツ', 'が', 'あります'], pt: 'Sim, tem camisa branca e camisa preta.' },
        { quem: 'Rafael', pecas: ['青い', 'シャツ', 'は', 'あります', 'か'], fim: '？', pt: 'Tem camisa azul?' },
        { quem: 'Vendedora', pecas: ['すみません', '、', '青い', 'の', 'は', 'ありません<あります'], pt: 'Desculpe, azul não tem.' },
        { quem: 'Rafael', pecas: ['黒い', 'の', 'に', 'します'], pt: 'Vou levar a preta.' },
      ],
      pergunta: { pt: 'Que camisa o Rafael leva?', certa: 'A preta.', erradas: ['A azul.', 'A branca.'], fala: 4 },
    },
    imediatas: [
      {
        quem: 'Vendedora',
        fala: { pecas: ['何色', 'が', 'いい', 'です', 'か'], fim: '？', pt: 'Que cor o senhor prefere?' },
        respostas: [
          { pecas: ['白', 'が', 'いい', 'です'], pt: 'Branco.' },
          { pecas: ['白い', 'シャツ', 'が', 'あります'], pt: 'Tem camisa branca.' },
          { pecas: ['はい', '、', 'いい', 'です'], pt: 'Sim, está bom.' },
        ],
        porque: 'A pergunta é que cor: responde-se com a cor, 〜がいいです.',
      },
      {
        quem: 'Amigo',
        fala: { pecas: ['どんな', 'くつ', 'が', 'ほしい', 'です', 'か'], fim: '？', pt: 'Que tipo de sapato você quer?' },
        respostas: [
          { pecas: ['黒い', 'くつ', 'が', 'ほしい', 'です'], pt: 'Quero um sapato preto.' },
          { pecas: ['くつ', 'が', 'あります'], pt: 'Tenho sapato.' },
          { pecas: ['はい', '、', 'ほしい', 'です'], pt: 'Sim, quero.' },
        ],
        porque: 'どんな pede como é: diz-se o tipo, e não sim ou não.',
      },
    ],
  },
  'a1-12': {
    tarefa: {
      contexto: 'A Yamada convida o Rafael para passear.',
      falas: [
        { quem: 'Yamada', pecas: ['来週', 'の', '土曜日', '、', 'ひま', 'です', 'か'], fim: '？', pt: 'Você está livre no sábado que vem?' },
        { quem: 'Rafael', pecas: ['すみません', '、', '土曜日', 'は', 'ちょっと'], pt: 'Desculpa, sábado fica difícil.' },
        { quem: 'Yamada', pecas: ['日曜日', 'は', 'ひま', 'です', 'か'], fim: '？', pt: 'E domingo, está livre?' },
        { quem: 'Rafael', pecas: ['はい', '、', '日曜日', 'は', 'ひま', 'です'], pt: 'Domingo estou livre.' },
        { quem: 'Yamada', pecas: ['いっしょに', 'こうえん', 'へ', '行きません=いきません<行く', 'か'], fim: '？', pt: 'Não quer ir ao parque comigo?' },
        { quem: 'Rafael', pecas: ['はい', '、', '行きましょう=いきましょう<行く'], pt: 'Quero, vamos.' },
      ],
      pergunta: { pt: 'Que dia eles vão ao parque?', certa: 'No domingo.', erradas: ['No sábado.', 'Hoje.'], fala: 3 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['いっしょに', 'コーヒー', 'を', '飲みません=のみません<飲む', 'か'], fim: '？', pt: 'Não quer tomar um café comigo?' },
        respostas: [
          { pecas: ['はい', '、', '飲みましょう=のみましょう<飲む'], pt: 'Quero, vamos.' },
          { pecas: ['はい', '、', '飲みません=のみません<飲む'], pt: 'Sim, não bebo.' },
          { pecas: ['いいえ', '、', '飲みます=のみます<飲む'], pt: 'Não, eu bebo.' },
        ],
        porque: '〜ませんか é convite, e não pergunta negativa: aceita-se com 〜ましょう.',
      },
      {
        quem: 'Amigo',
        fala: { pecas: ['来週', 'の', '金曜日', 'は', 'ひま', 'です', 'か'], fim: '？', pt: 'Está livre na sexta que vem?' },
        respostas: [
          { pecas: ['すみません', '、', '金曜日', 'は', 'ちょっと'], pt: 'Desculpa, sexta fica difícil.' },
          { pecas: ['はい', '、', 'ひま', 'じゃありません'], pt: 'Sim, não estou livre.' },
          { pecas: ['はい', '、', 'いそがしい', 'です'], pt: 'Sim, estou ocupado.' },
        ],
        porque: 'すみません e 〜はちょっと, deixando a frase no ar, já é a recusa educada; quem ouve entende. Responder com はい ou いいえ seco soa duro.',
      },
    ],
  },
  'a1-13': {
    tarefa: {
      contexto: 'No banco, a funcionária diz ao Rafael o que fazer.',
      falas: [
        { quem: 'Funcionária', pecas: ['ここ', 'に', '名前', 'を', '書いて=かいて<書く', 'ください'], pt: 'Escreva o nome aqui, por favor.' },
        { quem: 'Rafael', pecas: ['はい'], pt: 'Certo.' },
        { quem: 'Funcionária', pecas: ['それから', '、', 'カード', 'を', '見せて=みせて<見せる', 'ください'], pt: 'Depois, mostre o cartão.' },
        { quem: 'Rafael', pecas: ['すみません', '、', '何=なん', 'です', 'か'], fim: '？', pt: 'Desculpe, o quê?' },
        { quem: 'Funcionária', pecas: ['カード', 'を', '見せて=みせて<見せる', 'ください'], pt: 'Mostre o cartão, por favor.' },
        { quem: 'Funcionária', pecas: ['あちら', 'に', 'すわって<すわる', 'まって<まつ', 'ください'], pt: 'Sente-se ali e espere, por favor.', nota: 'No banco de verdade você vai ouvir おかけになって おまちください: o mesmo pedido, no jeito de atendimento, que vem no A2.' },
      ],
      pergunta: { pt: 'O que o Rafael faz depois de mostrar o cartão?', certa: 'Senta e espera.', erradas: ['Volta amanhã.', 'Escreve o nome de novo.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Funcionária',
        fala: { pecas: ['ちょっと', 'まって<まつ', 'ください'], pt: 'Espere um pouco, por favor.' },
        respostas: [
          { pecas: ['はい', '、', 'まちます<まつ'], pt: 'Certo, eu espero.' },
          { pecas: ['はい', '、', 'まちました<まつ'], pt: 'Sim, esperei.' },
          { pecas: ['まって<まつ', 'ください'], pt: 'Espere, por favor.' },
        ],
        porque: '〜てください é um pedido: aceita-se dizendo que vai fazer, はい、まちます.',
      },
      {
        quem: 'Professor',
        fala: { pecas: ['まど', 'を', 'あけて<あける', 'ください'], pt: 'Abra a janela, por favor.' },
        respostas: [
          { pecas: ['はい', '、', 'あけます<あける'], pt: 'Certo, eu abro.' },
          { pecas: ['はい', '、', 'しめます<しめる'], pt: 'Certo, eu fecho.' },
          { pecas: ['あけて<あける', 'ください'], pt: 'Abra, por favor.' },
        ],
        porque: 'あけて é abrir; しめる é fechar. Quem recebe o pedido responde com o mesmo verbo: あけます.',
      },
    ],
  },
  'a1-14': {
    tarefa: {
      contexto: 'A Yamada quer saber mais da vida do Rafael.',
      falas: [
        { quem: 'Yamada', pecas: ['ラファエル', 'さん', 'は', 'どこ', 'に', 'すんでいます', 'か'], fim: '？', pt: 'Rafael, onde você mora?' },
        { quem: 'Rafael', pecas: ['駅', 'の', 'ちかく', 'に', 'すんでいます'], pt: 'Moro perto da estação.' },
        { quem: 'Yamada', pecas: ['学校', 'で', '何', 'を', 'ならっています<ならう', 'か'], fim: '？', pt: 'O que você está aprendendo na escola?' },
        { quem: 'Rafael', pecas: ['日本語', 'と', 'かんじ', 'を', 'ならっています<ならう'], pt: 'Estou aprendendo japonês e kanji.' },
        { quem: 'Yamada', pecas: ['いもうと', 'さん', 'は', '何', 'を', 'しています<する', 'か'], fim: '？', pt: 'E a sua irmã, o que ela faz?' },
        { quem: 'Rafael', pecas: ['いもうと', 'は', 'ブラジル', 'で', '会社', 'に', 'つとめています<つとめる'], pt: 'Minha irmã trabalha numa empresa no Brasil.' },
      ],
      pergunta: { pt: 'O que a irmã do Rafael faz?', certa: 'Trabalha numa empresa no Brasil.', erradas: ['Estuda japonês.', 'Faz bico numa loja.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['けっこんしています', 'か'], fim: '？', pt: 'Você é casado?' },
        respostas: [
          { pecas: ['はい', '、', 'けっこんしています'], pt: 'Sim, sou casado.' },
          { pecas: ['いいえ', '、', 'けっこんしています'], pt: 'Não, sou casado.' },
          { pecas: ['かぞく', 'は', '四人=よにん<四', 'です'], pt: 'Somos quatro na família.' },
        ],
        porque: 'Pergunta de sim ou não: はい、けっこんしています. いいえ com o mesmo verbo se contradiz.',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['いま', '何', 'を', 'しています<する', 'か'], fim: '？', pt: 'O que você está fazendo agora?' },
        respostas: [
          { pecas: ['しゅくだい', 'を', 'しています<する'], pt: 'Estou fazendo a lição.' },
          { pecas: ['はい', '、', 'しています<する'], pt: 'Sim, estou fazendo.' },
          { pecas: ['しゅくだい', 'を', 'しました<する'], pt: 'Fiz a lição.' },
        ],
        porque: 'いま…しています pergunta o que está acontecendo agora: responde-se com 〜ています.',
      },
    ],
  },
  'a1-16': {
    tarefa: {
      contexto: 'A Yamada, colega de classe que virou amiga do Rafael, fala de esporte, no jeito casual.',
      falas: [
        { quem: 'Yamada', pecas: ['ラファエル', '、', 'スポーツ', '、', '好き'], fim: '？', pt: 'Rafael, você curte esporte?' },
        { quem: 'Rafael', pecas: ['うん', '、', '好き', 'だ', 'よ'], pt: 'Curto, sim.' },
        { quem: 'Rafael', pecas: ['よく', 'はしる', 'よ'], pt: 'Corro bastante.' },
        { quem: 'Yamada', pecas: ['およぐ'], fim: '？', pt: 'E nadar?' },
        { quem: 'Rafael', pecas: ['ううん', '、', 'およがない<およぐ'], pt: 'Não, não nado.' },
        { quem: 'Yamada', pecas: ['じゃあ', '、', 'あした', 'いっしょに', 'はしる'], fim: '？', pt: 'Então, corremos juntos amanhã?' },
        { quem: 'Rafael', pecas: ['うん', '、', 'はしる', 'よ'], pt: 'Corro, sim.' },
      ],
      pergunta: { pt: 'O que o Rafael não faz?', certa: 'Nadar.', erradas: ['Correr.', 'Praticar esporte.'], fala: 4 },
    },
    imediatas: [
      {
        quem: 'Amigo',
        fala: { pecas: ['これ', '、', '食べる=たべる'], fim: '？', pt: 'Vai comer isto?' },
        respostas: [
          { pecas: ['うん', '、', '食べる=たべる'], pt: 'Vou, sim.' },
          { pecas: ['ううん', '、', '食べる=たべる'], pt: 'Não, vou comer.' },
          { pecas: ['うん', '、', '食べない=たべない<食べる'], pt: 'Sim, não vou comer.' },
        ],
        porque: 'No casual, うん é sim e ううん é não. O resto tem de combinar: うん、食べる.',
      },
      {
        quem: 'Funcionário',
        fala: { pecas: ['ここ', 'で', 'たばこ', 'を', 'すわないで<すう', 'ください'], pt: 'Não fume aqui, por favor.' },
        respostas: [
          { pecas: ['すみません'], pt: 'Desculpe.' },
          { pecas: ['はい', '、', 'すいます<すう'], pt: 'Certo, vou fumar.' },
          { pecas: ['どうぞ'], pt: 'Fique à vontade.' },
        ],
        porque: '〜ないでください pede para não fazer: pede-se desculpa e para.',
      },
    ],
  },
  'a1-17': {
    tarefa: {
      contexto: 'O Rafael e a amiga Yamada falam de praia, no casual.',
      falas: [
        { quem: 'Rafael', pecas: ['やまだ', 'さん', 'は', 'うみ', 'で', 'およいだ<およぐ', 'こと', 'が', 'ある<あります'], fim: '？', pt: 'Yamada, você já nadou no mar?' },
        { quem: 'Yamada', pecas: ['うん', '、', 'きょねん', 'およいだ<およぐ'], pt: 'Já, no ano passado.' },
        { quem: 'Rafael', pecas: ['うみ', 'は', '好き', 'だ', 'けど', '、', 'まだ', 'およいだ<およぐ', 'こと', 'ない<あります'], pt: 'Gosto do mar, mas ainda não nadei.' },
        { quem: 'Yamada', pecas: ['来年', 'いっしょに', '行かない=いかない<行く'], fim: '？', pt: 'Vamos juntos no ano que vem?' },
        { quem: 'Yamada', pecas: ['行く', 'まえに', '、', 'ちず', 'を', '見たい=みたい<見る'], pt: 'Antes de ir, quero ver o mapa.' },
        { quem: 'Rafael', pecas: ['うん', '、', 'ごはん', 'を', '食べて=たべて<食べる', 'から', '、', 'いっしょに', '見ない=みない<見る'], fim: '？', pt: 'Tá. Depois de comer, vamos ver juntos?' },
      ],
      pergunta: { pt: 'Quando eles vão ver o mapa?', certa: 'Depois de comer.', erradas: ['Antes de comer.', 'No ano que vem.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['しゅくだい', 'は', 'いつ', 'します', 'か'], fim: '？', pt: 'Quando você vai fazer a lição?' },
        respostas: [
          { pecas: ['ごはん', 'を', '食べて=たべて<食べる', 'から', 'します'], pt: 'Depois de comer.' },
          { pecas: ['ごはん', 'を', '食べました=たべました<食べる'], pt: 'Comi.' },
          { pecas: ['しゅくだい', 'が', 'あります'], pt: 'Tenho lição.' },
        ],
        porque: 'いつ pergunta quando; 〜てから diz depois de quê.',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['おんせん', 'に', '入った=はいった<入る', 'こと', 'が', 'あります', 'か'], fim: '？', pt: 'Você já entrou num onsen?' },
        respostas: [
          { pecas: ['はい', '、', '一回', 'あります'], pt: 'Sim, uma vez.' },
          { pecas: ['はい', '、', '入ります=はいります<入る'], pt: 'Sim, vou entrar.' },
          { pecas: ['いいえ', '、', 'あります'], pt: 'Não, já entrei.' },
        ],
        porque: '〜たことがありますか pergunta se já fez alguma vez: responde-se com あります ou ありません.',
      },
    ],
  },
  'a1-15': {
    tarefa: {
      contexto: 'Na biblioteca, o Rafael pergunta o que pode fazer.',
      falas: [
        { quem: 'Rafael', pecas: ['ここ', 'で', '本', 'を', '読んでも=よんでも<読む', 'いい', 'です', 'か'], fim: '？', pt: 'Posso ler o livro aqui?' },
        { quem: 'Funcionária', pecas: ['はい', '、', 'どうぞ'], pt: 'Pode, fique à vontade.' },
        { quem: 'Rafael', pecas: ['コーヒー', 'を', '飲んでも=のんでも<飲む', 'いい', 'です', 'か'], fim: '？', pt: 'Posso tomar café?' },
        { quem: 'Funcionária', pecas: ['いいえ', '、', 'ここ', 'で', '飲んでは=のんでは<飲む', 'いけません'], pt: 'Não, aqui não se pode beber.' },
        { quem: 'Funcionária', pecas: ['外', 'で', '飲んで=のんで<飲む', 'ください'], pt: 'Beba lá fora, por favor.' },
        { quem: 'Rafael', pecas: ['すみません'], pt: 'Desculpe.' },
      ],
      pergunta: { pt: 'Onde o Rafael pode tomar o café?', certa: 'Lá fora.', erradas: ['Na biblioteca.', 'Em lugar nenhum.'], fala: 4 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['まど', 'を', 'あけても<あける', 'いい', 'です', 'か'], fim: '？', pt: 'Posso abrir a janela?' },
        respostas: [
          { pecas: ['はい', '、', 'どうぞ'], pt: 'Pode, à vontade.' },
          { pecas: ['はい', '、', 'あけました<あける'], pt: 'Sim, abri.' },
          { pecas: ['いいえ', '、', 'あけません<あける'], pt: 'Não, não abro.' },
        ],
        porque: 'Pedem permissão: responde-se はい、どうぞ.',
      },
      {
        quem: 'Funcionário',
        fala: { pecas: ['ここ', 'で', 'たばこ', 'を', 'すっては<すう', 'いけません'], pt: 'Aqui não se pode fumar.' },
        respostas: [
          { pecas: ['すみません'], pt: 'Desculpe.' },
          { pecas: ['いい', 'です'], pt: 'Pode.' },
          { pecas: ['はい', '、', 'すいます<すう'], pt: 'Sim, eu fumo.' },
        ],
        porque: 'Chamaram a sua atenção: pede-se desculpa.',
      },
    ],
  },
  'a1-18': {
    tarefa: {
      contexto: 'Na farmácia, o Rafael pede um remédio.',
      falas: [
        { quem: 'Rafael', pecas: ['すみません', '、', 'ねつ', 'が', 'ある<あります', 'んです'], pt: 'Com licença, estou com febre.' },
        { quem: 'Farmacêutica', pecas: ['いつ', 'から', 'です', 'か'], fim: '？', pt: 'Desde quando?' },
        { quem: 'Rafael', pecas: ['きのう', 'の', 'よる', 'から', 'です'], pt: 'Desde ontem à noite.' },
        { quem: 'Farmacêutica', pecas: ['この', '薬', 'を', 'ばんごはん', 'の', 'あとで', '飲んで=のんで<飲む', 'ください'], pt: 'Tome este remédio depois do jantar.' },
        { quem: 'Farmacêutica', pecas: ['おさけ', 'は', '飲まない=のまない<飲む', 'ほう', 'が', 'いい', 'です', 'よ'], pt: 'É melhor não beber álcool.' },
        { quem: 'Rafael', pecas: ['ありがとうございます'], pt: 'Obrigado.' },
      ],
      pergunta: { pt: 'Quando o Rafael deve tomar o remédio?', certa: 'Depois do jantar.', erradas: ['Antes de dormir.', 'De manhã, em jejum.'], fala: 3 },
    },
    imediatas: [
      {
        quem: 'Chefe',
        fala: { pecas: ['どうして', '休んだ=やすんだ<休む', 'んです', 'か'], fim: '？', pt: 'Por que você faltou?' },
        respostas: [
          { pecas: ['すみません', '、', 'ねつ', 'が', 'あった<あります', 'から', 'です'], pt: 'Desculpe, é que eu estava com febre.' },
          { pecas: ['休みました=やすみました<休む'], pt: 'Faltei.' },
          { pecas: ['きのう', 'です'], pt: 'Foi ontem.' },
        ],
        porque: 'どうして pede o motivo: 〜からです. Com o chefe, vem antes すみません.',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['だいじょうぶ', 'です', 'か'], fim: '？', pt: 'Você está bem?' },
        respostas: [
          { pecas: ['はい', '、', 'もう', '元気', 'です'], pt: 'Sim, já estou bem.' },
          { pecas: ['だいじょうぶ', 'です', 'か'], fim: '？', pt: 'Você está bem?' },
          { pecas: ['いいえ', '、', '元気', 'です'], pt: 'Não, estou bem.' },
        ],
        porque: 'Diz-se como está. いいえ com 元気です se contradiz.',
      },
    ],
  },
  'a1-19': {
    tarefa: {
      contexto: 'O Rafael e a amiga Yamada combinam de ir à montanha, no casual.',
      falas: [
        { quem: 'Yamada', pecas: ['あした', 'の', '天気', 'は', 'どう'], fim: '？', pt: 'Como vai estar o tempo amanhã?' },
        { quem: 'Rafael', pecas: ['テレビ', 'で', '天気', 'を', '見た=みた<見る'], pt: 'Vi a previsão do tempo na TV.' },
        { quem: 'Rafael', pecas: ['あした', 'は', '雨', 'だ', 'と', 'おもう'], pt: 'Acho que amanhã chove.' },
        { quem: 'Yamada', pecas: ['雨', 'の', '山', 'は', 'あぶない', 'ね'], pt: 'Montanha com chuva é perigoso.' },
        { quem: 'Yamada', pecas: ['日曜日', 'は', 'どう'], fim: '？', pt: 'E domingo?' },
        { quem: 'Rafael', pecas: ['日曜日', 'は', 'はれる', 'と', 'おもう'], pt: 'Acho que domingo faz sol.' },
        { quem: 'Yamada', pecas: ['じゃあ', '、', '日曜日', 'に', '行かない=いかない<行く'], fim: '？', pt: 'Então, vamos no domingo?' },
      ],
      pergunta: { pt: 'Quando eles vão à montanha?', certa: 'No domingo.', erradas: ['Amanhã.', 'No sábado.'], fala: 6 },
    },
    imediatas: [
      {
        quem: 'Colega',
        fala: { pecas: ['ブラジル', 'と', '日本', 'と', 'どちら', 'が', 'あつい', 'です', 'か'], fim: '？', pt: 'Qual é mais quente, o Brasil ou o Japão?' },
        respostas: [
          { pecas: ['ブラジル', 'の', 'ほう', 'が', 'あつい', 'です'], pt: 'O Brasil é mais quente.' },
          { pecas: ['日本', 'も', 'あつい', 'です'], pt: 'O Japão também é quente.' },
          { pecas: ['ブラジル', 'は', 'あつい', 'です', 'か'], fim: '？', pt: 'O Brasil é quente?' },
        ],
        porque: 'Entre dois, responde-se com 〜のほうが〜です, e não com sim ou não.',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['さむく<さむい', 'なりました', 'ね'], pt: 'Esfriou, né.' },
        respostas: [
          { pecas: ['はい', '、', 'さむい', 'です', 'ね'], pt: 'É, está frio.' },
          { pecas: ['はい', '、', 'さむかった<さむい', 'です'], pt: 'Sim, estava frio.' },
          { pecas: ['さむい', 'です', 'か'], fim: '？', pt: 'Está com frio?' },
        ],
        porque: 'É um comentário sobre o tempo: concorda-se com ね.',
      },
    ],
  },
};
