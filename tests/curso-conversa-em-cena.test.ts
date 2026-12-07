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

// Rodada 6 (P1-M2): けど não aparecia no A2, だった e ちゃう ficavam presos a uma unidade, 〜ないと em
// nenhuma cena, e 〜ようとする e ことがある eram raros. Cada uma precisa de cena em 3 unidades diferentes.
const EM_TRES: readonly { ponto: string; forma: string; re: RegExp }[] = [
  { ponto: 'kedo', forma: 'けど', re: /けど/u },
  { ponto: 'nakatta', forma: 'だった', re: /だった/u },
  { ponto: 'chau', forma: 'ちゃう', re: /[ちじ]ゃ(う|った|って)/u },
  { ponto: 'nakya', forma: 'なきゃ/ないと', re: /なきゃ|ないと/u },
  { ponto: 'you-to-suru', forma: '〜ようとする', re: /[おこそとのほもよろごぞどぼぽ]うと(する|して|した|しま)/u },
  { ponto: 'koto-ga-aru', forma: 'ことがある', re: /ことが(ある|あります|あった|ありました)/u },
];

describe('gramática de conversa em cena, em 3 unidades', () => {
  it('cada forma aparece em diálogo, escuta ou leitura de pelo menos 3 unidades, depois do ponto', () => {
    const todas = cenas();
    const faltam: string[] = [];
    for (const { ponto, forma, re } of EM_TRES) {
      const u = UNIDADES.find((x) => x.gramatica.includes(ponto))!;
      const unidades = new Set(todas.filter((c) => c.ordem >= u.ordem && re.test(c.jp)).map((c) => c.onde.split(' ')[0]));
      if (unidades.size < 3) faltam.push(`${forma}: ${unidades.size} (${[...unidades].join(', ')})`);
    }
    expect(faltam).toEqual([]);
  });
});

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

// Rodada 6 (P1-M3): 〜させていただく e 〜がする, das listas de N4 mais usadas, não tinham ponto nem
// apareciam em cena. Cada um vira ponto do A2 e aparece em diálogo, escuta ou leitura de pelo menos
// uma unidade, depois do ponto.
const PONTOS_NOVOS: readonly { ponto: string; forma: string; re: RegExp }[] = [
  { ponto: 'sasete-itadaku', forma: '〜させていただく', re: /[^見み]せていただ/u },
  { ponto: 'ga-suru', forma: '〜がする', re: /(におい|味|こえ|音|気)が(する|します|した|しました|して)/u },
];

describe('〜させていただく e 〜がする', () => {
  it('são pontos do A2 e aparecem em cena depois de ensinados', () => {
    const todas = cenas();
    const faltam: string[] = [];
    for (const { ponto, forma, re } of PONTOS_NOVOS) {
      const u = UNIDADES.find((x) => x.nivel === 'A2' && x.gramatica.includes(ponto));
      if (!u) { faltam.push(`${forma}: sem ponto`); continue; }
      if (!todas.some((c) => c.ordem >= u.ordem && re.test(c.jp))) faltam.push(`${forma}: sem cena`);
    }
    expect(faltam).toEqual([]);
  });
});
