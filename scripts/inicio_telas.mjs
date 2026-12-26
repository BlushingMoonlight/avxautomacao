// Teste de tela do Início (DEC-265; docs/fluxo/inicio.md), no Chromium e no WebKit (o motor do Safari):
//   node scripts/inicio_telas.mjs [--saida=pasta] [--motor=chromium|webkit]   (precisa do Playwright)
// O que confere, em 390, 820, 1180 e 1440 px:
//   - a rolagem é a do navegador e escolhe a parada; a casa age uma vez, e o que a pessoa mexeu fica; nada rola para o lado;
//   - cada controle muda a camada da imagem; só a parada da vez e as vizinhas são baixadas; nenhuma imagem falta;
//   - um aparelho em 3D por parada, um contexto WebGL só, e nada de 3D antes da primeira parada que tem aparelho;
//   - a internet que cai na Central e volta ao sair; o teclado nas faixas e nas abas; os alvos de 44 px; nada cortado;
//   - tudo o que o aplicativo mostra se usa, e a casa muda (DEC-266); a cortina corre e inverte no meio; Mordomo ou Ava;
//   - a cortina do living, a do cinema e a porta (DEC-267): abrem, fecham, invertem, param no meio e esperam na rede lenta;
//   - "reduzir movimento": a mesma casa, sem animação nem 3D; sem JavaScript: cada parada acesa, uma embaixo da outra;
//   - o nome do aparelho nunca cortado nem atrás do aplicativo; a abertura inteira na primeira tela, também com o celular deitado;
//   - o assistente com 8 mensagens: a última resposta e o campo à vista, também com o teclado do celular (DEC-270);
//   - no celular, a folha aberta em cerca de metade da tela, a casa em cima, sem o balão da conversa, e arrastar fecha (DEC-270);
//   - em 344, 384 e 820 px: nenhum botão, aba ou etiqueta quebra linha nem é cortado, e cada parada cabe inteira na tela;
//   - o formulário: os campos que a Maria aceita, a mensagem escrita com os toques, o resumo do simulador, o tipo pelo link;
//   - os cookies: nada do Google antes do aceite, e o Google permitido pela regra de segurança depois dele;
//   - a regra de segurança (CSP) da própria página, sem nenhuma recusa. Nada sai para a internet.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { console.log('Falta o Playwright (npm install --no-save playwright).'); process.exit(1); }
const arg = n => (process.argv.find(a => a.startsWith(`--${n}=`)) || '').split('=')[1];
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), saida = arg('saida'); if (saida) fs.mkdirSync(saida, { recursive: true });
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.json': 'application/json' };
const servidor = http.createServer((q, r) => {
  let f = path.join(raiz, decodeURIComponent(q.url.split('?')[0])); if (f.startsWith(raiz) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(ok => servidor.on('listening', ok));
const BASE = `http://127.0.0.1:${servidor.address().port}`, ALTURA = { 344: 882, 384: 832, 390: 844, 844: 390, 820: 1180, 1180: 820, 1440: 900, 1600: 900, 1680: 1050, 1728: 1117, 1920: 1080 };
let falhas = 0; const falha = m => { falhas++; console.log('✗ ' + m); };
const js = op => op.js !== false;
const PARADAS = ['exterior', 'entrada', 'living', 'cozinha', 'cinema', 'suite', 'banheiro', 'central', 'casa-viva'];

for (const motor of arg('motor') ? [arg('motor')] : ['chromium', 'webkit']) {
  let nav; try { nav = await pw[motor].launch(); } catch { console.log(`(sem ${motor} nesta máquina; pulei)`); continue; }
  const abrir = async (l, { menos = false, js = true, cookies = 'denied', antes = null, atraso = 0, some = false, alto = ALTURA[l], teclado = false } = {}) => {
    const ctx = await nav.newContext({ viewport: { width: l, height: alto }, reducedMotion: menos ? 'reduce' : 'no-preference', javaScriptEnabled: js, hasTouch: l < 1200 });
    if (js) await ctx.addInitScript(([c, a]) => {
      try { if (c && !localStorage.getItem('avxConsent')) localStorage.setItem('avxConsent', c); if (a) sessionStorage.setItem('avxProjectSummary', a); } catch (e) {}
      window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(`${e.violatedDirective}: ${e.blockedURI}`));
      window.__gl = 0; const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...r) { const x = g.call(this, t, ...r); if (/webgl/.test(t) && x && !this.__c) { this.__c = 1; window.__gl++; } return x; };
    }, [cookies, antes]);
    // O teclado do celular cobre a página sem mudar a altura dela: só a visualViewport encolhe
    if (teclado) await ctx.addInitScript(() => { const v = new EventTarget(); let c = 0; Object.defineProperties(v, { height: { get: () => innerHeight - c }, width: { get: () => innerWidth }, offsetTop: { value: 0 }, scale: { value: 1 } }); Object.defineProperty(window, 'visualViewport', { value: v, configurable: true }); window.__teclado = n => { c = n; v.dispatchEvent(new Event('resize')); }; });
    const p = await ctx.newPage(), erros = [], pedidos = [], envios = []; p.setDefaultTimeout(30000);
    p.on('pageerror', e => erros.push(e.message)); p.on('request', q => pedidos.push(q.url()));
    p.on('response', r => { if (r.url().startsWith(BASE) && r.status() >= 400) erros.push('falta ' + r.url()); });
    await ctx.route(u => !u.href.startsWith(BASE), async r => {
      const q = r.request(); if (!q.url().includes('/webhook/')) return r.abort();
      const cab = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }; if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cab });
      const c = JSON.parse(q.postData() || '{}'); if (c.modo === 'estado') return r.fulfill({ status: 200, contentType: 'application/json', headers: cab, body: '{"codigo":"ligado","mordomo":true}' });
      envios.push({ c, cab: q.headers() }); return r.fulfill({ status: 200, contentType: 'application/json', headers: cab, body: '{"ok":true}' });
    });
    if (atraso || some) await ctx.route(/casa\/movimento\//, async r => { if (some) return r.abort(); await new Promise(ok => setTimeout(ok, atraso)); return r.continue().catch(() => {}); });
    await p.goto(BASE + '/index.html'); await p.waitForLoadState('load');
    const ate = id => p.evaluate(i => { const s = document.querySelector(`[data-parada="${i}"]`), r = s.getBoundingClientRect(), sobra = r.height - innerHeight; scrollTo({ top: r.top + scrollY + (i === 'exterior' ? 0 : sobra / 2), behavior: 'instant' }); }, id);
    // No WebKit, a captura do Playwright põe um <style> na página, que a CSP recusa: esse aviso é do teste
    const fim = async nome => { if (js) { const c = (await p.evaluate(() => window.__csp)).filter(x => !(motor === 'webkit' && saida && /^style-src/.test(x))); if (c.length) erros.push('CSP ' + c[0]); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) erros.push('rola para o lado'); } if (erros.length) falha(`${nome}: ${erros.slice(0, 3).join(' | ')}`); await ctx.close(); };
    return { ctx, p, erros, pedidos, envios, ate, fim };
  };
  const foto = async (t, nome) => { if (saida) await t.p.screenshot({ path: path.join(saida, `${motor}-${nome}.jpg`), type: 'jpeg', quality: 78 }); };
  const v = (t, camada) => t.p.evaluate(c => +document.querySelector(`[data-camada="${c}"]`).style.getPropertyValue('--v'), camada);

  // ---------- 1. A noite inteira, em cada largura ----------
  for (const l of [390, 820, 1180, 1440]) {
    const antes = falhas, t = await abrir(l), rot = `${motor} ${l}`; await t.p.waitForFunction(() => window.avxCasa);
    if (t.pedidos.some(u => /casa\/(living|cozinha|suite|casa-viva)/.test(u))) falha(`${rot}: baixou uma parada distante na abertura`);
    if (t.pedidos.some(u => /motor\.js|three\./.test(u))) falha(`${rot}: baixou o 3D na abertura`);
    await t.p.waitForFunction(() => window.avxCasa.estado.exterior.dentro === 100); await t.p.waitForTimeout(1000); await foto(t, `${l}-exterior`);
    for (const id of PARADAS.slice(1)) {
      await t.ate(id); await t.p.waitForFunction(i => window.avxCasa.atual() === i, id);
      const a = await t.p.evaluate(i => { const q = document.querySelector(`.quadro[data-cena="${i}"]`), c = getComputedStyle(q); return { agora: q.classList.contains('agora'), pos: c.position, outras: document.querySelectorAll('.quadro.agora').length }; }, id);
      if (!a.agora || a.pos !== 'fixed' || a.outras !== 1) falha(`${rot}, ${id}: a imagem não é a da parada (${JSON.stringify(a)})`);
      await t.p.waitForFunction(i => [...document.querySelectorAll(`.quadro[data-cena="${i}"] img`)].every(x => x.complete && x.naturalWidth), id).catch(() => falha(`${rot}, ${id}: uma imagem não carregou`));
      const celular = await t.p.evaluate(() => innerWidth < 700);
      if (id !== 'casa-viva' && !celular) await t.p.waitForFunction(i => document.querySelector(`[data-parada="${i}"] .peca__giro`).classList.contains('avx3d--pronto'), id, { timeout: 60000 }).catch(() => falha(`${rot}, ${id}: o aparelho não virou 3D`));
      const m = await t.p.evaluate(() => {
        const r = [], app = document.querySelector('.app').getBoundingClientRect();
        for (const e of document.querySelectorAll('.app :is(button, .ctl--faixa, .pedir input)')) { const b = e.getBoundingClientRect(); if (b.width && b.height && (b.height < 43.9 || b.width < 43.9)) r.push(`alvo pequeno: ${e.textContent}`); }
        for (const e of document.querySelectorAll('.app :is(b, span, small, button, .app__titulo)')) if (e.offsetWidth && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') r.push(`texto cortado: ${e.textContent}`);
        const k = document.querySelector('.quadro.agora .marca'); if (k && getComputedStyle(k).visibility !== 'hidden') { const n = k.querySelector('span').getBoundingClientRect(), d = k.getBoundingClientRect(), e = Math.min(n.left, d.left), z = Math.max(n.right, d.right); if (e < 0 || z > innerWidth || (e < app.right && z > app.left && n.top < app.bottom && n.bottom > app.top)) r.push(`o nome do aparelho cortado: ${k.textContent}`); }
        const c = document.querySelector('.app__corpo'); if (innerWidth >= 700 && innerHeight >= 800 && c.scrollHeight > c.clientHeight + 1) r.push(`o aplicativo não cabe (${c.scrollHeight - c.clientHeight} px)`);
        const h = document.querySelector('.abertura h1').getBoundingClientRect(); if (innerWidth > 1100 && h.right > app.left - 8 && document.querySelector('.abertura h1').scrollWidth) { const g = document.createRange(); g.selectNodeContents(document.querySelector('.abertura h1').lastChild); if (g.getBoundingClientRect().right > app.left - 8) r.push('o título encosta no aplicativo'); }
        if (app.right > innerWidth + 1 || app.bottom > innerHeight + 1) r.push('o aplicativo saiu da tela');
        return r;
      });
      if (m.length) falha(`${rot}, ${id}: ${m.slice(0, 3).join('; ')}`);
      // No celular, a casa é o principal (DEC-268): a fala começa abaixo de 45% do que se vê acima do aplicativo e encosta nele
      if (celular) { const f = await t.p.evaluate(i => { const b = document.querySelector(`[data-parada="${i}"] .fala__bloco`).getBoundingClientRect(), a = document.querySelector('.app').getBoundingClientRect(); return { comeca: b.top / a.top, sobra: a.top - b.bottom, largo: Math.max(...[...document.querySelectorAll(`[data-parada="${i}"] .fala__bloco *`)].map(x => x.getBoundingClientRect().right)) - innerWidth }; }, id); if (f.comeca < .45 || f.sobra < 0 || f.sobra > 60 || f.largo > 0) falha(`${rot}, ${id}: a fala cobre a casa ou sai do lugar (${JSON.stringify(f)})`); }
      if (id === 'casa-viva') await t.p.waitForFunction(() => window.avxCasa.cena() === 'cheguei');
      if (await t.p.evaluate(() => { const m = document.querySelector('.quadro.agora .marca'); if (!m || m.classList.contains('marca--fora') || getComputedStyle(m).visibility === 'hidden') return false; const a = m.querySelector('span').getBoundingClientRect(); return [...document.querySelectorAll('.parada :is(.hora, h2)')].some(x => { const b = x.getBoundingClientRect(); return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; }) && innerWidth < 1000; })) falha(`${rot}, ${id}: o nome do aparelho fica embaixo do título`);
      if (saida) { await t.p.waitForFunction(() => { const q = document.querySelector('.quadro.agora'); return [...q.querySelectorAll('[data-camada]')].every(x => Math.abs(getComputedStyle(x).opacity - x.style.getPropertyValue('--v')) < 0.02); }); await t.p.waitForTimeout(700); await foto(t, `${l}-${id}`); }
    }
    const gl = await t.p.evaluate(() => [window.__gl || 0, innerWidth < 700 ? 0 : 1]); if (gl[0] !== gl[1]) falha(`${rot}: ${gl[0]} contextos WebGL (no celular, nenhum; nas outras telas, um só)`);
    if (await t.p.locator('.peca__giro canvas').count() > 1) falha(`${rot}: mais de um aparelho girando ao mesmo tempo`);
    // A casa inteira: a cena; a aba Casa leva ao ambiente; o que a pessoa mexeu fica
    if (l === 390) await t.p.click('.app__alca');
    await t.p.waitForFunction(() => window.avxCasa.cena() === 'cheguei');
    await t.p.click('[data-cena="boa-noite"]'); if (await v(t, 'casa-viva-sala') !== 0 || await v(t, 'casa-viva-suite') !== 0.25) falha(`${rot}: a cena Boa noite não mudou a imagem`);
    await t.p.click('[data-aba="casa"]'); await t.p.locator('.comodos button', { hasText: 'Living' }).click();
    await t.p.waitForFunction(() => window.avxCasa.atual() === 'living').catch(() => falha(`${rot}: a aba Casa não levou ao living`));
    await t.p.waitForTimeout(1200); await t.p.locator('.ctl--chave', { hasText: 'Cortina' }).click();
    await t.ate('cozinha'); await t.p.waitForTimeout(1100); await t.ate('living'); await t.p.waitForTimeout(1100);
    await t.p.waitForTimeout(1300); if (await v(t, 'living-fechada') !== 0) falha(`${rot}: a cortina que a pessoa abriu fechou sozinha na volta`);
    await t.ate('central'); await t.p.waitForFunction(() => window.avxCasa.estado.central.internet === 0); if (await t.p.locator('[data-rede]').textContent() !== 'Sem internet') falha(`${rot}: a internet não caiu na Central`);
    await t.ate('casa-viva'); await t.p.waitForFunction(() => window.avxCasa.estado.central.internet === 1).catch(() => falha(`${rot}: a internet não voltou`));
    if (l === 390) await t.p.click('.app__alca');
    await t.p.evaluate(() => document.getElementById('duvidas').scrollIntoView({ behavior: 'instant' })); await t.p.waitForTimeout(250);
    await t.p.waitForFunction(() => document.getElementById('app').inert && document.querySelector('.site-topo').dataset.fundo === 'claro', null, { timeout: 5000 }).catch(() => falha(`${rot}: na manhã, o aplicativo ainda recebe o teclado ou o topo não clareou`));
    for (const id of ['projetos', 'como-funciona', 'arquitetos', 'contato']) { await t.p.evaluate(i => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id); await t.p.waitForTimeout(400); await foto(t, `${l}-${id}`); }
    await t.fim(rot); if (falhas === antes) console.log(`✓ ${rot}: a noite inteira`);
  }

  // ---------- 1.1 Nada quebra linha: botão, aba, etiqueta e controle em uma linha e inteiros; título em até duas ----------
  for (const l of [344, 384, 820]) {
    const antes = falhas, t = await abrir(l), ver = async onde => {
      const r = await t.p.evaluate(inicio => {
        const x = [], linhas = e => { const f = document.createRange(); f.selectNodeContents(e); let n = 0, u = -99; for (const y of [...f.getClientRects()].filter(c => c.width > 2 && c.height > 6).map(c => (c.top + c.bottom) / 2).sort((a, b) => a - b)) if (y - u > 9) { n++; u = y; } return n; };
        for (const e of document.querySelectorAll('button, .botao, .acao, .elo, .site-topo a, .site-topo summary, .app b, .app span, .app small, .toques span, .marca span, .hora, .junto')) {
          if (!e.offsetWidth || getComputedStyle(e).visibility === 'hidden' || !e.textContent.trim() || e.closest('details:not([open]) > :not(summary)') || e.closest('.chat-atalho') || e.querySelector('small, .ctl__linha')) continue;
          const nome = e.textContent.trim().slice(0, 40), k = e.getBoundingClientRect();
          if (linhas(e) > 1) x.push(`"${nome}" em ${linhas(e)} linhas`);
          if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') x.push(`"${nome}" cortado`);
          if (k.right > innerWidth + 1 || k.left < -1) x.push(`"${nome}" fora da tela`);
        }
        if (inicio) for (const e of document.querySelectorAll('h1, h2')) { const n = e.offsetWidth ? linhas(e.querySelector('.sr') ? e.lastChild : e) : 0; if (n > 2) x.push(`o título "${e.textContent.trim()}" em ${n} linhas`); }
        if (inicio && innerWidth >= 384 && innerWidth < 700) for (const e of document.querySelectorAll('main .texto-cena')) if (linhas(e) > 3) x.push(`o apoio "${e.textContent.trim().slice(0, 40)}" em ${linhas(e)} linhas`);
        return [...new Set(x)];
      }, !/html|guias/.test(onde)); if (r.length) falha(`${motor} ${l}, ${onde}: ${r.slice(0, 4).join('; ')}`);
    };
    for (const id of PARADAS) {
      await t.ate(id); await t.p.waitForFunction(i => window.avxCasa.atual() === i, id); await ver(id);
      // A parada inteira na tela: o título, o texto e o que vem embaixo dele, acima do aplicativo do celular
      const c = await t.p.evaluate(i => { const b = document.querySelector(`[data-parada="${i}"] .fala__bloco`).getBoundingClientRect(), a = document.querySelector('.app').getBoundingClientRect(); return { alto: b.top, baixo: b.bottom, limite: innerWidth < 700 ? a.top : innerHeight }; }, id);
      if (c.alto < 60 || c.baixo > c.limite + 1) falha(`${motor} ${l}, ${id}: o texto da parada não cabe inteiro na tela (${JSON.stringify(c)})`);
      if (l < 700) await t.p.click('.app__alca'); for (const a of ['casa', 'assistente', 'ambiente']) { await t.p.click(`.app__abas [data-aba="${a}"]`); await ver(`${id}, aba ${a}`); } if (l < 700) { await t.p.click('.app__alca'); await t.p.waitForTimeout(350); }
    }
    for (const u of ['catalogo.html', 'privacidade.html', 'guias/automacao-sem-obra/']) { await t.p.goto(`${BASE}/${u}`); await ver(u); }
    await t.ctx.close(); if (falhas === antes) console.log(`✓ ${motor} ${l}: tudo em uma linha, e cada parada inteira na tela`);
  }

  // ---------- 1.2 O menu cobre a tela inteira, com fundo inteiro, e a página por trás não rola ----------
  for (const l of [384, 820]) for (const u of ['', 'privacidade.html', 'catalogo.html', 'guias/automacao-sem-obra/']) {
    const t = await abrir(l); await t.p.goto(`${BASE}/${u}`); await t.p.waitForTimeout(300); await t.p.click('.site-menu-m > summary');
    const r = await t.p.evaluate(() => { const f = document.querySelector('.site-folha'), k = f.getBoundingClientRect(), y = scrollY; scrollBy(0, 400); return { alto: k.bottom - innerHeight, largo: k.width - innerWidth, fundo: getComputedStyle(f).backgroundColor, topo: getComputedStyle(document.querySelector('.site-topo')).backgroundColor, emCima: [.15, .5, .97].every(v => document.elementFromPoint(innerWidth / 2, innerHeight * v)?.closest('.site-topo')), rolou: getComputedStyle(document.documentElement).overflowY !== 'hidden' }; });
    if (Math.abs(r.alto) > 1 || Math.abs(r.largo) > 1 || /rgba\(.*, ?0?(\.\d+)?\)$/.test(r.fundo + r.topo) || !r.emCima || r.rolou) falha(`${motor} ${l}, ${u || 'Início'}: o menu aberto não cobre a tela (${JSON.stringify(r)})`);
    await t.ctx.close();
  }

  // ---------- 1.3 O cartaz não cruza o aplicativo, o rodapé não quebra o e-mail e a conversa abre na linha do botão ----------
  for (const l of [1180, 1440, 1600, 1680, 1728, 1920]) {
    const t = await abrir(l); await t.p.waitForFunction(() => window.avxCasa); await t.p.evaluate(() => document.fonts.ready);
    const h = await t.p.evaluate(() => { const f = document.createRange(); f.selectNodeContents(document.querySelector('.abertura h1').lastChild); return document.querySelector('.app').getBoundingClientRect().left - f.getBoundingClientRect().right; });
    if (h < 16) falha(`${motor} ${l}: o h1 cruza o .app (sobram ${Math.round(h)} px)`);
    await t.p.locator('.chat-atalho').waitFor({ state: 'visible' }); const d = await t.p.evaluate(() => { const x = s => document.querySelector(s).getBoundingClientRect().right, a = x('.chat-atalho'); document.querySelector('.chat-atalho').click(); return a - x('.chat-painel'); });
    if (Math.abs(d) > 1) falha(`${motor} ${l}: a conversa abre fora da linha do botão (${d} px)`);
    await t.ctx.close();
  }
  for (const l of [344, 384, 820, 1180, 1440, 1920]) {
    const t = await abrir(l, { menos: true });
    for (const u of ['', 'catalogo.html', 'privacidade.html', 'termos.html', 'guias/automacao-sem-obra/']) {
      await t.p.goto(`${BASE}/${u}`); await t.p.evaluate(() => document.fonts.ready);
      const r = await t.p.evaluate(() => { const x = [], c = [...document.querySelectorAll('.site-rodape__colunas > div')].map(e => e.getBoundingClientRect()); for (const a of document.querySelectorAll('.site-rodape a:not(.site-logo)')) { const f = document.createRange(); f.selectNodeContents(a); const k = a.getBoundingClientRect(); if (f.getClientRects().length > 1) x.push(`"${a.textContent}" quebrou`); if (k.right > innerWidth || c.some(q => q.left > k.left && k.right > q.left && k.top < q.bottom && k.bottom > q.top)) x.push(`"${a.textContent}" invade`); } if (document.documentElement.scrollWidth > innerWidth) x.push('rola para o lado'); return x; });
      if (r.length) falha(`${motor} ${l}, ${u || 'Início'}: o rodapé: ${r.join('; ')}`);
    }
    await t.ctx.close();
  }

  // ---------- 2. O teclado e o dedo ----------
  {
    const antes = falhas, t = await abrir(1440); await t.ate('cozinha'); await t.p.waitForFunction(() => window.avxCasa.estado.cozinha.jantar === 90);
    const f = t.p.locator('.ctl--faixa input').first(); await f.focus(); await t.p.keyboard.press('ArrowRight');
    if (await v(t, 'cozinha-pend') !== 0.65 || await f.getAttribute('aria-valuetext') !== '65%') falha(`${motor}: a seta não ajustou a luz (${await v(t, 'cozinha-pend')})`);
    const b = await t.p.locator('.ctl--faixa').nth(1).boundingBox(), y0 = await t.p.evaluate(() => scrollY);
    await t.p.mouse.move(b.x + b.width * 0.9, b.y + 30); await t.p.mouse.down(); await t.p.mouse.move(b.x + b.width * 0.5, b.y + 30, { steps: 6 }); await t.p.mouse.move(b.x + b.width * 0.2, b.y + 30, { steps: 4 }); await t.p.mouse.up();
    if (await v(t, 'cozinha-jantar') !== 0.2) falha(`${motor}: arrastar não levou a mesa a 20% (${await v(t, 'cozinha-jantar')})`);
    await t.p.mouse.move(b.x + 40, b.y + 30); await t.p.mouse.wheel(0, 300); await t.p.waitForFunction(y => scrollY > y + 100, y0, { timeout: 5000 }).catch(() => falha(`${motor}: a roda sobre o aplicativo não rola a página`));
    await t.p.locator('[role="tab"][data-aba="ambiente"]').focus(); await t.p.keyboard.press('ArrowRight'); if (!await t.p.evaluate(() => document.activeElement.dataset.aba === 'casa' && document.activeElement.getAttribute('aria-selected') === 'true')) falha(`${motor}: a seta não troca de aba`);
    await t.fim(`${motor}, teclado`); if (falhas === antes) console.log(`✓ ${motor}: o teclado e o dedo`);
  }

  // ---------- 2.1 Tudo o que aparece se usa, e a casa muda (DEC-266) ----------
  {
    const antes = falhas, t = await abrir(1440); await t.p.waitForFunction(() => window.avxCasa);
    // Lê com a cortina e a porta já paradas: no meio do caminho, a luz está nos quadros, e não nas camadas que o teste lê
    const casa = async () => { await t.p.waitForFunction(() => !document.querySelector('.quadro.agora canvas.meio:not([hidden])'), null, { timeout: 15000 }).catch(() => falha(`${motor}: o movimento não terminou`)); return t.p.evaluate(() => JSON.stringify([[...document.querySelectorAll('.quadro.agora [data-camada]')].map(e => (+e.style.getPropertyValue('--v')).toFixed(2)), document.querySelector('.quadro.agora').dataset.internet])); };
    for (const id of PARADAS) {
      await t.ate(id); await t.p.waitForFunction(i => window.avxCasa.atual() === i, id); await t.p.waitForTimeout(2300);
      const sobra = await t.p.evaluate(() => [...document.querySelectorAll('.app__lista > *, .pequenos > *')].filter(e => !e.querySelector('button, input')).map(e => e.textContent)); if (sobra.length) falha(`${motor}, ${id}: aparece e não se usa: ${sobra.join(', ')}`);
      const n = await t.p.locator('.app__lista .ctl--chave').count();
      for (let k = 0; k < n; k++) { const b = t.p.locator('.app__lista .ctl--chave').nth(k), nome = await b.textContent(), a = await casa(); await b.click(); await t.p.waitForTimeout(1350); if (await casa() === a) falha(`${motor}, ${id}: "${nome}" não muda a casa`); await b.click(); await t.p.waitForTimeout(1350); }
      const f = await t.p.locator('.app__lista .ctl--faixa input').count();
      for (let k = 0; k < f; k++) { const r = t.p.locator('.app__lista .ctl--faixa input').nth(k); await r.focus(); await t.p.keyboard.press('Home'); await t.p.waitForTimeout(1300); const a = await casa(); await t.p.keyboard.press('End'); await t.p.waitForTimeout(1300); if (await casa() === a) falha(`${motor}, ${id}: a faixa ${k + 1} não muda a casa`); }
    }
    await t.ate('suite'); await t.p.waitForFunction(() => window.avxCasa.atual() === 'suite'); await t.p.waitForTimeout(1000); await t.p.locator('.graus button').first().click(); await t.p.locator('.graus button').first().click(); await t.p.waitForFunction(() => /Agora 21,0°/.test(document.querySelector('[data-medida]')?.textContent), null, { timeout: 20000 }).catch(() => falha(`${motor}: a temperatura do quarto não chegou à escolhida`)); if (!(await t.p.evaluate(() => +document.querySelector('.quadro[data-cena="suite"]').style.getPropertyValue('--frio')) > .3)) falha(`${motor}: a luz do quarto não acompanhou o ar`);
    // A cortina: no meio do caminho, a pessoa inverte
    await t.ate('living'); await t.p.waitForFunction(() => window.avxCasa.atual() === 'living'); await t.p.waitForTimeout(1200); const c = t.p.locator('.cartao[data-id="cortina"] .ctl--chave'); await t.p.evaluate(() => { window.__m = []; const o = document.querySelector('[data-camada="living-fechada"]'); new MutationObserver(() => window.__m.push(+o.style.getPropertyValue('--v'))).observe(o, { attributes: true }); });
    const de = await v(t, 'living-fechada'); await c.click(); await t.p.waitForFunction(x => { const y = window.__m.at(-1); return y != null && Math.abs(y - x) > .15; }, de); await c.click(); await t.p.waitForTimeout(1500); const m = await t.p.evaluate(() => window.__m); if (Math.abs(await v(t, 'living-fechada') - de) > .01) falha(`${motor}: a cortina não voltou ao ponto de partida (${m.slice(0, 5)})`);
    // Quem atende: o Mordomo ou a Ava, nunca a assistente comercial
    await t.p.click('[data-aba="assistente"]'); if (await t.p.locator('.quem [aria-pressed="true"]').textContent() !== 'Mordomo' || !/Mordomo/.test(await t.p.locator('.conversa p').first().textContent())) falha(`${motor}: a aba Assistente não começa com o Mordomo`);
    await t.p.click('[data-quem="ava"]'); if (!/Sou a Ava/.test(await t.p.locator('.conversa p').last().textContent())) falha(`${motor}: a Ava não se apresentou`); if (/Maria/.test(await t.p.locator('#app').textContent())) falha(`${motor}: a Maria apareceu no aplicativo`);
    await t.fim(`${motor}, tudo se usa`); if (falhas === antes) console.log(`✓ ${motor}: tudo o que aparece se usa, e a casa muda`);
  }

  // ---------- 2.1.1 O assistente com 8 mensagens: a última resposta e o campo sempre à vista (DEC-270) ----------
  const conversaAVista = t => t.p.evaluate(() => {
    const y = s => { const e = typeof s === 'string' ? document.querySelector(s) : s; return e.getBoundingClientRect(); }, l = y('.conversa'), u = y(document.querySelector('.conversa').lastElementChild), campo = y('#app-pedido'), app = y('.app'), fim = window.visualViewport ? visualViewport.height : innerHeight, r = [];
    if (u.top < l.top - 1 || (u.height <= l.height && u.bottom > l.bottom + 1)) r.push(`a última resposta fora da vista (${Math.round(u.top)}–${Math.round(u.bottom)} em ${Math.round(l.top)}–${Math.round(l.bottom)})`);
    if (l.height < 40 || l.bottom > campo.top + 1) r.push(`a conversa sem lugar (${Math.round(l.height)} px)`);
    if (campo.bottom > Math.min(app.bottom, fim) + 1 || campo.top < app.top) r.push(`o campo fora da vista (${Math.round(campo.bottom)} de ${Math.round(Math.min(app.bottom, fim))})`);
    if (document.elementFromPoint(campo.left + 20, campo.top + campo.height / 2)?.id !== 'app-pedido') r.push('o campo coberto'); return r;
  });
  for (const [l, alto] of [[344, 620], [384, 740], [430, 930], [740, 384], [820, 1180], [1180, 820], [1440, 900]]) {
    const antes = falhas, t = await abrir(l, { alto, teclado: l < 700 }), rot = `${motor} ${l} × ${alto}, assistente`; await t.p.waitForFunction(() => window.avxCasa); if (l < 700) await t.p.click('.app__alca'); await t.p.locator('[data-aba="assistente"]').click(); if (l === 740) await t.p.evaluate(() => document.getElementById('app').scrollIntoView({ block: 'end', behavior: 'instant' }));
    for (let k = 1; k <= 8; k++) { await t.p.fill('#app-pedido', k % 2 ? 'acende a varanda' : 'apaga a varanda'); await t.p.keyboard.press('Enter'); await t.p.waitForFunction(() => !document.querySelector('.ela--pensa') && document.querySelector('.conversa p:last-child').classList.contains('ela')); await t.p.waitForTimeout(k === 8 ? 1300 : 150); const r = await conversaAVista(t); if (r.length) { falha(`${rot}, mensagem ${k}: ${r.join('; ')}`); break; } }
    await foto(t, `assistente-${l}`);
    if (l < 700) { await t.p.focus('#app-pedido'); await t.p.evaluate(() => window.__teclado(Math.round(innerHeight * .43))); await t.p.waitForTimeout(500); const r = await conversaAVista(t); if (r.length) falha(`${rot}, com o teclado: ${r.join('; ')}`); await foto(t, `teclado-${l}`); await t.p.evaluate(() => { document.activeElement.blur(); window.__teclado(0); }); await t.p.waitForTimeout(500); if (await t.p.evaluate(() => Math.abs(document.querySelector('.app').getBoundingClientRect().bottom - innerHeight)) > 1) falha(`${rot}: a folha não voltou ao pé depois do teclado`); }
    await t.fim(rot); if (falhas === antes) console.log(`✓ ${rot}: 8 mensagens, a resposta e o campo à vista`);
  }

  // ---------- 2.1.2 A folha aberta no celular: a casa sempre à vista (DEC-270) ----------
  for (const [l, alto] of [[344, 620], [360, 640], [384, 740], [412, 915], [430, 930]]) {
    const antes = falhas, t = await abrir(l, { alto }), rot = `${motor} ${l} × ${alto}, folha aberta`; await t.p.waitForFunction(() => window.avxCasa); await t.p.click('.app__alca');
    for (const id of PARADAS) {
      await t.ate(id); await t.p.waitForFunction(i => window.avxCasa.atual() === i, id); await t.p.waitForTimeout(450);
      const r = await t.p.evaluate(() => {
        const x = [], y = e => e.getBoundingClientRect(), app = y(document.querySelector('.app')), q = y(document.querySelector('.quadro.agora')), c = y(document.querySelector('.app__corpo'));
        if (app.height > Math.max(innerHeight * .5, 336) + 1) x.push(`a folha tem ${Math.round(app.height)} px`);
        if (q.bottom < app.top || q.bottom > app.top + 40) x.push(`a casa não se enquadra em cima (${Math.round(q.bottom)} e ${Math.round(app.top)})`);
        if ([...document.querySelectorAll('.fala__bloco')].some(e => getComputedStyle(e).visibility !== 'hidden')) x.push('a fala por cima da casa');
        for (const b of document.querySelectorAll('.app :is(button, .ctl--faixa)')) { const k = y(b); if (k.width && (k.width < 43.9 || k.height < 43.9)) x.push(`alvo pequeno: ${b.textContent}`); }
        // À mão, sem rolar: abrir e fechar, e a primeira luz
        for (const b of [...document.querySelectorAll('.app__corpo .abre-fecha button, .app__corpo .graus button'), document.querySelector('.cartao[data-cor="luz"] .ctl--chave')]) if (b && y(b).bottom > c.bottom + 1) x.push(`precisa rolar: ${b.textContent}`);
        return x; });
      if (r.length) falha(`${rot}, ${id}: ${r.slice(0, 3).join('; ')}`);
      if (await t.p.locator('.chat-atalho').isVisible() || await t.p.locator('.parada [data-chat-convite]:visible').count()) falha(`${rot}, ${id}: a conversa da AVX sobre a casa`);
      if (['living', 'cinema'].includes(id)) await foto(t, `folha-${l}-${id}`);
    }
    // O dedo na folha, também no fim da lista, não anda a página; o que cabe não rola
    const y0 = await t.p.evaluate(async () => { const c = document.querySelector('.app__corpo'), y = scrollY; c.scrollTop = c.scrollHeight; const ev = (n, v) => { const e = new Event(n, { bubbles: true, cancelable: true }); Object.defineProperty(e, 'touches', { value: n === 'touchend' ? [] : [{ clientX: 100, clientY: v }] }); c.dispatchEvent(e); return e.defaultPrevented; }; ev('touchstart', 500); let segurou = true; for (let v = 490; v > 380; v -= 15) segurou = ev('touchmove', v) && segurou; ev('touchend', 0); await new Promise(ok => setTimeout(ok, 1000)); return { andou: Math.abs(scrollY - y), segurou }; });
    if (y0.andou > 1 || !y0.segurou) falha(`${rot}: arrastar na folha mexeu a página (${JSON.stringify(y0)})`);
    // Arrastar a alça: pouco volta, bastante fecha; o toque abre de novo
    const puxar = async d => { const b = await t.p.locator('.app__alca').boundingBox(), y = b.y + 20; await t.p.mouse.move(120, y); await t.p.mouse.down(); await t.p.mouse.move(120, y + d / 2, { steps: 3 }); await t.p.mouse.move(120, y + d, { steps: 3 }); await t.p.mouse.up(); await t.p.waitForTimeout(400); return t.p.locator('.app').getAttribute('data-aberta'); };
    if (await puxar(30) !== '1') falha(`${rot}: um arrasto curto fechou`); if (await puxar(140) !== '0') falha(`${rot}: arrastar para baixo não fechou`); if (!await t.p.evaluate(() => document.activeElement.matches('.app__alca'))) falha(`${rot}: fechar arrastando perdeu o foco`);
    await t.p.click('.app__alca'); if (await t.p.locator('.app').getAttribute('data-aberta') !== '1') falha(`${rot}: o toque não abriu de novo`);
    await t.fim(rot); if (falhas === antes) console.log(`✓ ${rot}: a casa à vista, e tudo à mão`);
  }
  // A letra a 150% na folha, fechada e aberta: nenhum nome cortado nem embaixo do controle ao lado
  for (const [l, alto] of [[344, 740], [384, 740]]) {
    const t = await abrir(l, { alto }), rot = `${motor} ${l}, folha com a letra a 150%`; await t.p.waitForFunction(() => window.avxCasa); await t.p.evaluate(() => { document.documentElement.style.fontSize = '24px'; });
    for (const aberta of [false, true]) { if (aberta) await t.p.click('.app__alca'); for (const id of PARADAS) {
      await t.ate(id); await t.p.waitForFunction(i => window.avxCasa.atual() === i, id); await t.p.waitForTimeout(1000);
      const r = await t.p.evaluate(() => { const x = [], y = e => e.getBoundingClientRect(), corpo = document.querySelector('.app__corpo'); if (corpo.scrollWidth > corpo.clientWidth + 1) x.push('a folha rola para o lado');
        for (const b of corpo.querySelectorAll('button, .ctl--faixa, .graus')) { const q = y(b), k = b.parentElement.closest('.cartao'), d = k ? y(k).right : y(corpo).right; if (q.right > d + 1) x.push(`"${b.textContent}" passa da borda`); if (b.tagName === 'BUTTON' && b.scrollWidth > b.clientWidth + 1) x.push(`"${b.textContent}" cortado`); }
        for (const c of corpo.querySelectorAll('.cartao')) for (const e of c.querySelectorAll('.cartao__texto :is(b, small)')) { const f = document.createRange(); f.selectNodeContents(e); const q = f.getBoundingClientRect(); if (q.right > y(c).right - 2) x.push(`"${e.textContent}" sai do cartão`); for (const k of [...c.querySelectorAll('.ctl--faixa, .graus, .abre-fecha')].map(y)) if (q.right > k.left + 1 && q.left < k.right && q.bottom > k.top + 1 && q.top < k.bottom - 1) x.push(`"${e.textContent}" embaixo do controle`); }
        return x; });
      if (r.length) falha(`${rot}, ${aberta ? 'aberta' : 'fechada'}, ${id}: ${r.slice(0, 3).join('; ')}`); if (id === 'living') await foto(t, `letra150-${l}-${aberta ? 'aberta' : 'fechada'}`);
    } }
    await t.fim(rot);
  }
  // O celular deitado: a casa inteira e o aplicativo lado a lado
  for (const [l, alto] of [[640, 360], [740, 384], [844, 390], [930, 430]]) {
    const t = await abrir(l, { alto }); await t.p.waitForFunction(() => window.avxCasa); await t.p.evaluate(() => document.getElementById('app').scrollIntoView({ block: 'end', behavior: 'instant' }));
    const r = await t.p.evaluate(() => { const q = document.querySelector('.quadro[data-cena="casa-viva"]').getBoundingClientRect(), a = document.querySelector('.app').getBoundingClientRect(); return { topo: Math.abs(q.top - a.top), pe: Math.abs(q.bottom - a.bottom), vao: Math.abs(q.right - a.left), largo: q.width / innerWidth, cobre: a.right - innerWidth }; });
    if (r.topo > 1 || r.pe > 1 || r.vao > 1 || r.largo < .44 || r.cobre > 0) falha(`${motor} ${l} × ${alto}, deitado: a casa e o aplicativo não ficam lado a lado (${JSON.stringify(r)})`);
    await t.p.click('[data-cena="boa-noite"]'); if (await v(t, 'casa-viva-sala') !== 0) falha(`${motor} ${l}, deitado: a cena não mudou a casa`); await foto(t, `deitado-${l}`); await t.fim(`${motor} ${l} × ${alto}, deitado`);
  }

  // ---------- 2.2 O que se move: a cortina do living, a do cinema e a porta da entrada (DEC-267) ----------
  // Olha cada quadro da página: no meio do caminho, sempre os quadros à vista (nunca a mistura das duas pontas)
  const vigiar = (t, p) => t.p.evaluate(p => {
    const q = document.querySelector(`.quadro[data-cena="${p}"]`), cima = q.querySelector('.troca'); window.__v = []; clearInterval(window.__r);
    const olhar = () => { const v = +cima.style.getPropertyValue('--v'), c = [...q.querySelectorAll('canvas.meio')]; window.__v.push([v, c.length > 0 && c.every(x => !x.hidden)]); }; new MutationObserver(olhar).observe(cima, { attributes: true, attributeFilter: ['style'] }); }, p);
  const visto = t => t.p.evaluate(() => { const m = window.__v.filter(x => x[0] > 0 && x[0] < 1); return { meio: m.length, fundido: m.filter(x => !x[1]).length }; });
  const MOVE = { entrada: 'porta', living: 'cortina', cinema: 'cortina' }, FECHADA = { entrada: 1, living: 1, cinema: 0 };   // o que a camada de cima mostra quando fecha
  for (const l of [390, 1440]) {
    const antes = falhas, t = await abrir(l), rot = `${motor} ${l}, o que se move`; await t.p.waitForFunction(() => window.avxCasa); await t.p.waitForTimeout(600);
    if (t.pedidos.some(u => /movimento\/(living|cinema)/.test(u))) falha(`${rot}: baixou os quadros de uma parada distante`);
    if (l === 390) await t.p.click('.app__alca');
    for (const [p, id] of Object.entries(MOVE)) {
      const cima = await t.p.evaluate(p => document.querySelector(`.quadro[data-cena="${p}"] .troca`).dataset.camada, p), botao = n => t.p.locator(`.cartao[data-id="${id}"] .abre-fecha button`, { hasText: n });
      const chega = fim => t.p.waitForFunction(([c, f]) => { const x = +document.querySelector(`[data-camada="${c}"]`).style.getPropertyValue('--v'); return f == null ? x > .4 && x < .6 : x === f; }, [cima, fim], { timeout: 15000 }).then(() => true, () => false), aberto = 1 - FECHADA[p], fechado = FECHADA[p];
      await t.ate(p); await t.p.waitForFunction(p => window.avxCasa.atual() === p, p); await t.p.waitForTimeout(1000); await botao('Fechar').click(); await chega(fechado); await vigiar(t, p);
      for (const [n, fim] of [['Abrir', aberto], ['Fechar', fechado]]) { await t.p.evaluate(() => { window.__v.length = 0; }); await botao(n).click(); const ok = await chega(fim), r = await visto(t); if (!ok || !r.meio || r.fundido) falha(`${rot}, ${p}: "${n}" (${await v(t, cima)}, ${JSON.stringify(r)})`); }
      // Inverte no meio, e trocar de parada no caminho termina o movimento sem erro
      await t.p.evaluate(() => { window.__v.length = 0; }); await t.p.evaluate(([c, id]) => {   // na própria página, para a demora do teste não deixar o movimento acabar antes
        const e = document.querySelector(`[data-camada="${c}"]`), b = [...document.querySelectorAll(`.cartao[data-id="${id}"] .abre-fecha button`)], o = new MutationObserver(() => { const x = +e.style.getPropertyValue('--v'); if (x > .02 && x < .98) { o.disconnect(); b[1].click(); } }); o.observe(e, { attributes: true }); b[0].click();
      }, [cima, id]); await t.p.waitForFunction(() => window.__v.some(x => x[0] > 0 && x[0] < 1)); if (!await chega(fechado) || await t.p.evaluate(a => window.__v.some(x => x[0] === a), aberto)) falha(`${rot}, ${p}: não inverteu no meio`);
      await botao('Abrir').click(); await t.p.waitForTimeout(250); await t.ate('suite'); await t.p.waitForTimeout(1500); await t.ate(p); await t.p.waitForFunction(p => window.avxCasa.atual() === p, p); if (!await chega(aberto)) falha(`${rot}, ${p}: trocar de parada no caminho deixou o movimento no meio`);
      if (id === 'cortina') { const f = t.p.locator('.cartao[data-id="cortina"] input'); await f.focus(); for (let k = 0; k < 10; k++) await t.p.keyboard.press('ArrowLeft'); await chega(null); const c = await t.p.waitForFunction(p => { const y = document.querySelector(`.quadro[data-cena="${p}"] canvas.meio`); return y && !y.hidden; }, p, { timeout: 15000 }).then(() => true, () => false), x = await v(t, cima); if (x < .4 || x > .6 || !c || await f.getAttribute('aria-valuetext') !== '50% aberta') falha(`${rot}, ${p}: não parou no meio (${x}, ${c})`); if (saida) await foto(t, `${l}-${p}-no-meio`); }
    }
    // O assistente e as cenas
    const pedir = async (texto, ver, nome) => { await t.p.evaluate(x => window.avxCasa.enviar(x), texto); await t.p.waitForFunction(ver, null, { timeout: 8000 }).catch(() => falha(`${rot}: "${texto}" não ${nome}`)); };
    await t.ate('cinema'); await t.p.waitForFunction(() => window.avxCasa.atual() === 'cinema'); await t.p.click('[data-aba="assistente"]');
    await pedir('abre a cortina', () => window.avxCasa.estado.cinema.cortina === 100, 'abriu a cortina do cinema'); await t.p.click('[data-quem="ava"]'); await pedir('fecha a cortina', () => window.avxCasa.estado.cinema.cortina === 0, 'fechou a cortina do cinema');
    await t.p.click('[data-aba="ambiente"]'); await t.p.locator('.cartao[data-id="cortina"] .abre-fecha button', { hasText: 'Abrir' }).click(); await t.p.locator('.cartao[data-id="cena"] .ctl--chave').click(); if (await t.p.evaluate(() => window.avxCasa.estado.cinema.cortina) !== 0) falha(`${rot}: a cena Cinema não fechou a cortina`);
    await pedir('fecha a porta', () => window.avxCasa.estado.entrada.porta === 0 && window.avxCasa.atual() === 'entrada', 'fechou a porta'); await pedir('abre a porta', () => window.avxCasa.estado.entrada.porta === 1, 'abriu a porta');
    await t.fim(rot); if (falhas === antes) console.log(`✓ ${rot}: abre, fecha, inverte, para no meio e atende`);
  }
  // A rede lenta: a imagem parada espera os quadros. Com menos movimento: troca direto. Sem os quadros: as pontas se fundem
  for (const [nome, op] of [['rede lenta', { atraso: 400 }], ['sem os quadros', { some: true }], ['menos movimento', { menos: true }]]) {
    const antes = falhas, t = await abrir(1440, op), rot = `${motor}, o que se move, ${nome}`; await t.p.waitForFunction(() => window.avxCasa); await t.ate('living'); await vigiar(t, 'living'); await t.p.waitForFunction(() => window.avxCasa.estado.living.cortina === 0);
    if (op.atraso) { await t.p.waitForTimeout(300); if (await v(t, 'living-fechada') !== 0) falha(`${rot}: não esperou os quadros`); }
    await t.p.waitForFunction(() => +document.querySelector('[data-camada="living-fechada"]').style.getPropertyValue('--v') === 1, null, { timeout: 15000 }).catch(() => falha(`${rot}: a cortina não fechou`));
    const r = await visto(t); if (op.menos ? r.meio : op.some ? !r.fundido : r.fundido || !r.meio) falha(`${rot}: ${JSON.stringify(r)}`);
    if (op.some) t.erros.length = 0; await t.fim(rot); if (falhas === antes) console.log(`✓ ${rot}`);
  }

  // ---------- 3. Reduzir movimento e sem JavaScript ----------
  for (const l of [390, 1440]) {
    const antes = falhas, t = await abrir(l, { menos: true }); await t.p.waitForFunction(() => window.avxCasa);
    for (const id of ['living', 'suite']) { await t.ate(id); await t.p.waitForFunction(i => window.avxCasa.atual() === i, id); await t.p.waitForTimeout(1100);
      const r = await t.p.evaluate(() => { const q = document.querySelector('.quadro.agora'); return { some: getComputedStyle(q).transitionDuration, luz: getComputedStyle(q.querySelector('.luz')).transitionDuration, cena: getComputedStyle(q.querySelector('.cena')).transform, v: [...q.querySelectorAll('[data-camada]')].map(e => +getComputedStyle(e).opacity) }; });
      if (!/^0s/.test(r.some) || !/^0s/.test(r.luz) || r.cena !== 'none' || !r.v.some(x => x > 0)) falha(`${motor}, menos movimento, ${l}, ${id}: ${JSON.stringify(r)}`); }
    if (await t.p.locator('.peca__giro canvas').count()) falha(`${motor}, menos movimento: abriu o 3D`);
    if (saida) await foto(t, `${l}-menos-movimento`); await t.fim(`${motor}, menos movimento, ${l}`); if (falhas === antes) console.log(`✓ ${motor}: menos movimento, ${l}`);
  }
  for (const [nome, op] of [['sem JavaScript', { js: false }]]) for (const l of [390, 1440]) {
    const antes = falhas, t = await abrir(l, op); if (op.menos) await t.p.waitForFunction(() => window.avxCasa);
    const caixas = []; for (const id of PARADAS) { const c = await t.p.locator(`.quadro[data-cena="${id}"]`).boundingBox(); caixas.push(c); if (!c || c.height < 100 || !(await t.p.locator(`[data-parada="${id}"] :is(h1, h2)`).isVisible())) falha(`${motor}, ${nome}, ${l}: a parada ${id} não aparece`); }
    if (caixas.some((c, i) => i && c.y <= caixas[i - 1].y)) falha(`${motor}, ${nome}, ${l}: as paradas não estão uma embaixo da outra`);
    const dobra = await t.p.evaluate(() => Math.max(...['.abertura h1', '.abertura .acao', '.ilustrativa'].map(x => document.querySelector(x).getBoundingClientRect().bottom)) - innerHeight).catch(() => 0);
    if (js(op) && dobra > 0) falha(`${motor}, ${nome}, ${l}: o título ou a chamada ficam abaixo da dobra (${dobra} px)`);
    for (const x of ['.abertura h1', '.abertura .acao']) { const c = await t.p.locator(x).first().boundingBox(); if (c.y < 60 || c.y + c.height > ALTURA[l]) falha(`${motor}, ${nome}, ${l}: ${x} fora da primeira tela`); }
    if (await t.p.locator('#app').isVisible() !== !!op.menos) falha(`${motor}, ${nome}, ${l}: o aplicativo`);
    if (!(await t.p.locator('#form-submit').isVisible())) falha(`${motor}, ${nome}, ${l}: sem o formulário`);
    if (op.menos && await t.p.locator('canvas').count()) falha(`${motor}, ${nome}: abriu o 3D`);
    if (saida) { await foto(t, `${l}-${op.menos ? 'menos-movimento' : 'sem-js'}`); }
    await t.fim(`${motor}, ${nome}, ${l}`); if (falhas === antes) console.log(`✓ ${motor}: ${nome}, ${l}`);
  }

  // O celular deitado: o título, a chamada e o aviso na primeira tela, sem um em cima do outro
  {
    const antes = falhas, t = await abrir(844); await t.p.waitForFunction(() => window.avxCasa);
    const r = await t.p.evaluate(() => { const y = s => document.querySelector(s).getBoundingClientRect(); return { vivo: document.documentElement.classList.contains('vivo'), h1: [y('.abertura h1').top, y('.abertura h1').bottom], texto: y('.abertura .texto-cena').top, acao: y('.abertura .acao').bottom, alto: innerHeight }; });
    if (r.vivo || r.h1[0] < 60 || r.h1[1] > r.texto || r.acao > r.alto) falha(`${motor}, celular deitado: ${JSON.stringify(r)}`);
    await foto(t, '844-deitado'); await t.fim(`${motor}, celular deitado`); if (falhas === antes) console.log(`✓ ${motor}: o celular deitado`);
  }

  // ---------- 4. O formulário e os cookies ----------
  {
    const antes = falhas, t = await abrir(1440, { antes: 'Sala: 2 aparelhos', cookies: null });
    if (!(await t.p.locator('#cookie-banner').isVisible()) || t.pedidos.some(u => /google/.test(u))) falha(`${motor}: os cookies não perguntaram, ou o Google veio antes do aceite`);
    const [r, a] = [await t.p.locator('#ck-decline').boundingBox(), await t.p.locator('#ck-accept').boundingBox()], f = await t.p.locator('#cookie-banner').boundingBox();
    if (r.width !== a.width || r.height !== a.height || r.y !== a.y || f.height > 56) falha(`${motor}: as respostas dos cookies não são iguais, ou a tira é alta (${f.height})`);
    await t.p.click('#ck-accept'); await t.p.waitForTimeout(300); if (!t.pedidos.some(u => u.startsWith('https://www.googletagmanager.com/gtag/js'))) falha(`${motor}: o Google não foi pedido depois do aceite`);
    if (await t.p.inputValue('#cf-message') !== 'Sala: 2 aparelhos' || !(await t.p.locator('#cf-message').isVisible())) falha(`${motor}: o resumo do simulador não entrou na mensagem`);
    await t.p.click('#form-submit'); if (await t.p.locator('.campo--erro').count() !== 2 || t.envios.length) falha(`${motor}: sem nome e e-mail, o formulário não avisou os dois`);
    await t.p.locator('[data-perfil]').click(); if (!(await t.p.locator('input[value="parceria-arquiteto"]').isChecked())) falha(`${motor}: o link do escritório não marcou o arquiteto`);
    await t.p.locator('.toques label', { hasText: 'Outro' }).click(); await t.p.locator('.toques label', { hasText: 'Em obra' }).click();
    await t.p.fill('#cf-name', 'Pessoa Teste'); await t.p.fill('#cf-email', 'pessoa.teste@exemplo.invalido'); await t.p.fill('#cf-city', 'Itapema'); await t.p.click('#form-submit'); await t.p.locator('#form-ok').waitFor({ state: 'visible' });
    const e = t.envios[0]; if (!e || e.cab['x-avx-origem'] !== 'avx-site-2026') falha(`${motor}: o envio saiu sem a origem`);
    else { const x = Object.keys(e.c).filter(k => !['name', 'email', 'phone', 'city', 'subject', 'message', 'website', 'origem'].includes(k)); if (x.length) falha(`${motor}: o envio leva ${x.join(', ')}, que a Maria recusa`);
      if (e.c.subject !== 'outro' || e.c.message !== 'Quero marcar a reunião.\nO imóvel está em obra.\nSala: 2 aparelhos') falha(`${motor}: o envio: ${JSON.stringify(e.c)}`); }
    await t.fim(`${motor}, formulário`); if (falhas === antes) console.log(`✓ ${motor}: o formulário e os cookies`);
  }
  await nav.close();
}
servidor.close(); console.log(falhas ? `\n${falhas} falha(s).` : '\nTudo certo.'); process.exit(falhas ? 1 : 0);
