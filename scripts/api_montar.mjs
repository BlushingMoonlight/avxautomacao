// A API pública da AVX, sem servidor (DEC-256): gera o api/v1/avx.json do maria/conhecimento.md, no formato do contrato
// docs/api/avx.v1.json (OpenAPI 3.0). O arquivo sai no próprio site, em https://avxautomacao.com.br/api/v1/avx.json, só
// para leitura. Nunca edite o avx.json à mão: mude o conhecimento, por PR, e gere de novo.
// Uso: node scripts/api_montar.mjs (grava) · node scripts/api_montar.mjs --conferir (só confere; a "Conferir pull request").
//
// O que vai: as respostas que a Maria recebe (as "site: só" ficam de fora, e a SO_NA_CONVERSA também), as frases fechadas e a "versao", que é o
// SHA-256 do texto exato que a Action "Publicar na Maria" manda. Quem recebeu a publicação calcula o mesmo hash do que
// guardou e sabe se está em dia. O hash é do texto inteiro, com a que só existe na conversa. Não vão a origem das respostas, os limites, a conduta nem os modelos de mensagem.
import fs from 'node:fs'; import { createHash } from 'node:crypto';
import { ARQUIVO, corpoParaMaria, ler } from './maria_conhecimento.mjs';

const SAIDA = 'api/v1/avx.json', CONTRATO = 'docs/api/avx.v1.json';
const FRASES = ['instalação sem obras, em média 7 dias úteis', '5 anos de garantia com check-ups anuais inclusos',
  'processamento 100% local — a casa funciona com ou sem internet'];
// A que vai à Maria e nunca ao arquivo público: a R-012 toca em reserva técnica, e o que a AVX publica não fala disso, nem
// para negar (DEC-179). O fato do trabalho com o arquiteto está na R-034.
const SO_NA_CONVERSA = new Set(['R-012']);
const contrato = JSON.parse(fs.readFileSync(CONTRATO, 'utf8')), texto = fs.readFileSync(ARQUIVO, 'utf8');
const erros = [];

const doc = {
  contrato: contrato.info.version, marca: 'avx', site: 'https://avxautomacao.com.br',
  versao: createHash('sha256').update(corpoParaMaria(texto), 'utf8').digest('hex'),
  frases_fechadas: FRASES,
  respostas: ler(texto).respostas.filter(r => r.campos.site !== 'só' && !SO_NA_CONVERSA.has(r.campos.id))
    .map(r => ({ id: r.campos.id, assunto: r.assunto, resposta: r.campos.resposta, revisar_em: r.campos['revisar em'] })),
};

// O arquivo contra o esquema do contrato (só o que ele usa); campo publicado sem estar no contrato também é erro.
(function bate(v, s, onde) {
  if (s.$ref) return bate(v, s.$ref.slice(2).split('/').reduce((o, k) => o?.[k], contrato), onde);
  const tipo = Array.isArray(v) ? 'array' : typeof v;
  if (tipo !== s.type) return erros.push(`${onde}: é ${tipo}, e o contrato diz ${s.type}`);
  if (s.enum && !s.enum.includes(v)) erros.push(`${onde}: "${v}" não está na lista do contrato`);
  if (s.pattern && !new RegExp(s.pattern, 'u').test(v)) erros.push(`${onde}: "${v}" fora do formato do contrato`);
  if (s.minLength && v.length < s.minLength) erros.push(`${onde}: vazio`);
  if (s.minItems && v.length < s.minItems) erros.push(`${onde}: lista vazia`);
  if (tipo === 'array') v.forEach((x, i) => bate(x, s.items, `${onde}[${i}]`));
  if (tipo === 'object') {
    for (const k of s.required || []) if (!(k in v)) erros.push(`${onde}.${k}: falta`);
    for (const [k, x] of Object.entries(v)) if (s.properties?.[k]) bate(x, s.properties[k], `${onde}.${k}`); else erros.push(`${onde}.${k}: não está no contrato`);
  }
})(doc, contrato.paths['/api/v1/avx.json'].get.responses['200'].content['application/json'].schema, SAIDA);

// O arquivo sai no site e segue as regras dele: nada de WhatsApp, telefone, preço, comissão, reserva técnica nem o nome
// de quem atende.
const saida = JSON.stringify(doc, null, 2) + '\n';
for (const [re, porque] of [[/whats\s*app|wa\.me/i, 'WhatsApp não aparece no site'], [/R\$/, 'a AVX não tem preço escrito'],
  [/comiss[ãa]o|reserva t[ée]cnica|\bRT\b/i, 'o que a AVX publica não fala de comissão nem de reserva técnica (DEC-179)'],
  [/\bJean\b/, 'para fora, "a equipe da AVX" (DEC-226)'], [/\(?\b\d{2}\)?\s?9?\s?\d{4}[-\s.]\d{4}\b/, 'telefone não aparece no site']])
  if (re.test(saida.replace(doc.versao, ''))) erros.push(`${SAIDA}: ${porque} (achei "${saida.match(re)?.[0]}")`);
const corrido = texto.replace(/\s+/g, ' ');
for (const f of FRASES) if (!corrido.includes(f)) erros.push(`${ARQUIVO}: não traz a frase fechada "${f}"`);

if (process.argv[2] === '--conferir') {
  if ((fs.existsSync(SAIDA) ? fs.readFileSync(SAIDA, 'utf8') : '') !== saida) erros.push(`${SAIDA}: diferente do ${ARQUIVO}; rode node scripts/api_montar.mjs`);
} else if (!erros.length) { fs.mkdirSync('api/v1', { recursive: true }); fs.writeFileSync(SAIDA, saida); }
for (const e of erros) console.log('❌ ' + e);
console.log(erros.length ? `${erros.length} problema(s) na API da AVX.` : `API da AVX: tudo certo (${doc.respostas.length} respostas, versão ${doc.versao.slice(0, 12)}).`);
process.exit(erros.length ? 1 : 0);
