const { test, expect } = require('@playwright/test');

const TELEFONE = '5531984180999';
const URL_SITE = 'https://joaopedroguedes.com.br/';
const MENSAGEM = 'Olá, João! Vi o seu site e me identifiquei com a proposta de cuidado criterioso e estética natural. Podemos conversar?';
const WHATSAPP = `https://wa.me/${TELEFONE}?text=${encodeURIComponent(MENSAGEM)}`;

test('D001_CA1 WhatsApp na primeira tela e todos os links com a mesma mensagem', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('main').getByRole('link', { name: 'Conversar pelo WhatsApp' }).first()).toBeInViewport();
  const links = await page.locator('a[href*="wa.me"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  expect(links).toHaveLength(3);
  expect(new Set(links)).toEqual(new Set([WHATSAPP]));
  await expect(page.getByRole('link', { name: 'Instagram @joao.guedesc' })).toHaveAttribute('href', 'https://www.instagram.com/joao.guedesc/');
});

test('D001_CA2 apresenta-se como acadêmico e o texto respeita a publicidade do CFO', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('banner').getByRole('img', { name: 'João Guedes Odontologia' })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toContainText('Acadêmico de Odontologia · UFMG');
  // textContent, não innerText: innerText ignora as respostas das perguntas fechadas.
  const texto = await page.evaluate(() =>
    [
      document.title,
      document.body.textContent,
      document.querySelector('script[type="application/ld+json"]').textContent,
      ...Array.from(document.querySelectorAll('meta[content]'), (meta) => meta.content),
    ].join('\n'),
  );
  // Prof. Dr. Hugo Alvim é o professor orientador na legenda da foto, não título do João.
  const textoSemOrientador = texto.replace(/Prof\.\s+Dr\.\s+Hugo Alvim/g, '');
  expect(textoSemOrientador).not.toMatch(/\bDr\.|especialista|CRO|R\$|agend|antes e depois|garant/i);
});

test('D001_CA3 título, descrição, dados estruturados, robots e sitemap', async ({ page, request }) => {
  await page.goto('/');

  const descricao = await page.locator('meta[name="description"]').getAttribute('content');
  expect(descricao).toContain('Belo Horizonte');
  expect(descricao.length).toBeLessThanOrEqual(160);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', URL_SITE);
  expect((await request.get('img/og.jpg')).ok()).toBe(true);

  const dados = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  expect(dados['@type']).toBe('Person');
  expect(dados.url).toBe(URL_SITE);
  expect(dados.telephone.replace(/\D/g, '')).toBe(TELEFONE);

  expect(await (await request.get('robots.txt')).text()).toContain(`Sitemap: ${URL_SITE}sitemap.xml`);
  expect(await (await request.get('sitemap.xml')).text()).toContain(`<loc>${URL_SITE}</loc>`);
});

test('D001_CA4 formulário abre o WhatsApp com nome e mensagem, sem enviar a lugar nenhum', async ({ page }) => {
  // Captura o window.open em vez de abrir o wa.me: o teste não depende da rede.
  await page.addInitScript(() => {
    window.abertos = [];
    window.open = (url) => window.abertos.push(url);
  });
  await page.goto('/#contato');

  const enviar = page.getByRole('button', { name: 'Enviar pelo WhatsApp' });
  await enviar.click();
  await expect(page.getByLabel('Seu nome')).toHaveJSProperty('validity.valueMissing', true);
  expect(await page.evaluate(() => window.abertos)).toEqual([]);

  await page.getByLabel('Seu nome').fill('Visitante Teste');
  await page.getByLabel('Mensagem').fill('Gostaria de falar sobre um projeto acadêmico.');
  await enviar.click();
  const [url] = await page.evaluate(() => window.abertos);
  expect(url).toBe(`https://wa.me/${TELEFONE}?text=${encodeURIComponent(`Olá, João! Vi o seu site e me identifiquei com a proposta de cuidado criterioso e estética natural. Meu nome é Visitante Teste.\n\nGostaria de falar sobre um projeto acadêmico.`)}`);
});

test('D001_CA5 perguntas frequentes abrem e a página não rola de lado', async ({ page }) => {
  await page.goto('/#duvidas');

  await page.getByText('Você já está atendendo pacientes?').click();
  await expect(page.getByText('Ainda não faço atendimento particular')).toBeVisible();
  const larguras = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(larguras[0]).toBeLessThanOrEqual(larguras[1]);
});

test('D001_CA6 sem erro no console e sem caminho absoluto', async ({ page }) => {
  const erros = [];
  page.on('console', (msg) => msg.type() === 'error' && erros.push(msg.text()));
  await page.goto('/');
  expect(erros).toEqual([]);

  const absolutos = await page.evaluate(() =>
    Array.from(document.querySelectorAll('[href], [src]'), (el) => el.getAttribute('href') || el.getAttribute('src'))
      .filter((v) => v.startsWith('/') && !v.startsWith('//')),
  );
  expect(absolutos).toEqual([]);
});

test('D003_CA1 cabeçalho com a logo; no celular o menu abre, leva à seção e fecha', async ({ page, isMobile }) => {
  await page.goto('/');

  const cabecalho = page.getByRole('banner');
  const botao = cabecalho.getByRole('button', { name: 'Abrir menu' });
  const formacao = cabecalho.getByRole('link', { name: 'Formação' });

  if (!isMobile) {
    await expect(botao).toBeHidden();
    await expect(formacao).toBeVisible();
    return;
  }
  await expect(formacao).toBeHidden();
  await botao.click();
  await expect(cabecalho.getByRole('button', { name: 'Fechar menu' })).toHaveAttribute('aria-expanded', 'true');
  await expect(cabecalho.getByRole('link', { name: 'WhatsApp' })).toBeVisible();
  await formacao.click();
  await expect(formacao).toBeHidden();
  await expect(page).toHaveURL(/#formacao$/);
  await expect(page.getByRole('heading', { name: 'Formação e atualização constante' })).toBeInViewport();
});

test('D004_CA1 formação com estágio, liga e Lattes; e-mail no contato', async ({ page }) => {
  await page.goto('/#formacao');

  const formacao = page.locator('#formacao');
  await expect(formacao).toContainText('conclusão prevista em junho de 2028');
  await expect(formacao).toContainText('Estágio na Clínica Mattos Concept');
  await expect(formacao).toContainText('Liga de Oclusão e Desoclusão (LAOD)');
  await expect(formacao.getByRole('link', { name: 'Ver currículo Lattes completo' })).toHaveAttribute('href', 'https://lattes.cnpq.br/6326426052815619');
  await expect(page.locator('#contato').getByRole('link', { name: 'joaoguedes.odonto@gmail.com' })).toHaveAttribute('href', 'mailto:joaoguedes.odonto@gmail.com');
});

test('D006_CA1 três pilares, atendimento só na faculdade sob supervisão e foto oval', async ({ page }) => {
  await page.goto('/');

  const areas = page.locator('#areas');
  await expect(areas.getByRole('heading', { level: 3 })).toHaveText(['Odontologia baseada em evidência', 'Promoção de saúde bucal', 'Harmonização orofacial']);
  await expect(areas).toContainText('Meus atendimentos clínicos ocorrem na faculdade, sob supervisão, sem atendimento particular no momento.');
  expect(await page.evaluate(() => document.body.textContent)).not.toMatch(/Clareamento|Traumatismo/);
  await expect(page.locator('.moldura')).toHaveCSS('border-radius', '50%');
});

test('D007_CA1 foto de atividade prática supervisionada na seção Sobre mim com legenda', async ({ page }) => {
  await page.goto('/#sobre');

  const figura = page.locator('#sobre .sobre-foto');
  const img = figura.locator('img');
  await expect(img).toBeVisible();
  expect(await img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
  await expect(figura.locator('figcaption')).toHaveText(
    'Registro de atividade prática supervisionada na graduação, sob orientação do Prof. Dr. Hugo Alvim',
  );
});
