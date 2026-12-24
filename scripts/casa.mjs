// As imagens da casa do Início (DEC-265): escreve no index.html as imagens de cada parada, a partir do manifesto
// (scripts/casa.json, gerado pelo scripts/casa_imagens.py), e confere o que pode ir ao ar. Só Node, sem dependência.
//   node scripts/casa.mjs --gravar    escreve as imagens entre os marcadores <!-- casa:parada --> do index.html
//   node scripts/casa.mjs             confere: o HTML igual ao manifesto, os arquivos e o peso (o verificar_site.mjs roda o mesmo)
//   node scripts/casa.mjs --no-ar     confere também que toda imagem é o render de verdade: maquete não vai ao ar (a Action
//                                     "Conferir pull request" roda no PR pronto para o Merge, e a que publica, antes de publicar)
// Os tetos: 12 MB no computador e 5 MB no celular, a casa inteira; 400 KB na primeira tela (a página, o estilo, os scripts,
// a fonte e a imagem do exterior com as luzes dela; o texto, comprimido como o GitHub Pages manda).
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { pathToFileURL } from 'node:url';

const MANIFESTO = 'scripts/casa.json', PASTA = 'assets/casa';
export const TETO = { computador: 12 * 1024, celular: 5 * 1024, primeiraTela: 400 };   // KB
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const EM_PE = '(orientation: portrait)';
// A largura com que a imagem aparece: ela cobre a tela inteira (deitada) ou o alto dela (em pé)
const SIZES = { deitada: r => `max(100vw, ${Math.ceil(r * 100)}vh)`, 'em-pe': r => `(min-width: 700px) max(100vw, ${Math.ceil(r * 74)}vh), max(60vw, ${Math.ceil(r * 74 * 0.6)}vh)` };   // em pé, o iPad recebe a largura inteira; o celular, 60% dela: na tela densa a cena escura não perde nada, e a rede lenta ganha
const FIM = { deitada: '', 'em-pe': '-pe' };

function imagem(m, parada, camada, i) {
  const p = m.paradas[parada], nome = `${parada}-${camada}`, arq = m.arquivos[nome];
  if (!arq || !arq.deitada) throw new Error(`${MANIFESTO}: falta a imagem ${nome} (deitada)`);
  const fontes = [];
  for (const forma of ['em-pe', 'deitada']) {
    const f = arq[forma]; if (!f) continue;
    const maior = f.tamanhos.at(-1), sizes = SIZES[forma](maior.l / maior.a);
    for (const x of ['avif', 'webp']) fontes.push(`<source type="image/${x}"${forma === 'em-pe' ? ` media="${EM_PE}"` : ''} srcset="${f.tamanhos.map(t => `${PASTA}/${nome}${FIM[forma]}-${t.l}.${x} ${t.l}w`).join(', ')}" sizes="${sizes}">`);
  }
  const base = i === 0, maior = arq.deitada.tamanhos.at(-1), reserva = Math.min(1280, maior.l);
  const src = base ? `${nome}-${reserva}.jpg` : `${nome}-${arq.deitada.tamanhos[0].l}.webp`;
  const classe = base ? '' : ` class="${p.troca === camada ? 'troca' : 'luz'}" data-camada="${nome}"`;
  const pressa = parada === 'exterior' ? (base ? ' fetchpriority="high"' : ' fetchpriority="low"') : ' loading="lazy"';
  return `<picture>${fontes.join('')}<img${classe} src="${PASTA}/${src}" width="${maior.l}" height="${maior.a}" alt="${base ? esc(p.alt) : ''}"${pressa} decoding="async"></picture>`;
}
// O pedido antecipado da imagem da abertura: em pé ou deitada, no tamanho que o navegador vai usar
const DEITADA = '(orientation: landscape)';
function preload(m) {
  const a = m.arquivos['exterior-base'];
  const linha = (forma, media) => { const f = a[forma], g = f.tamanhos.at(-1); return `<link rel="preload" as="image" type="image/avif"${media ? ` media="${media}"` : ''} imagesrcset="${f.tamanhos.map(t => `${PASTA}/exterior-base${FIM[forma]}-${t.l}.avif ${t.l}w`).join(', ')}" imagesizes="${SIZES[forma](g.l / g.a)}" fetchpriority="high">`; };
  return '\n' + (a['em-pe'] ? [linha('em-pe', EM_PE), linha('deitada', DEITADA)] : [linha('deitada', '')]).join('\n') + '\n';
}
function bloco(m, parada) {
  const p = m.paradas[parada], a = p.aparelho;
  const ponto = a ? `\n<div class="marca" aria-hidden="true" data-x="${a.x}" data-y="${a.y}"${a.pe ? ` data-x-pe="${a.pe.x}" data-y-pe="${a.pe.y}"` : ''}><i></i><span>${esc(a.nome)}</span></div>` : '';
  const v = m.movimento?.[parada], move = v ? ` data-movimento="${v.quadros};${v.camadas.join(',')}"` : '';   // os quadros do que se move (assets/app/movimento.js)
  return `\n<div class="cena" data-foco="${p.foco}"${move}>\n${p.camadas.map((c, i) => imagem(m, parada, c, i)).join('\n')}${ponto}\n</div>\n`;
}
export function montar(html = fs.readFileSync('index.html', 'utf8'), m = JSON.parse(fs.readFileSync(MANIFESTO, 'utf8'))) {
  for (const parada of ['preload', ...Object.keys(m.paradas)]) {
    const de = `<!-- casa:${parada} -->`, ate = `<!-- /casa:${parada} -->`, a = html.indexOf(de), b = html.indexOf(ate);
    if (a < 0 || b < a) throw new Error(`index.html: faltam os marcadores ${de} e ${ate}`);
    html = html.slice(0, a + de.length) + (parada === 'preload' ? preload(m) : bloco(m, parada)) + html.slice(b);
  }
  return html;
}

export function conferir({ noAr = false } = {}) {
  const erros = [], avisos = [], m = JSON.parse(fs.readFileSync(MANIFESTO, 'utf8')), html = fs.readFileSync('index.html', 'utf8');
  if (montar(html, m) !== html) erros.push('index.html: as imagens da casa não batem com o scripts/casa.json; rode node scripts/casa.mjs --gravar');
  const usados = new Set(), provisorias = [], soma = { computador: 0, celular: 0 };
  let heroi = { computador: 0, celular: 0 };
  for (const [parada, p] of Object.entries(m.paradas)) p.camadas.forEach((camada, i) => {
    const nome = `${parada}-${camada}`, arq = m.arquivos[nome] || {};
    for (const [forma, f] of Object.entries(arq)) {
      if (f.origem !== 'render') provisorias.push(`${nome} (${f.origem})`);
      for (const t of f.tamanhos) for (const x of ['avif', 'webp']) {
        const c = `${PASTA}/${nome}${FIM[forma]}-${t.l}.${x}`; usados.add(c);
        if (!fs.existsSync(c)) erros.push(`${c}: está no manifesto e não existe`);
        else if (fs.statSync(c).size !== t[x]) erros.push(`${c}: o tamanho não bate com o manifesto; rode o scripts/casa_imagens.py`);
      }
    }
    if (arq.deitada && i === 0) { const c = `${PASTA}/${nome}-${Math.min(1280, arq.deitada.tamanhos.at(-1).l)}.jpg`; usados.add(c); if (!fs.existsSync(c)) erros.push(`${c}: falta a reserva em jpeg`); }
    // o pior caso: a maior versão, em webp (quem não abre avif)
    for (const [onde, f] of [['computador', arq.deitada], ['celular', arq['em-pe'] || arq.deitada]]) if (f) {
      soma[onde] += f.tamanhos.at(-1).webp / 1024; if (parada === 'exterior') heroi[onde] += f.tamanhos.at(-1).avif / 1024;
    }
  });
  // Os quadros do que se move: todos no lugar, com o peso anotado, e nada sobrando
  const MOVE = `${PASTA}/movimento`, quadros = new Set();
  for (const [parada, v] of Object.entries(m.movimento || {})) for (const [forma, onde] of [['deitada', 'computador'], ['em-pe', 'celular']]) {
    let bytes = 0; for (const c of v.camadas) for (let n = 1; n <= v.quadros; n++) { const f = `${parada}${FIM[forma]}-${c}-${String(n).padStart(2, '0')}.avif`; quadros.add(f); if (fs.existsSync(`${MOVE}/${f}`)) bytes += fs.statSync(`${MOVE}/${f}`).size; else erros.push(`${MOVE}/${f}: falta este quadro`); }
    if (bytes !== v.bytes[forma]) erros.push(`${MOVE}: o peso de ${parada} (${forma}) não bate com o manifesto; rode o scripts/casa_imagens.py --movimento`); soma[onde] += bytes / 1024;
  }
  if (fs.existsSync(MOVE)) { usados.add(MOVE); for (const f of fs.readdirSync(MOVE)) if (!quadros.has(f)) erros.push(`${MOVE}/${f}: sobra; nenhum movimento usa`); }
  for (const f of fs.readdirSync(PASTA)) if (!usados.has(`${PASTA}/${f}`)) erros.push(`${PASTA}/${f}: sobra; nenhuma parada usa`);
  for (const k of ['computador', 'celular']) if (soma[k] > TETO[k]) erros.push(`a casa pesa ${Math.round(soma[k])} KB no ${k}; o teto é ${TETO[k]} KB`);
  // A primeira tela: o que a abertura baixa, com o texto comprimido
  const texto = f => zlib.gzipSync(fs.readFileSync(f)).length / 1024, vistos = new Set();
  let abre = texto('index.html') + fs.statSync('assets/fontes/inter-variavel.woff2').size / 1024;
  const puxar = f => { if (vistos.has(f) || !fs.existsSync(f)) return; vistos.add(f); abre += texto(f); if (f.endsWith('.js')) for (const x of fs.readFileSync(f, 'utf8').matchAll(/^import .* from '([^']+)'/gm)) puxar(path.posix.join(path.posix.dirname(f), x[1])); };
  for (const x of html.matchAll(/<link rel="stylesheet" href="([^"]+)"|<script[^>]*\ssrc="([^"]+)"/g)) puxar(x[1] || x[2]);
  for (const k of ['computador', 'celular']) if (abre + heroi[k] > TETO.primeiraTela) erros.push(`a primeira tela pesa ${Math.round(abre + heroi[k])} KB no ${k}; o teto é ${TETO.primeiraTela} KB`);
  if (provisorias.length) (noAr ? erros : avisos).push(`casa: ${provisorias.length} imagens ainda não são o render de verdade, e maquete não vai ao ar: ${provisorias.join(', ')}`);
  return { erros, avisos, medidas: { ...Object.fromEntries(Object.entries(soma).map(([k, v]) => [k, Math.round(v)])), primeiraTela: { computador: Math.round(abre + heroi.computador), celular: Math.round(abre + heroi.celular) } } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--gravar')) { fs.writeFileSync('index.html', montar()); console.log('As imagens da casa estão no index.html.'); }
  const { erros, avisos, medidas } = conferir({ noAr: process.argv.includes('--no-ar') });
  avisos.forEach(a => console.log('::warning::' + a)); erros.forEach(e => console.log('::error::' + e));
  console.log('Peso em KB: ' + JSON.stringify(medidas));
  process.exit(erros.length ? 1 : 0);
}
