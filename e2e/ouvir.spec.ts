import { expect, test } from './base';

test.beforeEach(async ({ page }) => {
  await page.route('https://kanjimon.online/**', (route) => route.abort());
});

test.describe('com o curso aprovado', () => {
  // As aulas seguem o recorte do curso (jornada/recorte.ts); aqui todas estão abertas.
  test.use({ cursoFeito: true });

  test('do fliperama a uma aula tocando, só no teclado', async ({ page }) => {
    const pedidos: string[] = [];
    page.on('request', (r) => pedidos.push(new URL(r.url()).pathname));
    await page.goto('/');
    await expect(page.getByTestId('play-now')).toBeVisible();
    await page.keyboard.press('o');
    await expect(page.getByTestId('ouvir-titulo')).toHaveText('Como funciona o modo Ouvir');
    await page.keyboard.press(' ');
    await expect(page.getByTestId('ouvir-play')).toContainText('Pausar');
    // A primeira fala é português, na gravação do site. Nada pergunta à rede local.
    await expect.poll(() => pedidos.some((p) => /\/vozes-pt\/voz1\/[0-9a-f]{16}\.mp3$/.test(p))).toBe(true);
    await page.keyboard.press(' ');
    await expect(page.getByTestId('ouvir-play')).toContainText('Tocar');
    // ↓ escolhe a próxima aula; Esc volta ao fliperama.
    await page.keyboard.press('ArrowDown');
    await expect(page.getByTestId('ouvir-titulo')).not.toHaveText('Como funciona o modo Ouvir');
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('play-now')).toBeVisible();
  });
});

test('com o progresso zerado só "Como funciona" toca, e as outras aulas mostram quando abrem', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('o');
  await expect(page.getByTestId('ouvir-titulo')).toHaveText('Como funciona o modo Ouvir');
  await expect(page.locator('[data-testid="ouvir-aula"]:not([disabled])')).toHaveCount(1);
  await expect(page.getByTestId('ouvir-aula').filter({ hasText: 'Respeito no trabalho' })).toContainText('Abre depois da unidade 8 do A2');
});

test('a Jornada leva ao modo Ouvir', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('j');
  await page.getByTestId('jn-ouvir').click();
  await expect(page.getByTestId('ouvir-titulo')).toBeVisible();
});
