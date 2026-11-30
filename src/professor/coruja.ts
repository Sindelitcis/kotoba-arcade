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
  if (r.diasSemEstudar === 2) return 'Faz 2 dias. A coruja está de olho. Uma parte curta hoje e a gente volta ao ritmo.';
  // A partir de 3 dias (DIAS_PARA_VOLTA em cliente.ts), abrir a professora já começa a sessão de volta.
  if (r.diasSemEstudar <= 7) return `${r.diasSemEstudar} dias sem estudar! Eu sei onde você mora. Vem fazer a sessão de volta de 10 minutos comigo.`;
  return `${r.diasSemEstudar} dias... O Japão não espera. Vem fazer a sessão de volta de 10 minutos, um recomeço leve.`;
}
