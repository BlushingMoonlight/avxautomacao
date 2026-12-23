// IndexNow (DEC-262): avisa o Bing e os outros buscadores que seguem o padrão quais páginas do site mudaram.
// Roda na Action "IndexNow", depois da publicação na main. Só vai endereço de página que está no sitemap.xml: nenhum dado
// de pessoa. A chave é pública por natureza (https://www.indexnow.org/documentation): o arquivo <chave>.txt, na raiz do
// site, prova que o aviso é do dono do site.
// Uso: node scripts/indexnow.mjs --desde=<commit>  (as páginas mudadas desde aquele commit)
//      node scripts/indexnow.mjs --tudo            (o sitemap inteiro)
// INDEXNOW_ENDERECO e INDEXNOW_ESPERA (ms) trocam o servidor e a espera (o teste usa um falso: scripts/indexnow_teste.mjs).
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';

const SITE = 'https://avxautomacao.com.br', CHAVE = '171422290e3bb6a6311c9291b2229ee4';
const ENDERECO = process.env.INDEXNOW_ENDERECO || 'https://api.indexnow.org/indexnow';
const opcao = n => (process.argv.find(a => a.startsWith(`--${n}=`)) || '').slice(n.length + 3);

const sair = (msg, codigo) => { console.log(msg); process.exit(codigo); };
// Vermelho só para o que alguém precisa consertar aqui (a chave, o pedido). O que passa sozinho (servidor fora, demora,
// limite) é só um aviso na rodada: o site já está no ar, e os buscadores acham a página pelo sitemap.
const falha = msg => sair(`::error title=IndexNow::${msg}`, 1);
const aviso = msg => sair(`::warning title=IndexNow::${msg}; as páginas não foram avisadas desta vez`, 0);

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
  r = await fetch(ENDERECO, { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, signal: AbortSignal.timeout(Number(process.env.INDEXNOW_ESPERA) || 20000),
    body: JSON.stringify({ host: new URL(SITE).host, key: CHAVE, keyLocation: `${SITE}/${CHAVE}.txt`, urlList: urls }) });
} catch (e) { aviso(`sem resposta do servidor (${e.name})`); }
// 200: recebido. 202: recebido, com a conferência da chave ainda na fila (o comum no primeiro aviso).
// 400: pedido errado. 403: chave recusada. 422: endereço de outro site ou chave fora do padrão.
if ([400, 403, 422].includes(r.status)) falha(`o servidor recusou o aviso (${r.status}): confira a chave e os endereços`);
if (r.status !== 200 && r.status !== 202) aviso(`o servidor respondeu ${r.status}`);
console.log(`IndexNow: ${urls.length} página(s) avisada(s), resposta ${r.status}.\n${urls.join('\n')}`);
