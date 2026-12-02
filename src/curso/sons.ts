/**
 * "Sons que o brasileiro troca", a lição de pronúncia do Módulo 0 (auditoria de 29/11/2026). O
 * kana já foi visto nas lições de antes; aqui o ouvido aprende a separar o que o português junta:
 * vogal longa, っ, ん, e/o no fim da palavra e つ. Cada som vem com pares mínimos, duas palavras que
 * só mudam nesse ponto. A tela (SonsTela.tsx) explica, deixa ouvir os pares e depois treina: toca
 * uma das duas e a pessoa escolhe qual ouviu.
 */
import { shuffle, type Rng } from '../core/rng';

export interface PalavraDoPar {
  kana: string;
  pt: string;
}

export interface SomTrocado {
  id: string;
  titulo: string;
  /** Português com kana no meio, falado como a introdução das lições (trechosDoTextoMisto). */
  explica: string;
  pares: readonly (readonly [PalavraDoPar, PalavraDoPar])[];
}

export const LICAO_SONS = { id: 'm0-sons', titulo: 'Sons que o brasileiro troca' } as const;

const p = (kana: string, pt: string): PalavraDoPar => ({ kana, pt });

export const SONS_TROCADOS: readonly SomTrocado[] = [
  {
    id: 'longa',
    titulo: 'Vogal longa',
    explica: 'A vogal longa dura o dobro, e isso muda a palavra: おばさん é tia, おばあさん é avó. Em português a gente estica e encurta sem perceber. Aqui, conte o tempo.',
    pares: [
      [p('おばさん', 'tia'), p('おばあさん', 'avó')],
      [p('おじさん', 'tio'), p('おじいさん', 'avô')],
      [p('ゆき', 'neve'), p('ゆうき', 'coragem')],
      [p('とり', 'pássaro'), p('とおり', 'rua, avenida')],
    ],
  },
  {
    id: 'tsu-pequeno',
    titulo: 'O っ pequeno',
    explica: 'O っ pequeno é uma parada curta antes da consoante, do tamanho de uma sílaba. A boca fica pronta e espera: きって. Sem a parada, é outra palavra: きて.',
    pares: [
      [p('きて', 'venha'), p('きって', 'selo')],
      [p('おと', 'som'), p('おっと', 'marido')],
      [p('さか', 'ladeira'), p('さっか', 'escritor')],
      [p('いた', 'estava'), p('いった', 'fui')],
    ],
  },
  {
    id: 'n',
    titulo: 'O ん é uma sílaba',
    explica: 'O ん tem o tempo de uma sílaba inteira. No português ele vira nasal e some, como no fim de "bem". Em こんな, o ん ocupa o mesmo tempo que o こ e o な.',
    pares: [
      [p('こな', 'farinha'), p('こんな', 'assim, deste tipo')],
      [p('かじ', 'incêndio'), p('かんじ', 'kanji')],
      [p('きねん', 'comemoração'), p('きんえん', 'proibido fumar')],
    ],
  },
  {
    id: 'e-o-final',
    titulo: 'E e O no fim da palavra',
    explica: 'No fim da palavra, o português fecha o som: "leite" vira "leiti", e "carro" vira "carru". No japonês, o final fica como está escrito. さけ é saquê; さき é a ponta. O て do fim também não vira "tchi": まて é espere, e まち é a cidade.',
    pares: [
      [p('さけ', 'saquê'), p('さき', 'ponta')],
      [p('まち', 'cidade'), p('まて', 'espere!')],
      [p('いけ', 'lago'), p('いき', 'fôlego')],
      [p('かお', 'rosto'), p('かう', 'comprar')],
    ],
  },
  {
    id: 'r-inicial',
    titulo: 'O R no começo da palavra',
    explica: 'No começo da palavra, o brasileiro fala o R com a garganta, como em "rato": ラーメン sai "hamen". O R japonês é sempre o r de "caro", uma batidinha da língua atrás dos dentes. Com o R da garganta, れい (zero) vira へい (muro).',
    pares: [
      [p('れい', 'zero; exemplo'), p('へい', 'muro')],
      [p('らく', 'fácil, confortável'), p('はく', 'calçar')],
    ],
  },
  {
    id: 'tsu',
    titulo: 'O つ',
    explica: 'O つ é um t com s grudado, como em "tsunami". Não é す, e não é o tchu. Se sair す, つき (lua) vira すき (gostar).',
    pares: [
      [p('つき', 'lua'), p('すき', 'gostar')],
      [p('いつ', 'quando'), p('いす', 'cadeira')],
    ],
  },
];

/** Todas as palavras da lição (a lista de vozes grava cada uma). */
export const palavrasDosSons = (): PalavraDoPar[] => SONS_TROCADOS.flatMap((s) => s.pares.flatMap((par) => [...par]));

export interface PerguntaDoPar {
  som: SomTrocado;
  /** A palavra que toca. */
  certa: PalavraDoPar;
  /** As duas do par, em ordem sorteada. */
  opcoes: readonly [PalavraDoPar, PalavraDoPar];
}

/**
 * O treino: cada par uma vez, com uma das duas sorteada para tocar. A ordem dos pares é sorteada,
 * mas nunca dois do mesmo som em seguida quando dá para evitar (senão vira adivinhar pelo tema).
 */
export function perguntasDosPares(rng: Rng): PerguntaDoPar[] {
  const todas = shuffle(
    rng,
    SONS_TROCADOS.flatMap((som) =>
      som.pares.map((par): PerguntaDoPar => {
        const opcoes = shuffle(rng, par) as unknown as readonly [PalavraDoPar, PalavraDoPar];
        return { som, certa: rng() < 0.5 ? par[0] : par[1], opcoes };
      }),
    ),
  );
  const fila: PerguntaDoPar[] = [];
  while (todas.length > 0) {
    const ultimo = fila[fila.length - 1]?.som.id;
    const i = todas.findIndex((q) => q.som.id !== ultimo);
    fila.push(...todas.splice(i < 0 ? 0 : i, 1));
  }
  return fila;
}
