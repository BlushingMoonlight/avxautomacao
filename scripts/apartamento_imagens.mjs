// Gera as imagens fixas do apartamento da demonstração (a seção "A casa viva" do Início; DEC-252), do mesmo modelo que o
// site mostra em 3D (assets/app/apartamento.js) e no mesmo ângulo: assets/app/imagens/{dia,cheguei,cinema,boa-noite}.webp.
// Elas valem até o 3D chegar e quando ele não abre. Mudou o apartamento, uma cena ou a luz: rode de novo e mande no PR.
//   node scripts/apartamento_imagens.mjs   (precisa do Playwright: npm install --no-save playwright; usa o Chromium)
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.log('Falta o Playwright (npm install --no-save playwright).'); process.exit(1); }
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const TIPOS = { '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const PAGINA = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><link rel="stylesheet" href="/assets/design/tokens.css"><link rel="stylesheet" href="/assets/app/app.css">
<style>.app-avx{display:block!important}.app-gemeo{width:960px;height:720px}.app-celular,.app-barra{display:none!important}</style></head><body><div class="app-avx" data-app-avx></div>
<script type="module" src="/assets/3d/avx3d.js"></script>
<script type="module">import { iniciarApp } from '/assets/app/app.js'; const a = iniciarApp(document.querySelector('[data-app-avx]')); const g = await a.noAr3D; window.gerar = (c) => { if (c !== 'dia') a.cena(c); g.agora(); return g.quadro(); }; window.pronto = !!g;</script></body></html>`;
const servidor = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/__gerar.html') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(PAGINA); }
  const f = path.join(raiz, u);
  if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(ok => servidor.on('listening', ok));
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const page = await browser.newPage({ viewport: { width: 1000, height: 760 }, reducedMotion: 'reduce' });
page.setDefaultTimeout(240000); page.on('pageerror', e => console.log('erro:', e.message));
await page.goto(`http://127.0.0.1:${servidor.address().port}/__gerar.html`);
await page.waitForFunction(() => window.pronto === true);
const pasta = path.join(raiz, 'assets/app/imagens'); fs.mkdirSync(pasta, { recursive: true });
for (const c of ['dia', 'cheguei', 'cinema', 'boa-noite']) {
  const url = await page.evaluate(x => window.gerar(x), c); if (!url.startsWith('data:image/webp')) throw new Error('o navegador não gerou WebP');
  const b = Buffer.from(url.split(',')[1], 'base64'); fs.writeFileSync(path.join(pasta, c + '.webp'), b); console.log(`${c}.webp, ${Math.round(b.length / 1024)} KB`);
}
await browser.close(); servidor.close();
