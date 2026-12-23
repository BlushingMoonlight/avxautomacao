// IndexNow (DEC-262): avisa o Bing e os outros buscadores que seguem o padrão quais páginas do site mudaram.
// Roda na Action "IndexNow", depois da publicação na main. Só vai endereço de página que está no sitemap.xml: nenhum dado
// de pessoa. A chave é pública por natureza (https://www.indexnow.org/documentation): o arquivo <chave>.txt, na raiz do
// site, prova que o aviso é do dono do site.
// Uso: node scripts/indexnow.mjs --desde=<commit>  (as páginas mudadas desde aquele commit)
//      node scripts/indexnow.mjs --tudo            (o sitemap inteiro)
// INDEXNOW_ENDERECO troca o servidor (o teste usa um falso: scripts/indexnow_teste.mjs).
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';

const SITE = 'https://avxautomacao.com.br', CHAVE = '171422290e3bb6a6311c9291b2229ee4';
const ENDERECO = process.env.INDEXNOW_ENDERECO || 'https://api.indexnow.org/indexnow';
const opcao = n => (process.argv.find(a => a.startsWith(`--${n}=`)) || '').slice(n.length + 3);

const sair = (msg, codigo) => { console.log(msg); process.exit(codigo); };
const falha = msg => sair(`::error title=IndexNow::${msg}`, 1);

if (!fs.existsSync(`${CHAVE}.txt`) || fs.readFileSync(`${CHAVE}.txt`, 'utf8').trim() !== CHAVE) falha(`falta o arquivo ${CHAVE}.txt na raiz, com a própria chave dentro`);
const sitemap = [...fs.readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim());

let urls = sitemap;
if (!process.argv.includes('--tudo')) {
  const desde = opcao('desde');
  if (!/^[0-9a-f]{40}$/.test(desde)) falha('diga --tudo ou --desde=<commit>');
  let mudados;
  try { mudados = execFileSync('git', ['diff', '--name-only', '--no-renames', desde, 'HEAD'], { encoding: 'utf8' }).split('\n'); }
  catch { falha(`não achei o commit ${desde}`); }
  const paginas = new Set(mudados.filter(f => f.endsWith('.html')).map(f => `${SITE}/${f.replace(/(^|\/)index\.html$/, '$1')}`));
  urls = sitemap.filter(u => paginas.has(u));
}
if (!urls.length) sair('IndexNow: nenhuma página do sitemap mudou; nada a avisar.', 0);

let r;
try {
  r = await fetch(ENDERECO, { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, signal: AbortSignal.timeout(20000),
    body: JSON.stringify({ host: new URL(SITE).host, key: CHAVE, keyLocation: `${SITE}/${CHAVE}.txt`, urlList: urls }) });
} catch (e) { falha(`sem resposta do servidor (${e.name})`); }
// 200: recebido. 202: recebido, com a conferência da chave ainda na fila (o comum no primeiro aviso).
if (r.status !== 200 && r.status !== 202) falha(`o servidor respondeu ${r.status}`);
console.log(`IndexNow: ${urls.length} página(s) avisada(s), resposta ${r.status}.\n${urls.join('\n')}`);
