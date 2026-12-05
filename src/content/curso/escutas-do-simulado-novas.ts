/**
 * Conversas (課題理解, ポイント理解) e respostas imediatas (即時応答) só do simulado. Antes o simulado
 * tocava as escutas das unidades, com a mesma pergunta, e quem lembrava a resposta acertava sem ouvir
 * (auditoria de 05/12/2026, pilar 1, M5). Ficam na chave da unidade de revisão do nível e só usam o
 * que o nível ensinou (tests/curso-simulado-escutas-novas.test.ts). Mesmos papéis do curso: Tanaka é o
 * professor, Yamada é colega (casual no A2), a vaga do Rafael é a konbini, de manhã, e a mãe fala
 * casual.
 */
import type { RespostaImediata, TarefaDeEscuta } from './escutas';

export const CONVERSAS_NOVAS_DO_SIMULADO: Readonly<Record<string, readonly TarefaDeEscuta[]>> = {
  'a1-20': [
    {
      contexto: 'Na escola, a Yamada e o Rafael combinam o sábado.',
      falas: [
        { quem: 'Yamada', pecas: ['土曜日', 'に', 'いっしょに', 'えいが', 'を', '見ませんか=みませんか<見る'], fim: '？', pt: 'Vamos ver um filme juntos no sábado?' },
        { quem: 'Rafael', pecas: ['何時', 'に', '会いましょう=あいましょう<会う', 'か'], fim: '？', pt: 'A que horas a gente se encontra?' },
        { quem: 'Yamada', pecas: ['十時=じゅうじ<十', 'は', 'どう', 'です', 'か'], fim: '？', pt: 'Que tal às dez?' },
        { quem: 'Rafael', pecas: ['すみません', '、', '午前', 'は', 'アルバイト', 'が', 'あります'], pt: 'Desculpe, de manhã eu tenho bico.' },
        { quem: 'Yamada', pecas: ['じゃあ', '、', '午後', '一時', 'に', '駅', 'の', '前', 'で', '会いましょう=あいましょう<会う'], pt: 'Então vamos nos encontrar à uma da tarde, na frente da estação.' },
        { quem: 'Rafael', pecas: ['はい', '、', '一時', 'に', '駅', 'の', '前', 'です', 'ね'], pt: 'Certo, à uma na frente da estação.' },
      ],
      pergunta: { pt: 'Quando e onde os dois vão se encontrar?', certa: 'À uma da tarde, na frente da estação.', erradas: ['Às dez da manhã, na frente da estação.', 'Às dez da manhã, no cinema.'], fala: 4 },
    },
    {
      contexto: 'Numa loja, o Rafael procura um presente para a mãe.',
      falas: [
        { quem: 'Rafael', pecas: ['すみません', '、', 'この', 'かばん', 'は', 'いくら', 'です', 'か'], fim: '？', pt: 'Com licença, quanto custa esta bolsa?' },
        { quem: 'Atendente', pecas: ['それ', 'は', '三千円=さんぜんえん<千', 'です'], pt: 'Essa custa três mil ienes.' },
        { quem: 'Rafael', pecas: ['ちょっと', '高い', 'です', 'ね'], pt: 'É um pouco cara.' },
        { quem: 'Rafael', pecas: ['安い', 'かばん', 'は', 'ありません<あります', 'か'], fim: '？', pt: 'Não tem uma bolsa mais barata?' },
        { quem: 'Atendente', pecas: ['こちら', 'は', '千五百円=せんごひゃくえん<千', 'です'], pt: 'Esta custa mil e quinhentos ienes.' },
        { quem: 'Rafael', pecas: ['じゃあ', '、', 'これ', 'を', 'ください'], pt: 'Então vou levar esta.' },
      ],
      pergunta: { pt: 'Quanto custa a bolsa que o Rafael leva?', certa: 'Mil e quinhentos ienes.', erradas: ['Três mil ienes.', 'Três mil e quinhentos ienes.'], fala: 4 },
    },
    {
      contexto: 'No fim da aula, o professor Tanaka fala com a turma.',
      falas: [
        { quem: 'Tanaka', pecas: ['みなさん', '、', 'あした', 'は', 'テスト', 'が', 'あります'], pt: 'Pessoal, amanhã tem prova.' },
        { quem: 'Tanaka', pecas: ['九時=くじ<九', 'から', 'です'], pt: 'É a partir das nove.' },
        { quem: 'Rafael', pecas: ['先生', '、', 'じしょ', 'を', 'もって<もつ', '来て=きて<来る', 'も', 'いい', 'です', 'か'], fim: '？', pt: 'Professor, posso trazer dicionário?' },
        { quem: 'Tanaka', pecas: ['いいえ', '、', 'じしょ', 'は', 'だめ', 'です'], pt: 'Não, dicionário não pode.' },
        { quem: 'Tanaka', pecas: ['えんぴつ', 'と', 'ノート', 'を', 'わすれないで<わすれる', 'ください'], pt: 'Não esqueçam lápis e caderno.' },
        { quem: 'Rafael', pecas: ['はい', '、', '分かりました=わかりました<分かる'], pt: 'Certo, entendi.' },
      ],
      pergunta: { pt: 'O que a turma deve levar amanhã?', certa: 'Lápis e caderno.', erradas: ['Dicionário, lápis e caderno.', 'Dicionário e livro.'], fala: 4 },
    },
    {
      contexto: 'Na escola, a Yamada pergunta ao Rafael como ele está.',
      falas: [
        { quem: 'Yamada', pecas: ['ラファエル', 'さん', '、', '元気', 'が', 'ありません<あります', 'ね'], pt: 'Rafael, você está sem ânimo, hein.' },
        { quem: 'Rafael', pecas: ['きのう', 'から', 'あたま', 'が', 'いたい', 'です'], pt: 'Estou com dor de cabeça desde ontem.' },
        { quem: 'Yamada', pecas: ['びょういん', 'へ', '行きました=いきました<行く', 'か'], fim: '？', pt: 'Você foi ao hospital?' },
        { quem: 'Rafael', pecas: ['いいえ', '、', 'まだ', 'です'], pt: 'Não, ainda não.' },
        { quem: 'Yamada', pecas: ['じゃあ', '、', '午後', 'いっしょに', 'びょういん', 'へ', '行きましょう=いきましょう<行く'], pt: 'Então à tarde vamos juntos ao hospital.' },
        { quem: 'Rafael', pecas: ['ありがとうございます'], pt: 'Obrigado.' },
      ],
      pergunta: { pt: 'O que a Yamada propõe?', certa: 'Ir com ele ao hospital.', erradas: ['Voltar para casa e descansar.', 'Ir sozinho ao hospital amanhã.'], fala: 4 },
    },
  ],
  'a2-20': [
    {
      contexto: 'Na konbini, o gerente fala com o Rafael no fim do turno da manhã.',
      falas: [
        { quem: 'Gerente', pecas: ['ラファエル', 'さん', '、', '明日', 'の', '朝', 'も', '来られます=こられます<来る', 'か'], fim: '？', pt: 'Rafael, você consegue vir amanhã de manhã também?' },
        { quem: 'Rafael', pecas: ['すみません', '、', '明日', 'は', '病院', 'に', '行かなければ=いかなければ<行く', 'なりません<なる'], pt: 'Desculpe, amanhã eu tenho que ir ao hospital.' },
        { quem: 'Rafael', pecas: ['明後日', 'なら', '来られます=こられます<来る'], pt: 'Depois de amanhã eu consigo.' },
        { quem: 'Gerente', pecas: ['じゃあ', '、', '明後日', 'の', '朝', '七時=しちじ<七', 'から', 'おねがいします'], pt: 'Então, depois de amanhã, a partir das sete da manhã, por favor.' },
        { quem: 'Rafael', pecas: ['はい', '、', '分かりました=わかりました<分かる'], pt: 'Certo, entendi.' },
      ],
      pergunta: { pt: 'Quando o Rafael volta a trabalhar?', certa: 'Depois de amanhã, às sete da manhã.', erradas: ['Amanhã, às sete da manhã.', 'Amanhã, depois do hospital.'], fala: 3 },
    },
    {
      contexto: 'Depois da aula, a Yamada e o Rafael decidem onde almoçar.',
      falas: [
        { quem: 'Yamada', pecas: ['昼ごはん=ひるごはん<ひるごはん', '、', '何', '食べる=たべる<食べる'], fim: '？', pt: 'E o almoço, o que a gente come?' },
        { quem: 'Rafael', pecas: ['おにぎり', 'は', 'どう'], fim: '？', pt: 'Que tal onigiri?' },
        { quem: 'Yamada', pecas: ['おにぎり', 'は', 'きのう', '食べた=たべた<食べる', 'よ'], pt: 'Onigiri eu comi ontem.' },
        { quem: 'Yamada', pecas: ['駅', 'の', '前', 'に', '新しい', 'カレー', 'の', '店', 'が', 'できた<できる', 'よ'], pt: 'Abriu um restaurante novo de curry na frente da estação.' },
        { quem: 'Rafael', pecas: ['じゃあ', '、', 'そこ', 'に', 'しよう<する'], pt: 'Então vamos nesse.' },
        { quem: 'Yamada', pecas: ['うん', '、', '行こう=いこう<行く'], pt: 'Tá, vamos.' },
      ],
      pergunta: { pt: 'O que os dois vão comer?', certa: 'Curry, num restaurante novo.', erradas: ['Onigiri, num restaurante novo.', 'Onigiri, como ontem.'], fala: 3 },
    },
    {
      contexto: 'Na aula, o professor Tanaka fala do passeio da turma.',
      falas: [
        { quem: 'Tanaka', pecas: ['来週', 'の', '金曜日', 'は', '、', 'みんな', 'で', '海', 'へ', '行きます=いきます<行く'], pt: 'Na sexta que vem, vamos todos ao mar.' },
        { quem: 'Tanaka', pecas: ['朝', '八時=はちじ<八', 'に', '学校', 'の', '前', 'に', '集まって=あつまって<集まる', 'ください'], pt: 'Juntem-se às oito da manhã na frente da escola.' },
        { quem: 'Rafael', pecas: ['先生', '、', 'おべんとう', 'を', '持って=もって<持つ', '行かなければ=いかなければ<行く', 'なりません<なる', 'か'], fim: '？', pt: 'Professor, temos que levar marmita?' },
        { quem: 'Tanaka', pecas: ['いいえ', '、', '持って=もって<持つ', '来なくても=こなくても<来る', 'いい', 'です'], pt: 'Não, não precisam trazer.' },
        { quem: 'Tanaka', pecas: ['昼ごはん=ひるごはん<ひるごはん', 'は', 'レストラン', 'で', '食べます=たべます<食べる'], pt: 'O almoço é num restaurante.' },
        { quem: 'Tanaka', pecas: ['でも', '、', '雨', 'が', 'ふったら<ふる', '、', '学校', 'で', 'じゅぎょう', 'を', 'します<する'], pt: 'Mas, se chover, tem aula na escola.' },
      ],
      pergunta: { pt: 'O que acontece se chover?', certa: 'Tem aula na escola.', erradas: ['Almoçam na escola.', 'Vão ao mar mesmo assim.'], fala: 5 },
    },
    {
      contexto: 'A mãe liga do Brasil, e o Rafael atende.',
      falas: [
        { quem: 'Rafael', pecas: ['もしもし'], pt: 'Alô.' },
        { quem: 'Mãe', pecas: ['ラファエル', '、', '元気'], fim: '？', pt: 'Rafael, tudo bem?' },
        { quem: 'Rafael', pecas: ['うん', '、', '仕事', 'に', 'も', 'なれた<なれる', 'よ'], pt: 'Tudo, já me acostumei com o trabalho.' },
        { quem: 'Mãe', pecas: ['お正月', 'は', 'ブラジル', 'に', '帰る=かえる<帰る'], fim: '？', pt: 'No Ano-Novo você volta pro Brasil?' },
        { quem: 'Rafael', pecas: ['ううん', '、', '仕事', 'が', 'ある<あります', 'から', '、', '帰れない=かえれない<帰る'], pt: 'Não, tenho trabalho, então não dá pra voltar.' },
        { quem: 'Rafael', pecas: ['でも', '、', '夏', 'に', '帰る=かえる<帰る', 'つもり', 'だ', 'よ'], pt: 'Mas penso em voltar no verão.' },
      ],
      pergunta: { pt: 'Quando o Rafael pensa em voltar ao Brasil?', certa: 'No verão.', erradas: ['No Ano-Novo.', 'No Ano-Novo, se tiver folga.'], fala: 5 },
    },
  ],
};

export const IMEDIATAS_NOVAS_DO_SIMULADO: Readonly<Record<string, readonly RespostaImediata[]>> = {
  'a1-20': [
    {
      quem: 'Atendente',
      fala: { pecas: ['ふくろ', 'に', '入れます=いれます<入れる', 'か'], fim: '？', pt: 'Quer que eu ponha na sacola?' },
      respostas: [
        { pecas: ['はい', '、', 'おねがいします'], pt: 'Sim, por favor.' },
        { pecas: ['いいえ', '、', 'ふくろ', 'です'], pt: 'Não, é uma sacola.' },
        { pecas: ['はじめまして'], pt: 'Muito prazer.' },
      ],
      porque: 'Para aceitar o que a pessoa oferece, はい、おねがいします.',
    },
    {
      quem: 'Yamada',
      fala: { pecas: ['きのう', 'は', '何', 'を', 'しました<する', 'か'], fim: '？', pt: 'O que você fez ontem?' },
      respostas: [
        { pecas: ['うち', 'で', '本', 'を', '読みました=よみました<読む'], pt: 'Li um livro em casa.' },
        { pecas: ['あした', 'うち', 'で', '本', 'を', '読みます=よみます<読む'], pt: 'Amanhã vou ler um livro em casa.' },
        { pecas: ['はい', '、', 'しました<する'], pt: 'Sim, fiz.' },
      ],
      porque: 'きのう pede o passado (ました), e 何 pede o que foi feito, não はい.',
    },
    {
      quem: 'Tanaka',
      fala: { pecas: ['しゅくだい', 'は', 'もう', '出しました=だしました<出す', 'か'], fim: '？', pt: 'Já entregou a lição de casa?' },
      respostas: [
        { pecas: ['いいえ', '、', 'まだ', 'です'], pt: 'Não, ainda não.' },
        { pecas: ['はい', '、', 'まだ', 'です'], pt: 'Sim, ainda não.' },
        { pecas: ['いいえ', '、', 'もう', '出しました=だしました<出す'], pt: 'Não, já entreguei.' },
      ],
      porque: 'Quem ainda não fez responde いいえ、まだです. はい e いいえ não combinam com o resto nas outras.',
    },
    {
      quem: 'Colega',
      fala: { pecas: ['この', 'ペン', 'を', 'かりて<かりる', 'も', 'いい', 'です', 'か'], fim: '？', pt: 'Posso pegar esta caneta emprestada?' },
      respostas: [
        { pecas: ['はい', '、', 'どうぞ'], pt: 'Pode, fique à vontade.' },
        { pecas: ['いいえ', '、', 'どうぞ'], pt: 'Não, fique à vontade.' },
        { pecas: ['はじめまして'], pt: 'Muito prazer.' },
      ],
      porque: 'Para deixar, はい、どうぞ. いいえ e どうぞ se contradizem, e はじめまして é para quem se conhece agora.',
    },
  ],
  'a2-20': [
    {
      quem: 'Cliente',
      fala: { pecas: ['すみません', '、', 'トイレ', 'を', '借りて=かりて<借りる', 'も', 'いい', 'です', 'か'], fim: '？', pt: 'Com licença, posso usar o banheiro?' },
      respostas: [
        { pecas: ['どうぞ', '、', 'あちら', 'です'], pt: 'Fique à vontade, é ali.' },
        { pecas: ['はい', '、', '借りて=かりて<借りる', 'ください'], pt: 'Sim, pegue emprestado.' },
        { pecas: ['いいえ', '、', 'トイレ', 'です'], pt: 'Não, é o banheiro.' },
      ],
      porque: 'O atendente deixa e mostra o lugar: どうぞ、あちらです.',
    },
    {
      quem: 'Yamada',
      fala: { pecas: ['明日', 'ひま'], fim: '？', pt: 'Tá livre amanhã?' },
      respostas: [
        { pecas: ['うん', '、', 'ひま', 'だ', 'よ'], pt: 'Tô, sim.' },
        { pecas: ['ううん', '、', 'ひま', 'だ', 'よ'], pt: 'Não, tô livre.' },
        { pecas: ['はい', '、', 'ひま', 'でした'], pt: 'Sim, estava livre.' },
      ],
      porque: 'Entre amigos, a resposta é casual e no presente: うん、ひまだよ.',
    },
    {
      quem: 'Gerente',
      fala: { pecas: ['これ', '、', 'たな', 'に', 'ならべて<ならべる', 'おいて<おく', 'くれる'], fim: '？', pt: 'Pode deixar isto arrumado na prateleira?' },
      respostas: [
        { pecas: ['はい', '、', '分かりました=わかりました<分かる'], pt: 'Certo, entendi.' },
        { pecas: ['はい', '、', 'ならべて<ならべる', 'ください'], pt: 'Sim, arrume, por favor.' },
        { pecas: ['いいえ', '、', 'いただきます'], pt: 'Não, vou comer.' },
      ],
      porque: 'O gerente pede um favor: quem aceita diz はい、分かりました.',
    },
    {
      quem: 'Tanaka',
      fala: { pecas: ['しゅくだい', 'を', 'わすれました<わすれる', 'か'], fim: '？', pt: 'Você esqueceu a lição de casa?' },
      respostas: [
        { pecas: ['すみません', '、', 'うち', 'に', 'わすれて<わすれる', 'しまいました<しまう'], pt: 'Desculpe, acabei esquecendo em casa.' },
        { pecas: ['はい', '、', 'わすれません<わすれる'], pt: 'Sim, não vou esquecer.' },
        { pecas: ['いいえ', '、', 'しゅくだい', 'です'], pt: 'Não, é a lição de casa.' },
      ],
      porque: 'Quem esqueceu pede desculpa e explica: すみません、うちにわすれてしまいました.',
    },
  ],
};
