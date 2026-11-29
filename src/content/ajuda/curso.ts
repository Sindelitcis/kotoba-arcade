import { ANTES_DE_COBRAR, MEMORIA_UNICA, SAVE, TECLAS_APRESENTA } from './comum';
import type { Ajuda } from './tipos';

export const CURSO: Ajuda = {
  tela: 'curso',
  titulo: 'Curso',
  jp: '講座',
  objetivo: [
    'Aprender japonês em uma linha só, unidade por unidade, como num curso de escola. Cada unidade termina com algo que você consegue fazer na vida real: se apresentar, comprar na konbini, pegar o trem.',
    'Cada unidade é dividida em partes curtas, de uns 5 minutos. Dá para parar em qualquer parte e voltar depois do mesmo ponto.',
  ],
  passos: [
    'Na tela inicial, Enter continua o curso de onde você parou.',
    'A unidade começa pelo objetivo e por uma revisão rápida da unidade anterior.',
    'Palavras e kanji chegam de 3 a 5 por vez, num cartão com a escrita, a leitura e o som. Depois vem a prática: aperte o número da resposta.',
    'Errou? A certa fica marcada até você apertar Enter. O cartão aparece de novo e a pergunta volta no fim.',
    'Depois vêm a gramática e, quando a unidade tem, um diálogo para ouvir e repetir em voz alta.',
    'No fim da unidade vem a prova. Passando com 80%, a seguinte é liberada.',
    'No mapa (tecla U), uma aba para o Módulo 0 e uma para cada nível. Clique numa unidade para ver as partes dela: as feitas dá para rever quando quiser.',
  ],
  teclas: [
    { teclas: ['Enter', 'Espaço'], faz: 'Seguir; no mapa, continuar o curso; na unidade, continuar dela' },
    { teclas: ['←', '→'], faz: 'Trocar de aba no mapa' },
    { teclas: ['↑', '↓'], faz: 'Na leitura, ouvir a frase anterior ou a seguinte' },
    { teclas: ['P'], faz: 'No Módulo 0, seguir sem o lembrete ou pular o teste' },
    { teclas: ['1', '2', '3'], faz: 'Responder na prática' },
    { teclas: ['R'], faz: 'Ouvir de novo' },
    TECLAS_APRESENTA,
    { teclas: ['Esc'], faz: 'Parar aqui; na unidade, voltar ao mapa; no mapa, voltar ao fliperama' },
  ],
  elementos: [
    { nome: 'Parte X de Y', texto: 'Onde você está na unidade. Cada parte feita fica gravada.' },
    { nome: 'Unidade trancada', texto: 'Abre quando você passa na prova da anterior, com 80%.' },
    { nome: 'Rever', texto: 'Na página da unidade, a parte feita abre de novo. Rever não muda onde você parou no curso.' },
    { nome: 'Kanji', texto: 'O cartão mostra a leitura usada nesta unidade. Se o kanji se lê de outro jeito em outra palavra, ele avisa qual e em que unidade isso aparece.' },
    { nome: 'Furigana', texto: 'A leitura em hiragana pequena em cima de todo kanji. Na pergunta de leitura do kanji, ela só aparece depois da resposta.' },
  ],
  ensina: [
    'Ensinar, praticar, só depois cobrar: nenhuma pergunta usa palavra ou kanji que você ainda não viu, nem como alternativa errada.',
    'O kanji entra junto da palavra em que ele é útil, com a leitura daquela palavra. Quando a leitura muda, o cartão explica por quê.',
    'As palavras e os kanji do curso entram na mesma memória dos jogos: o que você viu aqui os jogos já podem praticar.',
  ],
  perguntas: [
    { p: 'Posso pular unidade?', r: 'O curso é uma linha: cada unidade usa o que a anterior ensinou. Quem já estudou antes pode fazer o nivelamento, no mapa, e começar mais à frente.' },
    { p: 'Posso rever ou refazer uma parte?', r: 'Pode. No mapa, clique na unidade e escolha a parte. Rever não apaga nada e não muda onde você parou.' },
    { p: 'E os jogos e a Jornada?', r: 'Continuam no fliperama, do mesmo jeito. O curso é o caminho principal; os jogos são prática livre.' },
    ANTES_DE_COBRAR,
    MEMORIA_UNICA,
    SAVE,
  ],
};
