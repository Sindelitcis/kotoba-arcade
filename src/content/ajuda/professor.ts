import { SAVE } from './comum';
import type { Ajuda } from './tipos';

export const PROFESSOR: Ajuda = {
  tela: 'professor',
  titulo: 'Professor',
  jp: '先生',
  objetivo: [
    'A Fuku-sensei é uma coruja professora. Ela acompanha o que você já domina, o que precisa reforçar e o seu ritmo, e diz o que estudar.',
    'Ela também cobra quando você some. E, se achar algum problema no curso, sugere levar ao diretor.',
  ],
  passos: [
    'Se ela pedir senha, é a senha da nuvem, a mesma da cópia do progresso. O navegador lembra por 30 dias.',
    'Na primeira visita do dia, ela começa a conversa sozinha, com o que fazer hoje.',
    'Pergunte o que quiser ou use um dos botões de pergunta pronta.',
    'Quando ela aponta uma falha do curso, aparece um quadro "Para levar ao diretor", com botão de copiar.',
  ],
  teclas: [
    { teclas: ['Enter'], faz: 'Mandar a mensagem (Shift+Enter quebra a linha)' },
    { teclas: ['Esc'], faz: 'Voltar ao fliperama' },
  ],
  elementos: [
    { nome: 'Painel', texto: 'Quanto do curso está feito, quantos dias você estudou nas últimas duas semanas, a sequência e a data em que termina nesse ritmo. Conta feita aqui mesmo, sem IA.' },
    { nome: 'Reforçar', texto: 'Os itens em que você mais erra, com mais peso para os erros recentes.' },
    { nome: 'Recados para o diretor', texto: 'As falhas do curso que ela já apontou, guardadas para você não esquecer.' },
  ],
  ensina: [
    'Ela lê o curso inteiro e o seu histórico real: cada acerto e erro, com data, as provas e os dias de estudo.',
    'Segue a ordem do curso: não manda estudar o que ainda não foi ensinado.',
    'Respostas curtas, sempre com um próximo passo pequeno, para caber na atenção de quem se distrai fácil.',
  ],
  perguntas: [
    { p: 'Quanto custa?', r: 'Ela roda na DeepSeek, paga por uso. Cada resposta custa uma fração de centavo de dólar.' },
    { p: 'A previsão de término é da IA?', r: 'Não. É conta: os passos que faltam divididos pelo seu ritmo das últimas duas semanas, contando os dias sem estudo.' },
    SAVE,
  ],
};
