// Gera as imagens fixas do 3D dos aparelhos (DEC-239), do mesmo modelo que o site mostra em 3D (assets/3d/modelos.js),
// no mesmo ângulo em que o 3D começa: assim, quando o 3D chega, nada muda de lugar.
//   - assets/3d/imagens/<aparelho>.webp: a miniatura do simulador (144 px, para 72 px na tela);
//   - assets/3d/imagens/grande/<aparelho>.webp: o aparelho de cada categoria do Início e os do material de vendas (560 px).
// As imagens ficam no repositório. Mudou um modelo, rode de novo e mande as imagens no mesmo PR:
//   node scripts/3d_imagens.mjs [--so=avx-pro-server]   (sem o --so, todas; precisa do Playwright: npm install --no-save playwright; usa o Chromium)
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.log('Falta o Playwright (npm install --no-save playwright).'); process.exit(1); }

const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// O aparelho de cada categoria do Início (docs/fluxo/inicio.md, seção 3)
export const CATEGORIAS = ['avx-pro-server', 'avx-touchpad-4', 'avx-socket-2', 'avx-ht', 'avx-curtain', 'avx-ip', 'avx-mmwave'];
// Os outros aparelhos que aparecem maiores nos PDFs do material de vendas (DEC-264)
export const MATERIAL = ['avx-rgbw', 'avx-dimmer', 'avx-plus-1', 'avx-pro-4', 'avx-socket-touchpad-1', 'avx-usb-a-c', 'avx-ethernet', 'avx-rm', 'avx-2pm', 'avx-door', 'avx-flood', 'avx-gas', 'avx-motion', 'avx-siren', 'avx-smoke'];
const PAGINA = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><link rel="stylesheet" href="/assets/fontes/fontes.css">
<style>body{margin:0;background:transparent}#p{position:relative;width:200px;height:200px}</style></head><body><div id="p"></div>
<script type="module">
import { criarMotor, APARELHOS } from '/assets/3d/motor.js';
const m = await criarMotor();
window.gerar = (id, px) => {
  const p = document.getElementById('p'); p.style.width = p.style.height = (px / Math.min(2, devicePixelRatio)) + 'px';
  const v = m.visor(p, id, { gestos: false });
  m.desenharAgora(v);
  const url = v.c2d.toDataURL('image/webp', px > 200 ? 0.74 : 0.76);
  m.remover(v);
  return url;
};
window.lista = Object.keys(APARELHOS);
window.pronto = true;
</script></body></html>`;
const TIPOS = { '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const servidor = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/__gerar.html') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(PAGINA); }
  const f = path.join(raiz, u);
  if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(ok => servidor.on('listening', ok));
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const page = await browser.newPage({ deviceScaleFactor: 2 });
page.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
page.on('pageerror', e => console.log('erro:', e.message));
await page.goto(`http://127.0.0.1:${servidor.address().port}/__gerar.html`);
await page.waitForFunction(() => window.pronto === true, null, { timeout: 30000 });
const salvar = (arq, url) => { fs.mkdirSync(path.dirname(arq), { recursive: true }); fs.writeFileSync(arq, Buffer.from(url.split(',')[1], 'base64')); };
const so = (process.argv.find((a) => a.startsWith('--so=')) || '').slice(5);
let total = 0;
for (const id of (await page.evaluate(() => window.lista)).filter((i) => !so || i === so)) {
  const url = await page.evaluate(([i, px]) => window.gerar(i, px), [id, 144]);
  if (!url.startsWith('data:image/webp')) throw new Error('o navegador não gerou WebP');
  salvar(path.join(raiz, 'assets/3d/imagens', id + '.webp'), url); total++;
}
for (const id of [...CATEGORIAS, ...MATERIAL].filter((i) => !so || i === so)) { salvar(path.join(raiz, 'assets/3d/imagens/grande', id + '.webp'), await page.evaluate(([i, px]) => window.gerar(i, px), [id, 560])); total++; }
console.log(`${total} imagens gravadas em assets/3d/imagens/.`);
await browser.close(); servidor.close();
