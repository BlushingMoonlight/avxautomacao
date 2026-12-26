/* A rolagem por parada do Início (DEC-266; docs/fluxo/inicio.md): um gesto leva à próxima parada, que encaixa exata.
   - A roda, o trackpad, o dedo e o teclado: um gesto = uma parada (a inércia e os arrastos seguidos não pulam duas), sempre com a
     mesma duração e a curva da marca. Só da abertura até o fim da casa; depois, a rolagem é a de sempre.
   - O que chega sem gesto e para na metade (a barra de rolagem, o leitor de tela) assenta na parada mais perto.
   - O encaixe do navegador (scroll-snap) ficou de fora: não deixa escolher a duração, a roda precisa de vários cliques, três
     arrastos andam três paradas e, no Safari, pular para o fim da página devolvia a pessoa ao começo da manhã.
   - Não mexe em: pinça e Ctrl com a roda (zoom), arrasto para os lados (os controles do aplicativo), o que rola por dentro (o
     aplicativo, a conversa, o menu), e puxar para recarregar no alto da página.
   - Com a folha do aplicativo aberta no celular, o que começa nela fica nela: no fim da lista, a página não anda (DEC-270).
   - Girar a tela: parado numa parada, fica nela; lendo ou preenchendo (a manhã, um trecho), continua no mesmo trecho.
   - Se o texto de uma parada não cabe na tela (letra ampliada, janela baixa), nada encaixa: a rolagem é a comum. */
const DURA = 800, CALMA = 200, FOLGA = 32, raiz = document.documentElement;
const menos = matchMedia('(prefers-reduced-motion: reduce)');
const pontos = [...document.querySelectorAll('.parada, #projetos, .cobre.claro')];
// Um ponto é uma seção ou uma posição (o próximo trecho de uma seção mais alta que a tela)
const alto = e => typeof e === 'number' ? e : Math.round(e.getBoundingClientRect().top + scrollY);
let anima = null, fim = 0, pico = 0, vale = 0;

// A curva da marca, cubic-bezier(.4, 0, 0, 1), resolvida por bisseção
const curva = t => { let a = 0, z = 1, u = t; for (let i = 0; i < 22; i++) { u = (a + z) / 2; const x = 3 * (1 - u) * (1 - u) * u * .4 + u * u * u; if (x < t) a = u; else z = u; } return 3 * (1 - u) * u * u + u * u * u; };

// O que passa da altura da tela; até FOLGA é só o respiro de baixo da seção, e ela conta como inteira
const sobra = e => { const n = e.offsetHeight - innerHeight; return n > FOLGA ? n : 0; };
// O texto da parada cabe entre o topo do site e o pé dela? (com a letra ampliada, ele cresce dentro da altura fixa)
function cabe(e) {
  if (e.offsetHeight > innerHeight + 4) return false;
  const r = e.getBoundingClientRect(), b = e.querySelector('.fala__bloco').getBoundingClientRect(), h = e.querySelector('h1')?.getBoundingClientRect();
  const pe = e.matches('.abertura') ? parseFloat(getComputedStyle(e.querySelector('.fala')).paddingBottom) : 0;   // o aplicativo cobre o pé
  return b.top >= r.top + 48 && b.bottom <= r.bottom - pe + 2 && (!h || h.bottom <= b.top + 6);
}
export function encaixar() {
  // Mede sempre com o encaixe ligado: solta, a parada cresce com o texto, e ele pareceria caber
  raiz.classList.toggle('por-parada', raiz.classList.contains('vivo'));
  if (!pontos.every(e => !e.matches('.parada') || cabe(e))) raiz.classList.remove('por-parada');
}
export const indo = () => anima && anima.alvo;

export function andar(alvo) {
  if (anima) cancelAnimationFrame(anima.q);
  const de = scrollY, para = alto(alvo), inicio = performance.now(), este = anima = { alvo, q: 0 };
  const chegar = () => { scrollTo({ top: alto(alvo), behavior: 'instant' }); anima = null; fim = performance.now(); dispatchEvent(new Event('scroll')); };
  if (menos.matches || Math.abs(para - de) < 2) return chegar();
  const passo = agora => { if (anima !== este) return; const t = Math.min(1, (agora - inicio) / DURA); if (t === 1) return chegar(); scrollTo({ top: de + (para - de) * curva(Math.max(0, t)), behavior: 'instant' }); este.q = requestAnimationFrame(passo); };
  este.q = requestAnimationFrame(passo); dispatchEvent(new Event('scroll'));
}

// Para onde o gesto leva; null quando a rolagem é a do navegador
function proxima(dir) {
  const y = scrollY, ult = pontos.length - 1; let i = 0; pontos.forEach((e, k) => { if (alto(e) <= y + 2) i = k; });
  const topo = alto(pontos[i]), fora = y > topo + 2;
  if (i === ult) return dir < 0 && !fora ? pontos[ult - 1] : null;
  // Mais alta que a tela: um gesto, um trecho, até o fim dela
  const resta = sobra(pontos[i]), trecho = Math.round(innerHeight * .85);
  if (resta && dir > 0 && y < topo + resta - 2) return Math.min(topo + resta, y + trecho);
  if (resta && dir < 0 && fora) return Math.max(topo, y - trecho);
  return pontos[dir > 0 ? i + 1 : fora ? i : i - 1] ?? null;
}
const ativo = () => raiz.classList.contains('por-parada') && !(window.visualViewport && visualViewport.scale > 1.01) && !document.querySelector('.site-menu-m[open]');
function rolaPorDentro(e, dir) {
  for (let x = e instanceof Element ? e : null; x && x !== document.body; x = x.parentElement) {
    if (x.matches('.chat-painel, select, textarea')) return true;
    if (x.scrollHeight > x.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(x).overflowY) && (dir > 0 ? x.scrollTop + x.clientHeight < x.scrollHeight - 1 : x.scrollTop > 1)) return true;
  }
  return false;
}

// ---------- A roda e o trackpad ----------
// A inércia só cai: "vale" é o ponto mais baixo dela desde o último pico, e um gesto novo é a força que volta a subir dali.
// No aparelho ocupado, o navegador entrega a inércia com um buraco no meio, ou soma os eventos atrasados num só, colado no
// anterior: nem o resto fraco dela nem essa soma são um gesto novo
let ultimo = 0, preso = false;
// A inércia ainda corre? O que se move na casa espera por ela (casa.js e movimento.js), para não atrasar a leitura do gesto
export const emGesto = () => performance.now() - ultimo < 250;
addEventListener('wheel', e => {
  if (!ativo() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
  const dir = e.deltaY > 0 ? 1 : -1, agora = e.timeStamp, f = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1);
  const d = agora - ultimo, pausa = d > 400 || (d > 180 && (f > vale || f >= 50)), novo = pausa || (!anima && d >= 6 && f > vale * 1.8 + 6);
  ultimo = agora; if (novo || f > pico) pico = vale = f; else vale = Math.min(vale, f);
  if (anima) { e.preventDefault(); return; }
  if (novo) preso = false; else if (preso) { e.preventDefault(); return; }
  if (rolaPorDentro(e.target, dir)) return;
  if (e.target.closest?.('.folha-aberta .app')) { e.preventDefault(); return; }
  const alvo = proxima(dir);
  if (alvo != null) { e.preventDefault(); preso = true; andar(alvo); return; }
  // Subindo da manhã: para no alto dela; o próximo gesto volta para a casa
  const manha = pontos.at(-1), t = alto(manha); if (dir < 0 && scrollY > t && scrollY - f < t) { e.preventDefault(); preso = true; scrollTo({ top: t, behavior: 'instant' }); }
}, { passive: false });

// ---------- O dedo ----------
let dedo = null;
addEventListener('touchstart', e => { dedo = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, alvo: e.target, eixo: '', folha: !!e.target.closest?.('.folha-aberta .app'), feito: !!anima || e.timeStamp - fim < CALMA } : null; }, { passive: true });
addEventListener('touchmove', e => {
  if (!dedo || e.touches.length > 1 || !(ativo() || dedo.folha)) return;
  const dy = dedo.y - e.touches[0].clientY, dx = dedo.x - e.touches[0].clientX, dir = dy > 0 ? 1 : -1;
  if (!dedo.eixo) {
    const emPe = Math.abs(dy) >= Math.abs(dx), nossa = dy !== 0 && (dedo.folha ? !rolaPorDentro(dedo.alvo, dir) : dedo.feito || (!rolaPorDentro(dedo.alvo, dir) && proxima(dir) != null));
    // Segura desde o primeiro evento: se ele passar, o Safari começa a rolar sozinho e não devolve mais o gesto
    if (Math.abs(dx) < 3 && Math.abs(dy) < 3) { if (emPe && nossa && e.cancelable) e.preventDefault(); return; }
    dedo.eixo = !emPe ? 'x' : nossa ? 'y' : 'livre'; dedo.dir = dir;
  }
  if (dedo.eixo !== 'y') return;
  if (e.cancelable) e.preventDefault();
  if (!dedo.feito && !dedo.folha && Math.abs(dy) > 22) { dedo.feito = true; const alvo = proxima(dir); if (alvo != null) andar(alvo); }
}, { passive: false });
for (const n of ['touchend', 'touchcancel']) addEventListener(n, () => { dedo = null; }, { passive: true });

// ---------- O teclado ----------
addEventListener('keydown', e => {
  if (!ativo() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  const dir = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!dir) return;
  const t = e.target instanceof Element ? e.target : document.body;
  if (t.closest('input, textarea, select, [contenteditable], [role="tab"], .chat-painel') || (e.key === ' ' && t.closest('button, a, summary')) || rolaPorDentro(t, dir)) return;
  if (anima) { e.preventDefault(); return; }
  const alvo = proxima(dir); if (alvo != null) { e.preventDefault(); andar(alvo); }
});

// ---------- O que chega sem gesto (a barra de rolagem, o leitor de tela, a volta da manhã) ----------
let topoDaManha = 0, quieto = 0, subiu = false, naManha = false, encaixada = null, tela = '';
const medida = () => raiz.clientWidth + '×' + innerHeight;   // com a letra ampliada, a innerWidth cresce sem a tela mudar

// ---------- O lugar de quem lê ou preenche, para a tela que gira ----------
// Fora do encaixe de uma parada (a manhã, as residências lidas em trechos, a rolagem comum), guarda o primeiro trecho à vista
// e a altura dele na tela. Parado numa parada da casa, não guarda nada: ali quem cuida é o voltar()
let lugar = null, posto = null;
const TRECHOS = 'h1, h2, h3, h4, p, li, summary, label, input, textarea, button';
const teto = () => document.getElementById('nav')?.offsetHeight || 0;
function guardar() {
  if (anima || (posto != null && Math.abs(scrollY - posto) <= 2)) return;   // foi a própria reposição: o lugar é o mesmo
  posto = null; lugar = null;
  if (pontos.slice(0, -1).some(e => Math.abs(alto(e) - scrollY) <= 2)) return;
  const t = teto(), campo = document.activeElement?.matches('input, textarea, select') ? document.activeElement : null;
  let el = null, cima = null;
  // O que fica preso na tela (o título ao lado, o aplicativo) não marca lugar
  for (const x of campo ? [campo] : document.querySelectorAll(`main :is(${TRECHOS}), footer :is(${TRECHOS})`)) {
    if (x.closest('.lado, .app') || !x.checkVisibility?.({ visibilityProperty: true })) continue;
    const r = x.getBoundingClientRect(); if (!r.height || r.bottom <= t || r.top >= innerHeight) continue;
    if (r.top >= t - 4) { el = x; break; }
    cima = x;   // começa antes do alto da tela e passa dele
  }
  el ||= cima; if (!el) return;
  const r = el.getBoundingClientRect();
  lugar = { el, topo: r.top, parte: r.top < t ? (t - r.top) / r.height : 0, manha: scrollY >= alto(pontos.at(-1)) - 2 };
}
function repor() {
  const r = lugar.el.getBoundingClientRect(), t = teto();
  let y = scrollY + r.top - (lugar.parte ? t - lugar.parte * r.height : Math.max(t, Math.min(lugar.topo, innerHeight * .45)));
  if (lugar.manha) y = Math.max(y, alto(pontos.at(-1)));   // quem estava na manhã não volta para a casa
  scrollTo({ top: y, behavior: 'instant' }); posto = scrollY;
}
addEventListener('touchmove', () => { subiu = !!dedo && dedo.eixo === 'livre' && dedo.dir < 0; }, { passive: true });
addEventListener('click', () => { subiu = false; }, true);
function conferir() {
  if (tela && tela !== medida()) return;   // a tela girou: quem cuida é o resize
  topoDaManha = pontos.at(-1).getBoundingClientRect().top; guardar();
  const manha = alto(pontos.at(-1)), antes = naManha; naManha = scrollY > manha + 2;
  // O impulso do dedo subindo a manhã para no alto dela; o próximo arrasto volta para a casa
  if (antes && !naManha && subiu && !anima && scrollY < manha - 2) { subiu = false; scrollTo({ top: manha, behavior: 'instant' }); }
  if (naManha) encaixada = null; else if (!anima) encaixada = pontos.find(e => Math.abs(alto(e) - scrollY) <= 2) || encaixada;
  clearTimeout(quieto); if (!naManha && !anima) { const y = scrollY; quieto = setTimeout(() => { quieto = setTimeout(() => { if (scrollY === y) assentar(); }, 120); }, 320); }
}
// Parou na metade: vai à parada mais perto (menos quando está lendo uma seção mais alta que a tela)
function assentar() {
  if (!ativo() || anima || dedo || naManha || tela !== medida()) return;   // girou, e o resize ainda não chegou: quem cuida é ele
  if (pontos.some(e => { const n = sobra(e), t = alto(e); return n && scrollY >= t - 2 && scrollY <= t + n + 2; })) return;
  const perto = pontos.reduce((a, e) => Math.abs(e.getBoundingClientRect().top) < Math.abs(a.getBoundingClientRect().top) ? e : a);
  if (Math.abs(perto.getBoundingClientRect().top) > 1.5) andar(perto);
}
addEventListener('scroll', conferir, { passive: true });
// Tocar num campo ou abrir uma pergunta também marca o lugar, sem rolar
for (const n of ['focusin', 'click']) addEventListener(n, () => requestAnimationFrame(() => { if (tela === medida()) { posto = null; guardar(); } }), true);

// Na manhã, a barra do navegador muda a altura das paradas acima: o Safari não segura o lugar de quem lê ou preenche
function segurar() { const d = pontos.at(-1).getBoundingClientRect().top - topoDaManha; if (Math.abs(d) > 2) scrollBy({ top: d, behavior: 'instant' }); }
// Girar ou redimensionar: a pessoa continua na mesma parada, na hora. No quadro seguinte, de novo: o celular deitado troca o jeito da página
function voltar() { const indoA = anima && typeof anima.alvo !== 'number' ? anima.alvo : null, e = indoA || encaixada, ler = !anima && lugar?.el.isConnected; if (anima) { cancelAnimationFrame(anima.q); anima = null; } encaixar(); if (ler) return repor(); if (e && e !== pontos.at(-1)) { scrollTo({ top: alto(e), behavior: 'instant' }); encaixada = e; } }
addEventListener('resize', () => {
  if (tela === medida()) return; const larga = !tela || tela.split('×')[0] !== String(raiz.clientWidth);
  if (!larga && anima) { tela = medida(); encaixar(); return; }   // só a barra do navegador que entrou ou saiu
  if (!larga && (naManha || encaixada === pontos.at(-1))) { segurar(); encaixar(); tela = medida(); return; }
  if (!larga && raiz.matches('.vivo:not(.por-parada)')) { tela = medida(); encaixar(); return; }   // solta (letra ampliada): a barra não leva ninguém de volta
  voltar(); tela = medida(); requestAnimationFrame(() => { voltar(); conferir(); });
});
new ResizeObserver(() => encaixar()).observe(document.querySelector('#entrada .fala__bloco'));   // a letra ampliada sem mudar a tela
encaixar(); tela = medida(); conferir();
