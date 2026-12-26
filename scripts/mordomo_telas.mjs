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
//   - um estado só por cômodo (DEC-269): a parada, a Casa inteira, a fachada e o assistente mostram e mudam o mesmo, nos dois sentidos,
//     e depois do pedido a pessoa vê o cômodo que mudou; a porta, a tela e a internet ficam na página, e o resto vai ao 98;
//   - "Fechando…" enquanto a cortina espera os quadros, que baixam ao chegar na parada. As frases são o scripts/mordomo_frases.mjs.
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
async function abrir(endereco, responder, { menos = true, l = 1280, a = 900, antes = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: l, height: a }, reducedMotion: menos ? 'reduce' : 'no-preference', hasTouch: l < 1200 });
  await ctx.addInitScript(() => { try { localStorage.setItem('avxConsent', 'denied'); } catch (e) {} });
  const page = await ctx.newPage();
  const erros = [], pedidos = []; if (antes) await antes(page);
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
  if (l < 700) { await page.click('.app__alca'); await page.waitForTimeout(400); }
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

const LOCAL_CINEMA = 'Pronto. O living está em 35%, com a tela ligada e a cortina fechada.';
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
  const f1 = await t.falar('deixa a cozinha em 40, fecha a cortina da sala e põe o ar em 25');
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

// ---------- 5. Um estado só por cômodo, e a pessoa vê o que mudou (DEC-269) ----------
const SAIDA = (process.argv.find(a => a.startsWith('--saida=')) || '').slice(8); if (SAIDA) fs.mkdirSync(SAIDA, { recursive: true });
const ir = async (t, p) => { await t.page.evaluate(x => window.avxCasa.ir(x), p); await t.page.waitForFunction(x => window.avxCasa.atual() === x, p); await t.page.waitForTimeout(t.calma ?? 1000); };
const onde = t => t.page.evaluate(() => window.avxCasa.atual());
const camada = (t, c) => t.page.evaluate(x => +document.querySelector(`[data-camada="${x}"]`).style.getPropertyValue('--v'), c);
const aba = (t, a) => t.page.click(`.app__abas [data-aba="${a}"]`);
for (const [l, a] of [[384, 740], [1440, 900]]) {
  const antes = falhas, t = await abrir('', null, { l, a }), rot = `um estado só, ${l}`, igual = (x, y, m) => { if (JSON.stringify(x) !== JSON.stringify(y)) falha(`${rot}: ${m} (${JSON.stringify(x)})`); };
  // O defeito: na suíte acesa, o assistente via tudo apagado e apagava outra luz
  await ir(t, 'suite'); let s = await t.casa(); igual([s.suite.abajur, s.suite.rodape, s['casa-viva'].suite], [85, 80, 85], 'a Casa inteira não mostra a luz da suíte');
  let f = await t.falar('como está a casa?'); if (!/suíte em 85%/.test(f) || /apagadas/.test(f)) falha(`${rot}: "como está a casa?" na suíte acesa: "${f}"`);
  await t.falar('Apaga a luz da suíte'); s = await t.casa(); igual([s.suite.abajur, s.suite.rodape, s['casa-viva'].suite, await camada(t, 'suite-abajur'), await camada(t, 'casa-viva-suite')], [0, 0, 0, 0, 0], 'a suíte não apagou');
  igual(await onde(t), 'suite', 'saiu da suíte ao apagar a luz dela'); if (SAIDA) await t.page.screenshot({ path: path.join(SAIDA, `estado-suite-${l}.png`) });
  await ir(t, 'banheiro'); await ir(t, 'suite'); igual((await t.casa()).suite.abajur, 0, 'a casa reacendeu o que a pessoa apagou');
  // Da Casa inteira para a parada, e da parada para a Casa inteira
  await ir(t, 'casa-viva'); await aba(t, 'ambiente'); const suite = t.page.locator('.cartao[data-id="suite"] .ctl--chave'); igual(await suite.locator('small').textContent(), 'Apagada', 'o cartão da suíte na Casa inteira');
  await suite.click(); s = await t.casa(); if (!s.suite.abajur || !s.suite.rodape) falha(`${rot}: acender a suíte na Casa inteira não acendeu a parada`);
  await ir(t, 'cozinha'); await t.page.locator('.cartao[data-id="pend"] .ctl--faixa input').focus(); await t.page.keyboard.press('End'); igual((await t.casa())['casa-viva'].cozinha, 100, 'os pendentes no máximo não aparecem na Casa inteira');
  // As duas paradas do living são o mesmo living; a varanda é a da fachada
  await ir(t, 'living'); await t.page.locator('.cartao[data-id="sanca"] .ctl--faixa input').focus(); await t.page.keyboard.press('Home'); await ir(t, 'cinema'); s = await t.casa(); igual([s.cinema.sanca, s.living.sanca, s['casa-viva'].sala], [0, 0, 0], 'a sanca do living não é uma só');
  await aba(t, 'assistente'); await t.falar('acende a varanda em 45'); s = await t.casa(); igual([s.exterior.jardim, s['casa-viva'].varanda, await onde(t)], [45, 45, 'exterior'], 'a varanda não é a da fachada');
  // A pessoa vê o que mudou
  for (const [de, frase, para] of [['exterior', 'apaga a cozinha', 'cozinha'], ['suite', 'apaga tudo', 'casa-viva'], ['exterior', 'apaga tudo', 'exterior'], ['suite', 'desliga a tela', 'cinema'], ['suite', 'abre a cortina', 'living'], ['cinema', 'abre a cortina', 'cinema'], ['suite', 'vamos ver um filme', 'cinema'], ['living', 'desliga a internet', 'central'], ['casa-viva', 'acende a suíte', 'casa-viva'], ['banheiro', 'abre a porta e acende a luz', 'entrada'], ['banheiro', 'a porta está aberta?', 'banheiro']]) {
    await ir(t, de); await t.falar(frase); await t.page.waitForTimeout(300); igual(await onde(t), para, `"${frase}", pedido em ${de}`);
  }
  // As cenas chegam às paradas
  await ir(t, 'casa-viva'); await aba(t, 'ambiente'); await t.page.click('.cenas [data-cena="boa-noite"]'); s = await t.casa(); igual([s.cena, s.suite.abajur, s.cozinha.pend, s.living.sanca, s.exterior.dentro], ['boa-noite', 25, 0, 0, 25], 'a cena Boa noite não chegou às paradas');
  if (t.erros.length) falha(`${rot}: ${t.erros.join(' | ')}`); if (falhas === antes) ok(`${rot}: a parada, a Casa inteira, a fachada e o assistente mostram o mesmo`); await t.ctx.close();
}
// Com o 98 no ar: a parte da porta e a da tela ficam na página, e o resto vai a ele, com as palavras da pessoa
{
  const antes = falhas, t = await abrir(FALSO, p => ({ status: 200, corpo: { fala: 'Acendi a entrada.', acoes: /luz/.test(p.corpo.mensagem) ? [{ tipo: 'luz', comodo: 'entrada', valor: 60 }] : [{ tipo: 'musica', comodo: 'sala', valor: 30 }] } }));
  await ir(t, 'suite'); const f = await t.falar('Abre a porta e acende a luz'), s = await t.casa(), p = t.pedidos[0]?.corpo;
  if (f !== 'Abri a porta da entrada. Acendi a entrada.' || s.entrada.porta !== 1 || s.entrada.luz !== 60) falha(`98, as duas metades: "${f}" (${JSON.stringify(s.entrada)})`);
  if (p?.mensagem !== 'acende a luz' || !contextoAceito(p.contexto) || p.contexto.comodos.find(c => c.id === 'suite').luz !== 85) falha(`98, o pedido: ${JSON.stringify(p)}`);
  await t.falar('Desliga a tela'); if (t.pedidos.length !== 1 || (await t.casa()).cinema.tela !== 0) falha('98: o pedido só da tela foi ao servidor, ou a tela não desligou');
  const m = await t.falar('toca uma música'); if (!/som não entra/.test(m)) falha(`98: disse que fez o que esta casa não tem: "${m}"`);
  // O 98 contradiz a negação, ou acerta outro cômodo: a página responde no lugar, e só o que a pessoa disse muda (a revisão do PR 128)
  const u = await abrir(FALSO, q => ({ status: 200, corpo: { fala: 'Abri a cortina.', acoes: /cortina/.test(q.corpo.mensagem) ? [{ tipo: 'cortina', comodo: 'sala', valor: 0 }] : /\bar\b/.test(q.corpo.mensagem) ? [{ tipo: 'clima', comodo: 'suite', valor: 'desligado' }] : [{ tipo: 'luz', comodo: 'sala', valor: 0 }] } }));
  await ir(u, 'suite'); const antesDela = (await u.casa()).living; const g = await u.falar('Não abra a porta nem a cortina'), z = await u.casa();
  if (u.pedidos[0]?.corpo.mensagem !== 'não abra a cortina' || !/não mexo/.test(g) || JSON.stringify(z.living) !== JSON.stringify(antesDela) || z.entrada.porta) falha(`98, a negação: "${g}" (${u.pedidos[0]?.corpo.mensagem}, ${JSON.stringify(z.living)})`);
  const h = await u.falar('Apaga a luz'), y = await u.casa(); if (h !== 'Pronto, apaguei: suíte.' || y.suite.abajur !== 0 || y.living.sanca !== z.living.sanca) falha(`98, a luz sem dizer onde: "${h}"`);
  const k = await u.falar('Desliga o ar'); if (!/só ajusto/.test(k)) falha(`98, disse que desligou o ar: "${k}"`); if (u.erros.length) falha('98, a negação: ' + u.erros.join(' | ')); await u.ctx.close();
  if (t.erros.length) falha('98, metades: ' + t.erros.join(' | ')); if (falhas === antes) ok('o 98 e a página dividem o pedido, sem perder nenhuma metade'); await t.ctx.close();
}

// ---------- 6. "Fechando…" enquanto a cortina não termina; os quadros da parada vêm logo (DEC-269) ----------
for (const [l, a] of [[384, 740], [1440, 900]]) {
  const antes = falhas, rot = `a cortina no caminho, ${l}`; let soltar; const segura = new Promise(r => { soltar = r; }), vieram = [];
  const t = await abrir('', null, { menos: false, l, a, antes: p => p.route(/casa\/movimento\//, async r => { vieram.push(r.request().url()); await segura; await r.continue().catch(() => {}); }) });
  t.calma = 0; await aba(t, 'ambiente'); const palavra = () => t.page.locator('.cartao[data-id="cortina"] small').first().textContent(), diz = x => t.page.waitForFunction(y => document.querySelector('.cartao[data-id="cortina"] small')?.textContent === y, x, { timeout: 12000 }).then(() => true, () => false);
  await ir(t, 'living'); if (!await diz('Fechando…')) falha(`${rot}: sem os quadros, o cartão diz "${await palavra()}"`);
  if (!vieram.some(u => /living/.test(u))) falha(`${rot}: os quadros do living não começaram a baixar`);
  if (await camada(t, 'living-fechada') !== 0) falha(`${rot}: a cortina andou sem os quadros`); if (SAIDA) await t.page.screenshot({ path: path.join(SAIDA, `cortina-fechando-${l}.png`) });
  soltar(); if (!await diz('Fechada') || await camada(t, 'living-fechada') !== 1) falha(`${rot}: não terminou (${await palavra()}, ${await camada(t, 'living-fechada')})`);
  await t.page.locator('.cartao[data-id="cortina"] .abre-fecha button', { hasText: 'Abrir' }).click(); if (!await diz('Abrindo…') || !await diz('Aberta')) falha(`${rot}: ao abrir, o cartão diz "${await palavra()}"`);
  // O filme, pedido na suíte: a cortina espera a pessoa chegar e fecha à vista
  await t.page.waitForTimeout(1000); await ir(t, 'suite'); await t.page.waitForTimeout(1200); await aba(t, 'assistente');
  await t.page.evaluate(() => { window.__c = []; const e = document.querySelector('[data-camada="cinema-aberta-base"]'); new MutationObserver(() => { const r = document.querySelector('[data-parada="cinema"]').getBoundingClientRect(); window.__c.push([+e.style.getPropertyValue('--v'), Math.abs(r.top) < 3]); }).observe(e, { attributes: true, attributeFilter: ['style'] }); });
  await t.falar('Vamos ver um filme'); await t.page.waitForFunction(() => window.avxCasa.atual() === 'cinema' && +document.querySelector('[data-camada="cinema-aberta-base"]').style.getPropertyValue('--v') === 0, null, { timeout: 15000 }).catch(() => falha(`${rot}: o filme não fechou a cortina`));
  const c = await t.page.evaluate(() => window.__c.filter(x => x[0] < 1)); if (c.length < 4 || c.some(x => !x[1])) falha(`${rot}: a cortina não fechou à vista (${c.length} passos, ${c.filter(x => !x[1]).length} antes de chegar)`);
  if (SAIDA) { await t.page.waitForTimeout(900); await t.page.screenshot({ path: path.join(SAIDA, `filme-${l}.png`) }); }
  if (t.erros.length) falha(`${rot}: ${t.erros.join(' | ')}`); if (falhas === antes) ok(`${rot}: "Fechando…" até o fim, e o filme fecha a cortina à vista`); await t.ctx.close();
}

await browser.close(); servidor.close();
console.log(falhas ? `\n${falhas} falha(s).` : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
