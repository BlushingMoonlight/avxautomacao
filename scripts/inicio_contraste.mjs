// O contraste do texto sobre as imagens da casa do Início (DEC-265), medido na tela, no Chromium:
//   node scripts/inicio_contraste.mjs [--lista] [--larguras=1024,1080]   (precisa do Playwright)
// Em 390, 820, 1024, 1080, 1180, 1440 e 1920 px, em cada parada, com todas as luzes no máximo e todas apagadas (no living, com a cortina
// aberta e fechada): esconde o texto, fotografa o que está atrás de cada linha dele e compara a cor do texto com o
// ponto mais desfavorável (o 1% mais claro). O mínimo é 4,5:1 em todo texto, também no grande. Nada sai para a internet.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { console.log('Falta o Playwright (npm install --no-save playwright).'); process.exit(1); }
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), MINIMO = 4.5, lista = process.argv.includes('--lista'), so = (process.argv.find(a => a.startsWith('--larguras=')) || '').split('=')[1]?.split(',').map(Number);
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.png': 'image/png' };
const servidor = http.createServer((q, r) => {
  let f = path.join(raiz, decodeURIComponent(q.url.split('?')[0])); if (f.startsWith(raiz) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(ok => servidor.on('listening', ok));
const BASE = `http://127.0.0.1:${servidor.address().port}`, nav = await pw.chromium.launch(), leitor = await (await nav.newContext()).newPage();
let falhas = 0; const pior = {};
for (const [l, h] of [[390, 844], [820, 1180], [1024, 768], [1080, 810], [1180, 820], [1440, 900], [1920, 1080]].filter(x => !so || so.includes(x[0]))) {
  const ctx = await nav.newContext({ viewport: { width: l, height: h } }); await ctx.addInitScript(() => { try { localStorage.setItem('avxConsent', 'denied'); } catch (e) {} });
  await ctx.route(u => !u.href.startsWith(BASE), r => r.abort()); await ctx.route('**/3d/motor.js', r => r.abort());
  const p = await ctx.newPage(); await p.goto(BASE + '/index.html'); await p.waitForFunction(() => window.avxCasa);
  // O CSS do teste entra pela folha da própria página, que a regra de segurança deixa
  await p.evaluate(() => { const f = [...document.styleSheets].find(x => /inicio\.css/.test(x.href || '')); for (const r of ['.quadro, .quadro .cena, .quadro img { transition: none !important; }', '.sem-texto .fala *, .sem-texto .site-topo * { color: transparent !important; text-decoration-color: transparent !important; border-color: transparent !important; }', '.sem-texto .marca, .sem-texto .peca__giro { opacity: 0 !important; }']) f.insertRule(r, f.cssRules.length); });
  for (const id of await p.$$eval('[data-parada]', x => x.map(e => e.dataset.parada))) {
    await p.evaluate(i => { const s = document.querySelector(`[data-parada="${i}"]`), r = s.getBoundingClientRect(), sobra = r.height - innerHeight; scrollTo({ top: r.top + scrollY + (i === 'exterior' ? 0 : sobra / 2), behavior: 'instant' }); }, id);
    await p.waitForFunction(i => window.avxCasa.atual() === i, id); await p.waitForTimeout(950);
    await p.waitForFunction(i => [...document.querySelectorAll(`.quadro[data-cena="${i}"] img`)].every(x => x.complete && x.naturalWidth), id);
    await p.evaluate(i => Promise.all([...document.querySelectorAll(`.quadro[data-cena="${i}"] img`)].map(x => x.decode())), id);
    const textos = await p.evaluate(i => {
      const r = [], cor = e => getComputedStyle(e).color.match(/[\d.]+/g).map(Number);
      for (const e of document.querySelectorAll(`[data-parada="${i}"] :is(h1, h2, .hora > *, .texto-cena, .elo, .peca p, .peca b, .ilustrativa), .site-topo :is(.site-logo, .site-menu a, .site-topo__acao, summary)`)) {
        const f = document.createRange(); f.selectNodeContents(e.querySelector('.sr') ? e.lastChild : e); if (!e.offsetWidth || getComputedStyle(e).visibility === 'hidden') continue;
        for (const c of f.getClientRects()) if (c.width > 4 && c.height > 4 && c.top >= 0 && c.bottom <= innerHeight) r.push({ x: c.left, y: c.top, w: c.width, h: c.height, cor: cor(e), t: e.textContent.trim().slice(0, 28) });
      }
      return r;
    }, id);
    for (const [estado, v, cortina] of [['luz no máximo', 1, 1], ['luz apagada', 0, 1], ...(id === 'living' ? [['cortina aberta, luz no máximo', 1, 0], ['cortina aberta, luz apagada', 0, 0]] : [])]) {
      await p.evaluate(([i, v, c]) => { document.documentElement.classList.add('sem-texto'); for (const x of document.querySelectorAll(`.quadro[data-cena="${i}"] [data-camada]`)) { const n = x.dataset.camada; x.style.setProperty('--v', n === 'living-fechada' ? c : n === 'living-sanca' ? (c ? 0 : v) : n === 'living-fechada-sanca' ? (c ? v : 0) : v); } }, [id, v, cortina]);
      // A foto só vale quando a tela para de mudar: duas seguidas iguais (a imagem grande demora a pintar)
      let foto = '', antes; do { antes = foto; await p.waitForTimeout(150); foto = (await p.screenshot({ type: 'png' })).toString('base64'); } while (foto !== antes);
      const razoes = await leitor.evaluate(async ([foto, textos]) => {
        const im = new Image(); im.src = 'data:image/png;base64,' + foto; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
        const lin = x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4, lum = (r, v, b) => .2126 * lin(r) + .7152 * lin(v) + .0722 * lin(b);
        return textos.map(t => { const d = g.getImageData(Math.max(0, t.x | 0), t.y | 0, Math.max(1, t.w | 0), Math.max(1, t.h | 0)).data, u = []; for (let k = 0; k < d.length; k += 4) u.push(lum(d[k], d[k + 1], d[k + 2])); u.sort((a, b) => a - b); const L = lum(...t.cor); const f = u[Math.floor(u.length * .99)]; return (Math.max(L, f) + .05) / (Math.min(L, f) + .05); });
      }, [foto, textos]);
      razoes.forEach((r, k) => { const c = `${l} px, ${id}`; if (!pior[c] || r < pior[c].r) pior[c] = { r, t: textos[k].t, estado }; if (r < MINIMO) { falhas++; console.log(`✗ ${c}, ${estado}: "${textos[k].t}" tem ${r.toFixed(2)}:1`); } });
    }
    await p.evaluate(() => document.documentElement.classList.remove('sem-texto'));
  }
  await ctx.close();
}
await nav.close(); servidor.close();
if (lista) for (const [c, x] of Object.entries(pior)) console.log(`${c}: o pior é ${x.r.toFixed(2)}:1 ("${x.t}", ${x.estado})`);
const m = Object.entries(pior).sort((a, b) => a[1].r - b[1].r)[0];
console.log(falhas ? `${falhas} texto(s) abaixo de ${MINIMO}:1.` : `Contraste sobre a casa: tudo acima de ${MINIMO}:1 (o menor, ${m[1].r.toFixed(2)}:1, em ${m[0]}).`); process.exit(falhas ? 1 : 0);
