/**
 * A regra de cada ponto de gramática, como aparece no cartão do curso (curso/cartoes.ts). É o
 * resumo do que a aula falada ensinou, para rever: o padrão, como se forma e um exemplo.
 *
 * - Escrita para quem só sabe o que o curso já mostrou: o japonês vai em kana (o cartão já tem o
 *   exemplo com kanji e furigana) e nenhum termo de gramática fica sem explicação.
 * - `pt`: o que o ponto quer dizer, quando a descrição do N5/N4 não diz.
 *
 * Antes, o cartão puxava a regra das fichas do Aprofundar: 122 pontos ficavam sem regra e alguns
 * mostravam a de outro ponto (に de tempo explicava へ). tests/curso-motor.test.ts confere que todo
 * ponto do curso tem a sua.
 */
export interface RegraDoPonto {
  pt?: string;
  regra: string;
}

export const REGRAS: Readonly<Record<string, RegraDoPonto>> = {
  /* Unidade 1 */
  aisatsu: {
    pt: 'cumprimentar, agradecer, pedir licença',
    regra: 'O cumprimento muda com a hora e com a pessoa. De manhã, おはようございます (com amigos e família, só おはよう). Do fim da manhã ao fim da tarde, こんにちは. De noite, ao encontrar alguém, こんばんは. Ao ir dormir, おやすみなさい. こんにちは e こんばんは não se dizem para a família nem para os colegas que você vê todo dia. さようなら soa como adeus ou fim de aula (せんせい、さようなら). Para agradecer, ありがとうございます. すみません chama alguém, pede licença e pede desculpa por algo pequeno. O は de こんにちは e こんばんは se fala わ: é a partícula do assunto, que vem nesta unidade.',
  },
  desu: {
    pt: 'A é B (com educação)',
    regra: 'A frase base: o assunto, は, a informação e です no fim. です fecha a frase com educação e quer dizer é, sou, são: わたしは がくせいです (eu sou estudante).',
  },
  wa: {
    pt: 'marca o assunto',
    regra: 'は é uma partícula: uma pecinha que vem logo depois de uma palavra e diz o papel dela na frase. は marca o assunto, aquilo de que a frase fala. Como partícula, se escreve は e se fala わ.',
  },
  ka: {
    regra: 'Para perguntar, ponha か no fim da frase. A ordem das palavras não muda: です vira ですか. No texto formal, a pergunta termina com 。; nos diálogos e nas mensagens, muita gente usa ？. O curso usa os dois.',
  },
  'ja-arimasen': {
    regra: 'Para dizer que não é, troque です por じゃありません. Para responder que não, comece com いいえ: いいえ、にほんじんじゃありません (não, não sou japonês). じゃ é o では falado: na escrita, nos avisos e no JLPT aparece ではありません, com o mesmo sentido.',
  },
  no: {
    regra: 'の liga duas palavras, como o nosso de, mas na ordem contrária: primeiro o dono, depois a coisa. わたしの なまえ = o nome de mim = meu nome.',
  },
  mo: {
    regra: 'も quer dizer também. Ela entra no lugar de は, nunca junto: わたしは vira わたしも (eu também). Mais adiante, entra também no lugar de を: おみずもください (uma água também, por favor).',
  },
  san: {
    pt: 'senhor, senhora (depois do nome)',
    regra: 'さん vai depois do nome de outra pessoa, homem ou mulher: たなかさん. Nunca vai depois do seu próprio nome.',
  },

  /* Unidade 2 */
  numeros: {
    pt: 'os números',
    regra: 'Os números se montam como peças: じゅういち (11) é dez e um; にじゅう (20) é dois e dez; よんじゅうご (45) é quatro, dez e cinco. Sabendo de um a dez, você chega a noventa e nove. Cem é ひゃく, mil é せん e dez mil, いちまん. Alguns mudam o som: さんびゃく (300), ろっぴゃく (600), はっぴゃく (800), さんぜん (3000), はっせん (8000).',
  },
  nansai: {
    regra: 'A idade é o número com さい no fim. Alguns números mudam o som antes de さい: いっさい (1 ano), はっさい (8) e じゅっさい (10, também se diz じっさい). As dezenas fazem igual: さんじゅっさい (30). Os 20 anos têm nome próprio: はたち. Para perguntar: なんさいですか. Com mais cuidado: おいくつですか.',
  },

  /* Unidade 3 */
  horas: {
    regra: 'A hora é o número com じ: よじ (quatro horas). O minuto é ふん ou ぷん, conforme o número, e meia é はん. Antes do meio-dia é ごぜん; depois, ごご, e vem antes da hora: ごご よじはん (quatro e meia da tarde).',
  },
  'kara-made': {
    regra: 'から é a partir de, e まで é até. Vêm depois da hora ou do dia: くじから ごじまで (das nove às cinco).',
  },
  youbi: {
    pt: 'os dias da semana',
    regra: 'Todo dia da semana termina em ようび: げつようび (segunda), かようび, すいようび, もくようび, きんようび, どようび e にちようび (domingo). Para perguntar: なんようびですか.',
  },

  /* Unidade 4 */
  kosoado: {
    pt: 'isto, isso, aquilo, qual',
    regra: 'これ é isto, perto de quem fala; それ é isso, perto de quem ouve; あれ é aquilo, longe dos dois; どれ é qual. Ficam sozinhas, no lugar da coisa: これは パンです (isto é pão).',
  },
  'kono-sono': {
    pt: 'este, esse, aquele, qual + a coisa',
    regra: 'Quando a coisa vem logo depois, use この, その, あの, どの: この パン (este pão). Essas nunca ficam sozinhas; これ, それ, あれ e どれ sempre ficam.',
  },
  ikura: {
    regra: 'Para perguntar o preço: いくらですか. A resposta é o número com えん (iene): ひゃくえんです (custa cem ienes).',
  },
  'wo-kudasai': {
    pt: '... por favor (para pedir uma coisa)',
    regra: 'Para pedir uma coisa: a coisa, を e ください. ふくろを ください = uma sacola, por favor. Aqui, を se fala お.',
  },

  /* Unidade 5 */
  masu: {
    pt: 'o verbo na conversa educada',
    regra: 'Na conversa educada, o verbo termina em ます: たべる vira たべます; のむ vira のみます. O verbo vai sempre no fim da frase. Como chegar no ます depende do grupo do verbo, que o cartão de cada verbo mostra.',
  },
  wo: {
    pt: 'marca a coisa que recebe a ação',
    regra: 'を marca a coisa que recebe a ação: o que você come, bebe, compra, lê. Vem logo depois dessa coisa, e o verbo fica no fim: パンを たべます. Como partícula, se fala お.',
  },
  'ga-suki': {
    pt: 'gostar, não gostar',
    regra: 'Para dizer que gosta: a coisa, が e すきです. Para dizer que não gosta: きらいです. すき não é verbo: é um adjetivo do tipo な, por isso termina com です e, antes de uma coisa, leva な (すきな たべもの). きらい também é do tipo な, apesar do い no fim: o não é きらいじゃありません, nunca きらくない.',
  },
  'to-ya': {
    regra: 'と junta coisas numa lista completa: パンと コーヒー (pão e café, só isso). や dá exemplos e deixa a lista aberta: にくや さかな (carne, peixe e outras coisas).',
  },

  /* Unidade 6 */
  'masu-negativo-passado': {
    pt: 'não faço, fiz, não fiz',
    regra: 'A forma educada tem quatro pontas: ます (faço), ません (não faço), ました (fiz), ませんでした (não fiz). Só a ponta muda; o começo do verbo fica igual: たべます, たべません, たべました, たべませんでした.',
  },
  deshita: {
    regra: 'Sem verbo, quem muda é o です: でした é era, foi; じゃありませんでした é não era, não foi. きのうは やすみでした (ontem foi folga).',
  },
  'ni-tempo': {
    regra: 'に marca o momento exato, como às e no: ろくじに (às seis), にちようびに (no domingo). Palavras como きょう, あした e まいにち ficam sem に.',
  },
  frequencia: {
    pt: 'sempre, às vezes, não muito, nada',
    regra: 'いつも (sempre) e ときどき (às vezes) vêm antes do verbo. あまり (não muito) e ぜんぜん (nada, nunca) também, mas só com o verbo no negativo: あまり たべません (não como muito).',
  },
  'de-lugar': {
    regra: 'で marca o lugar onde a ação acontece: うちで べんきょうします (estudo em casa).',
  },

  /* Unidade 7 */
  'he-ni-destino': {
    regra: 'Para dizer para onde vai: o lugar, へ ou に, e o verbo de ir, vir ou voltar. As duas servem: えきへ いきます, えきに いきます. Como partícula, へ se fala え.',
  },
  'de-meio': {
    regra: 'で também marca o meio, com o quê: でんしゃで (de trem), バスで (de ônibus). É a mesma で do lugar da ação.',
  },
  'wo-keiro': {
    pt: 'sair de, passar por',
    regra: 'を também marca o lugar de onde se sai (うちを でる, sair de casa; でんしゃを おりる, descer do trem) e o caminho por onde se passa (みちを あるく, andar pela rua; こうさてんを わたる, atravessar o cruzamento). Aqui ele não é a coisa que recebe a ação: é o espaço que você deixa ou atravessa. Compare: えきに つく (chegar à estação) × えきを でる (sair da estação).',
  },
  'ni-iku-mokuteki': {
    pt: 'ir fazer algo',
    regra: 'Para dizer o que você vai fazer lá: o verbo na forma ます sem o ます, mais に, mais いく, くる ou かえる. かいます → かい: きっぷを かいに いきます (vou comprar o bilhete). 見ます → 見: でんしゃを 見に いきます (vou ver os trens). O lugar continua com へ ou に: 駅へ きっぷを かいに いきます.',
  },
  'iku-kuru-kaeru': {
    pt: 'ir, vir, voltar para casa',
    regra: 'いく é ir; くる é vir; かえる é voltar para o lugar a que você pertence, a sua casa, o seu país. Na forma educada: いきます, きます, かえります. かえる parece do grupo 2, mas é do grupo 1.',
  },

  /* Unidade 8 */
  'aru-iru': {
    pt: 'existir, ter, estar',
    regra: 'あります é para coisas e plantas; います é para pessoas e animais, o que se mexe sozinho. O lugar vem com に: つくえの うえに ほんが あります (tem um livro em cima da mesa).',
  },
  'ga-sujeito': {
    pt: 'o que existe, o que se nota',
    regra: 'Para dizer o que existe num lugar: o lugar com に, a coisa com が e あります ou います: あそこに いぬが います (tem um cachorro ali). が aponta algo novo, que você acabou de notar ou de contar. Quando a coisa já é o assunto da conversa, ela vem com は, e o lugar vem depois: かぎは かばんの なかに あります (a chave está dentro da bolsa). Perguntaram o que tem? Responda com が. Perguntaram onde está tal coisa? Responda com は.',
  },
  'posicao-no': {
    pt: 'em cima, dentro, na frente...',
    regra: 'A posição se diz com の: つくえの うえ (em cima da mesa), かばんの なか (dentro da bolsa). Depois vem に, que marca onde a coisa está.',
  },
  doko: {
    pt: 'aqui, aí, lá, onde',
    regra: 'ここ é aqui, perto de quem fala; そこ é aí, perto de quem ouve; あそこ é lá; どこ é onde. É a família do これ e do それ, agora para lugares: トイレは どこですか.',
  },

  /* Unidade 9 */
  'contraste-ni-de': {
    pt: 'に ou で?',
    regra: 'に diz onde algo está (com あります e います) e para onde se vai (com いく, くる, かえる). で diz onde uma ação acontece: comer, estudar, comprar, trabalhar. うちに います (estou em casa) × うちで たべます (como em casa). Pergunte ao verbo: é de estar ou de ir? Vai に. É uma coisa que se faz ali? Vai で. Alguns verbos fogem da regra e levam に: すむ (morar, ブラジルに すんでいます) e のる (subir num veículo, でんしゃに のります); mais adiante vêm outros, como あう (encontrar alguém) e すわる (sentar), e a palavra avisa com "Com に". Para dizer também, も vem depois de に e de で, sem tirá-las: うちにも, ここでも.',
  },
  'contador-nin': {
    regra: 'Para contar pessoas: ひとり (uma), ふたり (duas) e, do três em diante, o número com にん: さんにん, よにん (aqui o 4 é よ, nem し nem よん), ごにん, ななにん. Para perguntar: なんにんですか.',
  },
  'uchi-soto': {
    pt: 'a minha família e a dos outros',
    regra: 'Para falar da sua família com alguém de fora, use a palavra simples: はは (minha mãe), ちち (meu pai). Para a família dos outros, ou para chamar a sua, use a palavra com お e さん: おかあさん, おとうさん.',
  },

  'aisatsu-ie': {
    pt: 'sair, voltar, agradecer: o que se diz em casa',
    regra: 'Em casa, cada momento tem a sua frase, sempre em par. Quem sai diz いってきます (já vou), e quem fica responde いってらっしゃい (vai e volte bem). Quem volta diz ただいま (cheguei), e quem está em casa responde おかえりなさい (que bom que voltou). Antes de comer, いただきます; depois, ごちそうさまでした. Com a família e os amigos, o obrigado é ありがとう, e o desculpa, ごめんなさい (ou só ごめん). Com quem não é próximo, use ありがとうございます e すみません. No trabalho, os mesmos pares valem ao sair para a rua e ao voltar.',
  },

  'wa-ga': {
    pt: 'は ou が?',
    regra: 'は apresenta o assunto, e o que importa vem depois dele: ちちは がくせいじゃありません (meu pai não é estudante). が põe o foco na própria palavra: é a resposta de quem? ou de o quê?. だれが たなかさんですか (qual de vocês é o Tanaka?) → わたしが たなかです (o Tanaka sou eu). Quando a palavra de pergunta (だれ, なに, どれ) é o sujeito, o foco está nela: ela leva が, nunca は, e a resposta também. Mas o assunto da pergunta continua com は, e a palavra de pergunta vem depois dele: あの人は だれですか (quem é aquela pessoa?), 先生は だれですか (quem é o professor?), これは なんですか (o que é isto?). Em outro papel, a palavra de pergunta leva a partícula desse papel: なにを たべますか (o que você come?). は também contrasta: にくは たべません (carne eu não como; outras coisas, sim). Por isso, no negativo e no não gosto, は costuma entrar no lugar de を e de が: コーヒーは きらいです. As duas podem vir juntas: にほんは たべものが おいしいです (no Japão, a comida é gostosa).',
  },

  /* Unidade 10 */
  'adj-i': {
    pt: 'adjetivo terminado em い',
    regra: 'Adjetivo é a palavra que diz como algo é: caro, gostoso, difícil. O primeiro tipo termina em い, como たかい e おいしい. Vai direto antes da coisa (たかい パン) ou no fim da frase, com です (パンは たかいです).',
  },
  'adj-na': {
    pt: 'adjetivo que leva な',
    regra: 'O segundo tipo de adjetivo, como しずか e ゆうめい, precisa de な para ficar antes da coisa: ゆうめいな せんせい. No fim da frase, fica sem な: しずかです.',
  },
  'adj-te': {
    pt: 'e (ligando adjetivos)',
    regra: 'Para juntar duas qualidades, o primeiro adjetivo vai para a forma て, e o último fica como sempre. Adjetivo い: tire o い e ponha くて: たかい → たかくて (この 車は 小さくて べんりです). いい vira よくて. Adjetivo な e palavra de coisa: ponha で: しずか → しずかで (この まちは しずかで きれいです). Não use と para isso: と liga coisas, não qualidades.',
  },
  'adj-negativo-passado': {
    pt: 'não é, era, não era (com adjetivo)',
    regra: 'O adjetivo い muda a própria ponta: たかい vira たかくない (não é caro), たかかった (era caro) e たかくなかった (não era caro). いい é exceção: よくない, よかった. Com o adjetivo な, quem muda é o fim da frase: しずかじゃありません (ou しずかじゃないです), しずかでした, しずかじゃありませんでした (ou しずかじゃなかったです). Erro comum: おいしいでした. O passado fica no próprio adjetivo い: おいしかったです.',
  },

  /* Unidade 11 */
  'arimasu-ka': {
    regra: 'Para perguntar se a loja tem algo: a coisa, は e ありますか. しろい シャツは ありますか (vocês têm camisa branca?).',
  },
  'ni-shimasu': {
    regra: 'Para escolher: a coisa, に e します. これに します = fico com este, vou levar este.',
  },
  hoshii: {
    pt: 'querer (uma coisa)',
    regra: 'ほしい é querer uma coisa. A coisa vem com が, e ほしい termina com です, como um adjetivo い: くつが ほしいです (quero sapatos). Para querer fazer algo, a forma é outra: たい.',
  },

  /* Unidade 12 */
  masenka: {
    regra: 'Para convidar com educação, pergunte no negativo: troque ます por ませんか. みませんか = não quer ver? Soa gentil porque deixa a pessoa livre para recusar.',
  },
  mashou: {
    regra: 'Troque ます por ましょう para dizer vamos: いきましょう (vamos). Serve para propor algo junto ou para aceitar um convite.',
  },
  tai: {
    regra: 'Para dizer que quer fazer algo, troque ます por たい: いきます vira いきたい. Funciona como adjetivo い, então leva です no fim: にほんに いきたいです (quero ir ao Japão). たい fala da sua vontade, ou pergunta a de quem está com você (いきたいですか). Da vontade de outra pessoa, o japonês não fala assim, como se soubesse por dentro: isso vem no A2, com がる. A coisa que se quer pode vir com を ou com が: みずを のみたい e みずが のみたい dizem o mesmo (quero beber água). Com が, a coisa ganha destaque; を é o mais comum na conversa.',
  },
  datas: {
    pt: 'os meses e os dias do mês',
    regra: 'O mês é o número com がつ: いちがつ (janeiro), しがつ (abril). Para perguntar a data: なんがつ なんにちですか. Os dias 1 a 10 têm leitura especial: ついたち, ふつか, みっか, よっか, いつか, むいか, なのか, ようか, ここのか, とおか. O 14, o 20 e o 24 também: じゅうよっか, はつか, にじゅうよっか. Os outros dias são o número com にち: じゅういちにち (dia 11).',
  },

  /* Unidade 13 */
  'te-forma': {
    pt: 'a forma て (liga ações)',
    regra: 'A forma て liga ações em sequência: faço isto e depois aquilo. Grupo 2: troque る por て (たべる → たべて). Grupo 1, pelo último som: う, つ, る → って; む, ぶ, ぬ → んで; く → いて; ぐ → いで; す → して. いく é exceção: いって. する → して; くる → きて.',
  },
  'te-kudasai': {
    pt: 'faça, por favor',
    regra: 'A forma て mais ください é um pedido educado e direto: はなして ください (fale, por favor), いって ください (diga, por favor). Cabe na instrução (o professor à turma, o chefe no serviço, um aviso), no atendimento (o cliente pedindo o que a loja ou o balcão oferece, o funcionário orientando o cliente) e no pedido que faz parte do papel da pessoa (o aluno pedindo ao professor que repita). Não cabe no favor, o que a pessoa não tem obrigação de fazer, como emprestar algo: a quem está acima ou a quem você não conhece, soa como ordem, e o pedido vai com 〜てくれませんか ou 〜てもらえますか (no A2). A um amigo, soa formal e distante: entre amigos, basta a forma て sozinha (かして, empresta?), que vem na unidade 16.',
  },

  /* Unidade 14 */
  'te-imasu': {
    regra: 'A forma て mais います diz o que está acontecendo agora: よんでいます (estou lendo). Também diz um estado que continua: すんでいます (moro), けっこんしています (sou casado). Com verbo de mudança (けっこんする, くる, いく), ている é o estado depois da mudança: きています é veio e está aqui. すむ quase só aparece assim: すんでいます é moro, nunca "estou me mudando". Com verbo que dura (よむ, たべる), é a ação em andamento. E serve para o que se faz sempre: アルバイトを しています. しる é especial: sei é しっています, mas não sei é しりません (しっていません não se usa).',
  },

  /* Unidade 15 */
  'temo-ii': {
    pt: 'pode? (pedir permissão)',
    regra: 'Para pedir permissão: a forma て, も e いいですか. とっても いいですか = posso tirar (a foto)? Ao pé da letra: mesmo fazendo, está bom?',
  },
  'tewa-ikenai': {
    pt: 'não pode (proibir)',
    regra: 'Para proibir: a forma て, は e いけません. すっては いけません = não pode fumar. É o que aparece em regras e avisos.',
  },

  /* Unidade 16 */
  'jisho-kei': {
    pt: 'a forma do dicionário',
    regra: 'É a forma que aparece no dicionário: たべる, のむ, する. Entre amigos, ela também é o presente: あした えいがを みる (amanhã vou ver um filme).',
  },
  'nai-kei': {
    pt: 'não (na fala casual)',
    regra: 'A forma ない é o não da fala casual. Grupo 2: troque る por ない (たべる → たべない). Grupo 1: o último som passa para o som em a, mais ない (のむ → のまない; う vira わ: かう → かわない). する → しない; くる → こない. ある é exceção: o não dele é só ない (おかねが ない, não tenho dinheiro), nunca あらない.',
  },
  'naide-kudasai': {
    pt: 'não faça, por favor',
    regra: 'A forma ない mais で ください pede que a pessoa não faça: すわる → すわらない → すわらないで ください (não sente, por favor).',
  },
  casual: {
    regra: 'Entre amigos, o です e o ます saem. Depois de adjetivo い, o です só cai: たかいです vira たかい (nunca たかいだ). Depois de palavra de coisa e de adjetivo な, ele vira だ: やすみだ, しずかだ. Os verbos vão na forma do dicionário ou na ない. A pergunta perde o か e o だ: basta subir a voz no fim. この えいが、おもしろい？ あした、やすみ？ O não também fica simples: じゃありません vira じゃない (やすみじゃない), e o adjetivo い fica com くない (たかくない). Entre amigos, は e を costumam cair: コーヒー、のむ？ O pedido também encurta: entre amigos, basta a forma て, sem ください: こっちに 来て (vem aqui), コップ、とって (me passa o copo). A mesma forma oferece: 先に 食べて (pode ir comendo).',
  },
  josuushi: {
    pt: 'contar coisas',
    regra: 'Em japonês, o número vem com um contador, que muda conforme a forma da coisa: こ para coisa pequena e redonda (おにぎりを 二こ), まい para coisa fina, como papel e selo (きってを 三まい), 本 (ほん) para coisa comprida, como garrafa e caneta (お水を 一本), ひき para bicho pequeno. Número e contador ficam depois da partícula, logo antes do verbo: パンを 二こ ください. Com 1, 3, 6, 8 e 10, o som pode mudar: いっこ, いっぽん, さんぼん, ろっぽん, はっぽん, じゅっぽん; いっぴき, さんびき. O minuto faz igual: いっぷん, さんぷん. Quando não sabe o contador, use ひとつ, ふたつ, みっつ.',
  },
  'yo-ne': {
    pt: 'né? e viu?',
    regra: 'ね no fim pede concordância, como né?: おいしいですね (é gostoso, né?). よ traz uma informação nova para quem ouve, como viu?: やすいですよ (é barato, viu?). Juntos, よね confirma o que você acha que já sabe, como …, né?: これは百円ですよね (isto custa cem ienes, né?). Por enquanto, vêm depois de です; na fala casual, entram direto: おいしいね, やすみだよ.',
  },
  'ga-contraste': {
    regra: 'が depois de uma frase inteira quer dizer mas: たかいですが、おいしいです (é caro, mas é gostoso). É diferente do が que marca o que existe.',
  },

  /* Unidade 17 */
  'ta-kei': {
    pt: 'o passado na fala casual',
    regra: 'A forma た é o passado da fala casual. Faça a forma て e troque て por た, ou で por だ: みて → みた; いって → いった; のんで → のんだ.',
  },
  nakatta: {
    pt: 'não fiz, era, não era (na fala casual)',
    regra: 'No passado da fala casual, o não vira なかった: a forma ない troca o い por かった. たべない → たべなかった (não comi); いかない → いかなかった; ある → なかった (じかんが なかった, não tive tempo). Com palavra de coisa e adjetivo な, でした vira だった e じゃありませんでした vira じゃなかった: やすみだった (era folga), ひまじゃなかった. O adjetivo い você já conhece: たかかった, たかくなかった.',
  },
  'ta-koto-ga-aru': {
    regra: 'A forma た mais ことが あります diz que você já fez alguma vez na vida: いったことが あります (já fui). Para perguntar: いったことが ありますか.',
  },
  'mae-ni-ato-de': {
    pt: 'antes de, depois de',
    regra: 'まえに é antes de e vem depois da forma do dicionário: ねる まえに (antes de dormir). あとで é depois de e vem depois da forma た: たべた あとで (depois de comer).',
  },
  'te-kara': {
    regra: 'A forma て mais から é depois de, com a ideia de uma coisa só depois que a outra terminou: かえってから、たべます (depois de voltar, eu janto).',
  },
  'mada-mou': {
    pt: 'ainda, já',
    regra: 'もう é já: もう たべましたか (você já comeu?). まだ é ainda. Para responder que ainda não fez: まだです. Para experiência (〜たことが ありますか), a resposta é まだ ありません. Para dizer que ainda não fez, use まだ com 〜ていません: まだ たべていません (ainda não comi). まだ たべませんでした soa errado. E もう com o negativo quer dizer não mais: もう たべない (não como mais), もう いません (não está mais aqui).',
  },

  /* Unidade 18 */
  'hou-ga-ii': {
    regra: 'Para aconselhar: o verbo na forma た, mais ほうが いいです (é melhor fazer): くすりを のんだ ほうが いいです. Usa a forma do passado mesmo falando do que vem. Para dizer que é melhor não fazer, use a forma ない: のまない ほうが いいです.',
  },
  'meishi-shuushoku': {
    pt: 'o ... que (descrever um nome com uma frase)',
    regra: 'Para descrever um nome com uma ação, ponha a frase inteira, na forma simples, logo antes dele: きのう かった くすり (o remédio que comprei ontem), にほんごを はなす いしゃ (um médico que fala japonês). Não há palavra de ligação como o nosso que: a frase gruda no nome, como o adjetivo (たかい くすり). Quem faz a ação, dentro dela, vai com が, nunca com は: ともだちが かいた ほん (o livro que o meu amigo escreveu). É o mesmo jeito de ねる まえに.',
  },
  ndesu: {
    regra: 'んです no fim da frase explica a situação: あたまが いたいんです (é que estou com dor de cabeça). Vem depois do verbo na forma simples ou do adjetivo い, e soa mais natural do que a frase seca. Depois de palavra de coisa e de adjetivo な, entra な: かぜなんです (é que estou resfriado).',
  },
  'kara-motivo': {
    regra: 'から depois de uma frase quer dizer porque, como. Primeiro vem o motivo, depois o resultado: ねつが ありますから、いきません (como estou com febre, não vou). Depois de palavra de coisa, entra です ou, na conversa, だ: あめですから, あめだから (como está chovendo).',
  },

  /* Unidade 19 */
  deshou: {
    regra: 'でしょう no fim da frase quer dizer provavelmente. Vem direto depois da palavra de coisa (あしたは あめでしょう, amanhã provavelmente chove), do adjetivo い sem です (さむいでしょう), do adjetivo な sem だ (しずかでしょう) e do verbo na forma do dicionário (ゆきが ふるでしょう, provavelmente vai nevar).',
  },
  'to-omoimasu': {
    pt: 'acho que (dar opinião)',
    regra: 'Para dar a sua opinião: a frase na forma simples, と e おもいます. あしたは あめだと おもいます (acho que amanhã chove). Palavra de coisa e adjetivo な levam だ antes do と (がくせいだと おもいます); adjetivo い e verbo entram direto (あついと おもいます, こないと おもいます). Para perguntar a opinião: どう おもいますか. でしょう é o provavelmente de quem prevê; と おもいます deixa claro que é a sua opinião.',
  },
  'yori-hikaku': {
    regra: 'より marca com o que você compara: なつは ふゆより あついです (o verão é mais quente que o inverno). Para dizer qual dos dois ganha, use のほうが: バスより でんしゃのほうが やすいです.',
  },
  ichiban: {
    regra: 'いちばん é o mais e vem antes do adjetivo ou do すき: あきが いちばん すきです. Para dizer entre quais, use の なかで: かぞくの なかで (na família).',
  },
  'ku-naru': {
    regra: 'Para dizer que algo ficou de outro jeito: o adjetivo い troca o い por く, mais なる: さむい → さむく なりました (esfriou). Com o adjetivo な ou com uma palavra de coisa, use に: はるに なりました (chegou a primavera).',
  },

  /* ─── A2 ─── */

  /* Unidade 1 */
  ikou: {
    pt: 'vamos (na fala casual); decidir em voz alta',
    regra: 'A forma de vamos, entre amigos. Grupo 1: o último som passa para o som em o, esticado: いく → いこう. Grupo 2: troque る por よう: たべる → たべよう. する → しよう; くる → こよう.',
  },
  'to-omou': {
    regra: 'A forma de vamos (いこう) mais と おもいます diz o que você pensa em fazer: にほんへ いこうと おもいます. Com と おもっています, a ideia já vem de algum tempo.',
  },
  tsumori: {
    regra: 'つもり é a intenção firme. Vem depois da forma do dicionário: いく つもりです (pretendo ir). Para dizer que pretende não fazer: いかない つもりです.',
  },
  yotei: {
    regra: 'よてい é o que está marcado, com dia e hora, e não depende só de você. Vem depois da forma do dicionário: ひこうきは よじに つく よていです.',
  },

  /* Unidade 2 */
  sugiru: {
    regra: 'すぎる grudado no adjetivo ou no verbo quer dizer demais. O adjetivo い perde o い: たかい → たかすぎる. O verbo entra sem o ます: たべます → たべすぎる.',
  },
  'yasui-nikui': {
    regra: 'Grudados no verbo sem o ます, やすい é fácil de e にくい é difícil de: かきやすい (fácil de escrever), おぼえにくい (difícil de decorar). Aqui, やすい não quer dizer barato.',
  },
  'sou-aparencia': {
    regra: 'そう grudado no adjetivo quer dizer parece, pelo que se vê. O adjetivo い perde o い: おいしい → おいしそう. いい é exceção: よさそう. O adjetivo な entra inteiro: げんきそう. Com verbo, tire o ます: ふります → ふりそう (parece que vai chover), おちます → おちそう (parece que vai cair).',
  },
  shi: {
    regra: 'し junta razões, uma depois da outra: ひろいし、あかるいです (é espaçoso e ainda é claro). Dá a ideia de que há mais motivos além desses.',
  },

  /* Unidade 3 */
  'ageru-kureru-morau': {
    regra: 'あげる: eu dou para alguém, ou alguém dá para outro. くれる: alguém dá para mim, ou para alguém do meu lado. もらう: eu recebo, e quem deu vem com に.',
  },
  'te-ageru': {
    regra: 'Depois da forma て, os mesmos três verbos falam de favores: もって あげます (carrego para você), はこんで くれました (carregou para mim), しゅうりして もらいました (consegui que consertassem). Para oferecer ajuda direto à pessoa, prefira もちましょうか (quer que eu leve?): もって あげます, dito a ela, soa como um grande favor. あげます fica para contar o que você fez por alguém.',
  },
  'te-oku': {
    regra: 'A forma て mais おく é deixar feito, já pensando no depois: かって おきます (vou deixar comprado), あけて おいて ください (deixe aberto, por favor).',
  },
  'jidou-tadou': {
    pt: 'muda sozinho × alguém faz',
    regra: 'Muitos verbos vêm em par. Um conta que a coisa mudou, sem dizer quem fez, e leva が: ドアが あく (a porta abre). O outro conta que alguém fez a mudança, e a coisa leva を: ドアを あける (abro a porta). Os pares mais comuns: あく × あける, しまる × しめる, つく × つける (a luz acende × acender; esse つく soa igual ao de chegar), きえる × けす, こわれる × こわす, はじまる × はじめる. Com a forma て, o par muda o sentido: まどが あいて います só diz que a janela está aberta; まどが あけて あります diz que alguém abriu de propósito, e ela continua assim. O verbo de sozinho vai com います; o de alguém faz, com あります.',
  },
  'te-aru': {
    regra: 'A forma て mais あります diz como a coisa está porque alguém fez de propósito: なまえが かいて あります (o nome está escrito). A coisa vem com が.',
  },

  /* Unidade 4 */
  kanoukei: {
    pt: 'conseguir fazer (a forma potencial)',
    regra: 'A forma potencial diz o que se consegue fazer. Grupo 1: o último som passa para o som em e, mais る: はなす → はなせる. Grupo 2: troque る por られる: たべる → たべられる. する → できる; くる → こられる. Na conversa, muita gente tira o ら do grupo 2: みれる, たべれる. Você vai ouvir bastante, mas na escrita e na prova use a forma com ら. O que se consegue fazer costuma vir com が, como em わかる: にほんごが はなせます (consigo falar japonês). Com を também se ouve.',
  },
  'koto-ga-dekiru': {
    regra: 'A forma do dicionário mais ことが できます também é conseguir, poder, um pouco mais formal: だすことが できます (dá para entregar).',
  },
  'to-iu': {
    regra: 'という entre um nome e a coisa quer dizer chamado: たなかという ひと (uma pessoa chamada Tanaka).',
  },
  'ka-dou-ka': {
    regra: 'かどうか dentro da frase é se... ou não: ひつようかどうか わかりません (não sei se precisa).',
  },
  'pergunta-dentro': {
    regra: 'Se a dúvida tem palavra de pergunta, como どこ ou なんじ, basta か no fim dela, e a frase continua: どこに ならぶか わかりません (não sei onde fazer a fila).',
  },

  /* Unidade 5 */
  tara: {
    regra: 'たら é a forma た com ら no fim: ついたら, あったら. Serve para se e para quando, e é a mais livre das formas de se: vai bem até com pedido e vontade no fim (ついたら、でんわして ください, quando chegar, me ligue). A parte com たら acontece primeiro.',
  },
  ba: {
    regra: 'ば é a condição pura: se isto, então aquilo. No verbo, o último som passa para o som em e, mais ば: おす → おせば; ある → あれば. No adjetivo い, troque o い por ければ: いい → よければ. Com verbo de ação, ば não combina com pedido nem vontade no fim: use たら (ついたら、でんわして ください, nunca つけば). Com ある, いる e adjetivo, pode: じかんが あれば、きて ください. ない faz igual: おかねが なければ (se não tiver dinheiro), いかなければ (se não for).',
  },
  'to-condicao': {
    regra: 'と depois da forma do dicionário diz o que acontece sempre, como resultado natural: みぎに まがると、ぎんこうが あります (virando à direita, tem um banco). Não serve para pedido nem para vontade. Para escolher entre as quatro formas de se: と é o sempre, como numa máquina; ば é a condição; たら é o depois que, e serve para pedido; なら é a dica sobre o assunto que veio antes.',
  },
  nara: {
    regra: 'なら pega o que o outro falou e responde a partir disso: きってなら、コンビニでも かえます (se é selo, dá para comprar até na konbini). O que vem depois de なら pode acontecer antes: にほんへ いくなら、ホテルを よやくした ほうが いいです (se vai ao Japão, reserve o hotel; antes de ir). Com いったら, seria depois de chegar lá.',
  },

  /* Unidade 6 */
  temo: {
    regra: 'A forma て mais も é mesmo que: あめが ふっても (mesmo que chova). O adjetivo い troca o い por くても: たかくても (mesmo caro).',
  },
  noni: {
    regra: 'のに é apesar de, com um pouco de queixa ou de surpresa: あたらしいのに、もう こわれました (é novo, mas já quebrou).',
  },
  node: {
    regra: 'ので dá o motivo, como から, mas soa mais suave e educado. É boa para explicar um pedido: きついので、こうかんしたいです. Depois de verbo e de adjetivo い, entra direto. Depois de palavra de coisa e de adjetivo な, entra な: がくせいなので, しずかなので.',
  },
  'dake-shika': {
    regra: 'だけ é só, neutro: ひとつだけ (só um). しか também é só, mas pede o verbo no negativo e reforça a falta: げんきんしか つかえません (só aceita dinheiro vivo).',
  },

  /* Unidade 7 */
  'koto-ni-suru': {
    regra: 'A forma do dicionário mais ことに します: a decisão é sua. はたらくことに しました = decidi trabalhar. Com ことに しています, vira um costume que você mesmo se impôs.',
  },
  'koto-ni-naru': {
    regra: 'A forma do dicionário mais ことに なる: a decisão veio de fora, da empresa, da escola ou das circunstâncias. はたらくことに なりました = ficou decidido que vou trabalhar.',
  },
  'tame-ni': {
    regra: 'ために é o objetivo de uma ação que você controla: はたらく ために (para trabalhar). Com uma palavra de coisa, entra の antes: りょこうの ために (para a viagem).',
  },
  'you-ni': {
    regra: 'ように é para que algo aconteça, ou deixe de acontecer, e vem muito com o negativo: わすれない ように (para não esquecer).',
  },

  /* Unidade 8 */
  sonkeigo: {
    pt: 'a linguagem de respeito',
    regra: 'Para falar com respeito do que o outro faz, alguns verbos trocam inteiros: いる, いく e くる viram いらっしゃる; いう vira おっしゃる; たべる e のむ viram めしあがる; する vira なさる; みる vira ごらんに なる; しっている vira ごぞんじです. Com outros verbos: お, o verbo sem ます e に なる: およみに なる.',
  },
  gozaimasu: {
    pt: 'há, é (no atendimento)',
    regra: 'No atendimento, あります vira ございます, e です vira でございます: トイレは あちらで ございます (o banheiro fica ali).',
  },
  itadakemasenka: {
    regra: 'A forma て mais いただけませんか é o pedido mais cuidadoso, poderia, por favor?: もう いちど いって いただけませんか.',
  },

  /* Unidade 9 */
  kenjougo: {
    pt: 'a linguagem de humildade',
    regra: 'Para falar com humildade do que você mesmo faz: いく e くる viram まいる; する vira いたす; いう vira もうす (ラファエルと もうします, eu me chamo Rafael); いる vira おる. Para visitar ou perguntar a alguém acima, うかがう; para ver algo dele, はいけんする. Com outros verbos: お, o verbo sem ます e する: おもちします (eu levo para o senhor). Quem é da sua empresa conta como você: falando com alguém de fora, o seu chefe também leva humildade (ぶちょうは もうすぐ まいります), nunca いらっしゃる.',
  },
  'sasete-kudasai': {
    regra: 'させて ください é deixe que eu faça: わたしに やらせて ください. É a forma causativa, do ponto anterior, na forma て, mais ください: やすむ → やすませる → やすませて ください (deixe-me descansar). Soa educado porque pede licença para fazer.',
  },
  'te-shimau': {
    regra: 'A forma て mais しまう é acabar fazendo, quase sempre sem querer, com um tom de lamento: わすれて しまいました (acabei esquecendo).',
  },

  /* Unidade 10 */
  nakereba: {
    regra: 'Para ter de: a forma ない troca o ない por なければ, mais なりません: おきない → おきなければ なりません (tenho de acordar). Ao pé da letra: se não fizer, não dá.',
  },
  nakutemo: {
    regra: 'Para não precisa: a forma ない troca o ない por なくても, mais いいです: こない → こなくても いいです (não precisa vir). É o ても do ponto anterior, no negativo. Com ある: けいけんが なくても いいです (não precisa ter experiência). Sem o も, なくて dá o motivo: わからなくて、こまりました (como não entendia, fiquei sem saída).',
  },
  shieki: {
    pt: 'mandar ou deixar alguém fazer (a forma causativa)',
    regra: 'A forma causativa é mandar ou deixar alguém fazer. Grupo 1: o último som passa para o som em a, mais せる: やる → やらせる (う vira わ: かう → かわせる). Grupo 2: troque る por させる: たべる → たべさせる. する → させる; くる → こさせる. Quem faz vem com に quando o verbo já tem uma coisa com を: こどもに やさいを たべさせる. Com verbo sem を (あそぶ, やすむ, いく), quem faz costuma vir com を: こどもを あそばせる; com に, a ideia é deixar, respeitando a vontade da pessoa.',
  },
  meirei: {
    pt: 'a ordem seca e a proibição',
    regra: 'Em placas e alertas, o verbo do grupo 1 com o último som em e é uma ordem: とまる → とまれ (pare). O do grupo 2 troca る por ろ: たべろ. Os irregulares: する → しろ, くる → こい. A forma do dicionário com な no fim proíbe: すうな (não fume). Entre pessoas, soa grosseiro.',
  },

  /* Unidade 11 */
  kamoshirenai: {
    regra: 'かもしれません é talvez, pode ser. Vem depois da forma simples do verbo, do adjetivo ou da palavra, sem mudar nada antes: かぜかもしれません (pode ser resfriado).',
  },
  hazu: {
    regra: 'はず é o que deveria ser, pela lógica: なおるはずです (deve sarar). Se não acontece, a pessoa estranha.',
  },
  'you-ni-iu': {
    pt: 'disse para fazer, pediu que fizesse',
    regra: 'Para contar uma ordem ou um pedido: o verbo na forma do dicionário (ou na forma ない), mais ように, mais いう ou たのむ. てんちょうは はやく くるように いいました (o gerente disse para eu vir cedo); わすれないように いいました (disse para não esquecer). Quem recebe a ordem vem com に.',
  },
  'you-da': {
    regra: 'ようです é parece, por sinais que você mesmo nota: ねつが あるようです (parece que estou com febre). Depois de verbo e de adjetivo い, entra direto; depois de palavra de coisa, entra の (かぜのようです); depois de adjetivo な, entra な (しずかなようです). Na conversa, o mesmo sentido vem com みたい, mais solto.',
  },
  'sou-ouvi': {
    regra: 'Depois da forma simples, そうです é dizem que: にゅういんしたそうです (dizem que foi internado). Depois de palavra de coisa e de adjetivo な, entra だ: あめだそうです, しずかだそうです. Não confunda com o そう de parece, que gruda no adjetivo sem o い.',
  },
  rashii: {
    regra: 'らしい é o parece de quem ouviu de outros e não tem certeza: あの びょういんは いいらしいです (dizem que aquele hospital é bom).',
  },
  'tara-ii': {
    pt: 'o que eu faço?',
    regra: 'Para pedir conselho: a forma たら (ou a forma ば) mais いいですか. どうしたら いいですか (o que eu faço?); どこで かえば いいですか (onde eu compro?). Quem responde costuma usar 〜たら いいですよ ou 〜ほうが いいです.',
  },

  /* Unidade 12 */
  'te-miru': {
    regra: 'A forma て mais みる é experimentar fazer, para ver como é: たべて みます (vou experimentar).',
  },
  kata: {
    regra: 'O verbo sem ます, mais かた, é o jeito de fazer: よみかた (como se lê), いれかた (como se prepara).',
  },
  'hajimeru-owaru': {
    pt: 'começar a, terminar de, continuar a',
    regra: 'Grudados no verbo sem ます: はじめる é começar a (たべはじめる); おわる é terminar de (よみおわる); つづける é continuar a (ふりつづける).',
  },
  'ga-suru': {
    pt: 'sentir cheiro, gosto, som',
    regra: 'Para o que se sente sem querer, como cheiro, gosto, som ou voz: a coisa, が e する. いい においが します (está com um cheiro bom), あまい あじが します (tem gosto doce), こえが しました (ouvi uma voz). Quem sente não aparece na frase.',
  },
  nagara: {
    regra: 'ながら é fazer duas coisas ao mesmo tempo. Gruda no verbo sem ます, e a ação principal fica no fim: テレビを みながら たべます (como vendo TV).',
  },

  /* Unidade 13 */
  tari: {
    regra: 'Para listar ações como exemplos: a forma た com り, uma depois da outra, e する no fim: みたり、うたったり します (vejo, canto, coisas assim).',
  },
  nominalizar: {
    regra: 'Para transformar uma ação em coisa, a forma do dicionário ganha の ou こと: うたうのが すきです (gosto de cantar). Para dizer o que algo é, use こと: しゅみは えいがを みることです.',
  },
  nanika: {
    pt: 'algo, alguém, algum lugar; nada, ninguém',
    regra: 'Com か, as palavras de pergunta viram algo indefinido: なにか (alguma coisa), だれか (alguém), どこか (algum lugar). Com も e o verbo no negativo, viram nada, ninguém: なにも たべませんでした (não comi nada).',
  },
  demo: {
    regra: 'でも depois de uma palavra deixa a sugestão leve, ou algo assim: おちゃでも のみませんか (que tal um chá?).',
  },

  /* Unidade 14 */
  'you-ni-naru': {
    regra: 'A forma potencial (よめる) mais ように なる é passar a conseguir: よめるように なりました (passei a conseguir ler).',
  },
  'you-ni-suru': {
    regra: 'O verbo mais ように する é procurar fazer, criar o hábito: かくように しています. Com o negativo: たべないように しています (procuro não comer).',
  },
  nasai: {
    regra: 'O verbo sem ます mais なさい é uma ordem suave, de pai para filho ou de professor para aluno: ねなさい (vá dormir). Entre adultos, soa mandona.',
  },

  /* Unidade 15 */
  ukemi: {
    pt: 'a ação acontece com você (a voz passiva)',
    regra: 'A voz passiva diz que a ação aconteceu com alguém. Grupo 1: o último som passa para o som em a, mais れる: しかる → しかられる. Grupo 2: troque る por られる: ほめる → ほめられる. する → される. Quem fez vem com に. Também serve para algo que aconteceu contra a sua vontade: おとうとに ケーキを たべられました (meu irmão comeu o meu bolo, e eu fiquei no prejuízo).',
  },
  'te-hoshii': {
    regra: 'A forma て mais ほしい é querer que alguém faça. A pessoa vem com に: あにに きて ほしいです (quero que meu irmão venha). Como com たい, isso fala da sua vontade. Da vontade de outra pessoa, o japonês não fala como se soubesse por dentro: diz de fora, com がる (はは は わたしに かえって きて ほしがって います), com と思っています ou com そうです (ouvi dizer).',
  },
  garu: {
    regra: 'がる é só para sentimento, sensação e vontade de outra pessoa: de fora, você vê os sinais, e não o que ela sente por dentro. O adjetivo perde o い e ganha がる: さむい → さむがる, こわい → こわがる, ほしい → ほしがる. O mesmo vale para たい: したい → したがる. Na frase, quase sempre em がっています: いもうとは ねこを ほしがっています. Adjetivo que não é sentimento, como たかい, não ganha がる.',
  },

  /* Unidade 16 */
  'te-iku-kuru': {
    regra: 'A forma て mais いく ou くる mostra movimento ou mudança: かって きます (vou comprar e já volto), さむく なって きました (foi esfriando).',
  },
  toki: {
    regra: 'とき é quando. Vem depois do verbo, do adjetivo ou da palavra com の: いく とき (quando vou), こどもの とき (quando criança). O tempo do verbo antes de とき diz a ordem: にほんへ いく とき (indo, antes de chegar) × にほんへ いった とき (depois de ter chegado lá). O fim da frase não manda nisso.',
  },
  aida: {
    regra: 'あいだ: a ação dura o tempo todo (うんてんしている あいだ = enquanto eu dirigia). あいだに: algo acontece em algum ponto desse tempo.',
  },
  'uchi-ni': {
    regra: 'うちに é aproveitar enquanto ainda dá: あかるい うちに (enquanto está claro). Com o negativo, é antes que: あめが ふらない うちに (antes que chova).',
  },
  'made-ni': {
    regra: 'まで é até, sem parar até lá: よじまで まつ (espero até as quatro). までに é o prazo, até tal hora no máximo: よじまでに つく (chego até as quatro).',
  },

  /* Unidade 17 */
  tokoro: {
    regra: 'ところ marca o momento da ação. Com a forma do dicionário: prestes a (でかける ところ). Com ている: no meio (たべている ところ). Com a forma た: acabou de (かえった ところ).',
  },
  bakari: {
    regra: 'A forma た mais ばかり é acabou de, com a sensação de que ainda é recente: きた ばかりです (acabei de chegar).',
  },
  mama: {
    regra: 'まま é do jeito que está, sem mudar: あけた まま ねました (dormi com a janela aberta).',
  },
  'naide-zuni': {
    regra: 'A forma ない mais で é sem fazer: たべないで でかけました (saí sem comer). Na escrita, troque ないで por ずに: もたずに. する vira せずに.',
  },

  /* Unidade 18 */
  inyou: {
    regra: 'Para contar o que alguém disse: a forma simples, と e いう: あした くると いいました (disse que vem amanhã).',
  },
  tte: {
    regra: 'Na conversa, って faz o papel de と いう, mais solto: やすみだって (disseram que é folga), ラファエルって ひと (um tal de Rafael).',
  },
  'hodo-nai': {
    regra: 'ほど mais o negativo diz que algo não chega a tanto: きのうほど あつくないです (não está tão quente quanto ontem).',
  },
  gurai: {
    regra: 'ぐらい ou くらい depois da quantidade é mais ou menos, por volta de: ごふんぐらい (uns cinco minutos).',
  },
  sa: {
    regra: 'O adjetivo い troca o い por さ e vira o nome da qualidade: ひろい → ひろさ (a largura), さむい → さむさ (o frio).',
  },

  /* Unidade 19 */
  'shieki-ukemi': {
    pt: 'ser obrigado a fazer',
    regra: 'Junta a forma causativa com a passiva: たべる → たべさせる → たべさせられる (ser obrigado a comer). Quem obrigou vem com に. Nos verbos do primeiro grupo, a fala usa a forma curta: のむ → のまされる (ser obrigado a beber), かく → かかされる, ならう → ならわされる. A longa (のませられる) existe, mas soa pesada. Verbo que termina em す fica só com a longa: はなす → はなさせられる.',
  },
  'ba-yokatta': {
    regra: 'A forma ば mais よかった é lamento, devia ter feito: べんきょうすれば よかった (devia ter estudado).',
  },
  kana: {
    regra: 'かな no fim da frase é falar sozinho, será que?: あしたは あめかな. É da conversa entre amigos.',
  },
  'sasete-itadaku': {
    pt: 'fazer, com sua licença',
    regra: 'A causativa (させる, da unidade nove) na forma て mais いただく diz que você vai fazer algo com a licença do outro: é o jeito humilde de avisar ou pedir no trabalho. やすむ → やすませて いただきます (vou tirar folga, com sua licença); かえる → かえらせて いただきます. Para pedir, いただけませんか: つかわせて いただけませんか (posso usar?). Com amigo, não se usa.',
  },
  'tara-dou': {
    regra: 'A forma たら mais どうですか é um conselho leve: いったら どうですか (que tal ir?).',
  },
  kedo: {
    pt: 'mas (na conversa)',
    regra: 'けど depois de uma frase é mas, como o が da unidade onze, só que mais solto: é o mas da conversa. たかいけど、おいしい (é caro, mas é gostoso). Vale também com です: たかいですけど. No fim da frase, deixa o resto no ar e soa mais suave: ちょっと わからないけど... (não sei bem, mas...).',
  },
  'te-kuremasenka': {
    pt: 'pode fazer isso para mim?',
    regra: 'Para pedir um favor com mais jeito do que てください: a forma て mais くれませんか (não faria isso para mim?) ou もらえますか (posso receber de você esse favor?). まって くれませんか (pode esperar?), もう いちど いって もらえますか (pode dizer de novo?). No negativo, もらえませんか, fica ainda mais delicado. Com amigo, basta まって くれる？',
  },
  chau: {
    pt: 'acabar fazendo (na conversa)',
    regra: 'Na conversa, てしまう encolhe: て しまう vira ちゃう, e で しまう vira じゃう. わすれて しまった → わすれちゃった (acabei esquecendo); のんで しまった → のんじゃった. Com amigos e em casa é o normal; no trabalho, fale てしまいました.',
  },
  'o-kudasai': {
    pt: 'faça, por favor (com respeito)',
    regra: 'Para pedir com respeito, como o funcionário fala com o cliente: お, o verbo sem ます, e ください. まちます → おまちください (aguarde, por favor); はいります → おはいりください (entre, por favor). Com palavra de origem chinesa e する, entra ご no lugar de お: ごちゅういください (tenha cuidado). É o que se ouve na loja e na estação, e o que você vai dizer no balcão.',
  },
  nakya: {
    pt: 'tenho de (na conversa)',
    regra: 'Na conversa, なければ なりません encolhe: なければ vira なきゃ, e o resto some. いかなきゃ (tenho de ir). Outro jeito é ないと, do se não fizer: いかないと. As duas param no meio, e quem ouve completa com não dá. Com o chefe, fale なければ なりません.',
  },
  'koto-ga-aru': {
    pt: 'às vezes acontece',
    regra: 'O verbo na forma do dicionário mais ことが あります diz que algo acontece de vez em quando: かんじを まちがえる ことが あります (às vezes erro o kanji). Com ない: わからない ことが あります (às vezes não entendo). Não confunda com たことが あります, do A1, que é já fiz alguma vez.',
  },
  'you-to-suru': {
    pt: 'tentar, estar para fazer',
    regra: 'A forma volitiva (〜よう, 〜おう, da unidade um) mais と する é tentar fazer, ou estar a ponto de fazer: でかけようと した とき、でんわが ありました (quando eu ia sair, veio um telefonema). No negativo, ようと しない é nem tentar: おとうとは やさいを たべようと しません (meu irmão não quer nem provar verdura).',
  },
};
