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
          { pecas: ['けんぶつ', 'は', 'たのしかった<たのしい', 'です'], pt: 'O passeio foi divertido.' },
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
          { pecas: ['いいえ', '、', '持ちません=もちません<持つ'], pt: 'Não, não levo.' },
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
          { pecas: ['切手', 'を', 'もらいました<もらう'], pt: 'Ganhei selos.' },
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
        { quem: 'Vendedora', pecas: ['レシート', 'は', 'あります', 'か'], fim: '？', pt: 'Está com a nota fiscal?' },
        { quem: 'Rafael', pecas: ['はい', '、', 'これ', 'です'], pt: 'Sim, aqui está.' },
        { quem: 'Vendedora', pecas: ['大きい', 'サイズ', 'は', '一つ', 'しか', 'ありません<あります', 'が', '、', 'いい', 'です', 'か'], fim: '？', pt: 'Do tamanho maior só tem uma, tudo bem?' },
        { quem: 'Rafael', pecas: ['はい', '、', 'しちゃくしつ', 'は', 'どこ', 'です', 'か'], fim: '？', pt: 'Tudo bem. Onde é o provador?' },
        { quem: 'Vendedora', pecas: ['あの', 'ドア', 'を', '開ける=あける<開ける', 'と', '、', '右', 'に', 'あります'], pt: 'Abrindo aquela porta, fica à direita.' },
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
        quem: 'Amiga',
        fala: { pecas: ['新しい', 'のに', '、', 'もう', 'こわれました<こわれる'], pt: 'É novo e já quebrou!' },
        respostas: [
          { pecas: ['店', 'で', 'こうかんして<こうかんする', 'もらいましょう<もらう'], pt: 'Vamos pedir para trocar na loja.' },
          { pecas: ['新しい', 'です', 'ね'], pt: 'É novo, né.' },
          { pecas: ['もう', '買いました=かいました<買う'], pt: 'Já comprei.' },
        ],
        porque: 'のに traz a queixa: uma coisa nova quebrou. A resposta útil propõe a troca.',
      },
    ],
  },
  'a2-07': {
    tarefa: {
      contexto: 'O Rafael liga para uma loja que procura funcionário.',
      falas: [
        { quem: 'Rafael', pecas: ['すみません', '、', 'アルバイト', 'の', 'ぼしゅう', 'を', '見ました=みました<見る'], pt: 'Com licença, vi o anúncio da vaga.' },
        { quem: 'Gerente', pecas: ['シフト', 'は', 'しんや', 'です', 'が', '、', 'だいじょうぶ', 'です', 'か'], fim: '？', pt: 'O turno é de madrugada, tudo bem?' },
        { quem: 'Rafael', pecas: ['はい', '、', 'ひるま', 'は', '日本語', 'を', 'べんきょうして<べんきょうする', 'います'], pt: 'Tudo, de dia eu estudo japonês.' },
        { quem: 'Gerente', pecas: ['あした', 'めんせつ', 'を', 'する', 'こと', 'に', 'しましょう<する'], pt: 'Vamos fazer a entrevista amanhã.' },
        { quem: 'Gerente', pecas: ['りれきしょ', 'を', 'わすれない<わすれる', 'ように', '持ってきて=もってきて<持ってくる', 'ください'], pt: 'Não esqueça de trazer o currículo.' },
        { quem: 'Rafael', pecas: ['はい', '、', '分かりました=わかりました<分かる'], pt: 'Certo, entendi.' },
        { quem: 'Rafael', pecas: ['あした', '三時=さんじ<三', 'に', '行きます=いきます<行く'], pt: 'Vou amanhã às três.' },
      ],
      pergunta: { pt: 'O que o Rafael precisa levar amanhã?', certa: 'O currículo.', erradas: ['O passe de trem.', 'O uniforme.'], fala: 4 },
    },
    imediatas: [
      {
        quem: 'Gerente',
        fala: { pecas: ['どうして', 'ここ', 'で', '働きたい=はたらきたい<働く', 'んです', 'か'], fim: '？', pt: 'Por que você quer trabalhar aqui?' },
        respostas: [
          { pecas: ['日本語', 'の', 'れんしゅう', 'の', 'ため', 'です'], pt: 'É para treinar o japonês.' },
          { pecas: ['ここ', 'で', '働きました=はたらきました<働く'], pt: 'Trabalhei aqui.' },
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
      contexto: 'O Rafael chega a uma empresa para a entrevista.',
      falas: [
        { quem: 'Rafael', pecas: ['はじめまして', '、', 'ラファエル', 'と', 'もうします<もうす'], pt: 'Muito prazer, eu me chamo Rafael.' },
        { quem: 'Rafael', pecas: ['三時=さんじ<三', 'から', 'めんせつ', 'です'], pt: 'Tenho entrevista às três.' },
        { quem: 'Recepcionista', pecas: ['ぶちょう', 'は', 'もうすぐ', 'まいります<まいる'], pt: 'O chefe já vem.' },
        { quem: 'Recepcionista', pecas: ['こちら', 'に', 'どうぞ'], pt: 'Por aqui, por favor.' },
        { quem: 'Chefe', pecas: ['日本', 'に', 'は', 'いつ', 'いらっしゃいました<いらっしゃる', 'か'], fim: '？', pt: 'Quando o senhor veio ao Japão?' },
        { quem: 'Rafael', pecas: ['きょねん', 'まいりました<まいる'], pt: 'Vim no ano passado.' },
        { quem: 'Chefe', pecas: ['とくいな<とくい', 'こと', 'は', '何', 'です', 'か'], fim: '？', pt: 'Em que você é bom?' },
        { quem: 'Rafael', pecas: ['りょうり', 'が', 'とくい', 'です'], pt: 'Sou bom de cozinha.' },
      ],
      pergunta: { pt: 'Quando o Rafael veio ao Japão?', certa: 'No ano passado.', erradas: ['Este ano.', 'Há dois anos.'], fala: 5 },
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
          { pecas: ['しょうしょう', 'まって<まつ', 'いただけません<いただく', 'か'], pt: 'Poderia esperar um instante?' },
          { pecas: ['ぶちょう', 'に', 'まいります<まいる'], pt: 'Vou até o chefe.' },
          { pecas: ['いいえ', '、', 'わたし', 'は', 'いらっしゃいません<いらっしゃる'], pt: 'Não, eu não estou.' },
        ],
        porque: 'Antes de chamar o chefe, pede-se com cuidado que a pessoa espere. いらっしゃる nunca vai para você mesmo.',
      },
    ],
  },
  'a2-09': {
    tarefa: {
      contexto: 'No primeiro dia, a Yamada explica a manhã ao Rafael.',
      falas: [
        { quem: 'Yamada', pecas: ['かいぎ', 'は', '九時', 'に', '始まります=はじまります<始まる'], pt: 'A reunião começa às nove.' },
        { quem: 'Yamada', pecas: ['その', 'まえに', 'パソコン', 'を', 'つけて<つける', 'おいて<おく', 'ください'], pt: 'Antes disso, deixe o computador ligado.' },
        { quem: 'Rafael', pecas: ['はい', '、', '分かりました=わかりました<分かる'], pt: 'Certo, entendi.' },
        { quem: 'Rafael', pecas: ['すみません', '、', 'かいぎしつ', 'は', 'どこ', 'です', 'か'], fim: '？', pt: 'Com licença, onde é a sala de reunião?' },
        { quem: 'Yamada', pecas: ['となり', 'の', 'へや', 'です'], pt: 'É a sala ao lado.' },
        { quem: 'Rafael', pecas: ['かいぎ', 'の', 'メモ', 'は', 'わたし', 'に', 'させて<する', 'ください'], pt: 'Deixe que eu faço as anotações da reunião.' },
        { quem: 'Yamada', pecas: ['ありがとうございます'], pt: 'Obrigada.' },
        { quem: 'Yamada', pecas: ['かいぎ', 'が', '終わったら=おわったら<終わる', '、', 'メモ', 'を', 'かちょう', 'に', '見せて=みせて<見せる', 'ください'], pt: 'Quando a reunião acabar, mostre as anotações ao chefe de seção.' },
      ],
      pergunta: { pt: 'O que o Rafael deve fazer antes da reunião?', certa: 'Ligar o computador.', erradas: ['Mostrar as anotações ao chefe.', 'Arrumar a sala.'], fala: 1 },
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
        quem: 'Chefe',
        fala: { pecas: ['パソコン', 'の', 'ソフト', 'は', 'もう', '使えます=つかえます<使う', 'か'], fim: '？', pt: 'Já consegue usar o programa?' },
        respostas: [
          { pecas: ['すみません', '、', 'まだ', 'です'], pt: 'Desculpe, ainda não.' },
          { pecas: ['はい', '、', '使って=つかって<使う', 'しまいました<しまう'], pt: 'Sim, acabei usando sem querer.' },
          { pecas: ['ソフト', 'を', '始めて=はじめて<始める', 'ください'], pt: 'Comece o programa.' },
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
        { quem: 'Rafael', pecas: ['せいふく', 'も', 'きなければ<きる', 'なりません<なる', 'か'], fim: '？', pt: 'O uniforme também é obrigatório?' },
        { quem: 'Chefe', pecas: ['いいえ', '、', 'きょう', 'は', 'きなくても<きる', 'いい', 'です'], pt: 'Não, hoje não precisa.' },
        { quem: 'Chefe', pecas: ['きかい', 'が', '止まったら=とまったら<止まる', '、', 'さわらないで<さわる', 'ください'], pt: 'Se a máquina parar, não toque nela.' },
        { quem: 'Chefe', pecas: ['わたし', 'に', 'ほうこくして<ほうこくする', 'ください'], pt: 'E me avise.' },
        { quem: 'Rafael', pecas: ['はい', '、', '分かりました=わかりました<分かる'], pt: 'Certo, entendi.' },
      ],
      pergunta: { pt: 'O que fazer se a máquina parar?', certa: 'Não tocar e avisar o chefe.', erradas: ['Desligar e ligar de novo.', 'Tirar as luvas.'], fala: 4 },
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
        fala: { pecas: ['あした', 'は', '早く=はやく<早い', '来なくても=こなくても<来る', 'いい', 'です', 'よ'], pt: 'Amanhã não precisa vir cedo.' },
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
        { quem: 'Recepcionista', pecas: ['きょう', 'は', 'どう', 'しました<する', 'か'], fim: '？', pt: 'O que houve hoje?' },
        { quem: 'Rafael', pecas: ['きのう', 'から', 'せき', 'が', '出て=でて<出る', '、', 'ねつ', 'も', 'あります'], pt: 'Desde ontem estou com tosse, e tenho febre também.' },
        { quem: 'Recepcionista', pecas: ['インフルエンザ', 'かもしれません', 'ね'], pt: 'Pode ser gripe.' },
        { quem: 'Recepcionista', pecas: ['ほけんしょう', 'を', '見せて=みせて<見せる', 'ください'], pt: 'Mostre a carteirinha do seguro, por favor.' },
        { quem: 'Rafael', pecas: ['はい', '、', 'これ', 'です'], pt: 'Sim, aqui está.' },
        { quem: 'Recepcionista', pecas: ['しんさつ', 'の', 'まえに', '、', 'この', '紙', 'に', '書いて=かいて<書く', 'ください'], pt: 'Antes da consulta, preencha este papel.' },
        { quem: 'Recepcionista', pecas: ['書いたら=かいたら<書く', '、', 'あちら', 'で', '待って=まって<待つ', 'ください'], pt: 'Depois de preencher, espere ali.' },
      ],
      pergunta: { pt: 'O que o Rafael deve fazer antes da consulta?', certa: 'Preencher um papel.', erradas: ['Tomar uma injeção.', 'Ir à farmácia.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Amiga',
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
        fala: { pecas: ['たなか', 'さん', 'は', 'きょう', '休み', 'らしい', 'です', 'よ'], pt: 'Parece que o Tanaka não vem hoje.' },
        respostas: [
          { pecas: ['かぜ', 'でしょう', 'か'], fim: '？', pt: 'Será que é resfriado?' },
          { pecas: ['たなか', 'さん', 'は', '来ました=きました<来る', 'よ'], pt: 'O Tanaka veio, sim.' },
          { pecas: ['はい', '、', '休みました=やすみました<休む'], pt: 'Sim, eu faltei.' },
        ],
        porque: 'らしい traz algo que se ouviu dizer; o natural é imaginar o motivo.',
      },
    ],
  },
  'a2-12': {
    tarefa: {
      contexto: 'A Yamada ensina o Rafael a fazer missoshiru.',
      falas: [
        { quem: 'Yamada', pecas: ['まず', 'なべ', 'で', 'ゆ', 'を', 'わかして<わかす', 'ください'], pt: 'Primeiro, ferva água na panela.' },
        { quem: 'Yamada', pecas: ['ゆ', 'が', 'わいたら<わく', '、', '野菜', 'を', 'いれます<いれる'], pt: 'Quando a água ferver, ponha as verduras.' },
        { quem: 'Rafael', pecas: ['みそ', 'は', 'いつ', 'いれます<いれる', 'か'], fim: '？', pt: 'E o missô, quando eu ponho?' },
        { quem: 'Yamada', pecas: ['野菜', 'が', 'やわらかく<やわらかい', 'なって<なる', 'から', 'です'], pt: 'Depois que as verduras ficarem macias.' },
        { quem: 'Yamada', pecas: ['みそ', 'を', 'いれたら<いれる', '、', 'わかさないで<わかす', 'ください'], pt: 'Depois de pôr o missô, não deixe ferver.' },
        { quem: 'Rafael', pecas: ['ちょっと', '味', 'を', '見ても=みても<見る', 'いい', 'です', 'か'], fim: '？', pt: 'Posso provar um pouco?' },
        { quem: 'Yamada', pecas: ['どうぞ'], pt: 'Fique à vontade.' },
        { quem: 'Rafael', pecas: ['おいしい', 'です', 'ね'], pt: 'Está gostoso.' },
      ],
      pergunta: { pt: 'Quando se põe o missô?', certa: 'Depois que as verduras ficam macias.', erradas: ['Antes de ferver a água.', 'Junto com as verduras.'], fala: 3 },
    },
    imediatas: [
      {
        quem: 'Amigo',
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
        fala: { pecas: ['テレビ', 'を', '見ながら=みながら<見る', '食べないで=たべないで<食べる', 'ください'], pt: 'Não coma vendo TV.' },
        respostas: [
          { pecas: ['すみません'], pt: 'Desculpa.' },
          { pecas: ['テレビ', 'を', '見ました=みました<見る'], pt: 'Vi TV.' },
          { pecas: ['はい', '、', '食べましょう=たべましょう<食べる'], pt: 'Tá, vamos comer.' },
        ],
        porque: 'É uma bronca: o natural é pedir desculpa.',
      },
    ],
  },
  'a2-13': {
    tarefa: {
      contexto: 'A Yamada convida o Rafael para o fim de semana.',
      falas: [
        { quem: 'Yamada', pecas: ['今度', 'の', '日曜日', '、', '何か', 'よてい', 'が', 'あります', 'か'], fim: '？', pt: 'Tem algum plano para o domingo?' },
        { quem: 'Rafael', pecas: ['いいえ', '、', '何も', 'ありません<あります'], pt: 'Não, nenhum.' },
        { quem: 'Yamada', pecas: ['コンサート', 'に', '行きません=いきません<行く', 'か'], fim: '？', pt: 'Não quer ir a um show?' },
        { quem: 'Rafael', pecas: ['いい', 'です', 'ね'], pt: 'Boa.' },
        { quem: 'Rafael', pecas: ['コンサート', 'の', 'まえに', '、', 'カラオケ', 'でも', 'どう', 'です', 'か'], fim: '？', pt: 'Antes do show, que tal um karaokê?' },
        { quem: 'Yamada', pecas: ['歌う', 'の', 'は', 'にがて', 'です'], pt: 'Cantar não é comigo.' },
        { quem: 'Yamada', pecas: ['かいがん', 'を', '歩いたり=あるいたり<歩く', '、', 'お茶', 'を', '飲んだり=のんだり<飲む', 'しません<する', 'か'], fim: '？', pt: 'Que tal caminhar pela praia e tomar um chá?' },
        { quem: 'Rafael', pecas: ['いい', 'です', 'よ'], pt: 'Pode ser.' },
      ],
      pergunta: { pt: 'O que eles vão fazer antes do show?', certa: 'Caminhar pela praia e tomar chá.', erradas: ['Cantar no karaokê.', 'Ver um filme.'], fala: 6 },
    },
    imediatas: [
      {
        quem: 'Amigo',
        fala: { pecas: ['日曜日', 'は', '何', 'を', 'しました<する', 'か'], fim: '？', pt: 'O que você fez no domingo?' },
        respostas: [
          { pecas: ['映画', 'を', '見たり=みたり<見る', '、', 'ゲーム', 'を', 'したり<する', 'しました<する'], pt: 'Vi filme, joguei videogame...' },
          { pecas: ['映画', 'を', '見ましょう=みましょう<見る'], pt: 'Vamos ver um filme.' },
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
        { quem: 'Professor', pecas: ['まず', 'ふくしゅう', 'から', '始めなさい=はじめなさい<始める'], pt: 'Comece pela revisão.' },
        { quem: 'Rafael', pecas: ['はい', '、', 'がんばります<がんばる'], pt: 'Certo, vou me esforçar.' },
      ],
      pergunta: { pt: 'O que o professor manda fazer primeiro?', certa: 'Começar pela revisão.', erradas: ['Ler o dicionário.', 'Fazer a redação.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Professor',
        fala: { pecas: ['作文', 'は', 'もう', '出しました=だしました<出す', 'か'], fim: '？', pt: 'Já entregou a redação?' },
        respostas: [
          { pecas: ['すみません', '、', 'あした', '出します=だします<出す'], pt: 'Desculpe, entrego amanhã.' },
          { pecas: ['作文', 'を', '出して=だして<出す', 'ください'], pt: 'Entregue a redação.' },
          { pecas: ['いいえ', '、', 'もう', '出しました=だしました<出す'], pt: 'Não, já entreguei.' },
        ],
        porque: 'Ainda não entregou: pede-se desculpa e diz quando vai entregar.',
      },
      {
        quem: 'Amigo',
        fala: { pecas: ['日本語', 'が', 'じょうずに<じょうず', 'なりました', 'ね'], pt: 'Seu japonês melhorou, né.' },
        respostas: [
          { pecas: ['いいえ', '、', 'まだまだ', 'です'], pt: 'Que nada, ainda falta muito.' },
          { pecas: ['はい', '、', 'じょうず', 'です'], pt: 'Sim, eu sou bom.' },
          { pecas: ['日本語', 'が', 'じょうずに<じょうず', 'なりたい<なる', 'です'], pt: 'Quero ficar bom em japonês.' },
        ],
        porque: 'Diante de um elogio, o costume é responder com modéstia: いいえ、まだまだです. Só まだです seria "ainda não", como de uma tarefa por fazer.',
      },
    ],
  },
  'a2-15': {
    tarefa: {
      contexto: 'O Rafael conta para a Yamada sobre a família.',
      falas: [
        { quem: 'Yamada', pecas: ['ラファエル', 'さん', 'の', '家族', 'は', '何人=なんにん', 'です', 'か'], fim: '？', pt: 'Quantas pessoas tem a sua família?' },
        { quem: 'Rafael', pecas: ['父', 'と', '母', 'と', '妹', 'が', 'います'], pt: 'Tenho pai, mãe e uma irmã mais nova.' },
        { quem: 'Yamada', pecas: ['妹', 'さん', 'は', '何さい', 'です', 'か'], fim: '？', pt: 'Quantos anos tem a sua irmã?' },
        { quem: 'Rafael', pecas: ['高校生', 'です'], pt: 'Está no ensino médio.' },
        { quem: 'Rafael', pecas: ['妹', 'は', '日本', 'に', '来たがって=きたがって<来る', 'います'], pt: 'Minha irmã está louca para vir ao Japão.' },
        { quem: 'Yamada', pecas: ['いい', 'です', 'ね'], pt: 'Que legal.' },
        { quem: 'Rafael', pecas: ['でも', '、', '母', 'に', 'だめ', 'と', '言われました=いわれました<言う'], pt: 'Mas minha mãe disse que não pode.' },
      ],
      pergunta: { pt: 'Quem quer vir ao Japão?', certa: 'A irmã mais nova do Rafael.', erradas: ['A mãe do Rafael.', 'O pai do Rafael.'], fala: 4 },
    },
    imediatas: [
      {
        quem: 'Amigo',
        fala: { pecas: ['どうして', 'かなしい', 'んです', 'か'], fim: '？', pt: 'Por que você está triste?' },
        respostas: [
          { pecas: ['犬', 'が', '死んで=しんで<死ぬ', 'しまった<しまう', 'んです'], pt: 'É que meu cachorro morreu.' },
          { pecas: ['犬', 'を', 'しかりました<しかる'], pt: 'Dei bronca no cachorro.' },
          { pecas: ['かなしい', 'です', 'か'], fim: '？', pt: 'Está triste?' },
        ],
        porque: 'どうして pede o motivo: 〜んです explica.',
      },
      {
        quem: 'Mãe',
        fala: { pecas: ['へや', 'を', 'かたづけて<かたづける', 'ほしい', 'です'], pt: 'Quero que você arrume o quarto.' },
        respostas: [
          { pecas: ['はい', '、', 'あとで', 'かたづけます<かたづける'], pt: 'Tá, arrumo depois.' },
          { pecas: ['へや', 'が', 'ほしい', 'です'], pt: 'Quero um quarto.' },
          { pecas: ['かたづけて<かたづける', 'もらいました<もらう'], pt: 'Arrumaram para mim.' },
        ],
        porque: '〜てほしい é um pedido: responde-se dizendo que vai fazer.',
      },
    ],
  },
  'a2-16': {
    tarefa: {
      contexto: 'O Rafael pergunta o caminho para a biblioteca.',
      falas: [
        { quem: 'Rafael', pecas: ['すみません', '、', '図書館', 'は', 'どこ', 'です', 'か'], fim: '？', pt: 'Com licença, onde fica a biblioteca?' },
        { quem: 'Mulher', pecas: ['この', '道', 'を', 'まっすぐ', '行って=いって<行く', '、', '二つ目', 'の', 'しんごう', 'を', '右', 'に', 'まがって<まがる', 'ください'], pt: 'Siga reto por esta rua e vire à direita no segundo semáforo.' },
        { quem: 'Mulher', pecas: ['公園', 'の', 'となり', 'に', 'あります'], pt: 'Fica ao lado do parque.' },
        { quem: 'Rafael', pecas: ['歩いて=あるいて<歩く', '行けます=いけます<行く', 'か'], fim: '？', pt: 'Dá para ir a pé?' },
        { quem: 'Mulher', pecas: ['少し', 'とおい', 'です', 'よ'], pt: 'É um pouco longe.' },
        { quem: 'Mulher', pecas: ['バス', 'で', '行く', 'とき', 'は', '、', 'あそこ', 'の', 'バスてい', 'から', 'のって<のる', 'ください'], pt: 'Se for de ônibus, pegue naquele ponto.' },
        { quem: 'Rafael', pecas: ['バス', 'で', '行きます=いきます<行く'], pt: 'Vou de ônibus.' },
      ],
      pergunta: { pt: 'Como o Rafael vai à biblioteca?', certa: 'De ônibus.', erradas: ['A pé.', 'De bicicleta.'], fala: 6 },
    },
    imediatas: [
      {
        quem: 'Amigo',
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
      contexto: 'A Yamada e o Rafael combinam o hanami.',
      falas: [
        { quem: 'Yamada', pecas: ['さくら', 'が', 'さきはじめました<さく'], pt: 'As cerejeiras começaram a florir.' },
        { quem: 'Yamada', pecas: ['今度', 'の', '土曜日', '、', '花見', 'に', '行きません=いきません<行く', 'か'], fim: '？', pt: 'Não quer ir ao hanami no sábado?' },
        { quem: 'Rafael', pecas: ['いい', 'です', 'ね'], pt: 'Boa.' },
        { quem: 'Rafael', pecas: ['何', 'を', '持っていきます=もっていきます<持っていく', 'か'], fim: '？', pt: 'O que eu levo?' },
        { quem: 'Yamada', pecas: ['おべんとう', 'は', 'わたし', 'が', '作ります=つくります<作る'], pt: 'A marmita eu faço.' },
        { quem: 'Yamada', pecas: ['ラファエル', 'さん', 'は', 'お茶', 'を', '買って=かって<買う', 'きて<来る', 'ください'], pt: 'Você compra o chá e traz.' },
        { quem: 'Yamada', pecas: ['人', 'が', '多い', 'ので', '、', '朝', '九時', 'に', '公園', 'で', '会いましょう=あいましょう<会う'], pt: 'Como fica cheio, vamos nos encontrar no parque às nove da manhã.' },
      ],
      pergunta: { pt: 'O que o Rafael vai levar?', certa: 'Chá.', erradas: ['A marmita.', 'Uma toalha.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Amigo',
        fala: { pecas: ['今', '何', 'を', 'して<する', 'いる', 'んです', 'か'], fim: '？', pt: 'O que você está fazendo agora?' },
        respostas: [
          { pecas: ['今', '昼ご飯', 'を', '食べている=たべている<食べる', 'ところ', 'です'], pt: 'Estou almoçando.' },
          { pecas: ['昼ご飯', 'を', '食べましょう=たべましょう<食べる'], pt: 'Vamos almoçar.' },
          { pecas: ['はい', '、', 'して<する', 'います'], pt: 'Sim, estou fazendo.' },
        ],
        porque: 'A pergunta é o que você está fazendo agora: 〜ているところです diz que você está no meio da ação. Com 何 na pergunta, はい não responde nada.',
      },
      {
        quem: 'Mãe',
        fala: { pecas: ['まど', 'を', '開けた=あけた<開ける', 'まま', '出かけないで=でかけないで<出かける', 'ください'], pt: 'Não saia deixando a janela aberta.' },
        respostas: [
          { pecas: ['すみません', '、', 'しめます<しめる'], pt: 'Desculpa, vou fechar.' },
          { pecas: ['まど', 'を', '開けました=あけました<開ける'], pt: 'Abri a janela.' },
          { pecas: ['出かけましょう=でかけましょう<出かける'], pt: 'Vamos sair.' },
        ],
        porque: '〜たまま é deixar do jeito que está: a mãe reclama da janela aberta, e o certo é fechar.',
      },
    ],
  },
  'a2-18': {
    tarefa: {
      contexto: 'O Rafael e o Tanaka falam de uma notícia.',
      falas: [
        { quem: 'Tanaka', pecas: ['ニュース', 'を', '見ました=みました<見る', 'か'], fim: '？', pt: 'Você viu o noticiário?' },
        { quem: 'Tanaka', pecas: ['きのう', 'の', 'じしん', 'は', '大きかった=おおきかった<大きい', 'って'], pt: 'Dizem que o terremoto de ontem foi grande.' },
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
        quem: 'Amigo',
        fala: { pecas: ['きょう', 'は', 'きのう', 'ほど', 'さむく<さむい', 'ありません<あります', 'ね'], pt: 'Hoje não está tão frio quanto ontem, né.' },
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
      contexto: 'Na festa de despedida, o Rafael conversa com a Yamada.',
      falas: [
        { quem: 'Yamada', pecas: ['日本', 'の', 'せいかつ', 'は', 'どう', 'でした', 'か'], fim: '？', pt: 'Como foi a vida no Japão?' },
        { quem: 'Rafael', pecas: ['さいしょ', 'は', 'たいへん', 'でした'], pt: 'No começo foi difícil.' },
        { quem: 'Rafael', pecas: ['店長', 'に', 'よく', 'そうじ', 'を', 'させられました<する'], pt: 'O gerente vivia me fazendo limpar.' },
        { quem: 'Yamada', pecas: ['でも', '、', '日本語', 'が', 'じょうずに<じょうず', 'なりました', 'ね'], pt: 'Mas o seu japonês melhorou, né.' },
        { quem: 'Rafael', pecas: ['もっと', '漢字', 'を', '勉強すれば=べんきょうすれば<勉強する', 'よかった<いい', 'です'], pt: 'Devia ter estudado mais kanji.' },
        { quem: 'Yamada', pecas: ['東京', 'に', 'もどって<もどる', 'から', '、', '学校', 'に', '通ったら=かよったら<通う', 'どう', 'です', 'か'], fim: '？', pt: 'Depois de voltar para Tóquio, que tal frequentar uma escola?' },
        { quem: 'Rafael', pecas: ['そう', 'です', 'ね', '、', 'しらべて<しらべる', 'みます<みる'], pt: 'É, vou pesquisar.' },
      ],
      pergunta: { pt: 'O que a Yamada sugere?', certa: 'Frequentar uma escola em Tóquio.', erradas: ['Voltar para o Brasil.', 'Trabalhar mais na loja.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Amigo',
        fala: { pecas: ['あした', '雨', 'かな'], fim: '？', pt: 'Será que chove amanhã?' },
        respostas: [
          { pecas: ['てんきよほう', 'を', '見たら=みたら<見る', 'どう', 'です', 'か'], fim: '？', pt: 'Que tal ver a previsão do tempo?' },
          { pecas: ['雨', 'でした'], pt: 'Choveu.' },
          { pecas: ['あした', 'に', 'します'], pt: 'Deixo para amanhã.' },
        ],
        porque: 'かな é uma dúvida em voz alta; a resposta útil diz como saber: 〜たらどうですか.',
      },
      {
        quem: 'Colega',
        fala: { pecas: ['長い', 'あいだ', 'おせわになりました'], pt: 'Obrigado por tudo durante esse tempo.' },
        respostas: [
          { pecas: ['いいえ', '、', 'また', '会いましょう=あいましょう<会う'], pt: 'Imagina. Vamos nos ver de novo.' },
          { pecas: ['おせわになります'], pt: 'Conto com você desde já.' },
          { pecas: ['はじめまして'], pt: 'Muito prazer.' },
        ],
        porque: 'É uma despedida: responde-se com gentileza e um até a próxima. おせわになります é para o começo.',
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
      contexto: 'A Yamada convida o Rafael para o cinema.',
      falas: [
        { quem: 'Yamada', pecas: ['来週', 'の', '土曜日', '、', 'ひま', 'です', 'か'], fim: '？', pt: 'Você está livre no sábado que vem?' },
        { quem: 'Rafael', pecas: ['すみません', '、', '土曜日', 'は', 'ちょっと'], pt: 'Desculpa, sábado fica difícil.' },
        { quem: 'Yamada', pecas: ['日曜日', 'は', 'ひま', 'です', 'か'], fim: '？', pt: 'E domingo, está livre?' },
        { quem: 'Rafael', pecas: ['はい', '、', '日曜日', 'は', 'ひま', 'です'], pt: 'Domingo estou livre.' },
        { quem: 'Yamada', pecas: ['いっしょに', 'えいが', 'を', '見ません=みません<見る', 'か'], fim: '？', pt: 'Não quer ver um filme comigo?' },
        { quem: 'Rafael', pecas: ['はい', '、', '見ましょう=みましょう<見る'], pt: 'Quero, vamos.' },
      ],
      pergunta: { pt: 'Que dia eles vão ao cinema?', certa: 'No domingo.', erradas: ['No sábado.', 'Hoje.'], fala: 3 },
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
        porque: 'Para recusar com educação, basta 〜はちょっと. Não precisa explicar.',
      },
    ],
  },
  'a1-15': {
    tarefa: {
      contexto: 'O Rafael chega a um onsen.',
      falas: [
        { quem: 'Funcionária', pecas: ['ここ', 'で', 'くつ', 'を', 'ぬいで<ぬぐ', 'ください'], pt: 'Tire os sapatos aqui, por favor.' },
        { quem: 'Rafael', pecas: ['はい'], pt: 'Certo.' },
        { quem: 'Rafael', pecas: ['しゃしん', 'を', 'とっても<とる', 'いい', 'です', 'か'], fim: '？', pt: 'Posso tirar foto?' },
        { quem: 'Funcionária', pecas: ['いいえ', '、', 'おんせん', 'で', 'しゃしん', 'を', 'とっては<とる', 'いけません'], pt: 'Não, no onsen não se pode tirar foto.' },
        { quem: 'Funcionária', pecas: ['たばこ', 'も', 'だめ', 'です'], pt: 'Cigarro também não.' },
        { quem: 'Rafael', pecas: ['すみません'], pt: 'Desculpe.' },
      ],
      pergunta: { pt: 'O que não pode no onsen?', certa: 'Tirar foto.', erradas: ['Tirar os sapatos.', 'Entrar.'], fala: 3 },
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
      contexto: 'O Rafael vai ao médico.',
      falas: [
        { quem: 'Médica', pecas: ['どう', 'しました<する', 'か'], fim: '？', pt: 'O que houve?' },
        { quem: 'Rafael', pecas: ['あたま', 'が', 'いたい', 'んです'], pt: 'Estou com dor de cabeça.' },
        { quem: 'Rafael', pecas: ['ねつ', 'も', 'あります'], pt: 'Também estou com febre.' },
        { quem: 'Médica', pecas: ['かぜ', 'です', 'ね'], pt: 'É resfriado.' },
        { quem: 'Médica', pecas: ['この', '薬', 'を', '飲んで=のんで<飲む', 'ください'], pt: 'Tome este remédio.' },
        { quem: 'Médica', pecas: ['きょう', 'は', 'ねた<ねる', 'ほう', 'が', 'いい', 'です', 'よ'], pt: 'Hoje é melhor dormir.' },
      ],
      pergunta: { pt: 'O que a médica diz para fazer hoje?', certa: 'Dormir.', erradas: ['Ir trabalhar.', 'Voltar amanhã.'], fala: 5 },
    },
    imediatas: [
      {
        quem: 'Chefe',
        fala: { pecas: ['どうして', '休んだ=やすんだ<休む', 'んです', 'か'], fim: '？', pt: 'Por que você faltou?' },
        respostas: [
          { pecas: ['ねつ', 'が', 'あった<あります', 'から', 'です'], pt: 'Porque eu estava com febre.' },
          { pecas: ['休みました=やすみました<休む'], pt: 'Faltei.' },
          { pecas: ['きのう', 'です'], pt: 'Foi ontem.' },
        ],
        porque: 'どうして pede o motivo: 〜からです.',
      },
      {
        quem: 'Amiga',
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
      contexto: 'O Rafael e a Yamada combinam de ir à montanha.',
      falas: [
        { quem: 'Yamada', pecas: ['あした', 'の', '天気', 'は', 'どう', 'です', 'か'], fim: '？', pt: 'Como vai estar o tempo amanhã?' },
        { quem: 'Rafael', pecas: ['テレビ', 'の', '天気', 'を', '見ました=みました<見る'], pt: 'Vi o tempo na TV.' },
        { quem: 'Rafael', pecas: ['あした', 'は', '雨', 'でしょう'], pt: 'Amanhã deve chover.' },
        { quem: 'Yamada', pecas: ['雨', 'の', '山', 'は', 'あぶない', 'です', 'ね'], pt: 'Montanha com chuva é perigoso.' },
        { quem: 'Yamada', pecas: ['日曜日', 'は', 'どう', 'でしょう', 'か'], fim: '？', pt: 'E domingo, como vai ser?' },
        { quem: 'Rafael', pecas: ['日曜日', 'は', 'はれる', 'でしょう'], pt: 'Domingo deve fazer sol.' },
        { quem: 'Yamada', pecas: ['日曜日', 'に', '行きましょう=いきましょう<行く'], pt: 'Vamos no domingo.' },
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
        quem: 'Amigo',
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
