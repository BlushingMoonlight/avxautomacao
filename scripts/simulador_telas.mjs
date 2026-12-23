// Teste de tela do simulador (catalogo.html; DEC-258), no Chromium, sem nada sair para a internet:
//   node scripts/simulador_telas.mjs [--saida=pasta]   (precisa do Playwright: npm install --no-save playwright)
// O que confere, em 390, 820 e 1280 px:
//   - a linha do aparelho no celular: o nome numa linha só, a altura contida e nada saindo da tela;
//   - trocar de ambiente pela barra do fim, sem subir a página, e o "Criar outro ambiente" que leva ao campo;
//   - as categorias num toque; as frases da exclusão e do recomeço no singular e no plural;
//   - o pedido: o projeto pequeno vai inteiro; o grande vai compacto, abaixo do limite do formulário, com todos os
//     ambientes e as quantidades; e, no pior caso, com os totais, que batem com o projeto.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { console.log('Falta o Playwright (npm install --no-save playwright).'); process.exit(1); }
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// A captura é só para olhar, não é conferência: o Chromium da CI às vezes recusa uma ("Unable to capture screenshot"),
// então tenta de novo, até 3 vezes; se continuar, o teste cai.
const captura = async (alvo, o) => { for (let i = 1; ; i++) { try { return await alvo.screenshot(o); } catch (e) { if (i === 3 || !/Unable to capture screenshot/.test(e.message)) throw e; await new Promise(ok => setTimeout(ok, 500 * i)); } } };
const saida = (process.argv.find(a => a.startsWith('--saida=')) || '').slice(8);
if (saida) fs.mkdirSync(saida, { recursive: true });
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp' };
const servidor = http.createServer((q, r) => {
  const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(ok => servidor.on('listening', ok));
const BASE = `http://127.0.0.1:${servidor.address().port}`;
let falhas = 0; const falha = m => { falhas++; console.log('✗ ' + m); }; const ok = m => console.log('✓ ' + m);
const browser = await pw.chromium.launch();
async function pagina(largura) {
  const ctx = await browser.newContext({ viewport: { width: largura, height: largura < 500 ? 844 : largura < 1000 ? 1180 : 800 }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { try { localStorage.setItem('avxConsent', 'denied'); } catch (e) {} });
  const page = await ctx.newPage(); page.on('pageerror', e => falha(`${largura}: erro na página: ${e.message}`));
  await page.route(u => !u.href.startsWith(BASE), r => r.abort());
  await page.goto(BASE + '/catalogo.html', { waitUntil: 'load' });
  return { ctx, page, foto: async n => { if (saida) await captura(page, { path: path.join(saida, `simulador-${n}-${largura}.png`) }); } };
}

for (const l of [390, 820, 1280]) {
  const antes = falhas, { ctx, page, foto } = await pagina(l);
  await foto('comeco');
  const criar = async nome => { await page.fill('#new-room-input', nome); await page.click('#create-room-btn'); };
  await criar('Sala'); await criar('Quarto');
  const m = await page.evaluate(() => ({
    lado: document.documentElement.scrollWidth - innerWidth,
    alta: Math.max(...[...document.querySelectorAll('.sim-item')].map(x => x.offsetHeight)),
    quebrados: [...document.querySelectorAll('.sim-item__nome')].filter(x => x.getClientRects()[0].height > 1.6 * parseFloat(getComputedStyle(x).lineHeight)).map(x => x.textContent),
    pequenos: [...document.querySelectorAll('.sim-atalhos a, .sim-quantidade button, #sim-trocar, .sim-atual button')].filter(x => x.offsetHeight < 44).length }));
  if (m.lado > 0) falha(`${l}: a página rola para o lado`);
  if (m.alta > 225) falha(`${l}: uma linha de aparelho com ${m.alta} px de altura`);
  if (m.quebrados.length) falha(`${l}: nome de aparelho quebrado em duas linhas: ${m.quebrados.join(', ')}`);
  if (m.pequenos) falha(`${l}: ${m.pequenos} alvo(s) com menos de 44 px`);
  // As categorias num toque, e a troca de ambiente no meio da lista
  await page.click('.sim-atalhos a[href="#categoria-6"]'); await page.waitForTimeout(200);
  if (!(await page.locator('#categoria-6 .rotulo').first().evaluate(x => { const t = x.getBoundingClientRect().top; return t >= document.querySelector('.site-topo').getBoundingClientRect().bottom && t < innerHeight / 2; }))) falha(`${l}: o atalho da categoria não chegou nela`);
  await page.click('#card-avx-ip [data-acao="somar"]');
  const y = await page.evaluate(() => scrollY);
  await page.selectOption('#sim-trocar', { label: 'Sala' });
  if (Math.abs(await page.evaluate(() => scrollY) - y) > 2) falha(`${l}: trocar de ambiente mexeu na rolagem`);
  if (await page.locator('#card-avx-ip [data-qtd]').textContent() !== '0') falha(`${l}: a quantidade não é a do ambiente escolhido`);
  await page.click('#card-avx-ip [data-acao="somar"]'); await foto('lista');
  if (l < 704) { const b = await page.locator('#budget-float').boundingBox(); if (b.height > 150) falha(`${l}: a barra do fim com ${b.height} px`); }
  await page.selectOption('#sim-trocar', 'novo');
  if (!(await page.evaluate(() => document.activeElement.id === 'new-room-input' && document.getElementById('sim-trocar').value === '=Sala'))) falha(`${l}: "Criar outro ambiente" não levou ao campo`);
  await foto('ambientes');
  // As frases
  await page.click('#sim-excluir'); if (await page.locator('#sim-confirmar-texto').textContent() !== 'O aparelho deste ambiente sai do projeto.') falha(`${l}: a frase da exclusão no singular`);
  await page.click('#sim-confirmar-nao'); await page.click('#card-avx-dimmer [data-acao="somar"]'); await page.click('#sim-excluir');
  if (await page.locator('#sim-confirmar-texto').textContent() !== 'Os 2 aparelhos deste ambiente saem do projeto.') falha(`${l}: a frase da exclusão no plural`);
  await page.click('#sim-confirmar-nao'); await page.click('#open-budget-btn'); await foto('resumo');
  if (await page.locator('#sim-grande').isVisible()) falha(`${l}: o aviso de projeto grande num projeto pequeno`);
  await Promise.all([page.waitForURL(/index\.html#contato$/), page.click('#proposal-btn')]);
  const msg = await page.inputValue('#cf-message');
  if (!/SALA\n {3}1x AVX-IP \(Módulo de Áudio IP\)/.test(msg)) falha(`${l}: o projeto pequeno não foi inteiro: ${msg}`);
  if (falhas === antes) ok(`o caminho do simulador, ${l} px`);
  await ctx.close();
}

// O pedido grande: o texto que chega ao formulário, contra o projeto guardado
// (o jeito em que cada projeto tem de ir: "um a um", com os aparelhos de cada ambiente, ou "totais", quando nem o compacto cabe)
const LINHA = 34;
for (const [nome, salas, tipos, qtd, jeito] of [['10 ambientes com 8 aparelhos', 10, 8, 3, 'um a um'], ['8 ambientes com 21 aparelhos', 8, 21, 2, 'um a um'], ['8 ambientes com a linha inteira', 8, LINHA, 2, 'totais'], ['60 ambientes de nome longo com a linha inteira', 60, LINHA, 999, 'totais']]) {
  const antes = falhas, { ctx, page } = await pagina(390);
  const nomes = await page.evaluate(([salas, tipos, qtd]) => {
    const todos = [...document.querySelectorAll('.sim-item')].map(x => x.dataset.id), ids = todos.slice(0, tipos), o = {};
    if (ids.length < tipos) return null;
    for (let i = 1; i <= salas; i++) { const n = salas > 20 ? `Quarto de hóspedes número ${i}`.slice(0, 30) : `Ambiente ${i}`; o[n] = {}; ids.forEach(p => { o[n][p] = qtd; }); }
    localStorage.setItem('avxBudgetData', JSON.stringify(o)); return Object.keys(o);
  }, [salas, tipos, qtd]);
  if (!nomes || (tipos === LINHA && await page.locator('.sim-item').count() !== LINHA)) { falha(`${nome}: a linha não tem ${LINHA} aparelhos; acerte o LINHA do teste`); await ctx.close(); continue; }
  await page.goto(BASE + '/catalogo.html#resumo'); await page.reload();
  if (!(await page.locator('#sim-grande').isVisible())) falha(`${nome}: sem o aviso`);
  await Promise.all([page.waitForURL(/index\.html#contato$/), page.click('#proposal-btn')]);
  const msg = await page.inputValue('#cf-message');
  if (msg.length > 2700) falha(`${nome}: ${msg.length} letras, sem folga para as 3.000`);
  if (!msg.endsWith('Gerado pelo Simulador AVX')) falha(`${nome}: a mensagem sem o fim`);
  const foi = /APARELHOS POR AMBIENTE/.test(msg) ? 'totais' : 'um a um';
  if (foi !== jeito) falha(`${nome}: foi por "${foi}", e devia ir por "${jeito}"`);
  if (/AVX-/.test(msg)) falha(`${nome}: o "AVX-" repetido no resumo compacto`);
  if (foi === 'totais') {
    const linhas = [...msg.split('APARELHOS, NO PROJETO TODO')[0].matchAll(/^.+: (\d+)$/gm)], resto = msg.match(/E mais ([\d.]+) ambientes?, com ([\d.]+) aparelhos?/);
    const num = t => Number(t.replace(/\./g, '')), soma = linhas.reduce((a, m) => a + num(m[1]), 0) + (resto ? num(resto[2]) : 0);
    if (linhas.length + (resto ? num(resto[1]) : 0) !== salas || soma !== salas * tipos * qtd) falha(`${nome}: os totais não batem (${linhas.length} linhas, ${soma})`);
    if ((msg.split('NO PROJETO TODO')[1].match(new RegExp(`${salas * qtd}x `, 'g')) || []).length !== tipos) falha(`${nome}: faltam aparelhos no total`);
  } else {
    for (const s of nomes) if (!msg.includes(s.toUpperCase() + ': ')) falha(`${nome}: faltou o ambiente ${s}`);
    if ((msg.match(new RegExp(`\\b${qtd}x `, 'g')) || []).length !== salas * tipos) falha(`${nome}: faltaram aparelhos`);
  }
  if (falhas === antes) ok(`${nome}: ${msg.length} letras, ${jeito === 'totais' ? 'com os totais por ambiente e por aparelho' : 'com os aparelhos de cada ambiente'}`);
  await ctx.close();
}
await browser.close(); servidor.close();
console.log(falhas ? `${falhas} problema(s) no simulador.` : 'Simulador: tudo certo.');
process.exit(falhas ? 1 : 0);
