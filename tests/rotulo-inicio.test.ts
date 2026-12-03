/**
 * Re-revisão de 02/12/2026 (UI, Médio 3): o botão de volta dizia "← Fliperama", mas o fliperama
 * agora é só uma seção do início. Toda volta para a tela inicial diz "Início".
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const TELAS = [
  'src/curso/CursoTela.tsx',
  'src/jornada/JornadaTela.tsx',
  'src/ouvir/OuvirTela.tsx',
  'src/professor/ProfessorTela.tsx',
  ...['aventura/AventuraGame', 'cena/CenaGame', 'conversa/ConversaGame', 'gramatica/GramaticaGame', 'kanabeat/KanaBeatGame', 'kanaimagens/KanaImagensGame', 'memoria/MemoriaGame', 'pecas/PecasGame', 'kanjimon/KanjiMonGame', 'roguelike/RoguelikeGame'].map((j) => `src/games/${j}.tsx`),
];

describe('a volta para a tela inicial se chama Início', () => {
  it('nenhum botão diz "Fliperama" ou "Voltar ao fliperama"', () => {
    for (const f of TELAS) expect(readFileSync(f, 'utf8'), f).not.toMatch(/(?:← )?Fliperama <kbd>|Voltar ao fliperama/);
  });
});
