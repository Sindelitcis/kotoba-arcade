/**
 * Re-revisão de 02/12/2026 (UI, Médio 1): a Conversa e a professora abrem sem senha por enquanto
 * (functions/api, `semSenha`), e o dono pode religar. Nenhum texto pode afirmar que elas pedem senha;
 * só a cópia do progresso, que continua com senha.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const ler = (f: string) => readFileSync(f, 'utf8');

describe('textos da senha valem com ou sem a senha da Conversa', () => {
  it('o cartão da Conversa não diz "com senha"', () => {
    expect(ler('src/hub/Hub.tsx')).not.toMatch(/nuvem, com senha/);
  });
  it('Ajustes e ajuda não dizem que a Conversa ou a professora têm senha', () => {
    for (const f of ['src/hub/Hub.tsx', 'src/content/ajuda/comum.ts', 'src/content/ajuda/professor.ts']) {
      const t = ler(f);
      expect(t, f).not.toMatch(/a mesma da Conversa/);
      expect(t, f).not.toMatch(/Na primeira vez, digite a senha/);
    }
  });
});
