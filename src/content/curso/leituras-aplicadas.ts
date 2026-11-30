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
};
