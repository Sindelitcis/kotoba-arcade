import { describe, expect, it } from 'vitest';
import { UNIDADES } from '../src/content/curso';
import { dialogoDa, leituraDa } from '../src/curso/exemplos';
import { frasesDaEscuta } from '../src/curso/partes-novas';

// Segunda rodada da auditoria dos 5 pilares (04/12/2026): a gramática de conversa era ensinada e
// só aparecia nos exemplos. けど, じゃなかった, ちゃう, なきゃ e てくれませんか não estavam em nenhum
// diálogo, escuta ou leitura. Cada uma precisa aparecer em cena pelo menos duas vezes depois do ponto.
const EM_CENA: readonly { ponto: string; forma: string; re: RegExp }[] = [
  { ponto: 'kedo', forma: 'けど', re: /けど/u },
  { ponto: 'nakatta', forma: 'だった', re: /だった/u },
  { ponto: 'nakatta', forma: 'じゃなかった', re: /じゃなかった/u },
  { ponto: 'chau', forma: 'ちゃう', re: /[ちじ]ゃ(う|った)/u },
  { ponto: 'nakya', forma: 'なきゃ', re: /なきゃ/u },
  { ponto: 'te-kuremasenka', forma: 'てくれませんか', re: /くれませんか|もらえますか/u },
];

function cenas(): { ordem: number; onde: string; jp: string }[] {
  return UNIDADES.flatMap((u) => [
    ...(dialogoDa(u)?.falas ?? []).map((f) => ({ ordem: u.ordem, onde: `${u.id} diálogo`, jp: f.jp })),
    ...frasesDaEscuta(u).map((f) => ({ ordem: u.ordem, onde: `${u.id} escuta`, jp: f.jp })),
    ...(leituraDa(u)?.frases ?? []).map((f) => ({ ordem: u.ordem, onde: `${u.id} leitura`, jp: f.jp })),
  ]);
}

describe('gramática de conversa em cena', () => {
  it('cada forma aparece pelo menos duas vezes em diálogo, escuta ou leitura depois do ponto', () => {
    const todas = cenas();
    for (const { ponto, forma, re } of EM_CENA) {
      const u = UNIDADES.find((x) => x.gramatica.includes(ponto));
      expect(u, ponto).toBeDefined();
      const achadas = todas.filter((c) => c.ordem >= u!.ordem && re.test(c.jp));
      expect(achadas.length, `${forma}: ${achadas.map((c) => c.onde).join(', ')}`).toBeGreaterThanOrEqual(2);
    }
  });
});
