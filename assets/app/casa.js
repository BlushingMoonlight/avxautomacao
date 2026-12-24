/* A casa que acompanha a página e o aplicativo que mexe nela (DEC-265; o fluxo em docs/fluxo/inicio.md).
   - A rolagem é sempre a do navegador: aqui só se lê onde ela está, para escolher a parada. Nada captura a roda nem o dedo.
   - Ao chegar numa parada, a casa age uma vez; depois, só a pessoa. Se ela já mexeu, fica como ela deixou.
   - A luz é a soma das camadas da imagem (mix-blend-mode, no assets/inicio/inicio.css): o controle muda a opacidade de cada uma.
   - Sem a classe "vivo" (menos movimento), cada parada é uma imagem comum, já acesa, e o aplicativo é um bloco no fim da casa.
   - A aba Maria é a assistente desta casa de demonstração (mordomo.js), e não a conversa do canto da página (assets/chat/).
   Nada daqui comanda uma casa de verdade, e nada vai ao Google Analytics. */
import { perguntarAoMordomo, mariaResponde } from './mordomo.js';

const raiz = document.documentElement, menos = matchMedia('(prefers-reduced-motion: reduce)');
const celular = matchMedia('(max-width: 699px)'), deitado = matchMedia('(max-height: 479px) and (min-width: 560px)');
const emPe = matchMedia('(orientation: portrait)');
const um = (s, p = document) => p.querySelector(s), todos = (s, p = document) => [...p.querySelectorAll(s)];
const vivo = () => raiz.classList.contains('vivo');
const cabeNaTela = () => !menos.matches && !deitado.matches && CSS.supports('height', '100svh');
raiz.classList.toggle('vivo', cabeNaTela());

/* ---------- A casa: o que cada parada tem, antes e depois de a casa agir ----------
   faixa: 0 a 100, a luz (camada) · chave: liga e desliga · passo: a temperatura · leitura: só mostra */
const F = (id, nome, camada, antes, depois) => ({ t: 'faixa', id, nome, camada, antes, depois });
const C = (id, nome, camada, sim, nao, antes, depois) => ({ t: 'chave', id, nome, camada, sim, nao, antes, depois });
const L = (nome, valor, rede) => ({ t: 'leitura', nome, valor, rede });
const CASA = {
  exterior: { nome: 'Minha casa', hora: '17h52', itens: [F('dentro', 'Luzes da casa', 'exterior-dentro', 0, 100), F('jardim', 'Varanda e piscina', 'exterior-jardim', 0, 100)] },
  entrada: { nome: 'Entrada', hora: '18h40', itens: [F('luz', 'Luz do caminho', 'entrada-luz', 0, 85), C('porta', 'Porta', '', 'Destrancada', 'Trancada', 0, 1), L('Presença', 'Alguém chegou')] },
  living: { nome: 'Living', hora: '19h05', itens: [C('cortina', 'Cortina', 'living-fechada', 'Fechada', 'Aberta', 0, 1), F('sanca', 'Luz da sanca', 'living-sanca', 0, 100)] },
  cozinha: { nome: 'Cozinha e jantar', hora: '20h10', itens: [F('pend', 'Pendentes da ilha', 'cozinha-pend', 100, 60), F('jantar', 'Mesa de jantar', 'cozinha-jantar', 0, 90), F('bancada', 'Bancada', 'cozinha-bancada', 100, 50)] },
  cinema: { nome: 'Living, cena Cinema', hora: '21h30', itens: [F('sanca', 'Luz da sanca', 'cinema-sanca', 100, 35), C('tela', 'Tela e som', 'cinema-tela', 'Ligados', 'Desligados', 0, 1), L('Cortina', 'Fechada')] },
  suite: { nome: 'Suíte', hora: '22h50', itens: [{ t: 'passo', id: 'ar', nome: 'Ar', antes: 23, depois: 23 }, F('abajur', 'Abajures', 'suite-abajur', 100, 85), F('rodape', 'Luz do rodapé', 'suite-rodape', 0, 80), L('Medido agora', '23,5° e 52%')] },
  banheiro: { nome: 'Banheiro', hora: '23h15', itens: [F('espelho', 'Luz do espelho', 'banheiro-espelho', 0, 100), F('noite', 'Luz da noite', 'banheiro-noite', 0, 80), C('tomada', 'Tomada da bancada', '', 'Ligada', 'Desligada', 1, 1)] },
  central: { nome: 'Central de Controle', hora: '00h20', itens: [C('internet', 'Internet', '', 'Conectada', 'Sem conexão', 1, 0), L('Luz e cortina', 'Funcionando'), L('Cenas e teclas', 'Funcionando'), L('Acesso de fora', '', true)] },
  'casa-viva': { nome: 'Casa inteira', hora: '18h50', itens: [F('sala', 'Living', 'casa-viva-sala', 0, 85), F('cozinha', 'Cozinha', 'casa-viva-cozinha', 0, 75), F('entrada', 'Entrada', 'casa-viva-entrada', 0, 90), F('suite', 'Suíte', 'casa-viva-suite', 0, 0), F('banheiro', 'Banheiro', 'casa-viva-banheiro', 0, 0), F('varanda', 'Varanda e piscina', 'casa-viva-varanda', 0, 80)] }
};
// As cenas, com as chaves que a Maria recebe (a "boa-noite" vai como "boa_noite", mordomo.js)
const CENAS = {
  manha: { nome: 'Bom dia', luz: { sala: 0, cozinha: 60, entrada: 0, suite: 30, banheiro: 80, varanda: 0 } },
  cheguei: { nome: 'Cheguei', luz: { sala: 85, cozinha: 75, entrada: 90, suite: 0, banheiro: 0, varanda: 80 } },
  cinema: { nome: 'Cinema', luz: { sala: 15, cozinha: 0, entrada: 0, suite: 0, banheiro: 0, varanda: 25 } },
  'boa-noite': { nome: 'Boa noite', luz: { sala: 0, cozinha: 0, entrada: 0, suite: 25, banheiro: 0, varanda: 0 } }
};
const ORDEM = Object.keys(CASA), SALAS = Object.keys(CENAS.cheguei.luz), TODA = 'casa-viva';
const estado = {}, mexeu = {}, agiu = {};
for (const p of ORDEM) { estado[p] = {}; for (const i of CASA[p].itens) if (i.id) estado[p][i.id] = vivo() ? i.antes : i.depois; }
if (!vivo()) estado.central.internet = 1;
let atual = vivo() ? 'exterior' : TODA, aba = 'ambiente', cena = vivo() ? '' : 'cheguei';

/* ---------- Da casa para a imagem ---------- */
const imagens = Object.fromEntries(todos('[data-camada]').map(i => [i.dataset.camada, i]));
function pintar(p) {
  for (const i of CASA[p].itens) if (i.camada && imagens[i.camada]) imagens[i.camada].style.setProperty('--v', i.t === 'faixa' ? estado[p][i.id] / 100 : estado[p][i.id]);
  // A sanca do living tem duas camadas, uma com a cortina aberta e outra com ela fechada: a luz passa de uma para a outra
  if (p === 'living') { const l = estado.living, por = (n, v) => imagens[n]?.style.setProperty('--v', v); por('living-sanca', l.cortina ? 0 : l.sanca / 100); por('living-fechada-sanca', l.cortina ? l.sanca / 100 : 0); }
}
function mudar(p, id, v) { estado[p][id] = v; mexeu[p] = true; if (p === TODA) cena = ''; pintar(p); }
function agir(p) {
  if (agiu[p] || mexeu[p]) return; agiu[p] = true;
  for (const i of CASA[p].itens) if (i.id) estado[p][i.id] = i.depois;
  if (p === TODA) cena = 'cheguei';
  pintar(p); if (atual === p) desenhar();
}
ORDEM.forEach(pintar);
// A camada que o aplicativo não comanda (a luz do nicho da Central) fica sempre acesa
for (const [n, i] of Object.entries(imagens)) if (n !== 'living-fechada-sanca' && !ORDEM.some(p => CASA[p].itens.some(x => x.camada === n))) i.style.setProperty('--v', 1);

/* ---------- O aplicativo ---------- */
const app = um('#app'), corpo = um('.app__corpo'), alca = um('.app__alca'), abas = todos('[data-aba]');
const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto != null) e.textContent = texto; return e; };
const linha = (nome, valor, extra = '') => { const l = el('span', 'ctl__linha ' + extra); l.append(el('b', '', nome), el('span', '', valor)); return l; };
const luz = v => +v === 0 ? 'Apagada' : v + '%';
const aberta = () => app.dataset.aberta === '1';
const fechadaNoCelular = () => vivo() && celular.matches && !aberta();

function faixa(p, i) {
  const v = estado[p][i.id], c = el('div', 'ctl ctl--faixa'), r = document.createElement('input'), a = linha(i.nome, luz(v));
  a.setAttribute('aria-hidden', 'true');
  r.type = 'range'; r.min = 0; r.max = 100; r.step = 5; r.value = v; r.setAttribute('aria-label', i.nome); r.setAttribute('aria-valuetext', luz(v)); c.style.setProperty('--n', v);
  const por = x => { r.value = x; mudar(p, i.id, +r.value); c.style.setProperty('--n', r.value); a.lastChild.textContent = luz(r.value); r.setAttribute('aria-valuetext', luz(r.value));
    const e = um('.app__estado', corpo); if (e) e.textContent = resumo(p); todos('.cenas button', corpo).forEach(x => x.setAttribute('aria-pressed', 'false')); };
  r.addEventListener('input', () => por(r.value));
  // O dedo: arrastar para os lados ajusta, o toque põe no lugar tocado, e arrastar para cima ou para baixo rola a página
  let de = null;
  const em = e => { const k = c.getBoundingClientRect(); return Math.round((e.clientX - k.left) / k.width * 20) * 5; };
  c.addEventListener('pointerdown', e => { if (e.button) return; de = { x: e.clientX, y: e.clientY, segue: false }; });
  c.addEventListener('pointermove', e => {
    if (!de) return; const dx = Math.abs(e.clientX - de.x), dy = Math.abs(e.clientY - de.y);
    if (!de.segue) { if (dx < 5 || dx < dy) return; de.segue = true; c.setPointerCapture(e.pointerId); raiz.classList.add('na-mao'); }
    por(Math.max(0, Math.min(100, em(e))));
  });
  const soltar = e => { if (de && !de.segue && e.type === 'pointerup') por(Math.max(0, Math.min(100, em(e)))); if (de && e.type === 'pointerup') r.focus({ preventScroll: true, focusVisible: false }); de = null; raiz.classList.remove('na-mao'); };
  c.addEventListener('pointerup', soltar); c.addEventListener('pointercancel', soltar);
  c.append(a, r); return c;
}
function controle(p, i) {
  const v = estado[p][i.id];
  if (i.t === 'faixa') return faixa(p, i);
  if (i.t === 'chave') {
    const c = el('button', 'ctl ctl--chave'); c.type = 'button'; c.dataset.id = i.id; c.setAttribute('aria-pressed', String(!!v)); c.append(linha(i.nome, v ? i.sim : i.nao));
    c.addEventListener('click', () => { mudar(p, i.id, estado[p][i.id] ? 0 : 1); desenhar(); um(`.ctl--chave[data-id="${i.id}"]`, corpo)?.focus({ preventScroll: true }); });
    return c;
  }
  if (i.t === 'passo') {
    const c = el('div', 'ctl ctl--passo'), l = el('div', 'ctl__linha'), d = el('div', 'passo'), o = el('output', '', v + '°');
    const bt = (s, n, q) => { const b = el('button', '', s); b.type = 'button'; b.setAttribute('aria-label', n); b.addEventListener('click', () => { const x = Math.min(28, Math.max(18, estado[p][i.id] + q)); mudar(p, i.id, x); o.textContent = x + '°'; }); return b; };
    d.append(bt('−', 'Diminuir a temperatura', -1), o, bt('+', 'Aumentar a temperatura', 1)); l.append(el('b', '', i.nome), d); c.append(l); return c;
  }
  const c = el('div', 'ctl ctl--leitura'); c.append(linha(i.nome, i.rede ? (estado.central.internet ? 'Disponível' : 'Parado') : i.valor)); return c;
}
function resumo(p) {
  if (p === 'central') return estado.central.internet ? 'Tudo em ordem' : 'Tudo segue funcionando';
  const l = CASA[p].itens.filter(i => i.t === 'faixa' && estado[p][i.id] > 0).length;
  return l ? (l === 1 ? '1 luz acesa' : l + ' luzes acesas') : 'Luzes apagadas';
}
// Até a parada, com o texto dela à vista: no meio da parada
const ir = p => { const s = um(`[data-parada="${p}"]`), t = s.getBoundingClientRect(), sobra = t.height - innerHeight; scrollTo({ top: t.top + scrollY + (!vivo() || p === 'exterior' ? 0 : sobra / 2), behavior: menos.matches ? 'auto' : 'smooth' }); };
function porCena(id) { cena = id; Object.assign(estado[TODA], CENAS[id].luz); mexeu[TODA] = true; pintar(TODA); }
function aplicarCena(id) { porCena(id); if (vivo() && atual !== TODA) ir(TODA); desenhar(); }

const CURTO = { exterior: 'Fachada', cozinha: 'Cozinha', cinema: 'Cinema', central: 'Central' };
function comodos(lista) {
  const g = el('div', 'comodos');
  lista.forEach(p => { const b = el('button', '', CURTO[p] || CASA[p].nome); b.type = 'button'; b.append(el('small', '', p === TODA ? 'Todos' : CASA[p].hora)); b.addEventListener('click', () => { aba = 'ambiente'; ir(p); desenhar(); (celular.matches && vivo() ? alca : abas[0]).focus({ preventScroll: true }); }); g.append(b); });
  return g;
}
function botoesDeCena(ids) {
  const g = el('div', 'cenas'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Cenas');
  ids.forEach(id => { const b = el('button', '', CENAS[id].nome); b.type = 'button'; b.dataset.cena = id; b.setAttribute('aria-pressed', String(cena === id)); b.addEventListener('click', () => { aplicarCena(id); um(`[data-cena="${id}"]`, corpo)?.focus({ preventScroll: true }); }); g.append(b); });
  return g;
}

/* ---------- A aba Maria: a assistente desta casa ---------- */
const conversa = [['ela', 'Sou a Maria, assistente da AVX. Peça algo para esta casa.']];
let pensando = false, escrito = '';
const casaParaAMaria = () => ({
  hora: CASA[atual].hora.replace('h', ':'), cenas: Object.keys(CENAS), semEspera: menos.matches,
  salas: SALAS.map(id => ({ id, luz: estado[TODA][id], ...(id === 'sala' ? { cortina: estado.living.cortina ? 0 : 100 } : {}), ...(id === 'suite' ? { clima: estado.suite.ar } : {}) })),
  nome: id => CASA[TODA].itens.find(i => i.id === id)?.nome || 'Living', temAr: id => id === 'suite', temCortina: id => id === 'sala',
  retrato: () => { const l = SALAS.filter(id => estado[TODA][id] > 0).map(id => CASA[TODA].itens.find(i => i.id === id).nome.toLowerCase()); return (l.length ? `Luz acesa: ${l.join(', ')}. ` : 'Todas as luzes estão apagadas. ') + `Cortina do living ${estado.living.cortina ? 'fechada' : 'aberta'}, ar da suíte em ${estado.suite.ar}°.`; }
});
// Só o que esta casa tem muda; o resto do que vier é ignorado. Devolve a parada em que a mudança se vê.
function aplicar(a) {
  if (!a || typeof a !== 'object') return null;
  const n = Math.round(Number(a.valor)), entre = (x, z) => Number.isFinite(n) && n >= x && n <= z;
  if (a.tipo === 'cena') { if (!Object.hasOwn(CENAS, a.valor)) return null; porCena(a.valor); if (a.valor === 'cinema') mudar('living', 'cortina', 1); return TODA; }
  if (a.tipo === 'luz' && entre(0, 100)) { const ids = a.comodo === 'todos' ? SALAS : SALAS.filter(s => s === a.comodo); ids.forEach(s => mudar(TODA, s, n)); return ids.length ? TODA : null; }
  if (a.tipo === 'cortina' && ['sala', 'todos'].includes(a.comodo) && entre(0, 100)) { mudar('living', 'cortina', n < 50 ? 1 : 0); return 'living'; }
  if (a.tipo === 'clima' && ['suite', 'todos'].includes(a.comodo) && entre(18, 28)) { mudar('suite', 'ar', n); return 'suite'; }
  if (a.tipo === 'porta' && ['abrir', 'fechar'].includes(a.valor)) { mudar('entrada', 'porta', a.valor === 'abrir' ? 1 : 0); return 'entrada'; }
  if (a.tipo === 'tv' && ['ligar', 'desligar'].includes(a.valor)) { mudar('cinema', 'tela', a.valor === 'ligar' ? 1 : 0); return 'cinema'; }
  return null;
}
async function enviar(texto) {
  texto = String(texto || '').trim().slice(0, 500); if (!texto || pensando) return;
  conversa.push(['eu', texto]); pensando = true; escrito = ''; desenhar();
  let r; try { r = await perguntarAoMordomo(texto, casaParaAMaria()); } catch (e) { r = { fala: 'Não consegui agora. Tente de novo.', acoes: [] }; }
  pensando = false; conversa.push(['ela', String(r.fala)]);
  const onde = (r.acoes || []).slice(0, 10).map(aplicar).filter(Boolean);
  if (onde.length && vivo() && !onde.includes(atual)) ir(onde[0]);
  desenhar(); um('#app-pedido', corpo)?.focus({ preventScroll: true });
}
function abaMaria() {
  const l = el('div', 'conversa'); l.setAttribute('role', 'log'); l.setAttribute('aria-label', 'Conversa com a Maria sobre esta casa'); l.tabIndex = 0;
  conversa.slice(-12).forEach(([q, t]) => l.append(el('p', q, t))); if (pensando) l.append(el('p', 'ela ela--pensa', 'Um instante…'));
  const s = el('div', 'pedidos');
  if (conversa.length < 3) ['Vamos ver um filme', 'Apaga tudo, vou dormir'].forEach(t => { const b = el('button', '', t); b.type = 'button'; b.addEventListener('click', () => enviar(t)); s.append(b); });
  const f = el('form', 'pedir'), i = document.createElement('input'), b = el('button', '', 'Enviar');
  i.type = 'text'; i.id = 'app-pedido'; i.maxLength = 500; i.autocomplete = 'off'; i.placeholder = 'Peça algo'; i.value = escrito; i.setAttribute('aria-label', 'Peça algo à Maria para esta casa'); i.addEventListener('input', () => { escrito = i.value; });
  b.type = 'submit'; b.disabled = pensando; f.noValidate = true; f.append(i, b); f.addEventListener('submit', e => { e.preventDefault(); enviar(i.value); });
  const ia = el('p', 'app__ia', 'Assistente virtual (IA). '), pol = el('a', '', 'Política'); pol.href = 'privacidade.html#chat'; ia.append(pol); ia.hidden = !mariaResponde();
  const pe = el('div', 'app__pe'); pe.append(s, f, ia); corpo.append(l, pe); l.scrollTop = l.scrollHeight;
}
addEventListener('avx-maria', () => { const ia = um('.app__ia', corpo); if (ia) ia.hidden = !mariaResponde(); });

function desenhar() {
  const c = CASA[atual]; corpo.replaceChildren(); corpo.dataset.vista = aba; corpo.dataset.parada = atual;
  um('[data-hora]').textContent = c.hora; um('[data-rede]').textContent = estado.central.internet ? 'Em casa' : 'Sem internet'; um('[data-titulo]').textContent = fechadaNoCelular() || aba === 'ambiente' ? c.nome : aba === 'casa' ? 'Minha casa' : 'Maria';
  abas.forEach(b => { const s = b.dataset.aba === aba; b.setAttribute('aria-selected', String(s)); b.tabIndex = s ? 0 : -1; });
  const cab = (t, s) => { const e = el('div', 'app__cabeca'); e.append(el('p', 'app__titulo', t), el('p', 'app__estado', s)); return e; };
  // No celular, com a folha fechada: só o primeiro controle, ao alcance do dedo
  if (fechadaNoCelular()) { corpo.append(atual === TODA ? botoesDeCena(['cheguei', 'cinema', 'boa-noite']) : controle(atual, c.itens[0])); return; }
  if (aba === 'ambiente') {
    const l = el('div', 'app__lista'); if (atual === TODA) l.append(botoesDeCena(Object.keys(CENAS)));
    c.itens.forEach(i => l.append(controle(atual, i))); corpo.append(cab(c.nome, resumo(atual)), l);
    if (atual !== TODA) { const k = ORDEM.indexOf(atual); corpo.append(el('p', 'app__sub', 'Outros ambientes'), comodos((c.itens.length > 2 ? [1, 2] : [1, 2, 3, 4]).map(n => ORDEM[(k + n) % ORDEM.length]))); }
  } else if (aba === 'casa') corpo.append(cab('Minha casa', 'Toque para ir até o ambiente'), comodos(ORDEM));
  else { corpo.append(cab('Maria', 'Cuida desta casa de demonstração')); abaMaria(); }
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
  paradas.forEach((s, i) => { if (s.getBoundingClientRect().top <= (s.previousElementSibling?.classList.contains('cobre') ? innerHeight * 1.05 : meio)) k = i; });
  const id = paradas[k].dataset.parada, alto = topo.offsetHeight / 2;
  const sob = cobre.find(c => { const r = c.getBoundingClientRect(); return r.top <= alto && r.bottom > alto; });
  topo.dataset.fundo = sob ? (sob.classList.contains('claro') ? 'claro' : 'escuro') : vivo() ? 'casa' : 'escuro';
  if (topo.dataset.fundo === 'claro') topo.dataset.faixa = 'clara'; else delete topo.dataset.faixa;
  // Com uma seção cobrindo a tela inteira, a casa e o aplicativo saem da vez do teclado e do leitor de tela
  app.inert = vivo() && cobre.some(c => { const r = c.getBoundingClientRect(); return r.top <= 0 && r.bottom >= innerHeight; });
  if (!vivo()) return;
  // Baixa a parada em que a pessoa está e as vizinhas; na abertura, só a primeira, até a página acabar de carregar
  paradas.forEach((s, i) => { const q = quadros[s.dataset.parada]; q.classList.toggle('perto', i === k || (carregada && Math.abs(i - k) === 1)); q.classList.toggle('agora', i === k); q.classList.toggle('longe', i === 0 && k > 1); });
  // O nome do aparelho na imagem sai quando o texto da parada chega nele (o celular e o iPad em pé)
  const m = um('.marca', quadros[id]), h = m && um('.hora', paradas[k]).getBoundingClientRect(), n = m && um('span', m).getBoundingClientRect();
  if (m) m.classList.toggle('marca--fora', emPe.matches && h.top < n.bottom + 12);
  if (id !== atual || !relogio) {
    if (id !== atual) {
      if (atual === 'central' && !mexeu.central) { estado.central.internet = 1; agiu.central = false; }
      atual = id; if (aba === 'casa') aba = 'ambiente'; if (!(aba === 'maria' && !fechadaNoCelular())) desenhar(); else { um('[data-hora]').textContent = CASA[id].hora;  }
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
  const lugar = um(`[data-parada="${id}"] .peca__giro`); if (lugar === dono) return;
  if (visor && motor) { const velho = visor; motor.then(m => { try { m.remover(velho); } catch (e) { /* já saiu */ } }); }
  visor = null; dono = lugar; if (!lugar || !vivo()) return;
  if (!motor) motor = import('../3d/motor.js').then(m => m.criarMotor({ reduzido: () => menos.matches }));
  motor.then(async m => { await m.preparar(lugar.dataset.aparelho); if (dono === lugar) visor = m.visor(lugar, lugar.dataset.aparelho, { giroSozinho: true }); }).catch(e => console.warn('3D indisponível:', e.message));
}

function modo() { const v = cabeNaTela(); if (v === vivo()) return; raiz.classList.toggle('vivo', v); if (!v) { for (const p of ORDEM) agir(p); estado.central.internet = 1; atual = TODA; } desenhar(); escolher(); marcar(); }
menos.addEventListener('change', modo); deitado.addEventListener('change', modo);
if (!carregada) addEventListener('load', () => { carregada = true; relogio = 0; pedirEscolha(); }, { once: true });
desenhar(); escolher(); marcar();
window.avxCasa = { estado, enviar, ir, cena: () => cena, atual: () => atual };
