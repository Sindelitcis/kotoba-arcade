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
        { pecas: ['ごご', '三時=さんじ<三', 'ごろ', 'うち', 'へ', 'かえりました<かえる'], pt: 'Voltei para casa por volta das três da tarde.' },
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
        { pecas: ['あした', 'は', '十時=じゅうじ<十', 'に', '駅', 'の', '東口', 'で', '会いましょう=あいましょう<会う'], pt: 'Amanhã, vamos nos encontrar às dez na saída leste da estação.' },
        { pecas: ['えいが', 'は', '十一時=じゅういちじ<十', 'から', '一時', 'まで', 'です'], pt: 'O filme é das onze à uma.' },
        { pecas: ['一時', 'ごろ', 'いっしょに', 'ひるごはん', 'を', '食べましょう=たべましょう<食べる'], pt: 'Por volta da uma, vamos almoçar juntos.' },
        { pecas: ['えいがかん', 'の', 'となり', 'に', 'おいしい', 'みせ', 'が', 'あります'], pt: 'Do lado do cinema tem uma loja gostosa.' },
        { pecas: ['やまだ', 'より'], pt: 'Da Yamada.' },
      ],
      perguntas: [
        { pergunta: 'Onde os dois vão se encontrar?', certa: 'Na saída leste da estação', erradas: ['Na saída oeste da estação', 'Na frente do cinema', 'Na casa da Yamada'], apoio: 1 },
        { pergunta: 'A que horas o filme termina?', certa: 'À uma', erradas: ['Às dez', 'Às onze', 'Às três'], apoio: 2 },
        { pergunta: 'Onde fica a loja?', certa: 'Do lado do cinema', erradas: ['Dentro da estação', 'Perto do parque', 'Na frente da escola'], apoio: 4 },
      ],
    },
    {
      titulo: 'A família do Suzuki',
      frases: [
        { pecas: ['すずき', 'さん', 'の', 'かぞく', 'は', '四人=よにん<人', 'です'], pt: 'A família do Suzuki tem quatro pessoas.' },
        { pecas: ['お父さん', 'は', '会社員', 'です'], pt: 'O pai é funcionário de empresa.' },
        { pecas: ['まいにち', '電車', 'で', '会社', 'へ', '行きます=いきます<行く'], pt: 'Todo dia vai à empresa de trem.' },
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
        { pergunta: 'Que dia não tem aula?', certa: 'Na segunda que vem', erradas: ['Na terça que vem', 'No sábado', 'Amanhã'], apoio: 0 },
        { pergunta: 'Em que andar fica a sala?', certa: 'No segundo andar', erradas: ['No primeiro andar', 'No terceiro andar', 'No subsolo'], apoio: 2 },
        { pergunta: 'O que é preciso levar?', certa: 'Dicionário e caderno', erradas: ['Livro e caneta', 'Só o caderno', 'Nada'], apoio: 5 },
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
        { pecas: ['よる', '十時=じゅうじ<十', 'から', 'あさ', '七時=しちじ<七', 'まで', 'は', '、', 'せんたくき', 'を', 'つかわないで<つかう', 'ください'], pt: 'Das dez da noite às sete da manhã, não usem a máquina de lavar.' },
        { pecas: ['音', 'が', 'となり', 'の', 'へや', 'まで', '聞こえる=きこえる<聞こえる', 'から', 'です'], pt: 'É que o barulho chega até o apartamento do lado.' },
        { pecas: ['じてんしゃ', 'は', '入口', 'の', '前', 'に', 'おかないで<おく', 'ください'], pt: 'Não deixem bicicleta na frente da entrada.' },
        { pecas: ['にわ', 'に', 'おいて<おく', 'ください'], pt: 'Deixem no jardim.' },
        { pecas: ['友だち', 'を', 'へや', 'に', 'よぶ', 'とき', 'は', '、', 'よる', '十時=じゅうじ<十', 'まで', 'に', 'して<する', 'ください'], pt: 'Quem chamar amigos ao apartamento, que seja até as dez da noite.' },
        { pecas: ['分からない=わからない<分かる', 'こと', 'が', 'あったら<あります', '、', '電話', 'を', 'ください'], pt: 'Se tiverem alguma dúvida, liguem.' },
      ],
      perguntas: [
        { pergunta: 'Qual é o problema que o aviso conta?', certa: 'Gente pondo vidro no dia errado', erradas: ['Gente fazendo festa', 'Bicicletas roubadas', 'Falta de água'], apoio: 1 },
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
        { pecas: ['それで', '、', '土曜日', 'の', 'あさ', '七時=しちじ<七', 'から', '来られます=こられます<来る', 'か'], fim: '？', pt: 'Então, você consegue vir no sábado às sete da manhã?' },
        { pecas: ['土曜日', 'は', '新しい', '人', 'が', '来る', 'ので', '、', '仕事', 'を', 'おしえて<おしえる', 'あげて<あげる', 'ください'], pt: 'No sábado vem uma pessoa nova; ensine o serviço a ela, por favor.' },
        { pecas: ['むり', 'な', 'とき', 'は', '、', 'あした', 'まで', 'に', '電話', 'して<する', 'ください'], pt: 'Se não der, me ligue até amanhã.' },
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
        { pecas: ['きのう', 'の', 'あさ', 'から', 'あたま', 'が', 'いたくて<いたい', '、', 'ねつ', 'も', 'ありました<あります'], pt: 'Desde ontem de manhã, eu estava com dor de cabeça e febre.' },
        { pecas: ['会社', 'を', '休んで=やすんで<休む', '、', 'ちかく', 'の', 'びょういん', 'へ', '行きました=いきました<行く'], pt: 'Faltei ao trabalho e fui a um hospital perto de casa.' },
        { pecas: ['びょういん', 'は', 'こんで<こむ', 'いて<いる', '、', '長い', 'あいだ', 'まちました<まつ'], pt: 'O hospital estava cheio, e esperei muito tempo.' },
        { pecas: ['いしゃ', 'に', 'かぜ', 'だ', 'と', '言われました=いわれました<言う'], pt: 'O médico disse que era resfriado.' },
        { pecas: ['薬', 'を', 'もらって<もらう', '、', 'うち', 'へ', 'かえりました<かえる'], pt: 'Peguei o remédio e voltei para casa.' },
        { pecas: ['薬', 'は', 'ごはん', 'を', '食べた=たべた<食べる', 'あとで', '、', '一日', 'に', '三回=さんかい<一回', '飲みます=のみます<飲む'], pt: 'O remédio, tomo três vezes por dia, depois de comer.' },
        { pecas: ['きょう', 'は', 'ねつ', 'も', 'もう', 'ありません<あります'], pt: 'Hoje já não tenho febre.' },
        { pecas: ['少し', '元気', 'に', 'なりました<なる'], pt: 'Melhorei um pouco.' },
        { pecas: ['あした', 'から', 'また', '会社', 'へ', '行く=いく<行く', 'つもり', 'です'], pt: 'Pretendo voltar ao trabalho a partir de amanhã.' },
      ],
      perguntas: [
        { pergunta: 'Por que a pessoa faltou ao trabalho?', certa: 'Estava com dor de cabeça e febre', erradas: ['Tinha uma entrevista', 'Precisava mudar de casa', 'Estava de férias'], apoio: 0 },
        { pergunta: 'Como estava o hospital?', certa: 'Cheio, e ela esperou muito', erradas: ['Vazio, e ela foi atendida logo', 'Fechado', 'Longe de casa'], apoio: 2 },
        { pergunta: 'Quando ela toma o remédio?', certa: 'Três vezes por dia, depois de comer', erradas: ['Uma vez por dia, de manhã', 'Antes de dormir', 'Só quando tem febre'], apoio: 5 },
      ],
    },
    {
      titulo: 'A festa de verão do bairro',
      frases: [
        { pecas: ['八月=はちがつ<八', 'の', '十五日=じゅうごにち<一日', 'と', '十六日=じゅうろくにち<一日', 'に', '、', '駅', 'の', '前', 'の', 'こうえん', 'で', 'おまつり', 'が', 'あります'], pt: 'Nos dias 15 e 16 de agosto, haverá uma festa no parque em frente à estação.' },
        { pecas: ['ごご', '四時=よじ<四', 'から', 'よる', '九時=くじ<九', 'まで', 'です'], pt: 'É das quatro da tarde às nove da noite.' },
        { pecas: ['いろいろな<いろいろ', '店', 'が', '出て=でて<出る', '、', '食べもの', 'や', '飲みもの', 'を', 'うります<うる'], pt: 'Vai haver várias barracas vendendo comida e bebida.' },
        { pecas: ['雨', 'の', 'とき', 'は', '、', '十七日=じゅうしちにち<一日', 'に', 'なります<なる'], pt: 'Se chover, passa para o dia 17.' },
        { pecas: ['こうえん', 'に', 'は', 'ちゅうしゃじょう', 'が', 'ありません<あります'], pt: 'O parque não tem estacionamento.' },
        { pecas: ['車', 'で', '来ないで=こないで<来る', 'ください'], pt: 'Não venham de carro.' },
        { pecas: ['駅', 'から', 'あるいて<あるく', '五分', 'です'], pt: 'Da estação são cinco minutos a pé.' },
        { pecas: ['子ども', 'も', '大人', 'も', '、', 'ぜひ', '来て=きて<来る', 'ください'], pt: 'Crianças e adultos, venham sem falta.' },
      ],
      perguntas: [
        { pergunta: 'Onde vai ser a festa?', certa: 'No parque em frente à estação', erradas: ['Dentro da estação', 'Numa escola', 'Na prefeitura'], apoio: 0 },
        { pergunta: 'O que acontece se chover?', certa: 'A festa passa para o dia 17', erradas: ['A festa é cancelada', 'A festa vai para dentro da estação', 'A festa começa mais cedo'], apoio: 3 },
        { pergunta: 'Por que não se deve ir de carro?', certa: 'O parque não tem estacionamento', erradas: ['A rua está em obras', 'A festa é muito perto', 'É proibido no bairro'], apoio: 4 },
      ],
    },
  ],
};
