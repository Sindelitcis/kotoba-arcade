/**
 * Tarefa de uso de cada unidade (docs/curso.md, "A lição", passo 9): usar o que aprendeu fora do
 * site. Aparece depois da prova aprovada e na apostila. Só pede o que a unidade e as anteriores
 * ensinaram.
 */
import type { ExemploLinha } from './exemplos';

export const TAREFAS: Readonly<Record<string, readonly string[]>> = {
  'a1-01': [
    'Escreva a sua apresentação em três frases: o nome, o país e o que você faz.',
    'Fale essa apresentação em voz alta três vezes, terminando com よろしくおねがいします.',
  ],
  'a1-02': ['Diga em japonês a sua idade e a de duas pessoas da sua casa.', 'Leia em voz alta, em japonês, o seu número de telefone, dígito por dígito.'],
  'a1-03': ['Durante um dia, sempre que olhar o relógio, diga a hora em japonês.', 'Escreva os sete dias da semana de memória e confira no mapa do curso.'],
  'a1-04': [
    'Em casa, aponte para cinco objetos e diga これ, それ ou あれ, conforme a distância.',
    'Escolha três coisas da cozinha e pergunte o preço em voz alta: これはいくらですか。',
  ],
  'a1-05': ['Escreva o que você comeu e bebeu hoje, em três frases com 食べます e 飲みます.', 'Diga duas comidas de que gosta e uma de que não gosta.'],
  'a1-06': ['Conte a sua rotina de amanhã em quatro frases, com a hora de cada coisa.', 'Escreva o que você fez ontem, no passado, e uma coisa que não fez.'],
  'a1-07': [
    'Descreva, em japonês, como você vai de casa até um lugar que frequenta: de quê e para onde.',
    'Num mapa de uma estação grande de Tóquio, ache as saídas norte, sul, leste e oeste.',
  ],
  'a1-08': ['Descreva o seu quarto em quatro frases: o que tem em cima, embaixo e dentro de quê.', 'Pergunte onde fica o banheiro, como faria numa loja.'],
  'a1-09': ['Apresente a sua família em japonês: quantas pessoas são e quem são.', 'Diga a mesma coisa como se falasse da família de um amigo, trocando 母 por お母さん.'],
  'a1-10': ['Descreva cinco coisas da sua casa com um adjetivo cada.', 'Escreva uma frase sobre algo que foi bom e outra sobre algo que não foi.'],
  'a1-11': ['Imagine uma loja de roupa e faça o diálogo inteiro: perguntar se tem, a cor e escolher.', 'Diga três coisas que você quer comprar, com ほしいです.'],
  'a1-12': ['Escreva um convite para um amigo ver um filme, com o dia e a hora.', 'Responda ao convite de duas formas: aceitando e recusando com educação.'],
  'a1-13': ['Escreva três instruções com 〜てください que o professor dá à turma numa aula.', 'Peça para alguém falar mais devagar e repetir, em voz alta, até sair sem pensar.'],
  'a1-14': ['Diga onde você mora e o que está fazendo agora, com 〜ています.', 'Descreva o trabalho ou o estudo de duas pessoas que você conhece.'],
  'a1-15': ['Pense em três regras da sua casa ou do seu trabalho e escreva com 〜てはいけません.', 'Peça permissão para três coisas com 〜てもいいですか.'],
  'a1-16': ['Reescreva a sua rotina da unidade 6 na fala casual, como para um amigo.', 'Escreva uma mensagem curta para um amigo usando よ e ね.'],
  'a1-17': ['Conte três coisas que você já fez alguma vez na vida, com 〜たことがあります.', 'Descreva o seu dia de ontem com 〜てから e 〜まえに.'],
  'a1-18': ['Ensaie o que você diria ao chegar num hospital: o que dói e desde quando.', 'Dê um conselho a um amigo resfriado, com 〜ほうがいいです.'],
  'a1-19': ['Diga como está o tempo hoje e como deve estar amanhã, com でしょう.', 'Compare duas estações do ano e diga qual é a sua preferida.'],
  'a2-01': [
    'Escreva três planos seus: um com 〜ようと思います, um com つもり e um com よてい.',
    'Convide alguém, em voz alta, com a forma volitiva: いっしょに〜よう.',
  ],
  'a2-02': [
    'Descreva a casa dos seus sonhos em três frases, juntando motivos com し.',
    'Olhe três coisas à sua volta e diga, de cada uma, o que ela parece, com 〜そう.',
  ],
  'a2-03': [
    'Conte três favores: um que você fez (てあげました), um que fizeram para você (てくれました) e um que você pediu (てもらいました).',
    'Antes de dormir, diga o que vai deixar pronto para amanhã, com 〜ておきます.',
  ],
  'a2-04': [
    'Escreva cinco coisas que você consegue fazer em japonês, na forma potencial.',
    'Simule o guichê: pergunte onde fica a fila e se precisa de carimbo, com か e かどうか.',
  ],
  'a2-05': [
    'Escreva três frases com たら sobre o que você vai fazer quando chegar ao Japão.',
    'Dê uma dica a um amigo, com なら: o que levar de lembrancinha do Japão.',
  ],
  'a2-06': [
    'Lembre de uma compra que deu errado e conte em três frases, com のに e ので.',
    'Escreva o que você diria no caixa para trocar um produto, de forma educada.',
  ],
  'a2-07': [
    'Conte duas decisões suas, uma com ことにしました e outra com ことになりました.',
    'Diga para que você estuda japonês, com ために, e uma coisa que faz para não esquecer, com ように.',
    'Peça dois favores com jeito: a um colega de trabalho, com 〜てくれませんか, e a alguém que você não conhece, com すみません e 〜てもらえますか.',
  ],
  'a2-08': [
    'Prepare as respostas de uma entrevista: o seu ponto forte, o fraco e o seu passatempo.',
    'Reescreva três frases comuns com keigo de respeito: いらっしゃる, おっしゃる e めしあがる.',
  ],
  'a2-09': [
    'Escreva a sua apresentação para o primeiro dia de trabalho, com もうします e おせわになります.',
    'Conte uma coisa que você fez sem querer, com 〜てしまいました.',
  ],
  'a2-10': [
    'Escreva três regras da sua casa ou do seu trabalho: uma obrigatória, uma opcional e uma proibida.',
    'Conte o que os seus pais faziam você fazer quando era criança, com a forma causativa.',
  ],
  'a2-11': [
    'Ensaie, em voz alta, o que diria no balcão do hospital: o que sente, desde quando e o que acha que é.',
    'Conte duas notícias que você ouviu esta semana, com そうです.',
  ],
  'a2-12': [
    'Escreva a receita de um prato que você sabe fazer, passo a passo, em quatro frases.',
    'Diga duas coisas que você costuma fazer ao mesmo tempo, com ながら.',
  ],
  'a2-13': [
    'Conte o seu último fim de semana com 〜たり〜たりしました.',
    'Convide alguém para um programa leve, com でも: お茶でも飲みませんか.',
  ],
  'a2-14': [
    'Escreva três coisas que você passou a conseguir fazer em japonês, com ようになりました.',
    'Monte o seu plano de estudo da semana com ようにしています.',
  ],
  'a2-15': [
    'Apresente a sua família usando as palavras de dentro (兄, 母) e conte como chamaria a família de um amigo.',
    'Conte uma bronca e um elogio que você já recebeu, na voz passiva.',
  ],
  'a2-16': [
    'Explique, em japonês, o caminho da sua casa até um lugar perto, com とき e 〜と.',
    'Escreva três prazos da sua semana com までに.',
  ],
  'a2-17': [
    'Descreva a sua estação preferida e uma festa dela, em quatro frases.',
    'Durante um dia, diga em voz alta em que ponto você está de cada coisa, com ところ.',
  ],
  'a2-18': [
    'Leia uma notícia curta e conte o que ela diz, com と言っていました e そうです.',
    'Compare o Brasil e o Japão em três frases, com より e com ほど〜ない.',
  ],
  'a2-19': [
    'Escreva três arrependimentos leves, com 〜ばよかった.',
    'Dê três conselhos a alguém que vai morar no Japão, com 〜たらどうですか.',
  ],
};

/** Uma linha da resposta-modelo: a tradução e as peças (um ？ no fim vira o fim da frase). */
const f = (pt: string, ...pecas: string[]): ExemploLinha => (pecas[pecas.length - 1] === '？' ? { pecas: pecas.slice(0, -1), fim: '？', pt } : { pecas, pt });

/**
 * Um jeito de responder cada tarefa (auditoria de 29/11/2026): a pessoa faz a dela e compara. Na
 * mesma ordem de TAREFAS; null na tarefa que não pede japonês. Só com o que a unidade e as anteriores
 * ensinaram (tests/curso-tarefas.test.ts).
 */
export const MODELOS: Readonly<Record<string, readonly (readonly ExemploLinha[] | null)[]>> = {
  'a1-01': [
    [f('Eu sou o Rafael.', 'わたし', 'は', 'ラファエル', 'です'), f('Sou brasileiro.', 'ブラジル人', 'です'), f('Sou funcionário de empresa.', 'かいしゃいん', 'です')],
    [f('Muito prazer.', 'はじめまして'), f('Sou o Rafael.', 'ラファエル', 'です'), f('Prazer em conhecer.', 'よろしくおねがいします')],
  ],
  'a1-02': [
    [f('Tenho vinte anos.', 'わたし', 'は', 'はたち', 'です')],
    [f('O meu telefone é 090-5678.', 'でんわばんごう', 'は', 'ゼロ', '九', 'ゼロ', 'の', '五', '六', '七', '八', 'です')],
  ],
  'a1-03': [
    [f('Agora são nove horas.', 'いま', '、', '九時', 'です'), f('São quatro e cinco.', '四時', '五分', 'です')],
    [f('Segunda, terça, quarta, quinta, sexta, sábado, domingo.', '月曜日', '、', '火曜日', '、', '水曜日', '、', '木曜日', '、', '金曜日', '、', '土曜日', '、', '日曜日')],
  ],
  'a1-04': [
    [f('Isto é uma carteira.', 'これ', 'は', 'さいふ', 'です'), f('Isso é um lenço.', 'それ', 'は', 'ハンカチ', 'です'), f('Aquilo é uma caixa.', 'あれ', 'は', 'はこ', 'です')],
    [f('Quanto custa isto?', 'これ', 'は', 'いくら', 'です', 'か', '？')],
  ],
  'a1-05': [
    [f('Eu como pão.', 'わたし', 'は', 'パン', 'を', '食べます=たべます<食べる'), f('Bebo café.', 'コーヒー', 'を', '飲みます=のみます<飲む')],
    [f('Gosto de curry.', 'カレー', 'が', '好き', 'です'), f('Gosto de peixe.', 'さかな', 'が', '好き', 'です'), f('Não gosto de coisa apimentada.', 'からい', 'もの', 'は', '好き', 'じゃありません')],
  ],
  'a1-06': [
    [f('Amanhã trabalho às nove.', 'あした', 'は', '九時', 'に', 'はたらきます<はたらく'), f('À uma, almoço.', '一時', 'に', 'ひるごはん', 'を', '食べます=たべます<食べる'), f('À noite vejo TV.', 'よる', 'は', 'テレビ', 'を', '見ます=みます<見る'), f('Às dez, durmo.', '十時=じゅうじ<十', 'に', 'ねます<ねる')],
    [f('Ontem li um livro.', 'きのう', 'は', '本', 'を', '読みました=よみました<読む'), f('Mas não estudei.', 'でも', '、', 'べんきょうしませんでした<べんきょうする')],
  ],
  'a1-07': [[f('Vou de trem para a faculdade.', '電車', 'で', '大学', 'へ', '行きます=いきます<行く'), f('Da estação, vou a pé.', '駅', 'から', 'あるきます<あるく')], null],
  'a1-08': [
    [f('No quarto tem uma cama.', 'へや', 'に', 'ベッド', 'が', 'あります'), f('Em cima da mesa tem um livro.', 'つくえ', 'の', '上', 'に', '本', 'が', 'あります'), f('Embaixo da cama tem uma bolsa.', 'ベッド', 'の', '下', 'に', 'かばん', 'が', 'あります')],
    [f('Com licença, onde fica o banheiro?', 'すみません', '、', 'トイレ', 'は', 'どこ', 'です', 'か', '？')],
  ],
  'a1-09': [
    [f('Somos três na família.', 'かぞく', 'は', '三人', 'です'), f('Meu pai, minha mãe e eu.', '父', 'と', '母', 'と', 'わたし', 'です')],
    [f('Na família do meu amigo são três.', '友だち', 'の', 'かぞく', 'は', '三人', 'です'), f('O pai, a mãe e o meu amigo.', 'お父さん', 'と', 'お母さん', 'と', '友だち', 'です')],
  ],
  'a1-10': [
    [f('O quarto é espaçoso.', 'へや', 'は', 'ひろい', 'です'), f('A TV é grande.', 'テレビ', 'は', '大きい', 'です'), f('A cama é nova.', 'ベッド', 'は', 'あたらしい', 'です')],
    [f('A comida de ontem estava gostosa.', 'きのう', 'の', 'ごはん', 'は', 'おいしかった<おいしい', 'です'), f('O livro de ontem não foi interessante.', 'きのう', 'の', '本', 'は', 'おもしろくなかった<おもしろい', 'です')],
  ],
  'a1-11': [
    [f('Com licença, tem camisa?', 'すみません', '、', 'シャツ', 'は', 'あります', 'か', '？'), f('Tem branca?', '白い', 'シャツ', 'は', 'あります', 'か', '？'), f('Vou levar esta.', 'これ', 'に', 'します')],
    [f('Quero um sapato.', 'くつ', 'が', 'ほしい', 'です'), f('Quero uma bolsa.', 'かばん', 'が', 'ほしい', 'です'), f('Quero um chapéu.', 'ぼうし', 'が', 'ほしい', 'です')],
  ],
  'a1-12': [
    [f('Não quer ver um filme comigo no sábado que vem?', '来週', 'の', '土曜日', '、', 'いっしょに', 'えいが', 'を', '見ません=みません<見る', 'か', '？'), f('Vamos nos encontrar às quatro na estação.', '四時', 'に', '駅', 'で', '会いましょう=あいましょう<会う')],
    [f('Quero, vamos ver.', 'はい', '、', '見ましょう=みましょう<見る'), f('Desculpa, sábado fica difícil.', 'すみません', '、', '土曜日', 'は', 'ちょっと')],
  ],
  'a1-13': [
    [f('Escreva o nome, por favor.', '名前', 'を', '書いて=かいて<書く', 'ください'), f('Abra a janela, por favor.', 'まど', 'を', 'あけて<あける', 'ください'), f('Feche a porta, por favor.', 'ドア', 'を', 'しめて<しめる', 'ください')],
    [f('Fale devagar, por favor.', 'ゆっくり', '話して=はなして<話す', 'ください'), f('Diga mais uma vez, por favor.', 'もう一度', '言って=いって<言う', 'ください')],
  ],
  'a1-14': [
    [f('Moro no Brasil.', 'わたし', 'は', 'ブラジル', 'に', 'すんでいます'), f('Agora estou estudando japonês.', 'いま', '日本語', 'を', 'べんきょうして<べんきょうする', 'います')],
    [f('Meu irmão trabalha numa empresa.', 'あに', 'は', '会社', 'で', 'はたらいて<はたらく', 'います'), f('Minha irmã estuda inglês na faculdade.', 'いもうと', 'は', '大学', 'で', 'えいご', 'を', 'べんきょうして<べんきょうする', 'います')],
  ],
  'a1-15': [
    [f('Em casa não se pode fumar.', 'うち', 'で', 'たばこ', 'を', 'すっては<すう', 'いけません'), f('No quarto não se pode entrar de sapato.', 'へや', 'で', 'くつ', 'を', 'はいては<はく', 'いけません'), f('Na empresa não se pode tirar foto.', '会社', 'で', 'しゃしん', 'を', 'とっては<とる', 'いけません')],
    [f('Posso tirar foto?', 'しゃしん', 'を', 'とっても<とる', 'いい', 'です', 'か', '？'), f('Posso abrir a janela?', 'まど', 'を', 'あけても<あける', 'いい', 'です', 'か', '？'), f('Posso usar o banheiro?', 'トイレ', 'を', 'つかっても<つかう', 'いい', 'です', 'か', '？')],
  ],
  'a1-16': [
    [f('Amanhã trabalho às nove.', 'あした', 'は', '九時', 'に', 'はたらく'), f('À uma almoço.', '一時', 'に', 'ひるごはん', 'を', '食べる'), f('À noite vejo TV.', 'よる', 'は', 'テレビ', 'を', '見る')],
    [f('Este curry é gostoso, viu.', 'この', 'カレー', '、', 'おいしい', 'よ'), f('Hoje foi divertido, né.', 'きょう', 'は', 'たのしかった<たのしい', 'ね')],
  ],
  'a1-17': [
    [f('Já fui ao Japão.', '日本', 'に', '行った=いった<行く', 'こと', 'が', 'あります'), f('Já nadei no mar.', 'うみ', 'で', 'およいだ<およぐ', 'こと', 'が', 'あります')],
    [f('Ontem, depois de jantar, fui passear.', 'きのう', 'は', 'ばんごはん', 'を', '食べて=たべて<食べる', 'から', '、', 'さんぽ', 'を', 'しました<する'), f('Antes de dormir, tomei banho.', 'ねる', 'まえに', 'シャワー', 'を', 'あびました<あびる')],
  ],
  'a1-18': [
    [f('Estou com dor de cabeça.', 'あたま', 'が', 'いたい', 'んです'), f('Estou com febre desde ontem.', 'きのう', 'から', 'ねつ', 'が', 'あります')],
    [f('É melhor tomar remédio.', '薬', 'を', '飲んだ=のんだ<飲む', 'ほう', 'が', 'いい', 'です', 'よ'), f('Hoje é melhor descansar.', '今日', 'は', '休んだ=やすんだ<休む', 'ほう', 'が', 'いい', 'です', 'よ')],
  ],
  'a1-19': [
    [f('Hoje o tempo está bom.', '今日', 'は', 'いい', '天気', 'です'), f('Amanhã deve chover.', 'あした', 'は', '雨', 'が', 'ふる', 'でしょう')],
    [f('O verão é mais quente que o inverno.', 'なつ', 'は', 'ふゆ', 'より', 'あつい', 'です'), f('Eu gosto mais do outono.', 'わたし', 'は', 'あき', 'が', '一番', '好き', 'です')],
  ],
  'a2-01': [
    [f('Penso em ir ao Japão.', '日本', 'へ', '行こう=いこう<行く', 'と', '思います=おもいます<思う'), f('Ano que vem pretendo ir de working holiday.', '来年', '、', 'ワーキングホリデー', 'に', '行く', 'つもり', 'です'), f('Amanhã tenho aula de japonês programada.', 'あした', 'は', '日本語', 'の', 'じゅぎょう', 'が', 'ある<あります', 'よてい', 'です')],
    [f('Vamos juntos para o Japão!', 'いっしょに', '日本', 'へ', '行こう=いこう<行く')],
  ],
  'a2-02': [
    [f('É perto da estação, é claro, e eu gosto desta casa.', '駅', 'に', '近い', 'し', '、', '明るい', 'し', '、', 'この', '家', 'が', 'いい', 'です')],
    [f('Esta bolsa parece cara.', 'この', 'かばん', 'は', '高そう=たかそう<高い', 'です'), f('Este livro parece difícil.', 'この', '本', 'は', 'むずかしそう<むずかしい', 'です')],
  ],
  'a2-03': [
    [f('Ensinei japonês a um amigo.', '友だち', 'に', '日本語', 'を', 'おしえて<おしえる', 'あげました<あげる'), f('Minha mãe fez marmita para mim.', '母', 'が', 'おべんとう', 'を', 'つくって<つくる', 'くれました<くれる'), f('Pedi ao professor para ver a minha redação.', '先生', 'に', 'さくぶん', 'を', '見て=みて<見る', 'もらいました<もらう')],
    [f('Vou deixar pronta a preparação de amanhã.', 'あした', 'の', 'じゅんび', 'を', 'して<する', 'おきます<おく')],
  ],
  'a2-04': [
    [f('Consigo ler hiragana.', 'ひらがな', 'が', '読めます=よめます<読む'), f('Consigo escrever katakana.', 'カタカナ', 'が', '書けます=かけます<書く'), f('Consigo falar um pouco de japonês.', '少し', '日本語', 'が', '話せます=はなせます<話す'), f('Consigo usar hashi.', 'はし', 'が', 'つかえます<つかう')],
    [f('Com licença, não sei onde fazer fila.', 'すみません', '、', 'どこ', 'に', 'ならぶ', 'か', '分かりません=わかりません<分かる'), f('Me diga se precisa de carimbo, por favor.', 'はんこ', 'が', 'いる', 'かどうか', 'おしえて<おしえる', 'ください')],
  ],
  'a2-05': [
    [f('Quando chegar ao Japão, ligo para a família.', '日本', 'に', '着いたら=ついたら<着く', '、', 'かぞく', 'に', '電話', 'を', 'します'), f('Se tiver dinheiro, quero viajar.', 'お金', 'が', 'あったら<あります', '、', '旅行したい=りょこうしたい<旅行する', 'です')],
    [f('Se for lembrancinha do Japão, doce é uma boa.', '日本', 'の', 'おみやげ', 'なら', '、', 'おかし', 'が', 'いい', 'です', 'よ')],
  ],
  'a2-06': [
    [f('O guarda-chuva foi caro e mesmo assim quebrou logo.', 'この', 'かさ', 'は', '高かった=たかかった<高い', 'のに', '、', 'すぐに', 'こわれました<こわれる'), f('Como o tamanho era outro, devolvi na loja.', 'サイズ', 'が', 'ちがった<ちがう', 'ので', '、', '店', 'に', 'かえしました<かえす')],
    [f('Com licença, o tamanho desta camisa é outro.', 'すみません', '、', 'この', 'シャツ', 'は', 'サイズ', 'が', 'ちがう', 'んです'), f('Queria trocar.', 'こうかんしたい<こうかんする', 'んです', 'が')],
  ],
  'a2-07': [
    [f('Decidi ir ao Japão no ano que vem.', '来年', '日本', 'へ', '行く', 'こと', 'に', 'しました<する'), f('Ficou decidido que vou trabalhar numa empresa nova.', '新しい', '会社', 'で', '働く', 'こと', 'に', 'なりました')],
    [f('Estudo japonês para trabalhar no Japão.', '日本', 'で', '働く', 'ため', 'に', '、', '日本語', 'を', 'べんきょうして<べんきょうする', 'います'), f('Para não esquecer, escrevo no caderno todo dia.', 'わすれない<わすれる', 'ように', '、', '毎日', 'ノート', 'に', '書きます=かきます<書く')],
    [f('Com licença, pode me emprestar a caneta? (a um colega)', 'すみません', '、', 'ペン', 'を', '貸して=かして<貸す', 'くれません<くれる', 'か', '？'), f('Com licença, pode dizer mais uma vez? (a alguém na rua)', 'すみません', '、', 'もう一度', '言って=いって<言う', 'もらえます<もらう', 'か', '？')],
  ],
  'a2-08': [
    [f('Meu ponto forte é ser cuidadoso.', 'ちょうしょ', 'は', 'ていねいな<ていねい', 'せいかく', 'です'), f('Meu passatempo é cozinhar.', 'しゅみ', 'は', 'りょうり', 'です'), f('Ponto fraco: o japonês ainda é fraco, mas estudo todo dia.', '日本語', 'は', 'まだ', '下手', 'です', 'が', '、', '毎日', 'べんきょうして<べんきょうする', 'います')],
    [f('O professor vem amanhã.', '先生', 'は', '明日', 'いらっしゃいます<いらっしゃる'), f('O que o professor disse?', '先生', 'は', '何', 'と', 'おっしゃいました<おっしゃる', 'か', '？'), f('Sirva-se, por favor.', 'どうぞ', 'めしあがって<めしあがる', 'ください')],
  ],
  'a2-09': [
    [f('Muito prazer.', 'はじめまして'), f('Eu me chamo Rafael.', 'ラファエル', 'と', 'もうします<もうす'), f('A partir de hoje, conto com vocês.', '今日', 'から', 'おせわになります')],
    [f('Esqueci a carteira sem querer.', 'さいふ', 'を', 'わすれて<わすれる', 'しまいました<しまう')],
  ],
  'a2-10': [
    [f('Em casa é preciso tirar o sapato.', 'うち', 'で', 'は', 'くつ', 'を', 'ぬがなければなりません<ぬぐ'), f('No domingo não precisa acordar cedo.', '日曜日', 'は', '早く=はやく<早い', '起きなくても=おきなくても<起きる', 'いい', 'です'), f('Não pode lavar roupa tarde da noite.', 'よる', 'おそく<おそい', 'せんたく', 'を', 'しては<する', 'いけません')],
    [f('Minha mãe me fazia comer verdura.', '母', 'は', 'わたし', 'に', 'やさい', 'を', '食べさせました=たべさせました<食べる')],
  ],
  'a2-11': [
    [f('Estou com dor de garganta desde ontem.', 'きのう', 'から', 'のど', 'が', 'いたい', 'んです'), f('Pode ser resfriado.', 'かぜ', 'かもしれません')],
    [f('Dizem que amanhã chove.', '明日', 'は', '雨', 'が', 'ふる', 'そうです')],
  ],
  'a2-12': [
    [f('Primeiro, fervo água na panela.', 'まず', 'なべ', 'で', 'ゆ', 'を', 'わかします<わかす'), f('Corto a verdura.', '野菜', 'を', '切ります=きります<切る'), f('Quando a água ferver, ponho a verdura.', 'ゆ', 'が', 'わいたら<わく', '、', '野菜', 'を', '入れます=いれます<入れる'), f('Depois, coloco sal.', 'それから', 'しお', 'を', '入れます=いれます<入れる')],
    [f('Estudo ouvindo música.', 'おんがく', 'を', '聞きながら=ききながら<聞く', '、', 'べんきょうします<べんきょうする')],
  ],
  'a2-13': [
    [f('No domingo vi filme, fiz compras e tal.', '日曜日', 'は', '映画', 'を', '見たり=みたり<見る', '、', '買い物', 'を', 'したり<する', 'しました<する')],
    [f('Não quer tomar um chá ou algo assim?', 'お茶', 'でも', '飲みません=のみません<飲む', 'か', '？')],
  ],
  'a2-14': [
    [f('Passei a conseguir ler livros simples.', 'かんたんな<かんたん', '本', 'が', '読める=よめる<読む', 'ように', 'なりました'), f('Passei a conseguir telefonar em japonês.', '日本語', 'で', '電話', 'が', 'できる', 'ように', 'なりました')],
    [f('Procuro estudar um pouco de japonês todo dia.', '毎日', '少し', '日本語', 'を', '勉強する', 'ように', 'しています'), f('Procuro decorar palavras antes de dormir.', 'ねる', 'まえに', 'ことば', 'を', 'おぼえる', 'ように', 'しています')],
  ],
  'a2-15': [
    [f('Minha família é meu pai, minha mãe e meu irmão.', 'わたし', 'の', '家族', 'は', '父', 'と', '母', 'と', '兄', 'です'), f('O irmão do meu amigo é professor.', '友だち', 'の', 'お兄さん', 'は', '先生', 'です')],
    [f('Levei bronca do professor.', '先生', 'に', 'しかられました<しかる'), f('Fui elogiado pela minha mãe.', '母', 'に', 'ほめられました<ほめる')],
  ],
  'a2-16': [
    [f('Saindo da estação, tem uma loja de conveniência à direita.', '駅', 'を', '出る', 'と', '、', '右', 'に', 'コンビニ', 'が', 'あります'), f('Quando atravessar a rua, olhe para a direita e a esquerda.', '道', 'を', 'わたる', 'とき', 'は', '、', '右', 'と', '左', 'を', '見て=みて<見る', 'ください')],
    [f('Até sexta entrego o relatório.', '金曜日', 'までに', 'レポート', 'を', '出します=だします<出す'), f('Até amanhã devolvo o livro.', '明日', 'までに', '本', 'を', 'かえします<かえす')],
  ],
  'a2-17': [
    [f('Gosto mais da primavera.', 'わたし', 'は', '春', 'が', '一番', '好き', 'です'), f('Na primavera fica quente.', '春', 'は', 'あたたかく<あたたかい', 'なります<なる'), f('Quando as cerejeiras florirem, faço hanami.', 'さくら', 'が', 'さいたら<さく', '、', '花見', 'を', 'します'), f('Como a marmita com os amigos debaixo das cerejeiras.', '友だち', 'と', 'さくら', 'の', '下', 'で', 'おべんとう', 'を', '食べます=たべます<食べる')],
    [f('Agora estou fazendo a lição.', '今', 'しゅくだい', 'を', 'して<する', 'いる', 'ところ', 'です'), f('Acabei de almoçar.', '今', '昼ご飯', 'を', '食べた=たべた<食べる', 'ところ', 'です')],
  ],
  'a2-18': [
    [f('Segundo o noticiário, amanhã chove.', 'ニュース', 'によると', '、', '明日', 'は', '雨', 'だ', 'そうです'), f('O professor disse que amanhã tem prova.', '先生', 'は', '明日', 'テスト', 'が', 'ある<あります', 'と', '言っていました=いっていました<言う')],
    [f('O Brasil é maior que o Japão.', 'ブラジル', 'は', '日本', 'より', '大きい', 'です'), f('O verão do Japão não é tão quente quanto o do Brasil.', '日本', 'の', '夏', 'は', 'ブラジル', 'ほど', 'あつく<あつい', 'ありません<あります'), f('O inverno do Brasil não é tão frio quanto o do Japão.', 'ブラジル', 'の', '冬', 'は', '日本', 'ほど', 'さむく<さむい', 'ありません<あります')],
  ],
  'a2-19': [
    [f('Devia ter estudado mais.', 'もっと', '勉強すれば=べんきょうすれば<勉強する', 'よかった<いい', 'です'), f('Devia ter levado guarda-chuva.', 'かさ', 'を', '持っていけば=もっていけば<持っていく', 'よかった<いい', 'です')],
    [f('Que tal estudar japonês?', '日本語', 'を', '勉強したら=べんきょうしたら<勉強する', 'どう', 'です', 'か', '？'), f('Que tal morar perto da estação?', '駅', 'の', '近く', 'に', '住んだら=すんだら<住む', 'どう', 'です', 'か', '？')],
  ],
};
