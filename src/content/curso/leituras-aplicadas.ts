/**
 * Leitura aplicada do A2 (auditoria de 29/11/2026): um texto da vida real por unidade (aviso, cartaz,
 * e-mail do 店長, folheto da prefeitura), de 150 a 300 caracteres, com 2 ou 3 perguntas de
 * compreensão em português. Só com o que já foi ensinado até a unidade
 * (tests/curso-partes-novas.test.ts confere peça por peça e o tamanho).
 */
import type { ExemploLinha } from './exemplos';

export interface PerguntaDaLeitura {
  pt: string;
  certa: string;
  erradas: readonly [string, string];
}

export interface LeituraAplicadaLinhas {
  /** O tipo do texto, como aparece no alto: "Aviso do prédio", "E-mail do gerente". */
  tipo: string;
  titulo: string;
  /** As linhas do texto; cada uma é uma frase em peças. */
  frases: readonly ExemploLinha[];
  perguntas: readonly PerguntaDaLeitura[];
}

export const LEITURAS_APLICADAS: Readonly<Record<string, LeituraAplicadaLinhas>> = {
  'a2-01': {
    tipo: 'Programa da excursão',
    titulo: 'Viagem para a ilha',
    frases: [
      { pecas: ['しま', 'へ', 'の', '旅行', 'の', '計画', 'です'], pt: 'Este é o plano da viagem para a ilha.' },
      { pecas: ['八月=はちがつ<八', 'の', '三日', 'に', '出発します=しゅっぱつします<出発する'], pt: 'Saímos no dia 3 de agosto.' },
      { pecas: ['九時', 'に', '空港', 'に', '着いて=ついて<着く', 'ください'], pt: 'Cheguem ao aeroporto às nove.' },
      { pecas: ['パスポート', 'を', 'わすれないで<わすれる', 'ください'], pt: 'Não esqueçam o passaporte.' },
      { pecas: ['しま', 'に', '着いて=ついて<着く', 'から', '、', 'りょかん', 'へ', '行きます=いきます<行く'], pt: 'Depois de chegar à ilha, vamos para a pousada.' },
      { pecas: ['四日', 'は', 'かいがん', 'を', 'けんぶつする', 'よてい', 'です'], pt: 'No dia 4, está programado conhecer o litoral.' },
      { pecas: ['みずうみ', 'に', 'も', '行く', 'つもり', 'です'], pt: 'Também pretendemos ir ao lago.' },
      { pecas: ['五日', 'の', '午後', 'に', '港', 'から', 'かえります<かえる'], pt: 'Na tarde do dia 5, voltamos pelo porto.' },
      { pecas: ['おみやげ', 'は', '港', 'で', 'かいましょう<かう'], pt: 'Vamos comprar as lembrancinhas no porto.' },
      { pecas: ['よく', 'じゅんびして<じゅんびする', '、', 'たのしみましょう<たのしむ'], pt: 'Preparem-se bem e vamos aproveitar.' },
    ],
    perguntas: [
      { pt: 'A que horas é preciso chegar ao aeroporto?', certa: 'Às nove.', erradas: ['Às três.', 'À tarde.'] },
      { pt: 'O que está programado para o dia 4?', certa: 'Conhecer o litoral.', erradas: ['Voltar pelo porto.', 'Ir ao aeroporto.'] },
      { pt: 'Onde se compram as lembrancinhas?', certa: 'No porto.', erradas: ['No aeroporto.', 'Na pousada.'] },
    ],
  },
  'a2-02': {
    tipo: 'Anúncio da imobiliária',
    titulo: 'Apartamento perto da estação',
    frases: [
      { pecas: ['駅前', 'の', 'マンション', 'です'], pt: 'Prédio em frente à estação.' },
      { pecas: ['駅', 'から', 'あるいて<あるく', '三分=さんぷん<三', 'です'], pt: 'Fica a três minutos a pé da estação.' },
      { pecas: ['ひあたり', 'が', 'よくて<いい', '、', 'へや', 'は', '明るい', 'です'], pt: 'Bate bastante sol e o quarto é claro.' },
      { pecas: ['近く', 'に', 'コンビニ', 'も', 'ぎんこう', 'も', 'あります'], pt: 'Perto tem konbini e banco.' },
      { pecas: ['やちん', 'は', '一か月', '七万円=ななまんえん<一万', 'です'], pt: 'O aluguel é setenta mil ienes por mês.' },
      { pecas: ['しききん', 'は', '七万円=ななまんえん<一万', 'で', '、', 'れいきん', 'は', 'ありません<あります'], pt: 'A caução é setenta mil, e não tem luvas.' },
      { pecas: ['でんきだい', 'と', 'ガス', 'は', 'やちん', 'に', '入って=はいって<入る', 'いません<います'], pt: 'Luz e gás não estão incluídos no aluguel.' },
      { pecas: ['ペット', 'は', 'だめ', 'です'], pt: 'Não pode ter bicho de estimação.' },
      { pecas: ['けいやく', 'は', '二年=にねん<一年', 'です'], pt: 'O contrato é de dois anos.' },
      { pecas: ['へや', 'を', '見たい=みたい<見る', '人', 'は', 'ふどうさんや', 'に', '電話', 'を', 'して<する', 'ください'], pt: 'Quem quiser ver o apartamento, ligue para a imobiliária.' },
    ],
    perguntas: [
      { pt: 'Quanto tempo a pé até a estação?', certa: 'Três minutos.', erradas: ['Sete minutos.', 'Dez minutos.'] },
      { pt: 'O que não está incluído no aluguel?', certa: 'Luz e gás.', erradas: ['A caução.', 'A sacada.'] },
      { pt: 'Pode ter bicho de estimação?', certa: 'Não.', erradas: ['Sim.', 'Só gato.'] },
    ],
  },
  'a2-03': {
    tipo: 'Aviso do prédio',
    titulo: 'Como pôr o lixo',
    frases: [
      { pecas: ['ごみ', 'は', 'あさ', '八時=はちじ<八', 'まで', 'に', '出して=だして<出す', 'ください'], pt: 'Ponham o lixo até as oito da manhã.' },
      { pecas: ['ガラス', 'は', '水曜日', 'に', '出して=だして<出す', 'ください'], pt: 'Vidro, na quarta-feira.' },
      { pecas: ['われた<われる', 'ガラス', 'は', 'はこ', 'に', 'いれて<いれる', 'ください'], pt: 'Vidro quebrado vai numa caixa.' },
      { pecas: ['ダンボール', 'は', '小さく=ちいさく<小さい', 'して<する', '、', '金曜日', 'に', '出して=だして<出す', 'ください'], pt: 'Caixas de papelão: dobrem e ponham na sexta.' },
      { pecas: ['かぐ', 'や', 'せんたくき', 'は', 'そだいごみ', 'です'], pt: 'Móveis e máquinas de lavar são lixo grande.' },
      { pecas: ['そだいごみ', 'は', '電話', 'で', 'よやくして<よやくする', 'ください'], pt: 'Para o lixo grande, reservem por telefone.' },
      { pecas: ['よる', 'は', 'さわがないで<さわぐ', 'ください'], pt: 'À noite, não façam barulho.' },
      { pecas: ['となり', 'の', 'へや', 'まで', '聞こえます=きこえます<聞こえる'], pt: 'Dá para ouvir até no apartamento do lado.' },
      { pecas: ['いつも', 'ありがとうございます'], pt: 'Obrigado pela colaboração de sempre.' },
    ],
    perguntas: [
      { pt: 'Até que horas se põe o lixo?', certa: 'Até as oito da manhã.', erradas: ['Até as oito da noite.', 'Até o meio-dia.'] },
      { pt: 'O que fazer com uma máquina de lavar velha?', certa: 'Reservar o lixo grande por telefone.', erradas: ['Pôr numa caixa.', 'Pôr na quarta-feira.'] },
    ],
  },
  'a2-04': {
    tipo: 'Folheto da prefeitura',
    titulo: 'Mudou de endereço?',
    frases: [
      { pecas: ['ひっこした<ひっこす', '人', 'へ'], pt: 'Para quem se mudou.' },
      { pecas: ['ひっこして<ひっこす', 'から', '十四日=じゅうよっか<四日', 'いない', 'に', 'くやくしょ', 'へ', '来て=きて<来る', 'ください'], pt: 'Venham à prefeitura em até 14 dias depois da mudança.' },
      { pecas: ['まどぐち', 'で', 'じゅうしょ', 'の', 'とどけ', 'を', '出して=だして<出す', 'ください'], pt: 'Entreguem o registro de endereço no guichê.' },
      { pecas: ['ざいりゅうカード', 'と', 'パスポート', 'が', 'ひつよう', 'です'], pt: 'São necessários o cartão de residente e o passaporte.' },
      { pecas: ['子ども', 'の', 'とどけ', 'も', 'いっしょに', '出せます=だせます<出す'], pt: 'Dá para entregar junto o registro dos filhos.' },
      { pecas: ['しょるい', 'は', '日本語', 'か', 'えいご', 'で', '書いて=かいて<書く', 'ください'], pt: 'Preencham os documentos em japonês ou em inglês.' },
      { pecas: ['分からない=わからない<分かる', 'こと', 'は', 'こうむいん', 'に', '聞いて=きいて<聞く', 'ください'], pt: 'O que não entenderem, perguntem ao funcionário.' },
      { pecas: ['まどぐち', 'は', '午前', '九時', 'から', '午後', '五時=ごじ<五', 'まで', 'です'], pt: 'O guichê abre das nove da manhã às cinco da tarde.' },
      { pecas: ['土曜日', 'と', '日曜日', 'は', '休み', 'です'], pt: 'Sábado e domingo é fechado.' },
    ],
    perguntas: [
      { pt: 'Em quanto tempo é preciso fazer o registro?', certa: 'Em até 14 dias.', erradas: ['Em até 4 dias.', 'Em até um mês.'] },
      { pt: 'O que é preciso levar?', certa: 'O cartão de residente e o passaporte.', erradas: ['Só o carimbo.', 'Uma foto.'] },
      { pt: 'O guichê abre no sábado?', certa: 'Não.', erradas: ['Sim, de manhã.', 'Sim, até as cinco.'] },
    ],
  },
  'a2-05': {
    tipo: 'Aviso do banco',
    titulo: 'A taxa de depósito vai mudar',
    frases: [
      { pecas: ['四月', 'から', 'てすうりょう', 'が', '高く=たかく<高い', 'なります<なる'], pt: 'A partir de abril, a taxa fica mais cara.' },
      { pecas: ['別', 'の', '銀行', 'に', 'ふりこむ', 'ばあい', 'は', '五百円=ごひゃくえん<百', 'です'], pt: 'Para depositar em outro banco, são 500 ienes.' },
      { pecas: ['この', '銀行', 'の', 'こうざ', 'なら', '、', '百円', 'です'], pt: 'Se for conta deste banco, são 100 ienes.' },
      { pecas: ['インターネット', 'で', 'ふりこめば<ふりこむ', '、', 'てすうりょう', 'は', '安く=やすく<安い', 'なります<なる'], pt: 'Depositando pela internet, a taxa fica mais barata.' },
      { pecas: ['キャッシュカード', 'が', 'こわれたら<こわれる', '、', 'まどぐち', 'へ', '来て=きて<来る', 'ください'], pt: 'Se o cartão do banco quebrar, venha ao guichê.' },
      { pecas: ['あんしょうばんごう', 'は', 'だれ', 'に', 'も', 'おしえないで<おしえる', 'ください'], pt: 'Não conte a senha para ninguém.' },
      { pecas: ['まどぐち', 'は', '午後', '三時=さんじ<三', 'まで', 'です'], pt: 'O guichê fica aberto até as três da tarde.' },
      { pecas: ['もし', '分からない=わからない<分かる', 'こと', 'が', 'あれば<あります', '、', '電話', 'を', 'して<する', 'ください'], pt: 'Se tiver alguma dúvida, ligue.' },
    ],
    perguntas: [
      { pt: 'Quanto custa depositar em outro banco?', certa: '500 ienes.', erradas: ['100 ienes.', 'Nada.'] },
      { pt: 'Como a taxa fica mais barata?', certa: 'Depositando pela internet.', erradas: ['Indo ao guichê.', 'Depois das três.'] },
    ],
  },
  'a2-06': {
    tipo: 'Cartaz da loja',
    titulo: 'Liquidação da semana',
    frases: [
      { pecas: ['今週', 'は', 'セール', 'です'], pt: 'Esta semana tem liquidação.' },
      { pecas: ['洋服', 'は', 'ぜんぶ', 'わりびき', 'です'], pt: 'Todas as roupas estão com desconto.' },
      { pecas: ['古い', 'ポイントカード', 'も', '使えます=つかえます<使う'], pt: 'O cartão de pontos antigo também vale.' },
      { pecas: ['三千円=さんぜんえん<千', '以上', '買う', 'と', '、', 'プレゼント', 'が', 'あります'], pt: 'Comprando mais de três mil ienes, você ganha um presente.' },
      { pecas: ['セール', 'の', '品物', 'は', 'へんぴん', 'できません<できる'], pt: 'Mercadoria da liquidação não pode ser devolvida.' },
      { pecas: ['でも', '、', 'サイズ', 'の', 'こうかん', 'は', 'できます<できる'], pt: 'Mas a troca de tamanho pode.' },
      { pecas: ['こうかん', 'に', 'は', 'レシート', 'が', 'ひつよう', 'です'], pt: 'Para trocar, precisa da nota fiscal.' },
      { pecas: ['小さい', 'サイズ', 'は', '少し', 'しか', 'ありません<あります'], pt: 'Tem poucos tamanhos pequenos.' },
      { pecas: ['レジ', 'で', 'ポイントカード', 'を', '見せて=みせて<見せる', 'ください'], pt: 'No caixa, mostre o cartão de pontos.' },
      { pecas: ['セール', 'は', '日曜日', 'まで', 'です'], pt: 'A liquidação vai até domingo.' },
    ],
    perguntas: [
      { pt: 'O que acontece se comprar mais de três mil ienes?', certa: 'Ganha um presente.', erradas: ['Paga sem imposto.', 'Ganha um cartão de pontos.'] },
      { pt: 'Dá para devolver uma peça da liquidação?', certa: 'Não, só trocar o tamanho.', erradas: ['Sim, com a nota fiscal.', 'Sim, até domingo.'] },
    ],
  },
  'a2-07': {
    tipo: 'Anúncio de vaga',
    titulo: 'Procuramos funcionário',
    frases: [
      { pecas: ['アルバイト', 'ぼしゅう'], pt: 'Procuramos funcionário de meio período.' },
      { pecas: ['工場', 'の', '作業', 'です'], pt: 'O trabalho é numa fábrica.' },
      { pecas: ['じきゅう', 'は', '千二百円=せんにひゃくえん<千', 'です'], pt: 'O pagamento é 1.200 ienes por hora.' },
      { pecas: ['しんや', 'は', '千五百円=せんごひゃくえん<千', 'に', 'なります<なる'], pt: 'De madrugada, passa a 1.500.' },
      { pecas: ['シフト', 'は', '一週間', 'に', '三日', 'から', 'です'], pt: 'Turnos a partir de três dias por semana.' },
      { pecas: ['日本語', 'が', '少し', 'できれば<できる', '、', 'だいじょうぶ', 'です'], pt: 'Sabendo um pouco de japonês, tudo bem.' },
      { pecas: ['けいけん', 'が', 'なくても<あります', 'いい', 'です'], pt: 'Não precisa ter experiência.' },
      { pecas: ['こうつうひ', 'も', '出ます=でます<出る'], pt: 'A ajuda de transporte também é paga.' },
      { pecas: ['食堂', 'で', 'ひるごはん', 'を', '安く=やすく<安い', '食べられます=たべられます<食べる'], pt: 'Dá para almoçar barato no refeitório.' },
      { pecas: ['めんせつ', 'に', 'は', 'りれきしょ', 'を', '持ってきて=もってきて<持ってくる', 'ください'], pt: 'Para a entrevista, traga o currículo.' },
      { pecas: ['れんらく', 'は', '店長', 'の', 'やまだ', 'まで'], pt: 'Contato: com a gerente, Yamada.' },
    ],
    perguntas: [
      { pt: 'Quanto se ganha por hora de madrugada?', certa: '1.500 ienes.', erradas: ['1.200 ienes.', '1.000 ienes.'] },
      { pt: 'Precisa ter experiência?', certa: 'Não.', erradas: ['Sim, de três anos.', 'Só para a madrugada.'] },
      { pt: 'O que levar à entrevista?', certa: 'O currículo.', erradas: ['Uma foto.', 'O passe de trem.'] },
    ],
  },
  'a2-08': {
    tipo: 'E-mail da empresa',
    titulo: 'Sobre a entrevista',
    frases: [
      { pecas: ['ラファエル', 'さん', 'へ'], pt: 'Para o Rafael.' },
      { pecas: ['めんせつ', 'は', '十日', 'の', '午後', '二時=にじ<二', 'です'], pt: 'A entrevista é no dia 10, às duas da tarde.' },
      { pecas: ['ぶちょう', 'の', 'やまだ', 'が', 'お会いします=おあいします<会う'], pt: 'Quem vai recebê-lo é a chefe de departamento, Yamada.' },
      { pecas: ['りれきしょ', 'を', '持ってきて=もってきて<持ってくる', 'いただけません<いただく', 'か'], pt: 'Poderia trazer o currículo?' },
      { pecas: ['会社', 'に', '着いたら=ついたら<着く', '、', '電話', 'を', 'して<する', 'ください'], pt: 'Ao chegar à empresa, ligue, por favor.' },
      { pecas: ['会社', 'は', '駅', 'から', 'あるいて<あるく', '五分', 'です'], pt: 'A empresa fica a cinco minutos a pé da estação.' },
      { pecas: ['ぶちょう', 'は', 'えいご', 'も', '話せます=はなせます<話す'], pt: 'A chefe também fala inglês.' },
      { pecas: ['めんせつ', 'は', '日本語', 'で', 'いたします<いたす'], pt: 'A entrevista será feita em japonês.' },
      { pecas: ['めんせつ', 'は', '三十分=さんじゅっぷん<三', 'です'], pt: 'A entrevista dura trinta minutos.' },
      { pecas: ['質問', 'が', 'あれば<あります', '、', '電話', 'を', 'ください'], pt: 'Se tiver perguntas, ligue.' },
      { pecas: ['よろしくおねがいします'], pt: 'Conto com o senhor.' },
    ],
    perguntas: [
      { pt: 'Quando é a entrevista?', certa: 'Dia 10, às duas da tarde.', erradas: ['Dia 2, às dez.', 'Dia 10, de manhã.'] },
      { pt: 'O que fazer ao chegar à empresa?', certa: 'Ligar.', erradas: ['Mandar uma carta.', 'Esperar na porta.'] },
    ],
  },
  'a2-09': {
    tipo: 'Bilhete da colega',
    titulo: 'Para amanhã',
    frases: [
      { pecas: ['ラファエル', 'さん', 'へ'], pt: 'Para o Rafael.' },
      { pecas: ['きょう', 'は', 'たいへん', 'でした', 'ね'], pt: 'Hoje foi puxado, né.' },
      { pecas: ['あした', 'は', 'かいぎ', 'が', '八時=はちじ<八', 'に', '始まります=はじまります<始まる'], pt: 'Amanhã a reunião começa às oito.' },
      { pecas: ['いつも', 'より', '早く=はやく<早い', '来て=きて<来る', 'ください'], pt: 'Venha mais cedo que o normal.' },
      { pecas: ['ねぼう', 'しない<する', 'ように', '、', '早く=はやく<早い', 'ねて<ねる', 'ください'], pt: 'Para não perder a hora, durma cedo.' },
      { pecas: ['かいぎしつ', 'の', 'かぎ', 'は', 'わたし', 'が', '持って=もって<持つ', 'います'], pt: 'A chave da sala de reunião está comigo.' },
      { pecas: ['かいぎ', 'の', 'まえに', '、', 'パソコン', 'を', 'チェックして<チェックする', 'おいて<おく', 'ください'], pt: 'Antes da reunião, deixe o computador conferido.' },
      { pecas: ['きょう', 'の', 'ミス', 'は', 'だいじょうぶ', 'です', 'よ'], pt: 'O erro de hoje não foi nada.' },
      { pecas: ['わたし', 'も', 'よく', 'しっぱいして<しっぱいする', 'しまいました<しまう'], pt: 'Eu também errei muito.' },
      { pecas: ['やまだ', 'より'], pt: 'Da Yamada.' },
    ],
    perguntas: [
      { pt: 'A que horas começa a reunião amanhã?', certa: 'Às oito.', erradas: ['Às nove.', 'Às dez.'] },
      { pt: 'O que o Rafael deve fazer antes da reunião?', certa: 'Conferir o computador.', erradas: ['Buscar a chave.', 'Mandar um e-mail.'] },
    ],
  },
  'a2-10': {
    tipo: 'Cartaz da fábrica',
    titulo: 'Regras da fábrica',
    frases: [
      { pecas: ['工場', 'の', 'きそく'], pt: 'Regras da fábrica.' },
      { pecas: ['あさ', '八時=はちじ<八', 'まで', 'に', 'せいふく', 'を', 'きて<きる', 'ください'], pt: 'Vista o uniforme até as oito da manhã.' },
      { pecas: ['工場', 'の', '中', 'は', 'きんえん', 'です'], pt: 'Dentro da fábrica é proibido fumar.' },
      { pecas: ['てぶくろ', 'と', 'マスク', 'を', 'かならず', 'しなければ<する', 'なりません<なる'], pt: 'É obrigatório usar luvas e máscara.' },
      { pecas: ['きかい', 'が', '止まったら=とまったら<止まる', '、', 'ぜったいに', 'さわらないで<さわる', 'ください'], pt: 'Se a máquina parar, não toque nela de jeito nenhum.' },
      { pecas: ['あの', 'へや', 'は', 'きけん', 'です', 'から', '、', '入らないで=はいらないで<入る', 'ください'], pt: 'Aquela sala é perigosa: não entre.' },
      { pecas: ['ミス', 'を', 'したら<する', '、', 'かならず', 'ほうこくして<ほうこくする', 'ください'], pt: 'Se errar, avise sempre.' },
      { pecas: ['休む', 'ばあい', 'は', 'かならず', 'れんらくして<れんらくする', 'ください'], pt: 'Se for faltar, avise sem falta.' },
      { pecas: ['土曜日', 'は', '来なくても=こなくても<来る', 'いい', 'です'], pt: 'No sábado não precisa vir.' },
    ],
    perguntas: [
      { pt: 'O que é obrigatório usar?', certa: 'Luvas e máscara.', erradas: ['Só o uniforme.', 'Boné e luvas.'] },
      { pt: 'O que fazer se errar?', certa: 'Avisar.', erradas: ['Parar a máquina.', 'Ir para casa.'] },
      { pt: 'Precisa vir no sábado?', certa: 'Não.', erradas: ['Sim, de manhã.', 'Só se avisar.'] },
    ],
  },
};
