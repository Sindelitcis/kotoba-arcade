/**
 * Exemplos dos pontos de gramática do A2 (N4), na mesma notação e com as mesmas regras dos do A1
 * (exemplos.ts): só o que o curso ensinou até a unidade do ponto.
 */
import type { ExemploLinha } from './exemplos';

export const EXEMPLOS_A2: Readonly<Record<string, readonly ExemploLinha[]>> = {
  /* Unidade 1 */
  ikou: [
    { pecas: ['いっしょに', '旅行しよう=りょこうしよう<旅行する'], pt: 'Vamos viajar juntos.' },
    { pecas: ['もう', 'ねよう<ねる'], pt: 'Vamos dormir, já está na hora.' },
    { pecas: ['いっしょに', '食べよう=たべよう<食べる'], pt: 'Vamos comer juntos.' },
    { pecas: ['あした', '、', 'うみ', 'へ', '行こう=いこう<行く'], pt: 'Amanhã vamos para a praia.' },
    { pecas: ['ちょっと', '休もう=やすもう<休む', 'か'], pt: 'Vamos descansar um pouco?' },
  ],
  'to-omou': [
    { pecas: ['なつ休み', 'に', '日本', 'へ', '行こう=いこう<行く', 'と', '思います=おもいます<思う'], pt: 'Penso em ir ao Japão nas férias de verão.' },
    { pecas: ['来年', '、', 'ワーキングホリデー', 'の', 'ビザ', 'を', 'とろう<とる', 'と', '思っています=おもっています<思う'], pt: 'Estou pensando em tirar o visto de working holiday no ano que vem.' },
    { pecas: ['来月', '、', 'りょかん', 'を', 'よやくしよう<よやくする', 'と', '思います=おもいます<思う'], pt: 'Penso em reservar uma pousada no mês que vem.' },
    { pecas: ['今日', 'は', 'うち', 'で', '休もう=やすもう<休む', 'と', '思います=おもいます<思う'], pt: 'Hoje penso em descansar em casa.' },
    { pecas: ['しょうらい', '、', '日本', 'で', 'はたらこう<はたらく', 'と', '思っています=おもっています<思う'], pt: 'Penso em trabalhar no Japão no futuro.' },
  ],
  tsumori: [
    { pecas: ['日本', 'で', 'はたらく', 'つもり', 'です'], pt: 'Pretendo trabalhar no Japão.' },
    { pecas: ['今年', 'は', 'たばこ', 'を', 'すわない<すう', 'つもり', 'です'], pt: 'Este ano, pretendo não fumar.' },
    { pecas: ['来年', '、', 'ワーキングホリデー', 'で', '日本', 'へ', '行く', 'つもり', 'です'], pt: 'Ano que vem pretendo ir ao Japão de working holiday.' },
    { pecas: ['今日', 'は', '出かけない=でかけない<出かける', 'つもり', 'です'], pt: 'Hoje não pretendo sair.' },
    { pecas: ['なつ休み', 'は', '何=なに', 'を', 'する', 'つもり', 'です', 'か'], pt: 'O que você pretende fazer nas férias de verão?' },
  ],
  yotei: [
    { pecas: ['ひこうき', 'は', '四時', 'に', '着く', 'よてい', 'です'], pt: 'O avião está programado para chegar às quatro.' },
    { pecas: ['あさって', 'の', 'あさ', 'に', '出発する', 'よてい', 'です'], pt: 'A partida está marcada para depois de amanhã de manhã.' },
    { pecas: ['あした', 'は', '空港', 'へ', '行く', 'よてい', 'です'], pt: 'Amanhã está programado ir ao aeroporto.' },
    { pecas: ['何時', 'に', '出発する', 'よてい', 'です', 'か'], pt: 'A que horas está programada a partida?' },
    { pecas: ['来週', 'は', 'よてい', 'が', 'ありません<あります'], pt: 'Semana que vem não tenho compromisso.' },
  ],

  /* Unidade 2 */
  sugiru: [
    { pecas: ['この', 'へや', 'は', '高すぎます=たかすぎます<高い'], pt: 'Este apartamento é caro demais.' },
    { pecas: ['きのう', '、', '食べすぎました=たべすぎました<食べる'], pt: 'Ontem comi demais.' },
    { pecas: ['この', 'へや', 'は', 'せますぎます<せまい'], pt: 'Este quarto é apertado demais.' },
    { pecas: ['この', '町', 'は', 'うるさすぎます<うるさい'], pt: 'Este bairro é barulhento demais.' },
    { pecas: ['きのう', 'は', 'おさけ', 'を', '飲みすぎました=のみすぎました<飲む'], pt: 'Ontem bebi demais.' },
  ],
  'yasui-nikui': [
    { pecas: ['この', 'ペン', 'は', '書きやすい=かきやすい<書く', 'です'], pt: 'Esta caneta é boa de escrever.' },
    { pecas: ['この', 'かんじ', 'は', 'おぼえにくい<おぼえる', 'です'], pt: 'Este kanji é difícil de decorar.' },
    { pecas: ['この', '町', 'は', '住みやすい=すみやすい<住む', 'です'], pt: 'Esta cidade é boa de morar.' },
    { pecas: ['この', '本', 'は', '読みにくい=よみにくい<読む', 'です'], pt: 'Este livro é difícil de ler.' },
    { pecas: ['この', 'いす', 'は', 'すわりやすい<すわる', 'です'], pt: 'Esta cadeira é confortável.' },
  ],
  'sou-aparencia': [
    { pecas: ['この', 'りょうり', 'は', 'おいしそう<おいしい', 'です', 'ね'], pt: 'Esta comida parece gostosa, hein.' },
    { pecas: ['あの', '家', 'は', '広そう=ひろそう<広い', 'です'], pt: 'Aquela casa parece espaçosa.' },
    { pecas: ['雨', 'が', 'ふりそう<ふる', 'です'], pt: 'Parece que vai chover.' },
    { pecas: ['あの', '人', 'は', '元気そう=げんきそう<元気', 'です'], pt: 'Aquela pessoa parece bem-disposta.' },
    { pecas: ['この', 'ふとん', 'は', 'あたたかそう<あたたかい', 'です', 'ね'], pt: 'Este futon parece quentinho, né?' },
  ],
  shi: [
    { pecas: ['この', 'へや', 'は', '広い', 'し', '、', '明るい', 'です'], pt: 'Este apartamento é espaçoso e ainda é claro.' },
    { pecas: ['駅', 'に', '近い', 'し', '、', 'やちん', 'も', '安い', 'です'], pt: 'Fica perto da estação, e o aluguel também é barato.' },
    { pecas: ['この', '家', 'は', 'ふるい', 'し', '、', 'せまい', 'です'], pt: 'Esta casa é velha e ainda é apertada.' },
    { pecas: ['きんじょ', 'は', 'しずか', 'だ', 'し', '、', 'コンビニ', 'も', '近い', 'です'], pt: 'A vizinhança é tranquila, e a konbini também é perto.' },
    { pecas: ['ひあたり', 'も', 'いい', 'し', '、', 'この', 'へや', 'に', 'します'], pt: 'Pega sol também, então vou ficar com este quarto.' },
  ],

  /* Unidade 3 */
  'ageru-kureru-morau': [
    { pecas: ['わたし', 'は', 'たなか', 'さん', 'に', 'はな', 'を', 'あげました<あげる'], pt: 'Eu dei flores para o Tanaka.' },
    { pecas: ['友だち', 'が', 'わたし', 'に', '本', 'を', 'くれました<くれる'], pt: 'Um amigo me deu um livro.' },
    { pecas: ['やまだ', 'さん', 'に', 'かさ', 'を', 'もらいました<もらう'], pt: 'Ganhei um guarda-chuva da Yamada.' },
    { pecas: ['たなか', 'さん', 'が', 'おみやげ', 'を', 'くれました<くれる'], pt: 'O Tanaka me deu uma lembrancinha.' },
    { pecas: ['だれ', 'に', 'もらいました<もらう', 'か'], pt: 'De quem você ganhou?' },
    { pecas: ['友だち', 'に', '何=なに', 'を', 'あげます<あげる', 'か'], pt: 'O que você vai dar para o seu amigo?' },
  ],
  'te-ageru': [
    { pecas: ['にもつ', 'を', '持って=もって<持つ', 'あげます<あげる'], pt: 'Eu carrego a bagagem para você.' },
    { pecas: ['となり', 'の', '人', 'が', 'かぐ', 'を', '運んで=はこんで<運ぶ', 'くれました<くれる'], pt: 'O vizinho carregou os móveis para mim.' },
    { pecas: ['友だち', 'に', 'せんたくき', 'を', 'しゅうりして<しゅうりする', 'もらいました<もらう'], pt: 'Um amigo consertou a máquina de lavar para mim.' },
    { pecas: ['母', 'が', 'おべんとう', 'を', 'つくって<つくる', 'くれました<くれる'], pt: 'Minha mãe fez marmita para mim.' },
    { pecas: ['駅', 'まで', '車', 'で', '送って=おくって<送る', 'もらいました<もらう'], pt: 'Me deram carona até a estação.' },
  ],
  'te-oku': [
    { pecas: ['ひっこし', 'の', 'まえに', 'ダンボール', 'を', 'かって<かう', 'おきます<おく'], pt: 'Antes da mudança, vou deixar as caixas de papelão compradas.' },
    { pecas: ['まど', 'を', '開けて=あけて<開ける', 'おいて<おく', 'ください'], pt: 'Deixe a janela aberta, por favor.' },
    { pecas: ['ひっこし', 'の', 'まえに', 'ゴミ', 'を', 'すてて<すてる', 'おきます<おく'], pt: 'Antes da mudança, vou deixar o lixo jogado fora.' },
    { pecas: ['ホテル', 'を', 'よやくして<よやくする', 'おきました<おく'], pt: 'Deixei o hotel reservado.' },
    { pecas: ['かぐ', 'を', 'かたづけて<かたづける', 'おいて<おく', 'ください'], pt: 'Deixe os móveis arrumados, por favor.' },
  ],
  'jidou-tadou': [
    { pecas: ['ドア', 'が', '開きました=あきました<あく'], pt: 'A porta abriu.' },
    { pecas: ['ドア', 'を', '開けました=あけました<開ける'], pt: 'Eu abri a porta.' },
    { pecas: ['電気', 'が', 'きえました<きえる'], pt: 'A luz apagou.' },
    { pecas: ['電気', 'を', 'けして<けす', 'ください'], pt: 'Apague a luz, por favor.' },
    { pecas: ['せんたくき', 'が', 'こわれました<こわれる'], pt: 'A máquina de lavar quebrou.' },
    { pecas: ['まど', 'が', '開いて=あいて<あく', 'います'], pt: 'A janela está aberta.' },
  ],
  'te-aru': [
    { pecas: ['ドア', 'に', '名前', 'が', '書いて=かいて<書く', 'あります'], pt: 'O nome está escrito na porta.' },
    { pecas: ['テーブル', 'に', 'おさら', 'が', 'ならべて<ならべる', 'あります'], pt: 'Os pratos já estão arrumados na mesa.' },
    { pecas: ['まど', 'が', '開けて=あけて<開ける', 'あります'], pt: 'Deixaram a janela aberta.' },
    { pecas: ['へや', 'に', 'しゃしん', 'が', 'かざって<かざる', 'あります'], pt: 'Há fotos enfeitando o quarto.' },
    { pecas: ['れいぞうこ', 'に', 'おちゃ', 'が', '入れて=いれて<入れる', 'あります'], pt: 'Tem chá guardado na geladeira.' },
  ],

  /* Unidade 4 */
  kanoukei: [
    { pecas: ['日本語', 'が', '少し', '話せます=はなせます<話す'], pt: 'Consigo falar um pouco de japonês.' },
    { pecas: ['ここ', 'で', '写真', 'は', 'とれません<とる'], pt: 'Aqui não dá para tirar foto.' },
    { pecas: ['かんじ', 'が', '読めます=よめます<読む'], pt: 'Consigo ler kanji.' },
    { pecas: ['明日', 'は', '来られません=こられません<来る'], pt: 'Amanhã não posso vir.' },
    { pecas: ['およげます<およぐ', 'か'], pt: 'Você sabe nadar?' },
  ],
  'koto-ga-dekiru': [
    { pecas: ['この', 'まどぐち', 'で', 'じゅうしょ', 'の', 'とどけ', 'を', '出す', 'こと', 'が', 'できます<できる'], pt: 'Neste guichê dá para entregar o registro de endereço.' },
    { pecas: ['コンビニ', 'で', 'しょるい', 'を', 'もらう', 'こと', 'が', 'できます<できる'], pt: 'Dá para pegar documentos na konbini.' },
    { pecas: ['日本語', 'で', 'せつめいする', 'こと', 'が', 'できます<できる', 'か'], pt: 'Consegue explicar em japonês?' },
    { pecas: ['やくしょ', 'で', 'は', '写真', 'を', 'とる', 'こと', 'が', 'できません<できる'], pt: 'Na repartição não dá para tirar foto.' },
    { pecas: ['自分', 'で', 'しらべる', 'こと', 'が', 'できます<できる'], pt: 'Dá para pesquisar sozinho.' },
  ],
  'to-iu': [
    { pecas: ['これ', 'は', 'ざいりゅうカード', 'という', 'カード', 'です'], pt: 'Este é um cartão chamado zairyū card.' },
    { pecas: ['たなか', 'という', '人', 'を', 'しっています'], pt: 'Conheço uma pessoa chamada Tanaka.' },
    { pecas: ['くやくしょ', 'という', 'ところ', 'に', '行きました=いきました<行く'], pt: 'Fui a um lugar chamado kuyakusho.' },
    { pecas: ['これ', 'は', '何=なん', 'という', '物', 'です', 'か'], pt: 'Como se chama isto?' },
    { pecas: ['マイナンバー', 'という', 'ばんごう', 'が', 'ひつよう', 'です'], pt: 'É preciso um número chamado My Number.' },
  ],
  'ka-dou-ka': [
    { pecas: ['はんこ', 'が', 'ひつよう', 'かどうか', '分かりません=わかりません<分かる'], pt: 'Não sei se precisa de carimbo.' },
    { pecas: ['明日', 'やくしょ', 'が', '開く=あく<あく', 'かどうか', 'しらべます<しらべる'], pt: 'Vou ver se a repartição abre amanhã.' },
    { pecas: ['明日', '来る', 'かどうか', '分かりません=わかりません<分かる'], pt: 'Não sei se venho amanhã.' },
    { pecas: ['この', 'しょるい', 'で', 'いい', 'かどうか', '聞いて=きいて<聞く', 'ください'], pt: 'Pergunte se este documento serve.' },
  ],
  'pergunta-dentro': [
    { pecas: ['どこ', 'に', 'ならぶ', 'か', '分かりません=わかりません<分かる'], pt: 'Não sei onde fazer a fila.' },
    { pecas: ['何時', 'に', 'おわる', 'か', '聞いて=きいて<聞く', 'ください'], pt: 'Pergunte a que horas termina.' },
    { pecas: ['何=なに', 'が', 'ひつよう', 'か', 'しらべます<しらべる'], pt: 'Vou ver o que é necessário.' },
    { pecas: ['やくしょ', 'が', 'どこ', 'に', 'ある<あります', 'か', 'しっています', 'か'], pt: 'Você sabe onde fica a repartição?' },
    { pecas: ['いつ', '行く', 'か', 'きめましょう<きめる'], pt: 'Vamos decidir quando ir.' },
  ],

  /* Unidade 5 */
  tara: [
    { pecas: ['駅', 'に', '着いたら=ついたら<着く', '、', '電話', 'して<する', 'ください'], pt: 'Quando chegar à estação, me ligue.' },
    { pecas: ['お金', 'が', 'あったら<あります', '、', '旅行したい=りょこうしたい<旅行する', 'です'], pt: 'Se eu tivesse dinheiro, queria viajar.' },
    { pecas: ['雨', 'が', 'ふったら<ふる', '、', '行きません=いきません<行く'], pt: 'Se chover, não vou.' },
    { pecas: ['うち', 'に', 'かえったら<かえる', '、', 'へんじ', 'を', 'します'], pt: 'Quando voltar para casa, eu respondo.' },
    { pecas: ['こづつみ', 'が', 'とどいたら<とどく', '、', 'しらせて<しらせる', 'ください'], pt: 'Quando a encomenda chegar, me avise.' },
  ],
  ba: [
    { pecas: ['この', 'ボタン', 'を', 'おせば<おす', '、', 'ドア', 'が', '開きます=あきます<あく'], pt: 'Se apertar este botão, a porta abre.' },
    { pecas: ['キャッシュカード', 'が', 'あれば<あります', '、', 'お金', 'を', 'おろせます<おろす'], pt: 'Com o cartão do banco, dá para sacar dinheiro.' },
    { pecas: ['ここ', 'に', '名前', 'を', '書けば=かけば<書く', '、', 'いい', 'です'], pt: 'É só escrever o nome aqui.' },
    { pecas: ['お金', 'が', 'なければ<あります', '、', 'かえません<かう'], pt: 'Sem dinheiro, não dá para comprar.' },
    { pecas: ['安ければ=やすければ<安い', '、', 'かいます<かう'], pt: 'Se for barato, eu compro.' },
  ],
  nara: [
    { pecas: ['切手', 'なら', '、', 'コンビニ', 'で', 'も', 'かえます<かう'], pt: 'Se for selo, dá para comprar até na konbini.' },
    { pecas: ['りょうがえ', 'なら', '、', '銀行', 'が', 'いい', 'です', 'よ'], pt: 'Para trocar dinheiro, o banco é melhor.' },
    { pecas: ['日本', 'に', '行く', 'なら', '、', 'はる', 'が', 'いい', 'です', 'よ'], pt: 'Se for ao Japão, a primavera é a melhor época, viu?' },
    { pecas: ['お金', 'を', 'おろす', 'なら', '、', 'あの', '銀行', 'が', '近い', 'です'], pt: 'Se for sacar dinheiro, aquele banco é perto.' },
    { pecas: ['ラファエル', 'さん', 'が', '行く', 'なら', '、', 'わたし', 'も', '行きます=いきます<行く'], pt: 'Se o Rafael for, eu também vou.' },
  ],

  /* Unidade 6 */
  temo: [
    { pecas: ['高くても=たかくても<高い', '、', '買います=かいます<買う'], pt: 'Mesmo que seja caro, eu compro.' },
    { pecas: ['雨', 'が', 'ふっても<ふる', '、', '出かけます=でかけます<出かける'], pt: 'Mesmo que chova, eu saio.' },
    { pecas: ['安くても=やすくても<安い', '、', '買いません=かいません<買う'], pt: 'Mesmo que seja barato, não compro.' },
    { pecas: ['少し', 'ゆるくても<ゆるい', '、', 'だいじょうぶ', 'です'], pt: 'Mesmo um pouco folgado, tudo bem.' },
    { pecas: ['しらべても<しらべる', '、', '分かりません=わかりません<分かる'], pt: 'Mesmo pesquisando, não entendo.' },
  ],
  noni: [
    { pecas: ['新しい', 'のに', '、', 'もう', 'こわれました<こわれる'], pt: 'É novo, mas já quebrou.' },
    { pecas: ['お金', 'を', 'はらった<はらう', 'のに', '、', '品物', 'が', 'とどきません<とどく'], pt: 'Eu paguei, mas a mercadoria não chega.' },
    { pecas: ['よやくした<よやくする', 'のに', '、', '名前', 'が', 'ありません<あります'], pt: 'Eu fiz reserva, mas meu nome não está na lista.' },
    { pecas: ['たくさん', '買った=かった<買う', 'のに', '、', 'ポイントカード', 'を', 'わすれました<わすれる'], pt: 'Comprei um monte, mas esqueci o cartão de pontos.' },
  ],
  node: [
    { pecas: ['この', 'くつ', 'は', 'きつい', 'ので', '、', 'こうかんしたい<こうかんする', 'です'], pt: 'Este sapato está apertado, então queria trocar.' },
    { pecas: ['レジ', 'に', '人', 'が', '多い', 'ので', '、', 'あとで', '買います=かいます<買う'], pt: 'Como o caixa está cheio, compro depois.' },
    { pecas: ['この', 'サイズ', 'は', 'ゆるい', 'ので', '、', 'とりかえたい<とりかえる', 'です'], pt: 'Este tamanho está folgado, então queria trocar por outro.' },
    { pecas: ['げんきん', 'が', 'たりない<たりる', 'ので', '、', 'カード', 'で', 'はらいます<はらう'], pt: 'Como o dinheiro vivo não dá, pago com cartão.' },
    { pecas: ['明日', 'は', 'セール', 'が', 'ある<あります', 'ので', '、', '買い物', 'に', '行きます=いきます<行く'], pt: 'Amanhã tem liquidação, então vou fazer compras.' },
  ],
  'dake-shika': [
    { pecas: ['この', '店', 'は', 'げんきん', 'しか', '使えません=つかえません<使う'], pt: 'Esta loja só aceita dinheiro vivo.' },
    { pecas: ['セール', 'で', '一つ', 'だけ', '買いました=かいました<買う'], pt: 'Na liquidação, comprei só um.' },
    { pecas: ['さいふ', 'に', '千円=せんえん<千', 'しか', 'ありません<あります'], pt: 'Só tenho mil ienes na carteira.' },
    { pecas: ['一つ', 'だけ', 'ください'], pt: 'Só um, por favor.' },
    { pecas: ['今日', 'は', 'パン', 'しか', '食べていません=たべていません<食べる'], pt: 'Hoje só comi pão.' },
  ],
  'to-condicao': [
    { pecas: ['右', 'に', 'まがる', 'と', '、', '銀行', 'が', 'あります'], pt: 'Virando à direita, tem um banco.' },
    { pecas: ['はる', 'に', 'なる', 'と', '、', 'はな', 'が', 'さきます<さく'], pt: 'Quando chega a primavera, as flores se abrem.' },
    { pecas: ['この', 'ボタン', 'を', 'おす', 'と', '、', 'お金', 'が', '出ます=でます<出る'], pt: 'Apertando este botão, sai o dinheiro.' },
    { pecas: ['まっすぐ', '行く', 'と', '、', '駅', 'が', 'あります'], pt: 'Seguindo reto, tem a estação.' },
    { pecas: ['あんしょうばんごう', 'を', 'まちがえる', 'と', '、', 'カード', 'が', '使えません=つかえません<使う'], pt: 'Errando a senha, não dá para usar o cartão.' },
  ],

  /* Unidade 7 */
  'koto-ni-suru': [
    { pecas: ['コンビニ', 'で', '働く', 'こと', 'に', 'しました<する'], pt: 'Decidi trabalhar numa konbini.' },
    { pecas: ['毎日', '日本語', 'を', 'べんきょうする', 'こと', 'に', 'しています'], pt: 'Tenho como regra estudar japonês todo dia.' },
    { pecas: ['明日', 'から', 'たばこ', 'を', 'やめる', 'こと', 'に', 'しました<する'], pt: 'Decidi parar de fumar a partir de amanhã.' },
    { pecas: ['ひるごはん', 'は', '食堂', 'で', '食べる', 'こと', 'に', 'しています'], pt: 'Tenho o costume de almoçar no refeitório.' },
    { pecas: ['もう', 'おさけ', 'は', '飲まない=のまない<飲む', 'こと', 'に', 'しました<する'], pt: 'Decidi não beber mais.' },
  ],
  'koto-ni-naru': [
    { pecas: ['来月', 'から', '工場', 'で', '働く', 'こと', 'に', 'なりました'], pt: 'Ficou decidido que vou trabalhar na fábrica a partir do mês que vem.' },
    { pecas: ['明日', '店長', 'と', '会う', 'こと', 'に', 'なりました'], pt: 'Ficou combinado que vou me encontrar com o gerente amanhã.' },
    { pecas: ['来週', '、', 'めんせつ', 'に', '行く', 'こと', 'に', 'なりました'], pt: 'Ficou marcado que vou a uma entrevista semana que vem.' },
    { pecas: ['あさ', 'の', 'シフト', 'に', '入る', 'こと', 'に', 'なりました'], pt: 'Fui escalado para o turno da manhã.' },
    { pecas: ['来月', 'から', 'じきゅう', 'が', '上がる', 'こと', 'に', 'なりました'], pt: 'Ficou decidido que meu pagamento por hora sobe no mês que vem.' },
  ],
  'tame-ni': [
    { pecas: ['旅行', 'の', 'ため', 'に', 'お金', 'を', 'ためています<ためる'], pt: 'Estou juntando dinheiro para a viagem.' },
    { pecas: ['日本', 'で', '働く', 'ため', 'に', 'ビザ', 'が', 'ひつよう', 'です'], pt: 'Para trabalhar no Japão, é preciso visto.' },
    { pecas: ['日本語', 'を', 'べんきょうする', 'ため', 'に', '日本', 'へ', '来ました=きました<来る'], pt: 'Vim ao Japão para estudar japonês.' },
    { pecas: ['しょうらい', 'の', 'ため', 'に', 'ちょきん', 'を', 'しています'], pt: 'Estou poupando para o futuro.' },
    { pecas: ['めんせつ', 'の', 'ため', 'に', 'りれきしょ', 'を', '書きました=かきました<書く'], pt: 'Escrevi o currículo para a entrevista.' },
  ],
  'you-ni': [
    { pecas: ['わすれない<わすれる', 'ように', '、', 'メモ', 'を', '書きます=かきます<書く'], pt: 'Faço uma anotação para não esquecer.' },
    { pecas: ['ちこくしない<ちこくする', 'ように', '、', 'はやく<はやい', '出かけます=でかけます<出かける'], pt: 'Saio cedo para não me atrasar.' },
    { pecas: ['みんな', 'に', '聞こえる', 'ように', '、', '大きい', 'こえ', 'で', '話して=はなして<話す', 'ください'], pt: 'Fale alto para todos ouvirem.' },
    { pecas: ['電車', 'に', 'おくれない<おくれる', 'ように', '、', '六時=ろくじ<六', 'に', 'おきます<おきる'], pt: 'Acordo às seis para não me atrasar para o trem.' },
  ],

  /* Unidade 8 */
  sonkeigo: [
    { pecas: ['店長', 'は', 'いらっしゃいます<いらっしゃる', 'か'], pt: 'O gerente está?' },
    { pecas: ['何', 'を', 'めしあがります<めしあがる', 'か'], pt: 'O que o senhor vai comer?' },
    { pecas: ['先生', 'は', 'もう', 'お読みに=およみに<読む', 'なりました'], pt: 'O professor já leu.' },
    { pecas: ['先生', 'は', '何=なん', 'と', 'おっしゃいました<おっしゃる', 'か'], pt: 'O que o professor disse?' },
    { pecas: ['この', '本', 'を', 'ごらんになりました<ごらんになる', 'か'], pt: 'O senhor viu este livro?' },
    { pecas: ['社長', 'は', '明日', 'いらっしゃいます<いらっしゃる'], pt: 'O presidente vem amanhã.', nota: 'Entre colegas da empresa. Para alguém de fora, o presidente é da casa: 社長は あした まいります.' },
  ],
  kenjougo: [
    { pecas: ['私', 'は', 'ラファエル', 'と', 'もうします<もうす'], pt: 'Eu me chamo Rafael.' },
    { pecas: ['明日', 'また', 'まいります<まいる'], pt: 'Volto amanhã de novo.' },
    { pecas: ['にもつ', 'を', 'お持ちします=おもちします<持つ'], pt: 'Eu levo a bagagem para o senhor.' },
    { pecas: ['明日', '三時=さんじ<三', 'に', 'うかがいます<うかがう'], pt: 'Amanhã vou aí às três.' },
    { pecas: ['私', 'が', 'いたします<いたす'], pt: 'Eu faço.' },
    { pecas: ['写真', 'を', 'はいけんしました<はいけんする'], pt: 'Vi as fotos.', nota: 'はいけんする é o "ver" humilde: as fotos são de quem está acima.' },
  ],
  gozaimasu: [
    { pecas: ['トイレ', 'は', 'あちら', 'でございます'], pt: 'O banheiro fica ali.' },
    { pecas: ['もう', '少し', '大きい', 'サイズ', 'も', 'ございます'], pt: 'Temos também um tamanho um pouco maior.' },
    { pecas: ['エレベーター', 'は', 'あちら', 'に', 'ございます'], pt: 'O elevador fica ali.' },
    { pecas: ['こちら', 'が', 'レシート', 'でございます'], pt: 'Aqui está a nota fiscal.' },
    { pecas: ['質問', 'は', 'ございます', 'か'], pt: 'Tem alguma pergunta?' },
  ],
  itadakemasenka: [
    { pecas: ['もう一度', '言って=いって<言う', 'いただけません<いただく', 'か'], pt: 'Poderia dizer mais uma vez?' },
    { pecas: ['ゆっくり', '話して=はなして<話す', 'いただけません<いただく', 'か'], pt: 'Poderia falar mais devagar?' },
    { pecas: ['ここ', 'に', '名前', 'を', '書いて=かいて<書く', 'いただけません<いただく', 'か'], pt: 'Poderia escrever o nome aqui?' },
    { pecas: ['しょうしょう', 'まって<まつ', 'いただけません<いただく', 'か'], pt: 'Poderia esperar um instante?' },
    { pecas: ['ちず', 'を', '書いて=かいて<書く', 'いただけません<いただく', 'か'], pt: 'Poderia desenhar um mapa?' },
  ],

  /* Unidade 9 */
  'sasete-kudasai': [
    { pecas: ['私', 'に', 'やらせて<やる', 'ください'], pt: 'Deixe que eu faço.' },
    { pecas: ['少し', '休ませて=やすませて<休む', 'ください'], pt: 'Deixe-me descansar um pouco.' },
    { pecas: ['この', '仕事', 'は', '私', 'に', 'させて<する', 'ください'], pt: 'Deixe-me fazer este trabalho.' },
    { pecas: ['ちょっと', '考えさせて=かんがえさせて<考える', 'ください'], pt: 'Deixe-me pensar um pouco.' },
    { pecas: ['ここ', 'で', '待たせて=またせて<待つ', 'ください'], pt: 'Deixe-me esperar aqui.' },
  ],
  'te-shimau': [
    { pecas: ['電車', 'に', 'かさ', 'を', 'わすれて<わすれる', 'しまいました<しまう'], pt: 'Acabei esquecendo o guarda-chuva no trem.' },
    { pecas: ['おさら', 'を', 'おとして<おとす', 'しまいました<しまう'], pt: 'Sem querer, deixei o prato cair.' },
    { pecas: ['電車', 'に', 'のりおくれて<のりおくれる', 'しまいました<しまう'], pt: 'Acabei perdendo o trem.' },
    { pecas: ['パン', 'を', 'ぜんぶ', '食べて=たべて<食べる', 'しまいました<しまう'], pt: 'Comi o pão todo.' },
    { pecas: ['うっかり', '名前', 'を', 'まちがえて<まちがえる', 'しまいました<しまう'], pt: 'Sem querer, errei o nome.' },
  ],

  /* Unidade 10 */
  nakereba: [
    { pecas: ['明日', 'は', '早く=はやく<早い', '起きなければ=おきなければ<起きる', 'なりません<なる'], pt: 'Amanhã tenho de acordar cedo.' },
    { pecas: ['せいふく', 'を', '着なければ=きなければ<着る', 'なりません<なる'], pt: 'É obrigatório vestir o uniforme.' },
    { pecas: ['きそく', 'は', 'まもらなければ<まもる', 'なりません<なる'], pt: 'É preciso cumprir as regras.' },
    { pecas: ['ここ', 'で', 'は', 'マスク', 'を', 'しなければ<する', 'なりません<なる'], pt: 'Aqui é obrigatório usar máscara.' },
    { pecas: ['毎日', '薬', 'を', '飲まなければ=のまなければ<飲む', 'なりません<なる'], pt: 'Tenho de tomar remédio todo dia.' },
  ],
  nakutemo: [
    { pecas: ['土曜日', 'は', '来なくても=こなくても<来る', 'いい', 'です'], pt: 'No sábado não precisa vir.' },
    { pecas: ['レシート', 'は', 'なくても<あります', 'いい', 'です'], pt: 'Não precisa da nota fiscal.' },
    { pecas: ['明日', 'は', '会社', 'に', '行かなくても=いかなくても<行く', 'いい', 'です'], pt: 'Amanhã não precisa ir à empresa.' },
    { pecas: ['日本語', 'で', '書かなくても=かかなくても<書く', 'いい', 'です'], pt: 'Não precisa escrever em japonês.' },
    { pecas: ['ぜんぶ', '食べなくても=たべなくても<食べる', 'いい', 'です', 'よ'], pt: 'Não precisa comer tudo, viu?' },
  ],
  shieki: [
    { pecas: ['店長', 'は', '私', 'に', 'そうじ', 'を', 'させました<する'], pt: 'O gerente me mandou fazer a limpeza.' },
    { pecas: ['母', 'は', '子ども', 'に', 'やさい', 'を', '食べさせます=たべさせます<食べる'], pt: 'A mãe faz a criança comer verdura.' },
    { pecas: ['先生', 'は', '学生', 'に', '本', 'を', '読ませます=よませます<読む'], pt: 'O professor faz os alunos lerem livros.' },
    { pecas: ['子ども', 'を', 'こうえん', 'で', 'あそばせます<あそぶ'], pt: 'Deixo a criança brincar no parque.' },
    { pecas: ['店長', 'は', '私', 'を', '休ませて=やすませて<休む', 'くれました<くれる'], pt: 'O gerente me deixou descansar.' },
  ],
  meirei: [
    { pecas: ['ここ', 'で', '止まれ=とまれ<止まる'], pt: 'Pare aqui!', nota: 'Placa de trânsito.' },
    { pecas: ['早く=はやく<早い', '起きろ=おきろ<起きる'], pt: 'Levanta logo!', nota: 'Grupo 2: る vira ろ. Um pai bravo, de manhã.' },
    { pecas: ['ここ', 'で', 'たばこ', 'を', 'すう', 'な'], pt: 'Não fume aqui!' },
    { pecas: ['ちょっと', '待て=まて<待つ'], pt: 'Espera aí!' },
  ],

  /* Unidade 11 */
  kamoshirenai: [
    { pecas: ['これ', 'は', 'かぜ', 'かもしれません'], pt: 'Isto pode ser resfriado.' },
    { pecas: ['明日', 'は', '雨', 'が', 'ふる', 'かもしれません'], pt: 'Talvez chova amanhã.' },
    { pecas: ['インフルエンザ', 'かもしれません'], pt: 'Pode ser gripe.' },
    { pecas: ['たなか', 'さん', 'は', '来ない=こない<来る', 'かもしれません'], pt: 'Talvez o Tanaka não venha.' },
    { pecas: ['ほね', 'が', 'おれている<おれる', 'かもしれません'], pt: 'Talvez o osso esteja quebrado.' },
  ],
  hazu: [
    { pecas: ['たなか', 'さん', 'は', 'もう', '来る', 'はず', 'です'], pt: 'O Tanaka já deve estar chegando.' },
    { pecas: ['明日', 'は', '休み', 'の', 'はず', 'です'], pt: 'Amanhã deve ser folga.' },
    { pecas: ['店長', 'は', 'その', 'こと', 'を', '知っている=しっている<知る', 'はず', 'です'], pt: 'O gerente deve saber disso.' },
    { pecas: ['かぎ', 'は', 'かばん', 'の', '中', 'に', 'ある<あります', 'はず', 'です'], pt: 'A chave deve estar dentro da bolsa.' },
    { pecas: ['この', '店', 'は', '今日', '休み', 'じゃない', 'はず', 'です'], pt: 'Esta loja não deve estar fechada hoje.' },
  ],
  'you-ni-iu': [
    { pecas: ['店長', 'は', 'わたし', 'に', '早く=はやく<早い', '来る', 'ように', '言いました=いいました<言う'], pt: 'O gerente me disse para vir cedo.' },
    { pecas: ['先生', 'は', '学生', 'に', 'しゅくだい', 'を', 'わすれない<わすれる', 'ように', '言いました=いいました<言う'], pt: 'O professor disse aos alunos para não esquecerem a lição.' },
    { pecas: ['母', 'は', 'いつも', 'やさい', 'を', '食べる', 'ように', '言います=いいます<言う'], pt: 'Minha mãe sempre diz para eu comer verdura.' },
    { pecas: ['友だち', 'に', '写真', 'を', 'とる', 'ように', 'たのみました<たのむ'], pt: 'Pedi a um amigo que tirasse a foto.' },
    { pecas: ['店長', 'に', 'シフト', 'を', '見せる', 'ように', 'たのみました<たのむ'], pt: 'Pedi ao gerente que me mostrasse a escala.' },
  ],
  'you-da': [
    { pecas: ['ねつ', 'が', 'ある<あります', 'ようです'], pt: 'Parece que estou com febre.' },
    { pecas: ['足', 'の', 'ほね', 'が', 'おれた<おれる', 'みたい', 'です'], pt: 'Parece que quebrei o osso do pé.' },
    { pecas: ['子ども', 'は', 'ねむい', 'ようです'], pt: 'A criança parece estar com sono.' },
    { pecas: ['あの', '人', 'は', 'ぐあい', 'が', '悪い', 'みたい', 'です'], pt: 'Aquela pessoa parece estar passando mal.' },
    { pecas: ['外', 'は', '雨', 'の', 'ようです'], pt: 'Lá fora parece estar chovendo.' },
  ],
  'sou-ouvi': [
    { pecas: ['たなか', 'さん', 'は', '入院した=にゅういんした<入院する', 'そうです'], pt: 'Dizem que o Tanaka foi internado.' },
    { pecas: ['明日', 'は', 'ゆき', 'が', 'ふる', 'そうです'], pt: 'Dizem que amanhã vai nevar.' },
    { pecas: ['先生', 'は', 'かぜ', 'だ', 'そうです'], pt: 'Dizem que o professor está resfriado.' },
    { pecas: ['あの', '病院', 'は', '日曜日', 'も', '開いている=あいている<あく', 'そうです'], pt: 'Dizem que aquele hospital abre também no domingo.' },
  ],
  rashii: [
    { pecas: ['あの', '病院', 'は', 'いい', 'らしい', 'です'], pt: 'Dizem que aquele hospital é bom.' },
    { pecas: ['先生', 'は', '今日', '休み', 'らしい', 'です'], pt: 'Parece que o professor está de folga hoje.' },
    { pecas: ['あの', '人', 'は', '医者', 'らしい', 'です'], pt: 'Parece que aquela pessoa é médica.' },
    { pecas: ['今日', 'は', 'なつ', 'らしい', '天気', 'です'], pt: 'Hoje está um tempo típico de verão.' },
  ],
  'tara-ii': [
    { pecas: ['どう', 'したら<する', 'いい', 'です', 'か'], pt: 'O que eu faço?' },
    { pecas: ['どこ', 'で', '薬', 'を', '買ったら=かったら<買う', 'いい', 'です', 'か'], pt: 'Onde eu compro o remédio?' },
    { pecas: ['何時', 'に', '行けば=いけば<行く', 'いい', 'です', 'か'], pt: 'A que horas eu devo ir?' },
    { pecas: ['だれ', 'に', '聞いたら=きいたら<聞く', 'いい', 'です', 'か'], pt: 'A quem eu devo perguntar?' },
    { pecas: ['この', '紙', 'に', '何', 'を', '書けば=かけば<書く', 'いい', 'です', 'か'], pt: 'O que eu devo escrever neste papel?' },
  ],

  /* Unidade 12 */
  'te-miru': [
    { pecas: ['この', '料理', 'を', '食べて=たべて<食べる', 'みます<みる'], pt: 'Vou experimentar esta comida.' },
    { pecas: ['日本', 'の', '料理', 'を', '作って=つくって<作る', 'みたい<みる', 'です'], pt: 'Quero tentar fazer comida japonesa.' },
    { pecas: ['この', 'サラダ', 'を', '食べて=たべて<食べる', 'みて<みる', 'ください'], pt: 'Experimente esta salada.' },
    { pecas: ['みそしる', 'を', '作って=つくって<作る', 'みました<みる'], pt: 'Tentei fazer missoshiru.' },
    { pecas: ['もう一度', 'やって<やる', 'みます<みる'], pt: 'Vou tentar mais uma vez.' },
  ],
  kata: [
    { pecas: ['お茶', 'の', 'いれ方=いれかた<いれる', 'を', 'おしえて<おしえる', 'ください'], pt: 'Me ensine a preparar o chá.' },
    { pecas: ['この', 'かんじ', 'の', '読み方=よみかた<読む', 'が', '分かりません=わかりません<分かる'], pt: 'Não sei como se lê este kanji.' },
    { pecas: ['この', '魚', 'の', '食べ方=たべかた<食べる', 'を', 'おしえて<おしえる', 'ください'], pt: 'Me ensine como se come este peixe.' },
    { pecas: ['この', 'お茶', 'の', '飲み方=のみかた<飲む', 'が', '分かりません=わかりません<分かる'], pt: 'Não sei como se toma este chá.' },
    { pecas: ['この', 'なべ', 'の', '使い方=つかいかた<使う', 'を', 'おしえて<おしえる', 'ください'], pt: 'Me ensine a usar esta panela.' },
    { pecas: ['この', '肉', 'の', 'やき方=やきかた<やく', 'は', 'むずかしい', 'です'], pt: 'O jeito de assar esta carne é difícil.' },
  ],
  'hajimeru-owaru': [
    { pecas: ['ご飯', 'を', '食べ始めました=たべはじめました<食べる'], pt: 'Comecei a comer.' },
    { pecas: ['この', '本', 'は', 'もう', '読み終わりました=よみおわりました<読む'], pt: 'Já terminei de ler este livro.' },
    { pecas: ['けさ', 'から', '雨', 'が', 'ふりつづけて<ふる', 'います'], pt: 'Está chovendo sem parar desde de manhã.' },
    { pecas: ['料理', 'を', '作り終わりました=つくりおわりました<作る'], pt: 'Terminei de fazer a comida.' },
    { pecas: ['きょねん', 'から', '日本語', 'を', 'ならいはじめました<ならう'], pt: 'Comecei a aprender japonês ano passado.' },
  ],
  nagara: [
    { pecas: ['テレビ', 'を', '見ながら=みながら<見る', 'ご飯', 'を', '食べます=たべます<食べる'], pt: 'Como vendo TV.' },
    { pecas: ['ラジオ', 'を', '聞きながら=ききながら<聞く', '料理します=りょうりします<料理する'], pt: 'Cozinho ouvindo rádio.' },
    { pecas: ['おんがく', 'を', '聞きながら=ききながら<聞く', 'はしります<はしる'], pt: 'Corro ouvindo música.' },
    { pecas: ['食べながら=たべながら<食べる', '話さないで=はなさないで<話す', 'ください'], pt: 'Não fale enquanto come, por favor.' },
    { pecas: ['アルバイト', 'を', 'しながら<する', '日本語', 'を', 'べんきょうしています<べんきょうする'], pt: 'Estudo japonês enquanto trabalho meio período.' },
  ],

  'ga-suru': [
    { pecas: ['みそしる', 'の', 'いい', 'におい', 'が', 'します<する'], pt: 'Está com um cheiro bom de sopa de missô.' },
    { pecas: ['この', 'お茶', 'は', 'あまい', '味', 'が', 'します<する'], pt: 'Este chá tem gosto doce.' },
    { pecas: ['となり', 'の', 'へや', 'から', '子ども', 'の', 'こえ', 'が', 'しました<する'], pt: 'Veio uma voz de criança do quarto ao lado.' },
    { pecas: ['魚', 'の', 'におい', 'が', 'します<する'], pt: 'Está com cheiro de peixe.' },
  ],

  /* Unidade 13 */
  tari: [
    { pecas: ['日曜日', 'は', '映画', 'を', '見たり=みたり<見る', '、', '歌', 'を', '歌ったり=うたったり<歌う', 'します'], pt: 'No domingo, vejo filme, canto, coisas assim.' },
    { pecas: ['海', 'で', 'およいだり<およぐ', '、', '走ったり=はしったり<走る', 'しました<する'], pt: 'Na praia, nadei, corri e tal.' },
    { pecas: ['日曜日', 'は', 'そうじ', 'を', 'したり<する', '、', 'せんたく', 'を', 'したり<する', 'します'], pt: 'No domingo, faço faxina, lavo roupa, essas coisas.' },
    { pecas: ['カラオケ', 'で', '歌ったり=うたったり<歌う', '、', 'おどったり<おどる', 'しました<する'], pt: 'No karaokê, cantamos, dançamos e tal.' },
  ],
  nominalizar: [
    { pecas: ['私', 'は', '歌う', 'の', 'が', '好き', 'です'], pt: 'Eu gosto de cantar.' },
    { pecas: ['しゅみ', 'は', '映画', 'を', '見る', 'こと', 'です'], pt: 'Meu passatempo é ver filmes.' },
    { pecas: ['ゲーム', 'を', 'する', 'の', 'が', '好き', 'です'], pt: 'Gosto de jogar videogame.' },
    { pecas: ['日本語', 'を', '話す', 'の', 'は', 'むずかしい', 'です'], pt: 'Falar japonês é difícil.' },
    { pecas: ['しゅみ', 'は', 'しょうせつ', 'を', '読む', 'こと', 'です'], pt: 'Meu passatempo é ler romances.' },
  ],
  nanika: [
    { pecas: ['何か', '飲みます=のみます<飲む', 'か'], pt: 'Vai beber alguma coisa?' },
    { pecas: ['きのう', 'は', '何も', '食べませんでした=たべませんでした<食べる'], pt: 'Ontem não comi nada.' },
    { pecas: ['何か', '食べたい=たべたい<食べる', 'です'], pt: 'Quero comer alguma coisa.' },
    { pecas: ['きのう', 'は', 'どこか', 'へ', '行きました=いきました<行く', 'か'], pt: 'Ontem você foi a algum lugar?' },
    { pecas: ['へや', 'に', 'は', 'だれも', 'いません<います'], pt: 'Não tem ninguém no quarto.' },
  ],
  demo: [
    { pecas: ['お茶', 'でも', '飲みません=のみません<飲む', 'か'], pt: 'Que tal um chá?' },
    { pecas: ['日曜日', 'に', '映画', 'でも', '見ましょう=みましょう<見る'], pt: 'Vamos ver um filme, ou algo assim, no domingo.' },
    { pecas: ['いっしょに', 'カラオケ', 'でも', '行きません=いきません<行く', 'か'], pt: 'Que tal irmos a um karaokê ou algo assim?' },
    { pecas: ['こうえん', 'で', 'さんぽ', 'でも', 'しましょう<する'], pt: 'Vamos dar uma volta no parque, que tal?' },
  ],

  /* Unidade 14 */
  'you-ni-naru': [
    { pecas: ['漢字', 'が', '読める=よめる<読む', 'ように', 'なりました'], pt: 'Passei a conseguir ler kanji.' },
    { pecas: ['日本語', 'で', '話せる=はなせる<話す', 'ように', 'なりたい<なる', 'です'], pt: 'Quero chegar a conseguir conversar em japonês.' },
    { pecas: ['少し', '日本語', 'が', '分かる', 'ように', 'なりました'], pt: 'Passei a entender um pouco de japonês.' },
    { pecas: ['およげる<およぐ', 'ように', 'なりました'], pt: 'Aprendi a nadar.' },
    { pecas: ['子ども', 'は', '一人', 'で', 'ねる', 'ように', 'なりました'], pt: 'A criança passou a dormir sozinha.' },
  ],
  'you-ni-suru': [
    { pecas: ['毎日', '漢字', 'を', '書く', 'ように', 'しています'], pt: 'Procuro escrever kanji todos os dias.' },
    { pecas: ['あまい', '物', 'を', '食べない=たべない<食べる', 'ように', 'しています'], pt: 'Procuro não comer doce.' },
    { pecas: ['毎日', 'ふくしゅう', 'を', 'する', 'ように', 'しています'], pt: 'Procuro revisar todo dia.' },
    { pecas: ['じゅぎょう', 'に', 'おくれない<おくれる', 'ように', 'します'], pt: 'Vou procurar não me atrasar para a aula.' },
    { pecas: ['できるだけ', '日本語', 'で', '話す', 'ように', 'しています'], pt: 'Procuro falar em japonês o máximo possível.' },
  ],
  nasai: [
    { pecas: ['早く=はやく<早い', 'ねなさい<ねる'], pt: 'Vá dormir logo.' },
    { pecas: ['しゅくだい', 'を', 'しなさい<する'], pt: 'Faça a lição de casa.' },
    { pecas: ['ちゃんと', 'ご飯', 'を', '食べなさい=たべなさい<食べる'], pt: 'Coma direito.' },
    { pecas: ['テキスト', 'を', '開きなさい=ひらきなさい<開く'], pt: 'Abram o livro.' },
    { pecas: ['しずか', 'に', 'しなさい<する'], pt: 'Fique quieto.' },
  ],

  /* Unidade 15 */
  ukemi: [
    { pecas: ['私', 'は', '母', 'に', 'しかられました<しかる'], pt: 'Levei bronca da minha mãe.' },
    { pecas: ['弟', 'は', '先生', 'に', 'ほめられました<ほめる'], pt: 'Meu irmão mais novo foi elogiado pelo professor.' },
    { pecas: ['私', 'は', '犬', 'に', 'かまれました<かむ'], pt: 'Fui mordido por um cachorro.' },
    { pecas: ['弟', 'に', 'ケーキ', 'を', '食べられました=たべられました<食べる'], pt: 'Meu irmão mais novo comeu o meu bolo.', nota: 'Passiva de prejuízo: quem fala saiu perdendo.' },
    { pecas: ['友だち', 'に', 'わらわれました<わらう'], pt: 'Meus amigos riram de mim.' },
  ],
  'te-hoshii': [
    { pecas: ['兄', 'に', '日本', 'へ', '来て=きて<来る', 'ほしい', 'です'], pt: 'Quero que meu irmão venha ao Japão.' },
    { pecas: ['友だち', 'に', '手紙', 'を', '書いて=かいて<書く', 'ほしい', 'です'], pt: 'Quero que meu amigo me escreva uma carta.' },
    { pecas: ['もっと', 'ゆっくり', '話して=はなして<話す', 'ほしい', 'です'], pt: 'Queria que você falasse mais devagar.' },
    { pecas: ['父', 'に', 'たばこ', 'を', 'やめて<やめる', 'ほしい', 'です'], pt: 'Quero que meu pai pare de fumar.' },
  ],
  garu: [
    { pecas: ['妹', 'は', '犬', 'を', 'ほしがっています<ほしい'], pt: 'Minha irmã mais nova quer um cachorro.' },
    { pecas: ['子ども', 'は', 'みんな', 'ゲーム', 'を', 'したがります<する'], pt: 'Toda criança quer jogar videogame.' },
    { pecas: ['弟', 'は', 'さびしがっています<さびしい'], pt: 'Meu irmão mais novo está se sentindo sozinho.' },
    { pecas: ['弟', 'は', '日本', 'に', '行きたがっています=いきたがっています<行く'], pt: 'Meu irmão mais novo quer ir ao Japão.' },
    { pecas: ['姉', 'は', '新しい', 'くつ', 'を', 'ほしがっています<ほしい'], pt: 'Minha irmã mais velha quer sapatos novos.' },
  ],

  /* Unidade 16 */
  'te-iku-kuru': [
    { pecas: ['コンビニ', 'で', 'パン', 'を', '買って=かって<買う', 'きます<来る'], pt: 'Vou ali comprar pão na konbini e já volto.' },
    { pecas: ['だんだん', 'さむく<さむい', 'なって<なる', 'きました<来る'], pt: 'Foi esfriando aos poucos.' },
    { pecas: ['おみやげ', 'を', '買って=かって<買う', 'いきます<行く'], pt: 'Vou comprar uma lembrancinha para levar.' },
    { pecas: ['雨', 'が', 'ふって<ふる', 'きました<来る'], pt: 'Começou a chover.' },
    { pecas: ['公園', 'まで', '歩いて=あるいて<歩く', 'いきましょう<行く'], pt: 'Vamos a pé até o parque.' },
  ],
  toki: [
    { pecas: ['道', 'が', '分からない=わからない<分かる', 'とき', 'は', '、', '地図', 'を', '見ます=みます<見る'], pt: 'Quando não sei o caminho, olho o mapa.' },
    { pecas: ['駅', 'へ', '行く', 'とき', '、', '公園', 'を', '通ります=とおります<通る'], pt: 'Quando vou à estação, passo pelo parque.' },
    { pecas: ['ひまな<ひま', 'とき', 'は', '、', '本', 'を', '読みます=よみます<読む'], pt: 'Quando estou livre, leio livros.' },
    { pecas: ['子ども', 'の', 'とき', '、', 'ブラジル', 'に', '住んでいました=すんでいました<住む'], pt: 'Quando criança, eu morava no Brasil.' },
    { pecas: ['道', 'を', 'わたる', 'とき', 'は', '、', '車', 'に', '注意して=ちゅういして<注意する', 'ください'], pt: 'Ao atravessar a rua, cuidado com os carros.' },
    { pecas: ['日本', 'へ', '行った=いった<行く', 'とき', '、', 'おみやげ', 'を', '買いました=かいました<買う'], pt: 'Quando fui ao Japão, comprei lembrancinhas.', nota: 'Com 行った, a compra foi lá, depois de chegar. Com 行く とき, seria antes, no caminho.' },
  ],
  aida: [
    { pecas: ['私', 'が', '運転している=うんてんしている<運転する', 'あいだ', '、', '友だち', 'は', 'ねていました<ねる'], pt: 'Enquanto eu dirigia, meu amigo dormia.' },
    { pecas: ['なつ休み', 'の', 'あいだ', 'に', '自転車', 'を', '買いました=かいました<買う'], pt: 'Nas férias de verão, comprei uma bicicleta.' },
    { pecas: ['休み', 'の', 'あいだ', 'に', '図書館', 'で', '本', 'を', '借りました=かりました<借りる'], pt: 'Durante a folga, peguei livros emprestados na biblioteca.' },
    { pecas: ['母', 'が', '料理している=りょうりしている<料理する', 'あいだ', '、', '私', 'は', 'そうじ', 'を', 'しました<する'], pt: 'Enquanto minha mãe cozinhava, eu fiz a faxina.' },
  ],
  'uchi-ni': [
    { pecas: ['雨', 'が', 'ふらない<ふる', 'うちに', '、', '帰りましょう=かえりましょう<帰る'], pt: 'Vamos voltar antes que chova.' },
    { pecas: ['明るい', 'うちに', '、', '公園', 'を', '歩きます=あるきます<歩く'], pt: 'Caminho pelo parque enquanto ainda está claro.' },
    { pecas: ['わかい', 'うちに', '、', '外国', 'へ', '行きたい=いきたい<行く', 'です'], pt: 'Quero ir para o exterior enquanto sou jovem.' },
    { pecas: ['あたたかい', 'うちに', '食べて=たべて<食べる', 'ください'], pt: 'Coma enquanto está quente.' },
    { pecas: ['雨', 'が', 'ふらない<ふる', 'うちに', '、', '車', 'を', '運転して=うんてんして<運転する', '帰ります=かえります<帰る'], pt: 'Volto de carro antes que comece a chover.' },
  ],
  'made-ni': [
    { pecas: ['四時', 'までに', '駅', 'に', '着きたい=つきたい<着く', 'です'], pt: 'Quero chegar à estação até as quatro.' },
    { pecas: ['金曜日', 'までに', 'しゅくだい', 'を', '出して=だして<出す', 'ください'], pt: 'Entregue a lição até sexta.' },
    { pecas: ['五時=ごじ<五', 'までに', '帰ります=かえります<帰る'], pt: 'Volto até as cinco.' },
    { pecas: ['明日', 'までに', 'れんらくして<れんらくする', 'ください'], pt: 'Entre em contato até amanhã.' },
    { pecas: ['何時', 'までに', '行けば=いけば<行く', 'いい', 'です', 'か'], pt: 'Até que horas eu tenho de ir?' },
  ],

  /* Unidade 17 */
  tokoro: [
    { pecas: ['今', 'から', '出かける', 'ところ', 'です'], pt: 'Estou saindo agora mesmo.' },
    { pecas: ['今', '、', '朝ご飯', 'を', '食べている=たべている<食べる', 'ところ', 'です'], pt: 'Estou tomando o café da manhã agora.' },
    { pecas: ['今', '帰った=かえった<帰る', 'ところ', 'です'], pt: 'Acabei de chegar em casa.' },
    { pecas: ['今', 'ちょうど', '終わった=おわった<終わる', 'ところ', 'です'], pt: 'Acabou agora mesmo.' },
    { pecas: ['今', '、', 'しゅくだい', 'を', 'している<する', 'ところ', 'です'], pt: 'Estou fazendo a lição agora.' },
  ],
  bakari: [
    { pecas: ['日本', 'に', '来た=きた<来る', 'ばかり', 'です'], pt: 'Acabei de chegar ao Japão.' },
    { pecas: ['さくら', 'が', 'さいた<さく', 'ばかり', 'です'], pt: 'As cerejeiras acabaram de florir.' },
    { pecas: ['さっき', '起きた=おきた<起きる', 'ばかり', 'です'], pt: 'Acabei de acordar agora há pouco.' },
    { pecas: ['この', 'くつ', 'は', '買った=かった<買う', 'ばかり', 'です'], pt: 'Este sapato acabei de comprar.' },
    { pecas: ['昼ご飯', 'を', '食べた=たべた<食べる', 'ばかり', 'です'], pt: 'Acabei de almoçar.' },
  ],
  mama: [
    { pecas: ['まど', 'を', '開けた=あけた<開ける', 'まま', '、', 'ねて<ねる', 'しまいました<しまう'], pt: 'Acabei dormindo com a janela aberta.' },
    { pecas: ['くつ', 'を', 'はいた<はく', 'まま', '、', '入らないで=はいらないで<入る', 'ください'], pt: 'Não entre de sapato.' },
    { pecas: ['電気', 'を', 'つけた<つける', 'まま', 'ねました<ねる'], pt: 'Dormi com a luz acesa.' },
    { pecas: ['この', 'まま', 'で', 'いい', 'です'], pt: 'Está bom assim mesmo.' },
  ],
  'naide-zuni': [
    { pecas: ['朝ご飯', 'を', '食べないで=たべないで<食べる', '出かけました=でかけました<出かける'], pt: 'Saí sem tomar o café da manhã.' },
    { pecas: ['かさ', 'を', '持たずに=もたずに<持つ', '出かけて=でかけて<出かける', 'しまいました<しまう'], pt: 'Acabei saindo sem guarda-chuva.' },
    { pecas: ['しゅくだい', 'を', 'しないで<する', 'ねました<ねる'], pt: 'Dormi sem fazer a lição.' },
    { pecas: ['何も', '言わずに=いわずに<言う', '帰りました=かえりました<帰る'], pt: 'Foi embora sem dizer nada.' },
    { pecas: ['じしょ', 'を', '使わないで=つかわないで<使う', '読みました=よみました<読む'], pt: 'Li sem usar o dicionário.' },
  ],

  /* Unidade 18 */
  inyou: [
    { pecas: ['たなか', 'さん', 'は', '明日', '来る', 'と', '言いました=いいました<言う'], pt: 'O Tanaka disse que vem amanhã.' },
    { pecas: ['ニュース', 'で', '、', '雨', 'が', 'ふる', 'と', '言っていました=いっていました<言う'], pt: 'No noticiário, disseram que vai chover.' },
    { pecas: ['先生', 'は', 'しゅくだい', 'は', 'ない<あります', 'と', '言いました=いいました<言う'], pt: 'O professor disse que não tem lição.' },
    { pecas: ['友だち', 'は', '日本', 'が', '好き', 'だ', 'と', '言っていました=いっていました<言う'], pt: 'Meu amigo disse que gosta do Japão.' },
    { pecas: ['てんきよほう', 'で', '明日', 'は', 'はれる', 'と', '言っていました=いっていました<言う'], pt: 'A previsão do tempo disse que amanhã vai fazer sol.' },
  ],
  tte: [
    { pecas: ['明日', 'は', '休み', 'だ', 'って'], pt: 'Disseram que amanhã é folga.' },
    { pecas: ['ラファエル', 'って', '人', '、', '知ってる=しってる<知る'], fim: '？', pt: 'Você conhece um tal de Rafael?' },
    { pecas: ['たなか', 'さん', '、', '今日', '来ない=こない<来る', 'って'], pt: 'O Tanaka disse que não vem hoje.' },
    { pecas: ['この', '店', '、', 'おいしい', 'って'], pt: 'Dizem que este restaurante é gostoso.' },
  ],
  'hodo-nai': [
    { pecas: ['今日', 'は', 'きのう', 'ほど', 'あつくない<あつい', 'です'], pt: 'Hoje não está tão quente quanto ontem.' },
    { pecas: ['ブラジル', 'の', '冬', 'は', '日本', 'ほど', 'さむくない<さむい', 'です'], pt: 'O inverno do Brasil não é tão frio quanto o do Japão.' },
    { pecas: ['この', '映画', 'は', 'あの', '映画', 'ほど', 'おもしろくない<おもしろい', 'です'], pt: 'Este filme não é tão interessante quanto aquele.' },
    { pecas: ['日本語', 'は', '思った=おもった<思う', 'ほど', 'むずかしくない<むずかしい', 'です'], pt: 'O japonês não é tão difícil quanto eu pensava.' },
    { pecas: ['今日', 'は', 'それほど', 'さむくない<さむい', 'です'], pt: 'Hoje não está tão frio assim.' },
  ],
  gurai: [
    { pecas: ['駅', 'まで', '五分', 'ぐらい', 'かかります<かかる'], pt: 'Leva uns cinco minutos até a estação.' },
    { pecas: ['一週間', 'ぐらい', '日本', 'を', '旅行しました=りょこうしました<旅行する'], pt: 'Viajei pelo Japão por mais ou menos uma semana.' },
    { pecas: ['毎日', '三十分=さんじゅっぷん<三', 'ぐらい', '歩きます=あるきます<歩く'], pt: 'Caminho uns trinta minutos todo dia.' },
    { pecas: ['この', '町', 'の', '人口', 'は', '一万', 'ぐらい', 'です'], pt: 'A população desta cidade é de uns dez mil.' },
    { pecas: ['駅', 'まで', 'どれ', 'ぐらい', 'かかります<かかる', 'か'], pt: 'Quanto tempo leva até a estação?' },
  ],
  sa: [
    { pecas: ['家', 'の', '広さ=ひろさ<広い', 'が', '大切', 'です'], pt: 'O tamanho da casa é importante.' },
    { pecas: ['冬', 'の', 'さむさ<さむい', 'が', 'にがて', 'です'], pt: 'O frio do inverno é o que eu não aguento.' },
    { pecas: ['この', '川', 'の', 'ふかさ<ふかい', 'は', 'どれ', 'ぐらい', 'です', 'か'], pt: 'Qual é a profundidade deste rio?' },
    { pecas: ['山', 'の', '高さ=たかさ<高い', 'を', 'しらべました<しらべる'], pt: 'Pesquisei a altura da montanha.' },
    { pecas: ['日本', 'の', '夏', 'の', 'あつさ<あつい', 'に', 'おどろきました<おどろく'], pt: 'Me espantei com o calor do verão japonês.' },
  ],

  /* Unidade 19 */
  'shieki-ukemi': [
    { pecas: ['子ども', 'の', 'とき', '、', '母', 'に', '野菜', 'を', '食べさせられました=たべさせられました<食べる'], pt: 'Quando criança, minha mãe me fazia comer verdura.' },
    { pecas: ['店長', 'に', 'そうじ', 'を', 'させられました<する'], pt: 'O gerente me fez fazer a limpeza.' },
    { pecas: ['子ども', 'の', 'とき', '、', 'ピアノ', 'を', '習わされました=ならわされました<習う'], pt: 'Quando criança, me obrigaram a aprender piano.' },
    { pecas: ['せんぱい', 'に', 'おさけ', 'を', '飲まされました=のまされました<飲む'], pt: 'O veterano me fez beber.' },
    { pecas: ['先生', 'に', '作文', 'を', '書かされました=かかされました<書く'], pt: 'O professor me fez escrever uma redação.' },
  ],
  'ba-yokatta': [
    { pecas: ['もっと', '日本語', 'を', '勉強すれば=べんきょうすれば<勉強する', 'よかった<いい', 'です'], pt: 'Eu devia ter estudado mais japonês.' },
    { pecas: ['かさ', 'を', '持ってくれば=もってくれば<持ってくる', 'よかった<いい'], pt: 'Devia ter trazido o guarda-chuva.' },
    { pecas: ['もっと', '早く=はやく<早い', '起きれば=おきれば<起きる', 'よかった<いい'], pt: 'Devia ter acordado mais cedo.' },
    { pecas: ['あの', 'とき', '、', '行けば=いけば<行く', 'よかった<いい', 'です'], pt: 'Devia ter ido naquela vez.' },
    { pecas: ['あんな', 'こと', 'を', '言わなければ=いわなければ<言う', 'よかった<いい'], pt: 'Não devia ter dito aquilo.' },
  ],
  kana: [
    { pecas: ['明日', 'は', '雨', 'かな'], pt: 'Será que chove amanhã?' },
    { pecas: ['この', '店', '、', 'まだ', '開いている=あいている<空く', 'かな'], pt: 'Será que esta loja ainda está aberta?' },
    { pecas: ['たなか', 'さん', 'は', '来る', 'かな'], pt: 'Será que o Tanaka vem?' },
    { pecas: ['これ', '、', '何=なん', 'かな'], pt: 'O que será isto?' },
    { pecas: ['この', 'くつ', '、', 'にあう', 'かな'], pt: 'Será que este sapato fica bem em mim?' },
  ],
  'tara-dou': [
    { pecas: ['医者', 'に', '行ったら=いったら<行く', 'どう', 'です', 'か'], pt: 'Que tal ir ao médico?' },
    { pecas: ['少し', '休んだら=やすんだら<休む', 'どう', 'です', 'か'], pt: 'Que tal descansar um pouco?' },
    { pecas: ['先生', 'に', '聞いたら=きいたら<聞く', 'どう', 'です', 'か'], pt: 'Que tal perguntar ao professor?' },
    { pecas: ['この', '薬', 'を', '飲んだら=のんだら<飲む', 'どう', 'です', 'か'], pt: 'Que tal tomar este remédio?' },
    { pecas: ['もう', '少し', '待ったら=まったら<待つ', 'どう'], fim: '？', pt: 'E se você esperasse mais um pouco?' },
  ],

  'sasete-itadaku': [
    { pecas: ['明日', 'は', '休ませて=やすませて<休む', 'いただきます<いただく'], pt: 'Amanhã vou tirar folga, com sua licença.' },
    { pecas: ['今日', 'は', 'これ', 'で', '帰らせて=かえらせて<帰る', 'いただきます<いただく'], pt: 'Com sua licença, hoje eu vou embora por aqui.' },
    { pecas: ['この', 'へや', 'を', '使わせて=つかわせて<使う', 'いただけません<いただく', 'か'], pt: 'Será que eu poderia usar esta sala?' },
    { pecas: ['少し', '考えさせて=かんがえさせて<考える', 'いただけません<いただく', 'か'], pt: 'Posso pensar um pouco?' },
  ],

  /* Gramática de conversa (auditoria dos 5 pilares) */
  'te-kuremasenka': [
    { pecas: ['まど', 'を', 'しめて<しめる', 'くれません<くれる', 'か'], pt: 'Pode fechar a janela?' },
    { pecas: ['もう一度', '言って=いって<言う', 'もらえます<もらう', 'か'], pt: 'Pode dizer mais uma vez?' },
    { pecas: ['もう', '少し', 'ゆっくり', '話して=はなして<話す', 'くれません<くれる', 'か'], pt: 'Pode falar um pouco mais devagar?' },
    { pecas: ['この', 'にもつ', 'を', 'ブラジル', 'に', '送って=おくって<送る', 'もらえます<もらう', 'か'], pt: 'Pode mandar este pacote para o Brasil?' },
    { pecas: ['ペン', 'を', '貸して=かして<貸す', 'もらえません<もらう', 'か'], pt: 'Será que você me empresta a caneta?', nota: 'No negativo, o pedido fica ainda mais delicado.' },
  ],
  chau: [
    { pecas: ['かさ', 'を', 'わすれちゃった<わすれる'], pt: 'Esqueci o guarda-chuva.' },
    { pecas: ['パン', 'を', 'ぜんぶ', '食べちゃった=たべちゃった<食べる'], pt: 'Acabei comendo o pão todo.' },
    { pecas: ['電車', 'で', 'ねちゃった<ねる'], pt: 'Acabei dormindo no trem.' },
    { pecas: ['また', 'まちがえちゃった<まちがえる'], pt: 'Errei de novo.' },
    { pecas: ['きのう', 'は', 'たくさん', '飲んじゃった=のんじゃった<飲む'], pt: 'Ontem acabei bebendo demais.', nota: 'で しまう vira じゃう.' },
  ],
  'o-kudasai': [
    { pecas: ['こちら', 'で', 'お待ち=おまち<待つ', 'ください'], pt: 'Aguarde aqui, por favor.' },
    { pecas: ['どうぞ', 'お入り=おはいり<入る', 'ください'], pt: 'Entre, por favor.' },
    { pecas: ['ここ', 'に', '名前', 'を', 'お書き=おかき<書く', 'ください'], pt: 'Escreva o nome aqui, por favor.' },
    { pecas: ['どうぞ', 'お使い=おつかい<使う', 'ください'], pt: 'Fique à vontade para usar.' },
  ],
  nakya: [
    { pecas: ['もう', '行かなきゃ=いかなきゃ<行く'], pt: 'Já tenho de ir.' },
    { pecas: ['明日', 'は', '早く=はやく<早い', '起きなきゃ=おきなきゃ<起きる'], pt: 'Amanhã tenho de acordar cedo.' },
    { pecas: ['薬', 'を', '飲まないと=のまないと<飲む'], pt: 'Tenho de tomar o remédio.' },
    { pecas: ['五時=ごじ<五', 'まで', 'に', '帰らないと=かえらないと<帰る'], pt: 'Tenho de voltar até as cinco.' },
  ],
  'koto-ga-aru': [
    { pecas: ['時々', '漢字', 'を', 'まちがえる', 'こと', 'が', 'あります'], pt: 'Às vezes erro o kanji.' },
    { pecas: ['先生', 'の', '日本語', 'が', '分からない=わからない<分かる', 'こと', 'が', 'あります'], pt: 'Às vezes não entendo o japonês do professor.' },
    { pecas: ['電車', 'が', 'おくれる', 'こと', 'が', 'あります'], pt: 'Às vezes o trem atrasa.' },
    { pecas: ['日曜日', 'も', '働く', 'こと', 'が', 'あります'], pt: 'Às vezes trabalho também no domingo.' },
  ],
  'you-to-suru': [
    { pecas: ['出かけよう=でかけよう<出かける', 'と', 'した<する', 'とき', '、', '母', 'から', '電話', 'が', 'ありました<あります'], pt: 'Quando eu ia sair, minha mãe ligou.' },
    { pecas: ['ねよう<ねる', 'と', 'した<する', 'とき', '、', '友だち', 'が', '来ました=きました<来る'], pt: 'Quando eu ia dormir, um amigo chegou.' },
    { pecas: ['弟', 'は', '野菜', 'を', '食べよう=たべよう<食べる', 'と', 'しません<する'], pt: 'Meu irmão não quer nem provar verdura.' },
    { pecas: ['父', 'は', '薬', 'を', '飲もう=のもう<飲む', 'と', 'しません<する'], pt: 'Meu pai não quer tomar o remédio.' },
  ],
};
