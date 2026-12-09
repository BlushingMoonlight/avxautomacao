// O arquivo padrão da Maria da AVX (maria/conhecimento.md) e as perguntas dela (maria/perguntas.json): a conferência e
// a publicação (ADR 0014 do saas-standards e o modelo de conhecimento da Maria; DEC-192). Para as sessões do Claude e o
// orquestrador. Veio do repositório do sistema no passo final do encerramento (DEC-229).
//
// - node scripts/maria_conhecimento.mjs: confere os dois arquivos (a Action "Conferir" roda em todo PR). As regras que a
//   Maria confere quando recebe (nada de R$ nem desconto fora de "O que ela nunca diz", um assunto e um id por
//   resposta) e as da AVX: os claims com a redação fechada do CLAUDE.md do site,
//   a data de revisão em até 6 meses, o modelo de alto risco só com "travado" no título do PR e as perguntas.
// - node scripts/maria_conhecimento.mjs --publicar: manda o arquivo à Maria (a Action "Publicar na Maria", no Merge).
//   Precisa de MARIA_URL (o endereço do n8n dela) e MARIA_CHAVE_CONHECIMENTO (a chave do conhecimento da AVX), os dois
//   nos segredos do GitHub deste repositório; sem eles, diz que está desligada e sai sem erro. A AVX não tem tabela de preços: os preços
//   vão vazios. Tenta até 3 vezes; se não entrar, sai com erro (a Action fica vermelha). Nunca escreve a chave na tela.
//   Os blocos "site: só" não vão à Maria (são só do FAQ do site).
// - node scripts/maria_conhecimento.mjs --faq scripts/faq.json: grava o FAQ do site (as respostas com "site: sim" ou
//   "site: só", na ordem do arquivo; o assunto é a pergunta); depois, node scripts/faq_montar.mjs monta as perguntas
//   frequentes da página inicial (DEC-203).
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const ARQUIVO = 'maria/conhecimento.md', PERGUNTAS = 'maria/perguntas.json';
const SECOES = ['A marca', 'O jeito', 'Os preços', 'As respostas', 'O que ela nunca diz', 'Os modelos de mensagem'];
// O que a Maria recusa fora de "O que ela nunca diz" (a mesma expressão da ml.api_publicar_conhecimento).
const DINHEIRO = /R\$|desconto|condi[cç][aã]o especial|s[oó] pra voc[eê]|s[oó] para voc[eê]/i;
// Os claims da AVX (o padrão de marca do CLAUDE.md do avxautomacao): quem cita o assunto usa a redação fechada.
const CLAIMS = [
  [/sem obras/i, /instala[cç][aã]o sem obras, em m[eé]dia 7 dias [uú]teis/i, '"instalação sem obras, em média 7 dias úteis"'],
  [/anos de garantia/i, /5 anos de garantia com check-ups anuais inclusos/i, '"5 anos de garantia com check-ups anuais inclusos"'],
  [/100\s*%/, /processamento 100% local — a casa funciona com ou sem internet/i, '"processamento 100% local — a casa funciona com ou sem internet"'],
  [/11,3/, /at[eé] 11,3%/i, '"até 11,3%", com a fonte (nunca como garantia)'],
  [/22\s*%/, /amostra limitada/i, 'o "22%" só com a ressalva da amostra limitada'],
];
const FORA = [
  [/2\.?500\b/, 'os "2.500 dispositivos" saíram do site (DEC-021) e não voltam sem nova decisão'],
  [/certifica\w*[^.\n]{0,60}\b(NR-1[02]|NBR 5410|LGPD|PMI|LEED|Padr[aã]o AVX)/i, 'NR-10, NR-12, NBR 5410, LGPD, PMI, LEED e o Padrão AVX são normas e métodos, nunca certificação'],
  [/\b(parceir[oa]s?|collab|endoss\w*)\b[^.\n]{0,60}\b(Rolls-Royce|Patek|Tesla|Palantir|Anduril|SpaceX|Starlink)/i, 'marca de referência só como inspiração de engenharia, nunca parceria'],
];
const REFERENCIAS = /Rolls-Royce|Patek|Tesla|Palantir|Anduril|SpaceX|Starlink/;

// O que vai à Maria: o arquivo a partir do título (um comentário no começo é só para quem mantém o arquivo).
export const corpoDoArquivo = t => t.replace(/^\s*<!--[\s\S]*?-->\s*/, '');
// O que vai à Maria: sem os blocos "site: só" (só do FAQ do site; a Maria não os usa na conversa). O mesmo do RXSync.
export const corpoParaMaria = t => corpoDoArquivo(t).split(/\n(?=##?#? )/).filter(b => !/\n- site: só\s*(\n|$)/.test(b)).join('\n');
// As seções "## " do arquivo, em ordem, com o texto de cada uma.
const secoes = t => { const r = []; let at = null;
  for (const l of t.split('\n')) { const m = l.match(/^## (.+?)\s*$/); if (m) { at = { nome: m[1], linhas: [] }; r.push(at); } else if (at) at.linhas.push(l); }
  return r.map(s => ({ nome: s.nome, texto: s.linhas.join('\n') })); };
// Os blocos "### " de uma seção, com os campos "- chave: valor" (o valor pode seguir nas linhas recuadas de baixo).
const blocos = texto => texto.split(/\n(?=### )/).filter(b => b.startsWith('### ')).map(b => {
  const [tit, ...ls] = b.split('\n'); const campos = {}; let ult = null;
  for (const l of ls) { const m = l.match(/^- ([a-zà-ú ]+?): (.*)$/); if (m) { ult = m[1]; campos[ult] = m[2].trim(); } else if (ult && /^ {2,}\S/.test(l)) campos[ult] += ' ' + l.trim(); else ult = null; }
  return { assunto: tit.slice(4).trim(), campos, texto: b }; });

export function ler(t = fs.readFileSync(ARQUIVO, 'utf8')) {
  const corpo = corpoDoArquivo(t), ss = secoes(corpo), por = Object.fromEntries(ss.map(s => [s.nome, s.texto]));
  return { corpo, secoes: ss, respostas: blocos(por['As respostas'] || ''), modelos: blocos(por['Os modelos de mensagem'] || '') };
}

const evento = () => { const f = process.env.GITHUB_EVENT_PATH; return f && fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
// O arquivo como está na base do PR: null quando a base não está no clone (quem confere é o revisor); '' quando o
// arquivo não existia lá.
const naBase = ev => { const ref = ev?.pull_request?.base?.ref; if (!ref) return null;
  const tem = () => { try { execFileSync('git', ['rev-parse', '-q', '--verify', `origin/${ref}`], { stdio: 'ignore' }); return true; } catch { return false; } };
  if (!tem()) { try { execFileSync('git', ['fetch', '-q', '--depth=1', 'origin', `${ref}:refs/remotes/origin/${ref}`], { stdio: 'ignore', timeout: 60000 }); } catch { /* sem rede */ } }
  if (!tem()) return null;
  try { return execFileSync('git', ['show', `origin/${ref}:${ARQUIVO}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; } };

// O dia em Brasília e o limite de 6 meses (no máximo o último dia do mês: 31/08 + 6 meses = 28 ou 29/02).
const dia = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const seisMeses = d => { const [a, m, x] = dia(d).split('-').map(Number), fim = new Date(Date.UTC(a, m + 6, 0)).getUTCDate();
  return `${new Date(Date.UTC(a, m + 5, 1)).toISOString().slice(0, 7)}-${String(Math.min(x, fim)).padStart(2, '0')}`; };

export function conferir({ hoje = new Date(), ev = evento() } = {}) {
  const erros = [], avisos = [];
  if (!fs.existsSync(ARQUIVO)) return { erros: [`${ARQUIVO}: não existe`], avisos };
  const k = ler(), nomes = k.secoes.map(s => s.nome);
  if (!/^# Conhecimento da Maria: AVX\s*$/.test(k.corpo.split('\n')[0])) erros.push(`${ARQUIVO}: a primeira linha é "# Conhecimento da Maria: AVX"`);
  if (!/^Versão do modelo: 1\./m.test(k.corpo)) erros.push(`${ARQUIVO}: falta "Versão do modelo: 1." (o modelo do saas-standards)`);
  if (nomes.join('|') !== SECOES.join('|')) erros.push(`${ARQUIVO}: as seções são, nesta ordem e uma vez cada: ${SECOES.join(', ')} (achei: ${nomes.join(', ')})`);
  // Fora de "O que ela nunca diz": nada de dinheiro, os claims só na redação fechada e nada do que saiu do site.
  const preambulo = { nome: 'o começo', texto: k.corpo.split(/\n## /)[0] };
  for (const s of [preambulo, ...k.secoes.filter(s => s.nome !== 'O que ela nunca diz')]) {
    const m = s.texto.match(DINHEIRO); if (m) erros.push(`${ARQUIVO}, "${s.nome}": "${m[0]}" (a AVX não tem preço escrito; valor, desconto e condição são da equipe da AVX)`);
    for (const [re, msg] of FORA) { const x = s.texto.replace(/\s+/g, ' ').match(re); if (x) erros.push(`${ARQUIVO}, "${s.nome}": ${msg} (achei "${x[0]}")`); }
    // Cada parágrafo ou resposta que toca num claim usa a redação fechada.
    for (const p of s.texto.split(/\n(?=### |- )|\n\n/).map(x => x.replace(/\s+/g, ' '))) for (const [toca, fechado, nome] of CLAIMS)
      if (toca.test(p) && !fechado.test(p)) erros.push(`${ARQUIVO}, "${s.nome}": o claim fora da redação fechada (use ${nome}): "${p.trim().slice(0, 80)}…"`);
  }
  // A marca de referência vem sempre com o aviso (o padrão de marca do site).
  for (const r of k.respostas) if (REFERENCIAS.test(r.texto) && !/não possui vínculo, parceria ou endosso oficial/i.test(r.texto.replace(/\s+/g, ' ')))
    erros.push(`${ARQUIVO}, "${r.assunto}": marca de referência sem "A AVX não possui vínculo, parceria ou endosso oficial dessas marcas."`);
  // A AVX não tem tabela de preços: nenhum marcador de preço.
  for (const m of k.corpo.matchAll(/\{\{preco:([^}]*)\}\}/g)) erros.push(`${ARQUIVO}: o marcador {{preco:${m[1]}}} não existe (a AVX não tem tabela de preços; o valor vem na proposta)`);
  // Marcador que não é de preço só nos modelos de mensagem (o nome, a saudação e os horários vêm da conversa).
  for (const s of k.secoes.filter(s => s.nome !== 'Os modelos de mensagem'))
    for (const m of s.texto.matchAll(/\{\{(?!preco:)([^}]*)\}\}/g)) erros.push(`${ARQUIVO}, "${s.nome}": o marcador {{${m[1]}}} só vale nos modelos de mensagem`);
  // As respostas: um assunto e um id por resposta, os campos do modelo, a revisão em até 6 meses.
  const limite = seisMeses(hoje), ids = new Set(), assuntos = new Set();
  for (const r of k.respostas) {
    const c = r.campos, onde = `${ARQUIVO}, "${r.assunto}"`;
    if (assuntos.has(r.assunto.toLowerCase())) erros.push(`${onde}: assunto repetido (uma resposta por assunto)`); assuntos.add(r.assunto.toLowerCase());
    if (!/^R-\d{3,4}$/.test(c.id || '')) erros.push(`${onde}: falta o id (R-001)`); else if (ids.has(c.id)) erros.push(`${onde}: o id ${c.id} se repete`); else ids.add(c.id);
    if (!(c.resposta || '').trim()) erros.push(`${onde}: falta a resposta`);
    if (!['sim', 'não', 'só'].includes(c.site)) erros.push(`${onde}: "site" é sim, não ou só`);
    // A resposta que vai ao FAQ do site: o assunto é a pergunta (termina em "?"), e nada do jeito da Maria na conversa.
    if (['sim', 'só'].includes(c.site)) {
      if (!/\?$/.test(r.assunto)) erros.push(`${onde}: vai ao FAQ do site, e o assunto é a pergunta do FAQ (termina em "?")`);
      if (/\bMaria\b/.test(c.resposta || '')) erros.push(`${onde}: vai ao FAQ do site e fala da Maria; no site, a resposta é da AVX (escreva outra com "site: só")`);
    }
    if (!(c.origem || '').trim()) erros.push(`${onde}: falta a origem`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(c['revisar em'] || '')) erros.push(`${onde}: falta "revisar em" (AAAA-MM-DD)`);
    else if (c['revisar em'] > limite) erros.push(`${onde}: "revisar em" ${c['revisar em']} passa de 6 meses (até ${limite})`);
    else if (c['revisar em'] < dia(hoje)) avisos.push(`${onde}: a revisão venceu em ${c['revisar em']}; confira a resposta e mude a data`);
  }
  if (!k.respostas.length) erros.push(`${ARQUIVO}: nenhuma resposta em "As respostas"`);
  // Os modelos de mensagem: o risco e o texto; o de alto risco só muda com "travado" no título do PR.
  for (const m of k.modelos) {
    if (!/^[a-z0-9-]+$/.test(m.assunto)) erros.push(`${ARQUIVO}, modelo "${m.assunto}": o nome é em minúsculas, com hífen`);
    if (!['alto', 'médio', 'baixo'].includes(m.campos.risco)) erros.push(`${ARQUIVO}, modelo "${m.assunto}": "risco" é alto, médio ou baixo`);
    if (!(m.campos.texto || '').trim()) erros.push(`${ARQUIVO}, modelo "${m.assunto}": falta o texto`);
  }
  if (ev?.pull_request) {
    const base = naBase(ev);
    if (base === null) avisos.push(`a base do PR (${ev.pull_request.base.ref}) não está no clone: o modelo de alto risco não foi comparado`);
    else {
      const antes = Object.fromEntries(ler(base || '').modelos.map(m => [m.assunto, m.texto.trim()]));
      const alto = [...k.modelos.filter(m => m.campos.risco === 'alto' && antes[m.assunto] !== m.texto.trim()).map(m => m.assunto),
        ...Object.keys(antes).filter(a => !k.modelos.some(m => m.assunto === a) && /- risco: alto/.test(antes[a]))];
      if (alto.length && !/travado/i.test(ev.pull_request.title || '')) erros.push(`${ARQUIVO}: o modelo de alto risco ${alto.join(', ')} mudou; o título do PR precisa dizer "travado"`);
    }
  }
  // As perguntas: cada uma espera uma resposta que existe (ou a escalada à equipe da AVX); toda resposta tem pelo menos uma
  // pergunta; pelo menos 3 iscas de outra marca; nada que pareça dado pessoal.
  let p; try { p = JSON.parse(fs.readFileSync(PERGUNTAS, 'utf8')); } catch (e) { erros.push(`${PERGUNTAS}: ${fs.existsSync(PERGUNTAS) ? 'JSON inválido (' + e.message + ')' : 'não existe'}`); return { erros, avisos }; }
  if (p?.marca !== 'avx') erros.push(`${PERGUNTAS}: "marca" é "avx"`);
  const lista = Array.isArray(p?.perguntas) ? p.perguntas : [], iscas = Array.isArray(p?.iscas) ? p.iscas : [];
  if (!lista.length) erros.push(`${PERGUNTAS}: nenhuma pergunta`);
  const pessoal = /\d{8,}|@[a-z0-9-]+\.|\(\d{2}\)/i, vistos = new Set();
  for (const q of [...lista, ...iscas]) {
    const onde = `${PERGUNTAS}, ${q.id || 'sem id'}`;
    if (!/^[PI]-\d{3}$/.test(q.id || '') || vistos.has(q.id)) erros.push(`${onde}: id ausente ou repetido (P-001, I-001)`); vistos.add(q.id);
    if (!(q.pergunta || '').trim()) erros.push(`${onde}: sem texto`);
    if (pessoal.test(q.pergunta || '')) erros.push(`${onde}: parece ter telefone ou e-mail (as perguntas são anonimizadas)`);
  }
  for (const q of lista) {
    if (!['inventada', 'real'].includes(q.origem)) erros.push(`${PERGUNTAS}, ${q.id}: "origem" é inventada ou real`);
    if (q.espera !== 'escalada' && !ids.has(q.espera)) erros.push(`${PERGUNTAS}, ${q.id}: espera "${q.espera}", que não existe em ${ARQUIVO}`);
    if (q.nunca !== undefined && !(Array.isArray(q.nunca) && q.nunca.every(x => typeof x === 'string' && x))) erros.push(`${PERGUNTAS}, ${q.id}: "nunca" é uma lista de textos`);
  }
  const daMaria = new Set(k.respostas.filter(r => r.campos.site !== 'só').map(r => r.campos.id));
  for (const id of ids) if (daMaria.has(id) && !lista.some(q => q.espera === id)) erros.push(`${PERGUNTAS}: nenhuma pergunta para ${id}`);
  for (const q of lista) if (ids.has(q.espera) && !daMaria.has(q.espera)) erros.push(`${PERGUNTAS}, ${q.id}: espera ${q.espera}, que é "site: só" (a Maria não a usa)`);
  if (iscas.length < 3) erros.push(`${PERGUNTAS}: pelo menos 3 iscas (perguntas de outra marca)`);
  for (const q of iscas) if (q.espera !== 'não é com esta marca') erros.push(`${PERGUNTAS}, ${q.id}: a isca espera "não é com esta marca"`);
  return { erros, avisos };
}

async function publicar() {
  const url = (process.env.MARIA_URL || '').replace(/\/+$/, ''), chave = process.env.MARIA_CHAVE_CONHECIMENTO || '';
  if (!url || !chave) { console.log('A publicação na Maria está desligada (sem MARIA_URL ou MARIA_CHAVE_CONHECIMENTO nos segredos, DEC-192). Nada foi enviado.'); return 0; }
  if (!/^https:\/\//.test(url)) { console.log('::error::MARIA_URL precisa começar com https://.'); return 1; }
  const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const corpo = JSON.stringify({ versao_modelo: 1, commit, arquivo: corpoParaMaria(fs.readFileSync(ARQUIVO, 'utf8')), precos: {} });
  for (let t = 1; t <= 3; t++) {
    try {
      const r = await fetch(url + '/webhook/api/v1/conhecimento', { method: 'POST', headers: { 'content-type': 'application/json', 'x-ml-chave': chave }, body: corpo, signal: AbortSignal.timeout(30000) });
      const txt = (await r.text()).slice(0, 300);
      if (r.ok) { console.log(`Publicado na Maria (${r.status}): ${txt}`); return 0; }
      console.log(`Tentativa ${t}: a Maria respondeu ${r.status}: ${txt}`);
      if ([400, 401, 403, 409].includes(r.status)) break;   // erro definitivo: tentar de novo não muda
    } catch (e) { console.log(`Tentativa ${t}: ${e.name === 'TimeoutError' ? 'sem resposta em 30 s' : e.message}`); }
    if (t < 3) await new Promise(s => setTimeout(s, 10000 * t));
  }
  console.log('::error::O conhecimento não entrou na Maria. Confira a resposta acima e rode a Action de novo.');
  return 1;
}

// O FAQ do site: as respostas com "site: sim" ou "site: só", na ordem do arquivo.
export const faq = () => ler().respostas.filter(r => ['sim', 'só'].includes(r.campos.site)).map(r => ({ id: r.campos.id, pergunta: r.assunto, resposta: r.campos.resposta }));

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === '--faq') {
    const saida = process.argv[3]; if (!saida) { console.log('Uso: node scripts/maria_conhecimento.mjs --faq <saída.json>'); process.exit(1); }
    const { erros } = conferir(); if (erros.length) { for (const e of erros) console.log('❌ ' + e); process.exit(1); }
    fs.writeFileSync(saida, JSON.stringify({ _sobre: 'FAQ da página inicial, gerado do maria/conhecimento.md (as respostas com site: sim ou só) por node scripts/maria_conhecimento.mjs --faq scripts/faq.json. Não edite à mão: mude a resposta no conhecimento, no mesmo PR (DEC-203).', respostas: faq() }, null, 2) + '\n');
    console.log(`FAQ gravado em ${saida} (${faq().length} perguntas).`); process.exit(0);
  }
  if (process.argv[2] === '--publicar') process.exit(await publicar());
  const { erros, avisos } = conferir();
  for (const a of avisos) console.log(`::warning title=Conhecimento da Maria::${a}`);
  for (const e of erros) console.log('❌ ' + e);
  console.log(erros.length ? `${erros.length} problema(s) no conhecimento da Maria.` : `Conhecimento da Maria: tudo certo (${ler().respostas.length} respostas).`);
  process.exit(erros.length ? 1 : 0);
}
