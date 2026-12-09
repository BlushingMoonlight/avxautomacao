// O PDF do material de vendas (DEC-177 do avxautomacao-sistema): gera um PDF de cada página de material/ no Chromium,
// com as páginas de 1080 × 1920 px (o @page do material/material.css), e confere o resultado.
// Roda na Action "Material de vendas" (em todo PR que mexe no material, para conferir, e no Merge, para publicar) e na
// máquina de quem mexe no material:
//   npm install --no-save playwright pdf-lib && npx playwright install chromium   (uma vez)
//   node scripts/material_pdf.mjs [--saida=pasta] [--capturas=pasta]   (padrão: ./material-pdf, no .gitignore)
// O que confere, em cada material:
//   - a Inter do próprio site carregada e todas as fotos carregadas;
//   - nenhuma página com o conteúdo maior que ela (nada cortado no PDF);
//   - a página no celular (320, 360 e 390 px), que vai junto com o PDF: nada para o lado, nenhuma foto virando faixa;
//   - de 5 a 10 páginas (a ficha técnica tem 5, DEC-226 do sistema); o arquivo nunca acima de 10 MB (e avisa acima de 5 MB, o alvo do plano, que é inferência; menos
//     que 2 MB é melhor ainda para mandar pelo celular);
//   - o PDF com o título, o autor (AVX), o assunto e a língua (pt-BR), com as marcas de acessibilidade (tagged) e o
//     sumário das páginas (outline).
// Com --capturas, grava uma foto de cada página (JPG, 1080 × 1920) para o PR.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const pegar = nome => { try { return require(nome); } catch { return require(path.join(process.env.NODE_PATH || '', nome)); } };
let chromium, PDFDocument;
try { ({ chromium } = pegar('playwright')); ({ PDFDocument } = pegar('pdf-lib')); } catch {
  console.log('Falta o Playwright ou o pdf-lib: npm install --no-save playwright pdf-lib && npx playwright install chromium'); process.exit(1);
}

// Os materiais: a pasta, o arquivo do PDF (o endereço fixo, avxautomacao.com.br/material/<arquivo>) e o título
export const MATERIAIS = [
  ['arquiteto', 'avx-para-arquitetos.pdf'],
  ['cliente', 'avx-para-a-sua-casa.pdf'],
  ['ficha', 'avx-ficha-tecnica.pdf'],
];
const MB = 1024 * 1024;

const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const arg = (nome, padrao) => { const a = process.argv.find(x => x.startsWith(`--${nome}=`)); return a ? path.resolve(a.slice(nome.length + 3)) : padrao; };
const saida = arg('saida', path.join(raiz, 'material-pdf'));
const capturas = arg('capturas', null);
fs.mkdirSync(saida, { recursive: true });
if (capturas) fs.mkdirSync(capturas, { recursive: true });

// Servidor local (a fonte e as fotos pelo mesmo caminho do site)
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const servidor = http.createServer((q, r) => {
  let f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(ok => servidor.on('listening', ok));
const base = `http://127.0.0.1:${servidor.address().port}`;

let erros = 0, avisos = 0;
const erro = m => { erros++; console.log('::error::' + m); };
const aviso = m => { avisos++; console.log('::warning::' + m); };

const navegador = await chromium.launch();
for (const [pasta, arquivo] of MATERIAIS) {
  const pagina = await navegador.newPage({ viewport: { width: 1080, height: 1920 } });
  await pagina.emulateMedia({ media: 'print' });
  await pagina.goto(`${base}/material/${pasta}/`, { waitUntil: 'networkidle' });
  await pagina.evaluate(() => document.fonts.ready);
  const info = await pagina.evaluate(() => ({
    titulo: document.title,
    assunto: document.querySelector('meta[name="description"]')?.content || '',
    autor: document.querySelector('meta[name="author"]')?.content || '',
    lingua: document.documentElement.lang,
    inter: document.fonts.check('32px Inter'),
    fotos: [...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute('src')),
    // Conteúdo maior que a página: a folha rola por dentro (o PDF cortaria)
    cortadas: [...document.querySelectorAll('.pagina')].map((p, i) => p.scrollHeight > p.clientHeight + 1 ? i + 1 : 0).filter(Boolean),
    paginas: document.querySelectorAll('.pagina').length,
  }));
  const nome = `material/${pasta}`;
  if (!info.inter) erro(`${nome}: a Inter do próprio site não carregou`);
  for (const f of info.fotos) erro(`${nome}: a foto ${f} não carregou`);
  for (const n of info.cortadas) erro(`${nome}: a página ${n} tem mais conteúdo do que cabe nela`);
  if (info.paginas < 5 || info.paginas > 10) erro(`${nome}: ${info.paginas} páginas; o plano pede de 5 a 10 (a ficha, de 5, DEC-226 do sistema)`);
  if (info.autor !== 'AVX' || info.lingua !== 'pt-BR' || !info.titulo) erro(`${nome}: falta o título, o autor (AVX) ou o lang="pt-BR"`);

  // A página no celular (o link que vai junto com o PDF): nada rola para o lado e nenhuma foto vira uma faixa
  for (const largura of [320, 360, 390]) {
    const tela = await navegador.newPage({ viewport: { width: largura, height: 844 } });
    await tela.goto(`${base}/material/${pasta}/`, { waitUntil: 'networkidle' });
    await tela.evaluate(() => document.fonts.ready);
    const t = await tela.evaluate(() => ({
      lado: document.documentElement.scrollWidth > innerWidth,
      faixas: [...document.querySelectorAll('.foto:not(.foto--fundo)')].filter(f => f.getBoundingClientRect().height < 80).length,
    }));
    if (t.lado) erro(`${nome}: a ${largura} px, a página rola para o lado`);
    if (t.faixas) erro(`${nome}: a ${largura} px, ${t.faixas} foto(s) com menos de 80 px de altura`);
    await tela.close();
  }

  if (capturas) {
    const secoes = await pagina.$$('.pagina');
    for (const [i, s] of secoes.entries()) await s.screenshot({ path: path.join(capturas, `${pasta}-${String(i + 1).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 80 });
  }

  const bruto = await pagina.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  const pdf = await PDFDocument.load(bruto, { updateMetadata: false });
  pdf.setTitle(info.titulo, { showInWindowTitleBar: true });
  pdf.setAuthor(info.autor);
  pdf.setSubject(info.assunto);
  pdf.setLanguage('pt-BR');
  pdf.setCreator('AVX');
  pdf.setProducer('AVX (scripts/material_pdf.mjs)');
  pdf.setCreationDate(new Date());
  pdf.setModificationDate(new Date());
  const final = await pdf.save({ useObjectStreams: false });
  const n = pdf.getPageCount(), [l, a] = (() => { const s = pdf.getPage(0).getSize(); return [Math.round(s.width / .75), Math.round(s.height / .75)]; })();
  if (n !== info.paginas) erro(`${nome}: o PDF saiu com ${n} páginas, e a página tem ${info.paginas}`);
  if (l !== 1080 || a !== 1920) erro(`${nome}: a página do PDF saiu com ${l} × ${a} px; é 1080 × 1920`);
  if (final.length > 10 * MB) erro(`${nome}: o PDF tem ${(final.length / MB).toFixed(1)} MB; o limite é 10 MB`);
  else if (final.length > 5 * MB) aviso(`${nome}: o PDF tem ${(final.length / MB).toFixed(1)} MB, acima do alvo de 2 a 5 MB (que é inferência do plano; abaixo de 10 MB, segue)`);
  fs.writeFileSync(path.join(saida, arquivo), final);
  console.log(`${arquivo}: ${n} páginas de ${l} × ${a} px, ${(final.length / MB).toFixed(2)} MB`);
  await pagina.close();
}
await navegador.close();
servidor.close();
if (avisos) console.log(`⚠️ ${avisos} aviso(s) (não bloqueiam).`);
console.log(erros ? `${erros} problema(s) no material.` : 'O material está conferido.');
process.exit(erros ? 1 : 0);
