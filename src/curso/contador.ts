/**
 * O contador das perguntas ("3 de 10") sem castigo. Antes o erro empurrava a pergunta para o fim e
 * o total crescia na frente do aluno ("1 de 10" virava "1 de 11"), o que soava como punição. Agora
 * o total fica o mesmo e o que voltou aparece à parte: "3 de 10 · +1 para rever". Depois das 10,
 * as que voltaram contam sozinhas: "Revendo 1 de 1".
 */
export function contador(i: number, total: number, base: number): string {
  const extras = Math.max(0, total - base);
  if (i >= base && extras > 0) return `Revendo ${i - base + 1} de ${extras}`;
  return extras > 0 ? `${i + 1} de ${base} · +${extras} para rever` : `${i + 1} de ${base}`;
}
