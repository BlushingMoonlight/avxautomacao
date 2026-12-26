// Teste da rolagem por parada do Início (DEC-266; assets/app/rolagem.js), com gestos de verdade, no Chromium e no WebKit:
//   node scripts/rolagem_telas.mjs [--motor=chromium|webkit]   (precisa do Playwright)
// O que confere: da abertura às residências e até a manhã, um gesto (a roda, o trackpad com inércia, um arrasto, três arrastos
// rápidos, uma tecla) avança uma parada só, que encaixa exata, para baixo e para cima; a duração; a manhã rola livre, sem voltar
// sozinha, e o formulário também; arrastar a faixa do aplicativo não muda de parada; Ctrl com a roda não anda; as âncoras e o
// "voltar"; "Reduzir movimento" encaixa sem animação; a letra ampliada e a janela baixa não prendem. Nada sai para a internet.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { console.log('Falta o Playwright (npm install --no-save playwright).'); process.exit(1); }
const arg = (process.argv.find(a => a.startsWith('--motor=')) || '').split('=')[1], raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.png': 'image/png' };
const servidor = http.createServer((q, r) => {
  let f = path.join(raiz, decodeURIComponent(q.url.split('?')[0])); if (f.startsWith(raiz) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(ok => servidor.on('listening', ok));
const BASE = `http://127.0.0.1:${servidor.address().port}/index.html`;
const ORDEM = ['exterior', 'entrada', 'living', 'cozinha', 'projetos', 'cinema', 'suite', 'banheiro', 'central', 'casa-viva', 'manha'];
let falhas = 0; const falha = m => { falhas++; console.log('✗ ' + m); };

for (const motor of arg ? [arg] : ['chromium', 'webkit']) {
  let nav; try { nav = await pw[motor].launch(); } catch { console.log(`(sem ${motor} nesta máquina; pulei)`); continue; }
  const abrir = async (l, a, { toque = false, menos = false, fim = '' } = {}) => {
    const ctx = await nav.newContext({ viewport: { width: l, height: a }, hasTouch: toque, isMobile: toque && motor === 'chromium', reducedMotion: menos ? 'reduce' : 'no-preference' });
    await ctx.addInitScript(() => { try { localStorage.setItem('avxConsent', 'denied'); } catch (e) {} }); await ctx.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort()); await ctx.route('**/3d/motor.js', r => r.abort());
    const p = await ctx.newPage(), erros = []; p.setDefaultTimeout(30000); p.on('pageerror', e => erros.push(e.message)); await p.goto(BASE + fim); await p.waitForFunction(() => window.avxCasa); await p.waitForTimeout(300);
    const cdp = motor === 'chromium' ? await ctx.newCDPSession(p) : null;
    // Onde está: o nome do ponto encaixado no alto da tela, ou "solto"
    const onde = () => p.evaluate(() => { const e = [...document.querySelectorAll('.parada, #projetos, .cobre.claro')].find(x => Math.abs(x.getBoundingClientRect().top) <= 1.5); return e ? e.dataset.parada || e.id || 'manha' : 'solto'; });
    const parar = async () => { let y = -1, n = 0; for (let i = 0; i < 120 && n < 7; i++) { const z = await p.evaluate(() => scrollY); n = z === y ? n + 1 : 0; y = z; await p.waitForTimeout(80); } await p.waitForTimeout(260); };
    // Um arrasto: no Chromium, o toque real do navegador; no WebKit, os mesmos eventos de toque, disparados na página
    const arrastar = async (dy, dx = 0, de = null, espera = true) => {
      const x0 = de ? de.x : l / 2, y0 = de ? de.y : dy > 0 ? a * .5 : a * .25, N = 6;
      // Sem esperar a resposta de cada evento: um arrasto de verdade dura uns 100 ms, e não o tempo da ida e volta do teste
      if (cdp) { const vai = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts }), v = [vai('touchStart', [{ x: x0, y: y0 }])]; for (let i = 1; i <= N; i++) { await new Promise(r => setTimeout(r, 14)); v.push(vai('touchMove', [{ x: x0 - dx * i / N, y: y0 - dy * i / N }])); } v.push(vai('touchEnd', [])); if (espera) await Promise.all(v); else v.forEach(x => x.catch(() => {})); }
      else await p.evaluate(async ([x0, y0, dx, dy, N]) => { const t = document.elementFromPoint(x0, y0), ev = (tipo, x, y) => { const e = new Event(tipo, { bubbles: true, cancelable: true }); Object.defineProperty(e, 'touches', { value: tipo === 'touchend' ? [] : [{ clientX: x, clientY: y }] }); t.dispatchEvent(e); return e.defaultPrevented; }; ev('touchstart', x0, y0); for (let i = 1; i <= N; i++) { ev('touchmove', x0 - dx * i / N, y0 - dy * i / N); await new Promise(r => setTimeout(r, 8)); } ev('touchend'); }, [x0, y0, dx, dy, N]);
    };
    // A inércia de um trackpad: uma rajada que cresce e some em cerca de 1,3 s
    const trackpad = async s => { const f = [4, 14, 40, 80, 110, 96, 84, 72, 62, 54, 46, 40, 34, 29, 25, 21, 18, 15, 13, 11, 9, 8, 7, 6, 5, 4, 4, 3, 3, 2, 2, 2, 1, 1, 1, 1, 1, 1]; const v = []; for (const x of f) { v.push(p.mouse.wheel(0, s * x)); await new Promise(r => setTimeout(r, 30)); } await Promise.all(v); };
    return { ctx, p, erros, cdp, onde, parar, arrastar, trackpad };
  };
  const percorrer = async (t, nome, gesto) => {
    for (const [s, lista] of [[1, ORDEM.slice(1)], [-1, [...ORDEM].reverse().slice(1)]]) for (const alvo of lista) {
      for (let n = 0; n < 4; n++) {   // uma seção mais alta que a tela (as residências no celular pequeno) se lê antes de passar
        await gesto(s); await t.parar(); const o = await t.onde(); if (o === alvo) break;
        const lendo = await t.p.evaluate(() => { const e = document.getElementById('projetos'), r = e.getBoundingClientRect(); return e.offsetHeight > innerHeight + 4 && r.top < 2 && r.bottom > innerHeight - 2; });
        if (!lendo || n === 3) { falha(`${motor}, ${nome}: ${s > 0 ? 'para baixo' : 'para cima'}, esperava ${alvo} e parou em ${o} (${await t.p.evaluate(() => scrollY)})`); return; }
      }
    }
  };
  const grupo = async (nome, f) => { const antes = falhas; try { if (!nav.isConnected()) nav = await pw[motor].launch(); await f(); } catch (e) { falha(`${motor}, ${nome}: ${e.message.split('\n')[0]}`); } if (falhas === antes) console.log(`✓ ${motor}: ${nome}`); };

  for (const [l, a] of [[1440, 900], [1180, 820], [1180, 746], [1366, 650]]) await grupo(`a roda, ${l} × ${a}: um clique dela, uma parada, exata, ida e volta`, async () => { const t = await abrir(l, a); await t.p.mouse.move(l * .4, a * .5); await percorrer(t, 'roda', s => t.p.mouse.wheel(0, s * 100)); if (t.erros.length) falha(t.erros[0]); await t.ctx.close(); });
  await grupo('o trackpad: a inércia não pula uma parada', async () => { const t = await abrir(1440, 900); await t.p.mouse.move(500, 450); await percorrer(t, 'trackpad', s => t.trackpad(s)); await t.ctx.close(); });
  await grupo('a roda sobre o aplicativo também anda; Ctrl com a roda, não', async () => { const t = await abrir(1440, 900); await t.p.mouse.move(1230, 500); await t.p.mouse.wheel(0, 100); await t.parar(); if (await t.onde() !== 'entrada') falha(`${motor}: a roda sobre o aplicativo parou em ${await t.onde()}`);
    const r = await t.p.evaluate(() => { const e = new WheelEvent('wheel', { deltaY: 100, ctrlKey: true, bubbles: true, cancelable: true }); document.body.dispatchEvent(e); return e.defaultPrevented; }); await t.parar(); if (r || await t.onde() !== 'entrada') falha(`${motor}: Ctrl com a roda foi capturado`); await t.ctx.close(); });
  for (const [l, a, forca, px] of [[384, 832, 'calmo', 60], [384, 732, 'forte', 260], [360, 640, 'calmo', 60], [360, 640, 'forte', 240], [820, 1180, 'forte', 420]]) await grupo(`o dedo, ${l} × ${a}, arrasto ${forca}: uma parada`, async () => { const t = await abrir(l, a, { toque: true }); if (!await t.p.evaluate(() => document.documentElement.classList.contains('por-parada'))) falha(`${motor} ${l} × ${a}: a rolagem por parada não ligou`); await percorrer(t, 'dedo', s => t.arrastar(s * px)); if (t.erros.length) falha(t.erros[0]); await t.ctx.close(); });
  await grupo('três arrastos rápidos: uma parada só', async () => { const t = await abrir(384, 832, { toque: true }); for (const alvo of ['entrada', 'living', 'cozinha']) { for (let i = 0; i < 3; i++) { await t.arrastar(160, 0, null, i === 2); await t.p.waitForTimeout(40); } await t.parar(); if (await t.onde() !== alvo) falha(`${motor}: três arrastos, esperava ${alvo} e parou em ${await t.onde()}`); } await t.ctx.close(); });
  await grupo('arrastar a faixa do aplicativo não muda de parada', async () => {
    const t = await abrir(384, 832, { toque: true }); await t.arrastar(160); await t.parar(); await t.arrastar(160); await t.parar(); await t.p.waitForTimeout(900); const b = await t.p.locator('.ctl--faixa').first().boundingBox();
    await t.arrastar(0, -Math.round(b.width / 2), { x: b.x + 12, y: b.y + 20 }); await t.parar(); if (await t.onde() !== 'living') falha(`${motor}: arrastar a faixa levou a ${await t.onde()}`);
    if (motor === 'chromium' && await t.p.evaluate(() => window.avxCasa.estado.living.cortina) < 30) falha(`${motor}: a faixa não mexeu na cortina (${await t.p.evaluate(() => window.avxCasa.estado.living.cortina)}%, faixa de ${Math.round(b.width)} px)`); await t.ctx.close(); });
  await grupo('o teclado: seta, Page Down e espaço', async () => { const t = await abrir(1440, 900); let i = 0; for (const k of ['ArrowDown', 'PageDown', 'Space', 'ArrowDown']) { await t.p.keyboard.press(k); await t.parar(); if (await t.onde() !== ORDEM[++i]) falha(`${motor}: ${k} parou em ${await t.onde()}`); } for (const k of ['ArrowUp', 'Shift+Space', 'PageUp']) { await t.p.keyboard.press(k); await t.parar(); if (await t.onde() !== ORDEM[--i]) falha(`${motor}: ${k} parou em ${await t.onde()}`); } await t.ctx.close(); });
  await grupo('a duração: 0,8 s, com folga para a máquina lenta', async () => { const t = await abrir(1440, 900); const ms = await t.p.evaluate(() => new Promise(ok => { const t0 = performance.now(); dispatchEvent(new WheelEvent('wheel', { deltaY: 100, cancelable: true })); const v = () => Math.abs(document.getElementById('entrada').getBoundingClientRect().top) < 1 ? ok(performance.now() - t0) : requestAnimationFrame(v); v(); })); if (ms < 700 || ms > 1600) falha(`${motor}: a parada levou ${Math.round(ms)} ms`); await t.ctx.close(); });
  for (const [l, a, toque] of [[1440, 900, false], [384, 832, true]]) await grupo(`a manhã rola livre, ${l} px`, async () => {
    const t = await abrir(l, a, { toque }); const y = await t.p.evaluate(() => { const m = document.querySelector('.cobre.claro'); scrollTo({ top: m.offsetTop, behavior: 'instant' }); return m.getBoundingClientRect().top + scrollY; }); await t.parar(); let antes = await t.p.evaluate(() => scrollY); if (Math.abs(antes - y) > 2) falha(`${motor} ${l}: não ficou no alto da manhã`); await t.p.mouse.move(l * .4, a * .5);
    for (let i = 0; i < 5; i++) { if (toque && motor === 'webkit') await t.p.evaluate(() => scrollBy({ top: 130, behavior: 'instant' })); else if (toque) await t.arrastar(130); else await t.p.mouse.wheel(0, 130); await t.parar(); const z = await t.p.evaluate(() => scrollY); if (z - antes < 60) falha(`${motor} ${l}: na manhã, a rolagem prendeu (${antes} → ${z})`); antes = z; }
    await t.p.evaluate(() => document.getElementById('cf-name').scrollIntoView({ block: 'center', behavior: 'instant' })); await t.parar(); antes = await t.p.evaluate(() => scrollY); await t.p.fill('#cf-name', 'Pessoa Teste'); await t.parar(); if (Math.abs(await t.p.evaluate(() => scrollY) - antes) > 60) falha(`${motor} ${l}: o formulário saiu do lugar ao escrever`);
    await t.p.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' })); await t.parar(); if (await t.p.evaluate(() => Math.abs(scrollY + innerHeight - document.documentElement.scrollHeight)) > 3) falha(`${motor} ${l}: não chega ao fim do rodapé`); await t.ctx.close(); });
  await grupo('as âncoras, o endereço com # e o "voltar"', async () => {
    const t = await abrir(1440, 900, { fim: '#arquitetos' }); await t.parar(); const perto = id => t.p.evaluate(i => { const y = document.getElementById(i).getBoundingClientRect().top; return y > -200 && y < innerHeight / 2; }, id); if (!await perto('arquitetos')) falha(`${motor}: o endereço com #arquitetos não chegou`);
    await t.p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await t.parar(); await t.p.locator('.abertura .acao').click(); await t.parar(); if (!await perto('contato')) falha(`${motor}: "Marcar a reunião" não levou ao formulário`);
    await t.p.goBack(); await t.parar(); if (await t.onde() === 'solto' && await t.p.evaluate(() => scrollY < document.querySelector('.cobre.claro').offsetTop)) falha(`${motor}: o "voltar" parou na metade`); await t.ctx.close(); });
  await grupo('o que para na metade assenta na parada mais perto', async () => { const t = await abrir(1440, 900); await t.p.evaluate(() => scrollTo({ top: innerHeight * 2.4, behavior: 'instant' })); await t.p.waitForTimeout(600); await t.parar(); if (await t.onde() !== 'living') falha(`${motor}: parou em ${await t.onde()}`); await t.ctx.close(); });
  await grupo('uma seção mais alta que a tela se lê em trechos, sem voltar sozinha nem pular', async () => {
    const t = await abrir(1440, 900); await t.p.mouse.move(500, 450); await t.p.evaluate(() => { document.getElementById('projetos').style.minHeight = '1700px'; scrollTo({ top: document.getElementById('projetos').offsetTop, behavior: 'instant' }); }); await t.parar(); const y = () => t.p.evaluate(() => scrollY - document.getElementById('projetos').offsetTop);
    for (const [dy, espera] of [[1, 765], [1, 800], [1, 'cinema'], [-1, 'projetos']]) { await t.p.mouse.wheel(0, dy * 100); await t.parar(); await t.p.waitForTimeout(500); if (typeof espera === 'number' ? Math.abs(await y() - espera) > 3 : await t.onde() !== espera) falha(`${motor}: seção alta: esperava ${espera}, ficou em ${await y()} (${await t.onde()})`); } await t.ctx.close(); });
  await grupo('girar a tela fica na mesma parada', async () => {
    const t = await abrir(820, 1180, { toque: true }); await t.p.evaluate(() => window.avxCasa.ir('suite')); await t.p.waitForTimeout(1500); await t.parar();
    for (const [l, a, ms] of [[1180, 820, 250], [820, 1180, 250], [1180, 820, 700], [820, 1180, 700], [1180, 820, 250], [820, 1180, 700], [1180, 746, 250]]) { await t.p.setViewportSize({ width: l, height: a }); await t.p.waitForTimeout(ms); const o = await t.onde(), c = await t.p.evaluate(() => window.avxCasa.atual()); if (o !== 'suite' || c !== 'suite') falha(`${motor}: ao girar para ${l} × ${a}, foi a ${o} (${c})`); }
    await t.p.setViewportSize({ width: 384, height: 832 }); await t.p.waitForTimeout(250); await t.p.setViewportSize({ width: 832, height: 384 }); await t.p.waitForTimeout(300); await t.p.setViewportSize({ width: 384, height: 832 }); await t.p.waitForTimeout(400); if (await t.onde() !== 'suite') falha(`${motor}: deitar e levantar o celular foi a ${await t.onde()}`); await t.ctx.close(); });
  await grupo('girar lendo ou preenchendo: continua no mesmo trecho', async () => {
    for (const [de, para] of [[[384, 740], [740, 384]], [[820, 1180], [1180, 820]], [[1180, 820], [820, 1180]]]) for (const alvo of ['#faq-r-005 summary', '#cf-email', '.passos li:nth-child(3) h3', '.site-rodape .rotulo']) {
      const t = await abrir(...de, { toque: true });
      await t.p.evaluate(s => { const e = document.querySelector(s); scrollTo({ top: e.getBoundingClientRect().top + scrollY - 200, behavior: 'instant' }); }, alvo);
      if (alvo === '#cf-email') await t.p.focus(alvo); await t.p.waitForTimeout(700);
      const onde = () => t.p.evaluate(s => [Math.round(document.querySelector(s).getBoundingClientRect().top), innerHeight], alvo), [antes] = await onde();
      for (const [l, a] of [para, de]) { await t.p.setViewportSize({ width: l, height: a }); await t.p.waitForTimeout(600); const [y, h] = await onde(); if (y < -10 || y > h - 20) falha(`${motor}, ${alvo}: ao girar para ${l} × ${a}, foi parar em ${y} px`); }
      const [depois] = await onde(); if (Math.abs(depois - antes) > 40) falha(`${motor}, ${alvo}: girar e voltar mudou o lugar de ${antes} para ${depois} px`);
      await t.ctx.close();
    } });
  await grupo('o segundo gesto do trackpad, com a inércia do primeiro ainda correndo', async () => {
    const t = await abrir(1440, 900); const r = await t.p.evaluate(async () => { const manda = d => window.dispatchEvent(new WheelEvent('wheel', { deltaY: d, cancelable: true })), dorme = ms => new Promise(ok => setTimeout(ok, ms)), topo = i => Math.abs(document.getElementById(i).getBoundingClientRect().top) < 2;
      for (const d of [4, 20, 60, 110, 90, 75, 62, 52]) { manda(d); await dorme(16); } let d = 48; while (!topo('entrada')) { manda(d = Math.max(3, d * .93)); await dorme(30); } for (let i = 0; i < 6; i++) { manda(d = Math.max(2, d * .93)); await dorme(30); } const parado = topo('entrada');
      for (const x of [5, 9, 15, 24, 40, 62, 50, 40, 32]) { manda(x); await dorme(16); } let y = 28; for (let i = 0; i < 60; i++) { manda(y = Math.max(1, y * .93)); await dorme(30); } return { parado, chegou: topo('living') }; });
    if (!r.parado || !r.chegou) falha(`${motor}: ${JSON.stringify(r)}`); await t.ctx.close(); });
  await grupo('o dedo é seguro desde o primeiro pixel, e só quando é da casa', async () => {
    const t = await abrir(384, 832, { toque: true }); const r = await t.p.evaluate(async () => { const vai = (alvo, passos, n = 1) => { const ev = (tipo, x, y) => { const e = new Event(tipo, { bubbles: true, cancelable: true }); Object.defineProperty(e, 'touches', { value: tipo === 'touchend' ? [] : Array.from({ length: n }, () => ({ clientX: x, clientY: y })) }); alvo.dispatchEvent(e); return e.defaultPrevented; }; ev('touchstart', 190, 400); const v = passos.map(([x, y]) => ev('touchmove', 190 + x, 400 + y)); ev('touchend'); return v; };
      const fala = document.querySelector('.abertura .fala__bloco'), r = { cima: vai(fala, [[0, -1], [0, -2]]), recarregar: vai(fala, [[0, 1], [0, 8]]), lado: vai(document.querySelector('.ctl--faixa'), [[-1, 0], [-9, 1]]), pinca: vai(fala, [[0, -1], [0, -9]], 2) }; scrollTo({ top: document.querySelector('.cobre.claro').offsetTop + 300, behavior: 'instant' }); await new Promise(ok => setTimeout(ok, 200)); r.manha = vai(document.querySelector('#como-funciona'), [[0, -1], [0, -9]]); return r; });
    if (!r.cima.every(Boolean) || [r.recarregar, r.lado, r.pinca, r.manha].flat().some(Boolean)) falha(`${motor}: ${JSON.stringify(r)}`); await t.ctx.close(); });
  await grupo('a barra do navegador no celular: ninguém perde o lugar', async () => {
    const t = await abrir(390, 745, { toque: true });
    for (const alvo of ['#contato input[type="email"]', '.faq-item']) {
      await t.p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), alvo); await t.p.waitForTimeout(700);
      const onde = () => t.p.evaluate(s => document.querySelector(s).getBoundingClientRect().top, alvo), de = await onde();
      for (const a of [664, 745]) { await t.p.setViewportSize({ width: 390, height: a }); await t.p.waitForTimeout(500); if (Math.abs(await onde() - de) > 60) falha(`${motor}, ${alvo}, ${a} px: a página pulou ${Math.round(await onde() - de)} px`); }
    }
    await t.ctx.close(); });
  await grupo('a letra a 150% e a 200% no celular: tudo se lê', async () => {
    // Desde a DEC-268 a fala é curta: a 150% ela cabe, com ou sem o encaixe; a 200%, se não couber, a página solta. Cortada, nunca
    const t = await abrir(384, 732, { toque: true });
    for (const letra of ['150%', '200%']) {
      await t.p.evaluate(x => { document.documentElement.style.fontSize = x; }, letra); await t.p.waitForTimeout(500);
      const cortado = await t.p.evaluate(() => [...document.querySelectorAll('.parada')].filter(e => { const p = e.getBoundingClientRect(), b = e.querySelector('.fala__bloco').getBoundingClientRect(), h = e.querySelector('h1')?.getBoundingClientRect(); return b.top < p.top + 48 || b.bottom > p.bottom + 2 || (h && h.bottom > b.top + 6); }).map(e => e.id));
      if (cortado.length) falha(`${motor}: letra a ${letra}: cortado em ${cortado}`);
    }
    // Solta, a barra do navegador não leva a pessoa de volta ao alto
    await t.p.evaluate(() => scrollTo({ top: 1000, behavior: 'instant' })); await t.p.waitForTimeout(700); await t.p.setViewportSize({ width: 384, height: 660 }); await t.p.waitForTimeout(500); const y = await t.p.evaluate(() => scrollY); if (Math.abs(y - 1000) > 80) falha(`${motor}: letra a 200%, a barra levou a pessoa a ${y}`);
    await t.ctx.close(); });
  await grupo('Reduzir movimento: encaixa sem animação', async () => { const t = await abrir(1440, 900, { menos: true }); await t.p.mouse.move(500, 450); const ms = await t.p.evaluate(() => { dispatchEvent(new WheelEvent('wheel', { deltaY: 100, cancelable: true })); return Math.abs(document.getElementById('entrada').getBoundingClientRect().top); }); if (ms > 1.5) falha(`${motor}: com menos movimento, não encaixou na hora (${ms})`); await t.ctx.close(); });
  await grupo('a janela baixa e a letra ampliada não prendem', async () => {
    const t = await abrir(1180, 460); const r = await t.p.evaluate(() => ({ preso: document.documentElement.classList.contains('por-parada'), cabe: [...document.querySelectorAll('.parada')].every(e => e.offsetHeight <= innerHeight + 4) })); if (r.preso !== r.cabe) falha(`${motor}: janela baixa: ${JSON.stringify(r)}`);
    await t.p.setViewportSize({ width: 1180, height: 820 }); await t.p.evaluate(() => { document.documentElement.style.fontSize = '32px'; dispatchEvent(new Event('resize')); }); await t.p.waitForFunction(() => !document.documentElement.classList.contains('por-parada'), null, { timeout: 5000 }).catch(() => {}); const z = await t.p.evaluate(() => ({ preso: document.documentElement.classList.contains('por-parada'), cabe: [...document.querySelectorAll('.parada')].every(e => e.offsetHeight <= innerHeight + 4 && e.querySelector('.fala__bloco').getBoundingClientRect().height <= e.offsetHeight) })); if (z.preso && !z.cabe) falha(`${motor}: letra ampliada: ${JSON.stringify(z)}`); await t.ctx.close(); });
  await nav.close();
}
servidor.close(); console.log(falhas ? `\n${falhas} falha(s).` : '\nTudo certo.'); process.exit(falhas ? 1 : 0);
