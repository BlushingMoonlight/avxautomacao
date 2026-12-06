// Conferência do sistema de design (ADR 0004; a pesquisa de design do avxautomacao-sistema, docs/design/pesquisa.md):
// - o contraste da WCAG 2.2, par por par, nos dois modos dos tokens (assets/design/tokens.css): 4,5:1 para texto,
//   3:1 para bordas de controle, foco e o acento como texto grande;
// - nenhum valor fora dos tokens nos componentes e nos protótipos (cor, tamanho de letra, letter-spacing, tempo);
// - a letra nunca abaixo de 12 px; os alvos com a altura mínima de 44 px (--alvo);
// - o "menos movimento" zerando os tempos; os protótipos com noindex e fora do sitemap;
// - as folhas da moldura das pranchetas (prototipo/*.css) também só com tokens;
// - o material de vendas (material/, DEC-177 do sistema), a folha e as páginas, também só com tokens;
// - os guias (guias/, DEC-203 do sistema): a folha assets/guias.css só com tokens, e as páginas com os tokens e os
//   componentes e nenhum estilo dentro da página.
// Como rodar: node scripts/verificar_design.mjs (a Action "Conferir pull request" roda em todo PR).
import fs from 'node:fs'; import path from 'node:path';
let erros = 0;
const erro = m => { erros++; console.log('::error::' + m); };
const TOKENS = 'assets/design/tokens.css', COMPONENTES = 'assets/design/componentes.css';
const tokens = fs.readFileSync(TOKENS, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

// Os blocos de variáveis: o :root (o escuro da marca) e o primeiro bloco do claro.
const vars = bloco => Object.fromEntries([...bloco.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]));
const raiz = vars(tokens.match(/:root\s*\{([\s\S]*?)\n\}/)[1]);
const blocoClaro = tokens.match(/:root\[data-tema="claro"\][^{]*\{([\s\S]*?)\n\}/);
if (!blocoClaro) erro(`${TOKENS}: falta o bloco do modo claro (:root[data-tema="claro"])`);
// O site é só escuro (DEC-143): nenhum seletor do claro pode valer para data-superficie="site".
for (const m of tokens.matchAll(/([^{}]*)\{/g)) for (const sel of m[1].split(',').map(s => s.trim()))
  if (/data-tema="claro"/.test(sel) && !/:not\(\[data-superficie="site"\]\)/.test(sel)) erro(`${TOKENS}: o seletor "${sel}" deixa o site no claro; o site é só escuro (DEC-143)`);
const modos = { escuro: raiz, claro: { ...raiz, ...vars(blocoClaro ? blocoClaro[1] : '') } };
// O claro do App AVX (seguindo o celular) tem de ser igual ao claro forçado.
const blocoApp = tokens.match(/@media \(prefers-color-scheme: light\)\s*\{[^{]*\{([\s\S]*?)\n  \}/);
if (!blocoApp) erro(`${TOKENS}: falta o claro do App AVX que segue o celular (prefers-color-scheme: light)`);
else { const a = vars(blocoApp[1]), c = vars(blocoClaro[1]); for (const k of new Set([...Object.keys(a), ...Object.keys(c)])) if (a[k] !== c[k]) erro(`${TOKENS}: o claro do App AVX difere do claro forçado em ${k}`); }

// Cor: #hex ou rgba(); var() resolvido no modo. Transparência, misturada sobre o fundo do par.
const cor = (v, m, prof = 0) => {
  if (prof > 10) return null;
  const r = v.match(/^var\((--[\w-]+)\)$/); if (r) return m[r[1]] ? cor(m[r[1]], m, prof + 1) : null;
  let h = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (h) { let x = h[1]; if (x.length === 3) x = [...x].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16)).concat(1); }
  h = v.match(/^rgba?\(([^)]+)\)$/);
  if (h) { const p = h[1].split(/[\s,\/]+/).filter(Boolean).map(s => s.endsWith('%') ? parseFloat(s) / 100 : Number(s)); if (p.length < 3 || p.some(n => !Number.isFinite(n))) return null; return [p[0], p[1], p[2], p[3] ?? 1]; }
  return null;
};
const sobre = (c, f) => c[3] >= 1 ? c : [0, 1, 2].map(i => c[i] * c[3] + f[i] * (1 - c[3])).concat(1);
const lum = c => { const [r, g, b] = c.slice(0, 3).map(x => { x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const razao = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const PARES = [
  ...['--fundo', '--superficie', '--superficie-2'].flatMap(f => ['--texto', '--texto-2', '--texto-3'].map(t => [t, f, 4.5, 'texto'])),
  ...['--fundo', '--superficie', '--superficie-2'].map(f => ['--borda-controle', f, 3, 'borda de controle']),
  ...['--fundo', '--superficie', '--superficie-2'].map(f => ['--foco', f, 3, 'foco']),
  ...['--fundo', '--superficie', '--superficie-2'].map(f => ['--acento', f, 3, 'acento (texto grande, controle, régua)']),
  ['--texto-sobre-acento', '--acento', 4.5, 'texto no botão principal'],
  ['--texto-sobre-acento', '--acento-hover', 4.5, 'texto no botão principal (hover)'],
  ...['--estado-alerta', '--estado-ok', '--estado-neutro'].map(e => ['--texto-sobre-estado', e, 4.5, 'texto do selo']),
];
for (const [nome, m] of Object.entries(modos)) for (const [t, f, min, uso] of PARES) {
  const fc = cor(m[f] || '', m), tc0 = cor(m[t] || '', m);
  if (!fc || !tc0) { erro(`${TOKENS}: ${nome}: não consegui ler ${t} ou ${f}`); continue; }
  const fundoBase = sobre(fc, cor(m['--fundo'], m)), r = razao(sobre(tc0, fundoBase), fundoBase);
  if (!(r >= min)) erro(`${TOKENS}: ${nome}: ${t} sobre ${f} tem contraste ${r.toFixed(2)}:1; o mínimo para ${uso} é ${min}:1`);
}

// A letra: nenhum token de tamanho abaixo de 12 px (.75rem); no clamp, conta o mínimo.
for (const [k, v] of Object.entries(raiz).filter(([k]) => k.startsWith('--letra-'))) {
  const n = v.match(/^(?:clamp\()?([\d.]+)(rem|px)/); if (!n) { erro(`${TOKENS}: ${k} sem tamanho legível (${v})`); continue; }
  const px = n[2] === 'rem' ? parseFloat(n[1]) * 16 : parseFloat(n[1]);
  if (px < 12) erro(`${TOKENS}: ${k} é ${px} px; o mínimo é 12 px`);
}
// O letter-spacing só na escala fechada da marca (CLAUDE.md).
const ESCALA = ['-.025em', '.02em', '.1em', '.2em', '.26em'];
for (const [k, v] of Object.entries(raiz).filter(([k]) => k.startsWith('--ls-'))) if (!ESCALA.includes(v)) erro(`${TOKENS}: ${k} (${v}) fora da escala ${ESCALA.join(', ')}`);
if (parseFloat(raiz['--alvo']) < 44) erro(`${TOKENS}: --alvo abaixo de 44 px`);
const movimento = tokens.match(/prefers-reduced-motion: reduce\)\s*\{\s*:root\s*\{([\s\S]*?)\}/);
const tempos = movimento ? [...movimento[1].matchAll(/(--tempo-[\w-]+)\s*:\s*([^;]+);/g)] : [];
if (!movimento || !['--tempo-curto', '--tempo-medio'].every(k => tempos.some(t => t[1] === k)) || tempos.some(t => !/^0m?s$/.test(t[2].trim()))) erro(`${TOKENS}: o "menos movimento" precisa zerar --tempo-curto e --tempo-medio`);

// Os componentes e os protótipos: só tokens.
const andar = d => fs.existsSync(d) ? fs.readdirSync(d).flatMap(f => { const p = path.join(d, f); return fs.statSync(p).isDirectory() ? andar(p) : [p]; }) : [];
const prototipos = andar('prototipo').filter(f => f.endsWith('.html'));
const folhasDeProtótipo = andar('prototipo').filter(f => f.endsWith('.css'));
// O material de vendas (DEC-177 do sistema): a folha e as páginas, também só com tokens
const materiais = andar('material').filter(f => f.endsWith('.html'));
const folhasDoMaterial = andar('material').filter(f => f.endsWith('.css'));
for (const f of materiais) if (!/assets\/design\/tokens\.css"/.test(fs.readFileSync(f, 'utf8'))) erro(`${f}: o material carrega tokens.css`);
// Os guias: as páginas montadas (fora as fontes em guias/_fonte/) e a folha deles
const GUIAS_CSS = 'assets/guias.css';
const paginasDeGuia = andar('guias').filter(f => f.endsWith('.html') && !f.split(path.sep).includes('_fonte'));
for (const f of paginasDeGuia) {
  const s = fs.readFileSync(f, 'utf8');
  if (!/href="\/assets\/design\/tokens\.css"/.test(s) || !/href="\/assets\/design\/componentes\.css"/.test(s) || !/href="\/assets\/guias\.css"/.test(s)) erro(`${f}: o guia carrega tokens.css, componentes.css e guias.css`);
  if (/<style|style="/.test(s)) erro(`${f}: estilo dentro da página; o estilo dos guias fica só no ${GUIAS_CSS}`);
  if (!/<html lang="pt-BR" data-superficie="site">/.test(s)) erro(`${f}: o guia é do site, só no escuro (data-superficie="site", DEC-143)`);
}
const folhas = [[COMPONENTES, fs.readFileSync(COMPONENTES, 'utf8')], ...folhasDeProtótipo.map(f => [f, fs.readFileSync(f, 'utf8')]), ...folhasDoMaterial.map(f => [f, fs.readFileSync(f, 'utf8')]), ...(fs.existsSync(GUIAS_CSS) ? [[GUIAS_CSS, fs.readFileSync(GUIAS_CSS, 'utf8')]] : []), ...[...prototipos, ...materiais].map(f => {
  const s = fs.readFileSync(f, 'utf8');
  return [f, [...s.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n') + [...s.matchAll(/style="([^"]*)"/g)].map(m => m[1]).join(';')];
})];
for (const [f, css0] of folhas) {
  const css = css0.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of css.matchAll(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|lab)\(/gi)) erro(`${f}: cor solta (${m[0]}); use um token de tokens.css`);
  for (const m of css.matchAll(/(?:^|[;{\s])font\s*:\s*([^;}]+)/g)) if (m[1].trim() !== 'inherit') erro(`${f}: o atalho font: com valor solto (${m[1].trim()}); use font: inherit e os tokens`);
  for (const m of css.matchAll(/font-size\s*:\s*([^;}]+)/g)) if (!/^(var\(--letra-[\w-]+\)|inherit)$/.test(m[1].trim())) erro(`${f}: font-size fora dos tokens (${m[1].trim()})`);
  for (const m of css.matchAll(/letter-spacing\s*:\s*([^;}]+)/g)) if (!/^var\(--ls-[\w-]+\)$/.test(m[1].trim())) erro(`${f}: letter-spacing fora dos tokens (${m[1].trim()})`);
  for (const m of css.matchAll(/(?:transition|animation)[\w-]*\s*:\s*([^;}]+)/g)) if (/\d+m?s\b/.test(m[1].replace(/var\([^)]*\)/g, ''))) erro(`${f}: tempo de animação fora dos tokens (${m[1].trim()})`);
}
// Os alvos de toque: cada peça que se toca tem a altura mínima de --alvo.
const comp = fs.readFileSync(COMPONENTES, 'utf8');
for (const sel of ['.botao', '.campo__entrada', '.interruptor', '.barra__item', '.link--alvo', '.cena']) {
  const r = comp.match(new RegExp('\\n' + sel.replace('.', '\\.') + '\\s*\\{([^}]*)\\}'));
  if (!r || !/min-height:\s*(?:var\(--alvo(?:-confortavel)?\)|calc\(var\(--alvo(?:-confortavel)?\)\s*\*\s*[1-9][\d.]*\))/.test(r[1])) erro(`${COMPONENTES}: ${sel} precisa de min-height: var(--alvo) (44 px)`);
}
// Os protótipos: noindex, fora do sitemap, com os tokens e os componentes.
const sitemap = fs.existsSync('sitemap.xml') ? fs.readFileSync('sitemap.xml', 'utf8') : '';
for (const f of prototipos) {
  const s = fs.readFileSync(f, 'utf8'), url = f.split(path.sep).join('/');
  if (!/<meta name="robots" content="noindex, nofollow">/.test(s)) erro(`${f}: protótipo sem <meta name="robots" content="noindex, nofollow">`);
  if (sitemap.includes(url.replace(/index\.html$/, ''))) erro(`${f}: protótipo no sitemap.xml`);
  if (!/assets\/design\/tokens\.css"/.test(s) || !/assets\/design\/componentes\.css"/.test(s)) erro(`${f}: o protótipo carrega tokens.css e componentes.css`);
}
console.log(erros ? `${erros} problema(s) no design.` : `Design ok: contraste nos dois modos, ${prototipos.length} protótipo(s), ${materiais.length} material(is) e ${paginasDeGuia.length} página(s) de guia, só tokens.`);
process.exit(erros ? 1 : 0);
