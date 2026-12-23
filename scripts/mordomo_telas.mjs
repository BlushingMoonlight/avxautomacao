// Teste de tela do mordomo da demonstração do app (a seção "A casa viva" do Início; DEC-239, DEC-242), no Chromium:
//   node scripts/mordomo_telas.mjs [--saida=pasta]   (precisa do Playwright: npm install --no-save playwright)
// O que confere:
//   - com o endereço do workflow 98 vazio (trocado no chat.js que o navegador recebe), o mordomo responde pelo intérprete local,
//     como antes, e nada é pedido ao n8n;
//   - com o endereço preenchido (só no teste, trocado no chat.js que o navegador recebe) e um servidor falso no lugar
//     do 98: o pedido vai com o cabeçalho x-avx-origem, o modo "mordomo", a versão da Política do chat.js e o retrato
//     da casa que o 98 aceita; a fala aparece como texto e a casa muda pelas ações da lista fechada (o resto é
//     ignorado); a segunda mensagem leva o id da conversa;
//   - com "desligado", com erro (503) e sem rede, volta o intérprete local, sem aviso de quebra; depois do "desligado",
//     nada mais é pedido ao 98 nesta aba;
//   - uma conversa só (DEC-243): o chat do site e o mordomo levam o mesmo id, guardado na mesma chave da aba (avxChat),
//     sem a chave antiga do mordomo, e o mordomo não apaga as mensagens do chat;
//   - o volume da música (DEC-243): o número que o 98 manda vira o volume (e deixa tocando), o 0 para; o intérprete
//     local entende "volume 70" e "abaixa a música".
//   - a casa em 3D e o app no celular, em 390, 820 e 1280 px (DEC-257): o toque no cômodo, a cena, os alvos de 44 px, nada
//     cortado, a rolagem da página sobre o 3D, as faixas e a conversa, e a imagem no lugar do 3D quando ele não abre.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { console.log('Falta o Playwright (npm install --no-save playwright).'); process.exit(1); }
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// A captura é só para olhar, não é conferência: o Chromium da CI às vezes recusa uma ("Unable to capture screenshot"),
// então tenta de novo, até 3 vezes; se continuar, o teste cai.
const captura = async (alvo, o) => { for (let i = 1; ; i++) { try { return await alvo.screenshot(o); } catch (e) { if (i === 3 || !/Unable to capture screenshot/.test(e.message)) throw e; await new Promise(ok => setTimeout(ok, 500 * i)); } } };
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

// O que o 98 responde quando o site pergunta o que está no ar (DEC-249, DEC-251)
let ESTADO = { codigo: 'ligado', mordomo: true };
let browser;
try { browser = await pw.chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); }
catch (e) { console.log('Sem o Chromium nesta máquina: ' + e.message); process.exit(1); }

// Abre o Início com o chat.js como está (endereco vazio) ou com o endereço trocado pelo do servidor falso.
// Sem o 3D (o arquivo dele não chega): estes casos conferem também que o app inteiro funciona só com a imagem da casa.
async function abrir(endereco, responder) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { try { localStorage.setItem('avxConsent', 'denied'); } catch (e) {} });
  const page = await ctx.newPage();
  const erros = [], pedidos = [];
  page.on('pageerror', e => erros.push(e.message));
  // Nada sai para a internet no teste: o Google e o resto caem aqui
  await page.route(u => !u.href.startsWith(BASE) && !u.href.startsWith(N8N), r => r.abort());
  await page.route(BASE + '/assets/chat/chat.js', r => r.fulfill({ contentType: 'text/javascript', body: CHAT.replace(/const ENDERECO = '[^']*';/, `const ENDERECO = '${endereco}';`) }));
  await page.route(BASE + '/assets/3d/avx3d.js', r => r.abort());
  await page.route(N8N + '/**', async r => {
    const q = r.request();
    // A pergunta do chat, se a conversa está no ar (DEC-249), fica fora da conta dos pedidos do mordomo
    if (JSON.parse(q.postData() || '{}').modo === 'estado') return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(ESTADO) });
    pedidos.push({ url: q.url(), cab: q.headers(), corpo: JSON.parse(q.postData() || '{}') });
    const resposta = responder ? responder(pedidos[pedidos.length - 1], pedidos.length) : { status: 404, corpo: {} };
    if (resposta === 'sem-rede') return r.abort('internetdisconnected');
    await r.fulfill({ status: resposta.status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(resposta.corpo) });
  });
  await page.goto(BASE + '/index.html'); await page.waitForLoadState('load');
  await page.evaluate(() => document.querySelector('[data-app-avx]').scrollIntoView({ block: 'center' }));
  await page.waitForFunction(() => window.avxApp && window.avxApp.estado, null, { timeout: 20000 });
  if (endereco && ESTADO.codigo === 'ligado') await page.waitForSelector('#chat-entrada', { state: 'attached' });
  const falar = async texto => {
    const antes = await page.locator('.app-avx__msg--mordomo:not(.app-avx__msg--digitando)').count();
    await page.evaluate(t => window.avxApp.enviar(t), texto);
    await page.waitForFunction(n => document.querySelectorAll('.app-avx__msg--mordomo:not(.app-avx__msg--digitando)').length > n && !document.querySelector('.app-avx__msg--digitando'), antes, { timeout: 25000 });
    return page.locator('.app-avx__msg--mordomo:not(.app-avx__msg--digitando)').last().evaluate(m => m.firstChild ? m.firstChild.textContent : '');
  };
  const sala = id => page.evaluate(i => JSON.parse(JSON.stringify(window.avxApp.estado.salas[i])), id);
  return { ctx, page, erros, pedidos, falar, sala };
}

const LOCAL_CINEMA = 'Sala pronta para o filme: luz baixa, cortinas fechadas, TV ligada e ar em 22 °C.';
const LOCAL_APAGA = 'Pronto, apaguei: sala.';

// ---------- 1. O endereço vazio: o intérprete local, como antes, e nada ao n8n ----------
{
  const t = await abrir('', null);
  const f1 = await t.falar('cinema'); if (f1 !== LOCAL_CINEMA) falha(`vazio: a fala do "cinema" mudou: "${f1}"`);
  const cena = await t.page.evaluate(() => window.avxApp.estado.cena.id); if (cena !== 'cinema') falha(`vazio: a cena não virou cinema (${cena})`);
  const f2 = await t.falar('apaga a sala'); if (f2 !== LOCAL_APAGA) falha(`vazio: a fala do "apaga a sala" mudou: "${f2}"`);
  if ((await t.sala('sala')).luz !== 0) falha('vazio: a luz da sala não apagou');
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
    fala: n === 1 ? 'Deixei a cozinha em 40% e fechei as cortinas do quarto. <b>ok</b>' : 'Boa noite.',
    acoes: n === 1
      ? [{ tipo: 'luz', comodo: 'cozinha', valor: 40 }, { tipo: 'cortina', comodo: 'quarto', valor: 0 }, { tipo: 'clima', comodo: 'suite', valor: 'desligado' },
         { tipo: 'porta', comodo: 'hall', valor: 'abrir' }, { tipo: 'luz', comodo: 'garagem', valor: 50 }, { tipo: 'luz', comodo: 'suite', valor: 400 }]
      : [{ tipo: 'cena', valor: 'boa_noite' }]
  } }));
  const f1 = await t.falar('deixa a cozinha mais clara e fecha o quarto');
  if (f1 !== 'Deixei a cozinha em 40% e fechei as cortinas do quarto. <b>ok</b>') falha(`servidor: a fala não entrou como texto: "${f1}"`);
  if (await t.page.locator('.app-avx__conversa b').count()) falha('servidor: a fala virou HTML');
  if ((await t.sala('cozinha')).luz !== 40) falha('servidor: a luz da cozinha não foi a 40%');
  if ((await t.sala('quarto')).cortina !== 0) falha('servidor: a cortina do quarto não fechou');
  if ((await t.sala('suite')).clima.ligado !== false) falha('servidor: o ar da suíte não desligou');
  if ((await t.sala('suite')).luz === 400) falha('servidor: aplicou uma luz fora da faixa');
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
  const guardado = await t.page.evaluate(() => ({ s: sessionStorage.getItem('avxChat'), velha: sessionStorage.getItem('avxMordomo'), l: Object.keys(localStorage).filter(k => /mordomo/i.test(k)).length, c: document.cookie }));
  if (!guardado.s || !guardado.s.includes(ID)) falha('servidor: a conversa não ficou na aba (sessionStorage, na chave avxChat)');
  if (guardado.velha) falha('servidor: o mordomo ainda grava uma conversa separada (avxMordomo)');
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

// ---------- 4. Uma conversa só: o chat do site e o mordomo levam o mesmo id (DEC-243) ----------
{
  const antes = falhas;
  const ID = '7d2e4a10-5b3c-4f6e-8a90-abcdef012345';
  const t = await abrir(FALSO, p => ({ status: 200, corpo: { conversa: ID, fala: p.corpo.modo === 'maria' ? 'Olá, é para uma casa pronta?' : 'Pronto.', acoes: [] } }));
  await t.page.waitForSelector('#chat-entrada', { state: 'attached' });
  const peloChat = async texto => {
    const n = await t.page.locator('.chat-msg--maria').count();
    await t.page.evaluate(x => { const e = document.getElementById('chat-entrada'); e.value = x; e.closest('form').requestSubmit(); }, texto);
    await t.page.waitForFunction(m => document.querySelectorAll('.chat-msg--maria').length > Math.max(m, 1), n, { timeout: 25000 });
  };
  await peloChat('Quero automatizar a minha casa');
  await t.falar('apaga a sala');
  await peloChat('É uma casa pronta');
  const [p1, p2, p3] = t.pedidos;
  if (!p1 || p1.corpo.modo !== 'maria' || 'conversa' in p1.corpo) falha('conversa única: a primeira mensagem do chat não abriu a conversa');
  if (!p2 || p2.corpo.modo !== 'mordomo' || p2.corpo.conversa !== ID) falha('conversa única: o mordomo não levou o id da conversa do chat (abriria outra conversa)');
  if (!p3 || p3.corpo.conversa !== ID) falha('conversa única: o chat perdeu o id depois do mordomo');
  if (t.pedidos.some(p => p.cab['x-avx-origem'] !== 'avx-site-2026')) falha('conversa única: um pedido saiu sem o x-avx-origem do site');
  const g = await t.page.evaluate(() => ({ c: JSON.parse(sessionStorage.getItem('avxChat') || '{}'), velha: sessionStorage.getItem('avxMordomo') }));
  if (g.c.conversa !== ID) falha('conversa única: o id na aba não é o da conversa');
  if (!Array.isArray(g.c.msgs) || g.c.msgs.length !== 4) falha(`conversa única: o mordomo mexeu nas mensagens do chat (${JSON.stringify(g.c.msgs)})`);
  if (g.velha) falha('conversa única: ainda existe a chave avxMordomo');
  // Na ordem contrária: o mordomo abre a conversa e o chat segue nela
  const t2 = await abrir(FALSO, p => ({ status: 200, corpo: { conversa: ID, fala: 'Certo.', acoes: [] } }));
  await t2.page.waitForSelector('#chat-entrada', { state: 'attached' });
  await t2.falar('apaga a sala');
  await t2.page.evaluate(() => { const e = document.getElementById('chat-entrada'); e.value = 'E quanto custa?'; e.closest('form').requestSubmit(); });
  await t2.page.waitForFunction(() => document.querySelectorAll('.chat-msg--maria').length >= 2, null, { timeout: 25000 });
  if (!t2.pedidos[1] || t2.pedidos[1].corpo.modo !== 'maria' || t2.pedidos[1].corpo.conversa !== ID) falha('conversa única: o chat não seguiu na conversa que o mordomo abriu');
  if (t.erros.length || t2.erros.length) falha('conversa única: erro na página: ' + [...t.erros, ...t2.erros].join(' | '));
  if (falhas === antes) ok('conversa única: o chat e o mordomo levam o mesmo id, nos dois sentidos, numa chave só da aba');
  await t.ctx.close(); await t2.ctx.close();
}

// ---------- 4.1 No máximo 10 ações por pedido: da 11ª em diante, a casa não muda ----------
{
  const antes = falhas;
  const t = await abrir(FALSO, () => ({ status: 200, corpo: { fala: 'Feito.', acoes: [...Array.from({ length: 10 }, (_, i) => ({ tipo: 'luz', comodo: 'sala', valor: 21 + i })), { tipo: 'luz', comodo: 'sala', valor: 77 }, { tipo: 'cortina', comodo: 'sala', valor: 13 }] } }));
  await t.falar('mexe em tudo');
  const s = await t.sala('sala');
  if (s.luz !== 30 || s.cortina === 13) falha(`ações: passou de 10 (luz ${s.luz}, cortina ${s.cortina})`);
  if (falhas === antes) ok('ações: 12 pedidas, só as 10 primeiras mudam a casa');
  await t.ctx.close();
}

// ---------- 4.2 O aviso de IA junto do campo, só com a Maria no ar; o contato escrito ali (DEC-251) ----------
{
  const antes = falhas, NO_AR = ESTADO, CONTATO = 'Falem comigo: pessoa.teste@exemplo.invalido';
  const saida = (process.argv.find(a => a.startsWith('--saida=')) || '').slice(8); if (saida) fs.mkdirSync(saida, { recursive: true });
  const CONFIRMA = 'Obrigada. A equipe da AVX vai falar com você por esse contato.';
  for (const l of [390, 820, 1440]) for (const [nome, estado, visivel] of [['no-ar', NO_AR, true], ['sem-mordomo', { codigo: 'ligado', mordomo: false }, false], ['desligado', { codigo: 'desligado', mordomo: false }, false], ['98-antigo', { codigo: 'ligado' }, false]]) {
    ESTADO = estado;
    const t = await abrir(FALSO, () => ({ status: 200, corpo: { conversa: '7d2e4a10-5b3c-4f6e-8a90-abcdef012345', fala: CONFIRMA, acoes: [] } }));
    await t.page.setViewportSize({ width: l, height: l < 500 ? 844 : 900 }); await t.page.waitForTimeout(300);
    const aba = t.page.locator('.app-avx__aba[data-aba="mordomo"]'); if (await aba.isVisible()) await aba.click();
    const linha = t.page.locator('.app-avx__ia');
    if (await linha.isVisible() !== visivel) falha(`aviso de IA, ${l}, ${nome}: ${visivel ? 'não apareceu' : 'apareceu'}`);
    if (visivel) {
      const m = await linha.evaluate(p => { const r = document.createRange(); r.selectNodeContents(p); const t = [...r.getClientRects()], c = p.closest('.app-avx__pe').getBoundingClientRect(); return { linhas: new Set(t.map(x => Math.round(x.bottom / 6))).size, cabe: Math.max(...t.map(x => x.right)) <= c.right - 8, para: p.querySelector('a').getAttribute('href') }; });
      if (m.linhas !== 1 || !m.cabe || m.para !== '/privacidade.html#chat') falha(`aviso de IA, ${l}: ${JSON.stringify(m)}`);
    }
    const f = await t.falar(CONTATO);
    if (visivel ? f !== CONFIRMA || t.pedidos.length !== 1 : !/formulário do site/.test(f) || t.pedidos.length) falha(`contato, ${l}, ${nome}: "${f}" (${t.pedidos.length} pedidos)`);
    if (saida && ['no-ar', 'desligado'].includes(nome)) { await t.page.locator('.app-avx__pe').evaluate(x => x.scrollIntoView({ block: 'center' })); await captura(t.page, { path: path.join(saida, `demonstracao-${nome}-${l}.png`) }); }
    if (t.erros.length) falha(`aviso de IA, ${l}, ${nome}: ${t.erros.join(' | ')}`);
    await t.ctx.close();
  }
  // No limite, a Maria para de responder: o aviso sai junto
  ESTADO = NO_AR;
  const t = await abrir(FALSO, () => ({ status: 429, corpo: { codigo: 'verba' } }));
  const f = await t.falar(CONTATO);
  if (!/formulário do site/.test(f) || await t.page.locator('.app-avx__ia').isVisible()) falha(`aviso de IA no limite: "${f}"`);
  await t.ctx.close();
  if (falhas === antes) ok('aviso de IA junto do campo só com a Maria no ar, numa linha; o contato é confirmado por ela ou vai ao formulário');
}

// ---------- 5. O volume da música: o número do 98 e o intérprete local (DEC-243) ----------
{
  const antes = falhas;
  const t = await abrir(FALSO, (p, n) => ({ status: 200, corpo: { fala: 'Feito.', acoes: n === 1
    ? [{ tipo: 'musica', comodo: 'sala', valor: 55 }, { tipo: 'musica', comodo: 'varanda', valor: 'desligado' }, { tipo: 'musica', comodo: 'sala', valor: null }, { tipo: 'musica', comodo: 'sala', valor: '' }]
    : [{ tipo: 'musica', comodo: 'sala', valor: 0 }] } }));
  await t.falar('música na sala no volume 55');
  let s = await t.sala('sala');
  if (!s.musica.tocando || s.musica.volume !== 55) falha(`volume (98): a sala não ficou tocando no 55, ou o valor vazio virou "parar" (${JSON.stringify(s.musica)})`);
  if ((await t.sala('varanda')).musica.tocando) falha('volume (98): o "desligado" não parou a música da varanda');
  await t.falar('para a música da sala');
  s = await t.sala('sala');
  if (s.musica.tocando) falha('volume (98): o volume 0 não parou a música');
  await t.ctx.close();

  const l = await abrir('', null);
  const musica = async () => (await l.sala('sala')).musica;
  // O quarto não tem som, e o número de um cômodo ("suite 2") nunca vira volume
  const varanda0 = JSON.stringify((await l.sala('varanda')).musica), sala0 = JSON.stringify(await musica());
  for (const frase of ['volume do quarto', 'volume do quarto em 40', 'quarto volume 40']) {
    const f = await l.falar(frase);
    if (/volume 2\b/.test(f) || !/não tem som/.test(f)) falha(`volume (local): "${frase}" respondeu "${f}"`);
  }
  if (JSON.stringify(await musica()) !== sala0 || JSON.stringify((await l.sala('varanda')).musica) !== varanda0) falha('volume (local): a música mudou com o pedido do quarto');
  const f1 = await l.falar('volume 70 na sala');
  s = await musica();
  if (!s.tocando || s.volume !== 70) falha(`volume (local): "volume 70 na sala" não deixou a sala tocando no 70 (${JSON.stringify(s)}; "${f1}")`);
  await l.falar('aumenta o som da sala');
  s = await musica();
  if (!s.tocando || s.volume !== 90) falha(`volume (local): "aumenta o som" não subiu de 70 para 90 (${s.volume})`);
  await l.falar('abaixa a música da sala');
  s = await musica();
  if (s.volume !== 70) falha(`volume (local): "abaixa a música" não baixou de 90 para 70 (${s.volume})`);
  await l.falar('volume para 40 na sala');
  if ((await musica()).volume !== 40) falha('volume (local): "volume para 40" não foi a 40');
  await l.falar('volume da sala em 40');
  if ((await musica()).volume !== 40) falha('volume (local): "volume da sala em 40" não foi a 40');
  await l.falar('volume da sala em 55');
  await l.falar('volume da varanda para 30');
  if ((await l.sala('varanda')).musica.volume !== 30 || !(await l.sala('varanda')).musica.tocando) falha('volume (local): "volume da varanda para 30" não deixou a varanda tocando no 30');
  if ((await musica()).volume !== 55) falha('volume (local): o volume da varanda mexeu no da sala');
  await l.falar('volume para 40 na sala');
  await l.falar('desliga o volume da sala');
  if ((await musica()).tocando) falha('volume (local): "desliga o volume" não parou a música');
  await l.falar('volume 30 na sala'); await l.falar('sem som na sala');
  if ((await musica()).tocando) falha('volume (local): "sem som" não parou a música');
  if (l.erros.length) falha('volume (local): erro na página: ' + l.erros.join(' | '));
  if (falhas === antes) ok('volume: o número do 98 vira o volume, o 0 para, e o intérprete local entende o volume');
  await l.ctx.close();
}

// ---------- 6. A casa em 3D, os controles e a rolagem, que nunca prende (DEC-257) ----------
{
  const antes = falhas;
  const saida = (process.argv.find(a => a.startsWith('--saida=')) || '').slice(8); if (saida) fs.mkdirSync(saida, { recursive: true });
  for (const [l, h, toque] of [[390, 844, true], [820, 1180, true], [1280, 800, false]]) {
    const ctx = await browser.newContext({ viewport: { width: l, height: h }, hasTouch: toque, isMobile: toque, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => {
      try { localStorage.setItem('avxConsent', 'denied'); } catch (e) {}
      window.contextos = 0; const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...r) { const c = g.call(this, t, ...r); if (/webgl/.test(t) && c && !this.contado) { this.contado = true; window.contextos++; } return c; };
    });
    const page = await ctx.newPage(), erros = []; page.setDefaultTimeout(120000); page.on('pageerror', e => erros.push(e.message));
    await page.route(u => !u.href.startsWith(BASE), r => r.abort());
    await page.goto(BASE + '/index.html');
    const noMeio = () => page.evaluate(() => document.querySelector('.app-gemeo, [data-app-avx]').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await noMeio(); await page.waitForFunction(() => window.avxApp);
    if (!await page.evaluate(async () => { window.g = await window.avxApp.noAr3D; return !!window.g; })) { falha(`3D, ${l}: não abriu`); await ctx.close(); continue; }
    await page.waitForSelector('.app-gemeo--pronto');
    const contextos = await page.evaluate(() => window.contextos); if (contextos !== 1) falha(`3D, ${l}: ${contextos} contextos WebGL na página (é um só)`);
    // Um toque no cômodo, no 3D, abre os controles dele
    await noMeio(); await page.evaluate(() => window.g.agora());
    const [x, y] = await page.evaluate(() => window.g.pontoDe('cozinha'));
    if (toque) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
    await page.waitForFunction(() => window.avxApp.estado.aberta === 'cozinha', null, { timeout: 20000 }).catch(() => falha(`3D, ${l}: o toque na cozinha não abriu os controles dela`));
    // Um controle e uma cena mudam o que o 3D mostra
    await page.evaluate(() => { window.avxApp.abrir('sala'); [...document.querySelectorAll('.app-cartao__toque')].find(b => /^TV/.test(b.getAttribute('aria-label'))).click(); });
    if (!await page.evaluate(() => window.avxApp.estado.salas.sala.tv)) falha(`controles, ${l}: a TV não ligou`);
    const antesDaCena = await page.evaluate(() => { window.avxApp.abrir(null); window.g.agora(); return window.g.quadro(); });
    await page.evaluate(() => document.querySelector('.app-cena[data-id="cheguei"]').click());
    if (await page.evaluate(() => { window.g.agora(); return window.g.quadro(); }) === antesDaCena) falha(`3D, ${l}: a cena não mudou a casa`);
    // Nada estoura, nada corta, e os alvos têm 44 px, em cada tela do app
    for (const tela of ['casa', 'sala', 'suite', 'mordomo']) {
      const m = await page.evaluate(t => {
        if (t === 'mordomo') document.querySelector('.app-avx__aba[data-aba="mordomo"]').click(); else window.avxApp.abrir(t === 'casa' ? null : t);
        const r = document.querySelector('[data-app-avx]'), x = [];
        if (document.documentElement.scrollWidth > innerWidth) x.push('a página rola para o lado');
        for (const e of r.querySelectorAll('button, input')) { const b = e.getBoundingClientRect(); if (b.width && (b.width < 43.9 || b.height < 43.9)) x.push(`alvo pequeno: ${e.getAttribute('aria-label') || e.textContent} (${Math.round(b.width)}×${Math.round(b.height)})`); }
        for (const e of r.querySelectorAll('.app-avx__vista, .app-avx__conversa')) if (e.offsetHeight && e.scrollHeight > e.clientHeight + 1) x.push(`${e.className} rola por dentro`);
        for (const e of r.querySelectorAll('.app-cartao__nome, .app-cartao__estado, .app-avx__sub, .app-avx__sugestao')) if (e.offsetWidth && e.scrollWidth > e.clientWidth + 1) x.push(`texto cortado: ${e.textContent}`);
        return x;
      }, tela);
      if (m.length) falha(`tela ${tela}, ${l}: ${m.join('; ')}`);
      if (saida) { await page.evaluate(() => window.g.agora()); await captura(page.locator('[data-app-avx]'), { path: path.join(saida, `casa-viva-${tela}-${l}.png`) }); }
    }
    // A rolagem: começa em cada parte da seção, e a página anda
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
    const cdp = await ctx.newCDPSession(page);
    for (const [onde, preparar] of [['.app-gemeo', null], ['[aria-label="Brilho da luz"]', 'sala'], ['[aria-label="Abertura da cortina"]', 'sala'], ['[aria-label="Volume da música"]', 'varanda'], ['.app-avx__conversa', 'mordomo']]) {
      await page.evaluate(p => { if (p === 'mordomo') document.querySelector('.app-avx__aba[data-aba="mordomo"]').click(); else window.avxApp.abrir(p); }, preparar);
      const c = await page.evaluate(s => { const e = document.querySelector(s); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, rola: scrollY, theta: window.g.meta.theta, perto: window.g.meta.perto, casa: JSON.stringify([window.avxApp.estado.salas, window.avxApp.estado.cena]) }; }, onde);
      if (toque) { // o dedo sobe 260 px
        const dedo = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: c.x, y }] });
        await dedo('touchStart', c.y); for (let i = 1; i <= 13; i++) await dedo('touchMove', c.y - i * 20); await dedo('touchEnd');
      }
      else { await page.mouse.move(c.x, c.y); await page.mouse.wheel(0, 260); }
      const andou = await page.waitForFunction(y => scrollY > y + 120, c.rola, { timeout: 15000 }).then(() => true, () => false);
      if (!andou) falha(`rolagem, ${l}: sobre ${onde}, a página não andou`);
      const d = await page.evaluate(() => ({ theta: window.g.meta.theta, perto: window.g.meta.perto, casa: JSON.stringify([window.avxApp.estado.salas, window.avxApp.estado.cena]) }));
      if (d.casa !== c.casa) falha(`rolagem, ${l}: rolar sobre ${onde} mudou a casa`);
      if (Math.abs(d.theta - c.theta) > .12 || d.perto !== c.perto) falha(`rolagem, ${l}: rolar sobre ${onde} girou ou aproximou a casa`);
    }
    // O arrasto para os lados gira, sem rolar
    // Antes, a página precisa parar: o embalo do dedo anterior ainda a move por um tempo
    const parar = () => page.evaluate(() => new Promise(ok => { let y = scrollY, iguais = 0; const t = setInterval(() => { iguais = scrollY === y ? iguais + 1 : 0; y = scrollY; if (iguais > 5) { clearInterval(t); ok(); } }, 100); }));
    // O dedo que corre a faixa para os lados continua mudando o valor
    await parar();
    if (toque) {
      await page.evaluate(() => { window.avxApp.abrir('sala'); document.querySelector('[aria-label="Brilho da luz"]').scrollIntoView({ block: 'center', behavior: 'instant' }); }); await parar();
      const f = await page.evaluate(() => { const r = document.querySelector('[aria-label="Brilho da luz"]').getBoundingClientRect(); return { x: r.left, l: r.width, y: r.top + r.height / 2 }; });
      const dedo = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: f.y }] });
      await dedo('touchStart', f.x + f.l * .8); for (let i = 1; i <= 6; i++) await dedo('touchMove', f.x + f.l * (.8 - i * .09)); await dedo('touchEnd');
      const luz = await page.evaluate(() => window.avxApp.estado.salas.sala.luz); if (luz < 10 || luz > 45) falha(`faixa, ${l}: o arrasto para os lados não mudou a luz (${luz})`);
    }
    await parar(); await page.evaluate(() => window.avxApp.abrir(null)); await noMeio(); await parar();
    const g0 = await page.evaluate(() => { const r = document.querySelector('.app-gemeo').getBoundingClientRect(); return { x: r.left + r.width * .3, y: r.top + r.height * .55, theta: window.g.meta.theta, rola: scrollY }; });
    if (toque) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: g0.x, y: g0.y }] }); for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: g0.x + i * 14, y: g0.y }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else { await page.mouse.move(g0.x, g0.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) await page.mouse.move(g0.x + i * 14, g0.y); await page.mouse.up(); }
    const g1 = await page.evaluate(() => ({ theta: window.g.meta.theta, rola: scrollY, aberta: window.avxApp.estado.aberta }));
    if (Math.abs(g1.theta - g0.theta) < .3) falha(`giro, ${l}: o arrasto para os lados não girou a casa`);
    if (Math.abs(g1.rola - g0.rola) > 2 || g1.aberta) falha(`giro, ${l}: o arrasto rolou a página (${g0.rola} → ${g1.rola}) ou abriu um cômodo (${g1.aberta})`);
    // O 3D cai com a casa de noite: o último quadro fica até a imagem da cena chegar, e o palco nunca pisca vazio
    if (l === 390) {
      await page.route('**/assets/app/imagens/cheguei.webp', async r => { await new Promise(ok => setTimeout(ok, 800)); await r.continue(); });
      const q = await page.evaluate(async () => {
        const app = document.querySelector('[data-app-avx]'), palco = document.querySelector('.app-gemeo'), img = document.querySelector('[data-app-avx-imagem]');
        window.avxApp.cena('cheguei'); window.g.agora(); window.g.cair(); let vazio = 0; const ate = performance.now() + 20000;
        while (performance.now() < ate) {
          const tem3D = palco.classList.contains('app-gemeo--pronto') && palco.querySelector('canvas'), temImagem = img.complete && img.naturalWidth && /cheguei/.test(img.src);
          if (!tem3D && !temImagem) vazio++; if (!tem3D && temImagem) break;
          await new Promise(requestAnimationFrame);
        }
        return { vazio, estado: app.dataset.gemeo, fim: img.src.split('/').pop(), canvas: !!palco.querySelector('canvas') };
      });
      if (q.vazio || q.estado !== 'imagem' || q.fim !== 'cheguei.webp' || q.canvas) falha(`o 3D que cai: ${JSON.stringify(q)}`);
    }
    if (erros.length) falha(`3D, ${l}: erro na página: ${erros.join(' | ')}`);
    await ctx.close();
  }
  // Sem o 3D: a imagem acompanha a cena
  const t = await abrir('', null);
  await t.page.waitForFunction(() => document.querySelector('[data-app-avx]').dataset.gemeo === 'imagem');
  await t.page.evaluate(() => window.avxApp.cena('cinema'));
  if (!await t.page.waitForFunction(() => /imagens\/cinema\.webp$/.test(document.querySelector('[data-app-avx-imagem]').src), null, { timeout: 10000 }).then(() => true, () => false)) falha('sem o 3D: a imagem não acompanhou a cena');
  await t.ctx.close();
  if (falhas === antes) ok('a casa em 3D: um contexto só, o toque abre o cômodo, a cena muda a casa, a página rola por cima de tudo sem mudar a casa, e sem o 3D fica a imagem');
}

await browser.close(); servidor.close();
console.log(falhas ? `\n${falhas} falha(s).` : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
