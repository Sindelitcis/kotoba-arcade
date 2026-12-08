import { AULAS_A2 } from './aulas-a2';

/**
 * A aula falada de cada unidade (docs/curso.md, "A lição"): quadros curtos que o professor fala
 * na Voz 1, com o exemplo em japonês na voz japonesa. A pessoa passa de quadro com Enter.
 *
 * - `fala`: o que o professor diz, em português. A palavra japonesa no meio vai entre chaves,
 *   `{です}` ou `{食べます|たべます}` com kanji: ela é dita pela voz japonesa e aparece em japonês na
 *   tela. A Voz 1 nunca lê japonês nem romaji (ela pronuncia errado).
 * - `tela`: um complemento escrito, que pode ter japonês (ganha furigana na tela).
 * - `ex`: o ponto de gramática cujo primeiro exemplo (content/curso/exemplos.ts) toca depois da
 *   fala, com uma pausa para repetir.
 *
 * Só regra de língua aqui. Costume e história ficam nas notas culturais, que têm fonte.
 */

export interface QuadroAula {
  fala: string;
  tela?: string;
  ex?: string;
}

const AULAS_A1: Readonly<Record<string, readonly QuadroAula[]>> = {
  'a1-01': [
    { fala: 'Primeira unidade. O objetivo é se apresentar: dizer o nome, de onde você é e o que faz. Para isso, uma frase só já resolve quase tudo.' },
    { fala: 'A frase base do japonês é: o assunto, uma pecinha que marca o assunto, a informação e, no fim, {です}, que fecha a frase com educação. Essas pecinhas que dizem o papel de cada palavra se chamam partículas. É como dizer: quanto a mim, estudante, sou.', tela: 'A は B です。 → "Quanto a A, é B." Aqui o は soa わ; a aula do は, mais adiante, explica por quê.', ex: 'desu' },
    { fala: 'A palavra {さん} vai depois do nome dos outros, nunca do seu. Serve para homem e mulher, e é o jeito normal de chamar alguém: {たなかさん}.', ex: 'san' },
    { fala: 'A partícula do assunto se escreve com a letra {は}, mas se fala {わ}. É uma exceção antiga da escrita, e vale sempre que ela é partícula.', tela: 'は como partícula soa わ.', ex: 'wa' },
    { fala: 'Para perguntar, a ordem das palavras não muda: só entra {か} no fim. No texto formal, a pergunta termina com ponto final; nos diálogos e nas mensagens, muita gente usa o ponto de interrogação. O curso usa os dois.', tela: '〜ですか。 ou 〜ですか？', ex: 'ka' },
    { fala: 'Para dizer que não é, troque {です} por {じゃありません}. Com {いいえ} na frente, você nega: não, não sou japonês.', tela: '日本人です → 日本人じゃありません', ex: 'ja-arimasen' },
    { fala: 'Agora os cumprimentos, que mudam com a hora do dia: de manhã, {おはようございます}; à tarde, {こんにちは}; de noite, {こんばんは}; e na hora de dormir, {おやすみなさい}. Para agradecer, {ありがとうございます}. Para chamar alguém, pedir licença ou pedir desculpa, {すみません}.', tela: 'manhã: おはようございます · tarde: こんにちは · noite: こんばんは · dormir: おやすみなさい · em こんにちは e こんばんは, o は soa わ', ex: 'aisatsu' },
  ],
  'a1-02': [
    { fala: 'Unidade dois: números. Com eles você diz a idade, o telefone e, mais adiante, preços e horas.' },
    { fala: 'Os números japoneses são montados como peças. Onze é dez e um. Vinte é dois e dez. Quarenta e cinco é quatro, dez, cinco. Sabendo de um a dez, você chega a noventa e nove.', tela: 'じゅういち = 11 · にじゅう = 20 · よんじゅうご = 45', ex: 'numeros' },
    { fala: 'Alguns números têm duas leituras. O quatro pode ser {よん}, ou então {し}. O sete, {なな}, ou então {しち}. O nove, {きゅう}, ou então {く}. Para contar, use a primeira de cada par. Mas as horas e os meses têm forma fixa: quatro horas é {よじ}, sete horas é {しちじ}, nove horas é {くじ}; abril é {しがつ}, julho é {しちがつ} e setembro é {くがつ}.', tela: 'よん / し · なな / しち · きゅう / く · horas: よじ, しちじ, くじ · meses: しがつ, しちがつ, くがつ' },
    { fala: 'Para a idade, o número ganha {さい} no fim. Alguns números mudam o som antes dele: um ano é {いっさい}, oito é {はっさい}, dez é {じゅっさい}, e trinta, {さんじゅっさい}. Vinte anos tem nome próprio: {はたち}. Para perguntar a idade, diga {なんさいですか}, ou, com mais cuidado, {おいくつですか}.', tela: 'いっさい · はっさい · じゅっさい · はたち (20) · 何さいですか。 · おいくつですか。', ex: 'nansai' },
    { fala: 'A partícula {も} quer dizer também. Ela entra no lugar da partícula do assunto, e não junto com ela.', tela: 'わたしは → わたしも', ex: 'mo' },
    { fala: 'A partícula {の} liga duas palavras, como o nosso de. Mas a ordem é a contrária: primeiro o dono, depois a coisa. Meu nome fica assim: {わたしのなまえ}.', tela: 'わたしのなまえ = "o nome de mim" = meu nome.', ex: 'no' },
  ],
  'a1-03': [
    { fala: 'Unidade três: horas e dias. Aqui aparece mais uma troca de leitura, como a de {なに} e {なん}: o mesmo kanji lido de jeitos diferentes conforme a palavra.' },
    { fala: 'A hora é o número com {じ} no fim. O minuto é {ふん}, ou então {ぷん}, conforme o número, e a meia hora é {はん}. Antes do meio-dia é {ごぜん}, depois é {ごご}.', tela: 'ごご四時はん = quatro e meia da tarde · nas horas, 4, 7 e 9 são よじ, しちじ e くじ', ex: 'horas' },
    { fala: 'A palavra {から} quer dizer a partir de. A palavra {まで} quer dizer até. Servem para horário, para dias e, mais tarde, para lugares.', ex: 'kara-made' },
    { fala: 'Os dias da semana são todos dia de alguma coisa: da lua, do fogo, da água, da árvore, do metal, da terra e do sol. Sexta-feira é o dia do metal, e o kanji do metal, que também quer dizer ouro, aparece ali, lido {きん}.', tela: '月曜日 火曜日 水曜日 木曜日 金曜日 土曜日 日曜日', ex: 'youbi' },
  ],
  'a1-04': [
    { fala: 'Unidade quatro: comprar na loja de conveniência. Você vai apontar para as coisas, perguntar o preço e pedir.' },
    { fala: 'A palavra {これ} é isto, perto de quem fala. {それ} é isso, perto de quem ouve. {あれ} é aquilo, longe dos dois. E {どれ} é qual. São quatro palavras da mesma família.', tela: 'これ・それ・あれ・どれ', ex: 'kosoado' },
    { fala: 'Quando vem uma coisa logo depois, a palavra muda: {この}, {その}, {あの}, {どの}. A primeira família fica sozinha. A segunda sempre vem colada numa coisa.', tela: 'これ は… / この パン は…', ex: 'kono-sono' },
    { fala: 'Para perguntar o preço: {いくらですか}. A resposta vem em ienes, com {えん} depois do número.', ex: 'ikura' },
    { fala: 'E para pedir: a coisa, a partícula {を}, e {ください}. É educado e serve em qualquer loja.', tela: '〜をください。 (を soa お)', ex: 'wo-kudasai' },
    { fala: 'Duas pontinhas mudam o tom da frase. {ね} no fim pede concordância, como o nosso né. {よ} traz uma informação nova para quem ouve, como viu. Provando um onigiri: {おいしいですね}. Avisando um amigo do preço: {やすいですよ}.', tela: 'おいしいですね。 (né?) · 安いですよ。 (viu?)', ex: 'yo-ne' },
  ],
  'a1-05': [
    { fala: 'Unidade cinco: comida e bebida. Agora entram os verbos, e com eles a frase ganha ação.' },
    { fala: 'O verbo aparece no dicionário numa forma, e na conversa educada em outra, que termina em {ます}. Comer vira {たべます}. Beber vira {のみます}. Por enquanto, use sempre essa forma.', tela: '食べる → 食べます · 飲む → 飲みます', ex: 'masu' },
    { fala: 'Os verbos se dividem em grupos, e cada grupo chega no {ます} de um jeito. O grupo dois tem o som i ou e logo antes do {る} final, e só troca o {る} por {ます}: {たべる}, {たべます}. O grupo um é o resto: o último som passa para o som em i, como {のむ}, {のみます}. Alguns têm i ou e antes do {る} e mesmo assim são do grupo um. O cartão de cada verbo avisa o grupo dele. E {する} e {くる} são irregulares: viram {します} e {きます}.', tela: '② たべる → たべます · ① のむ → のみます · する → します · くる → きます' },
    { fala: 'O verbo vai sempre no fim da frase. A coisa que você come ou bebe ganha a partícula {を}, que tem uma letra própria só para esse papel.', tela: 'X を 食べます。', ex: 'wo' },
    { fala: 'Para dizer que gosta, a coisa de que você gosta vem com {が}, e depois {すきです}. Essa palavra não é verbo: funciona como um adjetivo.', tela: 'さかな が 好きです。', ex: 'ga-suki' },
    { fala: 'A partícula {と} junta coisas numa lista completa: pão e café, só isso. A partícula {や} dá exemplos e deixa a lista aberta: carne, peixe e outras coisas.', ex: 'to-ya' },
  ],
  'a1-06': [
    { fala: 'Unidade seis: a rotina. Você vai dizer o que faz, o que não faz e o que já fez.' },
    { fala: 'A forma educada do verbo tem quatro pontas. {ます}: faço. {ません}: não faço. {ました}: fiz. {ませんでした}: não fiz. O começo do verbo não muda.', tela: '食べます · 食べません · 食べました · 食べませんでした', ex: 'masu-negativo-passado' },
    { fala: 'Sem verbo, quem muda é o {です}. O passado dele é {でした}: era, foi. E não era fica {じゃありませんでした}.', tela: '休みです → 休みでした · 休みじゃありませんでした', ex: 'deshita' },
    { fala: 'A partícula {に} marca o momento exato: às seis, no domingo. Palavras como hoje, amanhã e todo dia não levam essa partícula.', tela: '六時に ✓ · まいにち (sem に)', ex: 'ni-tempo' },
    { fala: 'Palavras de frequência vão antes do verbo. Atenção: {あまり} e {ぜんぜん} só aparecem com o verbo no negativo. A primeira é não muito, a segunda é nada.', ex: 'frequencia' },
    { fala: 'A partícula {で} marca onde a ação acontece: em casa, na escola, na loja.', tela: 'うち で べんきょうします。', ex: 'de-lugar' },
  ],
  'a1-07': [
    { fala: 'Unidade sete: trem e estação. É a unidade de quem vai se virar sozinho no transporte.' },
    { fala: 'Para dizer para onde vai, use {へ}, ou então {に} depois do lugar. As duas servem. A primeira se escreve com a letra {へ}, mas, como partícula, soa {え}.', tela: '駅へ (へ soa え) · 駅に', ex: 'he-ni-destino' },
    { fala: 'A partícula {で}, que já marcava o lugar da ação, também marca o meio: de trem, de ônibus, de carro.', ex: 'de-meio' },
    { fala: 'Três verbos de movimento: {いく}, ir. {くる}, vir. {かえる}, voltar para casa. Este último é voltar para o lugar a que você pertence: a sua casa, o seu país.', ex: 'iku-kuru-kaeru' },
    { fala: 'A partícula {を} também marca o lugar de onde você sai e o caminho por onde passa. Sair de casa é {うちをでる}; descer do trem, {でんしゃをおりる}. Aqui ela não é a coisa que recebe a ação: é o espaço que você deixa.', tela: 'うちを 出る · 電車を おりる · 駅に つく (chegar) × 駅を 出る (sair)', ex: 'wo-keiro' },
    { fala: 'Para dizer o que vai fazer lá: o verbo sem o {ます}, mais {に}, mais ir. Comprar é {かいます}; vou comprar o bilhete é {きっぷをかいにいきます}.', tela: 'かいます → かいに 行きます · 見ます → 見に 行きます', ex: 'ni-iku-mokuteki' },
  ],
  'a1-08': [
    { fala: 'Unidade oito: onde fica. Você vai perguntar por lugares e coisas, e entender a resposta.' },
    { fala: 'Para dizer que algo existe ou está em algum lugar, o japonês tem dois verbos. {あります} é para coisas e plantas. {います} é para pessoas e animais, tudo o que se mexe sozinho.', tela: '本が あります · ねこが います', ex: 'aru-iru' },
    { fala: 'Nessas frases, o que existe e é novo na conversa ganha {が}: ela aponta algo que você acabou de notar. Se a coisa já é o assunto, como a chave que você está procurando, ela vem com a partícula do assunto, e o lugar vem depois.', tela: 'あそこに いぬが います (o que tem ali?) · かぎは かばんの 中に あります (onde está a chave?)', ex: 'ga-sujeito' },
    { fala: 'A posição se diz com {の}: em cima da mesa vira {つくえのうえ}. Depois vem {に}, para marcar o lugar onde a coisa está.', tela: 'つくえ の 上 に…', ex: 'posicao-no' },
    { fala: 'Aqui é {ここ}, aí é {そこ}, lá é {あそこ} e onde é {どこ}. É a mesma família do isto e do isso, agora para lugares.', ex: 'doko' },
    { fala: 'Agora o par que mais confunde: {に} e {で}. {に} diz onde a coisa ou a pessoa está, e para onde se vai. {で} diz onde uma ação acontece. Estou em casa é {うちにいます}. Como em casa é {うちでたべます}. Pergunte ao verbo: é de estar ou de ir? Vai {に}. É uma coisa que se faz ali? Vai {で}.', tela: 'うちに います (estar) × うちで 食べます (fazer)', ex: 'contraste-ni-de' },
  ],
  'a1-09': [
    { fala: 'Unidade nove: a família. Aqui o japonês faz uma coisa que o português não faz: tem palavras diferentes para a sua família e para a família dos outros.' },
    { fala: 'Para contar pessoas, um e dois são especiais: {ひとり} e {ふたり}. Do três em diante é o número com {にん}.', tela: '一人 ひとり · 二人 ふたり · 三人 さんにん', ex: 'contador-nin' },
    { fala: 'Falando da sua mãe para alguém de fora, você diz {はは}. Falando da mãe de outra pessoa, ou chamando a sua, diz {おかあさん}. Com o pai é igual: {ちち} e {おとうさん}.', tela: '母 (a minha) · お母さん (a dos outros)', ex: 'uchi-soto' },
    { fala: 'Em casa, cada momento tem a sua frase, sempre em par. Quem sai diz {いってきます}, e quem fica responde {いってらっしゃい}. Quem volta diz {ただいま}, e quem está em casa responde {おかえりなさい}. Com a família, o obrigado é só {ありがとう}, e o desculpa, {ごめんなさい}.', tela: 'sair: いってきます → いってらっしゃい · voltar: ただいま → おかえりなさい', ex: 'aisatsu-ie' },
    { fala: 'E o outro par difícil: {は} e {が}. A primeira apresenta o assunto, e o que importa vem depois: meu pai não é estudante. A segunda põe o foco na própria palavra: é a resposta de quem, ou de o quê. Quem é o Tanaka? {だれがたなかさんですか}. Sou eu: {わたしがたなかです}. Quando a palavra de pergunta é o sujeito, como esse {だれ}, ela vem com {が}, e a resposta também.', tela: '父は 学生じゃありません (assunto) × わたしが たなかです (foco: quem?)', ex: 'wa-ga' },
  ],
  'a1-10': [
    { fala: 'Unidade dez: descrever as coisas. Os adjetivos japoneses são de dois tipos, e cada um muda de um jeito.' },
    { fala: 'O primeiro tipo termina em {い}, como {たかい}, caro, e {おいしい}, gostoso. Ele vai direto antes da coisa, ou no fim da frase, com {です}.', tela: '高い パン · パンは 高いです。', ex: 'adj-i' },
    { fala: 'O segundo tipo precisa de {な} para ficar antes da coisa. No fim da frase, fica sem ele: {しずかです}.', tela: 'ゆうめいな 先生 · 先生は ゆうめいです。', ex: 'adj-na' },
    { fala: 'O adjetivo do primeiro tipo muda a própria ponta: caro vira {たかくない}, não é caro, e {たかかった}, era caro. O do segundo tipo não muda: quem muda é o final da frase.', tela: '高くないです · 高かったです · しずかじゃありません', ex: 'adj-negativo-passado' },
    { fala: 'Para juntar duas qualidades, como espaçoso e claro, o primeiro adjetivo muda: o do primeiro tipo troca o {い} por {くて}, {ひろくて}; o do segundo ganha {で}, {しずかで}. O último fica como sempre: {ひろくてあかるいです}.', tela: 'ひろい → ひろくて · しずか → しずかで · いい → よくて', ex: 'adj-te' },
    { fala: 'Uma exceção que todo mundo usa: {いい}, bom, vira {よくない} e {よかった}. A raiz antiga da palavra é {よい}.', tela: 'いい → よくない · よかった' },
  ],
  'a1-11': [
    { fala: 'Unidade onze: comprar roupa. Você vai perguntar se tem, escolher e dizer o que quer.' },
    { fala: 'Para perguntar se a loja tem algo: a coisa, a partícula do assunto e {ありますか}. É a mesma existência da unidade oito, agora como pergunta.', ex: 'arimasu-ka' },
    { fala: 'Com {にします}, você decide: fico com este. É o que se diz no caixa ou no restaurante, apontando.', ex: 'ni-shimasu' },
    { fala: 'A palavra {ほしい} é querer uma coisa. A coisa vem com {が}. Para querer fazer algo, a forma é outra, que vem na próxima unidade.', ex: 'hoshii' },
    { fala: 'A partícula {が}, depois de uma frase inteira, quer dizer mas. É caro, mas é bom. É diferente do {が} que marca o que existe.', tela: '高いですが、いいです。', ex: 'ga-contraste' },
    { fala: 'Para dizer quantas camisas ou quantas garrafas, o número vem com um contador, que depende da forma da coisa: {こ} para coisa pequena e redonda, {まい} para coisa fina, {ほん} para coisa comprida. Dois onigiris: {おにぎりをにこください}. Com um, três, seis, oito e dez o som muda: {いっぽん}, {さんぼん}.', tela: 'おにぎりを 二こ · きってを 三まい · お水を 一本 (いっぽん)', ex: 'josuushi' },
  ],
  'a1-12': [
    { fala: 'Unidade doze: convidar e combinar. Você vai chamar alguém para sair e marcar o dia.' },
    { fala: 'O convite mais educado é uma pergunta no negativo: não quer ver um filme? É a ponta {ませんか}. Soa gentil porque deixa a pessoa livre para recusar.', tela: '見ませんか。', ex: 'masenka' },
    { fala: 'A ponta {ましょう} quer dizer vamos. Serve para aceitar um convite ou para propor junto.', ex: 'mashou' },
    { fala: 'Para dizer que quer fazer algo, troque {ます} pela ponta {たい}: {いきます} vira {いきたい}. Essa forma funciona como adjetivo do primeiro tipo, então leva {です} no fim.', tela: '行きます → 行きたいです', ex: 'tai' },
    { fala: 'Os meses são o número com {がつ}: janeiro é {いちがつ}, abril é {しがつ}. Os dias do mês têm leituras especiais nos dez primeiros, que vão aparecer com calma.', ex: 'datas' },
  ],
  'a1-13': [
    { fala: 'Unidade treze: pedir algo. Aqui entra a forma te, a mais importante do japonês básico, porque ela abre muitas outras.' },
    { fala: 'A forma te liga ações em sequência: faço isto e depois aquilo. Cada grupo de verbo forma de um jeito. Os da família de comer só trocam a ponta: {たべる} vira {たべて}.', tela: '食べる → 食べて · かえる → かえって', ex: 'te-forma' },
    { fala: 'A forma te mais {ください} é um pedido educado: faça, por favor.', tela: '話す → 話して ください', ex: 'te-kudasai' },
  ],
  'a1-14': [
    { fala: 'Unidade catorze: o que estou fazendo. Com uma peça nova, você diz o que está acontecendo agora e como as coisas estão.' },
    { fala: 'A forma te mais {います} é estar fazendo: estou lendo. A mesma forma também diz um estado que continua: moro em, sei, sou casado. Por isso, morar quase sempre aparece como {すんでいます}.', tela: '読んでいます · すんでいます · けっこんしています', ex: 'te-imasu' },
  ],
  'a1-15': [
    { fala: 'Unidade quinze: regras. Placas, avisos e o que se pode ou não fazer.' },
    { fala: 'Para pedir permissão: a forma te, mais {もいいですか}. Ao pé da letra: mesmo fazendo, está bom?', tela: 'とっても いいですか。', ex: 'temo-ii' },
    { fala: 'Para proibir: a forma te, mais {はいけません}. É o que aparece em regra e aviso. Na conversa, quem recusa um pedido costuma ser mais suave.', tela: 'すっては いけません。', ex: 'tewa-ikenai' },
  ],
  'a1-16': [
    { fala: 'Unidade dezesseis: falar com amigos. Até aqui, tudo foi na forma educada. Entre amigos, o japonês usa formas mais curtas.' },
    { fala: 'A forma do dicionário é também o presente da fala casual. {たべる} quer dizer comer e também eu como, entre amigos.', ex: 'jisho-kei' },
    { fala: 'A forma do não, como {のまない}, é o não da fala casual. Ela também serve de base para outras formas.', tela: '飲む → 飲まない · 行く → 行かない', ex: 'nai-kei' },
    { fala: 'Uma delas é o pedido para não fazer: a forma do não, mais {でください}. Não sente aqui, por favor.', tela: 'すわる → すわらない → すわらないで ください', ex: 'naide-kudasai' },
    { fala: 'Na fala casual, o {です} sai. Depois de um adjetivo como {たかい}, ele só cai: fica {たかい}, nunca com {だ}. Depois de palavra de coisa e de adjetivo do segundo tipo, ele vira {だ}: {やすみだ}. E a pergunta perde o {か}: basta subir a voz no fim. As pontas {よ} e {ね}, da unidade quatro, agora entram direto: {おいしいね}.', tela: '高いです → 高い · 休みです → 休みだ · おいしいね', ex: 'casual' },
    { fala: 'O pedido também encurta. Entre amigos, a forma te sozinha já pede, sem o {ください}: me passa, {とって}. Com quem não é amigo, continua o {てください}.', tela: 'とってください → とって · 来てください → 来て' },
    { fala: 'Na conversa, o mas é {けど}, depois da frase. É como o {が} da unidade onze, só que mais solto: caro, mas gostoso, {たかいけど}, {おいしい}.', tela: '高いけど、おいしい · 行きたいけど、時間がない', ex: 'kedo' },
  ],
  'a1-17': [
    { fala: 'Unidade dezessete: experiências. Você vai contar o que fez e o que já fez alguma vez na vida.' },
    { fala: 'A forma ta é o passado da fala casual. Ela se forma como a forma te, só trocando a última vogal: {みて} vira {みた}.', tela: '見て → 見た · 行って → 行った', ex: 'ta-kei' },
    { fala: 'E o não do passado, entre amigos: a forma nai troca o último som por {かった}. Não comi é {たべなかった}. Com palavra de coisa, era é {だった}, e não era é {じゃなかった}.', tela: '食べない → 食べなかった · 休みだった · ひまじゃなかった · ある → なかった', ex: 'nakatta' },
    { fala: 'A forma ta, mais {ことがあります}, é já fiz alguma vez. A frase diz, ao pé da letra: existe o fato de eu ter feito.', ex: 'ta-koto-ga-aru' },
    { fala: 'Antes de é {まえに}, e vem depois da forma do dicionário. Depois de é {あとで}, e vem depois da forma ta.', tela: 'ねる まえに · 食べた あとで', ex: 'mae-ni-ato-de' },
    { fala: 'A forma te, mais {から}, também é depois de, com a ideia de uma coisa só depois que a outra terminou.', ex: 'te-kara' },
  ],
  'a1-18': [
    { fala: 'Unidade dezoito: ir ao médico. Você vai dizer o que sente e entender um conselho.' },
    { fala: 'Já é {もう}. Ainda é {まだ}. Para responder que ainda não fez, basta dizer {まだです}.', ex: 'mada-mou' },
    { fala: 'Para aconselhar: o verbo no passado casual, como {のんだ}, mais {ほうがいいです}. É melhor fazer isso. Repare que o conselho usa a forma do passado, mesmo falando do futuro.', ex: 'hou-ga-ii' },
    { fala: 'Para dizer o remédio que eu comprei, a frase inteira, na forma simples, vai antes do nome, como um adjetivo: {きのうかったくすり}. Não existe palavra para o nosso que. E quem faz a ação, dentro dela, vai com {が}: o livro que meu amigo escreveu.', tela: 'きのう かった 薬 · 日本語を 話す いしゃ · 友だちが 書いた 本', ex: 'meishi-shuushoku' },
    { fala: 'A ponta {んです}, no fim da frase, explica a situação. É o que você diz ao chegar no médico: é que estou com dor de cabeça. Soa mais natural do que a frase seca.', ex: 'ndesu' },
    { fala: 'A palavra {から}, depois de uma frase, quer dizer porque. Primeiro vem o motivo, depois o resultado: como estou com febre, não vou.', ex: 'kara-motivo' },
  ],
  'a1-19': [
    { fala: 'Unidade dezenove: tempo e estações. É a última com conteúdo novo deste nível.' },
    { fala: 'A ponta {でしょう} quer dizer provavelmente. É o que se ouve na previsão do tempo. Ela vem direto depois da palavra de coisa, do adjetivo sem {です} e do verbo de dicionário: chuva, {あめでしょう}; frio, {さむいでしょう}; vai cair, {ふるでしょう}.', tela: 'あめでしょう · さむいでしょう · しずかでしょう · ふるでしょう', ex: 'deshou' },
    { fala: 'Para dar a sua opinião: a frase na forma simples, mais {とおもいます}. Acho que amanhã chove: {あしたはあめだとおもいます}. Palavra de coisa ganha {だ} antes do {と}. Para perguntar o que a pessoa acha: {どうおもいますか}.', tela: '雨だと おもいます · あついと おもいます · どう おもいますか', ex: 'to-omoimasu' },
    { fala: 'Para comparar, {より} marca com o que você compara: o verão é, em relação ao inverno, mais quente. Quando as duas coisas estão em jogo, a escolhida ganha {のほうが}.', tela: 'なつは ふゆより あつい · バスより 電車のほうが 安い', ex: 'yori-hikaku' },
    { fala: 'A palavra {いちばん} é o número um, o mais. Vem antes do adjetivo ou do gostar.', ex: 'ichiban' },
    { fala: 'Para dizer que algo ficou de outro jeito, o adjetivo do primeiro tipo troca a ponta e ganha {なる}: frio vira {さむくなる}. Com uma palavra de coisa, como primavera, é {になる}.', tela: 'さむい → さむくなりました · はるになりました', ex: 'ku-naru' },
  ],
};

export const AULAS_DO_CURSO: Readonly<Record<string, readonly QuadroAula[]>> = { ...AULAS_A1, ...AULAS_A2 };
