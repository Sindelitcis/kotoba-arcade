/**
 * O recado da Fuku-sensei no fliperama, sem gastar IA: sai só do ritmo. A conversa de verdade fica
 * na tela do professor.
 */
import type { Ritmo } from './ritmo';

export function recadoDaCoruja(r: Ritmo): string {
  if (r.diasSemEstudar === null) return 'Hoo-hoo! Eu sou a Fuku, sua professora. Começa o curso que eu acompanho cada passo.';
  if (r.feitos >= r.total) return 'Curso feito do começo ao fim. A coruja aqui está orgulhosa. Bora manter com a revisão de hoje?';
  if (r.diasSemEstudar === 0) {
    if (r.sequencia >= 3) return `${r.sequencia} dias seguidos! Não deixa essa sequência cair, hein.`;
    return 'Estudou hoje. Hoo-hoo! Quer saber o que reforçar?';
  }
  if (r.diasSemEstudar === 1) return 'Ontem você estudou. Hoje ainda não... 10 minutinhos e a sequência continua.';
  if (r.diasSemEstudar <= 3) return `Faz ${r.diasSemEstudar} dias. A coruja está de olho. Uma parte curta hoje e a gente volta ao ritmo.`;
  if (r.diasSemEstudar <= 7) return `${r.diasSemEstudar} dias sem estudar! Eu sei onde você mora. Volta com 10 minutos, eu te ajudo.`;
  return `${r.diasSemEstudar} dias... O Japão não espera. Vem conversar comigo e a gente monta um recomeço leve.`;
}
