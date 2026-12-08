/**
 * Contraste de partículas (auditoria de 29/11/2026, C6): a mesma frase-base, e a pessoa escolhe a
 * partícula que dá o sentido pedido. O erro diz o porquê. Só com o que já foi ensinado até a unidade
 * (tests/curso-partes-novas.test.ts confere peça por peça, como nos exemplos).
 *
 * - `pecas`: a frase, com `＿` no lugar da partícula (ou da forma, nos condicionais);
 * - `opcoes`: as partículas para escolher (2 ou 3); forma de verbo vai com a base (`ついたら<着く`)
 *   e aparece só a escrita;
 * - `certas`: as que ficam certas (に e へ servem as duas para destino);
 * - `porque`: a explicação que aparece depois da resposta, certa ou errada.
 */
export interface ItemDeContraste {
  pecas: readonly string[];
  opcoes: readonly string[];
  certas: readonly string[];
  pt: string;
  porque: string;
}

export interface ContrasteLinhas {
  titulo: string;
  /** O enunciado, quando a escolha não é de partícula. */
  pergunta?: string;
  /** Uma frase de lembrete antes das perguntas. */
  lembrete: string;
  itens: readonly ItemDeContraste[];
}

export const LACUNA = '＿';

export const CONTRASTES: Readonly<Record<string, ContrasteLinhas>> = {
  'a1-08': {
    titulo: 'に, へ ou で?',
    lembrete: 'に: onde está, para onde vai. へ: para onde vai. で: onde a ação acontece, ou com o quê.',
    itens: [
      { pecas: ['うち', LACUNA, 'います'], opcoes: ['に', 'で'], certas: ['に'], pt: 'Estou em casa.', porque: 'います é estar: o lugar onde se está vai com に.' },
      { pecas: ['うち', LACUNA, '食べます=たべます<食べる'], opcoes: ['に', 'で'], certas: ['で'], pt: 'Como em casa.', porque: 'Comer é uma ação: o lugar onde ela acontece vai com で.' },
      { pecas: ['駅', LACUNA, '行きます=いきます<行く'], opcoes: ['に', 'へ', 'で'], certas: ['に', 'へ'], pt: 'Vou à estação.', porque: 'Para onde se vai: に ou へ, as duas servem. で seria o lugar de uma ação.' },
      { pecas: ['駅', LACUNA, 'きっぷ', 'を', 'かいます<かう'], opcoes: ['に', 'で'], certas: ['で'], pt: 'Compro o bilhete na estação.', porque: 'Comprar é uma ação feita na estação: で.' },
      { pecas: ['へや', LACUNA, 'ねこ', 'が', 'います'], opcoes: ['に', 'で'], certas: ['に'], pt: 'Tem um gato no quarto.', porque: 'Existir (います) leva o lugar com に.' },
      { pecas: ['へや', LACUNA, 'テレビ', 'を', '見ます=みます<見る'], opcoes: ['に', 'で'], certas: ['で'], pt: 'Vejo TV no quarto.', porque: 'Ver TV é uma ação: o lugar dela vai com で.' },
      { pecas: ['バス', LACUNA, '行きます=いきます<行く'], opcoes: ['で', 'へ'], certas: ['で'], pt: 'Vou de ônibus.', porque: 'Aqui で é o meio: com o quê você vai. バスへ seria ir para o ônibus.' },
      { pecas: ['九時', 'に', 'うち', LACUNA, 'かえります<かえる'], opcoes: ['へ', 'で'], certas: ['へ'], pt: 'Volto para casa às nove.', porque: 'かえる é voltar para algum lugar: へ (ou に). うちで seria fazer algo em casa.' },
    ],
  },
  'a1-09': {
    titulo: 'は ou が?',
    lembrete: 'は: o assunto, e o que importa vem depois. が: o foco, a resposta de quem? ou o quê?.',
    itens: [
      { pecas: ['だれ', LACUNA, 'たなか', 'さん', 'です', 'か'], opcoes: ['は', 'が'], certas: ['が'], pt: 'Qual de vocês é o Tanaka?', porque: 'だれ é o sujeito da pergunta: o foco está nela, então leva が, não は.' },
      { pecas: ['あの', '人', LACUNA, 'だれ', 'です', 'か'], opcoes: ['は', 'が'], certas: ['は'], pt: 'Quem é aquela pessoa?', porque: 'Aqui o assunto é あの人, e a palavra de pergunta vem depois dele: は. Só a própria palavra de pergunta não leva は.' },
      { pecas: ['わたし', LACUNA, 'たなか', 'です'], opcoes: ['は', 'が'], certas: ['が'], pt: '(Respondendo a "qual de vocês é o Tanaka?") O Tanaka sou eu.', porque: 'A resposta a "quem?" vem com が: o foco está em わたし.' },
      { pecas: ['わたし', LACUNA, 'たなか', 'です'], opcoes: ['は', 'が'], certas: ['は'], pt: '(Me apresentando) Eu sou o Tanaka.', porque: 'Na apresentação, わたし é o assunto, e a informação nova é o nome: は.' },
      { pecas: ['父', LACUNA, '先生', 'です'], opcoes: ['は', 'が'], certas: ['は'], pt: '(Falando do meu pai) Meu pai é professor.', porque: 'O pai é o assunto; o que importa é o que vem depois, a profissão: は.' },
      { pecas: ['あそこ', 'に', 'いぬ', LACUNA, 'います'], opcoes: ['は', 'が'], certas: ['が'], pt: 'Tem um cachorro ali (acabei de ver).', porque: 'Algo novo que você nota existindo num lugar vem com が.' },
      { pecas: ['いぬ', LACUNA, 'あそこ', 'に', 'います'], opcoes: ['は', 'が'], certas: ['は'], pt: '(O cachorro de que falávamos) O cachorro está ali.', porque: 'O cachorro já é o assunto: は, e o lugar vem depois.' },
      { pecas: ['どれ', LACUNA, 'ラファエル', 'さん', 'の', 'かばん', 'です', 'か'], opcoes: ['は', 'が'], certas: ['が'], pt: 'Qual é a bolsa do Rafael?', porque: 'どれ é o sujeito da pergunta (qual é a bolsa?): o foco está nela, então leva が.' },
    ],
  },
  // Pilar 3 (L4): as quatro formas de "se" sem guia de escolha. Entra quando a última (と) é ensinada.
  'a2-16': {
    titulo: 'と, ば, たら ou なら?',
    pergunta: 'Qual forma dá este sentido?',
    lembrete: 'と: sempre que, como numa máquina. ば: a condição, se isto, aquilo. たら: depois que acontecer; é a mais livre, serve também para pedido e vontade. なら: se é assim, uma dica sobre o assunto, e o que vem depois pode acontecer antes.',
    itens: [
      { pecas: ['駅', 'に', LACUNA, '、', '電話', 'して<する', 'ください'], opcoes: ['ついたら<着く', 'つくと<着く', 'つけば<着く'], certas: ['ついたら<着く'], pt: 'Quando chegar à estação, me ligue.', porque: 'Pedido depois que algo acontece: たら. と e ば não combinam com pedido depois de uma ação.' },
      { pecas: ['この', 'ボタン', 'を', LACUNA, '、', 'きっぷ', 'が', '出ます=でます<出る'], opcoes: ['おすと<おす', 'おせば<おす', 'おすなら<おす'], certas: ['おすと<おす', 'おせば<おす'], pt: 'Apertando este botão, sai o bilhete.', porque: 'Resultado que vem sempre, como numa máquina: と, ou ば. なら seria "se é isso que você vai fazer".' },
      { pecas: ['日本', 'へ', LACUNA, '、', 'ホテル', 'を', 'よやくした<よやくする', 'ほう', 'が', 'いい', 'です'], opcoes: ['いくなら<行く', 'いったら<行く', 'いくと<行く'], certas: ['いくなら<行く'], pt: 'Se você vai ao Japão, é melhor reservar o hotel.', porque: 'A reserva vem antes da viagem: なら. いったら seria só depois de chegar lá.' },
      { pecas: ['お金=おかね', 'が', LACUNA, '、', '買います=かいます<買う'], opcoes: ['あれば<あります', 'あったら<あります', 'あると<あります'], certas: ['あれば<あります', 'あったら<あります'], pt: 'Se eu tiver dinheiro, compro.', porque: 'Condição com a sua vontade depois: ば ou たら. と não aceita vontade nem pedido.' },
      { pecas: ['ドア', 'を', LACUNA, '、', 'ねこ', 'が', 'いました<います'], opcoes: ['開けると=あけると<開ける', '開けたら=あけたら<開ける', '開ければ=あければ<開ける'], certas: ['開けると=あけると<開ける', '開けたら=あけたら<開ける'], pt: 'Quando abri a porta, tinha um gato.', porque: 'Fiz e dei com algo: と ou たら, com o passado no fim. ば é só condição, não conta o que aconteceu.' },
      { pecas: ['カレー', LACUNA, '、', 'あの', '店', 'が', 'おいしい', 'です', 'よ'], opcoes: ['なら', 'と'], certas: ['なら'], pt: 'Se é curry, aquela loja é boa.', porque: 'O outro falou de curry, e você dá a dica sobre o assunto: palavra de coisa mais なら.' },
    ],
  },
};
