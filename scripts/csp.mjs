// A regra de segurança (Content-Security-Policy, por <meta>) de cada página publicada: só o necessário.
// Para quem: o verificar_site.mjs (confere em todo PR) e quem muda uma página (grava a regra nova).
//   node scripts/csp.mjs            confere (sai com erro se alguma página não tem a regra esperada)
//   node scripts/csp.mjs --gravar   grava a regra esperada em cada página (fora os guias, que saem do molde)
// A regra sai do que a página tem, nunca escrita à mão:
//   - script: 'self' e o hash de cada <script> escrito na página (nunca 'unsafe-inline' nem 'unsafe-eval'); o Google
//     Analytics (só o www.googletagmanager.com) só onde ele existe (carregado só depois do aceite); o jsPDF (o
//     endereço exato, e o catálogo o carrega com o integrity, SRI sha512, e o crossOrigin anonymous) só no simulador;
//   - style: 'self' e o hash de cada <style> da página (só os protótipos têm); font: 'self';
//   - img: 'self' e o Google Analytics onde ele existe;
//   - connect: o n8n da Maria onde o formulário, a conversa (assets/chat/) ou o mordomo (assets/app/) chamam; o Google
//     Analytics onde ele existe; nada nas outras;
//   - form-action: o n8n só onde o formulário manda para ele; nas outras, 'none'; base-uri 'none'.
// Mudou um <script> escrito numa página: rode o --gravar (o hash muda) e mande no mesmo PR.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';

const N8N = 'https://ml-n8nwithpostgres-002353-187-127-49-110.sslip.io';
const GA = { script: ['https://www.googletagmanager.com'], img: ['https://*.google-analytics.com', 'https://*.googletagmanager.com'],
  connect: ['https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://*.googletagmanager.com'] };
const JSPDF = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
const META = /<meta http-equiv="Content-Security-Policy" content="([^"]*)">\n?/;

const hash = (t) => `'sha256-${crypto.createHash('sha256').update(t, 'utf8').digest('base64')}'`;

/** A regra esperada para o HTML de uma página. */
export function regra(html) {
  const s = html.replace(META, '');
  const tem = (x) => s.includes(x);
  const script = [], style = ["'self'"], img = ["'self'"], connect = [];
  const inline = [...s.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)]
    .filter((m) => !/type="application\/(ld\+)?json"/.test(m[1])).map((m) => hash(m[2]));
  const externo = /<script[^>]*\bsrc="(?!https?:)/.test(s);
  if (inline.length || externo) script.push("'self'", ...inline);
  const handlers = [...s.matchAll(/\son[a-z]+="([^"]*)"/g)].map((m) => hash(m[1].replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')));
  if (handlers.length) script.push("'unsafe-hashes'", ...new Set(handlers));
  style.push(...[...s.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => hash(m[1])));
  // O Google também conta quando a chamada mora num script do próprio site (o assets/inicio/cabeca.js, DEC-265)
  const doSite = [...s.matchAll(/<script[^>]*\bsrc="(?!https?:)\/?([^"]+)"/g)].map((m) => m[1]).filter((a) => fs.existsSync(a)).map((a) => fs.readFileSync(a, 'utf8')).join('\n');
  const ga = tem('googletagmanager.com') || doSite.includes('googletagmanager.com');
  if (ga) { script.push(...GA.script); img.push(...GA.img); }
  if (tem(JSPDF)) script.push(JSPDF);
  const form = new RegExp(`<form[^>]*action="${N8N.replace(/[.]/g, '\\.')}`).test(s);
  if (form || tem('assets/chat/chat.js') ) connect.push(N8N);
  if (ga) connect.push(...GA.connect);
  const partes = ["default-src 'none'"];
  if (script.length) partes.push('script-src ' + script.join(' '));
  partes.push('style-src ' + style.join(' '), "font-src 'self'", 'img-src ' + img.join(' '));
  if (connect.length) partes.push('connect-src ' + connect.join(' '));
  partes.push("base-uri 'none'", 'form-action ' + (form ? N8N : "'none'"));
  return partes.join('; ');
}

/** As páginas publicadas (o Pages publica o repositório inteiro): todo .html, menos as fontes dos guias. */
export function paginas(raiz = '.') {
  const andar = (d) => fs.readdirSync(d).flatMap((f) => {
    const p = path.join(d, f);
    if (f.startsWith('.') || f === 'node_modules' || f === 'scripts') return [];
    return fs.statSync(p).isDirectory() ? andar(p) : [p];
  });
  return andar(raiz).filter((f) => f.endsWith('.html') && !f.split(path.sep).join('/').startsWith('guias/_fonte/'));
}

/** Confere: devolve a lista de problemas (vazia, tudo certo). */
export function conferir() {
  const problemas = [];
  for (const f of paginas()) {
    const s = fs.readFileSync(f, 'utf8'), m = s.match(META), esperada = regra(s);
    if (!m) { problemas.push(`${f}: sem a regra de segurança (CSP); rode node scripts/csp.mjs --gravar`); continue; }
    if (m[1] !== esperada) problemas.push(`${f}: a regra de segurança (CSP) não bate com o que a página tem; rode node scripts/csp.mjs --gravar (esperada: ${esperada})`);
    if (/unsafe-eval|'unsafe-inline'/.test(m[1])) problemas.push(`${f}: a CSP tem 'unsafe-eval' ou 'unsafe-inline'`);
    if (s.includes(JSPDF) && !/integrity='sha512-[A-Za-z0-9+\/=]+'/.test(s)) problemas.push(`${f}: o jsPDF precisa do integrity (SRI sha512) e do crossOrigin anonymous`);
    const pos = s.indexOf(m[0]), primeiroScript = s.search(/<script[\s>]/);
    if (primeiroScript >= 0 && primeiroScript < pos) problemas.push(`${f}: a CSP precisa vir antes do primeiro <script>`);
  }
  return problemas;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  if (process.argv.includes('--gravar')) {
    let n = 0;
    for (const f of paginas()) {
      if (f.split(path.sep).join('/').startsWith('guias/')) continue; // os guias saem do molde (guias_montar.mjs)
      const s = fs.readFileSync(f, 'utf8');
      const meta = `<meta http-equiv="Content-Security-Policy" content="${regra(s)}">\n`;
      const novo = META.test(s) ? s.replace(META, meta) : s.replace(/(<meta charset="UTF-8">\n)/i, `$1${meta}`);
      if (!META.test(novo)) { console.log(`${f}: não achei o <meta charset> para pôr a CSP depois`); process.exitCode = 1; continue; }
      if (novo !== s) { fs.writeFileSync(f, novo); n++; }
    }
    console.log(`CSP gravada em ${n} página(s).`);
  }
  const p = conferir();
  p.forEach((x) => console.log('::error::' + x));
  if (p.length) process.exit(1);
  console.log(`CSP: tudo certo (${paginas().length} páginas).`);
}
