/**
 * Perguntas de compreensão da leitura do simulado (prova.ts): duas por texto da leitura graduada
 * (quem, onde, por quê, o quê), escritas à mão, em português, só sobre o que o texto conta. `apoio`
 * é a frase do texto que responde (vai no gabarito). Texto sem perguntas aqui cai na pergunta
 * antiga, "qual destas frases o texto diz".
 */
export interface PerguntaDeCompreensao {
  pergunta: string;
  certa: string;
  erradas: readonly [string, string, string];
  apoio: number;
}

export const COMPREENSAO: Readonly<Record<string, readonly PerguntaDeCompreensao[]>> = {
  'a1-01': [
    { pergunta: 'De onde o Rafael é?', certa: 'Do Brasil', erradas: ['Do Japão', 'Do Peru', 'Da China'], apoio: 2 },
    { pergunta: 'O que o Rafael é?', certa: 'Estudante de intercâmbio', erradas: ['Professor', 'Funcionário de empresa', 'Médico'], apoio: 3 },
  ],
  'a1-02': [
    { pergunta: 'O que o senhor Tanaka faz?', certa: 'É professor de japonês', erradas: ['É estudante', 'É médico', 'É funcionário'], apoio: 0 },
    { pergunta: 'Quantos anos tem a Yamada?', certa: 'Dezenove', erradas: ['Vinte', 'Cinquenta', 'Nove'], apoio: 2 },
  ],
  'a1-03': [
    { pergunta: 'Que dia é hoje?', certa: 'Segunda-feira', erradas: ['Terça-feira', 'Domingo', 'Quarta-feira'], apoio: 1 },
    { pergunta: 'Que horas são agora?', certa: 'Nove da manhã', erradas: ['Uma da tarde', 'Quatro da tarde', 'Nove da noite'], apoio: 2 },
  ],
  'a1-04': [
    { pergunta: 'Quanto custa o onigiri?', certa: 'Cem ienes', erradas: ['Mil ienes', 'Três mil ienes', 'Quinhentos ienes'], apoio: 0 },
    { pergunta: 'O que custa o mesmo que o onigiri?', certa: 'A água', erradas: ['A sacola', 'O pão', 'O chá'], apoio: 2 },
  ],
  'a1-05': [
    { pergunta: 'Do que a pessoa não gosta?', certa: 'De café', erradas: ['De fruta', 'De carne', 'De peixe'], apoio: 3 },
    { pergunta: 'O que a pessoa come todo dia?', certa: 'Fruta', erradas: ['Carne', 'Pão', 'Arroz'], apoio: 1 },
  ],
  'a1-06': [
    { pergunta: 'A que horas a pessoa acorda?', certa: 'Às sete', erradas: ['Às nove', 'Às cinco', 'Às onze'], apoio: 0 },
    { pergunta: 'O que a pessoa faz à noite em casa?', certa: 'Lê livros', erradas: ['Trabalha no computador', 'Vê televisão', 'Estuda japonês'], apoio: 2 },
  ],
  'a1-07': [
    { pergunta: 'Como a pessoa vai à casa do Tanaka?', certa: 'De metrô', erradas: ['De ônibus', 'De carro', 'A pé'], apoio: 1 },
    { pergunta: 'Onde o Tanaka espera?', certa: 'Na saída norte', erradas: ['Na saída oeste', 'Na saída sul', 'Na frente da konbini'], apoio: 2 },
  ],
  'a1-08': [
    { pergunta: 'O que fica ao lado da konbini?', certa: 'A estação', erradas: ['A casa', 'O parque', 'A escola'], apoio: 1 },
    { pergunta: 'Onde o gato sempre está?', certa: 'Em cima da mesa', erradas: ['Embaixo da mesa', 'Na konbini', 'Ao lado da janela'], apoio: 3 },
  ],
  'a1-09': [
    { pergunta: 'Quantas pessoas tem a família?', certa: 'Quatro', erradas: ['Três', 'Cinco', 'Duas'], apoio: 0 },
    { pergunta: 'O que a mãe faz?', certa: 'É professora de japonês', erradas: ['É funcionária', 'É estudante', 'É médica'], apoio: 2 },
  ],
  'a1-10': [
    { pergunta: 'Como é a casa?', certa: 'Pequena e muito velha', erradas: ['Grande e muito moderna', 'Pequena e nova', 'Grande e velha'], apoio: 1 },
    { pergunta: 'O que tem perto da casa?', certa: 'Uma estação grande', erradas: ['Uma konbini pequena', 'Um hospital', 'Um parque grande'], apoio: 3 },
  ],
  'a1-11': [
    { pergunta: 'O que a pessoa procura na loja?', certa: 'Um boné vermelho', erradas: ['Um boné preto', 'Uma camisa vermelha', 'Um sapato branco'], apoio: 0 },
    { pergunta: 'No fim, o que a pessoa faz?', certa: 'Leva o boné', erradas: ['Vai embora sem nada', 'Pede outra cor', 'Leva dois bonés'], apoio: 3 },
  ],
  'a1-12': [
    { pergunta: 'O que a pessoa convida para fazer?', certa: 'Jantar junto', erradas: ['Ver um filme', 'Ir ao Japão', 'Estudar junto'], apoio: 1 },
    { pergunta: 'Por que não dá no sábado?', certa: 'Está um pouco ocupado', erradas: ['Está doente', 'Vai ver um filme no cinema', 'Não gosta de jantar fora'], apoio: 2 },
  ],
  'a1-13': [
    { pergunta: 'Como o professor fala?', certa: 'Sempre devagar', erradas: ['Sempre rápido', 'Devagar só no começo', 'Bem baixo'], apoio: 0 },
    { pergunta: 'O que o professor pede para abrir?', certa: 'O livro', erradas: ['A janela', 'A porta', 'O caderno'], apoio: 1 },
  ],
  'a1-14': [
    { pergunta: 'Onde a pessoa mora?', certa: 'Perto da estação', erradas: ['Longe da estação', 'Perto da empresa', 'Perto da loja'], apoio: 1 },
    { pergunta: 'Onde a Yamada trabalha?', certa: 'Num restaurante, meio período', erradas: ['Numa loja, meio período', 'Numa empresa, o dia todo', 'Numa escola'], apoio: 2 },
  ],
  'a1-15': [
    { pergunta: 'O que é preciso tirar?', certa: 'Os sapatos', erradas: ['O casaco e o boné', 'A camisa', 'O relógio'], apoio: 2 },
    { pergunta: 'O que não pode fazer ali?', certa: 'Deixar lixo', erradas: ['Entrar no onsen', 'Tirar os sapatos', 'Falar ao telefone'], apoio: 3 },
  ],
  'a1-16': [
    { pergunta: 'Quando o amigo está livre?', certa: 'Amanhã', erradas: ['Hoje à noite', 'No domingo', 'Na semana que vem'], apoio: 0 },
    { pergunta: 'O que os dois vão fazer?', certa: 'Ver um filme', erradas: ['Jantar', 'Ir ao onsen', 'Estudar'], apoio: 2 },
  ],
  'a1-17': [
    { pergunta: 'O que a pessoa ainda não leu?', certa: 'Um livro japonês', erradas: ['Um livro em inglês', 'Um jornal do Brasil', 'Uma carta da mãe'], apoio: 4 },
    { pergunta: 'O que a pessoa quer fazer este ano?', certa: 'Ir à praia', erradas: ['Entrar num onsen', 'Estudar inglês', 'Mudar de casa'], apoio: 3 },
  ],
  'a1-18': [
    { pergunta: 'Desde quando dói a garganta?', certa: 'Desde ontem', erradas: ['Desde hoje', 'Faz uma semana', 'Desde domingo'], apoio: 0 },
    { pergunta: 'Onde a pessoa foi?', certa: 'Ao hospital', erradas: ['À escola', 'À farmácia, comprar remédio', 'À konbini perto de casa'], apoio: 2 },
  ],
  'a1-19': [
    { pergunta: 'Como deve ficar o tempo amanhã?', certa: 'Nublado', erradas: ['Ensolarado', 'Com chuva', 'Muito quente'], apoio: 1 },
    { pergunta: 'Qual estação a pessoa prefere?', certa: 'O verão', erradas: ['O inverno', 'A primavera', 'O outono'], apoio: 2 },
  ],
  'a2-01': [
    { pergunta: 'Para onde o Rafael pretende ir nas férias de verão?', certa: 'Para uma ilha', erradas: ['Para o exterior', 'Para Tóquio', 'Para um lago'], apoio: 0 },
    { pergunta: 'Em que mês o avião parte?', certa: 'Agosto', erradas: ['Janeiro', 'Setembro', 'Dezembro'], apoio: 2 },
  ],
  'a2-02': [
    { pergunta: 'Qual era o problema do apartamento espaçoso?', certa: 'Era longe demais da estação', erradas: ['O aluguel era caro demais para ele', 'Não tinha sacada', 'Era pequeno'], apoio: 1 },
    { pergunta: 'Com qual apartamento o Rafael ficou?', certa: 'O perto da estação', erradas: ['O espaçoso, longe da estação', 'Nenhum dos dois, por enquanto', 'Um terceiro, na frente da estação'], apoio: 5 },
  ],
  'a2-03': [
    { pergunta: 'O que o amigo fez?', certa: 'Carregou os móveis pesados', erradas: ['Arrumou as caixas', 'Deu doces ao vizinho da frente', 'Pintou a casa'], apoio: 1 },
    { pergunta: 'O que a pessoa deu ao vizinho?', certa: 'Doces', erradas: ['Flores', 'Uma caixa', 'Um livro'], apoio: 5 },
  ],
  'a2-04': [
    { pergunta: 'Onde o Rafael entregou o registro de endereço?', certa: 'No guichê da prefeitura', erradas: ['No banco', 'No guichê da polícia', 'Na imobiliária'], apoio: 1 },
    { pergunta: 'Como ele escreveu o sobrenome no formulário?', certa: 'Em katakana', erradas: ['Em hiragana', 'Em letras do alfabeto', 'Em kanji'], apoio: 3 },
  ],
  'a2-05': [
    { pergunta: 'Quando o cartão do banco chega?', certa: 'Em uma semana', erradas: ['Amanhã', 'Em um mês', 'Hoje'], apoio: 1 },
    { pergunta: 'Para quem o Rafael mandou uma carta?', certa: 'Para a mãe, no Brasil', erradas: ['Para o banco', 'Para um amigo', 'Para a irmã'], apoio: 4 },
  ],
  'a2-06': [
    { pergunta: 'Qual era o problema da camisa?', certa: 'Estava apertada', erradas: ['Estava rasgada', 'Era feia', 'Era cara'], apoio: 2 },
    { pergunta: 'Por que deu para trocar?', certa: 'Porque tinha o recibo', erradas: ['Porque o atendente era amigo', 'Porque a loja era perto', 'Porque ainda não tinha vestido'], apoio: 4 },
  ],
  'a2-07': [
    { pergunta: 'Onde tinha uma vaga?', certa: 'Na konbini em frente à estação', erradas: ['Na fábrica', 'Na padaria em frente à estação', 'Na loja de departamentos do centro'], apoio: 1 },
    { pergunta: 'O que o Rafael escreveu?', certa: 'O currículo', erradas: ['Uma carta para a mãe', 'Um aviso para o gerente', 'Um formulário do banco'], apoio: 6 },
  ],
  'a2-08': [
    { pergunta: 'Como era o gerente?', certa: 'Uma pessoa gentil', erradas: ['Uma pessoa brava', 'Uma pessoa séria', 'Uma pessoa calada'], apoio: 1 },
    { pergunta: 'Qual é o ponto fraco do Rafael?', certa: 'O keigo', erradas: ['A pronúncia', 'O kanji', 'Os hobbies'], apoio: 5 },
  ],
  'a2-09': [
    { pergunta: 'Quem ensinou o serviço ao Rafael?', certa: 'Uma veterana', erradas: ['O gerente', 'Um cliente', 'Um novato'], apoio: 3 },
    { pergunta: 'O que o Rafael deixou cair?', certa: 'O pão', erradas: ['Um copo', 'O uniforme', 'O celular'], apoio: 5 },
  ],
  'a2-10': [
    { pergunta: 'O que é obrigatório lá dentro?', certa: 'Vestir o uniforme', erradas: ['Fazer relatório', 'Chegar cedo', 'Tirar os sapatos'], apoio: 2 },
    { pergunta: 'Por que não se pode correr na fábrica?', certa: 'Porque é perigoso', erradas: ['Porque faz barulho', 'Porque o chão é novo', 'Porque o gerente não gosta'], apoio: 4 },
  ],
  'a2-11': [
    { pergunta: 'O que o Rafael tem?', certa: 'Tosse e talvez febre', erradas: ['Dor de dente', 'Dor nas costas e no braço', 'Só coriza e alergia'], apoio: 1 },
    { pergunta: 'O que dizem que vai acontecer com o remédio?', certa: 'Ele sara logo', erradas: ['Ele precisa voltar ao hospital', 'Ele fica com sono', 'Nada muda'], apoio: 6 },
  ],
  'a2-12': [
    { pergunta: 'O que a pessoa fez em casa?', certa: 'Curry', erradas: ['Sopa', 'Bolo', 'Pão'], apoio: 0 },
    { pergunta: 'Como ficou a comida?', certa: 'Um pouco apimentada, mas gostosa', erradas: ['Sem gosto', 'Muito salgada e um pouco queimada', 'Queimada'], apoio: 6 },
  ],
  'a2-13': [
    { pergunta: 'Aonde a pessoa foi com o amigo?', certa: 'Ao karaokê', erradas: ['Ao cinema', 'A um show', 'Ao zoológico'], apoio: 1 },
    { pergunta: 'O que fizeram depois?', certa: 'Caminharam perto do mar', erradas: ['Jogaram futebol', 'Voltaram para casa', 'Viram um filme no cinema'], apoio: 4 },
  ],
  'a2-14': [
    { pergunta: 'O que o Rafael procura fazer todo dia?', certa: 'Escrever uma redação', erradas: ['Ler um livro', 'Ver um filme', 'Ir à escola'], apoio: 2 },
    { pergunta: 'O que ainda é difícil para ele?', certa: 'A pronúncia', erradas: ['O kanji', 'O keigo', 'A gramática'], apoio: 4 },
  ],
  'a2-15': [
    { pergunta: 'Onde mora a irmã do Rafael?', certa: 'No Brasil', erradas: ['No Japão', 'Em Tóquio', 'Com o Rafael'], apoio: 1 },
    { pergunta: 'O que o Rafael quer?', certa: 'Que a irmã venha ao Japão', erradas: ['Voltar para o Brasil', 'Que a irmã estude', 'Que a mãe venha'], apoio: 4 },
  ],
  'a2-16': [
    { pergunta: 'Como o Rafael vai para a loja?', certa: 'De bicicleta', erradas: ['De ônibus e metrô', 'A pé', 'De moto'], apoio: 0 },
    { pergunta: 'Por onde ele passa no caminho?', certa: 'Por dentro do parque', erradas: ['Pela frente da estação', 'Perto do mar', 'Pela frente da biblioteca'], apoio: 2 },
  ],
  'a2-17': [
    { pergunta: 'O que as cerejeiras fizeram?', certa: 'Acabaram de florir', erradas: ['Perderam as flores', 'Ainda não floriram', 'Foram cortadas'], apoio: 1 },
    { pergunta: 'Onde a pessoa comeu e bebeu até a noite?', certa: 'No parque', erradas: ['Em casa', 'Num restaurante', 'Perto do mar'], apoio: 3 },
  ],
  'a2-18': [
    { pergunta: 'O que houve ontem à noite?', certa: 'Um terremoto pequeno', erradas: ['Um tsunami', 'Uma chuva forte', 'Um incêndio'], apoio: 0 },
    { pergunta: 'Como o Rafael ficou?', certa: 'Um pouco inseguro', erradas: ['Muito feliz', 'Tranquilo', 'Doente'], apoio: 5 },
  ],
  'a2-19': [
    { pergunta: 'Há quanto tempo o Rafael está em Tóquio?', certa: 'Um ano', erradas: ['Um ano e meio', 'Meio ano', 'Cinco anos'], apoio: 0 },
    { pergunta: 'Onde ele usa japonês agora?', certa: 'Até no trabalho', erradas: ['Até em casa, mas não no trabalho', 'Só na escola, por um tempo', 'Em lugar nenhum'], apoio: 3 },
  ],
};

export function compreensaoDo(unidade: string): readonly PerguntaDeCompreensao[] {
  return COMPREENSAO[unidade] ?? [];
}
