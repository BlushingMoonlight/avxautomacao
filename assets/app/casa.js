/* A casa que acompanha a página e o aplicativo que mexe nela (DEC-265, DEC-266, DEC-269; o fluxo em docs/fluxo/inicio.md).
   - Um gesto, uma parada: a rolagem é o rolagem.js, sobre o encaixe do navegador. Aqui só se lê onde ela está.
   - Cada cômodo tem um estado só (DEC-269): a parada, a Casa inteira, a fachada e o assistente leem e mudam o mesmo.
   - Ao chegar numa parada, a casa age (a luz daquela hora); depois, só a pessoa. No que ela já mexeu, a casa não mexe mais.
   - Tudo o que o aplicativo mostra se usa, e o efeito se vê na casa: nada de linha que só informa (DEC-266).
   - A luz é a soma das camadas da imagem (mix-blend-mode, no assets/inicio/inicio.css): o controle muda a opacidade de cada uma.
   - Com menos movimento, tudo troca direto, sem animação nem 3D. Sem a classe "vivo" (o celular deitado), cada parada é uma
     imagem comum, já acesa, e o aplicativo é um bloco no fim da casa.
   - A aba Assistente é o Mordomo ou a Ava, da casa de demonstração (mordomo.js), e não a conversa do site (assets/chat/).
   Nada daqui comanda uma casa de verdade, e nada vai ao Google Analytics. */
import { perguntarAoMordomo, servidorResponde } from './mordomo.js';
import { andar, indo, encaixar, emGesto } from './rolagem.js';
import { carregarQuadros, soltarQuadros, desenharQuadro, esconderQuadros, quadrosVindo, quadrosProntos } from './movimento.js';

const raiz = document.documentElement, menos = matchMedia('(prefers-reduced-motion: reduce)');
const celular = matchMedia('(max-width: 699px)'), deitado = matchMedia('(max-height: 479px) and (min-width: 560px)');
const emPe = matchMedia('(orientation: portrait)');
const um = (s, p = document) => p.querySelector(s), todos = (s, p = document) => [...p.querySelectorAll(s)];
const vivo = () => raiz.classList.contains('vivo');
const cabeNaTela = () => !deitado.matches && CSS.supports('height', '100svh');
raiz.classList.toggle('vivo', cabeNaTela()); encaixar();

/* ---------- A casa: o que cada parada tem, antes e depois de a casa agir ----------
   luz: 0 a 100, uma camada · cortina: 0 (fechada) a 100 (aberta) · chave: liga e desliga · ar: a temperatura · cena: vários de uma vez
   "se": o item só entra quando a camada dele existe (a porta e a cortina do cinema, que vêm com os quadros do movimento) */
const F = (id, nome, camada, antes, depois) => ({ t: 'luz', id, nome, camada, antes, depois, icone: 'luz' });
const C = (id, nome, camada, icone, sim, nao, antes, depois, se) => ({ t: 'chave', id, nome, camada, icone, sim, nao, antes, depois, se });
const Q = (nome, liga, desliga) => ({ t: 'cena', nome, liga, desliga, icone: 'cena' });
const CASA = {
  exterior: { nome: 'Minha casa', hora: '17h52', itens: [F('dentro', 'Luzes da casa', 'exterior-dentro', 0, 100), F('jardim', 'Varanda e piscina', 'exterior-jardim', 0, 100)] },
  entrada: { nome: 'Entrada', hora: '18h40', itens: [Q('Cheguei', { luz: 85, porta: 1 }, { luz: 0, porta: 0 }), F('luz', 'Luz do caminho', 'entrada-luz', 0, 85), C('porta', 'Porta', '', 'porta', 'Aberta', 'Fechada', 0, 1, 'entrada-fechada-base')] },
  living: { nome: 'Living', hora: '19h05', itens: [{ t: 'cortina', id: 'cortina', nome: 'Cortina', icone: 'cortina', antes: 100, depois: 0 }, F('sanca', 'Luz da sanca', 'living-sanca', 0, 100)] },
  cozinha: { nome: 'Cozinha e jantar', hora: '20h10', itens: [F('pend', 'Pendentes', 'cozinha-pend', 100, 60), F('jantar', 'Mesa de jantar', 'cozinha-jantar', 0, 90), F('bancada', 'Bancada', 'cozinha-bancada', 100, 50)] },
  cinema: { nome: 'Living à noite', hora: '21h30', itens: [Q('Cinema', { sanca: 35, tela: 1, cortina: 0 }, { sanca: 100, tela: 0 }), F('sanca', 'Luz da sanca', 'cinema-sanca', 100, 35), C('tela', 'Tela', 'cinema-tela', 'tela', 'Ligada', 'Desligada', 0, 1), { t: 'cortina', id: 'cortina', nome: 'Cortina', icone: 'cortina', antes: 0, depois: 0, se: 'cinema-aberta-base' }] },
  suite: { nome: 'Suíte', hora: '22h50', itens: [{ t: 'ar', id: 'ar', nome: 'Ar', icone: 'ar', antes: 24, depois: 23 }, F('abajur', 'Abajures', 'suite-abajur', 100, 85), F('rodape', 'Luz do rodapé', 'suite-rodape', 0, 80)] },
  banheiro: { nome: 'Banheiro', hora: '23h15', itens: [F('espelho', 'Espelho', 'banheiro-espelho', 0, 100), F('noite', 'Luz da noite', 'banheiro-noite', 0, 80)] },
  central: { nome: 'Central de Controle', hora: '00h20', itens: [C('internet', 'Internet', '', 'rede', 'Conectada', 'Sem conexão', 1, 0), F('nicho', 'Luz do nicho', 'central-nicho', 50, 100)] },
  'casa-viva': { nome: 'Casa inteira', hora: '18h50', itens: [F('sala', 'Living', 'casa-viva-sala', 0, 85), F('cozinha', 'Cozinha', 'casa-viva-cozinha', 0, 75), F('entrada', 'Entrada', 'casa-viva-entrada', 0, 85), F('suite', 'Suíte', 'casa-viva-suite', 0, 0), F('banheiro', 'Banheiro', 'casa-viva-banheiro', 0, 0), F('varanda', 'Varanda', 'casa-viva-varanda', 0, 80)] }
};
// As cenas, com as chaves que o servidor recebe (a "boa-noite" vai como "boa_noite", mordomo.js). "mais": o que vai além da luz
const CENAS = {
  manha: { nome: 'Bom dia', luz: { sala: 0, cozinha: 60, entrada: 0, suite: 30, banheiro: 80, varanda: 0 } },
  cheguei: { nome: 'Cheguei', luz: { sala: 85, cozinha: 75, entrada: 85, suite: 0, banheiro: 0, varanda: 80 } },
  cinema: { nome: 'Cinema', luz: { sala: 35, cozinha: 0, entrada: 0, suite: 0, banheiro: 0, varanda: 25 }, mais: { 'sala.tela': 1, 'sala.cortina': 0 } },
  'boa-noite': { nome: 'Boa noite', luz: { sala: 0, cozinha: 0, entrada: 0, suite: 25, banheiro: 0, varanda: 0 }, mais: { 'sala.tela': 0 } }
};
const ORDEM = Object.keys(CASA), SALAS = Object.keys(CENAS.cheguei.luz), TODA = 'casa-viva';
const imagens = Object.fromEntries(todos('[data-camada]').map(i => [i.dataset.camada, i]));
for (const c of Object.values(CASA)) c.itens = c.itens.filter(i => !i.se || imagens[i.se]);

/* ---------- O estado: um só por cômodo (DEC-269) ----------
   "real" guarda cada aparelho uma vez ('suite.abajur'); as paradas e a Casa inteira são janelas para ele, pelo "estado".
   O living aparece em duas paradas (19h05 e 21h30): a sanca e a cortina são as mesmas. A varanda é a da fachada.
   A luz de um cômodo com várias é a da mais forte; mudar o cômodo muda todas. "Luzes da casa", na fachada, é a de dentro toda. */
const real = {}, estado = {}, mexeu = {}, tocou = new Set(), volta = {};
const LUZES = { sala: ['sala.sanca'], cozinha: ['cozinha.pend', 'cozinha.jantar', 'cozinha.bancada'], entrada: ['entrada.luz'], suite: ['suite.abajur', 'suite.rodape'], banheiro: ['banheiro.espelho', 'banheiro.noite'], varanda: ['varanda.luz'] };
const DENTRO = SALAS.filter(s => s !== 'varanda').flatMap(s => LUZES[s]);
const chaves = (p, id) => p === TODA ? LUZES[id] : p === 'exterior' ? (id === 'dentro' ? DENTRO : LUZES.varanda) : [`${p === 'living' || p === 'cinema' ? 'sala' : p}.${id}`];
let escuro = vivo();   // a fachada começa apagada, antes de a casa agir pela primeira vez
for (const p of ORDEM) { estado[p] = {}; for (const i of CASA[p].itens) if (i.id) {
  const k = chaves(p, i.id); if (k.length === 1) real[k[0]] ??= vivo() ? i.antes : i.depois;   // o primeiro que cita vale: a sanca do living, e não a do cinema
  Object.defineProperty(estado[p], i.id, { enumerable: true, get: () => i.id === 'dentro' && escuro ? 0 : Math.max(...k.map(x => real[x])), set: v => { escuro = false; k.forEach(x => { real[x] = v; }); } });
} }
if (!vivo()) real['central.internet'] = 1;
const daCenaDaCasa = c => [...SALAS.flatMap(s => LUZES[s].map(k => [k, c.luz[s]])), ...Object.entries(c.mais || {}).filter(([k]) => k in real)];
const cena = () => Object.keys(CENAS).find(id => daCenaDaCasa(CENAS[id]).every(([k, v]) => real[k] === v)) || '';
let atual = vivo() ? 'exterior' : TODA, aba = 'ambiente';

/* ---------- Da casa para a imagem ---------- */
const por = (camada, v) => { const e = imagens[camada]; if (e && e.style.getPropertyValue('--v') !== String(v)) e.style.setProperty('--v', v); };
function pintar(p) {
  for (const i of CASA[p].itens) if (i.camada) por(i.camada, i.t === 'luz' ? estado[p][i.id] / 100 : estado[p][i.id]);
  if (MOVEIS[p]) correr(MOVEIS[p].chave);
  if (p === 'central') um('.quadro[data-cena="central"]').dataset.internet = estado.central.internet ? '1' : '0';   // a luz da rede, no aparelho
}
const pintarTudo = () => ORDEM.forEach(pintar);
// O que se move: a cortina do living (nas duas paradas dele) e a porta da entrada (movimento.js). Corre em 1,2 s de ponta a ponta,
// sempre do ponto em que está: dá para inverter no meio. Cada ponta tem as suas camadas de luz, e a luz passa de uma para a outra junto.
// A posição é uma só por aparelho. Só sai do lugar à vista: com a pessoa a caminho, espera ela chegar; longe dela, já fica no lugar.
// Na rede lenta, a imagem parada espera os quadros, e o cartão diz "Fechando…"; se eles faltarem ou passarem de ESPERA, as duas
// pontas se fundem até o fim.
const CORRE = 1200, ACENDE = 900, ESPERA = 8000, posicao = {}, MOVEIS = {};
for (const [p, m] of Object.entries({
  living: { id: 'cortina', aberta: { base: 'aberta', sanca: 'sanca' }, fechada: { base: 'fechada', sanca: 'fechada-sanca' }, cima: 'fechada' },
  cinema: { id: 'cortina', aberta: { base: 'aberta-base', sanca: 'aberta-sanca', tela: 'aberta-tela' }, fechada: { base: 'base', sanca: 'sanca', tela: 'tela' }, cima: 'aberta' },
  entrada: { id: 'porta', aberta: { base: 'base', luz: 'luz' }, fechada: { base: 'fechada-base', luz: 'fechada-luz' }, cima: 'fechada' }
})) if (imagens[`${p}-${m[m.cima].base}`]) { MOVEIS[p] = { ...m, chave: chaves(p, m.id)[0], luzes: Object.keys(m.aberta).filter(c => c !== 'base'), pontas: Object.fromEntries(Object.keys(m.aberta).map(c => [c, [m.aberta[c], m.fechada[c]].map(x => imagens[`${p}-${x}`] || um(`.quadro[data-cena="${p}"] img`))])) }; um(`.quadro[data-cena="${p}"]`).dataset.movel = ''; }
const metaDaLuz = (p, c) => { const i = CASA[p].itens.find(x => x.id === c); return i ? estado[p][c] / (i.t === 'luz' ? 100 : 1) : 1; };
const donos = chave => Object.keys(MOVEIS).filter(p => MOVEIS[p].chave === chave);
const daVez = chave => { const d = donos(chave); return d.includes(atual) ? atual : d[0]; };
// Parada no meio, a cortina fica no quadro mais perto do valor pedido, e não na mistura de dois
const metaDoMovel = p => {
  const v = estado[p][MOVEIS[p].id] * (MOVEIS[p].id === 'porta' ? 100 : 1), n = parseInt(um(`.quadro[data-cena="${p}"] .cena`).dataset.movimento) + 1;
  if (!vivo()) return v < 50 ? 0 : 100;   // o celular deitado: a imagem comum, numa das pontas
  return v > 0 && v < 100 && n ? Math.min(n - 1, Math.max(1, Math.round(v / 100 * n))) / n * 100 : v;
};
// Enquanto não termina: 1 abrindo, -1 fechando, 0 parada (o cartão diz)
const andando = p => { const m = MOVEIS[p], c = m && posicao[m.chave]; return c ? Math.sign(metaDoMovel(daVez(m.chave)) - c.agora) : 0; };
function mostrarMovel(p) {
  const m = MOVEIS[p], c = posicao[m.chave], a = c.agora / 100, nosQuadros = a > 0 && a < 1 && !c.funde && desenharQuadro(p, 1 - a, m.luz);
  if (!nosQuadros) esconderQuadros(p);
  por(`${p}-${m[m.cima].base}`, m.cima === 'aberta' ? a : 1 - a);
  for (const l of m.luzes) { por(`${p}-${m.aberta[l]}`, nosQuadros ? 0 : m.luz[l] * a); por(`${p}-${m.fechada[l]}`, nosQuadros ? 0 : m.luz[l] * (1 - a)); }
}
function correr(chave) {
  const d = donos(chave), c = posicao[chave] ||= { agora: metaDoMovel(daVez(chave)), q: 0, pediu: 0 };
  for (const p of d) MOVEIS[p].luz ||= Object.fromEntries(MOVEIS[p].luzes.map(l => [l, metaDaLuz(p, l)]));
  const luzes = passo => d.forEach(p => MOVEIS[p].luzes.forEach(l => { MOVEIS[p].luz[l] = ate(MOVEIS[p].luz[l], metaDaLuz(p, l), passo); }));
  const ate = (v, alvo, passo) => Math.abs(alvo - v) <= passo ? alvo : v + Math.sign(alvo - v) * passo;
  const chegou = () => c.agora === metaDoMovel(daVez(chave)) && d.every(p => MOVEIS[p].luzes.every(l => MOVEIS[p].luz[l] === metaDaLuz(p, l)));
  if (menos.matches || !vivo()) { c.agora = metaDoMovel(daVez(chave)); c.funde = false; luzes(1); }
  d.forEach(mostrarMovel); if (c.q || chegou()) return;
  let antes = performance.now(); c.pediu = 0;
  const move = passo => {
    const p = daVez(chave), alvo = metaDoMovel(p); if (c.agora === alvo) { c.pediu = 0; return; }
    if (c.agora === 0 || c.agora === 100) {
      const vai = indo(), aCaminho = vai instanceof Element && d.includes(vai.dataset.parada);
      if (aCaminho) { c.pediu = 0; return; }
      if (atual !== p) { c.agora = alvo; return; }
      c.pediu ||= performance.now(); if (emGesto() || (quadrosVindo(p) && performance.now() - c.pediu < ESPERA)) return;
      c.funde = !quadrosProntos(p);
    }
    c.agora = ate(c.agora, alvo, passo);
  };
  const quadro = t => {
    const dt = Math.max(0, t - antes), parada = andando(d[0]) === 0; antes = t; move(dt * 100 / CORRE); luzes(raiz.classList.contains('na-mao') ? 1 : dt / ACENDE); d.forEach(mostrarMovel);
    if (!parada && andando(d[0]) === 0) refrescar();   // terminou: o cartão troca "Fechando…" por "Fechada"
    c.q = chegou() ? 0 : requestAnimationFrame(quadro);
  };
  c.q = requestAnimationFrame(quadro);
}
// O ar: o AVX-H&T lê a temperatura do quarto, que caminha até a escolhida
let medida = CASA.suite.itens[0].antes, relogioDoAr = 0;
const emGraus = n => n.toFixed(1).replace('.', ',') + '°';
const quadroDaSuite = um('.quadro[data-cena="suite"]'), etiqueta = um('.marca span', quadroDaSuite);
function mostrarMedida() { todos('[data-medida]').forEach(e => { e.textContent = 'Agora ' + emGraus(medida); }); if (etiqueta) etiqueta.textContent = 'AVX-H&T ' + emGraus(medida);
  // E a luz do quarto acompanha: um tom frio abaixo de 23°, quente acima, mais forte quanto mais longe
  const q = quadroDaSuite; q.style.setProperty('--frio', Math.max(0, (23 - medida) / 5).toFixed(3)); q.style.setProperty('--quente', Math.max(0, (medida - 23) / 5).toFixed(3)); }
function esfriar() {
  clearInterval(relogioDoAr); const andarUm = () => { const f = estado.suite.ar - medida; medida = menos.matches || Math.abs(f) < .1 ? estado.suite.ar : Math.round((medida + Math.sign(f) * .1) * 10) / 10; mostrarMedida(); if (medida === estado.suite.ar) clearInterval(relogioDoAr); };
  relogioDoAr = setInterval(andarUm, 260); if (menos.matches) andarUm();
}
// A pessoa (ou o assistente, a pedido dela). As "Luzes da casa", na fachada, mudam os cômodos sem segurar a casa: cada parada ainda age na hora dela
function mudar(p, id, v) { estado[p][id] = v; mexeu[p] = true; if (id !== 'dentro') chaves(p, id).forEach(k => tocou.add(k)); if (id === 'ar') esfriar(); pintarTudo(); }
// A casa, ao chegar numa parada: só no que a pessoa ainda não mexeu
function agir(p) {
  escuro = false; if (mexeu[p]) { pintarTudo(); return; }
  const faz = p === TODA ? daCenaDaCasa(CENAS.cheguei) : CASA[p].itens.filter(i => i.id && i.id !== 'dentro').map(i => [chaves(p, i.id)[0], i.depois]);
  for (const [k, v] of faz) if (!tocou.has(k)) real[k] = v;
  if (p === 'suite') esfriar();
  pintarTudo(); if (atual === p) desenhar();
}
pintarTudo(); if (!vivo()) medida = estado.suite.ar; mostrarMedida();

/* ---------- O aplicativo ---------- */
const app = um('#app'), corpo = um('.app__corpo'), alca = um('.app__alca'), abas = todos('[data-aba]');
const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto != null) e.textContent = texto; return e; };
const luz = v => +v === 0 ? 'Apagada' : v + '%';
const aberta = () => app.dataset.aberta === '1';
const fechadaNoCelular = () => vivo() && celular.matches && !aberta();

// Os ícones são nossos: traço simples, numa grade de 24
const TRACOS = {
  luz: 'M9 18h6M10 21h4M8.5 15c0-1.6-2.5-2.8-2.5-6a6 6 0 0 1 12 0c0 3.2-2.5 4.4-2.5 6z', cortina: 'M3 4h18M5 4v16c2.5-1 4-5 4-9V4M19 4v16c-2.5-1-4-5-4-9V4', porta: 'M6 21V3.5h12V21M3.5 21h17M14.5 12.5v.01',
  tela: 'M3 5h18v11.5H3zM9 20h6', ar: 'M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9', rede: 'M4 10a12 12 0 0 1 16 0M7 13.5a7.5 7.5 0 0 1 10 0M12 18v.01', cena: 'M8 5.5v13l10.5-6.5z'
};
function icone(nome) {
  const e = el('span', 'icone'), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', TRACOS[nome]); s.append(p); e.append(s); return e;
}
const daCena = (p, c) => Object.entries(c).filter(([id]) => id in estado[p]);
const ligado = (p, i) => i.t === 'cena' ? daCena(p, i.liga).every(([id, v]) => estado[p][id] === v) : i.t === 'ar' ? true : estado[p][i.id] > 0;
// valor: o que foi pedido, mesmo com a cortina ou a porta ainda no caminho
function emPalavras(p, i, valor) {
  const v = estado[p][i.id];
  if (i.t === 'cena') return ligado(p, i) ? 'Cena ligada' : 'Tocar para ligar';
  if (i.id === MOVEIS[p]?.id && !valor && !raiz.classList.contains('na-mao') && andando(p)) return andando(p) > 0 ? 'Abrindo…' : 'Fechando…';
  if (i.t === 'cortina') return +v === 0 ? 'Fechada' : +v === 100 ? 'Aberta' : v + '% aberta';
  return i.t === 'chave' ? (v ? i.sim : i.nao) : luz(v);
}
// Um cartão por aparelho: o ícone num círculo que acende, o nome, o estado e, se regula, a faixa grande embaixo
function cartao(p, i, pequeno) {
  const c = el('div', 'cartao' + (pequeno ? ' cartao--pequeno' : '')), topo = el(i.t === 'ar' ? 'div' : 'button', i.t === 'ar' ? 'cartao__topo' : 'cartao__topo ctl--chave');
  const texto = el('span', 'cartao__texto'), estadoDele = el('small'); texto.append(el('b', '', i.nome), estadoDele); topo.append(icone(i.icone), texto); c.append(topo); c.dataset.cor = i.icone; c.dataset.id = i.id || 'cena';
  c.atualizar = () => { const on = ligado(p, i); c.dataset.ligado = on ? '1' : '0'; if (i.t !== 'ar') { estadoDele.textContent = emPalavras(p, i); topo.setAttribute('aria-pressed', String(on)); } c.regua?.(); };
  if (i.t === 'ar') {
    estadoDele.dataset.medida = ''; estadoDele.textContent = 'Agora ' + emGraus(medida);
    const d = el('div', 'graus'), o = el('output', '', estado[p].ar + '°');
    const bt = (s, n, q) => { const b = el('button', '', s); b.type = 'button'; b.setAttribute('aria-label', n); b.addEventListener('click', () => { mudar(p, 'ar', Math.min(28, Math.max(18, estado[p].ar + q))); o.textContent = estado[p].ar + '°'; }); return b; };
    d.append(bt('−', 'Diminuir a temperatura', -1), o, bt('+', 'Aumentar a temperatura', 1)); c.append(d);
  } else {
    topo.type = 'button';
    topo.addEventListener('click', () => {
      const on = ligado(p, i);
      if (i.t === 'cena') daCena(p, on ? i.desliga : i.liga).forEach(([id, v]) => mudar(p, id, v));
      else if (i.t === 'chave') mudar(p, i.id, on ? 0 : 1);
      else if (i.t === 'cortina') mudar(p, i.id, on ? 0 : 100);
      else { const k = chaves(p, i.id), v = p + i.id; if (on) volta[v] = k.map(x => real[x]); mudar(p, i.id, on ? 0 : i.depois || 100); if (!on && volta[v]) { k.forEach((x, n) => { real[x] = volta[v][n]; }); pintarTudo(); } }   // religa cada uma como estava
      refrescar();
    });
    if ((i.t === 'luz' || i.t === 'cortina') && !pequeno) c.append(faixa(p, i, c));
  }
  // O que abre e fecha tem os dois botões, à vista com o aplicativo aberto
  if ((i.t === 'cortina' || i.id === 'porta') && !fechadaNoCelular()) {
    const g = el('div', 'abre-fecha'), cheio = i.t === 'cortina' ? 100 : 1;
    for (const [n, v] of [['Abrir', cheio], ['Fechar', 0]]) { const b = el('button', '', n); b.type = 'button'; b.setAttribute('aria-label', `${n} a ${i.nome.toLowerCase()}`); b.addEventListener('click', () => { mudar(p, i.id, v); refrescar(); }); g.append(b); }
    c.append(g);
  }
  c.atualizar(); return c;
}
function faixa(p, i, dono) {
  const c = el('div', 'ctl--faixa'), r = document.createElement('input');
  r.type = 'range'; r.min = 0; r.max = 100; r.step = 5; r.setAttribute('aria-label', i.nome);
  dono.regua = () => { r.value = estado[p][i.id]; c.style.setProperty('--n', estado[p][i.id]); r.setAttribute('aria-valuetext', emPalavras(p, i, true)); };
  const levar = x => { mudar(p, i.id, +x); refrescar(); };
  r.addEventListener('input', () => levar(r.value));
  // O dedo: arrastar para os lados ajusta, o toque põe no lugar tocado, e arrastar para cima ou para baixo muda de parada
  let de = null;
  const em = e => { const k = c.getBoundingClientRect(); return Math.max(0, Math.min(100, Math.round((e.clientX - k.left) / k.width * 20) * 5)); };
  c.addEventListener('pointerdown', e => { if (e.button) return; de = { x: e.clientX, y: e.clientY, segue: false }; });
  c.addEventListener('pointermove', e => {
    if (!de) return; const dx = Math.abs(e.clientX - de.x), dy = Math.abs(e.clientY - de.y);
    if (!de.segue) { if (dx < 5 || dx < dy) { if (dy > 10) de = null; return; } de.segue = true; c.setPointerCapture(e.pointerId); raiz.classList.add('na-mao'); }
    levar(em(e));
  });
  const soltar = e => { if (de && !de.segue && e.type === 'pointerup') levar(em(e)); if (de && e.type === 'pointerup') r.focus({ preventScroll: true, focusVisible: false }); de = null; raiz.classList.remove('na-mao'); };
  c.addEventListener('pointerup', soltar); c.addEventListener('pointercancel', soltar);
  c.append(r); return c;
}
// O que mudou aparece em todos os cartões, sem redesenhar (o foco e o dedo ficam onde estão)
function refrescar() {
  todos('.cartao', corpo).forEach(c => c.atualizar()); const e = um('.app__estado', corpo); if (e && aba === 'ambiente') e.textContent = resumo(atual);
  um('[data-rede]').textContent = estado.central.internet ? 'Em casa' : 'Sem internet'; todos('.cenas button', corpo).forEach(x => x.setAttribute('aria-pressed', String(cena() === x.dataset.cena)));
}
function resumo(p) {
  if (p === 'central') return estado.central.internet ? 'Tudo em ordem' : 'Tudo segue funcionando';
  const l = CASA[p].itens.filter(i => i.t === 'luz' && estado[p][i.id] > 0).length;
  return l ? (l === 1 ? '1 luz acesa' : l + ' luzes acesas') : 'Luzes apagadas';
}
const ir = p => { const s = um(`[data-parada="${p}"]`); if (vivo()) andar(s); else s.scrollIntoView({ behavior: menos.matches ? 'auto' : 'smooth' }); };
function porCena(id) { escuro = false; for (const [k, v] of daCenaDaCasa(CENAS[id])) { real[k] = v; tocou.add(k); } mexeu[TODA] = true; pintarTudo(); }
function aplicarCena(id) { porCena(id); if (vivo() && atual !== TODA) ir(TODA); desenhar(); }

const CURTO = { exterior: 'Fachada', cozinha: 'Cozinha', cinema: 'Cinema', central: 'Central' };
function comodos(lista) {
  const g = el('div', 'comodos');
  lista.forEach(p => { const b = el('button', '', CURTO[p] || CASA[p].nome); b.type = 'button'; b.append(el('small', '', p === TODA ? 'Todos' : CASA[p].hora)); b.addEventListener('click', () => { aba = 'ambiente'; ir(p); desenhar(); (celular.matches && vivo() ? alca : abas[0]).focus({ preventScroll: true }); }); g.append(b); });
  return g;
}
function botoesDeCena(ids) {
  const g = el('div', 'cenas'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Cenas');
  ids.forEach(id => { const b = el('button', '', CENAS[id].nome); b.type = 'button'; b.dataset.cena = id; b.setAttribute('aria-pressed', String(cena() === id)); b.addEventListener('click', () => { aplicarCena(id); um(`[data-cena="${id}"]`, corpo)?.focus({ preventScroll: true }); }); g.append(b); });
  return g;
}

/* ---------- A aba Assistente: o Mordomo ou a Ava, a pessoa escolhe ---------- */
const NOMES = { mordomo: 'Mordomo', ava: 'Ava' }, OLA = { mordomo: 'Sou o Mordomo, o assistente virtual desta casa. O que você quer agora?', ava: 'Sou a Ava, a assistente virtual desta casa. O que você quer agora?' };
let quem = 'mordomo';
const conversa = [['ela', OLA.mordomo]];
let pensando = false, escrito = '';
function trocarAssistente(id) { if (id === quem || pensando) return; quem = id; if (conversa.length === 1) conversa[0][1] = OLA[id]; else conversa.push(['ela', OLA[id]]); desenhar(); um(`[data-quem="${id}"]`, corpo)?.focus({ preventScroll: true }); }
const oNome = id => CASA[TODA].itens.find(i => i.id === id)?.nome || 'Living', lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
const temPorta = 'porta' in estado.entrada, cortina = () => emPalavras('living', CASA.living.itens[0], true).toLowerCase();
// O cômodo à vista: é nele que "apaga a luz", sem dizer onde, mexe
const AQUI = { entrada: 'entrada', living: 'sala', cozinha: 'cozinha', cinema: 'sala', suite: 'suite', banheiro: 'banheiro' };
// O que o assistente sabe da casa. "salas", "hora" e "cenas" são o retrato que o servidor recebe (mordomo.js); o resto fica na página
const retratoDaCasa = () => ({
  hora: CASA[atual].hora.replace('h', ':'), cenas: Object.keys(CENAS), semEspera: menos.matches,
  salas: SALAS.map(id => ({ id, luz: estado[TODA][id], ...(id === 'sala' ? { cortina: estado.living.cortina } : {}), ...(id === 'suite' ? { clima: estado.suite.ar } : {}) })),
  nome: oNome, temAr: id => id === 'suite', temCortina: id => id === 'sala', temPorta, aqui: AQUI[atual] || null,
  porta: temPorta && !!estado.entrada.porta, tela: !!estado.cinema.tela, internet: !!estado.central.internet, lampada: (p, id) => estado[p][id],
  retrato: () => { const l = SALAS.filter(id => estado[TODA][id] > 0).map(id => `${oNome(id).toLowerCase()} em ${estado[TODA][id]}%`); return (l.length ? `Luz acesa: ${lista(l)}. ` : 'Todas as luzes estão apagadas. ') + `Cortina do living ${cortina()}, ${temPorta ? `porta ${estado.entrada.porta ? 'aberta' : 'fechada'}, ` : ''}tela ${estado.cinema.tela ? 'ligada' : 'desligada'} e ar da suíte em ${estado.suite.ar}°.`; }
});
// Só o que esta casa tem muda; o resto do que vier é ignorado. Devolve as paradas em que a mudança se vê.
const VE = { sala: ['living', 'cinema', TODA], cozinha: ['cozinha', TODA], entrada: ['entrada', TODA], suite: ['suite', TODA], banheiro: ['banheiro', TODA], varanda: ['exterior', TODA] };
function aplicar(a) {
  if (!a || typeof a !== 'object') return null;
  const n = Math.round(Number(a.valor)), entre = (x, z) => Number.isFinite(n) && n >= x && n <= z;
  if (a.tipo === 'cena') { if (!Object.hasOwn(CENAS, a.valor)) return null; porCena(a.valor); return a.valor === 'cinema' ? ['cinema'] : [TODA]; }
  if (a.tipo === 'luz' && a.lampada && entre(0, 100)) { if (!(a.lampada in (estado[a.comodo] || {}))) return null; mudar(a.comodo, a.lampada, n); return [a.comodo]; }
  if (a.tipo === 'luz' && entre(0, 100)) { const ids = a.comodo === 'todos' ? SALAS : SALAS.filter(s => s === a.comodo); ids.forEach(s => mudar(TODA, s, n)); return a.comodo === 'todos' ? [TODA, 'exterior'] : VE[ids[0]] || null; }
  if (a.tipo === 'cortina' && ['sala', 'todos'].includes(a.comodo) && entre(0, 100)) { mudar('living', 'cortina', n); return 'cortina' in estado.cinema ? ['living', 'cinema'] : ['living']; }
  if (a.tipo === 'clima' && ['suite', 'todos'].includes(a.comodo) && entre(18, 28)) { mudar('suite', 'ar', n); return ['suite']; }
  if (a.tipo === 'porta' && temPorta && ['abrir', 'fechar'].includes(a.valor)) { mudar('entrada', 'porta', a.valor === 'abrir' ? 1 : 0); return ['entrada']; }
  if (a.tipo === 'tv' && ['ligar', 'desligar'].includes(a.valor)) { mudar('cinema', 'tela', a.valor === 'ligar' ? 1 : 0); return ['cinema']; }
  if (a.tipo === 'internet' && ['ligar', 'desligar'].includes(a.valor)) { mudar('central', 'internet', a.valor === 'ligar' ? 1 : 0); return ['central']; }
  return null;
}
// Depois do pedido, a pessoa vê o que mudou: fica onde está, se dali se vê o mesmo tanto; senão, vai à parada que mostra mais
function mostrarMudanca(onde) {
  if (!onde.length) return; const ve = p => onde.filter(l => l.includes(p)).length, todas = [...new Set(onde.flat())], maior = Math.max(...todas.map(ve));
  const p = ve(atual) === maior ? atual : todas.find(x => ve(x) === maior); mexeu[p] = true;   // ao chegar ali, a casa não mexe em mais nada
  if (vivo() && p !== atual) ir(p);
}
async function enviar(texto) {
  texto = String(texto || '').trim().slice(0, 500); if (!texto || pensando) return;
  conversa.push(['eu', texto]); pensando = true; escrito = ''; desenhar();
  let r; try { r = await perguntarAoMordomo(texto, retratoDaCasa(), quem); } catch (e) { r = { fala: 'Não consegui agora. Tente de novo.', acoes: [] }; }
  pensando = false; conversa.push(['ela', String(r.fala)]);
  mostrarMudanca((r.acoes || []).slice(0, 20).map(aplicar).filter(Boolean));
  desenhar(); um('#app-pedido', corpo)?.focus({ preventScroll: true });
}
function abaAssistente() {
  const l = el('div', 'conversa'); l.setAttribute('role', 'log'); l.setAttribute('aria-label', `Conversa com ${quem === 'ava' ? 'a Ava' : 'o Mordomo'}`); l.tabIndex = 0;
  conversa.slice(-12).forEach(([q, t]) => l.append(el('p', q, t))); if (pensando) l.append(el('p', 'ela ela--pensa', 'Um instante…'));
  const s = el('div', 'pedidos');
  if (conversa.length < 3) ['Vamos ver um filme', 'Apaga tudo, vou dormir'].forEach(t => { const b = el('button', '', t); b.type = 'button'; b.addEventListener('click', () => enviar(t)); s.append(b); });
  const f = el('form', 'pedir'), i = document.createElement('input'), b = el('button', '', 'Enviar');
  i.type = 'text'; i.id = 'app-pedido'; i.maxLength = 500; i.autocomplete = 'off'; i.placeholder = 'Peça algo'; i.value = escrito; i.setAttribute('aria-label', `Peça algo ${quem === 'ava' ? 'à Ava' : 'ao Mordomo'}`); i.addEventListener('input', () => { escrito = i.value; });
  b.type = 'submit'; b.disabled = pensando; f.noValidate = true; f.append(i, b); f.addEventListener('submit', e => { e.preventDefault(); enviar(i.value); });
  const ia = el('p', 'app__ia', 'Assistente virtual (IA). '), pol = el('a', '', 'Política'); pol.href = 'privacidade.html#chat'; ia.append(pol); ia.hidden = !servidorResponde();
  const pe = el('div', 'app__pe'); pe.append(s, f, ia); corpo.append(l, pe); l.scrollTop = l.scrollHeight;
}
addEventListener('avx-maria', () => { const ia = um('.app__ia', corpo); if (ia) ia.hidden = !servidorResponde(); });

function desenhar() {
  const c = CASA[atual]; corpo.replaceChildren(); corpo.dataset.vista = aba; corpo.dataset.parada = atual;
  um('[data-hora]').textContent = c.hora; um('[data-rede]').textContent = estado.central.internet ? 'Em casa' : 'Sem internet'; um('[data-titulo]').textContent = fechadaNoCelular() || aba === 'ambiente' ? c.nome : aba === 'casa' ? 'Minha casa' : 'Assistente';
  abas.forEach(b => { const s = b.dataset.aba === aba; b.setAttribute('aria-selected', String(s)); b.tabIndex = s ? 0 : -1; });
  const cab = (t, s) => { const e = el('div', 'app__cabeca'); e.append(el('p', 'app__titulo', t), el('p', 'app__estado', s)); return e; };
  // No celular, com a folha fechada: só o primeiro controle, ao alcance do dedo
  if (fechadaNoCelular()) { corpo.append(atual === TODA ? botoesDeCena(['cheguei', 'cinema', 'boa-noite']) : cartao(atual, c.itens[0])); return; }
  if (aba === 'ambiente') {
    const l = el('div', 'app__lista'), casaToda = atual === TODA; if (casaToda) l.append(botoesDeCena(Object.keys(CENAS)));
    const g = casaToda ? el('div', 'pequenos') : l; c.itens.forEach(i => g.append(cartao(atual, i, casaToda))); if (casaToda) l.append(g); corpo.append(cab(c.nome, resumo(atual)), l);
  } else if (aba === 'casa') corpo.append(cab('Minha casa', 'Toque para ir até o ambiente'), comodos(ORDEM));
  else {
    const t = el('div', 'quem'); t.setAttribute('role', 'group'); t.setAttribute('aria-label', 'Quem atende');
    for (const [id, n] of Object.entries(NOMES)) { const b = el('button', '', n); b.type = 'button'; b.dataset.quem = id; b.setAttribute('aria-pressed', String(quem === id)); b.addEventListener('click', () => trocarAssistente(id)); t.append(b); }
    corpo.append(t); abaAssistente(); }
}
abas.forEach((b, k) => {
  b.addEventListener('click', () => { aba = b.dataset.aba; desenhar(); });
  b.addEventListener('keydown', e => { const n = { ArrowRight: k + 1, ArrowLeft: k - 1, Home: 0, End: abas.length - 1 }[e.key]; if (n == null) return; e.preventDefault(); const x = abas[(n + abas.length) % abas.length]; x.click(); x.focus({ preventScroll: true }); });
});
function abrirFolha(a) { app.dataset.aberta = a ? '1' : '0'; raiz.classList.toggle('folha-aberta', a); alca.setAttribute('aria-expanded', String(a)); um('[data-abrir]').textContent = a ? 'Fechar' : 'Abrir o app'; desenhar(); corpo.scrollTop = 0; }
alca.addEventListener('click', () => abrirFolha(!aberta()));
app.addEventListener('transitionend', e => { if (e.target === app) marcar(); }); addEventListener('avx-cookies', () => marcar());
app.addEventListener('keydown', e => { if (e.key === 'Escape' && aberta() && celular.matches) { abrirFolha(false); alca.focus({ preventScroll: true }); } });
celular.addEventListener('change', desenhar);

/* ---------- A rolagem escolhe a parada ---------- */
const paradas = todos('.parada'), quadros = Object.fromEntries(todos('.quadro').map(q => [q.dataset.cena, q])), topo = um('.site-topo'), cobre = todos('.cobre');
let espera = 0, relogio = 0, carregada = document.readyState === 'complete';
function escolher() {
  espera = 0; const meio = innerHeight / 2; let k = 0;
  // A parada que vem depois de uma seção que cobre a tela troca a imagem ainda coberta: quando a casa volta, já é a dela
  const alvo = paradas.indexOf(indo());
  if (alvo >= 0) k = alvo; else paradas.forEach((s, i) => { if (s.getBoundingClientRect().top <= (s.previousElementSibling?.classList.contains('cobre') ? innerHeight * 1.05 : meio)) k = i; });
  const id = paradas[k].dataset.parada, alto = topo.offsetHeight / 2;
  const sob = cobre.find(c => { const r = c.getBoundingClientRect(); return r.top <= alto && r.bottom > alto; });
  topo.dataset.fundo = sob ? (sob.classList.contains('claro') ? 'claro' : 'escuro') : vivo() ? 'casa' : 'escuro';
  if (topo.dataset.fundo === 'claro') topo.dataset.faixa = 'clara'; else delete topo.dataset.faixa;
  // Com uma seção cobrindo a tela inteira, a casa e o aplicativo saem da vez do teclado e do leitor de tela
  app.inert = vivo() && cobre.some(c => { const r = c.getBoundingClientRect(); return r.top <= 0 && r.bottom >= innerHeight; });
  if (!vivo()) return;
  // Baixa a parada em que a pessoa está e as vizinhas; na abertura, só a primeira, até a página acabar de carregar
  paradas.forEach((s, i) => { const q = quadros[s.dataset.parada]; q.classList.toggle('perto', i === k || (carregada && Math.abs(i - k) === 1)); q.classList.toggle('agora', i === k); q.classList.toggle('longe', i === 0 && k > 1); });
  // Os da parada à vista vêm assim que a pessoa chega, mesmo com a página ainda carregando
  for (const p of Object.keys(MOVEIS)) if (quadros[p].classList.contains('perto')) carregarQuadros(quadros[p], p, emPe.matches, MOVEIS[p].pontas, quadros[p].classList.contains('agora') && !indo(), () => { if (posicao[MOVEIS[p].chave]) mostrarMovel(p); }); else soltarQuadros(p);
  // O nome do aparelho na imagem sai quando o texto da parada chega nele (o celular e o iPad em pé)
  const m = um('.marca', quadros[id]), h = m && um('.hora', paradas[k]).getBoundingClientRect(), n = m && um('span', m).getBoundingClientRect();
  if (m) m.classList.toggle('marca--fora', emPe.matches && h.top < n.bottom + 12);
  if (id !== atual || !relogio) {
    if (id !== atual) {
      if (atual === 'central' && !tocou.has('central.internet')) { real['central.internet'] = 1; pintar('central'); }
      atual = id; if (MOVEIS[id]) correr(MOVEIS[id].chave); if (aba === 'casa') aba = 'ambiente'; if (!(aba === 'assistente' && !fechadaNoCelular())) desenhar(); else { um('[data-hora]').textContent = CASA[id].hora;  }
    }
    clearTimeout(relogio); relogio = setTimeout(() => { if (paradas[k].getBoundingClientRect().top > innerHeight / 2) { relogio = 0; return; } agir(id); if (carregada) girar(id); }, 800); marcar();
  }
}
const pedirEscolha = () => { if (!espera) espera = requestAnimationFrame(escolher); };
addEventListener('scroll', pedirEscolha, { passive: true });
addEventListener('resize', () => { pedirEscolha(); marcar(); });

/* ---------- O nome do aparelho no lugar real dele e o enquadramento por formato ---------- */
function marcar() {
  todos('.cena').forEach(c => {
    const q = c.closest('.quadro'), r = { width: q.clientWidth, height: q.clientHeight }; if (!r.width) return;
    const im = um('img', c), propria = emPe.matches && um('source[media]', c);   // a imagem em pé, feita para o celular
    const [largo, estreito, medio] = c.dataset.foco.split(',').map(Number), fx = propria || r.width / r.height > 1.25 ? largo : r.width < 700 ? estreito : medio; q.style.setProperty('--foco-x', fx + '%');
    const m = um('.marca', c); if (!m) return;
    if (propria && !m.dataset.xPe) { m.style.visibility = 'hidden'; return; }   // a câmera em pé é outra: sem a posição nela, sem o nome
    const W = propria ? 3 : +im.getAttribute('width'), H = propria ? 4 : +im.getAttribute('height'), e = Math.max(r.width / W, r.height / H);
    const x = (r.width - W * e) * fx / 100 + W * e * (propria ? m.dataset.xPe : m.dataset.x) / 100, y = (r.height - H * e) / 2 + H * e * (propria ? m.dataset.yPe : m.dataset.y) / 100;
    m.style.left = x + 'px'; m.style.top = y + 'px';
    // Nunca cortado nem atrás do aplicativo: o nome vai para a direita do ponto ou, se ali ele bate no celular ou na borda, para
    // a esquerda; se não cabe em nenhum lado, ou se o próprio ponto está atrás do celular, a marca inteira sai
    const a = vivo() && app.getBoundingClientRect(), largura = um('span', m).offsetWidth, alto = 16;
    const livre = (e, d) => e >= 10 && d <= r.width - 10 && y >= 80 && !(a && e < a.right + 8 && d > a.left - 8 && y - alto < a.bottom + 8 && y + alto > a.top - 8);
    const direita = livre(x - 10, x + 20 + largura), esquerda = livre(x - 20 - largura, x + 10);
    m.classList.toggle('marca--esq', !direita && esquerda); m.style.visibility = direita || esquerda ? '' : 'hidden';
  });
}

/* ---------- O aparelho pequeno, girando: um de cada vez, com o motor que o site já tem ---------- */
let motor = null, visor = null, dono = null;
function girar(id) {
  let lugar = um(`[data-parada="${id}"] .peca__giro`); if (lugar && !lugar.offsetParent) lugar = null;   // no celular, só a etiqueta: o 3D nem carrega
  if (lugar === dono) return;
  if (visor && motor) { const velho = visor; motor.then(m => { try { m.remover(velho); } catch (e) { /* já saiu */ } }); }
  visor = null; dono = lugar; if (!lugar || !vivo() || menos.matches) return;
  if (!motor) motor = import('../3d/motor.js').then(m => m.criarMotor({ reduzido: () => menos.matches }));
  motor.then(async m => { await m.preparar(lugar.dataset.aparelho); if (dono === lugar) visor = m.visor(lugar, lugar.dataset.aparelho, { giroSozinho: true }); }).catch(e => console.warn('3D indisponível:', e.message));
}

function modo() { const v = cabeNaTela(); if (v === vivo()) return; raiz.classList.toggle('vivo', v); if (!v) { Object.keys(MOVEIS).forEach(soltarQuadros); escuro = false; for (const p of ORDEM.filter(x => x !== TODA && x !== 'cinema')) agir(p); if (!tocou.has('sala.tela')) real['sala.tela'] = 1; if (!tocou.has('central.internet')) real['central.internet'] = 1; atual = TODA; } pintarTudo(); desenhar(); encaixar(); escolher(); marcar(); }
deitado.addEventListener('change', modo);
if (!carregada) addEventListener('load', () => { carregada = true; relogio = 0; pedirEscolha(); }, { once: true });
desenhar(); escolher(); marcar();
window.avxCasa = { estado, enviar, ir, cena, atual: () => atual };
