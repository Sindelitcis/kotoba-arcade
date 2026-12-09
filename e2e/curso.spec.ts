import { cartasDasUnidades, firmarCartas, passarApresentacao } from './apoio';
import { expect, test, type Page } from './base';
import { readFileSync } from 'node:fs';
import { SONS_TROCADOS } from '../src/curso/sons';

// A ordem das partes atual, lida do motor (importar o motor puxaria o conteúdo todo, com JSON).
const VERSAO_DAS_PARTES = Number(readFileSync('src/curso/motor.ts', 'utf8').match(/VERSAO_DAS_PARTES = (\d+)/)?.[1]);

const SHOTS = process.env.SHOTS_DIR;
const SAVE_KEY = 'kotoba-arcade:save';

test.beforeEach(async ({ page }) => {
  await page.route('https://kanjimon.online/**', (route) => route.abort());
  await page.route('http://127.0.0.1:8791/**', (route) => route.abort());
  await page.goto('/');
  await expect(page.getByTestId('hub-curso')).toBeVisible();
});

/** Responde a prática até o bloco acabar: a certa, menos na primeira pergunta, que erra de propósito. */
async function praticar(page: Page, errarPrimeira: boolean): Promise<void> {
  let errou = !errarPrimeira;
  for (let volta = 0; volta < 40; volta++) {
    if (await page.getByTestId('cs-intervalo').isVisible()) return;
    // Errou: o cartão volta ("Olhe de novo") antes da próxima pergunta.
    if (await page.getByTestId('apresentacao').isVisible()) {
      await expect(page.getByTestId('apresentacao')).toHaveAttribute('data-modo', 'de-novo');
      await passarApresentacao(page);
      continue;
    }
    const pergunta = page.getByTestId('cs-pergunta');
    await expect(pergunta).toBeVisible();
    const opcoes = page.getByTestId('cs-opcao');
    const n = await opcoes.count();
    expect(n).toBeGreaterThanOrEqual(2);
    expect(n).toBeLessThanOrEqual(4);
    const certas = await opcoes.evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
    let i = certas.indexOf(true);
    const errando = !errou;
    if (errando) {
      i = certas.indexOf(false);
      errou = true;
    }
    const marcada = (await opcoes.nth(i).locator('span').textContent()) ?? '';
    await page.keyboard.press(String(i + 1));
    // A resposta fica na tela até a pessoa seguir.
    await expect(page.getByTestId('cs-retorno')).toBeVisible();
    // No erro, diz o que é a alternativa marcada.
    if (errando) await expect(page.getByTestId('cs-explica-erro')).toContainText(marcada);
    else await expect(page.getByTestId('cs-explica-erro')).toHaveCount(0);
    await page.waitForTimeout(300);
    await expect(page.getByTestId('cs-retorno')).toBeVisible();
    await page.keyboard.press('Enter');
  }
  throw new Error('a prática não terminou');
}

test('aluno do zero: o Enter abre o Módulo 0, não a unidade 1', async ({ page }) => {
  await expect(page.getByTestId('hub-curso')).toContainText('Módulo 0');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-hub.png` });
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('m0-intro')).toBeVisible();
});

// A introdução da lição de kana não tinha áudio.
test('aluno do zero: a introdução da lição de kana é falada, o português e o kana', async ({ page }) => {
  await page.addInitScript(() => {
    const tocados: string[] = [];
    (window as unknown as { __tocados: string[] }).__tocados = tocados;
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      tocados.push(this.src);
      return play.call(this);
    };
  });
  await page.reload();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('m0-intro')).toBeVisible();
  await expect(page.getByTestId('m0-ouvir-intro')).toBeVisible();
  const tocados = () => page.evaluate(() => (window as unknown as { __tocados: string[] }).__tocados);
  // "O ひらがな é a escrita básica...": o português e a palavra em japonês.
  await expect.poll(async () => (await tocados()).some((s) => s.includes('/vozes-pt/')), { timeout: 15_000 }).toBe(true);
  await expect.poll(async () => (await tocados()).some((s) => /\/vozes\/(?!.*vozes-pt)/.test(s)), { timeout: 15_000 }).toBe(true);
});

// Quem saía da lição de kana com Esc caía no mapa, e o Continuar dali pulava para a unidade 1.
test('aluno do zero: o Continuar do mapa também leva ao Módulo 0', async ({ page }) => {
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('m0-intro')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('cs-continuar')).toHaveAttribute('data-passo', 'kana');
  await expect(page.getByTestId('cs-continuar')).toContainText('Módulo 0');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('m0-intro')).toBeVisible();
});

test('quem já lê kana começa pela unidade 1: objetivo, palavras, prática, e o progresso fica salvo', async ({ page }) => {
  // No primeiro acesso o "Já leio kana" fica no quadro de boas-vindas.
  await page.getByTestId('bv-ja-leio').click();
  await expect(page.getByTestId('cs-objetivo')).toContainText('me apresentar');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-objetivo.png` });
  // A unidade 1 explica o que é kanji e furigana antes do primeiro, numa tela só dela.
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-o-que-e-kanji')).toContainText('furigana');
  // Depois do objetivo, sem exercício, a parte seguinte já abre: sem a pausa "Parte 1 feita".
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-intervalo')).toHaveCount(0);

  // Bloco de palavras: a apresentação vem antes de qualquer pergunta.
  await expect(page.getByTestId('cs-parte')).toContainText('Vocabulário');
  await expect(page.getByTestId('cs-pergunta')).toHaveCount(0);
  const total = await passarApresentacao(page);
  expect(total).toBeGreaterThanOrEqual(3);
  expect(total).toBeLessThanOrEqual(5);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-pratica.png` });
  await praticar(page, true);
  await expect(page.getByTestId('cs-intervalo')).toContainText('Parte 2 de');

  // Parar aqui e voltar: o curso continua da parte 3.
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('hub-curso')).toContainText('Parte 3 de');
  await page.reload();
  await expect(page.getByTestId('hub-curso')).toContainText('Parte 3 de');

  // A parte 3 é o kanji das palavras que acabaram de entrar, com a leitura usada nelas.
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-parte')).toContainText('Kanji');
  const cartao = page.getByTestId('apresentacao');
  await expect(cartao).toContainText('se lê');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-kanji.png` });
  await passarApresentacao(page);
  await praticar(page, false);
});

test('a unidade 2 só libera depois da prova da 1; com ela aprovada, abre', async ({ page }) => {
  // As cartas da unidade 1 vêm do motor pelo Vite, que leva uns segundos para subir; com todos os
  // testes em paralelo, já passou de um minuto (04/12/2026).
  test.setTimeout(120_000);
  await page.keyboard.press('u');
  // O mapa tem uma aba por parte do curso; o aluno novo cai no Módulo 0.
  await expect(page.getByTestId('cs-aba')).toHaveCount(3);
  await expect(page.locator('[data-testid="cs-aba"][aria-selected="true"]')).toHaveAttribute('data-aba', 'modulo0');
  await expect(page.getByTestId('cs-modulo0')).toBeVisible();
  await page.locator('[data-testid="cs-aba"][data-aba="A1"]').click();
  const u2 = page.locator('[data-testid="cs-unidade"][data-unidade="a1-02"]');
  await expect(u2).toBeDisabled();
  await expect(u2).toContainText('Libera depois da unidade 1');
  // Setas trocam de aba: a primeira do A2 espera a última do A1 e diz de qual nível é.
  await page.locator('[data-testid="cs-aba"][data-aba="A1"]').press('ArrowRight');
  await expect(page.getByTestId('cs-nivel')).toHaveAttribute('data-nivel', 'A2');
  await expect(page.locator('[data-testid="cs-unidade"][data-unidade="a2-02"]')).toContainText('Libera depois da unidade 1 do A2');
  // No fim do A2, o plano para seguir sozinho (não é unidade).
  await page.getByTestId('cs-depois-a2').locator('summary').click();
  await expect(page.getByTestId('cs-depois-a2')).toContainText('N3');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-mapa.png` });

  await page.evaluate((chave) => {
    const save = JSON.parse(localStorage.getItem(chave) ?? '{}');
    save.games ??= {};
    save.games.curso = { feitos: { 'a1-01': 99 }, concluidas: { 'a1-01': 1 }, provas: { 'a1-01': { melhor: 0.9, aprovada: true, tentativas: 1 } } };
    localStorage.setItem(chave, JSON.stringify(save));
  }, SAVE_KEY);
  // Quem fez a unidade 1 tem as cartas dela (firmarCartas recarrega a página).
  await firmarCartas(page, await cartasDasUnidades(['a1-01']));
  await expect(page.getByTestId('hub-curso')).toContainText('Unidade 2');
  await page.keyboard.press('u');
  await expect(u2).toBeEnabled();
  await expect(page.locator('[data-testid="cs-unidade"][data-unidade="a1-03"]')).toBeDisabled();
  await expect(page.locator('[data-testid="cs-unidade"][data-unidade="a1-01"]')).toContainText('Feita');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-objetivo')).toContainText('números');
});

/** Grava um save de curso e recarrega. */
async function comCurso(page: Page, curso: unknown, comCartas = true): Promise<void> {
  // A unidade aprovada tem as cartas das partes dela; sem elas, o Continuar a traria de volta.
  // `comCartas` false: o teste escolhe as cartas (e não passa pelo Continuar).
  const provas = ((curso as { provas?: Record<string, { aprovada?: boolean }> }).provas ?? {}) as Record<string, { aprovada?: boolean }>;
  const aprovadas = Object.keys(provas).filter((id) => provas[id]?.aprovada);
  if (comCartas && aprovadas.length > 0) await firmarCartas(page, await cartasDasUnidades(aprovadas));
  await page.evaluate(
    ([chave, c, partes]) => {
      // Sem a versão, o site descarta o save: o da página nova pode ainda não ter sido gravado.
      const save = JSON.parse(localStorage.getItem(chave as string) ?? '{"v":2}');
      save.games ??= {};
      // A ordem das partes atual: sem ela, o site trata o save como antigo e recua quem está no meio.
      // `pulouKana`: quem está numa unidade já disse que lê kana (o teste do Módulo 0 passa false).
      save.games.curso = { partes, pulouKana: true, ...(c as object) };
      localStorage.setItem(chave as string, JSON.stringify(save));
    },
    [SAVE_KEY, curso, VERSAO_DAS_PARTES] as const,
  );
  await page.reload();
}

/** Responde a prova inteira: a certa nas `certas` primeiras, a errada no resto. */
async function responderProva(page: Page, certas: number): Promise<number> {
  const total = Number((await page.getByTestId('pv-inicio').textContent())?.match(/(\d+) questões/)?.[1]);
  expect(total).toBeGreaterThan(0);
  await page.keyboard.press('Enter');
  for (let n = 0; n < total; n++) {
    const q = page.getByTestId('pv-questao');
    await expect(q).toHaveAttribute('data-n', String(n + 1));
    const tipo = await q.getAttribute('data-tipo');
    const resposta = (await q.getAttribute('data-resposta')) ?? '';
    if (tipo === 'ditado' || tipo === 'escrever') {
      // Digitar: em kana direto (o campo também aceita romaji).
      await page.getByTestId('pv-campo').fill(n < certas ? resposta : 'ん');
      await page.getByTestId('pv-proxima').click();
      continue;
    }
    if (tipo === 'montar') {
      for (const t of n < certas ? resposta.split(' ') : [resposta.split(' ')[1]!]) await page.locator(`[data-testid="pv-peca"][data-t="${t}"]:not([disabled])`).first().click();
      await page.getByTestId('pv-proxima').click();
      continue;
    }
    const opcoes = page.getByTestId('pv-opcao');
    // Quatro opções, ou três na conversa e na resposta imediata da escuta (como nas unidades).
    await expect.poll(() => opcoes.count()).toBeGreaterThanOrEqual(3);
    const marcas = await opcoes.evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
    const i = n < certas ? marcas.indexOf(true) : marcas.indexOf(false);
    // Sem escolher, Enter não passa: nada avança sozinho.
    await page.keyboard.press('Enter');
    await expect(q).toHaveAttribute('data-n', String(n + 1));
    await page.keyboard.press(String(i + 1));
    await expect(opcoes.nth(i)).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Enter');
  }
  return total;
}

// Avaliação cega (08/12/2026): com duas frases de montar na prova, um montar de 8 peças seguido de
// um de 7 deixava a tela com as peças da anterior, e a frase não dava para montar. U01-ZMJT tem os
// dois nas questões 17 e 18.
test('dois montar seguidos: o segundo abre com as peças dele, e a prova passa', async ({ page }) => {
  await comCurso(page, { feitos: { 'a1-01': 99 }, concluidas: { 'a1-01': 1 } });
  const versao = Number(readFileSync('src/curso/tentativas.ts', 'utf8').match(/VERSAO_DA_PROVA = (\d+)/)?.[1]);
  await page.evaluate(
    ([chave, v]) => {
      const save = JSON.parse(localStorage.getItem(chave as string)!);
      save.games.cursoTentativas = { 'a1-01': { errados: [], praticar: false, dia: '', reprovas: 0, emAndamento: { codigo: 'U01-ZMJT', respostas: [], i: 0, versao: v } } };
      localStorage.setItem(chave as string, JSON.stringify(save));
    },
    [SAVE_KEY, versao] as const,
  );
  await page.reload();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('pv-inicio')).toHaveAttribute('data-codigo', 'U01-ZMJT');
  const total = await responderProva(page, 1e9);
  await expect(page.getByTestId('pv-resultado')).toHaveAttribute('data-aprovada', '1');
  await expect(page.getByTestId('pv-resultado')).toContainText(`${total} de ${total}`);
});

/** A prática do que errou, antes da tentativa seguinte: acerta cada uma até o fim. */
async function praticarErros(page: Page): Promise<void> {
  const pratica = page.getByTestId('pv-pratica');
  await expect(pratica).toBeVisible();
  for (let n = 0; n < 80 && (await pratica.isVisible()); n++) {
    const i = await pratica.getAttribute('data-i');
    // O erro de produção volta como produção: digitar ou montar, e conferir.
    const resposta = await pratica.getAttribute('data-resposta');
    if (resposta !== null && (await page.getByTestId('pv-pratica-campo').count()) > 0) {
      await page.getByTestId('pv-pratica-campo').fill(resposta);
      await page.getByTestId('pv-pratica-conferir').click();
    } else if (resposta !== null) {
      for (const t of resposta.split(' ')) await page.locator(`[data-testid="pv-pratica-peca"][data-t="${t}"]:not([disabled])`).first().click();
      await page.getByTestId('pv-pratica-conferir').click();
    } else await page.locator('[data-testid="pv-pratica-opcao"][data-certa="1"]').click();
    await expect(page.getByTestId('pv-pratica-retorno')).toBeVisible();
    await page.getByTestId('pv-pratica-seguir').click();
    if (await pratica.isVisible()) await expect(pratica).not.toHaveAttribute('data-i', i ?? '');
  }
}

test('com as partes feitas, falta a prova: passando com 80%, a unidade 2 abre', async ({ page }) => {
  await comCurso(page, { feitos: { 'a1-01': 99 }, concluidas: { 'a1-01': 1 } });
  await expect(page.getByTestId('hub-curso')).toContainText('Falta a prova');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('pv-inicio')).toContainText('Passa com 80%');
  await expect(page.getByTestId('pv-inicio')).toHaveAttribute('data-codigo', /^U01-[A-Z2-9]{4}$/);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-prova-inicio.png` });
  const total = await responderProva(page, 1e9);
  const resultado = page.getByTestId('pv-resultado');
  await expect(resultado).toHaveAttribute('data-aprovada', '1');
  await expect(resultado).toContainText(`${total} de ${total}`);
  await expect(resultado).toContainText('unidade 2');
  // As tarefas de uso trazem um jeito de responder, recolhido até a pessoa abrir.
  const modelo = page.getByTestId('pv-modelo').first();
  await expect(modelo).toBeVisible();
  await modelo.locator('summary').click();
  await expect(modelo).toContainText('ラファエル');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-prova-resultado.png` });
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-objetivo')).toContainText('números');
  // A aprovação fica salva.
  await page.reload();
  await expect(page.getByTestId('hub-curso')).toContainText('Unidade 2');
});

test('reprovou: mostra o que errou, revê os cartões, pratica e faz outra prova; a unidade 2 continua trancada', async ({ page }) => {
  await comCurso(page, { feitos: { 'a1-01': 99 }, concluidas: { 'a1-01': 1 } });
  await page.keyboard.press('Enter');
  const codigo = await page.getByTestId('pv-inicio').getAttribute('data-codigo');
  await responderProva(page, 2);
  const resultado = page.getByTestId('pv-resultado');
  await expect(resultado).toHaveAttribute('data-aprovada', '0');
  await expect(resultado).toContainText('O que errou');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('apresentacao')).toHaveAttribute('data-modo', 'de-novo');
  await passarApresentacao(page);
  // Antes da segunda tentativa, pratica o que errou; só então vem a prova nova.
  await praticarErros(page);
  await expect(page.getByTestId('pv-inicio')).toBeVisible();
  await expect(page.getByTestId('pv-inicio')).not.toHaveAttribute('data-codigo', codigo ?? '');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.keyboard.press('u');
  await expect(page.locator('[data-testid="cs-unidade"][data-unidade="a1-02"]')).toBeDisabled();
  await expect(page.locator('[data-testid="cs-unidade"][data-unidade="a1-01"]')).toContainText('Falta a prova');
});

test('sair no meio da prova guarda: a mesma prova volta, e o gabarito dela espera a entrega', async ({ page }) => {
  await comCurso(page, { feitos: { 'a1-01': 99 }, concluidas: { 'a1-01': 1 } });
  await page.keyboard.press('Enter');
  const codigo = (await page.getByTestId('pv-inicio').getAttribute('data-codigo')) ?? '';
  await page.keyboard.press('Enter');
  const q = page.getByTestId('pv-questao');
  await expect(q).toHaveAttribute('data-n', '1');
  await page.keyboard.press('1');
  await page.keyboard.press('Enter');
  await expect(q).toHaveAttribute('data-n', '2');
  await page.keyboard.press('Escape');
  await page.goto(`/?gabarito=${codigo}`);
  await expect(page.getByTestId('im-resposta')).toHaveCount(0);
  await expect(page.locator('main')).toContainText('ainda está aberta');
  await page.goto('/');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('pv-inicio')).toHaveAttribute('data-codigo', codigo);
  await expect(page.getByTestId('pv-retomar')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(q).toHaveAttribute('data-n', '2');
});

test('a prova impressa e o gabarito do mesmo código batem', async ({ page }) => {
  await page.goto('/?imprimir=prova&codigo=U04-K7QH');
  await expect(page.getByTestId('im-codigo')).toHaveText('U04-K7QH');
  await expect(page.getByTestId('im-qr-gabarito').locator('svg')).toBeVisible();
  // A prova da unidade 4 já tem escuta: o áudio dela vem num QR à parte.
  await expect(page.getByTestId('im-qr-escuta').locator('svg')).toBeVisible();
  const questoes = await page.locator('.im-questao').count();
  expect(questoes).toBeGreaterThanOrEqual(10);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-prova-impressa.png`, fullPage: true });
  await page.goto('/?gabarito=u04-k7qh');
  await expect(page.getByTestId('im-resposta')).toHaveCount(questoes);
  await page.goto('/?imprimir=apostila&unidade=a1-04');
  await expect(page.getByTestId('im-apostila')).toBeVisible();
  await page.goto('/?imprimir=escrita&unidade=a1-04');
  await expect(page.locator('.im-caixa.modelo').first()).toBeVisible();
});

test('o código digitado no mapa abre o gabarito', async ({ page }) => {
  await page.keyboard.press('u');
  await page.getByTestId('cs-codigo').fill('u04 zzzz');
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.getByRole('button', { name: 'Ver o gabarito' }).click()]);
  await expect(popup.getByTestId('im-gabarito')).toBeVisible();
});

/** A checagem das unidades puladas: acerta tudo. */
async function responderChecagem(page: Page): Promise<void> {
  const q = page.locator('[data-testid="nv-questao"][data-unidade="checagem"]');
  await expect(q).toBeVisible();
  for (let n = 0; n < 20 && (await q.isVisible()); n++) {
    const antes = await q.locator('.gr-tag').textContent();
    await page.locator('[data-testid="nv-opcao"][data-certa="1"]').click();
    if (await q.isVisible()) await expect(q.locator('.gr-tag')).not.toHaveText(antes ?? '');
  }
}

test('nivelamento: parar ou errar depois de pular uma unidade sem checagem leva à checagem, e Esc nela não pula nada', async ({ page }) => {
  await page.keyboard.press('u');
  await page.getByTestId('cs-nivelamento').click();
  await page.keyboard.press('Enter');
  for (let i = 0; i < 6; i++) {
    await expect(page.getByTestId('nv-questao')).toHaveAttribute('data-unidade', 'a1-01');
    await page.locator('[data-testid="nv-opcao"][data-certa="1"]').click();
  }
  await expect(page.getByTestId('nv-questao')).toHaveAttribute('data-unidade', 'a1-02');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('nv-questao')).toHaveAttribute('data-unidade', 'checagem');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('nv-fim')).toContainText('unidade 1');
  const save = await page.evaluate((chave) => JSON.parse(localStorage.getItem(chave) ?? '{}'), SAVE_KEY);
  expect(save.games.curso.provas?.['a1-01']).toBeUndefined();
  // Um por dia: o nivelamento de novo hoje não abre.
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  await page.keyboard.press('u');
  await page.getByTestId('cs-nivelamento').click();
  await expect(page.getByTestId('nv-amanha')).toBeVisible();
  await expect(page.getByTestId('nv-comecar')).toHaveCount(0);
});

test('nivelamento: "Não sei" na unidade 1 começa o curso nela, sem pular nada', async ({ page }) => {
  await page.keyboard.press('u');
  await page.getByTestId('cs-nivelamento').click();
  await page.keyboard.press('Enter');
  for (let i = 0; i < 6; i++) {
    await expect(page.getByTestId('nv-questao')).toHaveAttribute('data-unidade', 'a1-01');
    await page.keyboard.press('0');
  }
  await expect(page.getByTestId('nv-fim')).toContainText('unidade 1');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-objetivo')).toBeVisible();
});

test('nivelamento: quem acerta a unidade 1 pula para a 2', async ({ page }) => {
  await page.keyboard.press('u');
  await page.getByTestId('cs-nivelamento').click();
  await page.keyboard.press('Enter');
  for (let i = 0; i < 6; i++) {
    await expect(page.getByTestId('nv-questao')).toHaveAttribute('data-unidade', 'a1-01');
    const marcas = await page.getByTestId('nv-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
    await page.keyboard.press(String(marcas.indexOf(true) + 1));
  }
  await expect(page.getByTestId('nv-questao')).toHaveAttribute('data-unidade', 'a1-02');
  // Parar não confirma a unidade 1 sem a checagem dela.
  await page.keyboard.press('Escape');
  await responderChecagem(page);
  await expect(page.getByTestId('nv-fim')).toContainText('unidade 2');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-objetivo')).toContainText('números');
});

test('com o progresso zerado o KanjiMon mostra o cadeado no cartão e, aberto, espera o curso ensinar kanji', async ({ page }) => {
  // O "Jogar agora" não destaca jogo trancado: leva ao curso.
  await expect(page.getByTestId('play-now')).toHaveAttribute('data-trancado', 'sim');
  await expect(page.getByTestId('tile-abre-kanjimon')).toContainText(/Abre depois da unidade \d+ do A1/);
  await page.getByTestId('tile-kanjimon').click();
  await expect(page.getByTestId('ainda-no-curso')).toBeVisible();
  await page.getByTestId('ainda-voltar').click();
  await expect(page.getByTestId('play-now')).toBeVisible();
});

test.describe('curso aprovado', () => {
  test.use({ cursoFeito: true });

  test('os jogos continuam no fliperama: Jogar agora abre o KanjiMon', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('play-now').click();
    await expect(page.getByTestId('apresentacao')).toBeVisible();
  });
});

test('aula, gramática com exemplo e montar frases: tudo no ritmo da pessoa', async ({ page }) => {
  // Fluxo longo (acha a aula recarregando parte por parte, depois faz a aula, a gramática e o montar).
  test.setTimeout(60_000);
  // Acha a parte da aula na unidade 1, abrindo o curso em cada parte até chegar nela.
  let achou = false;
  for (let parte = 1; parte < 30 && !achou; parte++) {
    await comCurso(page, { feitos: { 'a1-01': parte }, concluidas: {} });
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('cs-parte')).toBeVisible();
    achou = ((await page.getByTestId('cs-parte').textContent()) ?? '').includes('Aula');
  }
  expect(achou).toBe(true);
  const quadro = page.getByTestId('cs-aula');
  await expect(quadro).toHaveAttribute('data-i', '0');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-aula.png` });
  // Não passa sozinho.
  await page.waitForTimeout(800);
  await expect(quadro).toHaveAttribute('data-i', '0');
  const n = Number((await quadro.locator('.gr-tag').textContent())?.match(/de (\d+)/)?.[1]);
  // Aula e gramática não têm exercício: a parte seguinte abre direto, sem intervalo.
  for (let i = 0; i < n; i++) await page.keyboard.press('Enter');

  // Gramática: o cartão traz o exemplo com furigana.
  await expect(page.getByTestId('cs-parte')).toContainText('Gramática');
  await expect(page.locator('.ap-exemplo ruby').first()).toBeVisible();
  await passarApresentacao(page);

  // Montar frases: toda peça entra, Backspace tira a última e o Enter confere no fim. A primeira frase
  // vai montada na ordem embaralhada (errada): mostra a certa e volta no fim; as outras, na ordem certa.
  await expect(page.getByTestId('cs-parte')).toContainText('Montar frases');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-montar.png` });
  let primeira = true;
  for (let volta = 0; volta < 16; volta++) {
    if (await page.getByTestId('cs-intervalo').isVisible()) break;
    const montar = page.getByTestId('cs-montar');
    await expect(montar).toBeVisible();
    const pt = await montar.locator('.cs-montar-pt').textContent();
    const pecas = page.getByTestId('cs-peca');
    // As peças que sobram (data-n="-1") não entram na frase.
    const daFrase = (await pecas.evaluateAll((bs) => bs.map((b) => Number(b.getAttribute('data-n'))))).filter((n) => n >= 0).sort((x, y) => x - y);
    const total = daFrase.length;
    if (primeira) {
      // Põe uma, tira com Backspace, e depois todas na ordem em que aparecem.
      await pecas.first().click();
      await expect(page.locator('.cs-montada .cs-peca.posta')).toHaveCount(1);
      await page.keyboard.press('Backspace');
      await expect(page.locator('.cs-montada .cs-peca.posta')).toHaveCount(0);
      for (let k = 0; k < total; k++) await pecas.first().click();
    } else {
      for (const n of daFrase) await page.locator(`[data-testid="cs-peca"][data-n="${n}"]`).first().click();
    }
    // Enter antes de a última peça aparecer posta chegava ao montar ainda incompleto e não conferia
    // (falhou assim no GitHub Actions, que é mais lento).
    await expect(page.locator('.cs-montada .cs-peca.posta')).toHaveCount(total);
    await expect(page.getByTestId('cs-retorno')).toHaveCount(0);
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('cs-retorno')).toBeVisible();
    if (primeira && (await page.getByTestId('cs-montar-certa').isVisible())) await expect(page.getByTestId('cs-retorno')).toContainText('volta no fim');
    if (!primeira) await expect(page.getByTestId('cs-retorno')).toContainText('Isso');
    primeira = false;
    await page.waitForTimeout(300);
    await expect(montar.locator('.cs-montar-pt')).toHaveText(pt ?? '');
    await page.keyboard.press('Enter');
  }
  await expect(page.getByTestId('cs-intervalo')).toBeVisible();
});

/**
 * Abre a unidade na parte cujo nome contém `nome`, abrindo o curso em cada parte até chegar nela.
 * As unidades antes dela ficam com a prova aprovada.
 */
async function irParaParte(page: Page, nome: string, unidade = 'a1-01'): Promise<void> {
  const n = Number(unidade.slice(-2));
  const provas = Object.fromEntries(Array.from({ length: n - 1 }, (_, i) => [`a1-${String(i + 1).padStart(2, '0')}`, { melhor: 1, aprovada: true, tentativas: 1 }]));
  for (let parte = 1; parte < 40; parte++) {
    await comCurso(page, { feitos: { [unidade]: parte }, concluidas: {}, provas, modulo0: 99 });
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('cs-parte')).toBeVisible();
    if (((await page.getByTestId('cs-parte').textContent()) ?? '').includes(nome)) return;
  }
  throw new Error(`parte ${nome} não encontrada`);
}

// Auditoria de 03/12/2026: no caminho obrigatório não havia português → japonês digitado nem escrita livre.
test('escrever: do português para o japonês digitando, e a escrita livre comparada com o modelo', async ({ page }) => {
  test.setTimeout(90_000);
  await irParaParte(page, 'Escrever');
  const esc = page.getByTestId('cs-escrever');
  await expect(esc).toHaveAttribute('data-tipo', 'palavra');
  const campo = page.getByTestId('cs-escrever-campo');
  await expect(campo).toBeFocused();
  // A errada mostra a certa e volta no fim.
  await campo.fill('a');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-retorno')).toContainText('volta no fim');
  await page.keyboard.press('Enter');
  for (let volta = 0; volta < 20 && (await esc.isVisible()); volta++) {
    await campo.fill((await esc.getAttribute('data-resposta')) ?? '');
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('cs-retorno')).toContainText('Isso');
    await page.keyboard.press('Enter');
  }
  // Sua vez: sem a professora no ar (o preview não tem nuvem), não tem pular; com 2 frases, compara
  // com um jeito de responder.
  const livre = page.getByTestId('cs-escrever-livre');
  await expect(livre).toBeVisible();
  await expect(page.getByTestId('cs-escrever-pular')).toHaveCount(0);
  await expect(page.getByTestId('cs-escrever-comparar')).toBeDisabled();
  await page.getByTestId('cs-escrever-texto').fill('watashi ha raphaeru desu');
  await expect(page.getByTestId('cs-escrever-kana')).toContainText('わたし');
  await expect(page.getByTestId('cs-escrever-comparar')).toBeDisabled();
  await page.getByTestId('cs-escrever-texto').fill('watashi ha raphaeru desu. burajiru jin desu.');
  await page.getByTestId('cs-escrever-comparar').click();
  await expect(page.getByTestId('cs-escrever-modelo')).toContainText('Um jeito de responder');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-escrever.png` });
  await page.keyboard.press('Enter');
  await expect(livre).toHaveCount(0);
});

test('diálogo: ouvir sem tradução, responder e só depois repetir com a tradução', async ({ page }) => {
  test.setTimeout(60_000);
  await irParaParte(page, 'Diálogo');
  const d = page.getByTestId('cs-dialogo');
  await expect(d).toHaveAttribute('data-fase', 'ouvir');
  await expect(d.locator('.lc-ex-pt')).toHaveCount(0);
  // As falas escondidas numa faixa curta: antes eram 500 px de balões vazios para rolar.
  const oculto = await page.getByTestId('cs-dialogo-oculto').boundingBox();
  expect(oculto?.height ?? 999).toBeLessThan(160);
  await page.keyboard.press('Enter');
  await expect(d).toHaveAttribute('data-fase', 'pergunta');
  await expect(page.getByTestId('cs-dialogo-pergunta')).toContainText('?');
  // Sem responder, não segue.
  await page.keyboard.press('Enter');
  await expect(d).toHaveAttribute('data-fase', 'pergunta');
  const marcas = await page.getByTestId('cs-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
  await page.keyboard.press(String(marcas.indexOf(false) + 1));
  await expect(page.getByTestId('cs-retorno')).toContainText('A resposta é');
  // No erro, a fala que responde aparece com a tradução.
  await expect(page.getByTestId('cs-dialogo-resposta').locator('.lc-ex-pt')).toHaveCount(1);
  if (SHOTS) {
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${SHOTS}/curso-dialogo-pergunta.png` });
  }
  await page.keyboard.press('Enter');
  await expect(d).toHaveAttribute('data-fase', 'repetir');
  await expect(d.locator('.lc-ex-pt')).toHaveCount(1);
  const falas = await d.locator('.cs-falas li').count();
  expect(falas).toBe(1);
  for (let i = 0; i < 20 && (await d.isVisible()); i++) await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-intervalo')).toBeVisible();
});

test('palavras em uso: a frase errada volta no fim, e a parte só acaba com todas certas', async ({ page }) => {
  test.setTimeout(90_000);
  const uso = page.getByTestId('cs-uso');
  // O contador é "1 de N": o erro não aumenta o N, aparece à parte ("+1 para rever").
  const deN = async () => Number(((await uso.locator('.gr-tag').textContent()) ?? '').match(/de (\d+)/)?.[1]);
  // A frase de uso vai logo depois do trecho que ensina tudo o que ela usa, então há parte de uso
  // com uma frase só (a primeira da a1-01, desde os cumprimentos): aqui vale a primeira com mais.
  let total = 0;
  for (let parte = 1; parte < 40 && total < 2; parte++) {
    await comCurso(page, { feitos: { 'a1-01': parte }, concluidas: {}, provas: {}, modulo0: 99 });
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('cs-parte')).toBeVisible();
    if (((await page.getByTestId('cs-parte').textContent()) ?? '').includes('Palavras em uso')) total = await deN();
  }
  expect(total).toBeGreaterThan(1);
  // Sem responder, não segue.
  await page.keyboard.press('Enter');
  await expect(uso).toHaveAttribute('data-i', '0');
  // Uma de cada 3 vem do português para o japonês, digitada (a certa está em data-kana para o teste).
  const responder = async (certo: boolean) => {
    const campo = page.getByTestId('cs-uso-texto');
    if (await campo.count()) {
      await campo.fill(certo ? ((await campo.getAttribute('data-kana')) ?? '') : 'zzz');
      await campo.press('Enter');
      return;
    }
    const marcas = await page.getByTestId('cs-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
    expect(marcas.filter(Boolean)).toHaveLength(1);
    await page.keyboard.press(String(marcas.indexOf(certo) + 1));
  };
  await responder(false);
  await expect(page.getByTestId('cs-retorno')).toContainText('volta no fim');
  await page.keyboard.press('Enter');
  await expect(uso).toHaveAttribute('data-i', '1');
  // Errou: o total não cresce, a volta aparece à parte.
  expect(await deN()).toBe(total);
  await expect(uso.locator('.gr-tag')).toContainText(`2 de ${total} · +1 para rever`);
  for (let i = 0; i < total + 2 && (await uso.isVisible()); i++) {
    await responder(true);
    await expect(page.getByTestId('cs-retorno')).toHaveText('Isso.');
    await page.keyboard.press('Enter');
  }
  await expect(page.getByTestId('cs-intervalo')).toBeVisible();
  // A voz da última frase para no intervalo, e a legenda dela não fica por cima.
  await expect(page.getByTestId('legenda')).toHaveCount(0);
});

test('gramática com a tabela de formas e o exercício de transformar', async ({ page }) => {
  test.setTimeout(60_000);
  // Unidade 5: o primeiro cartão é o da forma ます.
  await irParaParte(page, 'Gramática', 'a1-05');
  const tabela = page.getByTestId('ap-formas');
  await expect(tabela).toBeVisible();
  await expect(tabela).toContainText('Como se forma');
  await expect(tabela.locator('tbody tr')).toHaveCount(4);
  await expect(tabela.locator('rt').first()).toBeAttached();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-tabela-formas.png` });
  await passarApresentacao(page);

  await expect(page.getByTestId('cs-parte')).toContainText('Formas');
  const formas = page.getByTestId('cs-formas');
  const total = () => formas.locator('.gr-tag').textContent().then((t) => Number(t?.match(/de (\d+)/)?.[1]));
  const n = await total();
  // Errar a primeira: a forma certa e a regra aparecem, e a pergunta volta no fim.
  await page.keyboard.press('Enter');
  await expect(formas).toHaveAttribute('data-i', '0');
  // A primeira pode ser a digitada (o sorteio escolhe qual item de cada ponto se digita).
  const primeiraDigitada = (await page.getByTestId('cs-formas-texto').count()) > 0;
  let marcas: boolean[] = [];
  if (primeiraDigitada) {
    await page.getByTestId('cs-formas-texto').fill('ぜんぜんちがう');
    await page.getByTestId('cs-conferir').click();
  } else {
    marcas = await page.getByTestId('cs-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
    await page.keyboard.press(String(marcas.indexOf(false) + 1));
  }
  await expect(page.getByTestId('cs-retorno')).toContainText('Esta volta no fim');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-formas-erro.png` });
  // O total não cresce no erro (soava como castigo): a que volta aparece à parte.
  expect(await total()).toBe(n);
  await expect(formas.locator('.gr-tag')).toContainText('+1 para rever');
  if (primeiraDigitada) await page.getByTestId('cs-seguir').click();
  else await page.keyboard.press('Enter');
  for (let i = 1; i <= n; i++) {
    await expect(formas).toHaveAttribute('data-i', String(i));
    const campo = page.getByTestId('cs-formas-texto');
    const digitada = (await campo.count()) > 0;
    if (digitada) {
      // O item digitado de cada ponto: escreve a forma certa e confere.
      await campo.fill((await campo.getAttribute('data-certa')) ?? '');
      await page.getByTestId('cs-conferir').click();
    } else {
      marcas = await page.getByTestId('cs-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
      await page.keyboard.press(String(marcas.indexOf(true) + 1));
    }
    await expect(page.getByTestId('cs-retorno')).toContainText('Isso');
    if (digitada) await page.getByTestId('cs-seguir').click();
    else await page.keyboard.press('Enter');
  }
  await expect(page.getByTestId('cs-intervalo')).toBeVisible();
});

test('completar, ditado e leitura com shadowing: nada passa sem a pessoa', async ({ page }) => {
  test.setTimeout(60_000);
  await irParaParte(page, 'Completar');
  const completar = page.getByTestId('cs-completar');
  const n = Number((await completar.locator('.gr-tag').textContent())?.match(/de (\d+)/)?.[1]);
  for (let i = 0; i < n; i++) {
    await expect(completar).toHaveAttribute('data-i', String(i));
    // Sem escolher, Enter não segue.
    await page.keyboard.press('Enter');
    await expect(completar).toHaveAttribute('data-i', String(i));
    const marcas = await page.getByTestId('cs-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
    await page.keyboard.press(String(marcas.indexOf(i === 0 ? false : true) + 1));
    await expect(page.getByTestId('cs-retorno')).toContainText(i === 0 ? 'A peça é' : 'Isso');
    // No erro, a regra do ponto volta junto (só a peça certa não explica por quê).
    if (i === 0 && (await completar.getAttribute('data-ponto'))?.startsWith('leitura:') !== true) await expect(page.getByTestId('cs-explica-erro')).not.toBeEmpty();
    if (i === 0 && SHOTS) await page.screenshot({ path: `${SHOTS}/curso-completar.png` });
    await page.keyboard.press('Enter');
  }
  await expect(page.getByTestId('cs-intervalo')).toBeVisible();
  await page.keyboard.press('Enter');

  await expect(page.getByTestId('cs-parte')).toContainText('Ditado');
  const campo = page.getByTestId('cs-ditado-campo');
  await expect(campo).toBeFocused();
  // A frase toca, mas a legenda não aparece: ela escrevia a resposta do ditado.
  await page.waitForTimeout(1500);
  await expect(page.getByTestId('legenda')).toHaveCount(0);
  // Digitar em romaji vira kana na hora; o R no campo é letra, não "repetir".
  await campo.pressSequentially('watashi');
  await expect(page.getByTestId('cs-ditado-kana')).toHaveText('わたし');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-retorno')).toContainText('Compare');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-ditado.png` });
  await expect(page.getByTestId('cs-retorno')).toContainText('volta no fim');
  const ditado = page.getByTestId('cs-ditado');
  // A errada já entrou no fim da fila, mas o total fica o mesmo: ela aparece à parte, "+1 para rever".
  await expect(ditado.locator('.gr-tag')).toContainText('+1 para rever');
  const d = Number((await ditado.locator('.gr-tag').textContent())?.match(/de (\d+)/)?.[1]);
  const primeira = await ditado.locator('.cs-ditado-kana.certa').textContent();
  await page.keyboard.press('Enter');
  // As outras também erradas: cada uma volta uma vez no fim, e a segunda volta não volta mais.
  for (let i = 1; i < d; i++) {
    await campo.fill('a');
    await expect(page.getByTestId('cs-ditado-kana')).toHaveText('あ');
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('cs-retorno')).toContainText('volta no fim');
    await page.keyboard.press('Enter');
  }
  await expect(ditado).toHaveAttribute('data-de-novo', 'sim');
  await expect(ditado.locator('.gr-tag')).toContainText(`Revendo 1 de ${d}`);
  // A primeira que errou é a primeira a voltar; agora certa.
  await campo.fill(primeira!.trim());
  await expect(page.getByTestId('cs-ditado-kana')).toHaveText(primeira!.trim());
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-retorno')).toContainText('Isso');
  await page.keyboard.press('Enter');
  for (let i = 1; i < d; i++) {
    await campo.fill('a');
    await expect(page.getByTestId('cs-ditado-kana')).toHaveText('あ');
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('cs-retorno')).toContainText('Ainda não');
    await page.keyboard.press('Enter');
  }
  await expect(page.getByTestId('cs-intervalo')).toBeVisible();
  await page.keyboard.press('Enter');

  await expect(page.getByTestId('cs-parte')).toContainText('Leitura');
  await expect(page.locator('.cs-leitura-pt')).toHaveCount(0);
  // As perguntas do texto vêm antes da tradução: sem responder, não tem "Ver a tradução".
  await expect(page.getByTestId('cs-traducao')).toHaveCount(0);
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-leitura-pergunta')).toBeVisible();
  while (await page.getByTestId('cs-leitura-pergunta').count()) {
    await page.keyboard.press('1');
    await expect(page.getByTestId('cs-retorno')).toBeVisible();
    await page.keyboard.press('Enter');
  }
  await expect(page.getByTestId('cs-leitura')).toBeVisible();
  await page.keyboard.press('t');
  await expect(page.locator('.cs-leitura-pt').first()).toBeVisible();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-leitura.png` });
  await page.keyboard.press('Enter');
  const sh = page.getByTestId('cs-shadowing');
  await expect(sh).toHaveAttribute('data-i', '0');
  await page.waitForTimeout(600);
  await expect(sh).toHaveAttribute('data-i', '0');
  const f = Number((await sh.locator('.gr-tag').textContent())?.match(/de (\d+)/)?.[1]);
  for (let i = 0; i < f; i++) await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-intervalo')).toBeVisible();
});

test('simulado do A1 no formato do JLPT: aprovado, mostra a escala e abre o certificado com o nome', async ({ page }) => {
  const provas: Record<string, unknown> = {};
  for (let n = 1; n <= 19; n++) provas[`a1-${String(n).padStart(2, '0')}`] = { melhor: 0.9, aprovada: true, tentativas: 1 };
  await comCurso(page, { feitos: { 'a1-20': 99 }, concluidas: { 'a1-20': 1 }, provas });
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('pv-inicio')).toContainText('JLPT N5');
  await responderProva(page, 1e9);
  const resultado = page.getByTestId('pv-resultado');
  await expect(resultado).toHaveAttribute('data-aprovada', '1');
  await expect(page.getByTestId('pv-jlpt')).toContainText('180 de 180');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-simulado.png` });
  await page.getByTestId('pv-nome').fill('Rafael');
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.getByTestId('pv-abrir-certificado').click()]);
  await expect(popup.getByTestId('im-cert-nome')).toHaveText('Rafael');
  if (SHOTS) await popup.screenshot({ path: `${SHOTS}/curso-certificado.png` });
});

test('Módulo 0: a lição de kana apresenta, treina e marca o lote como feito', async ({ page }) => {
  await page.keyboard.press('u');
  await page.locator('[data-testid="cs-licao-kana"][data-id="m0-1"]').click();
  await expect(page.getByTestId('m0-intro')).toContainText('vogais');
  await page.keyboard.press('Enter');
  await passarApresentacao(page);
  const treino = page.getByTestId('m0-treino');
  await expect(treino).toBeVisible();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-modulo0.png` });
  const n = Number((await treino.locator('.gr-tag').textContent())?.match(/de (\d+)/)?.[1]);
  for (let i = 0; i < n; i++) {
    await expect(treino).toHaveAttribute('data-i', String(i));
    const marcas = await page.getByTestId('m0-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
    await page.keyboard.press(String(marcas.indexOf(true) + 1));
    await page.keyboard.press('Enter');
  }
  // O lote seguinte da mesma lição começa pela apresentação; o progresso fica salvo.
  await expect(page.locator('[data-testid="m0-treino"]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-testid="cs-licao-kana"][data-id="m0-1"]')).toContainText('1 de 3');
});

test('Módulo 0: a lição dos sons que o brasileiro troca explica cada som e treina os pares', async ({ page }) => {
  await page.keyboard.press('u');
  await page.getByTestId('cs-licao-sons').click();
  const tela = page.getByTestId('m0-sons');
  await expect(tela).toHaveAttribute('data-som', 'longa');
  await expect(page.getByTestId('m0-sons-par').first()).toContainText('おばあさん');
  // Um Enter por som explicado; o último abre o treino.
  for (let i = 0; i < SONS_TROCADOS.length; i++) await page.keyboard.press('Enter');
  const treino = page.getByTestId('m0-sons-treino');
  await expect(treino).toBeVisible();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-modulo0-sons.png` });
  const n = Number((await treino.locator('.gr-tag').textContent())?.match(/de (\d+)/)?.[1]);
  for (let i = 0; i < n; i++) {
    await expect(treino).toHaveAttribute('data-i', String(i));
    const marcas = await page.getByTestId('m0-sons-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
    await page.keyboard.press(String(marcas.indexOf(true) + 1));
    await page.keyboard.press('Enter');
  }
  await expect(page.getByTestId('m0-sons-fim')).toContainText(`${n} de ${n}`);
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-licao-sons')).toBeVisible();
});

// O aluno pediu: treinar a unidade num jogo, sem cair no conteúdo inteiro do fliperama.
test('praticar a unidade num jogo: o KanjiMon abre com a faixa do treino e a saída volta ao mapa do curso', async ({ page }) => {
  await comCurso(page, { feitos: { 'a1-01': 99 }, concluidas: { 'a1-01': 1 } });
  await page.keyboard.press('u');
  // Só a unidade já estudada oferece treino: nada de jogo com o que não foi ensinado.
  await expect(page.locator('[data-testid="cs-unidade"][data-unidade="a1-02"]')).toBeDisabled();
  await page.locator('[data-testid="cs-unidade"][data-unidade="a1-01"]').click();
  await page.locator('[data-testid="cs-praticar-jogo"][data-jogo="kanjimon"]').click();
  await expect(page.getByTestId('faixa-treino')).toContainText('Treino da unidade 1');
  // A primeira apresentação do KanjiMon é de um kanji da unidade 1.
  await expect(page.getByTestId('apresentacao')).toBeVisible();
  const item = (await page.getByTestId('apresentacao').getAttribute('data-item')) ?? '';
  expect(['日', '本', '人', '国', '何', '名', '前', '学', '生', '語']).toContain(item.replace(/^k:/, '').replace(/#.*/, ''));
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-praticar.png` });
  await page.getByTestId('faixa-treino-voltar').click();
  await expect(page.getByTestId('faixa-treino')).toHaveCount(0);
  await expect(page.locator('[data-testid="cs-unidade"][data-unidade="a1-01"]')).toBeVisible();
});

// O aluno pediu: a revisão antes da unidade era uma lista para ler, sempre as mesmas cinco palavras.
test('antes da unidade 2, três perguntas das palavras vistas da unidade 1; depois começa a unidade', async ({ page }) => {
  const vistas = ['わたし', 'あなた', '名前', '日本'];
  await firmarCartas(page, vistas.map((p) => `w:${p}#meaning`));
  await comCurso(page, { feitos: { 'a1-01': 99 }, concluidas: { 'a1-01': 1 }, provas: { 'a1-01': { melhor: 0.9, aprovada: true, tentativas: 1 } } }, false);
  await page.keyboard.press('u');
  await page.locator('[data-testid="cs-unidade"][data-unidade="a1-02"]').click();
  await page.getByTestId('cs-comecar-unidade').click();
  await expect(page.getByTestId('cs-aquecimento')).toContainText('3 perguntas da unidade 1');
  await page.keyboard.press('Enter');
  const perguntas = new Set<string>();
  for (let volta = 0; volta < 20 && (await page.getByTestId('cs-pergunta').isVisible()); volta++) {
    const pergunta = page.getByTestId('cs-pergunta');
    perguntas.add((await pergunta.getAttribute('data-item')) ?? '');
    const certas = await page.getByTestId('cs-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
    await page.keyboard.press(String(certas.indexOf(true) + 1));
    await expect(page.getByTestId('cs-retorno')).toBeVisible();
    await page.waitForTimeout(300);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
  }
  expect([...perguntas].length).toBe(3);
  for (const id of perguntas) expect(vistas.map((p) => `w:${p}`)).toContain(id);
  await expect(page.getByTestId('cs-objetivo')).toHaveCount(0);
  await expect(page.getByTestId('cs-pergunta')).toHaveCount(0);
});

// O aluno pediu: escuta de número e de telefone, não só ler os números.
test('ouvir números: toca o número, o errado volta no fim com o kana do que foi dito', async ({ page }) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => {
    const tocados: string[] = [];
    (window as unknown as { __tocados: string[] }).__tocados = tocados;
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      tocados.push(this.src);
      return play.call(this);
    };
  });
  await irParaParte(page, 'Ouvir números', 'a1-02');
  const n = page.getByTestId('cs-numeros');
  await expect(n).toBeVisible();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __tocados: string[] }).__tocados.some((s) => s.includes('/vozes/')))).toBe(true);
  await expect(n.locator('.gr-tag')).toHaveText('Ouvir números · 1 de 8');
  const marcas = await page.getByTestId('cs-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
  expect(marcas).toHaveLength(4);
  await page.keyboard.press(String(marcas.indexOf(false) + 1));
  await expect(page.getByTestId('cs-retorno')).toContainText('volta no fim');
  await expect(page.getByTestId('cs-retorno')).toContainText(/[ぁ-んァ-ン]/);
  await page.keyboard.press('Enter');
  await expect(n.locator('.gr-tag')).toHaveText('Ouvir números · 2 de 8 · +1 para rever');
  for (let i = 0; i < 12 && (await n.isVisible()); i++) {
    const certas = await page.getByTestId('cs-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
    await page.keyboard.press(String(certas.indexOf(true) + 1));
    await expect(page.getByTestId('cs-retorno')).toContainText('Isso');
    await page.keyboard.press('Enter');
  }
  await expect(page.getByTestId('cs-intervalo')).toBeVisible();
});

// O aluno pediu: o cartão do kanji só com a leitura de agora; as outras atrás de "Ver mais".
test('cartão do kanji: as outras leituras ficam fechadas em "Ver mais"', async ({ page }) => {
  test.setTimeout(60_000);
  await irParaParte(page, 'Kanji');
  const cartao = page.getByTestId('apresentacao');
  await expect(cartao).toBeVisible();
  for (let i = 0; i < 6 && (await page.getByTestId('ap-mais').count()) === 0; i++) await page.keyboard.press('Enter');
  const mais = page.getByTestId('ap-mais');
  await expect(mais).toBeVisible();
  await expect(mais.locator('.ap-explica')).toBeHidden();
  await expect(cartao.locator('.ap-texto > .ap-explica')).not.toContainText('Mais adiante');
  await mais.locator('summary').click();
  await expect(mais.locator('.ap-explica')).toContainText(/Mais adiante|Você já viu/);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-kanji-ver-mais.png` });
});

// O aluno pediu: ler palavras inteiras, um teste do Módulo 0 e uma folha de escrita de kana.
test('Módulo 0: no fim da lição, palavras inteiras para ler; a errada volta no fim', async ({ page }) => {
  await comCurso(page, { feitos: {}, concluidas: {}, modulo0: 2, pulouKana: false });
  await page.keyboard.press('u');
  await page.locator('[data-testid="cs-licao-kana"][data-id="m0-1"]').click();
  // Reaberta no meio, a lição diz onde parou e oferece um lembrete; aqui, seguir direto.
  await expect(page.getByTestId('m0-retomada')).toContainText('Você parou no lote 3');
  await page.keyboard.press('p');
  await passarApresentacao(page);
  const treino = page.getByTestId('m0-treino');
  for (let i = 0; i < 20 && (await treino.getAttribute('data-tipo')) === 'kana'; i++) {
    const marcas = await page.getByTestId('m0-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
    await page.keyboard.press(String(marcas.indexOf(true) + 1));
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
  }
  await expect(treino).toHaveAttribute('data-tipo', 'palavra');
  await expect(treino.locator('.gr-tag')).toContainText('Ler palavras · 1 de 4');
  await expect(page.getByTestId('m0-escrito')).toHaveText(/^[ぁ-ゖァ-ヺー]+$/);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-modulo0-palavras.png` });
  const marcas = await page.getByTestId('m0-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
  await page.keyboard.press(String(marcas.indexOf(false) + 1));
  await expect(page.getByTestId('m0-retorno')).toContainText('quer dizer');
  await expect(page.getByTestId('m0-retorno')).toContainText('volta no fim');
  await page.keyboard.press('Enter');
  await expect(treino.locator('.gr-tag')).toContainText('2 de 4 · +1 para rever');
  for (let i = 0; i < 6 && (await treino.isVisible()); i++) {
    const certas = await page.getByTestId('m0-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
    await page.keyboard.press(String(certas.indexOf(true) + 1));
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
  }
  await expect(page.getByTestId('m0-fim')).toBeVisible();
});

test('teste do Módulo 0: aparece com o módulo feito, dá a nota e guarda a melhor', async ({ page }) => {
  test.setTimeout(60_000);
  await comCurso(page, { feitos: {}, concluidas: {}, modulo0: 99 });
  await page.keyboard.press('u');
  // Com o módulo feito, o mapa abre no A1; o teste fica na aba do Módulo 0.
  await page.locator('[data-testid="cs-aba"][data-aba="modulo0"]').click();
  await page.getByTestId('cs-teste-kana').click();
  await expect(page.getByTestId('m0-teste-inicio')).toContainText('80%');
  await page.keyboard.press('Enter');
  const treino = page.getByTestId('m0-treino');
  await expect(treino).toBeVisible();
  const total = Number((await treino.locator('.gr-tag').textContent())?.match(/de (\d+)/)?.[1]);
  expect(total).toBeGreaterThanOrEqual(20);
  for (let i = 0; i < total; i++) {
    await expect(treino).toHaveAttribute('data-i', String(i));
    const marcas = await page.getByTestId('m0-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
    // Erra a primeira: no teste nada volta, a fila não cresce.
    await page.keyboard.press(String((i === 0 ? marcas.indexOf(false) : marcas.indexOf(true)) + 1));
    if (i === 0) await expect(page.getByTestId('m0-retorno')).not.toContainText('volta no fim');
    await page.keyboard.press('Enter');
  }
  const resultado = page.getByTestId('m0-teste-resultado');
  await expect(resultado).toHaveAttribute('data-passou', '1');
  await expect(resultado).toContainText(`${total - 1} de ${total}`);
  await expect(page.getByTestId('m0-teste-errados')).toBeVisible();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-modulo0-teste.png` });
  // Passou: o Enter segue o curso (a unidade 1); a nota fica no mapa.
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-objetivo')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('[data-testid="cs-aba"][data-aba="modulo0"]').click();
  await expect(page.getByTestId('cs-teste-kana')).toContainText(`${Math.round(((total - 1) / total) * 100)}%`);
});

// O aluno do zero, terceira rodada: o teste do módulo nunca aparecia no Continuar, as lições longas
// não tinham pausa entre os lotes e o fim da lição levava ao mapa.
test('Módulo 0 no Continuar: pausa entre os lotes, o fim segue o curso e o teste entra no caminho', async ({ page }) => {
  test.setTimeout(90_000);
  await comCurso(page, { feitos: {}, concluidas: {}, modulo0: 0, pulouKana: false });
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('m0-intro')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('m0-lote')).toContainText('Lote 1 de');
  await passarApresentacao(page);
  const treino = page.getByTestId('m0-treino');
  for (let i = 0; i < 30 && (await treino.isVisible()); i++) {
    const marcas = await page.getByTestId('m0-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
    await page.keyboard.press(String(marcas.indexOf(true) + 1));
    await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
  }
  const pausa = page.getByTestId('m0-pausa');
  await expect(pausa).toContainText('Lote 1 de');
  await expect(pausa).toContainText('Pode parar aqui');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('m0-lote')).toContainText('Lote 2 de');

  // Com todas as lições feitas, o Continuar abre o teste, que dá para pular.
  await comCurso(page, { feitos: {}, concluidas: {}, modulo0: 99, pulouKana: false });
  await expect(page.getByTestId('hub-curso')).toContainText('Fazer o teste');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('m0-teste-inicio')).toContainText('todas as lições de kana');
  await page.keyboard.press('p');
  await expect(page.getByTestId('cs-objetivo')).toBeVisible();
});

test('folha de escrita do hiragana: ordem dos traços de cada kana e caixas para treinar', async ({ page }) => {
  await page.keyboard.press('u');
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.getByTestId('cs-folha-hiragana').click()]);
  await expect(popup.getByTestId('im-escrita-kana')).toHaveAttribute('data-escrita', 'hiragana');
  await expect(popup.locator('section[data-kana]')).toHaveCount(46);
  await expect(popup.locator('section[data-kana="あ"] .im-passo')).toHaveCount(3);
  if (SHOTS) await popup.screenshot({ path: `${SHOTS}/curso-folha-kana.png` });
});

// Relatório do aluno do zero: o curso não tinha produção livre. A conversa da unidade abre a
// Conversa por voz com a cena do diálogo da aula; a saída volta ao mapa do curso.
test('conversar sobre a unidade: a Conversa abre com a pergunta do diálogo e o tema vai para a IA', async ({ page }) => {
  const SERVIDOR = 'http://127.0.0.1:8791';
  const pedidos: { mensagens: { role: string; content: string }[] }[] = [];
  const json = (body: unknown) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  await page.route(`${SERVIDOR}/saude`, (r) => r.fulfill(json({ ok: true, conversa: { ok: true, modelo: 'falso' }, fala: { ok: true }, voz: { ok: false, motor: 'nenhum' } })));
  await page.route(`${SERVIDOR}/conversa`, (r) => {
    pedidos.push(r.request().postDataJSON());
    const texto = JSON.stringify({ entendi: true, correcao: null, passos: ['tema'], fala: 'そうですか。', traducao: 'Ah, é?', dica: 'Diga o seu nome.', sugestoes: [] });
    return r.fulfill(json({ texto, ms: 10 }));
  });
  await page.route(`${SERVIDOR}/leitura`, (r) => r.fulfill(json({ tokens: [{ t: (r.request().postDataJSON() as { texto: string }).texto }] })));
  await comCurso(page, { feitos: { 'a1-01': 99 }, concluidas: { 'a1-01': 1 } });
  await page.keyboard.press('u');
  await expect(page.locator('[data-testid="cs-unidade"][data-unidade="a1-02"]')).toBeDisabled();
  await page.locator('[data-testid="cs-unidade"][data-unidade="a1-01"]').click();
  await page.getByTestId('cs-conversar').click();
  await expect(page.getByTestId('faixa-treino')).toContainText('Treino da unidade 1');
  await expect(page.getByTestId('cv')).toHaveAttribute('data-phase', 'menu');
  await expect(page.getByTestId('cv-start')).toContainText('Conversa: Prazer em conhecer');
  await page.keyboard.press('Enter');
  if (await page.getByTestId('apresentacao').isVisible()) await passarApresentacao(page);
  await expect(page.getByTestId('cv')).toHaveAttribute('data-phase', 'conversa');
  await expect(page.getByTestId('cv-npc').first()).toContainText('ブラジル人');
  // Tab: primeiro a dica em português; de novo, as respostas prontas, que são as do Rafael no diálogo.
  await page.keyboard.press('Tab');
  await expect(page.getByTestId('cv-hint')).toContainText('conversa da aula');
  await page.keyboard.press('Tab');
  await expect(page.getByTestId('cv-suggest').first()).toContainText('hai, burajirujin desu');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-conversa.png` });
  await page.getByTestId('cv-text').fill('hai, burajirujin desu');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cv-npc')).toHaveCount(2);
  const sistema = pedidos[0]!.mensagens.find((m) => m.role === 'system')!.content;
  expect(sistema).toContain('me apresentar');
  expect(sistema).toContain('Tanaka');
  await page.getByTestId('faixa-treino-voltar').click();
  await expect(page.locator('[data-testid="cs-unidade"][data-unidade="a1-01"]')).toBeVisible();
});

// O aluno pediu um jeito de rever e refazer o que já fez, sem perder onde parou.
test('página da unidade: rever uma parte feita não muda onde parou nem dá moeda, e volta para a unidade', async ({ page }) => {
  await comCurso(page, { feitos: { 'a1-01': 3 }, concluidas: {} });
  await page.keyboard.press('u');
  await page.locator('[data-testid="cs-unidade"][data-unidade="a1-01"]').click();
  const partes = page.getByTestId('cs-parte-da-unidade');
  await expect(page.getByTestId('cs-pagina-unidade')).toBeVisible();
  await expect(partes.nth(0)).toHaveAttribute('data-estado', 'feita');
  await expect(partes.nth(3)).toHaveAttribute('data-estado', 'proxima');
  await expect(partes.nth(4)).toBeDisabled();
  await expect(page.getByTestId('cs-comecar-unidade')).toContainText('Continuar da parte 4');
  // A unidade diz quanto leva de verdade (antes a doc prometia 20 a 30 minutos).
  await expect(page.getByTestId('cs-duracao')).toContainText('sessões de meia hora');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/curso-pagina-unidade.png` });
  const moedas = await page.evaluate((chave) => JSON.parse(localStorage.getItem(chave) ?? '{}').profile?.coins ?? 0, SAVE_KEY);
  // Rever a parte 2 (palavras): apresentação, prática, e o intervalo de quem está revendo.
  // A parte feita mostra o que ensinou; aberta de novo, o cartão diz "Revendo", não "Novo".
  await expect(partes.nth(1).getByTestId('cs-parte-resumo')).toBeVisible();
  await partes.nth(1).click();
  await expect(page.getByTestId('cs-parte')).toContainText('Parte 2');
  await expect(page.getByTestId('ap-etiqueta')).toHaveText('Revendo');
  await passarApresentacao(page);
  await praticar(page, false);
  await expect(page.getByTestId('cs-intervalo')).toHaveAttribute('data-revendo', '');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-pagina-unidade')).toBeVisible();
  await expect(page.getByTestId('cs-comecar-unidade')).toContainText('Continuar da parte 4');
  const depois = await page.evaluate((chave) => JSON.parse(localStorage.getItem(chave) ?? '{}'), SAVE_KEY);
  expect(depois.games.curso.feitos['a1-01']).toBe(3);
  expect(depois.profile?.coins ?? 0).toBe(moedas);
  // Esc volta ao mapa; o Enter da página segue de onde parou.
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-parte')).toContainText('Parte 4');
});

// O terceiro aluno: no "Refazer do começo", o Enter do fim de cada parte voltava à página da unidade.
test('refazer a unidade do começo: o Enter do fim de uma parte abre a seguinte', async ({ page }) => {
  test.setTimeout(90_000);
  const aprovada = { melhor: 1, aprovada: true, tentativas: 1 };
  await comCurso(page, { feitos: { 'a1-01': 99 }, concluidas: {}, provas: { 'a1-01': aprovada }, modulo0: 99 });
  await page.keyboard.press('u');
  await page.locator('[data-testid="cs-unidade"][data-unidade="a1-01"]').click();
  await expect(page.getByTestId('cs-comecar-unidade')).toContainText('Refazer do começo');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-parte')).toContainText('Parte 1');
  // Passa pelas partes até o primeiro intervalo.
  const intervalo = page.getByTestId('cs-intervalo');
  for (let volta = 0; volta < 60 && !(await intervalo.isVisible()); volta++) {
    if (await page.getByTestId('apresentacao').isVisible()) await passarApresentacao(page);
    else if (await page.getByTestId('cs-pergunta').isVisible()) await praticar(page, false);
    else await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  await expect(intervalo).toHaveAttribute('data-revendo', '');
  const antes = Number((await page.getByTestId('cs-parte').textContent())?.match(/Parte (\d+)/)?.[1]);
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-parte')).toContainText(`Parte ${antes + 1}`);
  await expect(page.getByTestId('cs-pagina-unidade')).toBeHidden();
});

// O aluno do zero, segunda rodada: abriu a unidade 1 por curiosidade, sem saber kana, e nada avisou.
test('unidade 1 sem o Módulo 0 feito: avisa do kana, e "Já sei ler kana" tira o aviso', async ({ page }) => {
  await comCurso(page, { feitos: {}, concluidas: {}, modulo0: 2, pulouKana: false });
  await page.keyboard.press('u');
  await page.locator('[data-testid="cs-aba"][data-aba="A1"]').click();
  await page.locator('[data-testid="cs-unidade"][data-unidade="a1-01"]').click();
  await expect(page.getByTestId('cs-aviso-kana')).toBeVisible();
  await page.getByTestId('cs-ja-sei-kana').click();
  await expect(page.getByTestId('cs-aviso-kana')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('hub-curso')).not.toContainText('Módulo 0');
});

test('aluno novo: a tela inicial diz "Começar o Módulo 0", e os jogos ficam como prática além do curso', async ({ page }) => {
  await expect(page.getByTestId('hub-curso')).toContainText('Começar o Módulo 0');
  await expect(page.locator('.secao-titulo', { hasText: 'Para praticar além do curso' })).toBeVisible();
  await expect(page.getByTestId('hub-jornada')).not.toContainText('Do zero');
});

// O aluno do zero, terceira rodada: no montar frases o número das peças mudava a cada peça posta, e
// na leitura não havia como ouvir uma frase só pelo teclado.
test('montar frases: cada peça guarda o número; leitura: as setas tocam frase por frase', async ({ page }) => {
  test.setTimeout(90_000);
  await irParaParte(page, 'Montar frases');
  const numeros = async () => page.locator('.cs-pecas kbd').allTextContents();
  const antes = await numeros();
  const pecas = page.getByTestId('cs-peca');
  const total = await pecas.count();
  expect(total).toBeGreaterThan(1);
  await pecas.nth(1).click();
  await expect(page.getByTestId('cs-peca-usada')).toHaveCount(1);
  expect(await numeros()).toEqual(antes);

  await irParaParte(page, 'Leitura');
  await expect(page.getByTestId('cs-leitura')).toContainText('setas');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByTestId('cs-leitura-frase').first()).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByTestId('cs-leitura-frase').nth(1)).toHaveAttribute('aria-current', 'true');
});

// A aluna do Duolingo, perfil 2: respondendo só com o teclado, o Enter da última resposta terminava a
// rodada e, no mesmo aperto, abria outra; a tela "Revisão feita" nunca aparecia (4 rodadas de 10).
test('revisão de hoje só pelo teclado: uma rodada, a tela de fim, e o Enter segue o curso', async ({ page }) => {
  test.setTimeout(90_000);
  await comCurso(page, { feitos: { 'a1-01': 2 }, concluidas: {}, modulo0: 99 });
  const kana = [...'あいうえおかきくけこさしすせそ'].map((c) => `a:${c}#reading`);
  await page.evaluate(
    ([chave, chaves]) => {
      const save = JSON.parse(localStorage.getItem(chave as string) ?? '{}');
      save.cards ??= {};
      const dia = 86_400_000;
      const agora = Date.now();
      for (const k of chaves as string[]) save.cards[k] = { due: agora - 5 * dia, stability: 3, difficulty: 5, elapsed_days: 8, scheduled_days: 3, learning_steps: 0, reps: 4, lapses: 0, state: 2, last_review: agora - 8 * dia };
      localStorage.setItem(chave as string, JSON.stringify(save));
    },
    [SAVE_KEY, kana] as const,
  );
  await page.reload();
  await page.keyboard.press('Enter');
  const treino = page.getByTestId('m0-treino');
  await expect(treino).toBeVisible();
  for (let i = 0; i < 30 && (await treino.isVisible()); i++) {
    const marcas = await page.getByTestId('m0-opcao').evaluateAll((els) => els.map((e) => e.hasAttribute('data-certa')));
    await page.keyboard.press(String(marcas.indexOf(true) + 1));
    await page.keyboard.press('Enter');
    await page.waitForTimeout(60);
  }
  await expect(page.getByTestId('cs-revisao-fim')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-parte')).toBeVisible();
  await expect(page.getByTestId('m0-treino')).toHaveCount(0);
});

// A aluna do Duolingo: o nivelamento sumia depois da primeira parte da unidade 1, e quem passava
// numa unidade por ele voltava ao Módulo 0 e via os kanji cobrados sem cartão.
test('nivelamento à mão até a primeira unidade; a pulada leva a gramática e deixa os kanji de fora', async ({ page }) => {
  test.setTimeout(90_000);
  await comCurso(page, { feitos: { 'a1-01': 3 }, concluidas: {}, modulo0: 0, pulouKana: false });
  await page.keyboard.press('u');
  await page.locator('[data-testid="cs-aba"][data-aba="A1"]').click();
  await page.locator('[data-testid="cs-unidade"][data-unidade="a1-01"]').click();
  // Depois da primeira parte a caixa do "já sabe?" sai do caminho; os botões ficam no material.
  await expect(page.getByTestId('cs-ja-sabe')).toHaveCount(0);
  await expect(page.getByTestId('cs-prova-direta')).toBeVisible();
  await page.getByTestId('cs-nivelamento-unidade').click();
  await page.getByTestId('nv-comecar').click();
  // Unidade 1: acerta tudo menos uma das duas leituras de kanji. Unidade 2: não sabe.
  let errouLeitura = false;
  for (let n = 0; n < 6; n++) {
    const q = page.getByTestId('nv-questao');
    await expect(q).toHaveAttribute('data-unidade', 'a1-01');
    if (!errouLeitura && (await q.getAttribute('data-tipo')) === 'leitura') {
      errouLeitura = true;
      await page.getByTestId('nv-nao-sei').click();
    } else await page.locator('[data-testid="nv-opcao"][data-certa="1"]').click();
  }
  const naUnidade2 = page.locator('[data-testid="nv-questao"][data-unidade="a1-02"]');
  for (let n = 0; n < 6 && (await naUnidade2.isVisible()); n++) await page.getByTestId('nv-nao-sei').click();
  // A unidade 1 ainda passa pela checagem antes de contar.
  await responderChecagem(page);
  await expect(page.getByTestId('nv-fim')).toContainText('A unidade 1 ficou marcada como feita.');
  await expect(page.getByTestId('nv-sem-kanji')).toBeVisible();
  const save = await page.evaluate((chave) => JSON.parse(localStorage.getItem(chave) ?? '{}'), SAVE_KEY);
  expect(save.games.curso.pulouKana).toBe(true);
  expect(save.games.curso.semKanji).toEqual(['a1-01']);
  expect(Object.keys(save.cards).some((k: string) => k.startsWith('g:'))).toBe(true);
  expect(Object.keys(save.cards).some((k: string) => k.startsWith('k:国'))).toBe(false);
  await page.getByTestId('nv-seguir').click();
  await expect(page.getByTestId('cs-parte')).toBeVisible();
});
