import { describe, expect, it } from 'vitest';
import { focoDeTeclado } from '../src/curso/teclado';

// No GitHub Actions o Enter do montar ia para a peça recém-posta, que vira botão desligado e ficava
// com o foco: a frase montada nunca era conferida.
describe('foco de teclado', () => {
  it('botão desligado não fica com o Enter, mesmo com o foco', () => {
    const b = document.createElement('button');
    document.body.appendChild(b);
    // O happy-dom não tem :focus-visible; aqui o botão faz de conta que tem, como no Chrome do Actions.
    Object.defineProperty(b, 'matches', { value: (s: string): boolean => s === ':focus-visible' });
    expect(focoDeTeclado(b)).toBe(true);
    b.disabled = true;
    expect(focoDeTeclado(b)).toBe(false);
    b.remove();
  });

  it('campo de texto fica com o Enter', () => {
    const i = document.createElement('input');
    document.body.appendChild(i);
    expect(focoDeTeclado(i)).toBe(true);
    i.remove();
  });
});
