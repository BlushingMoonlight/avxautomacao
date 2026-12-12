// Gera o logo quadrado "AVX." para o Google (o "logo" do JSON-LD da página inicial), DEC-237.
// 512 × 512 px em PNG: o "AVX." do topo do site (Inter servida pelo site, peso e letter-spacing dos tokens),
// as letras em --bone e o ponto em --avx, sobre o --ink, com margem. As cores vêm de assets/design/tokens.css.
// Roda na máquina de quem muda o logo (o PNG entra no repositório; nenhuma Action gera):
//   npm install --no-save playwright && npx playwright install chromium   (uma vez)
//   node scripts/logo_quadrado.mjs   (grava assets/logo-avx-quadrado.png)
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { chromium } from 'playwright';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const tokens = readFileSync(join(raiz, 'assets/design/tokens.css'), 'utf8');
const token = (nome) => {
  const m = tokens.match(new RegExp(`--${nome}:\\s*([^;]+);`));
  if (!m) throw new Error(`Token --${nome} não achado em tokens.css`);
  return m[1].trim();
};
const fonte = pathToFileURL(join(raiz, 'assets/fontes/inter-variavel.woff2')).href;

const html = `<!DOCTYPE html><html><head><style>
@font-face { font-family: 'Inter'; src: url('${fonte}') format('woff2'); font-weight: 300 700; }
html, body { margin: 0; width: 512px; height: 512px; background: ${token('ink')}; }
body { display: flex; align-items: center; justify-content: center; }
.logo { font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif; font-size: 150px; line-height: 1;
  font-weight: ${token('peso-forte')}; letter-spacing: ${token('ls-display')}; color: ${token('bone')};
  /* o ponto ocupa menos que uma letra: o deslocamento centraliza o "AVX" a olho */
  transform: translateX(8px); }
.ponto { color: ${token('avx')}; }
</style></head><body><div class="logo">AVX<span class="ponto">.</span></div></body></html>`;

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
await pagina.setContent(html, { waitUntil: 'load' });
await pagina.evaluate(() => document.fonts.ready);
const caixa = await pagina.locator('.logo').boundingBox();
if (caixa.x < 64 || caixa.x + caixa.width > 448) throw new Error('O logo passou da margem de 64 px');
await pagina.screenshot({ path: join(raiz, 'assets/logo-avx-quadrado.png'), omitBackground: false });
await navegador.close();
console.log(`Gravado assets/logo-avx-quadrado.png (512 × 512; logo com ${Math.round(caixa.width)} px de largura).`);
