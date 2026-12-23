// O teste do aviso do IndexNow (DEC-262), com um servidor falso: nunca chama o buscador de verdade.
// Monta um site mínimo num repositório de git temporário e confere o que sai. Uso: node scripts/indexnow_teste.mjs
import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import http from 'node:http'; import { execFileSync, spawn } from 'node:child_process';

const SCRIPT = path.resolve('scripts/indexnow.mjs'), SITE = 'https://avxautomacao.com.br';
const chave = fs.readFileSync(SCRIPT, 'utf8').match(/CHAVE = '([^']+)'/)[1];
assert.match(chave, /^[a-zA-Z0-9-]{8,128}$/);
assert.equal(fs.readFileSync(`${chave}.txt`, 'utf8'), chave, 'o arquivo da chave, na raiz do site');

let resposta = 200, pedidos = [];
const falso = http.createServer((q, r) => { let c = ''; q.on('data', d => c += d); q.on('end', () => { pedidos.push(JSON.parse(c)); if (!resposta) return; r.writeHead(resposta); r.end(); }); });
await new Promise(ok => falso.listen(0, '127.0.0.1', ok));
const endereco = `http://127.0.0.1:${falso.address().port}/indexnow`;

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'indexnow-'));
const por = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
const git = (...a) => execFileSync('git', ['-c', 'user.name=Teste', '-c', 'user.email=teste@exemplo.com', '-c', 'commit.gpgsign=false', ...a], { cwd: dir, encoding: 'utf8' }).trim();
const gravar = () => { git('add', '-A'); git('commit', '-qm', 'teste'); return git('rev-parse', 'HEAD'); };
const rodar = (arg, para = endereco) => new Promise(ok => { pedidos = [];
  const p = spawn(process.execPath, [SCRIPT, arg], { cwd: dir, env: { ...process.env, INDEXNOW_ENDERECO: para, INDEXNOW_ESPERA: '1500' } });
  let saida = ''; p.stdout.on('data', d => saida += d); p.on('close', codigo => ok({ codigo, saida, pedidos })); });

try {
  const paginas = ['/', '/termos.html', '/guias/um/', '/guias/dois/'];
  por('sitemap.xml', paginas.map(p => `<url><loc>${SITE}${p}</loc></url>`).join('\n'));
  por(`${chave}.txt`, chave);
  for (const f of ['index.html', 'termos.html', 'guias/um/index.html', 'guias/dois/index.html', 'prototipo/index.html']) por(f, 'a');
  git('init', '-q'); const antes = gravar();

  let r = await rodar('--desde=' + antes);
  assert.deepEqual([r.codigo, r.pedidos.length], [0, 0], 'nada mudou: não chama ninguém');

  for (const f of ['index.html', 'guias/um/index.html', 'prototipo/index.html', 'LEIA.md']) por(f, 'b');
  gravar(); r = await rodar('--desde=' + antes);
  assert.equal(r.codigo, 0);
  assert.deepEqual(r.pedidos, [{ host: 'avxautomacao.com.br', key: chave, keyLocation: `${SITE}/${chave}.txt`, urlList: [`${SITE}/`, `${SITE}/guias/um/`] }], 'só as mudadas que estão no sitemap');

  resposta = 202; r = await rodar('--tudo');
  assert.equal(r.codigo, 0, '202 também é recebido'); assert.deepEqual(r.pedidos[0].urlList, paginas.map(p => SITE + p));

  const conferir = (r, codigo, marca, nome) => { assert.equal(r.codigo, codigo, nome); assert.match(r.saida, new RegExp(`^::${marca} `), nome); };
  for (resposta of [400, 403, 422]) conferir(await rodar('--tudo'), 1, 'error', `${resposta} é erro de configuração`);
  for (resposta of [429, 500, 503]) conferir(await rodar('--tudo'), 0, 'warning', `${resposta} é só aviso`);
  resposta = 0; conferir(await rodar('--tudo'), 0, 'warning', 'a demora é só aviso'); resposta = 200;
  conferir(await rodar('--tudo', 'http://127.0.0.1:1/'), 0, 'warning', 'servidor fora do ar é só aviso');
  assert.equal((await rodar('--desde=' + '0'.repeat(40))).codigo, 1, 'commit que não existe é falha');
  fs.rmSync(path.join(dir, `${chave}.txt`)); conferir(await rodar('--tudo'), 1, 'error', 'sem o arquivo da chave é erro de configuração');
  console.log('IndexNow: o teste passou (servidor falso).');
} finally { falso.closeAllConnections(); falso.close(); fs.rmSync(dir, { recursive: true, force: true }); }
