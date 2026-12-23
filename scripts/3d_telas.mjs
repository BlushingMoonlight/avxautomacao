// Teste de tela do 3D dos aparelhos (DEC-239), no Chromium e, se houver, no WebKit (o motor do Safari):
//   node scripts/3d_telas.mjs [--saida=pasta]   (padrão: ./telas-3d, no .gitignore; precisa do Playwright)
// O do Início (um aparelho por parada) é o scripts/inicio_telas.mjs. O que confere, em 390, 820 e 1024 px:
//   - no simulador, nada de 3D até o toque; o toque vira 3D no mesmo lugar e do mesmo tamanho, outro toque volta;
//     o AVX-Suporte Retrátil tem imagem, 3D e quantidade, como os outros (DEC-247);
//   - com uma regra de segurança (CSP) que só deixa o 'self' no script (sem eval, sem WebAssembly, sem Worker, sem
//     blob), o 3D abre igual; e nada é pedido fora do site pelo 3D.
// As capturas ficam na pasta de saída.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { console.log('Falta o Playwright (npm install --no-save playwright).'); process.exit(1); }
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const saida = path.resolve((process.argv.find(a => a.startsWith('--saida=')) || '--saida=telas-3d').slice(8));
fs.mkdirSync(saida, { recursive: true });
// A regra de segurança do teste: o 3D precisa só disto (o 'unsafe-inline' é dos scripts que a página já tem).
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self' https:; worker-src 'none'; object-src 'none'";
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const servidor = http.createServer((q, r) => {
  let f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]));
  if (f.startsWith(raiz) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream', 'content-security-policy': CSP }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(ok => servidor.on('listening', ok));
const BASE = `http://127.0.0.1:${servidor.address().port}`;
let falhas = 0; const falha = m => { falhas++; console.log('✗ ' + m); };
const LARGURAS = [[390, 844], [820, 1180], [1024, 768]];
const motores = [['chromium', pw.chromium], ['webkit', pw.webkit]];
for (const [nomeMotor, tipo] of motores) {
  let browser;
  try { browser = await tipo.launch(nomeMotor === 'chromium' && process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); }
  catch { console.log(`(sem ${nomeMotor} nesta máquina; pulei)`); continue; }
  for (const [w, h] of LARGURAS) {
    for (const reduzido of [false, true]) {
      if (reduzido && w !== 390) continue;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, reducedMotion: reduzido ? 'reduce' : 'no-preference', hasTouch: w < 1024 });
      // O aviso de cookies fica de fora: o consentimento já vem gravado (recusado, para o Analytics nem carregar).
      await ctx.addInitScript(() => { try { localStorage.setItem('avxConsent', 'denied'); } catch (e) {} });
      // A conversa do site pergunta sozinha se está no ar (DEC-249): o teste responde "desligado" e nunca chama o servidor de verdade.
      await ctx.route('**/webhook/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"codigo":"desligado"}',
        headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST' } }));
      const page = await ctx.newPage();
      const erros = [], pedidos = [];
      page.on('pageerror', e => erros.push(e.message));
      // No WebKit, a captura do Playwright põe um <style> na página, que a CSP da página recusa: esse aviso é do teste
      // (ignorado só no WebKit).
      page.on('console', m => { if (m.type() === 'error' && /3d|three|WebGL|Content Security/i.test(m.text()) && !(nomeMotor === 'webkit' && /Refused to apply a stylesheet/.test(m.text()))) erros.push(m.text()); });
      page.on('request', q => pedidos.push(q.url()));
      const rot = `${nomeMotor} ${w}px${reduzido ? ' (menos movimento)' : ''}`;
      // ---------- o simulador ----------
      await page.goto(BASE + '/catalogo.html'); await page.waitForLoadState('load');
      if (await page.locator('.avx3d-mini').count() !== 34) falha(`${rot}: o simulador não tem as 34 imagens`);
      if (await page.locator('#card-avx-suporte-retratil [data-acao]').count() !== 2) falha(`${rot}: o AVX-Suporte Retrátil está sem a quantidade, diferente dos outros (DEC-247)`);
      if (pedidos.some(u => /motor\.js|three\./.test(u))) falha(`${rot}: o simulador baixou o 3D antes do toque`);
      const mini = page.locator('.avx3d-mini[data-avx3d="avx-touchpad-3"]');
      await mini.scrollIntoViewIfNeeded();
      const antes = await mini.boundingBox();
      await mini.click();
      try { await page.waitForFunction(() => document.querySelector('.avx3d-mini[data-avx3d="avx-touchpad-3"]').classList.contains('avx3d--pronto'), null, { timeout: 20000 }); }
      catch { falha(`${rot}: o toque na imagem não virou 3D`); }
      const depois = await mini.boundingBox();
      if (Math.abs(antes.width - depois.width) > 0.5 || Math.abs(antes.y - depois.y) > 0.5) falha(`${rot}: o 3D não ficou no mesmo lugar e do mesmo tamanho da imagem`);
      if (await mini.getAttribute('aria-pressed') !== 'true') falha(`${rot}: a imagem aberta não diz que está em 3D`);
      await page.keyboard.press('ArrowLeft').catch(() => {});
      await mini.locator('..').screenshot({ path: path.join(saida, `${nomeMotor}-${w}${reduzido ? '-reduzido' : ''}-simulador-3d.png`) });
      await mini.click();
      await page.waitForTimeout(100);
      if (await mini.getAttribute('aria-pressed') !== 'false' || await mini.locator('canvas').count()) falha(`${rot}: o segundo toque não voltou à imagem`);
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) falha(`${rot}: o simulador rola para o lado`);
      const fora = pedidos.filter(u => /assets\/3d/.test(u) && !u.startsWith(BASE));
      if (fora.length) falha(`${rot}: o 3D pediu algo fora do site: ${fora[0]}`);
      if (erros.length) falha(`${rot}: erro na página: ${erros[0]}`);
      console.log(`✓ ${rot}`);
      await ctx.close();
    }
  }
  await browser.close();
}
servidor.close();
if (falhas) { console.log(`${falhas} falha(s).`); process.exit(1); }
console.log('O 3D passou em tudo.');
