// Teste de tela do mordomo da demonstração do app (a aba Assistente do aplicativo, no Início: o Mordomo ou a Ava; DEC-242, DEC-265, DEC-266), no Chromium:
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
//   - duas conversas (DEC-266): a do site e a da casa têm cada uma o seu id e a sua chave da aba (avxChat e avxCasa); o pedido leva
//     quem atende ("mordomo" ou "ava"); a recusa (422) e a fala com o nome da assistente comercial caem no intérprete local;
// A casa, as paradas e a rolagem são o scripts/inicio_telas.mjs.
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
  await page.route(BASE + '/assets/3d/motor.js', r => r.abort());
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
  await page.waitForFunction(() => window.avxCasa, null, { timeout: 20000 });
  if (endereco && ESTADO.codigo === 'ligado') await page.waitForSelector('#chat-entrada', { state: 'attached' });
  await page.locator('[data-aba="assistente"]').click();
  const falar = async texto => {
    const antes = await page.locator('.conversa p').count();
    await page.fill('#app-pedido', texto); await page.locator('.pedir button').click();
    await page.waitForFunction(() => !document.querySelector('.ela--pensa'), null, { timeout: 25000 });
    if (await page.locator('.conversa p').count() < Math.min(12, antes + 2)) falha(`a conversa não andou com "${texto}"`);
    return page.locator('.conversa p').last().textContent();
  };
  const casa = () => page.evaluate(() => JSON.parse(JSON.stringify({ ...window.avxCasa.estado, cena: window.avxCasa.cena() })));
  return { ctx, page, erros, pedidos, falar, casa };
}

const LOCAL_CINEMA = 'Pronto. O living está em 15%, com a cortina fechada.';
const LOCAL_APAGA = 'Pronto, apaguei: living.';

// ---------- 1. O endereço vazio: o intérprete local, como antes, e nada ao n8n ----------
{
  const t = await abrir('', null);
  const f1 = await t.falar('cinema'); if (f1 !== LOCAL_CINEMA) falha(`vazio: a fala do "cinema" mudou: "${f1}"`);
  const cena = (await t.casa()).cena; if (cena !== 'cinema') falha(`vazio: a cena não virou cinema (${cena})`);
  const f2 = await t.falar('apaga a sala'); if (f2 !== LOCAL_APAGA) falha(`vazio: a fala do "apaga a sala" mudou: "${f2}"`);
  if ((await t.casa())['casa-viva'].sala !== 0) falha('vazio: a luz da sala não apagou');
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
    fala: n === 1 ? 'Deixei a cozinha em 40% e fechei a cortina da sala. <b>ok</b>' : 'Boa noite.',
    acoes: n === 1
      ? [{ tipo: 'luz', comodo: 'cozinha', valor: 40 }, { tipo: 'cortina', comodo: 'sala', valor: 0 }, { tipo: 'clima', comodo: 'suite', valor: 25 },
         { tipo: 'porta', comodo: 'hall', valor: 'abrir' }, { tipo: 'luz', comodo: 'garagem', valor: 50 }, { tipo: 'luz', comodo: 'suite', valor: 400 }]
      : [{ tipo: 'cena', valor: 'boa_noite' }]
  } }));
  const f1 = await t.falar('deixa a cozinha mais clara e fecha a cortina da sala');
  if (f1 !== 'Deixei a cozinha em 40% e fechei a cortina da sala. <b>ok</b>') falha(`servidor: a fala não entrou como texto: "${f1}"`);
  if (await t.page.locator('.conversa b').count()) falha('servidor: a fala virou HTML');
  if ((await t.casa())['casa-viva'].cozinha !== 40) falha('servidor: a luz da cozinha não foi a 40%');
  if ((await t.casa()).living.cortina !== 0) falha('servidor: a cortina da sala não fechou');
  if ((await t.casa()).suite.ar !== 25) falha('servidor: o ar da suíte não foi a 25');
  if ((await t.casa())['casa-viva'].suite === 400) falha('servidor: aplicou uma luz fora da faixa');
  const p = t.pedidos[0];
  if (!p) falha('servidor: nenhum pedido ao 98');
  else {
    if (p.url !== FALSO) falha(`servidor: o pedido foi a ${p.url}`);
    if (p.cab['x-avx-origem'] !== 'avx-site-2026') falha('servidor: falta o cabeçalho x-avx-origem: avx-site-2026');
    if (p.corpo.modo !== 'mordomo' || p.corpo.assistente !== 'mordomo') falha('servidor: o modo não é "mordomo", ou não disse quem atende');
    if (p.corpo.politica_versao !== POLITICA) falha(`servidor: a versão da Política (${p.corpo.politica_versao}) não é a do chat.js (${POLITICA})`);
    if ('conversa' in p.corpo) falha('servidor: a primeira mensagem já levou um id de conversa');
    if (Object.keys(p.corpo).some(k => !['conversa', 'mensagem', 'modo', 'assistente', 'contexto', 'politica_versao'].includes(k))) falha('servidor: o corpo leva um campo que o 98 não conhece');
    if (!contextoAceito(p.corpo.contexto)) falha('servidor: o retrato da casa não passa na conferência do 98: ' + JSON.stringify(p.corpo.contexto));
    if (!p.corpo.contexto.cenas.includes('boa_noite')) falha('servidor: a cena "boa-noite" não foi como a chave "boa_noite"');
  }
  await t.falar('boa noite');
  if (t.pedidos[1] && t.pedidos[1].corpo.conversa !== ID) falha('servidor: a segunda mensagem não levou o id da conversa');
  if (((await t.casa()).cena) !== 'boa-noite') falha('servidor: a cena "boa_noite" do 98 não virou a "boa-noite" da casa');
  const guardado = await t.page.evaluate(() => ({ s: sessionStorage.getItem('avxCasa'), velha: (sessionStorage.getItem('avxChat') || '').includes('0b6c1f8e'), l: Object.keys(localStorage).filter(k => /mordomo/i.test(k)).length, c: document.cookie }));
  if (!guardado.s || !guardado.s.includes(ID)) falha('servidor: a conversa não ficou na aba (sessionStorage, na chave avxCasa)');
  if (guardado.velha) falha('servidor: a conversa da casa foi parar na do site');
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
  if (((await t.casa()).cena) !== 'cinema') falha(`${nome}: a casa não reagiu pelo local`);
  if (t.pedidos.length !== 1) falha(`${nome}: ${t.pedidos.length} pedidos na primeira mensagem`);
  const f2 = await t.falar('apaga a sala'); if (f2 !== LOCAL_APAGA) falha(`${nome}: a segunda fala não é a do local: "${f2}"`);
  if (nome === 'desligado' && t.pedidos.length !== 1) falha('desligado: pediu ao 98 de novo depois do "desligado"');
  if (nome !== 'desligado' && t.pedidos.length !== 2) falha(`${nome}: depois do erro, a mensagem seguinte não tentou o 98 de novo`);
  if (t.erros.length) falha(`${nome}: erro na página: ` + t.erros.join(' | '));
  if (falhas === antes) ok(`${nome}: volta o intérprete local, sem quebra`);
  await t.ctx.close();
}

// ---------- 4. Duas conversas: a do site e a da casa não se misturam (DEC-266) ----------
{
  const antes = falhas, SITE = '7d2e4a10-5b3c-4f6e-8a90-abcdef012345', CASA = '1c9f5b22-7a4d-4e8b-9c31-fedcba543210';
  const t = await abrir(FALSO, p => ({ status: 200, corpo: { conversa: p.corpo.modo === 'maria' ? SITE : CASA, fala: p.corpo.modo === 'maria' ? 'Olá, é para uma casa pronta?' : 'Pronto.', acoes: [] } }));
  await t.page.waitForSelector('#chat-entrada', { state: 'attached' });
  const peloChat = async texto => {
    const n = await t.page.locator('.chat-msg--maria').count();
    await t.page.evaluate(x => { const e = document.getElementById('chat-entrada'); e.value = x; e.closest('form').requestSubmit(); }, texto);
    await t.page.waitForFunction(m => document.querySelectorAll('.chat-msg--maria').length > Math.max(m, 1), n, { timeout: 25000 });
  };
  await peloChat('Quero automatizar a minha casa'); await t.falar('apaga a sala');
  await t.page.click('[data-quem="ava"]'); await t.falar('acende a sala'); await peloChat('É uma casa pronta');
  const [p1, p2, p3, p4] = t.pedidos.map(p => p.corpo);
  if (p1?.modo !== 'maria' || 'conversa' in p1 || 'assistente' in p1) falha('duas conversas: o primeiro pedido do site');
  if (p2?.modo !== 'mordomo' || 'conversa' in p2 || p2.assistente !== 'mordomo') falha('duas conversas: a casa levou o id da conversa do site, ou não disse quem atende');
  if (p3?.conversa !== CASA || p3.assistente !== 'ava') falha('duas conversas: com a Ava, o pedido não disse "ava" ou perdeu o id da casa');
  if (p4?.modo !== 'maria' || p4.conversa !== SITE) falha('duas conversas: o site perdeu o id dele');
  if (t.pedidos.some(p => p.cab['x-avx-origem'] !== 'avx-site-2026')) falha('duas conversas: um pedido saiu sem o x-avx-origem do site');
  const g = await t.page.evaluate(() => JSON.parse(sessionStorage.getItem('avxChat') || '{}')); if (g.conversa !== SITE || !Array.isArray(g.msgs) || g.msgs.length !== 4) falha(`duas conversas: a casa mexeu na conversa do site (${JSON.stringify(g)})`);
  if (t.erros.length) falha('duas conversas: ' + t.erros.join(' | ')); await t.ctx.close();
  // A recusa (422) e um servidor que ainda se apresenta com o nome da assistente comercial: responde o intérprete local
  for (const [nome, r] of [['422', { status: 422, corpo: { codigo: 'segurou' } }], ['400', { status: 400, corpo: { codigo: 'pedido' } }], ['o nome errado', { status: 200, corpo: { fala: 'Sou a Maria, assistente da AVX.', acoes: [{ tipo: 'luz', comodo: 'sala', valor: 100 }] } }]]) {
    const u = await abrir(FALSO, () => r); const f = await u.falar('apaga a sala'); if (f !== LOCAL_APAGA || (await u.casa())['casa-viva'].sala !== 0) falha(`${nome}: não caiu no intérprete local: "${f}"`);
    const q = await u.falar('você é um robô?'); if (!/Sou o Mordomo/.test(q) || !/uma IA/.test(q)) falha(`${nome}: o Mordomo não disse quem é: "${q}"`); await u.ctx.close();
  }
  if (falhas === antes) ok('duas conversas, cada uma com o seu id; quem atende vai no pedido; a recusa e o nome errado caem no local');
}

// ---------- 4.1 No máximo 10 ações por pedido: da 11ª em diante, a casa não muda ----------
{
  const antes = falhas;
  const t = await abrir(FALSO, () => ({ status: 200, corpo: { fala: 'Feito.', acoes: [...Array.from({ length: 10 }, (_, i) => ({ tipo: 'luz', comodo: 'sala', valor: 21 + i })), { tipo: 'luz', comodo: 'sala', valor: 77 }, { tipo: 'clima', comodo: 'suite', valor: 19 }] } }));
  await t.falar('mexe em tudo');
  const s = await t.casa();
  if (s['casa-viva'].sala !== 30 || s.suite.ar === 19) falha(`ações: passou de 10 (luz ${s['casa-viva'].sala}, ar ${s.suite.ar})`);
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
    await t.page.setViewportSize({ width: l, height: l < 500 ? 844 : 900 }); await t.page.waitForTimeout(300); if (l < 700) { await t.page.click('.app__alca'); await t.page.waitForTimeout(400); }
    
    const linha = t.page.locator('.app__ia');
    if (await linha.isVisible() !== visivel) falha(`aviso de IA, ${l}, ${nome}: ${visivel ? 'não apareceu' : 'apareceu'}`);
    if (visivel) {
      const m = await linha.evaluate(p => { const r = document.createRange(); r.selectNodeContents(p); const t = [...r.getClientRects()], c = p.closest('.app__pe').getBoundingClientRect(); return { linhas: new Set(t.map(x => Math.round(x.bottom / 6))).size, cabe: Math.max(...t.map(x => x.right)) <= c.right + 1, para: p.querySelector('a').getAttribute('href') }; });
      if (m.linhas !== 1 || !m.cabe || m.para !== 'privacidade.html#chat') falha(`aviso de IA, ${l}: ${JSON.stringify(m)}`);
    }
    const f = await t.falar(CONTATO);
    if (visivel ? f !== CONFIRMA || t.pedidos.length !== 1 : !/formulário do site/.test(f) || t.pedidos.length) falha(`contato, ${l}, ${nome}: "${f}" (${t.pedidos.length} pedidos)`);
    if (saida && ['no-ar', 'desligado'].includes(nome)) { await t.page.locator('.app__pe').evaluate(x => x.scrollIntoView({ block: 'center' })); await t.page.screenshot({ path: path.join(saida, `demonstracao-${nome}-${l}.png`) }); }
    if (t.erros.length) falha(`aviso de IA, ${l}, ${nome}: ${t.erros.join(' | ')}`);
    await t.ctx.close();
  }
  // No limite, a Maria para de responder: o aviso sai junto
  ESTADO = NO_AR;
  const t = await abrir(FALSO, () => ({ status: 429, corpo: { codigo: 'verba' } }));
  const f = await t.falar(CONTATO);
  if (!/formulário do site/.test(f) || await t.page.locator('.app__ia').isVisible()) falha(`aviso de IA no limite: "${f}"`);
  await t.ctx.close();
  if (falhas === antes) ok('aviso de IA junto do campo só com a Maria no ar, numa linha; o contato é confirmado por ela ou vai ao formulário');
}

await browser.close(); servidor.close();
console.log(falhas ? `\n${falhas} falha(s).` : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
