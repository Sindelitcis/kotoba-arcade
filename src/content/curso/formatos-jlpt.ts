/**
 * Formatos do JLPT que o simulado não tinha (auditoria de 05/12/2026, pilar 1, M7):
 *
 * - 言い換え類義 (iikae): uma frase e quatro outras; a certa diz quase o mesmo;
 * - 用法 (youhou, só no N4): uma palavra e quatro frases; na certa ela está bem usada;
 * - 発話表現 (hatsuwa): uma situação e três falas; a certa é o que se diz ali.
 *
 * O 表記 (como se escreve a palavra em kanji) sai das palavras do curso (prova.ts). Ficam na chave da
 * unidade de revisão do nível e só usam o que o nível ensinou (tests/curso-simulado-formatos-jlpt.test.ts).
 * Em toda lista de opções, a primeira é a certa (a prova embaralha).
 */
import type { ExemploLinha } from './exemplos';

export interface QuestaoDeIikae {
  frase: ExemploLinha;
  opcoes: readonly [ExemploLinha, ExemploLinha, ExemploLinha, ExemploLinha];
}

export interface QuestaoDeYouhou {
  /** A palavra, como aparece no enunciado, e o sentido em português (para o gabarito). */
  palavra: string;
  kana: string;
  pt: string;
  opcoes: readonly [ExemploLinha, ExemploLinha, ExemploLinha, ExemploLinha];
}

export interface QuestaoDeHatsuwa {
  /** A situação, em português (no JLPT, um desenho). */
  situacao: string;
  opcoes: readonly [ExemploLinha, ExemploLinha, ExemploLinha];
}

export const IIKAE: Readonly<Record<string, readonly QuestaoDeIikae[]>> = {
  'a1-20': [
    {
      frase: { pecas: ['この', 'へや', 'は', 'あかるく<あかるい', 'ありません<あります'], pt: 'Este quarto não é claro.' },
      opcoes: [
        { pecas: ['この', 'へや', 'は', 'くらい', 'です'], pt: 'Este quarto é escuro.' },
        { pecas: ['この', 'へや', 'は', 'ひろく<ひろい', 'ありません<あります'], pt: 'Este quarto não é espaçoso.' },
        { pecas: ['この', 'へや', 'は', 'くらく<くらい', 'ありません<あります'], pt: 'Este quarto não é escuro.' },
        { pecas: ['この', 'へや', 'は', 'あかるい', 'です'], pt: 'Este quarto é claro.' },
      ],
    },
    {
      frase: { pecas: ['ラファエル', 'さん', 'は', 'たなか', '先生', 'に', '日本語', 'を', 'ならいました<ならう'], pt: 'O Rafael aprendeu japonês com o professor Tanaka.' },
      opcoes: [
        { pecas: ['たなか', '先生', 'は', 'ラファエル', 'さん', 'に', '日本語', 'を', 'おしえました<おしえる'], pt: 'O professor Tanaka ensinou japonês ao Rafael.' },
        { pecas: ['ラファエル', 'さん', 'は', 'たなか', '先生', 'に', '日本語', 'を', 'おしえました<おしえる'], pt: 'O Rafael ensinou japonês ao professor Tanaka.' },
        { pecas: ['たなか', '先生', 'は', 'ラファエル', 'さん', 'に', '日本語', 'を', 'ならいました<ならう'], pt: 'O professor Tanaka aprendeu japonês com o Rafael.' },
        { pecas: ['ラファエル', 'さん', 'は', 'たなか', '先生', 'と', '日本語', 'を', '話しました=はなしました<話す'], pt: 'O Rafael falou japonês com o professor Tanaka.' },
      ],
    },
    {
      frase: { pecas: ['この', 'みせ', 'は', 'いつも', 'うるさく<うるさい', 'ありません<あります'], pt: 'Esta loja nunca é barulhenta.' },
      opcoes: [
        { pecas: ['この', 'みせ', 'は', 'いつも', 'しずか', 'です'], pt: 'Esta loja é sempre silenciosa.' },
        { pecas: ['この', 'みせ', 'は', 'いつも', 'しずか', 'じゃありません'], pt: 'Esta loja nunca é silenciosa.' },
        { pecas: ['この', 'みせ', 'は', 'いつも', 'にぎやか', 'です'], pt: 'Esta loja é sempre movimentada.' },
        { pecas: ['この', 'みせ', 'は', 'いつも', 'うるさい', 'です'], pt: 'Esta loja é sempre barulhenta.' },
      ],
    },
    {
      frase: { pecas: ['あした', 'は', 'じゅぎょう', 'が', 'ありません<あります'], pt: 'Amanhã não tem aula.' },
      opcoes: [
        { pecas: ['あした', 'は', 'じゅぎょう', 'が', '休み', 'です'], pt: 'Amanhã a aula está de folga.' },
        { pecas: ['きのう', 'は', '休み', 'でした'], pt: 'Ontem foi folga.' },
        { pecas: ['あした', 'は', 'じゅぎょう', 'です'], pt: 'Amanhã tem aula.' },
        { pecas: ['あした', 'は', 'テスト', 'です'], pt: 'Amanhã tem prova.' },
      ],
    },
  ],
  'a2-20': [
    {
      frase: { pecas: ['ラファエル', 'さん', 'は', '店長', 'に', 'ほめられました<ほめる'], pt: 'O Rafael foi elogiado pelo gerente.' },
      opcoes: [
        { pecas: ['店長', 'は', 'ラファエル', 'さん', 'を', 'ほめました<ほめる'], pt: 'O gerente elogiou o Rafael.' },
        { pecas: ['店長', 'は', 'ラファエル', 'さん', 'に', 'しかられました<しかる'], pt: 'O gerente levou bronca do Rafael.' },
        { pecas: ['ラファエル', 'さん', 'は', '店長', 'を', 'ほめました<ほめる'], pt: 'O Rafael elogiou o gerente.' },
        { pecas: ['店長', 'は', 'ラファエル', 'さん', 'を', 'しかりました<しかる'], pt: 'O gerente deu bronca no Rafael.' },
      ],
    },
    {
      frase: { pecas: ['ここ', 'で', 'たばこ', 'を', 'すって<すう', 'は', 'いけません'], pt: 'Aqui não se pode fumar.' },
      opcoes: [
        { pecas: ['ここ', 'で', 'たばこ', 'を', 'すわないで<すう', 'ください'], pt: 'Não fume aqui, por favor.' },
        { pecas: ['ここ', 'で', 'たばこ', 'を', 'すって<すう', 'も', 'いい', 'です'], pt: 'Aqui pode fumar.' },
        { pecas: ['ここ', 'で', 'たばこ', 'を', 'すって<すう', 'ください'], pt: 'Fume aqui, por favor.' },
        { pecas: ['ここ', 'で', 'たばこ', 'を', 'かって<かう', 'は', 'いけません'], pt: 'Aqui não se pode comprar cigarro.' },
      ],
    },
    {
      frase: { pecas: ['母', 'に', 'にもつ', 'を', '送って=おくって<送る', 'もらいました<もらう'], pt: 'Minha mãe mandou uma encomenda para mim.' },
      opcoes: [
        { pecas: ['母', 'が', 'にもつ', 'を', '送って=おくって<送る', 'くれました<くれる'], pt: 'Minha mãe me mandou uma encomenda.' },
        { pecas: ['母', 'に', 'にもつ', 'を', '送って=おくって<送る', 'あげました<あげる'], pt: 'Mandei uma encomenda para a minha mãe.' },
        { pecas: ['母', 'は', 'にもつ', 'を', 'もらいました<もらう'], pt: 'Minha mãe recebeu uma encomenda.' },
        { pecas: ['わたし', 'が', '母', 'に', 'にもつ', 'を', '送りました=おくりました<送る'], pt: 'Eu mandei uma encomenda para a minha mãe.' },
      ],
    },
    {
      frase: { pecas: ['この', '漢字', 'は', 'まだ', '習って=ならって<習う', 'いません<いる'], pt: 'Este kanji eu ainda não aprendi.' },
      opcoes: [
        { pecas: ['この', '漢字', 'は', 'まだ', '知りません=しりません<知る'], pt: 'Este kanji eu ainda não conheço.' },
        { pecas: ['この', '漢字', 'は', 'もう', '習いました=ならいました<習う'], pt: 'Este kanji eu já aprendi.' },
        { pecas: ['この', '漢字', 'は', 'もう', '知って=しって<知る', 'います<いる'], pt: 'Este kanji eu já conheço.' },
        { pecas: ['この', '漢字', 'は', 'まだ', '書けます=かけます<書く'], pt: 'Este kanji eu ainda consigo escrever.' },
      ],
    },
  ],
};

export const YOUHOU: Readonly<Record<string, readonly QuestaoDeYouhou[]>> = {
  'a2-20': [
    {
      palavra: 'なくす',
      kana: 'なくす',
      pt: 'perder (uma coisa)',
      opcoes: [
        { pecas: ['電車', 'の', '中', 'で', 'さいふ', 'を', 'なくしました<なくす'], pt: 'Perdi a carteira dentro do trem.' },
        { pecas: ['日本語', 'の', 'じゅぎょう', 'が', 'なくしました<なくす'], pt: '(errada: なくす pede quem perde e o que se perde)' },
        { pecas: ['ゆうべ', 'は', 'よく', 'なくしました<なくす'], pt: '(errada: なくす não é dormir)' },
        { pecas: ['雨', 'が', 'なくしました<なくす'], pt: '(errada: a chuva para, não "perde")' },
      ],
    },
    {
      palavra: 'つける',
      kana: 'つける',
      pt: 'acender, ligar',
      opcoes: [
        { pecas: ['電気', 'を', 'つけて<つける', 'ください'], pt: 'Acenda a luz, por favor.' },
        { pecas: ['あつい', 'から', '、', 'まど', 'を', 'つけて<つける', 'ください'], pt: '(errada: a janela se abre, あける)' },
        { pecas: ['くつ', 'を', 'つけて<つける', '外', 'に', '出ます=でます<出る'], pt: '(errada: sapato se calça, はく)' },
        { pecas: ['駅', 'で', '友だち', 'を', 'つけました<つける'], pt: '(errada: amigo se encontra, 会う)' },
      ],
    },
    {
      palavra: 'なれる',
      kana: 'なれる',
      pt: 'acostumar-se',
      opcoes: [
        { pecas: ['日本', 'の', '仕事', 'に', 'もう', 'なれました<なれる'], pt: 'Já me acostumei com o trabalho no Japão.' },
        { pecas: ['明日', 'は', '雨', 'に', 'なれます<なれる'], pt: '(errada: o tempo fica, なる)' },
        { pecas: ['友だち', 'に', 'にもつ', 'を', 'なれて<なれる', 'もらいました<もらう'], pt: '(errada: なれる não é carregar)' },
        { pecas: ['この', '店', 'の', 'パン', 'は', 'とても', 'なれて<なれる', 'います<いる'], pt: '(errada: pão não se acostuma)' },
      ],
    },
    {
      palavra: 'おくれる',
      kana: 'おくれる',
      pt: 'atrasar',
      opcoes: [
        { pecas: ['けさ', 'は', 'バス', 'が', '十分=じゅっぷん<十', 'おくれました<おくれる'], pt: 'Hoje de manhã o ônibus atrasou dez minutos.' },
        { pecas: ['しゅくだい', 'を', 'おくれて<おくれる', 'ください'], pt: '(errada: a lição se entrega, 出す)' },
        { pecas: ['わたし', 'は', '母', 'に', '本', 'を', 'おくれました<おくれる'], pt: '(errada: livro se manda, 送る)' },
        { pecas: ['あの', '店', 'は', 'おくれて<おくれる', '、', '安い', 'です'], pt: '(errada: loja não atrasa para ser barata)' },
      ],
    },
  ],
};

export const HATSUWA: Readonly<Record<string, readonly QuestaoDeHatsuwa[]>> = {
  'a1-20': [
    {
      situacao: 'Na rua, você esbarra numa pessoa sem querer.',
      opcoes: [{ pecas: ['すみません'], pt: 'Desculpe.' }, { pecas: ['いただきます'], pt: '(antes de comer)' }, { pecas: ['おやすみなさい'], pt: 'Boa noite (antes de dormir).' }],
    },
    {
      situacao: 'De manhã, você chega à escola e encontra o professor Tanaka.',
      opcoes: [{ pecas: ['おはようございます'], pt: 'Bom dia.' }, { pecas: ['こんばんは'], pt: 'Boa noite.' }, { pecas: ['おやすみなさい'], pt: 'Boa noite (antes de dormir).' }],
    },
    {
      situacao: 'Na loja, você quer ver de perto o boné da prateleira.',
      opcoes: [
        { pecas: ['あの', 'ぼうし', 'を', '見せて=みせて<見せる', 'ください'], pt: 'Me mostre aquele boné, por favor.' },
        { pecas: ['あの', 'ぼうし', 'を', '見ましょう=みましょう<見る', 'か'], pt: 'Vamos ver aquele boné?' },
        { pecas: ['あの', 'ぼうし', 'は', 'いくら', 'です', 'か'], pt: 'Quanto custa aquele boné?' },
      ],
    },
    {
      situacao: 'O jantar está na mesa, e você vai começar a comer.',
      opcoes: [{ pecas: ['いただきます'], pt: '(antes de comer)' }, { pecas: ['ごちそうさまでした'], pt: '(depois de comer)' }, { pecas: ['おやすみなさい'], pt: 'Boa noite (antes de dormir).' }],
    },
  ],
  'a2-20': [
    {
      situacao: 'Na konbini, um cliente entra, e o Rafael está no caixa.',
      opcoes: [{ pecas: ['いらっしゃいませ'], pt: 'Seja bem-vindo.' }, { pecas: ['おじゃまします'], pt: 'Com licença (ao entrar na casa de alguém).' }, { pecas: ['いただきます'], pt: '(antes de comer)' }],
    },
    {
      situacao: 'O Rafael bate na porta e entra na sala do gerente.',
      opcoes: [{ pecas: ['しつれいします'], pt: 'Com licença.' }, { pecas: ['おつかれさまです'], pt: 'Bom trabalho.' }, { pecas: ['どうぞ'], pt: 'Pode entrar.' }],
    },
    {
      situacao: 'O Rafael quer pedir ao gerente para sair mais cedo amanhã.',
      opcoes: [
        { pecas: ['明日', '、', '早く=はやく<早い', '帰って=かえって<帰る', 'も', 'いい', 'です', 'か'], pt: 'Amanhã, posso ir embora mais cedo?' },
        { pecas: ['明日', '、', '早く=はやく<早い', '帰らなければ=かえらなければ<帰る', 'なりません<なる', 'か'], pt: 'Amanhã, eu tenho que ir embora mais cedo?' },
        { pecas: ['明日', '、', '早く=はやく<早い', '帰りましょう=かえりましょう<帰る'], pt: 'Amanhã, vamos embora mais cedo.' },
      ],
    },
    {
      situacao: 'Uma colega da konbini carrega uma caixa pesada, e o Rafael quer ajudar.',
      opcoes: [
        { pecas: ['てつだいましょう<てつだう', 'か'], pt: 'Quer que eu ajude?' },
        { pecas: ['てつだって<てつだう'], pt: 'Me ajuda!' },
        { pecas: ['てつだって<てつだう', 'もらいました<もらう'], pt: 'Me ajudaram.' },
      ],
    },
  ],
};

/**
 * O enunciado do JLPT de cada formato, em japonês (só kana, separado por espaços, como nas provas do
 * N5 e do N4) e traduzido. Sai no simulado em cima de cada questão.
 */
export const ENUNCIADOS_JLPT: Readonly<Record<string, { jp: string; pt: string }>> = {
  leitura: { jp: '＿＿の ことばは ひらがなで どう かきますか。', pt: 'Como se escreve em hiragana a palavra sublinhada?' },
  hyouki: { jp: '＿＿の ことばは どう かきますか。', pt: 'Como se escreve a palavra sublinhada?' },
  significado: { jp: 'この ことばの いみは なんですか。', pt: 'O que quer dizer esta palavra?' },
  palavra: { jp: 'いちばん いい ことばを ひとつ えらんで ください。', pt: 'Escolha a palavra que melhor cabe.' },
  iikae: { jp: '＿＿の ぶんと だいたい おなじ いみの ぶんが あります。いちばん いい ものを ひとつ えらんで ください。', pt: 'Há uma frase com quase o mesmo sentido da frase sublinhada. Escolha a melhor.' },
  youhou: { jp: 'つぎの ことばの つかいかたで いちばん いい ものを ひとつ えらんで ください。', pt: 'Escolha a frase em que a palavra está mais bem usada.' },
  completar: { jp: '（　）に なにを いれますか。いちばん いい ものを ひとつ えらんで ください。', pt: 'O que entra nos parênteses? Escolha a melhor opção.' },
  forma: { jp: 'ただしい かたちを ひとつ えらんで ください。', pt: 'Escolha a forma certa.' },
  texto: { jp: 'つぎの ぶんしょうを よんで、しつもんに こたえて ください。', pt: 'Leia o texto e responda à pergunta.' },
  compreensao: { jp: 'つぎの ぶんしょうを よんで、しつもんに こたえて ください。', pt: 'Leia o texto e responda à pergunta.' },
  escuta: { jp: 'ぶんを きいて、いちばん いい ものを ひとつ えらんで ください。', pt: 'Ouça a frase e escolha a melhor opção.' },
  conversa: { jp: 'はじめに しつもんを きいて ください。それから はなしを きいて、いちばん いい ものを ひとつ えらんで ください。', pt: 'Primeiro, ouça a pergunta. Depois, ouça a conversa e escolha a melhor opção.' },
  imediata: { jp: 'ぶんを きいて、１から３の なかから、いちばん いい ものを ひとつ えらんで ください。', pt: 'Ouça a fala e escolha, de 1 a 3, a melhor resposta.' },
  hatsuwa: { jp: 'この ひとは なんと いいますか。いちばん いい ものを ひとつ えらんで ください。', pt: 'O que esta pessoa diz? Escolha a melhor opção.' },
};
