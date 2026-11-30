import { expect, test } from './base';

// A nuvem é simulada: o professor de verdade só roda no site publicado, com a chave no servidor.
test('professor: a coruja começa a conversa, responde e guarda o recado para o diretor', async ({ page }) => {
  const pedidos: { mensagens: { role: string; content: string }[]; estrutura: string; retrato: string }[] = [];
  await page.route('https://kanjimon.online/**', (route) => route.abort());
  await page.route('http://127.0.0.1:8791/**', (route) => route.abort());
  await page.route('**/api/estado', (route) => route.fulfill({ json: { ok: true, nuvem: true, conversa: { ok: true, modelo: 'x' }, fala: { ok: true }, voz: { ok: false, motor: 'navegador' } } }));
  await page.route('**/api/progresso', (route) => route.fulfill({ json: route.request().method() === 'GET' ? { save: null } : { ok: true, em: Date.now() } }));
  await page.route('**/api/professor', async (route) => {
    const corpo = route.request().postDataJSON() as (typeof pedidos)[number];
    pedidos.push(corpo);
    const texto = pedidos.length === 1 ? 'Hoo-hoo! Bem-vindo. Comece pelo Módulo 0.' : 'Achei uma coisa.\n[[diretor]] Unidade a1-03: exemplo de falha.';
    await route.fulfill({ json: { texto } });
  });
  await page.goto('/');
  await expect(page.getByTestId('hub-recado')).toContainText('Fuku');
  await page.keyboard.press('f');
  await expect(page.getByTestId('professor')).toBeVisible();
  // Ao abrir, ela fala primeiro; o pedido escondido não aparece como mensagem do aluno.
  await expect(page.getByTestId('prof-msg-ela')).toContainText('Bem-vindo');
  await expect(page.getByTestId('prof-msg-eu')).toHaveCount(0);
  expect(pedidos[0]!.estrutura).toContain('[a1-01]');
  expect(pedidos[0]!.retrato).toContain('RETRATO DO ALUNO');
  await page.getByTestId('prof-campo').fill('Você viu alguma falha no curso?');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('prof-diretor')).toContainText('Unidade a1-03');
  expect(pedidos[1]!.mensagens.at(-1)!.content).toBe('Você viu alguma falha no curso?');
  // O recado só vai para a lista do diretor depois de confirmado.
  await expect(page.getByTestId('prof-lista-diretor')).toHaveCount(0);
  await page.getByTestId('prof-diretor-confirmar').click();
  await expect(page.getByTestId('prof-diretor-guardado')).toBeVisible();
  await expect(page.getByTestId('prof-lista-diretor')).toContainText('(1)');
  // A conversa fica no save: voltar e abrir de novo não perde nada nem pergunta de novo.
  await page.keyboard.press('Escape');
  await page.keyboard.press('f');
  await expect(page.getByTestId('prof-msg-ela')).toHaveCount(2);
  expect(pedidos).toHaveLength(2);
});
