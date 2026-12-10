/**
 * Estudar sem internet (src/offline/). No build do e2e o service worker só liga com `?sw=1`, para
 * os outros testes não guardarem nada entre si. A lógica de cada pedido está em
 * `tests/offline-sw.test.ts`; aqui é o navegador de verdade: visita uma vez, corta a internet,
 * recarrega e o site abre.
 */
import { expect, test } from './base';

test('depois da primeira visita, o site abre sem internet e os Ajustes dizem que está pronto', async ({ page, context }) => {
  await page.goto('/?sw=1');
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  await page.getByRole('button', { name: 'Ajustes' }).click();
  await expect(page.getByTestId('sem-internet')).toContainText('Pronto');

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Ajustes' })).toBeVisible();
  await page.getByRole('button', { name: 'Ajustes' }).click();
  await expect(page.getByTestId('sem-internet')).toContainText('Pronto');
  await context.setOffline(false);
});

test('sem ?sw=1, o build do e2e não liga o service worker', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Ajustes' })).toBeVisible();
  expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
});
