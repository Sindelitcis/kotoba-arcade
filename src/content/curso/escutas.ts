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
          { pecas: ['はい', '、', 'カード', 'です'], pt: 'Sim, é cartão.' },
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
        { quem: 'Recepcionista', pecas: ['ぶちょう', 'は', 'もうすぐ', 'いらっしゃいます<いらっしゃる'], pt: 'O chefe já vem.' },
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
          { pecas: ['いいえ', '、', 'きんえん', 'じゃありません'], pt: 'Não, não é proibido.' },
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
};
