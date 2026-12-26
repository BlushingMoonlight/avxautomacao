// Teste de tela dos guias e das perguntas frequentes (DEC-203), no Chromium.
// Roda no GitHub pela Action "Telas dos guias" (.github/workflows/guias-telas.yml), só no PR que mexe nos guias, nas
// perguntas, na folha ou neste script (ADR 0016), e na máquina de quem mexe:
//   node scripts/guias_telas.mjs [--saida=pasta]   (padrão: ./telas-guias, no .gitignore)
// O que confere, em 320, 390, 820, 1280 e 1440 px de largura:
//   - nada rola para o lado;
//   - nos guias e nas perguntas, nenhuma letra abaixo de 12 px e todo alvo de toque (menu, índice, cartão, botão,
//     pergunta) com pelo menos 44 px de altura (os links dentro do texto corrido não contam);
//   - cada link do índice ("Neste guia") leva a um título que existe; os dados estruturados abrem como JSON;
//   - nas perguntas da página inicial: tantas perguntas quanto o FAQPage, e a pergunta abre e fecha com um toque;
//   - nenhum guia roda JavaScript (a regra de segurança da página não deixa) e nada é pedido fora do site;
//   - a origem do pedido (DEC-238): do guia, do link do PDF e passando pelo simulador até o formulário;
//   - o endereço errado (DEC-271): o 404.html em qualquer profundidade, com o estilo e o link do Início;
//   - a letra a 150% (DEC-271), de 344 a 1440 px, pelo estilo e pelo ajuste do navegador: nada rola para o lado nem sai
//     da tela, e a chamada do topo que some não recebe o foco;
//   - no celular, a tabela larga de um guia vira blocos; no computador, o e-mail do rodapé fica numa linha.
// Os rascunhos também são testados (eles existem como página, com noindex). As fotos ficam na pasta de saída.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.log('Falta o Playwright (npm install --no-save playwright).'); process.exit(1); }

const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const saida = path.resolve((process.argv.find(a => a.startsWith('--saida=')) || '--saida=telas-guias').slice(8));
fs.mkdirSync(saida, { recursive: true });

const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain' };
const servidor = http.createServer((q, r) => {
  let f = path.join(raiz, decodeURIComponent(q.url.split('?')[0].split('#')[0]));
  if (f.startsWith(raiz) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  let estado = 200;   // o endereço errado recebe o 404.html, como no GitHub Pages
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { estado = 404; f = path.join(raiz, '404.html'); }
  r.writeHead(estado, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(ok => servidor.on('listening', ok));
const BASE = `http://127.0.0.1:${servidor.address().port}`;

const guias = fs.existsSync(path.join(raiz, 'guias')) ? fs.readdirSync(path.join(raiz, 'guias'), { withFileTypes: true })
  .filter(d => d.isDirectory() && !d.name.startsWith('_') && fs.existsSync(path.join(raiz, 'guias', d.name, 'index.html'))).map(d => `/guias/${d.name}/`) : [];
const paginas = [...guias, ...(fs.existsSync(path.join(raiz, 'guias', 'index.html')) ? ['/guias/'] : [])];
const LARGURAS = [[320, 640], [390, 844], [820, 1180], [1280, 800], [1440, 900]];

// O Chromium inteiro, não o reduzido (chrome-headless-shell), que na CI para de entregar capturas depois de várias abas
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: 'chromium' });
let falhas = 0;
const falha = m => { falhas++; console.log('✗ ' + m); };
const ok = m => console.log('✓ ' + m);

// Dentro da página: rolagem para o lado, letra mínima e alvos (só no escopo dado).
const medir = escopo => {
  const r = { largura: document.documentElement.scrollWidth - innerWidth, letras: [], alvos: [] };
  const raizes = [...document.querySelectorAll(escopo)];
  const visivel = e => { const c = getComputedStyle(e), b = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && b.width > 0 && b.height > 0; };
  for (const raiz of raizes) for (const e of [raiz, ...raiz.querySelectorAll('*')]) {
    if (!visivel(e) || !e.childNodes.length) continue;
    const temTexto = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (temTexto && parseFloat(getComputedStyle(e).fontSize) < 12) r.letras.push(`${e.tagName.toLowerCase()}.${e.className} "${e.textContent.trim().slice(0, 30)}" ${getComputedStyle(e).fontSize}`);
  }
  for (const raiz of raizes) for (const e of raiz.querySelectorAll('a, button, summary')) {
    if (!visivel(e)) continue;
    if (e.closest('p, li') && e.closest('.leitura, .site-rodape p, .faq-mais') && !e.closest('.indice-m, .p-cartao') && e.tagName === 'A' && !e.classList.contains('botao') && !e.classList.contains('p-cartao')) continue;   // link dentro do texto corrido
    const h = e.getBoundingClientRect().height;
    if (h < 43.5) r.alvos.push(`${e.tagName.toLowerCase()} "${e.textContent.trim().slice(0, 30)}" ${Math.round(h)} px`);
  }
  return r;
};

const fora = [];
for (const url of paginas) {
  for (const [w, h] of LARGURAS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } }), page = await ctx.newPage();
    page.on('request', q => { if (!q.url().startsWith(BASE)) fora.push(`${url}: ${q.url()}`); });
    const erros = []; page.on('pageerror', e => erros.push(e.message));
    await page.goto(BASE + url, { waitUntil: 'load' });
    const m = await page.evaluate(medir, '.site-topo, main, .site-rodape');
    const nome = `${url.replace(/\//g, '_').replace(/^_|_$/g, '') || 'inicio'} ${w}px`;
    if (m.largura > 0) falha(`${nome}: rola ${m.largura} px para o lado`);
    for (const l of m.letras) falha(`${nome}: letra abaixo de 12 px: ${l}`);
    for (const a of m.alvos) falha(`${nome}: alvo menor que 44 px: ${a}`);
    if (w === 390) {
      // O índice leva a títulos que existem; os dados estruturados abrem
      const quebrados = await page.evaluate(() => [...document.querySelectorAll('.indice a, .indice-m a')].map(a => a.getAttribute('href')).filter(h => !document.getElementById(h.slice(1))));
      for (const q of quebrados) falha(`${nome}: o índice leva a ${q}, que não existe`);
      const ld = await page.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => { try { JSON.parse(s.textContent); return true; } catch { return false; } }));
      if (!ld.length || ld.includes(false)) falha(`${nome}: os dados estruturados não abrem como JSON`);
      // O menu do celular abre com um toque
      const summary = page.locator('.site-menu-m > summary');
      if (await summary.isVisible()) { await summary.click(); if (!(await page.locator('.site-menu-m .site-folha').isVisible())) falha(`${nome}: o menu do celular não abre`); await summary.click(); }
    }
    if (erros.length) falha(`${nome}: erro na página: ${erros[0]}`);
    if (w === 390 || w === 1280) await page.screenshot({ path: path.join(saida, `${nome.replace(' ', '-')}.png`), fullPage: true });
    await ctx.close();
  }
  ok(`${url}: ${LARGURAS.map(l => l[0]).join(', ')} px`);
}

// As perguntas frequentes da página inicial
for (const [w, h] of LARGURAS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }), page = await ctx.newPage();
  await page.route(u => !u.toString().startsWith(BASE), r => r.abort());   // as fotos do banco de imagens e o resto de fora não importam aqui
  await page.goto(BASE + '/index.html#duvidas', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.querySelectorAll('#duvidas .reveal').forEach(e => e.classList.add('in')));
  const nome = `inicio-duvidas ${w}px`;
  const m = await page.evaluate(medir, '#duvidas');
  if (m.largura > 0) falha(`${nome}: a página inicial rola ${m.largura} px para o lado`);
  for (const l of m.letras.filter(l => !/eyebrow/.test(l))) falha(`${nome}: letra abaixo de 12 px: ${l}`);
  for (const a of m.alvos) falha(`${nome}: alvo menor que 44 px: ${a}`);
  if (w === 390) {
    const { itens, ld } = await page.evaluate(() => {
      const g = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph'];
      return { itens: document.querySelectorAll('#duvidas details.faq-item').length, ld: (g.find(x => x['@type'] === 'FAQPage') || { mainEntity: [] }).mainEntity.length };
    });
    if (!itens || itens !== ld) falha(`${nome}: ${itens} perguntas na página e ${ld} no FAQPage`);
    const primeira = page.locator('#duvidas details.faq-item').first();
    await primeira.locator('summary').click();
    if (!(await primeira.evaluate(d => d.open))) falha(`${nome}: a pergunta não abre com um toque`);
    await primeira.locator('summary').click();
    if (await primeira.evaluate(d => d.open)) falha(`${nome}: a pergunta não fecha com um toque`);
    await primeira.locator('summary').click();
  }
  // Na foto, sem o menu fixo e o aviso de cookies por cima (só na captura)
  await page.evaluate(() => { for (const e of document.querySelectorAll('#nav, #cookie-banner')) e.style.visibility = 'hidden'; });
  if (w === 390 || w === 1280) await page.locator('#duvidas').screenshot({ path: path.join(saida, `inicio-duvidas-${w}px.png`) });
  await ctx.close();
}
ok(`as perguntas frequentes da página inicial: ${LARGURAS.map(l => l[0]).join(', ')} px`);

// A origem do pedido (DEC-238): de um guia, de um PDF ou passando pelo simulador até o formulário, a origem que chega à
// Maria é a do começo da visita, e o link do PDF já escolhe o tipo. O envio não sai daqui: a página recebe um "ok"
// falso, e o teste lê o que iria. Dados inventados.
// A conversa do site pergunta sozinha, ao carregar, se está no ar (DEC-249): registrado antes do goto, o teste responde
// "desligado" e nunca chama o servidor de verdade.
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST' };
const DESLIGADA = { status: 200, headers: CORS, contentType: 'application/json', body: '{"codigo":"desligado"}' };
const semConversa = ctx => ctx.route('**/webhook/**', r => r.fulfill(DESLIGADA));
async function enviar(page) {
  const enviado = new Promise(ok => page.route(u => !u.toString().startsWith(BASE), r => {
    const q = r.request();
    if (!/\/webhook\//.test(q.url())) return r.abort();
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS });
    const corpo = JSON.parse(q.postData() || '{}');
    if (corpo.modo === 'estado') return r.fulfill(DESLIGADA);   // a consulta da conversa não é o pedido do formulário
    ok(corpo);
    return r.fulfill({ status: 200, headers: CORS, contentType: 'application/json', body: '{"ok":true}' });
  }));
  await page.evaluate(() => { const c = document.getElementById('cookie-banner'); if (c) c.remove(); });
  await page.fill('#cf-name', 'Pessoa de Teste');
  await page.fill('#cf-email', 'teste@exemplo.com');
  await page.evaluate(() => { document.getElementById('mais-mensagem').open = true; });   // a mensagem é opcional e fica recolhida
  await page.fill('#cf-message', 'Mensagem de teste.');
  await page.click('#form-submit');
  return Promise.race([enviado, new Promise(ok => setTimeout(() => ok(null), 8000))]);
}
const comparar = (nome, dados, esperado) => {
  if (!dados) return falha(`${nome}: o formulário não enviou`);
  for (const [k, v] of Object.entries(esperado)) {
    const atual = k === 'subject' ? dados.subject : (dados.origem || {})[k];
    if (atual !== v) falha(`${nome}: ${k} chegou "${atual}", e o esperado é "${v}"`);
  }
};
{
  const guia = guias.find(g => !fs.readFileSync(path.join(raiz, g, 'index.html'), 'utf8').includes('faixa-rascunho')) || guias[0];
  // 1. Do guia ao Início, pelo "Marcar a reunião" da chamada
  let ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }), page = await ctx.newPage();
  await semConversa(ctx);
  await page.route(u => !u.toString().startsWith(BASE) && !/\/webhook\//.test(u.toString()), r => r.abort());
  await page.goto(BASE + guia, { waitUntil: 'load' });
  await Promise.all([page.waitForURL(/#contato$/), page.click('.p-chamada .botao')]);
  comparar(`a origem vinda do guia ${guia}`, await enviar(page), { pagina: guia, referrer: '', utm_campaign: '', subject: 'projeto-residencial' });
  await ctx.close();
  // 2. O link do PDF dos arquitetos, passando pelo simulador: a campanha fica, e o resumo escolhe o tipo
  ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); page = await ctx.newPage();
  await semConversa(ctx);
  await page.route(u => !u.toString().startsWith(BASE) && !/\/webhook\//.test(u.toString()), r => r.abort());
  await page.goto(BASE + '/?utm_source=material&utm_medium=pdf&utm_campaign=material-arquiteto', { waitUntil: 'load' });
  if (await page.locator('#contact-form input[name="subject"]:checked').inputValue() !== 'parceria-arquiteto') falha('o link do PDF dos arquitetos não marcou "Arquiteto ou designer"');
  await page.goto(BASE + '/catalogo.html', { waitUntil: 'load' });
  await page.evaluate(() => { const c = document.getElementById('cookie-banner'); if (c) c.remove(); });
  await page.fill('#new-room-input', 'Sala');
  await page.click('#create-room-btn');
  await page.locator('.sim-item [data-acao="somar"]').first().dispatchEvent('click');   // a barra fixa do fim pode cobrir o botão a 390 px
  await page.click('#open-budget-btn');
  await Promise.all([page.waitForURL(/index\.html#contato$/), page.click('#proposal-btn')]);
  comparar('a origem passando pelo simulador', await enviar(page), { pagina: '/', utm_campaign: 'material-arquiteto', subject: 'projeto-residencial' });
  await ctx.close();
  ok('a origem do pedido: do guia, do link do PDF e passando pelo simulador');
}

// O endereço errado, e a letra a 150% (DEC-271)
{
  const abrir = async (w, url, h = 900) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    await ctx.addInitScript(() => { try { localStorage.setItem('avxConsent', 'denied'); } catch (e) {} });
    await semConversa(ctx); await ctx.route(u => !u.toString().startsWith(BASE) && !/\/webhook\//.test(u.toString()), r => r.abort());
    const page = await ctx.newPage(); await page.goto(BASE + url, { waitUntil: 'load' });
    return { ctx, page };
  };
  for (const [w] of LARGURAS) {
    const { ctx, page } = await abrir(w, '/um/endereco/que/nao/existe');
    const r = await page.evaluate(() => ({ titulo: document.querySelector('h1')?.textContent, estilo: getComputedStyle(document.querySelector('.site-logo')).textDecorationLine, inicio: !!document.querySelector('main a[href="/"]'), lado: document.documentElement.scrollWidth - innerWidth }));
    if (!r.titulo || r.estilo !== 'none' || !r.inicio || r.lado > 0) falha(`404 ${w}px: ${JSON.stringify(r)}`);
    if (w === 390 || w === 1280) await page.screenshot({ path: path.join(saida, `404-${w}px.png`) });
    await ctx.close();
  }
  const COM_LETRA = ['/index.html', '/catalogo.html', '/privacidade.html', '/termos.html', '/guias/', guias[0], '/404.html'];
  for (const url of COM_LETRA) for (const w of [344, 384, 704, 820, 1024, 1180, 1440]) for (const pelo of ['estilo', 'navegador']) {
    const { ctx, page } = await abrir(w, url);
    if (pelo === 'estilo') await page.evaluate(() => { document.documentElement.style.fontSize = '24px'; });
    else { const cdp = await ctx.newCDPSession(page); await cdp.send('Page.enable'); await cdp.send('Page.setFontSizes', { fontSizes: { standard: 24, fixed: 20 } }); await page.reload({ waitUntil: 'load' }); }
    await page.waitForTimeout(150);
    const r = await page.evaluate(() => {
      const largura = document.documentElement.clientWidth, cta = document.querySelector('.site-topo__acao'); cta.focus();
      // Fora do que rola ou recorta por dentro (a tabela, a faixa de marcas, a folha do aplicativo, o campo-armadilha)
      const fora = [...document.querySelectorAll('header *, main :is(h1, h2, h3, p, li, label, a, button), footer *')].filter(e => !e.closest('.app, .hp, .tabela, .p-tabela, .marquee, .pular, .site-folha, thead') && e.checkVisibility() && e.getBoundingClientRect().right > largura + 1).map(e => `${e.tagName} ${e.textContent.trim().slice(0, 30)}`);
      return { lado: document.documentElement.scrollWidth - largura, fora: fora.slice(0, 3), foco: document.activeElement === cta && cta.getBoundingClientRect().width < 44 };
    });
    if (r.lado > 0 || r.fora.length || r.foco) falha(`letra a 150% (${pelo}), ${url} ${w}px: ${JSON.stringify(r)}`);
    await ctx.close();
  }
  for (const g of guias) {
    let { ctx, page } = await abrir(390, g);
    const rola = await page.evaluate(() => [...document.querySelectorAll('.p-tabela')].filter(t => t.scrollWidth > t.clientWidth + 1).length);
    if (rola) falha(`${g} 390px: ${rola} tabela(s) com colunas escondidas à direita`);
    await ctx.close();
  }
  for (const w of [1200, 1280, 1440]) {
    const { ctx, page } = await abrir(w, guias[0]);
    const altos = await page.evaluate(() => [...document.querySelectorAll('.site-rodape a[href^="mailto:"]')].map(a => a.getBoundingClientRect().height).filter(h => h > 50));
    if (altos.length) falha(`rodapé ${w}px: o e-mail quebrou em duas linhas`);
    await ctx.close();
  }
  ok('o 404, a letra a 150%, as tabelas no celular e o e-mail do rodapé');
}

for (const f of [...new Set(fora)]) falha(`pedido fora do site: ${f}`);
await browser.close(); servidor.close();
console.log(falhas ? `${falhas} problema(s) nas telas dos guias.` : `Telas dos guias: tudo certo (${paginas.length} página(s) e as perguntas frequentes). Fotos em ${saida}`);
process.exit(falhas ? 1 : 0);
