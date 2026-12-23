// O conferidor de SEO da AVX (DEC-238, no modelo do da RXSync): guarda, por página do sitemap, dos guias e do material,
// o que o Google, o Analytics e o Ads leem e o peso dela, e recusa o PR que mudar qualquer um sem gravar a referência
// de propósito. O acabamento visual muda o acabamento, nunca isto.
//   node scripts/seo.mjs            confere contra scripts/seo_referencia.json (o verificar_site.mjs e a Action "SEO e velocidade" rodam)
//   node scripts/seo.mjs --gravar   grava a referência (só quando a mudança é de propósito; o PR diz isso no resumo)
// O que guarda por página: o <title>, a descrição, o canonical, o robots, as tags Open Graph, os dados estruturados
// (JSON-LD), os títulos h1 a h3, as marcas que o Analytics lê (data-origem, data-teste, data-cta), as chamadas do gtag
// (o Analytics e o consentimento do Ads) da página e dos scripts dela, o aceite antes do Google (o gtag só envia e o
// script do Google só entra pela avxCarregarGA(), depois do aceite dos cookies) e cada imagem (endereço, largura,
// altura e texto alternativo).
// Regras que valem sempre: toda imagem tem largura, altura e texto alternativo (o vazio, alt="", só na decorativa), e o
// peso da página (o HTML e o CSS, o JavaScript, as imagens e as fontes do próprio site que ela carrega) não cresce mais
// que a margem fixa sobre a referência. A velocidade medida (LCP e CLS) fica no scripts/seo_velocidade.mjs.
import fs from 'node:fs'; import path from 'node:path';

export const REFERENCIA = 'scripts/seo_referencia.json';
export const MARGEM_PESO = { fracao: 0.05, minimoKB: 10 };   // cresce até 5% ou 10 KB (o maior) sem recusar
// As páginas: as do sitemap (o Início, o simulador, a Política, os Termos e os guias), todos os guias e o material.
// Fora: os protótipos (noindex, não são página do site), o molde dos guias e o arquivo do Search Console.
const FORA = /^(prototipo\/|guias\/_fonte\/|google[0-9a-f]{8,32}\.html$)/;

export function paginas() {
  const r = [];
  (function andar(d) {
    for (const f of fs.readdirSync(d)) {
      if (f.startsWith('.') || f === 'node_modules' || f === 'scripts' || f.startsWith('_')) continue;
      const p = d === '.' ? f : d + '/' + f;
      if (fs.statSync(p).isDirectory()) andar(p); else if (p.endsWith('.html') && !FORA.test(p)) r.push(p);
    }
  })('.');
  return r.sort();
}

const texto = s => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const attr = (tag, nome) => { const m = tag.match(new RegExp('\\s' + nome + '\\s*=\\s*("([^"]*)"|\'([^\']*)\')', 'i')); return m ? (m[2] ?? m[3]) : null; };
function local(u, de) {
  if (!u || /^(https?:|data:|\/\/|mailto:|tel:|#)/i.test(u)) return null;
  u = u.split('#')[0].split('?')[0];
  let a = u.startsWith('/') ? u.slice(1) : path.posix.join(path.posix.dirname(de), u);
  if (fs.existsSync(a) && fs.statSync(a).isDirectory()) a = path.posix.join(a, 'index.html');
  return fs.existsSync(a) && fs.statSync(a).isFile() ? a : null;
}
const gtag = s => [...s.matchAll(/gtag\(\s*'(event|config|consent|set)'\s*,\s*'([^']+)'/g)].map(m => m[1] + ':' + m[2]);

export function ler(f) {
  const s = fs.readFileSync(f, 'utf8');
  const cab = s.split(/<body[\s>]/i)[0];
  const metas = [...cab.matchAll(/<meta\b[^>]*>/gi)].map(m => m[0]);
  const meta = n => { const t = metas.find(x => attr(x, 'name') === n || attr(x, 'property') === n); return t ? attr(t, 'content') : null; };
  const og = {}; for (const t of metas) { const p = attr(t, 'property'); if (p && /^(og|twitter):/.test(p)) og[p] = attr(t, 'content'); }
  for (const t of metas) { const n = attr(t, 'name'); if (n && /^twitter:/.test(n)) og[n] = attr(t, 'content'); }
  const canon = [...cab.matchAll(/<link\b[^>]*>/gi)].map(m => m[0]).find(t => attr(t, 'rel') === 'canonical');
  const ld = [...s.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map(m => {
    try { return JSON.parse(m[1]); } catch { return 'JSON inválido'; } });
  const titulos = [...s.matchAll(/<(h[1-3])\b[^>]*>([\s\S]*?)<\/\1>/gi)].map(m => m[1] + ': ' + texto(m[2]));
  const marcas = [...s.matchAll(/\sdata-(origem|teste|cta)="([^"]*)"/g)].map(m => m[1] + '=' + m[2]);
  // o gtag da página e dos scripts do próprio site que ela carrega
  const scripts = [...s.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/gi)].map(m => local(m[1], f)).filter(Boolean);
  const eventos = [...new Set([...gtag(s), ...scripts.flatMap(a => gtag(fs.readFileSync(a, 'utf8')))])].sort();
  // o aceite antes do Google: o gtag só empurra com o __avxGA ligado, e o script do Google só entra pela avxCarregarGA()
  const tudo = [s, ...scripts.map(a => fs.readFileSync(a, 'utf8'))].join('\n');
  const aceite = /googletagmanager/.test(tudo) ? [
    /function gtag\(\)\s*\{\s*if \(window\.__avxGA\) dataLayer\.push\(arguments\);\s*\}/.test(tudo) ? 'gtag só depois do aceite' : 'gtag sem a trava do aceite',
    /<script[^>]*src="https:\/\/www\.googletagmanager\.com/.test(tudo) ? 'Google carregado antes do aceite' : 'Google só pela avxCarregarGA()',
    /localStorage\.getItem\('avxConsent'\) === 'granted'\) avxCarregarGA\(\)/.test(tudo) ? 'carrega ao abrir só com o aceite guardado' : 'sem a leitura do aceite guardado',
  ] : [];
  const ids = [...new Set([s, ...scripts.map(a => fs.readFileSync(a, 'utf8'))].join('\n').match(/\b(G-[A-Z0-9]{6,}|AW-\d{6,}|GTM-[A-Z0-9]{4,})\b/g) || [])].sort();
  const imagens = [...s.matchAll(/<img\b[^>]*>/gi)].map(m => ({ src: attr(m[0], 'src'), largura: attr(m[0], 'width'), altura: attr(m[0], 'height'), alt: attr(m[0], 'alt'), versoes: attr(m[0], 'srcset') }));
  // o peso: o HTML e o que ele carrega do próprio site (estilo, script, imagem, ícone e fonte pré-carregada; as fontes
  // do fontes.css contam pelo arquivo de estilo, não pelos .woff2, que o navegador baixa só os usados)
  // de cada <picture>, o navegador baixa um arquivo só: conta o mais pesado
  const carrega = new Set();
  const semPicture = s.replace(/<picture>([\s\S]*?)<\/picture>/g, (_, p) => { const v = [...p.matchAll(/(?:srcset|src)="([^"]+)"/g)].flatMap(m => m[1].split(',')).map(x => local(x.trim().split(/\s+/)[0], f)).filter(Boolean); if (v.length) carrega.add(v.sort((x, y) => fs.statSync(y).size - fs.statSync(x).size)[0]); return ' '; });
  for (const m of semPicture.matchAll(/<(?:link|script|img|source)\b[^>]*>/gi)) {
    const t = m[0], rel = attr(t, 'rel') || '';
    if (/^<link/i.test(t) && !/stylesheet|preload|icon/.test(rel)) continue;
    for (const u of [attr(t, 'href'), attr(t, 'src')]) { const a = local(u, f); if (a) carrega.add(a); }
    // das versões da mesma imagem por tamanho de tela (srcset), o navegador baixa uma só: conta a mais pesada
    const versoes = (attr(t, 'srcset') || attr(t, 'imagesrcset') || '').split(',').map(x => local(x.trim().split(/\s+/)[0], f)).filter(Boolean);
    if (versoes.length) carrega.add(versoes.sort((x, y) => fs.statSync(y).size - fs.statSync(x).size)[0]);
  }
  const pesoKB = Math.round(([...carrega].reduce((n, a) => n + fs.statSync(a).size, 0) + Buffer.byteLength(s)) / 102.4) / 10;
  return {
    seo: { titulo: (s.match(/<title>([\s\S]*?)<\/title>/i) || [])[1]?.trim() ?? null, descricao: meta('description'),
      canonical: canon ? attr(canon, 'href') : null, robots: meta('robots'), og, dados: ld, titulos, marcas, eventos, ids, aceite,
      imagens: imagens.map(i => `${i.src}${i.versoes ? ' versoes="' + i.versoes + '"' : ''} ${i.largura}x${i.altura} alt="${i.alt ?? ''}"`) },
    imagens, pesoKB,
  };
}

export function conferir() {
  const erros = [], avisos = [];
  const ref = fs.existsSync(REFERENCIA) ? JSON.parse(fs.readFileSync(REFERENCIA, 'utf8')) : null;
  if (!ref) return { erros: [`${REFERENCIA} não existe; rode node scripts/seo.mjs --gravar`], avisos };
  const lista = paginas();
  for (const f of lista) {
    const atual = ler(f), antes = ref.paginas[f];
    for (const i of atual.imagens) {
      if (!i.largura || !i.altura) erros.push(`${f}: a imagem ${i.src} precisa de width e height (o CLS: o espaço dela fica reservado)`);
      if (i.alt === null) erros.push(`${f}: a imagem ${i.src} precisa de alt (texto alternativo; alt="" só na decorativa)`);
    }
    if (!antes) { erros.push(`${f}: página nova; grave a referência do SEO (node scripts/seo.mjs --gravar)`); continue; }
    for (const k of Object.keys(atual.seo)) {
      const a = JSON.stringify(atual.seo[k]), b = JSON.stringify(antes.seo[k]);
      if (a !== b) erros.push(`${f}: mudou ${k} (o que o Google, o Analytics ou o Ads leem). Antes: ${b.slice(0, 300)} | agora: ${a.slice(0, 300)}. Se foi de propósito, grave a referência (node scripts/seo.mjs --gravar) e diga no PR`);
    }
    const limite = antes.pesoKB + Math.max(antes.pesoKB * MARGEM_PESO.fracao, MARGEM_PESO.minimoKB);
    if (atual.pesoKB > limite) erros.push(`${f}: a página pesa ${atual.pesoKB} KB, mais que a margem sobre a referência (${antes.pesoKB} KB, até ${Math.round(limite * 10) / 10} KB)`);
    else if (atual.pesoKB < antes.pesoKB - MARGEM_PESO.minimoKB) avisos.push(`${f}: ficou ${Math.round((antes.pesoKB - atual.pesoKB) * 10) / 10} KB mais leve; grave a referência para a margem valer a partir daqui`);
  }
  for (const f of Object.keys(ref.paginas)) if (!lista.includes(f)) erros.push(`${f}: a página saiu (o Google ainda a conhece); se foi de propósito, grave a referência`);
  const mapa = fs.existsSync('sitemap.xml') ? [...fs.readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]) : [];
  if (JSON.stringify(mapa) !== JSON.stringify(ref.sitemap)) erros.push('sitemap.xml: a lista de endereços mudou; se foi de propósito, grave a referência');
  return { erros, avisos };
}

export function gravar() {
  const paginasRef = {};
  for (const f of paginas()) { const { seo, pesoKB } = ler(f); paginasRef[f] = { seo, pesoKB }; }
  const sitemap = [...fs.readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  fs.writeFileSync(REFERENCIA, JSON.stringify({ sobre: 'Gerado por node scripts/seo.mjs --gravar (DEC-238). Nunca edite à mão.', sitemap, paginas: paginasRef }, null, 1) + '\n');
  console.log(`${REFERENCIA}: ${Object.keys(paginasRef).length} páginas gravadas.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.argv.includes('--gravar')) gravar();
  else {
    const { erros, avisos } = conferir();
    for (const a of avisos) console.log('::warning title=SEO::' + a);
    for (const e of erros) console.log('::error title=SEO::' + e);
    console.log(erros.length ? `SEO: ${erros.length} problema(s).` : `SEO: tudo igual à referência (${paginas().length} páginas).`);
    process.exit(erros.length ? 1 : 0);
  }
}
