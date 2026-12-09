// Monta as perguntas frequentes da página inicial (index.html, a seção #duvidas) e o FAQPage dos dados estruturados, a
// partir do scripts/faq.json. O faq.json é gerado do conhecimento da Maria (maria/conhecimento.md deste
// repositório, as respostas com "site: sim" ou "site: só") pelo node scripts/maria_conhecimento.mjs --faq scripts/faq.json
// (DEC-203; o mesmo caminho do site do RXSync). O texto muda no conhecimento, por PR; depois se gera o faq.json e se
// monta de novo. Nunca edite as perguntas à mão.
// Uso: node scripts/faq_montar.mjs (grava o index.html) · node scripts/faq_montar.mjs --conferir (só confere; o
// verificar_site.mjs chama o mesmo e acusa o FAQ diferente do arquivo).
// Sem JavaScript: cada pergunta abre e fecha com <details>.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/ /g, '&nbsp;');

export function montar(html = fs.readFileSync('index.html', 'utf8'), faq = JSON.parse(fs.readFileSync('scripts/faq.json', 'utf8')).respostas) {
  if (!Array.isArray(faq) || !faq.length) throw new Error('scripts/faq.json: nenhuma resposta');
  const ids = new Set();
  for (const r of faq) {
    if (!/^R-\d{3,4}$/.test(r.id || '') || ids.has(r.id)) throw new Error(`scripts/faq.json: id ausente ou repetido (${r.id})`); ids.add(r.id);
    if (!/\?$/.test(r.pergunta || '') || !(r.resposta || '').trim()) throw new Error(`scripts/faq.json, ${r.id}: a pergunta termina em "?" e a resposta não é vazia`);
  }
  // As perguntas na página
  const itens = faq.map(r => `    <details class="faq-item" id="faq-${r.id.toLowerCase()}">\n      <summary>${esc(r.pergunta)}</summary>\n      <p>${esc(r.resposta)}</p>\n    </details>\n`).join('');
  const ini = html.indexOf('<div class="faq-lista">\n'), fim = html.indexOf('  </div>\n  <p class="faq-mais">', ini);
  if (ini < 0 || fim < 0) throw new Error('index.html: não achei a lista das perguntas (faq-lista e faq-mais)');
  let novo = html.slice(0, ini + '<div class="faq-lista">\n'.length) + itens + html.slice(fim);
  // O FAQPage dos dados estruturados, na mesma ordem e com o mesmo texto (o Google só aceita o que aparece na página)
  const ld = faq.map(r => `        {\n          "@type": "Question",\n          "name": ${JSON.stringify(r.pergunta)},\n          "acceptedAnswer": {\n            "@type": "Answer",\n            "text": ${JSON.stringify(r.resposta)}\n          }\n        }`).join(',\n');
  const k = novo.indexOf('"@type": "FAQPage",'), a0 = novo.indexOf('"mainEntity": [\n', k), a1 = novo.indexOf('\n      ]\n', a0);
  if (k < 0 || a0 < 0 || a1 < 0) throw new Error('index.html: não achei o FAQPage dos dados estruturados');
  novo = novo.slice(0, a0 + '"mainEntity": [\n'.length) + ld + novo.slice(a1);
  return novo;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const atual = fs.readFileSync('index.html', 'utf8'), novo = montar(atual);
  if (process.argv[2] === '--conferir') { if (novo !== atual) { console.log('❌ index.html: as perguntas frequentes não batem com o scripts/faq.json; rode node scripts/faq_montar.mjs'); process.exit(1); } console.log('Perguntas frequentes: iguais ao scripts/faq.json.'); }
  else { fs.writeFileSync('index.html', novo); console.log(novo === atual ? 'Perguntas frequentes: nada mudou.' : 'Perguntas frequentes montadas no index.html a partir do scripts/faq.json.'); }
}
