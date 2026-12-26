// Conferência do site em todo pull request: <title>, links e imagens internos, nada de localhost, nenhum WhatsApp nem
// telefone, o padrão de marca (claims, valorização, aviso das marcas, paleta, escala tipográfica, Inter do próprio site),
// o Google Analytics só depois do aceite, a regra de segurança (CSP) de cada página, o sitemap, o formulário na Maria, nada do produto que saiu (DEC-221) e, nos dados estruturados, nada que o site não possa provar; e o GEO (DEC-203 do
// sistema): o robots.txt com os robôs de IA nomeados, as perguntas frequentes iguais ao scripts/faq.json e os guias.
import fs from 'node:fs'; import path from 'node:path';
import { montar as montarFaq } from './faq_montar.mjs';
import { montar as montarGuias, paginasExistentes } from './guias_montar.mjs';
import { conferir as conferirSeo } from './seo.mjs';
import { conferir as conferirCsp } from './csp.mjs';
import { conferir as conferirCasa } from './casa.mjs';
// O formulário vai direto à assistente virtual (a Maria Luísa, o workflow 95 do n8n dela; DEC-222): o
// endereço é público por natureza; a proteção é o cabeçalho de origem, a armadilha contra robô e o limite por hora.
const N8N = 'https://ml-n8nwithpostgres-002353-187-127-49-110.sslip.io';
const FORMULARIO = N8N + '/webhook/ml-08fe6e0c197c19e207d3c921f263ffaabac1510176dd2b92', ORIGEM = 'avx-site-2026';
let erros = 0, avisos = 0;
const erro = m => { erros++; console.log('::error::' + m); };
const aviso = m => { avisos++; console.log('::warning::' + m); };
const andar = (d, pular) => fs.readdirSync(d).flatMap(f => { const p = path.join(d, f); if (pular(f)) return []; return fs.statSync(p).isDirectory() ? andar(p, pular) : [p]; });
const todos = andar('.', f => f.startsWith('.') || f === 'node_modules' || f === 'scripts');
// As fontes dos guias (guias/_fonte/, o molde) não são página: ficam fora da publicação.
const htmls = todos.filter(f => f.endsWith('.html') && !f.split(path.sep).join('/').startsWith('guias/_fonte/'));
// Texto que aparece na tela: sem <script>, <style>, comentários e marcação.
// A página com os scripts do próprio site que ela carrega: o Início não tem script escrito na página (DEC-265)
const comScripts = f => { const s = fs.readFileSync(f, 'utf8'); return [s, ...[...s.matchAll(/<script[^>]*\ssrc="(?!https?:)\/?([^"]+)"/g)].map(m => m[1]).filter(a => fs.existsSync(a)).map(a => fs.readFileSync(a, 'utf8'))].join('\n'); };
const visivel = s => s.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ');
const MARCAS = /\b(Rolls-Royce|Patek Philippe|Tesla|Palantir|Anduril|SpaceX|Starlink)\b/g;
const AVISO_MARCAS = 'A AVX não possui vínculo, parceria ou endosso oficial dessas marcas.';
const FONTE_VALORIZACAO = 'Média apurada em imóveis automatizados pela AVX e decorados para venda no litoral de Santa Catarina';
// Faixa de compatíveis (decisão do Jean): marca citada como compatibilidade leva esta linha, não o aviso de inspiração.
const LINHA_COMPATIBILIDADE = 'As marcas citadas pertencem aos seus donos. Compatibilidade, sem vínculo oficial.';
// Paleta (15.4) + cores de categoria e de estado (funcionais); #000 e #FFF só para máscara e texto sobre o vermelho.
const CORES = new Set(['0B0B0C', '141416', '111113', 'F0EDE7', 'ECE8E1', 'B6B2AA', '8D8980', 'DA291C', 'C1241A', '76AFA5', 'C0A87A', '8FA987', '7FA6B8', '9A8FAE', 'B88A9E', '9FE0B4', 'F0A89F', /* o aplicativo da demonstração, de interface (DEC-265) */ '131315', '202023', '333337', '050506', 'B9A7E0', '8FC3E8', '9CCFA6', '8FB4F0', 'E9C69A', '000', '000000', 'FFF', 'FFFFFF']);
// Escala fechada de letter-spacing (15.5)
const ESCALA = new Set(['-.025em', '.02em', '.1em', '.2em', '.26em']);
for (const f of htmls) {
  const s = fs.readFileSync(f, 'utf8'), texto = visivel(s);
  if (!/<title>[^<]+<\/title>/i.test(s)) erro(`${f}: página sem <title>`);
  for (const m of s.matchAll(/\b(?:href|src)\s*=\s*"([^"]+)"/gi)) {
    let u = m[1].trim();
    if (!u || /^(https?:|mailto:|tel:|#|javascript:|data:|\/\/|\{|\$)/i.test(u) || /['+]/.test(u) || u.includes('${')) continue;
    u = u.split('#')[0].split('?')[0]; if (!u) continue;
    let alvo = u.startsWith('/') ? path.join('.', u) : path.join(path.dirname(f), u);
    try { alvo = decodeURIComponent(alvo); } catch {}
    if (fs.existsSync(alvo) && fs.statSync(alvo).isDirectory()) alvo = path.join(alvo, 'index.html');
    if (!fs.existsSync(alvo) && !fs.existsSync(alvo + '.html')) erro(`${f}: link para "${m[1]}", que não existe no repositório`);
  }
  if (/https?:\/\/(localhost|127\.0\.0\.1)/i.test(s)) erro(`${f}: tem endereço de teste (localhost)`);
  for (const m of s.matchAll(/https?:\/\/[a-z0-9.-]*sslip\.io/gi)) if (m[0] !== N8N) erro(`${f}: aponta para outro n8n (${m[0]})`);
  // WhatsApp nunca no site (padrão de marca 15.3): nem link, nem a palavra, nem número de telefone na tela.
  // O exemplo do campo de telefone (0000-0000) não conta.
  const wa = s.match(/wa\.me|api\.whatsapp|whatsapp:\/\/|\btel:|whatsapp/i);
  if (wa) erro(`${f}: WhatsApp ou telefone não pode aparecer no site (achei "${wa[0]}"); o canal é o formulário`);
  for (const m of texto.matchAll(/(?:\+?55\s?)?\(?\b\d{2}\)?\s?9?\s?\d{4}[-\s.]\d{4}\b/g)) if (!/0000[-\s.]0000$/.test(m[0])) erro(`${f}: número de telefone na página (${m[0].trim()})`);
  // Valorização (15.2): só "valorização estimada de até 11,3%*", com a fonte na mesma página.
  for (const m of s.matchAll(/valoriza[çc][ãa]o.{0,40}/gi)) if (!/^valorização estimada de até 11,3%\*/i.test(m[0])) erro(`${f}: "valorização" fora da redação fechada ("valorização estimada de até 11,3%*"): ${m[0]}`);
  if (/valoriza[çc][ãa]o/i.test(s) && !s.includes(FONTE_VALORIZACAO)) erro(`${f}: cita a valorização sem a fonte do asterisco ("${FONTE_VALORIZACAO}")`);
  // Marcas de referência (15.2): como inspiração, com o aviso de não vínculo. A faixa de compatíveis (.marquee) cita
  // marcas como compatibilidade e leva a linha de compatibilidade logo abaixo (decisão do Jean).
  let semFaixa = s;
  if (s.includes(LINHA_COMPATIBILIDADE)) semFaixa = s.replace(/<div class="marquee">[\s\S]*?<\/div>/, ' ');
  else if (/<div class="marquee">/.test(s)) erro(`${f}: a faixa de compatíveis precisa da linha "${LINHA_COMPATIBILIDADE}"`);
  // Das marcas de referência, só a Starlink é também compatível (DEC-260); e a faixa é "compatibilidade"
  const foraDaFaixa = [...visivel((s.match(/<div class="marquee">[\s\S]*?<\/div>/) || [''])[0]).matchAll(MARCAS)].map(m => m[1]).filter(m => m !== 'Starlink');
  if (foraDaFaixa.length) erro(`${f}: ${foraDaFaixa.join(', ')} na faixa de compatíveis; é só inspiração (DEC-260)`);
  if (/integraç(ão|ões) nativas?/i.test(texto)) erro(`${f}: "integração nativa"; é "compatibilidade" (DEC-260)`);
  if (/único app(?!licativo)/i.test(texto)) erro(`${f}: "um único App AVX"; é "app no celular, voz e toque no interruptor" (DEC-260)`);
  const marcas = [...new Set([...visivel(semFaixa).matchAll(MARCAS)].map(m => m[1]))];
  if (marcas.length && !texto.replace(/\s+/g, ' ').includes(AVISO_MARCAS)) erro(`${f}: cita ${marcas.join(', ')} sem o aviso "${AVISO_MARCAS}"`);
  // "Bespoke" com maiúscula (15.1)
  for (const m of texto.matchAll(/\bbespoke\b/g)) erro(`${f}: "bespoke" com minúscula; é "Bespoke"`);
  for (const m of s.matchAll(/(?:title|alt|content|aria-label)="[^"]*\bbespoke\b/g)) erro(`${f}: "bespoke" com minúscula num atributo`);
  // Tipografia (15.5): a Inter vem do próprio site (assets/fontes), nunca do Google Fonts
  if (/fonts\.(googleapis|gstatic)\.com/.test(s)) erro(`${f}: carrega a fonte do Google; use assets/fontes/fontes.css`);
  if (!/<link rel="stylesheet" href="(?:\/|(?:\.\.\/)*)assets\/fontes\/fontes\.css">/.test(s)) erro(`${f}: falta a fonte do próprio site (assets/fontes/fontes.css)`);
  // Paleta e escala tipográfica no CSS da página
  const css = [...s.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n') + [...s.matchAll(/style="([^"]*)"/g)].map(m => m[1]).join(';');
  for (const m of css.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) if (!CORES.has(m[1].toUpperCase())) erro(`${f}: cor fora da paleta (#${m[1]})`);
  for (const m of css.matchAll(/letter-spacing:\s*([^;}"]+)/g)) { const v = m[1].trim(); if (!ESCALA.has(v) && v !== 'inherit' && !/^var\(--ls-/.test(v)) erro(`${f}: letter-spacing fora da escala (${v}; só -.025em, .02em, .1em, .2em, .26em)`); }
  // Google Analytics em modo básico (decisão do Jean): nada carregado antes do aceite. O script do Google só entra pela
  // avxCarregarGA(), chamada no aceite.
  if (/<script[^>]*src="https:\/\/www\.googletagmanager\.com/.test(s)) erro(`${f}: o Google Analytics carrega antes do aceite (tire o <script src> do googletagmanager; use a avxCarregarGA)`);
  if (/googletagmanager/.test(s) && !/function avxCarregarGA\(\)/.test(comScripts(f))) erro(`${f}: o Google Analytics precisa passar pela avxCarregarGA() (só depois do aceite)`);
  // Nenhum script de fora carregado de saída (ícones dentro da página; o jsPDF só no "Baixar PDF")
  for (const m of s.matchAll(/<script[^>]*\bsrc="(https?:[^"]+)"/g)) erro(`${f}: script de fora carregado de saída (${m[1]})`);
  // Fotos do banco de imagens com a legenda "Imagem ilustrativa"
  if (/images\.unsplash\.com/.test(s)) erro(`${f}: foto do banco de imagens carregada de fora; ela mora em assets/fotos/ (DEC-259)`);
  { const fotos = (s.match(/<figure class="(?:site-imagem|foto)\b/g) || []).length, legendas = (s.match(/>Imagem ilustrativa</g) || []).length; if (legendas < fotos) erro(`${f}: ${fotos} fotos do banco de imagens e só ${legendas} legendas "Imagem ilustrativa"`); }
  // Portfólio sem nome de construtora (decisão do Jean)
  if (/Construtora/.test(texto)) erro(`${f}: cita construtora (o portfólio não leva o nome das construtoras)`);
  // "Certificações" leva à lista, não a "#"
  if (/>Certificações</.test(s) && (/href="#">Certificações</.test(s) || !/id="certificacoes"/.test(s))) erro(`${f}: o link "Certificações" leva à lista (#certificacoes)`);
  // Certificações da AVX: só as que ela tem (decisão do Jean). LEED, PMI e LGPD ficam em "Normas e métodos que seguimos",
  // nunca como certificação. Certificação nova entra aqui antes de entrar na página.
  const CERTIFICACOES = ['ISO 9001', 'ISO 27001'];
  const grupo = s.match(/<h2[^>]*>Certificações<\/h2>\s*<ul[^>]*>([\s\S]*?)<\/ul>/);
  if (grupo) for (const m of grupo[1].matchAll(/<b>([^<]+)<\/b>/g)) if (!CERTIFICACOES.includes(m[1].trim())) erro(`${f}: "${m[1].trim()}" está em "Certificações", mas a AVX só tem ${CERTIFICACOES.join(' e ')}`);
  // Também as normas (NR-10, NR-12, NBR 5410) e o Padrão AVX, que são o que a AVX segue, nunca certificação dela.
  const NORMAS = '(LEED|PMI|LGPD|NR-10|NR-12|NBR 5410|Padrão AVX)';
  for (const m of texto.replace(/\s+/g, ' ').matchAll(new RegExp(`${NORMAS}[^.]{0,40}certifica|certifica\\w*[^.]{0,40}${NORMAS}`, 'gi'))) erro(`${f}: ${m[1] || m[2]} aparece como certificação da AVX ("${m[0]}"); é norma ou método que seguimos`);
}
// Documentos legais: versão e data no topo; os links do rodapé e o "Saiba mais" dos cookies levam a eles.
// Ponto ainda em aberto (class="confirmar") só avisa: quem decide publicar é o Jean.
for (const doc of ['privacidade.html', 'termos.html']) {
  if (!fs.existsSync(doc)) { erro(`${doc}: não existe`); continue; }
  const s = fs.readFileSync(doc, 'utf8');
  if (!/Versão \d{4}-\d{2}-v\d+ · Vigente a partir de \d{1,2} de [a-zç]+ de \d{4}/.test(s)) erro(`${doc}: falta "Versão AAAA-MM-vN · Vigente a partir de D de mês de AAAA" no topo`);
  if (!/href="assets\/documento\.css"/.test(s)) erro(`${doc}: falta o estilo dos documentos (assets/documento.css)`);
  if (/googletagmanager/.test(s)) erro(`${doc}: o documento legal não carrega o Google Analytics`);
  if (!/href="assets\/site\.css"/.test(s) || !/<header class="site-topo"/.test(s) || !/<footer class="miolo site-rodape">/.test(s)) erro(`${doc}: o documento usa o topo e o rodapé do Início (assets/site.css, site-topo e site-rodape, DEC-234)`);
  const abertos = (s.match(/class="confirmar"/g) || []).length;
  if (abertos) aviso(`${doc}: ${abertos} ponto(s) "a confirmar" ainda em aberto (preencha antes do Merge)`);
}
for (const f of ['index.html', 'catalogo.html']) {
  if (!fs.existsSync(f)) continue;
  const s = fs.readFileSync(f, 'utf8');
  if (!/<a href="privacidade\.html">Privacidade<\/a>/.test(s)) erro(`${f}: o link "Privacidade" do rodapé leva a privacidade.html`);
  if (!/<a href="termos\.html">Termos de Uso<\/a>/.test(s)) erro(`${f}: o link "Termos de Uso" do rodapé leva a termos.html`);
  if (/id="cookie-banner"/.test(s) && !/<a href="privacidade\.html#cookies">Saiba mais<\/a>/.test(s)) erro(`${f}: o "Saiba mais" do aviso de cookies leva a privacidade.html#cookies`);
}
// O topo e o rodapé do site novo, iguais em todas as páginas (DEC-234): o menu do celular é um details só (abre sem
// JavaScript; o script, onde houver, só melhora), e os e-mails do rodapé são links mailto.
for (const f of ['index.html', 'catalogo.html', 'privacidade.html', 'termos.html', '404.html', ...htmls.filter(h => /^guias[\/\\]/.test(h) && !h.includes('_fonte'))]) {
  if (!fs.existsSync(f)) continue;
  const s = fs.readFileSync(f, 'utf8');
  if (!/<details class="site-menu-m">\s*<summary class="botao site-abrir">/.test(s) || /id="menu-abrir"/.test(s)) erro(`${f}: o menu do celular é o details "site-menu-m" do site novo, o mesmo em todas as páginas`);
  for (const e of ['sac', 'privacidade']) if (!s.includes(`<a href="mailto:${e}@avxautomacao.com.br">${e}@avxautomacao.com.br</a>`)) erro(`${f}: o ${e}@ do rodapé é um link mailto`);
}
// O rodapé com os mesmos textos e os mesmos destinos em todas as páginas (DEC-259); os guias podem não ter o "Cookies".
{
  const rodape = f => { const m = fs.readFileSync(f, 'utf8').match(/<footer class="miolo site-rodape">([\s\S]*?)<\/footer>/); if (!m) return null;
    return [...m[1].replace(/<!--[\s\S]*?-->/g, '').matchAll(/href="([^"]*)"|>([^<>]+)</g)].map(x => x[1] !== undefined ? x[1].replace(/^\/?(index\.html)?/, '').replace(/^#top$/, '') : x[2].trim()).filter(Boolean).join(' | '); };
  const base = rodape('index.html');
  for (const f of ['catalogo.html', 'privacidade.html', 'termos.html', '404.html', ...htmls.filter(h => /^guias[\/\\]/.test(h) && !h.includes('_fonte'))]) if (fs.existsSync(f) && rodape(f) !== base) erro(`${f}: o rodapé não é o mesmo do Início (DEC-259)`);
}
// O endereço errado (404.html): o GitHub Pages o serve em qualquer profundidade, então todo caminho é absoluto; fora da busca.
{
  const s = fs.existsSync('404.html') ? fs.readFileSync('404.html', 'utf8') : '';
  if (!s) erro('404.html: não existe');
  else {
    if (!/<meta name="robots" content="noindex">/.test(s)) erro('404.html: falta o noindex');
    for (const m of s.matchAll(/\s(?:href|src)="([^"]+)"/g)) if (!/^(\/|#|mailto:)/.test(m[1])) erro(`404.html: o caminho "${m[1]}" precisa começar com "/"`);
  }
}
// Estilos próprios em assets/ (fora a fonte) seguem a paleta e a escala
for (const c of todos.filter(f => f.endsWith('.css') && !f.includes('fontes'))) {
  const css = fs.readFileSync(c, 'utf8');
  for (const m of css.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) if (!CORES.has(m[1].toUpperCase())) erro(`${c}: cor fora da paleta (#${m[1]})`);
  for (const m of css.matchAll(/letter-spacing:\s*([^;}"]+)/g)) { const v = m[1].trim(); if (!ESCALA.has(v) && v !== 'inherit' && !/^var\(--ls-/.test(v)) erro(`${c}: letter-spacing fora da escala (${v})`); }
}
// Fonte do próprio site: o arquivo e a licença
for (const a of ['assets/fontes/fontes.css', 'assets/fontes/inter-variavel.woff2', 'assets/fontes/OFL-inter.txt']) if (!fs.existsSync(a)) erro(`${a}: não existe`);
// Claims com redação fechada (15.2) no index.html: literais
{
  const ix = fs.existsSync('index.html') ? visivel(fs.readFileSync('index.html', 'utf8')).replace(/\s+/g, ' ') : '';
  for (const c of ['instalação sem obras, em média 7 dias úteis', '5 anos de garantia com check-ups anuais inclusos', 'processamento 100% local — a casa funciona com ou sem internet'])
    if (!ix.includes(c) && !ix.includes(c[0].toUpperCase() + c.slice(1))) erro(`index.html: falta o claim com a redação fechada "${c}"`);
  // O "2.500+ dispositivos compatíveis" saiu do site (decisão do Jean, 01/12/2026): nenhuma página o traz de volta,
  // nem no texto nem nos atributos (description, og:description).
  for (const f of htmls) {
    const t = fs.readFileSync(f, 'utf8').replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/\s+/g, ' ');
    if (/\+?\s*2\.?500\s*\+?\s*dispositivos|mais de 2\.?500/i.test(t)) erro(`${f}: ainda promete "2.500+ dispositivos compatíveis", que saiu do site`);
  }
  // O llms.txt (o resumo do site para as IAs, avxautomacao#83) segue as mesmas regras: nada do "2.500" que saiu (só o número
  // solto, "2.500" ou "2500" sem dígito colado antes ou depois: "12500" e "12.500" não contam), nada de WhatsApp (o canal
  // é o formulário) e nada do nome do Jean (para fora, "a equipe da AVX", DEC-226).
  if (fs.existsSync('llms.txt')) {
    const l = fs.readFileSync('llms.txt', 'utf8');
    for (const [re, porque] of [[/(?<!\d[.,]?)2\.?500(?![.,]?\d)/, 'o "2.500" (os dispositivos saíram do site)'], [/whats\s*app|wa\.me/i, 'WhatsApp (o canal do site é o formulário)'], [/\bJean\b/i, 'o nome do Jean (para fora, "a equipe da AVX", DEC-226)']])
      if (re.test(l)) erro(`llms.txt: cita ${porque}`);
  }
  for (const velho of ['Cobertura total de hardware', '% privado', 'Servidor privado', 'sem quebrar paredes', 'Cor-assinatura']) if (ix.includes(velho)) erro(`index.html: ainda tem o texto antigo "${velho}"`);
}
// Sitemap: toda página pública (sem noindex) está nele, e todo endereço dele existe.
{
  const sm = fs.existsSync('sitemap.xml') ? fs.readFileSync('sitemap.xml', 'utf8') : '';
  if (!sm) erro('sitemap.xml: não existe');
  const locs = [...sm.matchAll(/<loc>https:\/\/avxautomacao\.com\.br\/([^<]*)<\/loc>/g)].map(m => m[1] || 'index.html');
  for (const l of locs) if (!fs.existsSync(l.endsWith('/') ? l + 'index.html' : l)) erro(`sitemap.xml: ${l} não existe no repositório`);
  for (const f of htmls) {
    if (/<meta name="robots" content="noindex/.test(fs.readFileSync(f, 'utf8'))) continue;
    const url = f.split(path.sep).join('/');
    if (!locs.includes(url) && !locs.includes(url.replace(/index\.html$/, ''))) erro(`${f}: página pública fora do sitemap.xml`);
  }
}
// Formulário de contato: vai direto à Maria (o workflow 95 dela) com o cabeçalho do site; o n8n da AVX e o serviço antigo não voltam.
// A caixa de mensagem no celular saiu: a Maria responde ao pedido uma vez, com a base legal do pedido do titular.
{
  const ix = fs.existsSync('index.html') ? fs.readFileSync('index.html', 'utf8') : '';
  if (!ix.includes(`id="contact-form"`) || !ix.includes(`action="${FORMULARIO}"`)) erro(`index.html: o formulário de contato precisa apontar para ${FORMULARIO}`);
  const envio = comScripts('index.html');
  if (!envio.includes(`'x-avx-origem':'${ORIGEM}'`)) erro(`index.html: o envio do formulário precisa do cabeçalho x-avx-origem: ${ORIGEM}`);
  if (!/name="website"/.test(ix)) erro('index.html: falta o campo escondido "website" do formulário');
  if (/avx-n8nwithpostgres/.test(ix)) erro('index.html: ainda cita o n8n da AVX, que saiu; o formulário vai à Maria');
  // Só os campos que o workflow 95 aceita: outro nome faz a Maria recusar o envio (400).
  const ACEITOS = ['name', 'email', 'phone', 'state', 'city', 'subject', 'message', 'website'];
  const form = (ix.match(/<form id="contact-form"[\s\S]*?<\/form>/) || [''])[0];
  // O momento do imóvel fica fora do envio (form="fora") e entra na mensagem, em palavras (DEC-265).
  for (const m of form.replace(/<input[^>]*\bform="fora"[^>]*>/g, '').matchAll(/\bname="([^"]+)"/g)) if (!ACEITOS.includes(m[1])) erro(`index.html: o campo "${m[1]}" do formulário não é aceito pela Maria (o workflow 95)`);
  // O que o JS acrescenta ao envio (dados.x=...) também tem de estar na lista do 95.
  if (!/value="outro"/.test(form)) erro('index.html: o formulário precisa do tipo "Outro" (uma das perguntas frequentes o cita)');
  for (const m of envio.matchAll(/\bdados\.(\w+)\s*=(?!=)/g)) if (![...ACEITOS, 'origem', 'formulario', 'campos'].includes(m[1])) erro(`index.html: o envio acrescenta "${m[1]}", que a Maria (o workflow 95) não aceita`);
  // O produto é só residencial (DEC-005 e DEC-102): o tipo de projeto não oferece comercial nem industrial.
  for (const v of ['loja', 'escritorio', 'hospitalidade', 'industria', 'galpao-cd', 'silo-almoxarifado']) {
    if (ix.includes(`value="${v}"`)) erro(`index.html: o formulário oferece o tipo "${v}"; a AVX é só residencial`);
  }
  const antigo = new RegExp('form' + 'spree', 'i');   // montado em pedaços para este arquivo não se acusar
  for (const f of andar('.', f => f === '.git' || f === 'node_modules')) {
    if (/\.(png|jpe?g|gif|webp|ico|pdf|woff2?)$/i.test(f)) continue;
    if (antigo.test(fs.readFileSync(f, 'utf8'))) erro(`${f}: cita o serviço de formulário antigo; o formulário vai ao n8n`);
  }
}
// A conversa com a Maria no site (DEC-239): um componente só (assets/chat/chat.js), no mesmo n8n do formulário (o
// workflow 98 dela), com o cabeçalho de origem do site. O endereço entrou com a DEC-252; vazio, o
// componente não desenha nada nem chama nada. Todo texto entra por textContent; a versão da Política que ele manda é a
// do topo da privacidade.html; nada de WhatsApp nem de Google Analytics; as páginas públicas com JavaScript o carregam.
{
  const CHAT = 'assets/chat/chat.js';
  if (!fs.existsSync(CHAT)) erro(`${CHAT}: não existe`);
  else {
    const c = fs.readFileSync(CHAT, 'utf8');
    const end = c.match(/const ENDERECO = '([^']*)';/);
    if (!end) erro(`${CHAT}: falta a constante ENDERECO (o endereço do workflow 98, num lugar só)`);
    else if (end[1] && !end[1].startsWith(N8N + '/webhook/')) erro(`${CHAT}: o ENDERECO aponta para fora do n8n da Maria (${N8N}/webhook/...)`);
    if ((c.match(/https?:\/\/[^'"\s)]+/g) || []).some(u => !u.startsWith(N8N) && u !== 'http://www.w3.org/2000/svg')) erro(`${CHAT}: só o endereço do n8n da Maria pode aparecer no chat`);
    if (!/if \(!ENDERECO\) return;/.test(c)) erro(`${CHAT}: com o ENDERECO vazio, o chat para antes de desenhar ou chamar qualquer coisa ("if (!ENDERECO) return;")`);
    if (!c.includes(`const ORIGEM = '${ORIGEM}';`) || !c.includes(`'x-avx-origem': ORIGEM`)) erro(`${CHAT}: o envio precisa do cabeçalho x-avx-origem: ${ORIGEM}`);
    if (/innerHTML|outerHTML|insertAdjacentHTML|document\.write/.test(c)) erro(`${CHAT}: o texto entra só por textContent, nunca como HTML`);
    // Fora do ar do lado da Maria, nada aparece (DEC-249): pergunta o estado e só monta com o "ligado".
    if (!/pedir\(\{ modo: 'estado' \}/.test(c) || !/if \(s !== 200 \|\| r\.codigo !== 'ligado'\) return;/.test(c) || (c.match(/\bmontar\(\)/g) || []).length !== 2) erro(`${CHAT}: o atalho só aparece depois de a Maria dizer que a conversa está no ar ({ modo: 'estado' } e a resposta "ligado"; DEC-249)`);
    if (!/const LIMITE = 500;/.test(c)) erro(`${CHAT}: a mensagem tem até 500 letras (const LIMITE = 500;), como o workflow 98 aceita`);
    if (!/modo: 'maria'/.test(c)) erro(`${CHAT}: a conversa do site vai no modo "maria"`);
    if (/wa\.me|api\.whatsapp|whatsapp|\btel:/i.test(c)) erro(`${CHAT}: WhatsApp ou telefone não pode aparecer no site; o canal é o formulário e a conversa`);
    if (/gtag|googletagmanager|dataLayer/.test(c)) erro(`${CHAT}: a conversa não manda nada ao Google Analytics`);
    if (/localStorage\.setItem|document\.cookie/.test(c)) erro(`${CHAT}: a conversa fica só na aba (sessionStorage), sem cookie`);
    const pol = (fs.existsSync('privacidade.html') ? fs.readFileSync('privacidade.html', 'utf8') : '').match(/Versão (\d{4}-\d{2}-v\d+) ·/);
    const versao = c.match(/const POLITICA = '([^']*)';/);
    if (!versao || !pol || versao[1] !== pol[1]) erro(`${CHAT}: a POLITICA (${versao ? versao[1] : 'sem'}) precisa ser a versão do topo da privacidade.html (${pol ? pol[1] : 'sem'})`);
    for (const p of ['index.html', 'catalogo.html', 'privacidade.html', 'termos.html'])
      if (fs.existsSync(p) && !fs.readFileSync(p, 'utf8').includes('<script src="assets/chat/chat.js" defer></script>')) erro(`${p}: falta a conversa com a Maria (<script src="assets/chat/chat.js" defer></script>)`);
  }
}
// O mordomo da demonstração do app (DEC-242): o mesmo workflow 98, no modo "mordomo", com o endereço, a origem e a versão
// da Política lidos de um lugar só (o window.avxMaria que o assets/chat/chat.js publica, congelado, antes de parar com o
// endereço vazio); sem endereço, "desligado", erro ou sem rede, o intérprete local. A fala entra só por textContent (no
// app), a mensagem tem até 500 letras, a conversa fica só na aba e nada vai ao Google Analytics.
{
  const MORDOMO = 'assets/app/mordomo.js', CHAT = 'assets/chat/chat.js';
  if (!fs.existsSync(MORDOMO)) erro(`${MORDOMO}: não existe`);
  else {
    const m = fs.readFileSync(MORDOMO, 'utf8'), c = fs.existsSync(CHAT) ? fs.readFileSync(CHAT, 'utf8') : '';
    if (/ENDERECO\s*=|https?:\/\//.test(m)) erro(`${MORDOMO}: o endereço do 98 mora só no ${CHAT}; o mordomo o lê do window.avxMaria`);
    if (!/window\.avxMaria/.test(m) || !/'x-avx-origem': m\.origem/.test(m) || !/politica_versao: m\.politica/.test(m)) erro(`${MORDOMO}: o endereço, a origem e a versão da Política vêm do window.avxMaria (o ${CHAT})`);
    const pub = c.indexOf("Object.defineProperty(window, 'avxMaria'"), para = c.indexOf('if (!ENDERECO) return;');
    if (pub < 0 || para < 0 || pub > para || !/Object\.freeze\(\{ endereco: ENDERECO, origem: ORIGEM, politica: POLITICA \}\)/.test(c)) erro(`${CHAT}: publica o window.avxMaria (congelado, com o ENDERECO, a ORIGEM e a POLITICA) antes do "if (!ENDERECO) return;"`);
    if (!/if \(m && servidorResponde\(\)\)/.test(m) || !/ia\.hidden = !servidorResponde\(\)/.test(fs.readFileSync('assets/app/casa.js', 'utf8'))) erro(`${MORDOMO}: só fala com o servidor quando ele está no ar, com o aviso de IA e a Política junto do campo (DEC-251)`);
    if (!/modo: 'mordomo', assistente: quem/.test(m)) erro(`${MORDOMO}: o pedido vai no modo "mordomo", com o nome de quem atende (assistente)`);
    // A Maria é a assistente comercial da AVX: não mora na casa do cliente (DEC-266)
    const casa = (fs.readFileSync('index.html', 'utf8').match(/<!-- demonstracao: começo -->[\s\S]*?<!-- demonstracao: fim -->/) || [''])[0].replace(/<!--[\s\S]*?-->/g, '');
    for (const [f, t] of [['index.html (a casa)', casa], [MORDOMO, m], ['assets/app/casa.js', fs.readFileSync('assets/app/casa.js', 'utf8')]]) if (/\bMaria\b/.test(t)) erro(`${f}: a Maria não aparece na casa nem no aplicativo; ali quem atende é o Mordomo ou a Ava (DEC-266)`);
    if (!/const LIMITE = 500;/.test(m)) erro(`${MORDOMO}: a mensagem tem até 500 letras (const LIMITE = 500;)`);
    if (/innerHTML|outerHTML|insertAdjacentHTML|document\.write/.test(m)) erro(`${MORDOMO}: nada entra como HTML`);
    if (/gtag|googletagmanager|dataLayer/.test(m)) erro(`${MORDOMO}: o mordomo não manda nada ao Google Analytics`);
    if (/localStorage|document\.cookie/.test(m)) erro(`${MORDOMO}: a conversa fica só na aba (sessionStorage), sem cookie`);
    if (/whatsapp|wa\.me|\btel:/i.test(m)) erro(`${MORDOMO}: WhatsApp ou telefone não pode aparecer no site`);
    // Duas conversas, cada uma na sua chave da aba (DEC-266)
    if (!/const GUARDA = 'avxCasa';/.test(m) || !/const GUARDA = 'avxChat';/.test(c)) erro(`${MORDOMO} e ${CHAT}: a conversa da casa (avxCasa) é separada da do site (avxChat)`);
  }
}
// O design é em HTML (ADR 0004): nenhum arquivo cita a ferramenta de design de terceiros, nem nos metadados das imagens.
{
  const ferramenta = new RegExp('fig' + 'ma', 'i');   // montado em pedaços para este arquivo não se acusar
  for (const f of andar('.', f => f === '.git' || f === 'node_modules')) {
    if (ferramenta.test(fs.readFileSync(f, 'latin1'))) erro(`${f}: cita a ferramenta de design de terceiros; o design é em HTML (ADR 0004)`);
  }
}
// A AVX fica só com o site (DEC-221): o painel técnico e a mensalidade saíram e não voltam; a demonstração antiga
// (app.html) também não. A DEC-239 traz o app AVX e o mordomo de volta só como a demonstração da seção "A casa viva"
// do Início (desde a DEC-265, a casa inteira, entre os marcadores "demonstracao:", com o código em assets/app/): fora dela, nenhuma página,
// guia, material ou o FAQ cita esses nomes. Dentro dela e no código do app, nada de mensalidade nem da plataforma por
// trás do app. Ficam de fora só os documentos que não viram página (docs/, DECISOES.md e os LEIA-ME).
{
  if (fs.existsSync('app.html')) erro('app.html: a demonstração antiga do app saiu com o produto (DEC-221); o app fica só na seção "A casa viva" do Início (DEC-239)');
  const SAIU = /App AVX|mordomo|mensalidade opcional|painel t[ée]cnico/i;
  const NA_DEMO = /mensalidade|painel t[ée]cnico|Home Assistant/i;
  const PLATAFORMA = /Home[\s-]?Assistant|Nabu Casa|home-assistant\.io/i;
  const DEMO = /<!-- demonstracao: começo -->[\s\S]*?<!-- demonstracao: fim -->/;   // a casa inteira, com o aplicativo (DEC-265)
  const onde = andar('.', f => f === '.git' || f === 'node_modules' || f === 'prototipo' || f === 'docs')
    .filter(f => /\.(html|md|json)$/.test(f) && !/^(CLAUDE|README|SECURITY|DECISOES)\.md$/.test(f) && !f.endsWith('LEIA-ME.md') && f !== path.join('scripts', 'seo_referencia.json'));
  for (const f of onde) {
    let s = fs.readFileSync(f, 'utf8');
    const demo = f === 'index.html' ? s.match(DEMO) : null;
    if (demo) { const m = demo[0].match(NA_DEMO); if (m) erro(`${f}: a demonstração do app cita "${m[0]}" (DEC-221, DEC-239)`); s = s.replace(demo[0], ' '); }
    const m = s.match(SAIU); if (m) erro(`${f}: cita "${m[0]}" fora da demonstração do Início (DEC-221, DEC-239, DEC-265)`);
    // O site nunca cita a plataforma de automação por trás do app (regra do Jean): nem nos guias (e nas fontes deles),
    // nem no material, nem no conhecimento da Maria.
    const pl = s.match(PLATAFORMA); if (pl) erro(`${f}: cita a plataforma por trás do app ("${pl[0]}"); o site nunca a cita`);
  }
  if (fs.existsSync('assets/app')) for (const f of andar('assets/app', () => false)) { const m = fs.readFileSync(f, 'utf8').match(NA_DEMO); if (m) erro(`${f}: o app da demonstração cita "${m[0]}" (DEC-221, DEC-239)`); }
}
// O material de vendas (DEC-177): noindex e fora do sitemap; cada foto com "Imagem ilustrativa"; os claims
// só com a redação fechada; as marcas compatíveis com a linha delas; a valorização com a ressalva (DEC-264); nenhuma palavra sobre comissão nem reserva técnica (o Código de Ética do CAU); o PDF sai
// da página pela Action "Material de vendas", nunca entra no repositório.
{
  const CLAIMS = [[/dias úteis|em \d+ dias/, 'instalação sem obras, em média 7 dias úteis'], [/anos de garantia|garantia de \d/i, '5 anos de garantia com check-ups anuais inclusos'],
    [/100% local/, 'processamento 100% local — a casa funciona com ou sem internet']];
  const sm = fs.existsSync('sitemap.xml') ? fs.readFileSync('sitemap.xml', 'utf8') : '';
  for (const f of htmls.filter(f => f.split(path.sep)[0] === 'material')) {
    const s = fs.readFileSync(f, 'utf8'), texto = visivel(s).replace(/\s+/g, ' ');
    if (!/<meta name="robots" content="noindex, nofollow">/.test(s)) erro(`${f}: o material leva <meta name="robots" content="noindex, nofollow">`);
    if (sm.includes('/material/')) erro('sitemap.xml: o material fica fora do sitemap');
    const fotos = (s.match(/<figure class="foto/g) || []).length, legendas = (s.match(/>Imagem ilustrativa</g) || []).length;
    if (legendas < fotos) erro(`${f}: ${fotos} fotos e só ${legendas} legendas "Imagem ilustrativa"`);
    if (/<img(?![^>]*\balt="[^"]+")/.test(s)) erro(`${f}: foto sem o texto alternativo (alt)`);
    for (const [re, claim] of CLAIMS) for (const m of texto.matchAll(new RegExp(re.source, 'g' + re.flags.replace('g', ''))))
      if (![claim, claim[0].toUpperCase() + claim.slice(1)].some(c => texto.slice(Math.max(0, m.index - claim.length), m.index + claim.length).includes(c))) erro(`${f}: "${m[0]}" fora da redação fechada ("${claim}")`);
    if (/Lutron|Crestron|KNX|Sonos|Somfy|Alexa|HomeKit/.test(texto) && !texto.includes('As marcas citadas pertencem aos seus donos. Compatibilidade, sem vínculo oficial.')) erro(`${f}: marca de compatibilidade sem a linha "As marcas citadas pertencem aos seus donos. Compatibilidade, sem vínculo oficial."`);
    if (/11,3/.test(texto) && !(texto.includes('valorização estimada de até 11,3%*') && texto.includes('* Média apurada em imóveis automatizados pela AVX e decorados para venda no litoral de Santa Catarina.'))) erro(`${f}: a valorização só com a redação fechada, o asterisco e a fonte na mesma página`);
    if (/assets\/3d\//.test(s) && !/fora de escala\. Não são fotos do produto/.test(texto)) erro(`${f}: o aparelho em 3D leva o aviso de que é desenho, não foto (DEC-240)`);
    // O material não fala de comissão nem de reserva técnica, nem para negar (DEC-179)
    for (const m of texto.matchAll(/comiss[ãa]o|reserva técnica|\bRT\b|bonifica[çc][ãa]o|repasse|percentual/gi)) erro(`${f}: o material não fala de comissão nem de reserva técnica, nem para negar (achei "${m[0]}")`);
  }
  // Para fora, o Jean não aparece pelo nome: quem atende e faz a reunião é "a equipe da AVX" (DEC-226). Ficam
  // de fora a Política e os Termos (o encarregado é nomeado, art. 41 da LGPD) e os protótipos (páginas de trabalho).
  for (const f of htmls.filter(f => !['prototipo'].includes(f.split(path.sep)[0]) && !/^(privacidade|termos)\.html$/.test(f)))
    if (/\bJean\b/.test(visivel(fs.readFileSync(f, 'utf8')))) erro(`${f}: para fora, o Jean não aparece pelo nome; escreva "a equipe da AVX" (DEC-226)`);
  // O mesmo no que não aparece na página mas sai para fora: o JSON-LD do FAQ e o scripts/faq.json; e a NR-12 saiu das
  // normas (DEC-226)
  for (const f of htmls.filter(f => !['prototipo'].includes(f.split(path.sep)[0]) && !/^(privacidade|termos)\.html$/.test(f))) {
    const s = fs.readFileSync(f, 'utf8');
    for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))
      if (/\bJean\b/.test(m[1])) erro(`${f}: o JSON-LD cita o Jean; para fora, "a equipe da AVX" (DEC-226)`);
    if (/NR-12/.test(visivel(s))) erro(`${f}: a NR-12 saiu das normas (DEC-226)`);
  }
  // O conhecimento da Maria e a conversa do site (assets/chat/chat.js) vão para fora (as respostas, o FAQ e o chat): sem o nome do Jean e sem citar um repositório de sistema (`-sistema`)
  for (const f of ['maria/conhecimento.md', 'maria/perguntas.json', 'assets/chat/chat.js'].filter(f => fs.existsSync(f))) {
    const s = fs.readFileSync(f, 'utf8');
    if (/\bJean\b/.test(s)) erro(`${f}: cita o Jean; para fora, "a equipe da AVX" (DEC-226)`);
    const priv = s.match(/[a-z]+-sistema\b/);
    if (priv) erro(`${f}: cita um repositório de sistema ("${priv[0]}"); este repositório é público`);
  }
  if (fs.existsSync('scripts/faq.json') && /\bJean\b/.test(fs.readFileSync('scripts/faq.json', 'utf8'))) erro('scripts/faq.json: cita o Jean; para fora, "a equipe da AVX" (DEC-226)');
  for (const f of todos) if (/^material[\/\\].*\.pdf$/.test(f)) erro(`${f}: o PDF do material não entra no repositório; a Action "Material de vendas" gera no Merge`);
}
// O robots.txt (DEC-203, o mesmo padrão do site do RXSync): os buscadores e os robôs de IA nomeados e
// liberados, o Bytespider barrado, as páginas de uso fora e o sitemap.
{
  const r = fs.existsSync('robots.txt') ? fs.readFileSync('robots.txt', 'utf8') : '';
  const grupos = r.split(/\n\s*\n/).map(g => g.split('\n').filter(l => l.trim() && !l.startsWith('#')));
  const de = bot => grupos.find(g => g.some(l => new RegExp(`^User-agent:\\s*${bot.replace(/[.*]/g, '\\$&')}\\s*$`, 'i').test(l))) || [];
  for (const bot of ['Googlebot', 'Bingbot', 'Applebot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User', 'GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Meta-ExternalAgent', '*']) {
    const g = de(bot);
    if (!g.length) erro(`robots.txt: falta o "User-agent: ${bot}" (os robôs de IA ficam nomeados e liberados, DEC-203)`);
    else { if (!g.includes('Allow: /')) erro(`robots.txt: ${bot} precisa de "Allow: /"`); for (const d of ['/prototipo/', '/material/']) if (!g.includes('Disallow: ' + d)) erro(`robots.txt: ${bot} precisa de "Disallow: ${d}" (página de trabalho)`);
    }
  }
  if (!de('Bytespider').includes('Disallow: /')) erro('robots.txt: o Bytespider fica barrado ("User-agent: Bytespider" com "Disallow: /")');
  if (!/^Sitemap: https:\/\/avxautomacao\.com\.br\/sitemap\.xml$/m.test(r)) erro('robots.txt: falta "Sitemap: https://avxautomacao.com.br/sitemap.xml"');
  const sm = fs.existsSync('sitemap.xml') ? fs.readFileSync('sitemap.xml', 'utf8') : '';
  for (const u of sm.match(/<url>[\s\S]*?<\/url>/g) || []) if (!/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/.test(u)) erro(`sitemap.xml: ${(u.match(/<loc>([^<]*)/) || [])[1]} sem <lastmod> (AAAA-MM-DD)`);
}
// SEO e GEO de toda página pública (sem noindex), o PR 7 do plano do site novo: o canonical no próprio endereço, a
// prévia do link (og e twitter, com o texto da imagem) e os dados estruturados (JSON-LD) válidos, no schema.org, com
// a página de cada um. As categorias do catálogo nos dados estruturados são as do padrão de marca.
{
  const CATEGORIAS = new Set(['Central de Controle', 'Iluminação', 'Elétrica & Acabamentos', 'Climatização', 'Cortinas & Persianas', 'Multimídia', 'AI Security']);
  const tipos = (n, acc = []) => { if (Array.isArray(n)) n.forEach(x => tipos(x, acc)); else if (n && typeof n === 'object') { if ('@type' in n) acc.push(n); Object.values(n).forEach(v => tipos(v, acc)); } return acc; };
  for (const f of htmls) {
    const s = fs.readFileSync(f, 'utf8'), nome = f.split(path.sep).join('/');
    if (/<meta name="robots" content="noindex/.test(s) || nome.startsWith('material/') || nome.startsWith('prototipo/')) continue;
    const url = 'https://avxautomacao.com.br/' + nome.replace(/(^|\/)index\.html$/, '$1');
    if (!s.includes(`<link rel="canonical" href="${url}">`)) erro(`${f}: falta o <link rel="canonical" href="${url}">`);
    for (const m of ['property="og:title"', 'property="og:description"', 'property="og:url"', 'property="og:image"', 'property="og:image:alt"', 'property="og:locale"', 'name="twitter:card"', 'name="twitter:image"'])
      if (!s.includes(`<meta ${m}`)) erro(`${f}: falta a prévia do link <meta ${m}>`);
    const blocos = [...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    if (!blocos.length) erro(`${f}: página pública sem dados estruturados (JSON-LD)`);
    for (const b of blocos) {
      let d; try { d = JSON.parse(b[1]); } catch (e) { erro(`${f}: JSON-LD inválido (${e.message})`); continue; }
      if (d['@context'] !== 'https://schema.org') erro(`${f}: o JSON-LD usa "@context": "https://schema.org"`);
      for (const n of tipos(d)) {
        if (!n['@type']) erro(`${f}: JSON-LD com "@type" vazio`);
        if (/^(AggregateRating|Review|Rating)$/.test(n['@type'])) erro(`${f}: nota e avaliação não entram nos dados estruturados (não há avaliação publicada)`);
        if (n['@type'] === 'Product' && !CATEGORIAS.has(n.category)) erro(`${f}: "${n.name}" com a categoria "${n.category}", fora da lista do padrão de marca`);
        if (n['@type'] === 'ListItem' && (typeof n.position !== 'number' || !(n.name || (n.item && n.item.name)))) erro(`${f}: ListItem sem position ou name`);
      }
    }
  }
}
// Nos dados estruturados de toda página, as propriedades que o site não pode inventar ficam de fora: o que vai no
// JSON-LD sai para os buscadores e as IAs como fato sobre a AVX, sem a ressalva que a página daria.
{
  const PROIBIDAS = {
    telephone: 'o WhatsApp e o telefone nunca vão ao site; o canal de entrada é o formulário',
    streetAddress: 'a sede é publicada só pela cidade (a Política); rua e número não estão publicados',
    postalCode: 'a sede é publicada só pela cidade (a Política); o CEP não está publicado',
    hasCertification: 'certificação é só a ISO 9001 e a ISO 27001, com a prova na página; as normas e os métodos nunca viram certificação',
    award: 'não há prêmio publicado; nada de inventar',
    priceRange: 'o preço é do projeto, na reunião com a equipe da AVX; o site não publica faixa de preço',
    aggregateRating: 'não há avaliação publicada; uma nota inventada é avaliação falsa',
    review: 'não há avaliação publicada; um depoimento inventado é avaliação falsa',
  };
  const chaves = (n, acc = []) => { if (Array.isArray(n)) n.forEach(x => chaves(x, acc)); else if (n && typeof n === 'object') for (const [k, v] of Object.entries(n)) { acc.push(k); chaves(v, acc); } return acc; };
  for (const f of htmls)
    for (const b of fs.readFileSync(f, 'utf8').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      let d; try { d = JSON.parse(b[1]); } catch { continue; }   // o JSON-LD inválido já é acusado acima
      for (const k of new Set(chaves(d))) if (PROIBIDAS[k]) erro(`${f}: o JSON-LD não leva "${k}" (${PROIBIDAS[k]})`);
    }
  // A Organization do Início tem a razão social e a cidade que a Política publica (seção 1, "Quem somos"): os dados
  // estruturados nunca dizem da AVX outra coisa que o texto jurídico.
  const pol = fs.existsSync('privacidade.html') ? fs.readFileSync('privacidade.html', 'utf8') : '';
  const quem = (pol.match(/<section id="quem-somos"[\s\S]*?<p>([^<]+?), com sede em ([^<(]+?) \(([A-Z]{2})\)/) || []).slice(1).map(x => x.trim());
  const org = [...fs.readFileSync('index.html', 'utf8').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap(b => { try { const d = JSON.parse(b[1]); return [].concat(d['@graph'] || d); } catch { return []; } })
    .find(n => n && n['@type'] === 'Organization');
  if (quem.length !== 3) erro('privacidade.html: não achei na seção 1 ("Quem somos") a razão social e a sede ("<razão social>, com sede em <cidade> (<UF>)")');
  else if (!org) erro('index.html: falta a Organization nos dados estruturados');
  else {
    const [razao, cidade, uf] = quem, end = org.address || {};
    if (org.legalName !== razao) erro(`index.html: o legalName da Organization ("${org.legalName}") não bate com a razão social da Política ("${razao}")`);
    if (end.addressLocality !== cidade || end.addressRegion !== uf) erro(`index.html: a cidade da Organization ("${end.addressLocality} (${end.addressRegion})") não bate com a sede da Política ("${cidade} (${uf})")`);
  }
}
// As perguntas frequentes da página inicial: iguais ao scripts/faq.json (gerado do conhecimento da Maria, DEC-203 do
// sistema), na página e no FAQPage dos dados estruturados.
try { if (montarFaq() !== fs.readFileSync('index.html', 'utf8')) erro('index.html: as perguntas frequentes não batem com o scripts/faq.json; rode node scripts/faq_montar.mjs'); }
catch (e) { erro(`perguntas frequentes: ${e.message}`); }
// Os guias (guias/_fonte/, DEC-203): cada página igual ao que o montador gera, nenhuma sem fonte, nenhum
// script além dos dados estruturados, o rascunho com noindex, a seção "Fontes" com os links, os claims com a redação
// fechada e a revisão em até 6 meses.
try {
  const { arquivos, guias } = montarGuias();
  for (const [f, conteudo] of Object.entries(arquivos)) if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== conteudo) erro(`${f}: diferente do que os guias geram; rode node scripts/guias_montar.mjs`);
  for (const f of paginasExistentes()) if (!arquivos[f]) erro(`${f}: página de guia sem fonte em guias/_fonte/ (rode node scripts/guias_montar.mjs)`);
  const CLAIMS = [[/dias úteis/, 'instalação sem obras, em média 7 dias úteis'], [/anos de garantia|check-ups? anua/i, '5 anos de garantia com check-ups anuais inclusos'], [/100% local|com ou sem internet/, 'processamento 100% local — a casa funciona com ou sem internet']];
  const hoje = new Date(Date.now() - 3 * 3600e3), seisMeses = new Date(hoje); seisMeses.setUTCMonth(seisMeses.getUTCMonth() - 6);
  for (const g of guias) {
    const f = `guias/${g.cab.endereco}/index.html`, s = arquivos[f], texto = visivel(s).replace(/\s+/g, ' ');
    for (const m of s.matchAll(/<script\b([^>]*)>/g)) if (!/type="application\/ld\+json"/.test(m[1])) erro(`${f}: os guias não têm JavaScript (só os dados estruturados)`);
    if (/style="/.test(s) || /<style/.test(s)) erro(`${f}: o estilo dos guias fica só no assets/guias.css`);
    if (g.cab.rascunho !== /<meta name="robots" content="noindex/.test(s)) erro(`${f}: ${g.cab.rascunho ? 'o rascunho leva noindex' : 'o guia publicado não leva noindex'}`);
    const fontes = g.corpo.split(/\n## Fontes\s*\n/)[1];
    if (!fontes) erro(`${g.arquivo}: falta a seção "## Fontes" no fim (o guia cita as fontes, DEC-203)`);
    else if ((fontes.match(/\]\(https:\/\/[^)]+\)/g) || []).length < 2) erro(`${g.arquivo}: a seção "## Fontes" tem menos de 2 links https`);
    for (const [re, claim] of CLAIMS) for (const m of texto.matchAll(new RegExp(re.source, 'g' + re.flags.replace('g', ''))))
      if (![claim, claim[0].toUpperCase() + claim.slice(1)].some(c => texto.slice(Math.max(0, m.index - claim.length), m.index + claim.length).includes(c))) erro(`${f}: "${m[0]}" fora da redação fechada ("${claim}")`);
    if (/\b(Alexa|Google Home|Google Assistente|Siri|HomeKit|Apple Home|SmartThings|Sonos|Lutron|Somfy|Philips Hue)\b/.test(texto) && !texto.includes(LINHA_COMPATIBILIDADE)) erro(`${f}: cita marca de terceiro sem a linha "${LINHA_COMPATIBILIDADE}"`);
    if (new Date(g.cab['revisado-em'] + 'T12:00:00Z') < seisMeses) aviso(`${g.arquivo}: revisado em ${g.cab['revisado-em']}, há mais de 6 meses; confira os números e as fontes e mude revisado-em`);
  }
} catch (e) { erro(`guias: ${e.message}`); }
// As imagens da casa do Início (DEC-265): o HTML igual ao manifesto e o peso; a que ainda não é o render de verdade só avisa
// aqui, e barra no PR pronto para o Merge e na publicação (node scripts/casa.mjs --no-ar).
{ const r = conferirCasa(); for (const m of r.erros) erro('casa: ' + m); for (const m of r.avisos) aviso(m); console.log('Casa, em KB: ' + JSON.stringify(r.medidas)); }
// O conferidor de SEO (DEC-238): o que o Google, o Analytics e o Ads leem e o peso de cada página, iguais à referência
// (scripts/seo_referencia.json); mudou de propósito, grave de novo (node scripts/seo.mjs --gravar) e diga no PR.
// A regra de segurança (CSP) de cada página publicada: só o necessário, sem 'unsafe-eval' nem 'unsafe-inline' (scripts/csp.mjs).
{ const r = conferirCsp(); for (const m of r) erro('CSP: ' + m); if (!r.length) console.log('CSP: tudo certo.'); }
{ const r = conferirSeo(); for (const m of r.erros) erro('SEO: ' + m); for (const m of r.avisos) aviso('SEO: ' + m); if (!r.erros.length) console.log('SEO: tudo igual à referência.'); }
if (avisos) console.log(`⚠️ ${avisos} aviso(s) (não bloqueiam).`);
console.log(erros ? `${erros} problema(s).` : `Tudo certo (${htmls.length} páginas).`);
process.exit(erros ? 1 : 0);
