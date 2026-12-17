// Teste de tela do mordomo da demonstração do app (a seção "A casa viva" do Início; DEC-239, DEC-242), no Chromium:
//   node scripts/mordomo_telas.mjs   (precisa do Playwright: npm install --no-save playwright)
// O que confere:
//   - com o endereço do workflow 98 vazio (o assets/chat/chat.js como está), o mordomo responde pelo intérprete local,
//     como antes, e nada é pedido ao n8n;
//   - com o endereço preenchido (só no teste, trocado no chat.js que o navegador recebe) e um servidor falso no lugar
//     do 98: o pedido vai com o cabeçalho x-avx-origem, o modo "mordomo", a versão da Política do chat.js e o retrato
//     da casa que o 98 aceita; a fala aparece como texto e a casa muda pelas ações da lista fechada (o resto é
//     ignorado); a segunda mensagem leva o id da conversa;
//   - com "desligado", com erro (503) e sem rede, volta o intérprete local, sem aviso de quebra; depois do "desligado",
//     nada mais é pedido ao 98 nesta aba.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { console.log('Falta o Playwright (npm install --no-save playwright).'); process.exit(1); }
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const N8N = 'https://ml-n8nwithpostgres-002353-187-127-49-110.sslip.io';
const FALSO = N8N + '/webhook/teste-do-mordomo';
const CHAT = fs.readFileSync(path.join(raiz, 'assets/chat/chat.js'), 'utf8');
const POLITICA = CHAT.match(/const POLITICA = '([^']*)';/)[1];
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json' };
const servidor = http.createServer((q, r) => {
  let f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]));
  if (f.startsWith(raiz) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(ok => servidor.on('listening', ok));
const BASE = `http://127.0.0.1:${servidor.address().port}`;
let falhas = 0; const falha = m => { falhas++; console.log('✗ ' + m); }; const ok = m => console.log('✓ ' + m);

// O que o 98 aceita no contexto do mordomo (o nó "Conferir o pedido" do workflow 98 da Maria)
const chave = v => typeof v === 'string' && /^[a-z0-9_]{1,30}$/.test(v) && !/[0-9]{3}/.test(v);
const faixa = (v, a, z) => Number.isInteger(v) && v >= a && v <= z;
function contextoAceito(c) {
  if (!c || typeof c !== 'object' || Object.keys(c).some(k => !['hora', 'comodos', 'cenas'].includes(k))) return false;
  if (c.hora != null && !/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(c.hora)) return false;
  if (!Array.isArray(c.comodos) || c.comodos.length > 20 || !Array.isArray(c.cenas) || c.cenas.length > 20 || !c.cenas.every(chave)) return false;
  for (const x of c.comodos) {
    if (!chave(x.id) || Object.keys(x).some(k => !['id', 'luz', 'cortina', 'clima', 'musica'].includes(k))) return false;
    if (x.luz != null && !faixa(x.luz, 0, 100)) return false;
    if (x.cortina != null && !faixa(x.cortina, 0, 100)) return false;
    if (x.clima != null && x.clima !== 'desligado' && !faixa(x.clima, 18, 28)) return false;
    if (x.musica != null && x.musica !== 'desligado' && !faixa(x.musica, 0, 100)) return false;
  }
  return new TextEncoder().encode(JSON.stringify(c)).length <= 4096;
}

let browser;
try { browser = await pw.chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); }
catch (e) { console.log('Sem o Chromium nesta máquina: ' + e.message); process.exit(1); }

// Abre o Início com o chat.js como está (endereco vazio) ou com o endereço trocado pelo do servidor falso.
async function abrir(endereco, responder) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const erros = [], pedidos = [];
  page.on('pageerror', e => erros.push(e.message));
  // Nada sai para a internet no teste: o Google e o resto caem aqui
  await page.route(u => !u.href.startsWith(BASE) && !u.href.startsWith(N8N), r => r.abort());
  if (endereco) await page.route(BASE + '/assets/chat/chat.js', r => r.fulfill({ contentType: 'text/javascript', body: CHAT.replace("const ENDERECO = '';", `const ENDERECO = '${endereco}';`) }));
  await page.route(N8N + '/**', async r => {
    const q = r.request();
    pedidos.push({ url: q.url(), cab: q.headers(), corpo: JSON.parse(q.postData() || '{}') });
    const resposta = responder ? responder(pedidos[pedidos.length - 1], pedidos.length) : { status: 404, corpo: {} };
    if (resposta === 'sem-rede') return r.abort('internetdisconnected');
    await r.fulfill({ status: resposta.status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(resposta.corpo) });
  });
  await page.goto(BASE + '/index.html'); await page.waitForLoadState('load');
  await page.evaluate(() => document.querySelector('[data-app-avx]').scrollIntoView({ block: 'center' }));
  await page.waitForFunction(() => window.avxApp && window.avxApp.estado, null, { timeout: 20000 });
  const falar = async texto => {
    const antes = await page.locator('.app-avx__msg--mordomo:not(.app-avx__msg--digitando)').count();
    await page.evaluate(t => window.avxApp.enviar(t), texto);
    await page.waitForFunction(n => document.querySelectorAll('.app-avx__msg--mordomo:not(.app-avx__msg--digitando)').length > n && !document.querySelector('.app-avx__msg--digitando'), antes, { timeout: 25000 });
    return page.locator('.app-avx__msg--mordomo:not(.app-avx__msg--digitando)').last().evaluate(m => m.firstChild ? m.firstChild.textContent : '');
  };
  const sala = id => page.evaluate(i => JSON.parse(JSON.stringify(window.avxApp.estado.salas[i])), id);
  return { ctx, page, erros, pedidos, falar, sala };
}

const LOCAL_CINEMA = 'Sala de TV pronta para o filme: luz baixa, cortinas fechadas e ar em 22 °C.';
const LOCAL_APAGA = 'Pronto, apaguei: living.';

// ---------- 1. O endereço vazio: o intérprete local, como antes, e nada ao n8n ----------
{
  const t = await abrir('', null);
  const f1 = await t.falar('cinema'); if (f1 !== LOCAL_CINEMA) falha(`vazio: a fala do "cinema" mudou: "${f1}"`);
  const cena = await t.page.evaluate(() => window.avxApp.estado.cena.id); if (cena !== 'cinema') falha(`vazio: a cena não virou cinema (${cena})`);
  const f2 = await t.falar('apaga a sala'); if (f2 !== LOCAL_APAGA) falha(`vazio: a fala do "apaga a sala" mudou: "${f2}"`);
  if ((await t.sala('living')).luz !== 0) falha('vazio: a luz do living não apagou');
  if (t.pedidos.length) falha(`vazio: ${t.pedidos.length} pedido(s) ao n8n com o endereço vazio`);
  if (t.erros.length) falha('vazio: erro na página: ' + t.erros.join(' | '));
  if (!falhas) ok('endereço vazio: o intérprete local, sem pedido ao n8n');
  await t.ctx.close();
}

// ---------- 2. O servidor falso responde { conversa, fala, acoes }: a casa reage ----------
{
  const antes = falhas;
  const ID = '0b6c1f8e-3a2d-4c5e-9f10-1234567890ab';
  const t = await abrir(FALSO, (p, n) => ({ status: 200, corpo: {
    conversa: ID,
    fala: n === 1 ? 'Deixei a cozinha em 40% e fechei as cortinas do lounge. <b>ok</b>' : 'Boa noite.',
    acoes: n === 1
      ? [{ tipo: 'luz', comodo: 'cozinha', valor: 40 }, { tipo: 'cortina', comodo: 'lounge', valor: 0 }, { tipo: 'clima', comodo: 'master', valor: 'desligado' },
         { tipo: 'porta', comodo: 'hall', valor: 'abrir' }, { tipo: 'luz', comodo: 'garagem', valor: 50 }, { tipo: 'luz', comodo: 'tv', valor: 400 }]
      : [{ tipo: 'cena', valor: 'boa_noite' }]
  } }));
  const f1 = await t.falar('deixa a cozinha mais clara e fecha a sala');
  if (f1 !== 'Deixei a cozinha em 40% e fechei as cortinas do lounge. <b>ok</b>') falha(`servidor: a fala não entrou como texto: "${f1}"`);
  if (await t.page.locator('.app-avx__conversa b').count()) falha('servidor: a fala virou HTML');
  if ((await t.sala('cozinha')).luz !== 40) falha('servidor: a luz da cozinha não foi a 40%');
  if ((await t.sala('lounge')).cortina !== 0) falha('servidor: a cortina do lounge não fechou');
  if ((await t.sala('master')).clima.ligado !== false) falha('servidor: o ar da suíte master não desligou');
  if ((await t.sala('tv')).luz === 400) falha('servidor: aplicou uma luz fora da faixa');
  const p = t.pedidos[0];
  if (!p) falha('servidor: nenhum pedido ao 98');
  else {
    if (p.url !== FALSO) falha(`servidor: o pedido foi a ${p.url}`);
    if (p.cab['x-avx-origem'] !== 'avx-site-2026') falha('servidor: falta o cabeçalho x-avx-origem: avx-site-2026');
    if (p.corpo.modo !== 'mordomo') falha('servidor: o modo não é "mordomo"');
    if (p.corpo.politica_versao !== POLITICA) falha(`servidor: a versão da Política (${p.corpo.politica_versao}) não é a do chat.js (${POLITICA})`);
    if ('conversa' in p.corpo) falha('servidor: a primeira mensagem já levou um id de conversa');
    if (Object.keys(p.corpo).some(k => !['conversa', 'mensagem', 'modo', 'contexto', 'politica_versao'].includes(k))) falha('servidor: o corpo leva um campo que o 98 não conhece');
    if (!contextoAceito(p.corpo.contexto)) falha('servidor: o retrato da casa não passa na conferência do 98: ' + JSON.stringify(p.corpo.contexto));
    if (!p.corpo.contexto.cenas.includes('boa_noite')) falha('servidor: a cena "boa-noite" não foi como a chave "boa_noite"');
  }
  await t.falar('boa noite');
  if (t.pedidos[1] && t.pedidos[1].corpo.conversa !== ID) falha('servidor: a segunda mensagem não levou o id da conversa');
  if ((await t.page.evaluate(() => window.avxApp.estado.cena.id)) !== 'boa-noite') falha('servidor: a cena "boa_noite" do 98 não virou a "boa-noite" da casa');
  const guardado = await t.page.evaluate(() => ({ s: sessionStorage.getItem('avxMordomo'), l: Object.keys(localStorage).filter(k => /mordomo/i.test(k)).length, c: document.cookie }));
  if (!guardado.s || !guardado.s.includes(ID)) falha('servidor: a conversa não ficou na aba (sessionStorage)');
  if (guardado.l || /mordomo/i.test(guardado.c)) falha('servidor: a conversa saiu da aba (localStorage ou cookie)');
  if (t.erros.length) falha('servidor: erro na página: ' + t.erros.join(' | '));
  if (falhas === antes) ok('servidor falso: a fala como texto, a casa reage só à lista fechada, o id da conversa na aba');
  await t.ctx.close();
}

// ---------- 3. "desligado", erro e sem rede: volta o local ----------
for (const [nome, resposta] of [['desligado', { status: 200, corpo: { codigo: 'desligado' } }], ['erro 503', { status: 503, corpo: { codigo: 'indisponivel' } }], ['sem rede', 'sem-rede']]) {
  const antes = falhas;
  const t = await abrir(FALSO, () => resposta);
  const f1 = await t.falar('cinema'); if (f1 !== LOCAL_CINEMA) falha(`${nome}: não voltou ao local: "${f1}"`);
  if ((await t.page.evaluate(() => window.avxApp.estado.cena.id)) !== 'cinema') falha(`${nome}: a casa não reagiu pelo local`);
  if (t.pedidos.length !== 1) falha(`${nome}: ${t.pedidos.length} pedidos na primeira mensagem`);
  const f2 = await t.falar('apaga a sala'); if (f2 !== LOCAL_APAGA) falha(`${nome}: a segunda fala não é a do local: "${f2}"`);
  if (nome === 'desligado' && t.pedidos.length !== 1) falha('desligado: pediu ao 98 de novo depois do "desligado"');
  if (nome !== 'desligado' && t.pedidos.length !== 2) falha(`${nome}: depois do erro, a mensagem seguinte não tentou o 98 de novo`);
  if (t.erros.length) falha(`${nome}: erro na página: ` + t.erros.join(' | '));
  if (falhas === antes) ok(`${nome}: volta o intérprete local, sem quebra`);
  await t.ctx.close();
}

await browser.close(); servidor.close();
console.log(falhas ? `\n${falhas} falha(s).` : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
