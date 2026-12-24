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
        if (lendo && motor === 'webkit' && nome === 'dedo') await t.p.evaluate(d => scrollBy({ top: d, behavior: 'instant' }), s * 200);   // o toque disparado na página não rola sozinho
        if (!lendo || n === 3) { falha(`${motor}, ${nome}: ${s > 0 ? 'para baixo' : 'para cima'}, esperava ${alvo} e parou em ${o} (${await t.p.evaluate(() => scrollY)})`); return; }
      }
    }
  };
  const grupo = async (nome, f) => { const antes = falhas; try { if (!nav.isConnected()) nav = await pw[motor].launch(); await f(); } catch (e) { falha(`${motor}, ${nome}: ${e.message.split('\n')[0]}`); } if (falhas === antes) console.log(`✓ ${motor}: ${nome}`); };

  for (const [l, a] of [[1440, 900], [1180, 820]]) await grupo(`a roda, ${l} px: um clique dela, uma parada, exata, ida e volta`, async () => { const t = await abrir(l, a); await t.p.mouse.move(l * .4, a * .5); await percorrer(t, 'roda', s => t.p.mouse.wheel(0, s * 100)); if (t.erros.length) falha(t.erros[0]); await t.ctx.close(); });
  await grupo('o trackpad: a inércia não pula uma parada', async () => { const t = await abrir(1440, 900); await t.p.mouse.move(500, 450); await percorrer(t, 'trackpad', s => t.trackpad(s)); await t.ctx.close(); });
  await grupo('a roda sobre o aplicativo também anda; Ctrl com a roda, não', async () => { const t = await abrir(1440, 900); await t.p.mouse.move(1230, 500); await t.p.mouse.wheel(0, 100); await t.parar(); if (await t.onde() !== 'entrada') falha(`${motor}: a roda sobre o aplicativo parou em ${await t.onde()}`);
    const r = await t.p.evaluate(() => { const e = new WheelEvent('wheel', { deltaY: 100, ctrlKey: true, bubbles: true, cancelable: true }); document.body.dispatchEvent(e); return e.defaultPrevented; }); await t.parar(); if (r || await t.onde() !== 'entrada') falha(`${motor}: Ctrl com a roda foi capturado`); await t.ctx.close(); });
  for (const [l, a] of [[384, 832], [820, 1180]]) await grupo(`o dedo, ${l} px: um arrasto, uma parada`, async () => { const t = await abrir(l, a, { toque: true }); await percorrer(t, 'dedo', s => t.arrastar(s * 160)); if (t.erros.length) falha(t.erros[0]); await t.ctx.close(); });
  await grupo('três arrastos rápidos: uma parada só', async () => { const t = await abrir(384, 832, { toque: true }); for (const alvo of ['entrada', 'living', 'cozinha']) { for (let i = 0; i < 3; i++) { await t.arrastar(160, 0, null, i === 2); await t.p.waitForTimeout(40); } await t.parar(); if (await t.onde() !== alvo) falha(`${motor}: três arrastos, esperava ${alvo} e parou em ${await t.onde()}`); } await t.ctx.close(); });
  await grupo('arrastar a faixa do aplicativo não muda de parada', async () => {
    const t = await abrir(384, 832, { toque: true }); await t.arrastar(160); await t.parar(); await t.arrastar(160); await t.parar(); await t.p.waitForTimeout(900); const b = await t.p.locator('.ctl--faixa').first().boundingBox();
    await t.arrastar(0, -60, { x: b.x + 12, y: b.y + 20 }); await t.parar(); if (await t.onde() !== 'living') falha(`${motor}: arrastar a faixa levou a ${await t.onde()}`);
    if (motor === 'chromium' && await t.p.evaluate(() => window.avxCasa.estado.living.cortina) < 30) falha(`${motor}: a faixa não mexeu na cortina`); await t.ctx.close(); });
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
  await grupo('Reduzir movimento: encaixa sem animação', async () => { const t = await abrir(1440, 900, { menos: true }); await t.p.mouse.move(500, 450); const ms = await t.p.evaluate(() => { dispatchEvent(new WheelEvent('wheel', { deltaY: 100, cancelable: true })); return Math.abs(document.getElementById('entrada').getBoundingClientRect().top); }); if (ms > 1.5) falha(`${motor}: com menos movimento, não encaixou na hora (${ms})`); await t.ctx.close(); });
  await grupo('a janela baixa e a letra ampliada não prendem', async () => {
    const t = await abrir(1180, 460); const r = await t.p.evaluate(() => ({ preso: document.documentElement.classList.contains('por-parada'), cabe: [...document.querySelectorAll('.parada')].every(e => e.offsetHeight <= innerHeight + 4) })); if (r.preso !== r.cabe) falha(`${motor}: janela baixa: ${JSON.stringify(r)}`);
    await t.p.setViewportSize({ width: 1180, height: 820 }); await t.p.evaluate(() => { document.documentElement.style.fontSize = '32px'; dispatchEvent(new Event('resize')); }); await t.p.waitForTimeout(200); const z = await t.p.evaluate(() => ({ preso: document.documentElement.classList.contains('por-parada'), cabe: [...document.querySelectorAll('.parada')].every(e => e.offsetHeight <= innerHeight + 4 && e.querySelector('.fala__bloco').getBoundingClientRect().height <= e.offsetHeight) })); if (z.preso && !z.cabe) falha(`${motor}: letra ampliada: ${JSON.stringify(z)}`); await t.ctx.close(); });
  await nav.close();
}
servidor.close(); console.log(falhas ? `\n${falhas} falha(s).` : '\nTudo certo.'); process.exit(falhas ? 1 : 0);
