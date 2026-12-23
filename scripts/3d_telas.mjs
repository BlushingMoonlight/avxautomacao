// Teste de tela do 3D dos aparelhos (DEC-239), no Chromium e, se houver, no WebKit (o motor do Safari):
//   node scripts/3d_telas.mjs [--saida=pasta]   (padrão: ./telas-3d, no .gitignore; precisa do Playwright)
// O que confere, em 390, 820 e 1024 px:
//   - antes de a seção chegar perto, nenhum arquivo de 3D é baixado (só as imagens fixas, sem pular nada: CLS zero);
//   - no Início, a central do princípio se monta com a rolagem (em peças antes, montada no meio da tela, desfaz ao
//     voltar; as frases acendem conforme as peças encaixam) e, com menos movimento, fica montada direto;
//   - no Início, as sete categorias viram 3D ao chegar perto; o seletor da Iluminação troca de 1 a 4 teclas;
//     os botões têm 44 px; nada rola para o lado;
//   - no simulador, nada de 3D até o toque; o toque vira 3D no mesmo lugar e do mesmo tamanho, outro toque volta;
//     o AVX-Suporte Retrátil tem imagem, 3D e quantidade, como os outros (DEC-247);
//   - com menos movimento, nada gira sozinho;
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
      await ctx.route('**/webhook/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"estado":"desligado"}',
        headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST' } }));
      const page = await ctx.newPage();
      const erros = [], pedidos = [];
      page.on('pageerror', e => erros.push(e.message));
      // No WebKit, a captura do Playwright põe um <style> na página, que a CSP da página recusa: esse aviso é do teste
      // (ignorado só no WebKit).
      page.on('console', m => { if (m.type() === 'error' && /3d|three|WebGL|Content Security/i.test(m.text()) && !(nomeMotor === 'webkit' && /Refused to apply a stylesheet/.test(m.text()))) erros.push(m.text()); });
      page.on('request', q => pedidos.push(q.url()));
      const rot = `${nomeMotor} ${w}px${reduzido ? ' (menos movimento)' : ''}`;
      // ---------- o Início ----------
      await page.goto(BASE + '/index.html'); await page.waitForLoadState('load');
      // Na abertura em 390 px (o celular, onde a seção fica abaixo da dobra), nada de 3D pode ser baixado.
      if (w === 390 && pedidos.some(u => /motor\.js|three\./.test(u))) falha(`${rot}: o Início baixou o 3D na abertura, antes de a seção chegar perto`);
      // ---------- a central que se monta com a rolagem ----------
      const montar = page.locator('[data-avx3d-montar]');
      const rolarPalco = (frac) => page.evaluate((f) => { const r = document.querySelector('[data-avx3d-montar] .avx3d__palco').getBoundingClientRect(); scrollBy({ top: r.top - innerHeight * f, behavior: 'instant' }); }, frac);
      // o trilho: a fração 0 é o palco acabando de prender na tela; a 1, o fim do percurso dele
      const noTrilho = (f) => page.evaluate((f) => { const l = document.querySelector('[data-avx3d-montar]'), p = l.querySelector('.avx3d__palco'), a = l.getBoundingClientRect(), b = p.getBoundingClientRect(); scrollBy({ top: a.top - (parseFloat(getComputedStyle(p).top) || (innerHeight - b.height) / 2) + (a.height - b.height) * f, behavior: 'instant' }); }, f);
      // espera a montagem alcançar a rolagem: o quadro que se vê é o do ponto em que a página está
      const parou = async () => { await page.waitForTimeout(200); await page.waitForFunction(() => { const l = document.querySelector('[data-avx3d-montar]'); return l.querySelector('.avx3d__palco').dataset.quadro === l.dataset.progresso; }, null, { timeout: 60000 }).catch(() => falha(`${rot}: a montagem não alcançou a rolagem em 60 s`)); };
      await rolarPalco(0.95);
      try { await page.waitForFunction(() => document.querySelector('[data-avx3d-montar] .avx3d__palco').classList.contains('avx3d--pronto'), null, { timeout: 20000 }); }
      catch { falha(`${rot}: a central do princípio não virou 3D`); }
      await page.waitForTimeout(150);
      const estado = async () => page.evaluate(() => ({ m: document.querySelector('[data-avx3d-montar]').dataset.montagem, apagadas: document.querySelectorAll('.site-frase--apagada').length }));
      const emPecas = await estado();
      if (reduzido && (emPecas.m !== 'montada' || emPecas.apagadas)) falha(`${rot}: com menos movimento, a central não ficou montada direto (${JSON.stringify(emPecas)})`);
      if (!reduzido && (emPecas.m !== 'montando' || emPecas.apagadas !== 3)) falha(`${rot}: antes da rolagem, a central não está em peças com as frases apagadas (${JSON.stringify(emPecas)})`);
      // a montagem em cinco pontos: o quadro muda a cada um, o palco fica inteiro na tela, e a volta mostra o mesmo que a ida
      if (!reduzido) {
        const quadros = [], alturas = [];
        // o quadro reduzido a 48 × 48: a comparação não depende da nitidez, que o motor baixa na máquina lenta
        const amostra = () => montar.locator('canvas').evaluate((c) => { const r = document.createElement('canvas'); r.width = r.height = 48; const g = r.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, 48, 48); return { px: [...g.getImageData(0, 0, 48, 48).data], larg: c.width }; });
        const longe = (a, b) => a.px.reduce((s, v, i) => s + Math.abs(v - b.px[i]), 0) / a.px.length;
        for (const f of [0, 25, 50, 75, 100]) { await noTrilho(f / 100 * 0.9); alturas.push(await page.evaluate(() => scrollY)); await parou(); quadros.push(await amostra());
          const caixa = await montar.locator('.avx3d__palco').boundingBox(); if (caixa.y < 0 || caixa.y + caixa.height > h + 1) falha(`${rot}: em ${f}% da montagem, o palco não está inteiro na tela`);
          await page.screenshot({ path: path.join(saida, `${nomeMotor}-${w}-montagem-${f}.png`) }); }
        if (quadros.some((q, i) => i && longe(q, quadros[i - 1]) < 8)) falha(`${rot}: a montagem não muda com a rolagem`);
        await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), alturas[2]); await parou();
        const volta = await amostra(), d = longe(volta, quadros[2]);
        console.log(`  ${rot}: a volta difere ${d.toFixed(2)} da ida (nitidez ${quadros[2].larg} e ${volta.larg} px)`);
        if (d > 5) falha(`${rot}: a volta não mostra o mesmo que a ida`);
      }
      await noTrilho(1);
      await parou();
      const montada = await estado();
      if (montada.m !== 'montada' || montada.apagadas) falha(`${rot}: no fim do trilho, a central não montou (${JSON.stringify(montada)})`);
      await page.locator('.site-principio').screenshot({ path: path.join(saida, `${nomeMotor}-${w}${reduzido ? '-reduzido' : ''}-inicio-central-montada.png`) });
      if (!reduzido) {
        await rolarPalco(0.95); await page.waitForTimeout(200);
        if ((await estado()).m !== 'montando') falha(`${rot}: voltar a rolagem não desfez a montagem`);
      }
      await page.evaluate(() => { window.__cls = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: false }); }).catch(() => {});
      await page.locator('#linha').scrollIntoViewIfNeeded();
      try { await page.waitForFunction(() => document.querySelectorAll('#linha .avx3d__palco.avx3d--pronto').length === 7, null, { timeout: 20000 }); }
      catch { falha(`${rot}: as sete categorias não viraram 3D (${await page.locator('#linha .avx3d--pronto').count()} de 7)`); }
      const cls = await page.evaluate(() => window.__cls || 0);
      if (cls > 0.01) falha(`${rot}: a página pulou quando o 3D chegou (CLS ${cls.toFixed(3)})`);
      const pequenos = await page.$$eval('.avx3d__botao', bs => bs.filter(b => b.getBoundingClientRect().height < 44 || b.getBoundingClientRect().width < 44).length);
      if (pequenos) falha(`${rot}: ${pequenos} botões do 3D com menos de 44 px`);
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) falha(`${rot}: o Início rola para o lado`);
      const ilum = page.locator('.avx3d--teclas');
      // a central (sticky) fica acima da Iluminação: rola a Iluminação para o meio da tela, longe do palco e do aviso
      await ilum.evaluate(el => { const r = el.getBoundingClientRect(); scrollBy({ top: r.top + r.height / 2 - innerHeight / 2, behavior: 'instant' }); });
      await page.waitForTimeout(200);
      await ilum.locator('button[aria-label="2 teclas"]').click({ timeout: 10000 });
      if ((await ilum.locator('.avx3d__palco').getAttribute('aria-label')).indexOf('AVX-Touchpad 2') !== 0) falha(`${rot}: o seletor de teclas não trocou o aparelho`);
      // espera o aparelho novo carregar e desenhar o primeiro quadro antes de comparar
      try { await page.waitForFunction(() => { const p = document.querySelector('.avx3d--teclas .avx3d__palco'); return p && p.classList.contains('avx3d--pronto') && p.querySelector('canvas'); }, null, { timeout: 20000 }); } catch { falha(`${rot}: o aparelho novo não carregou`); }
      await page.waitForTimeout(800);
      // o giro sozinho: com menos movimento, o quadro não muda sem toque
      const quadro = () => ilum.locator('canvas').evaluate(c => c.toDataURL().length + ':' + c.toDataURL().slice(-200));
      const a = await quadro(); let b = a;
      // sem placa de vídeo, os aparelhos na tela se revezam (um por quadro): espera a vez deste, até 6 s
      for (let t = 0; t < 10 && a === b; t++) { await page.waitForTimeout(600); b = await quadro(); if (reduzido) break; }
      if (reduzido && a !== b) falha(`${rot}: com menos movimento, o aparelho girou sozinho`);
      if (!reduzido && a === b) falha(`${rot}: o aparelho não gira (nem sozinho)`);
      await page.waitForTimeout(150);
      await ilum.screenshot({ path: path.join(saida, `${nomeMotor}-${w}${reduzido ? '-reduzido' : ''}-inicio-iluminacao.png`) });
      await page.locator('#linha .avx3d').first().scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(saida, `${nomeMotor}-${w}${reduzido ? '-reduzido' : ''}-inicio-categorias.png`) });
      // ---------- o simulador ----------
      pedidos.length = 0;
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
