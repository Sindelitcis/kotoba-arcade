/**
 * Ajudas dos testes de ponta a ponta para o fluxo de ensino: todo jogo apresenta a coisa nova
 * antes de perguntar (core/Apresentacao.tsx), pratica com apoio e só depois cobra.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, type Page } from '@playwright/test';
import { KANA_TABLE } from '../src/core/kana';

/** Quantas opções a primeira pergunta de uma coisa nova mostra, lida do código (core/ensino.ts importa json, que o Playwright não abre). */
export const OPCOES_PRIMEIRA = Number(/export const OPCOES_PRIMEIRA = (\d+);/.exec(readFileSync(join(process.cwd(), 'src', 'core', 'ensino.ts'), 'utf8'))?.[1]);

const SAVE_KEY = 'kotoba-arcade:save';
/** A versão do save, lida do código (save.ts usa import.meta.env e não abre fora do Vite). */
const SAVE_VERSION = Number(/export const SAVE_VERSION = (\d+);/.exec(readFileSync(join(process.cwd(), 'src', 'core', 'save.ts'), 'utf8'))?.[1]);
const DIA = 86_400_000;

/**
 * Espera a apresentação de coisa nova e passa por ela só no teclado (Enter em cada item).
 * Passa só por esta apresentação, mesmo que outra (a lição da etapa, por exemplo) venha logo
 * depois. Devolve quantos itens ela tinha.
 */
export async function passarApresentacao(page: Page): Promise<number> {
  const cartao = page.getByTestId('apresentacao');
  await expect(cartao).toBeVisible();
  const total = Number(await cartao.getAttribute('data-total'));
  const inicio = Number(await cartao.getAttribute('data-i'));
  for (let n = inicio; n < total; n++) {
    const antes = `${await cartao.getAttribute('data-item')}|${n}`;
    await page.keyboard.press('Enter');
    // O cartão troca de item ou some (ou vira outra apresentação): espera antes da próxima tecla.
    await expect(async () => {
      if (!(await cartao.isVisible())) return;
      expect(`${await cartao.getAttribute('data-item')}|${await cartao.getAttribute('data-i')}`).not.toBe(antes);
    }).toPass({ timeout: 3000 });
  }
  return total;
}

/**
 * Ritmo calmo: o retorno da resposta fica até a pessoa seguir (docs/ensino.md, "Calma").
 * Clica no Seguir e espera o retorno sair.
 */
export async function seguir(page: Page): Promise<void> {
  const botao = page.getByTestId('seguir');
  await expect(botao).toBeVisible();
  await botao.click();
  await expect(botao).toHaveCount(0);
}

/** Se houver apresentação na tela agora, passa por ela; senão, não faz nada. */
export async function seApresentar(page: Page): Promise<number> {
  await page.waitForTimeout(150);
  if (!(await page.getByTestId('apresentacao').isVisible())) return 0;
  return passarApresentacao(page);
}

/**
 * Deixa as cartas pedidas firmes (em cobrança, sem vencer), como de quem já estudou.
 * Precisa de uma página já aberta no site (sem save ainda, começa um novo); recarrega no fim.
 * Estabilidade 2,5: em Review (cobrança), mas no nível 2 de domínio, abaixo do 3, em que o KanjiMon
 * passa a pedir a leitura digitada. Com 60, a caçada às vezes pedia para digitar e o teste que só
 * clica nas opções ficava parado até estourar o tempo.
 */
export async function firmarCartas(page: Page, chaves: readonly string[]): Promise<void> {
  await page.evaluate(
    ({ chaves, chave, dia, vazio }) => {
      const agora = Date.now();
      const texto = localStorage.getItem(chave);
      const save = JSON.parse(texto ?? vazio);
      for (const k of chaves) {
        save.cards[k] = {
          due: agora + 30 * dia,
          stability: 2.5,
          difficulty: 5,
          elapsed_days: 2,
          scheduled_days: 30,
          learning_steps: 0,
          reps: 6,
          lapses: 0,
          state: 2,
          // Resposta recente: a carta de leitura que entrou no curso depois (LEITURAS_DEPOIS_DO_PAR)
          // com resposta de antes disso é desfeita como cópia ao abrir o site.
          last_review: agora - 60_000,
        };
      }
      localStorage.setItem(chave, JSON.stringify(save));
    },
    { chaves: [...chaves], chave: SAVE_KEY, dia: DIA, vazio: JSON.stringify({ v: SAVE_VERSION, cards: {}, games: {} }) },
  );
  await page.reload();
}

/** Cartas de todos os kanji e palavras do KanjiMon (o mesmo conteúdo do Kotodama), lidas do arquivo de dados. */
export function chavesDosKanji(): string[] {
  const raw = JSON.parse(readFileSync(join(process.cwd(), 'src', 'content', 'data', 'kanjimon.raw.json'), 'utf8')) as {
    kanji: string;
    words: { jp: string }[];
  }[];
  return raw.flatMap((k) => [`k:${k.kanji}#meaning`, `k:${k.kanji}#recall`, ...k.words.flatMap((w) => [`w:${w.jp}#meaning`, `w:${w.jp}#reading`])]);
}

/** Cartas de leitura de todos os kana, em hiragana e katakana (as do Kana Beat). */
export function chavesDosKana(): string[] {
  return KANA_TABLE.flatMap((k) => [`a:${k.hira}#reading`, `ak:${k.kata}#reading`]);
}

/** Cartas do Kanji em peças de todos os kanji (lidos dos arquivos de dados), como de quem já viu todos. */
export function chavesDasPecas(): string[] {
  const dir = join(process.cwd(), 'src', 'games', 'pecas', 'dados');
  const out: string[] = [];
  for (const f of ['n5.ts', 'n4.ts', 'n3a.ts', 'n3b.ts']) {
    for (const linha of readFileSync(join(dir, f), 'utf8').split('\n')) {
      const m = /^(\S)\|/.exec(linha);
      if (m) out.push(`k:${m[1]}#pecas`);
    }
  }
  return out;
}

/**
 * As cartas que as partes das unidades apresentam (`pendentes.ts`). Save de teste com unidade aprovada
 * precisa delas: sem carta, o Continuar traz a parte de volta, como faz com quem nunca a viu. O motor
 * importa JSON, que o carregador do Playwright não aceita: quem carrega é o Vite.
 */
const cartasPorUnidade = new Map<string, string[]>();
export async function cartasDasUnidades(ids: readonly string[]): Promise<string[]> {
  // O Vite leva uns segundos para subir: uma vez por unidade em cada processo.
  const faltam = ids.filter((id) => !cartasPorUnidade.has(id));
  if (faltam.length > 0) for (const [id, cartas] of await carregarCartas(faltam)) cartasPorUnidade.set(id, cartas);
  return ids.flatMap((id) => cartasPorUnidade.get(id) ?? []);
}

async function carregarCartas(ids: readonly string[]): Promise<[string, string[]][]> {
  const { createServer } = await import('vite');
  const vite = await createServer({ configFile: false, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const m = (await vite.ssrLoadModule('/e2e/cartas-das-unidades.ts')) as { cartas: (ids: readonly string[]) => string[] };
    return ids.map((id) => [id, m.cartas([id])]);
  } finally {
    await vite.close();
  }
}
