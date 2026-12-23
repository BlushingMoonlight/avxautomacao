// O PDF do material de vendas (DEC-177 e DEC-264): o Chromium imprime cada página de material/ em folhas A4 em pé
// (794 × 1123 px na tela, 210 × 297 mm no PDF) e o script confere o resultado.
// Roda na Action "Material de vendas" (em todo PR que mexe no material, para conferir, e no Merge, para publicar) e na
// máquina de quem mexe no material:
//   npm install --no-save playwright pdf-lib && npx playwright install chromium   (uma vez)
//   node scripts/material_pdf.mjs [--saida=pasta] [--capturas=pasta] [--so=arquiteto]   (padrão: ./material-pdf, no .gitignore)
// O que recusa, em cada material:
//   - a Inter do próprio site ou uma imagem que não carregou, ou uma foto esticada além de 1,6 vez o tamanho dela (borrada);
//   - conteúdo maior que a folha ou fora da margem; folha com mais de um sexto vazio (fora a capa);
//   - link do sumário ou do "Por onde começar" para uma página que não é a escrita; o rodapé com o número errado;
//   - título de página com uma palavra só na última linha;
//   - a página do site rolando para o lado a 320, 360, 390 ou 820 px, ou foto que vira uma faixa;
//   - o número de folhas fora do combinado (a lista MATERIAIS), a medida que não é A4 e o arquivo acima de 10 MB (avisa acima de 5);
//   - o PDF sem o título, o autor (AVX) ou a língua (pt-BR). Ele sai com as marcas de acessibilidade e o sumário lateral.
// Com --capturas, grava uma foto de cada folha (JPG, no dobro da resolução) e a página inteira a 390 px.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const pegar = nome => { try { return require(nome); } catch { return require(path.join(process.env.NODE_PATH || '', nome)); } };
let chromium, PDFDocument;
try { ({ chromium } = pegar('playwright')); ({ PDFDocument } = pegar('pdf-lib')); } catch {
  console.log('Falta o Playwright ou o pdf-lib: npm install --no-save playwright pdf-lib && npx playwright install chromium'); process.exit(1);
}

// Os materiais: a pasta, o arquivo do PDF (o endereço fixo, avxautomacao.com.br/material/<arquivo>) e o mínimo e o máximo de folhas
export const MATERIAIS = [
  ['arquiteto', 'avx-para-arquitetos.pdf', 12, 16],
  ['cliente', 'avx-para-a-sua-casa.pdf', 10, 14],
  ['ficha', 'avx-ficha-tecnica.pdf', 8, 12],
];
const MB = 1024 * 1024, LARGURA = 794, ALTURA = 1123;   // A4 em pé, a 96 px por polegada

const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const arg = (nome, padrao) => { const a = process.argv.find(x => x.startsWith(`--${nome}=`)); return a ? path.resolve(a.slice(nome.length + 3)) : padrao; };
const saida = arg('saida', path.join(raiz, 'material-pdf'));
const capturas = arg('capturas', null), so = (process.argv.find(x => x.startsWith('--so=')) || '').slice(5);
fs.mkdirSync(saida, { recursive: true });
if (capturas) fs.mkdirSync(capturas, { recursive: true });

// Servidor local (a fonte e as fotos pelo mesmo caminho do site)
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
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
for (const [pasta, arquivo, minimo, maximo] of MATERIAIS.filter(m => !so || m[0] === so)) {
  const pagina = await navegador.newPage({ viewport: { width: LARGURA, height: ALTURA }, deviceScaleFactor: 2 });
  await pagina.emulateMedia({ media: 'print' });
  await pagina.goto(`${base}/material/${pasta}/`, { waitUntil: 'networkidle' });
  const info = await pagina.evaluate(async () => {
    await document.fonts.ready;
    const folhas = [...document.querySelectorAll('.pagina')], numero = a => folhas.findIndex(f => '#' + f.id === a.getAttribute('href')) + 1;
    return {
      titulo: document.title, lingua: document.documentElement.lang,
      assunto: document.querySelector('meta[name="description"]')?.content || '', autor: document.querySelector('meta[name="author"]')?.content || '',
      inter: [...document.fonts].some(f => f.family.replace(/"/g, '') === 'Inter' && f.status === 'loaded'),
      fotos: [...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute('src')),
      // A foto cobre o quadro (object-fit: cover): quanto ela é esticada, a 150 pontos por polegada na impressão
      borradas: [...document.querySelectorAll('.foto img')].map(i => { const r = i.getBoundingClientRect(); return [i.getAttribute('src'), Math.max(r.width / i.naturalWidth, r.height / i.naturalHeight) * 150 / 96]; }).filter(x => x[1] > 1.6).map(x => `${x[0]} (${x[1].toFixed(2)}x)`),
      cortadas: folhas.flatMap((f, i) => {
        const r = f.getBoundingClientRect(), e = getComputedStyle(f), lado = parseFloat(e.paddingLeft) - 1, baixo = parseFloat(e.paddingBottom) - 1;
        const fora = [...f.querySelectorAll('*')].filter(x => !x.closest('.foto, .vitrine, svg')).find(x => { const c = x.getBoundingClientRect(); return c.left < r.left + lado || c.right > r.right - lado || c.bottom > r.bottom - baixo; });
        return f.scrollHeight > f.clientHeight + 1 || fora ? [`${i + 1}${fora ? ` ("${fora.textContent.trim().slice(0, 40)}")` : ''}`] : [];
      }),
      vazias: folhas.flatMap((f, i) => { const rod = f.querySelector('.rodape'); if (!rod) return []; const livre = Math.round(rod.getBoundingClientRect().top - rod.previousElementSibling.getBoundingClientRect().bottom); return livre > f.clientHeight / 6 ? [`${i + 1} (${livre} px livres)`] : []; }),
      sumario: [...document.querySelectorAll('.pagina a[href^="#"]')].filter(a => numero(a) !== +(a.querySelector('.pg') || a).textContent).map(a => a.textContent),
      rodapes: folhas.flatMap((f, i) => { const rod = f.querySelector('.rodape'); return rod && rod.lastElementChild.textContent !== `${i + 1} de ${folhas.length}` ? [i + 1] : []; }),
      orfas: [...document.querySelectorAll('h1, h2')].filter(h => {
        const g = document.createRange(), linhas = new Map(), t = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
        for (let n; (n = t.nextNode());) for (const m of n.data.matchAll(/\S+/g)) { g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); const y = Math.round(g.getBoundingClientRect().bottom); linhas.set(y, (linhas.get(y) || 0) + 1); }
        return linhas.size > 1 && [...linhas].sort((a, b) => b[0] - a[0])[0][1] === 1;
      }).map(h => h.textContent),
      paginas: folhas.length,
    };
  });
  const nome = `material/${pasta}`;
  if (!info.inter) erro(`${nome}: a Inter do próprio site não carregou`);
  for (const f of info.fotos) erro(`${nome}: a imagem ${f} não carregou`);
  for (const f of info.borradas) erro(`${nome}: a foto ${f} é pequena para o quadro e sai borrada`);
  for (const n of info.cortadas) erro(`${nome}: conteúdo cortado ou fora da margem na folha ${n}`);
  for (const n of info.vazias) erro(`${nome}: folha com muito espaço vazio: ${n}`);
  for (const l of info.sumario) erro(`${nome}: o link "${l}" aponta para a página errada`);
  for (const n of info.rodapes) erro(`${nome}: o rodapé da folha ${n} tem o número errado`);
  for (const t of info.orfas) erro(`${nome}: o título "${t}" termina com uma palavra sozinha`);
  if (info.paginas < minimo || info.paginas > maximo) erro(`${nome}: ${info.paginas} folhas; o combinado é de ${minimo} a ${maximo} (DEC-264)`);
  if (info.autor !== 'AVX' || info.lingua !== 'pt-BR' || !info.titulo) erro(`${nome}: falta o título, o autor (AVX) ou o lang="pt-BR"`);

  // A página do site, no celular e no tablet: nada rola para o lado e nenhuma foto vira uma faixa
  for (const largura of [320, 360, 390, 820]) {
    const tela = await navegador.newPage({ viewport: { width: largura, height: 844 } });
    await tela.goto(`${base}/material/${pasta}/`, { waitUntil: 'networkidle' });
    await tela.evaluate(() => document.fonts.ready);
    const t = await tela.evaluate(() => ({
      lado: document.documentElement.scrollWidth > innerWidth,
      faixas: [...document.querySelectorAll('.foto')].filter(f => f.getBoundingClientRect().height < 80).length,
    }));
    if (t.lado) erro(`${nome}: a ${largura} px, a página rola para o lado`);
    if (t.faixas) erro(`${nome}: a ${largura} px, ${t.faixas} foto(s) com menos de 80 px de altura`);
    if (capturas && largura === 390) await tela.screenshot({ path: path.join(capturas, `${pasta}-celular.jpg`), type: 'jpeg', quality: 70, fullPage: true });
    await tela.close();
  }

  if (capturas) for (const [i, s] of (await pagina.$$('.pagina')).entries()) await s.screenshot({ path: path.join(capturas, `${pasta}-${String(i + 1).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 80 });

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
  const n = pdf.getPageCount(), l = LARGURA, a = ALTURA;
  if (n !== info.paginas) erro(`${nome}: o PDF saiu com ${n} páginas, e a página tem ${info.paginas}`);
  if (pdf.getPages().some(f => Math.abs(f.getWidth() / .75 - l) > 1.5 || Math.abs(f.getHeight() / .75 - a) > 1.5)) erro(`${nome}: uma folha do PDF não é A4 em pé (${l} × ${a} px)`);
  if (final.length > 10 * MB) erro(`${nome}: o PDF tem ${(final.length / MB).toFixed(1)} MB; o limite é 10 MB`);
  else if (final.length > 5 * MB) aviso(`${nome}: o PDF tem ${(final.length / MB).toFixed(1)} MB, acima do alvo de 2 a 5 MB (que é inferência do plano; abaixo de 10 MB, segue)`);
  fs.writeFileSync(path.join(saida, arquivo), final);
  console.log(`${arquivo}: ${n} folhas A4, ${(final.length / MB).toFixed(2)} MB`);
  await pagina.close();
}
await navegador.close();
servidor.close();
if (avisos) console.log(`⚠️ ${avisos} aviso(s) (não bloqueiam).`);
console.log(erros ? `${erros} problema(s) no material.` : 'O material está conferido.');
process.exit(erros ? 1 : 0);
