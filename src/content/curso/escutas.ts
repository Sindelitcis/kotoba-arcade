/**
 * Escuta de tarefa e resposta imediata (auditoria de 29/11/2026), no formato do 聴解 do JLPT:
 *
 * - tarefa (課題理解): uma conversa de 6 a 10 falas, só no áudio, e uma pergunta do tipo "o que a
 *   pessoa vai fazer primeiro?". O texto só aparece depois da resposta.
 * - imediatas (即時応答): uma fala só no áudio e três respostas em japonês; a pessoa escolhe a que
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
      contexto: 'A Yamada pergunta ao Rafael sobre as férias de verão.',
      falas: [
        { quem: 'Yamada', pecas: ['なつ休み', 'は', '何', 'を', 'します', 'か'], fim: '？', pt: 'O que você vai fazer nas férias de verão?' },
        { quem: 'Rafael', pecas: ['しま', 'へ', '行こう=いこう<行く', 'と', '思って=おもって<思う', 'います'], pt: 'Estou pensando em ir para uma ilha.' },
        { quem: 'Yamada', pecas: ['いい', 'です', 'ね'], pt: 'Que bom.' },
        { quem: 'Yamada', pecas: ['ひこうき', 'の', 'きっぷ', 'は', 'もう', 'よやくしました<よやくする', 'か'], fim: '？', pt: 'Já reservou a passagem de avião?' },
        { quem: 'Rafael', pecas: ['いいえ', '、', 'まだ', 'です'], pt: 'Não, ainda não.' },
        { quem: 'Rafael', pecas: ['あした', 'ひこうき', 'を', 'よやくして<よやくする', '、', 'それから', 'りょかん', 'を', 'さがす', 'つもり', 'です'], pt: 'Amanhã vou reservar o avião e depois procurar uma pousada.' },
        { quem: 'Yamada', pecas: ['しま', 'の', 'けしき', 'は', 'きっと', 'きれい', 'です', 'よ'], pt: 'A paisagem da ilha com certeza é linda.' },
      ],
      pergunta: { pt: 'O que o Rafael vai fazer primeiro?', certa: 'Reservar a passagem de avião.', erradas: ['Procurar uma pousada.', 'Ir ao aeroporto.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Amigo',
        fala: { pecas: ['いっしょに', 'けんぶつしよう<けんぶつする'], pt: 'Vamos passear juntos!' },
        respostas: [
          { pecas: ['うん', '、', '行こう=いこう<行く'], pt: 'Vamos!' },
          { pecas: ['いいえ', '、', 'けんぶつ', 'です'], pt: 'Não, é um passeio.' },
          { pecas: ['はい', '、', 'けんぶつしました<けんぶつする'], pt: 'Sim, passeei.' },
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
        quem: 'Amigo',
        fala: { pecas: ['あたらしい', 'へや', 'は', 'どう', 'です', 'か'], fim: '？', pt: 'Que tal o quarto novo?' },
        respostas: [
          { pecas: ['明るくて=あかるくて<明るい', '住みやすい=すみやすい<住む', 'です'], pt: 'É claro e bom de morar.' },
          { pecas: ['駅前', 'に', '住みます=すみます<住む'], pt: 'Vou morar em frente à estação.' },
          { pecas: ['いいえ', '、', 'へや', 'じゃありません'], pt: 'Não, não é um quarto.' },
        ],
        porque: 'A pergunta pede uma opinião sobre o quarto: a resposta diz como ele é.',
      },
      {
        quem: 'Corretor',
        fala: { pecas: ['この', 'へや', 'は', 'せまそう<せまい', 'です', 'ね'], pt: 'Este quarto parece apertado, né.' },
        respostas: [
          { pecas: ['ええ', '、', 'でも', 'やちん', 'が', '安い', 'です'], pt: 'É, mas o aluguel é barato.' },
          { pecas: ['いいえ', '、', 'せまい', 'です'], pt: 'Não, é apertado.' },
          { pecas: ['はい', '、', 'へや', 'です'], pt: 'Sim, é um quarto.' },
        ],
        porque: 'Concorda que parece apertado e mostra o lado bom: ええ、でも…',
      },
    ],
  },
  'a2-03': {
    tarefa: {
      contexto: 'No dia da mudança, o Rafael conversa com a Yamada.',
      falas: [
        { quem: 'Yamada', pecas: ['ひっこし', 'は', 'たいへん', 'でした', 'ね'], pt: 'A mudança foi puxada, né.' },
        { quem: 'Rafael', pecas: ['たなか', 'さん', 'が', 'かぐ', 'を', '運んで=はこんで<運ぶ', 'くれました<くれる'], pt: 'O Tanaka carregou os móveis para mim.' },
        { quem: 'Yamada', pecas: ['ダンボール', 'は', 'もう', 'すてました<すてる', 'か'], fim: '？', pt: 'Já jogou fora as caixas?' },
        { quem: 'Rafael', pecas: ['いいえ', '、', 'まだ', 'です'], pt: 'Não, ainda não.' },
        { quem: 'Rafael', pecas: ['きょう', 'は', 'となり', 'の', '人', 'に', 'あいさつします<あいさつする'], pt: 'Hoje vou cumprimentar o vizinho.' },
        { quem: 'Rafael', pecas: ['ダンボール', 'は', 'その', 'あとで', 'すてます<すてる'], pt: 'As caixas eu jogo fora depois.' },
        { quem: 'Yamada', pecas: ['おかし', 'を', '持っていって=もっていって<持っていく', 'ください'], pt: 'Leve um docinho.' },
      ],
      pergunta: { pt: 'O que o Rafael vai fazer primeiro?', certa: 'Cumprimentar o vizinho.', erradas: ['Jogar fora as caixas.', 'Carregar os móveis.'], fala: 4 },
    },
    imediatas: [
      {
        quem: 'Vizinho',
        fala: { pecas: ['にもつ', 'を', '持ちましょう=もちましょう<持つ', 'か'], fim: '？', pt: 'Quer que eu leve a bagagem?' },
        respostas: [
          { pecas: ['すみません', '、', 'ありがとうございます'], pt: 'Desculpe o incômodo, obrigado.' },
          { pecas: ['はい', '、', '持ちました=もちました<持つ'], pt: 'Sim, levei.' },
          { pecas: ['いいえ', '、', 'にもつ', 'です'], pt: 'Não, é bagagem.' },
        ],
        porque: '持ちましょうか é uma oferta de ajuda: aceita-se agradecendo.',
      },
      {
        quem: 'Amiga',
        fala: { pecas: ['その', 'かさ', '、', 'だれ', 'に', 'もらいました<もらう', 'か'], fim: '？', pt: 'De quem você ganhou esse guarda-chuva?' },
        respostas: [
          { pecas: ['母', 'が', 'くれました<くれる'], pt: 'Minha mãe me deu.' },
          { pecas: ['母', 'に', 'あげました<あげる'], pt: 'Dei para minha mãe.' },
          { pecas: ['かさ', 'を', '貸しました=かしました<貸す'], pt: 'Emprestei o guarda-chuva.' },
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
        { quem: 'Funcionária', pecas: ['ざいりゅうカード', 'を', '持って=もって<持つ', 'います', 'か'], fim: '？', pt: 'Está com o cartão de residente?' },
        { quem: 'Rafael', pecas: ['はい', '、', 'これ', 'です'], pt: 'Sim, aqui está.' },
        { quem: 'Funcionária', pecas: ['この', '紙', 'に', 'じゅうしょ', 'と', '名前', 'を', '書いて=かいて<書く', 'ください'], pt: 'Escreva o endereço e o nome neste papel.' },
        { quem: 'Rafael', pecas: ['名前', 'は', 'カタカナ', 'で', '書いても=かいても<書く', 'いい', 'です', 'か'], fim: '？', pt: 'Posso escrever o nome em katakana?' },
        { quem: 'Funcionária', pecas: ['はい', '、', 'いい', 'です', 'よ'], pt: 'Pode, sim.' },
        { quem: 'Funcionária', pecas: ['書いて=かいて<書く', 'から', '、', 'もう一度', 'ここ', 'へ', '来て=きて<来る', 'ください'], pt: 'Depois de escrever, volte aqui.' },
      ],
      pergunta: { pt: 'O que o Rafael tem de fazer agora?', certa: 'Preencher o papel com endereço e nome.', erradas: ['Ir a outro guichê.', 'Mostrar o passaporte.'], fala: 4 },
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
          { pecas: ['いいえ', '、', 'サイン', 'です'], pt: 'Não, é assinatura.' },
          { pecas: ['ここ', 'は', 'どこ', 'です', 'か'], pt: 'Onde é aqui?' },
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
        { quem: 'Atendente', pecas: ['でも', '、', 'りょうきん', 'が', '高い', 'です', 'よ'], pt: 'Mas a tarifa é cara.' },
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
        quem: 'Amigo',
        fala: { pecas: ['切手', 'が', 'ほしい', 'んです', 'が'], pt: 'Eu queria uns selos...' },
        respostas: [
          { pecas: ['切手', 'なら', '、', 'あそこ', 'の', 'まどぐち', 'です', 'よ'], pt: 'Se é selo, é naquele guichê.' },
          { pecas: ['切手', 'を', 'あげました<あげる'], pt: 'Dei os selos.' },
          { pecas: ['はい', '、', '切手', 'です'], pt: 'Sim, é selo.' },
        ],
        porque: 'なら pega o assunto que a pessoa trouxe (selo) e responde a partir dele.',
      },
      {
        quem: 'Funcionária do banco',
        fala: { pecas: ['あんしょうばんごう', 'を', 'わすれたら<わすれる', '、', 'まどぐち', 'へ', '来て=きて<来る', 'ください'], pt: 'Se esquecer a senha, venha ao guichê.' },
        respostas: [
          { pecas: ['はい', '、', '分かりました=わかりました<分かる'], pt: 'Certo, entendi.' },
          { pecas: ['あんしょうばんごう', 'を', 'わすれましょう<わすれる'], pt: 'Vamos esquecer a senha.' },
          { pecas: ['まどぐち', 'を', 'わすれました<わすれる'], pt: 'Esqueci o guichê.' },
        ],
        porque: 'É uma instrução para o caso de esquecer a senha: responde-se que entendeu.',
      },
    ],
  },
};
