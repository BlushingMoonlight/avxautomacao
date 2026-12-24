/* A rolagem por parada do Início (DEC-266; docs/fluxo/inicio.md): um gesto leva à próxima parada, que encaixa exata.
   - A base é o encaixe do navegador (scroll-snap, no assets/inicio/inicio.css); o que ele deixar na metade (a barra de rolagem, o
     leitor de tela), a função assentar leva à parada mais perto.
   - Este arquivo completa o que ele não resolve: um gesto = uma parada (a inércia do trackpad e os arrastos seguidos não pulam
     duas), com a mesma duração e a curva da marca. A roda, o dedo e o teclado passam por aqui só da abertura até o fim da casa;
     depois, a rolagem é a de sempre.
   - Não mexe em: pinça e Ctrl com a roda (zoom), arrasto para os lados (os controles do aplicativo), o que rola por dentro (o
     aplicativo, a conversa, o menu), e puxar para recarregar no alto da página.
   - Se o texto de uma parada não cabe na tela (letra ampliada, janela baixa), nada encaixa: a rolagem é a comum. */
const DURA = 800, CALMA = 200, raiz = document.documentElement;
const menos = matchMedia('(prefers-reduced-motion: reduce)');
const pontos = [...document.querySelectorAll('.parada, #projetos, .cobre.claro')];
const alto = e => Math.round(e.getBoundingClientRect().top + scrollY);
let anima = null, fim = 0;

// A curva da marca, cubic-bezier(.4, 0, 0, 1), resolvida por bisseção
const curva = t => { let a = 0, z = 1, u = t; for (let i = 0; i < 22; i++) { u = (a + z) / 2; const x = 3 * (1 - u) * (1 - u) * u * .4 + u * u * u; if (x < t) a = u; else z = u; } return 3 * (1 - u) * u * u + u * u * u; };

export function encaixar() {
  const cabe = raiz.classList.contains('vivo') && pontos.every(e => !e.matches('.parada') || e.offsetHeight <= innerHeight + 4);
  raiz.classList.toggle('por-parada', cabe);
}
export const indo = () => anima && anima.alvo;

export function andar(alvo) {
  if (anima) cancelAnimationFrame(anima.q);
  const de = scrollY, para = alto(alvo), inicio = performance.now(), este = anima = { alvo, q: 0 };
  const chegar = () => { scrollTo({ top: alto(alvo), behavior: 'instant' }); anima = null; fim = performance.now(); raiz.style.scrollSnapType = ''; dispatchEvent(new Event('scroll')); };
  if (menos.matches || Math.abs(para - de) < 2) return chegar();
  raiz.style.scrollSnapType = 'none';   // o encaixe do navegador disputaria cada quadro da animação
  const passo = agora => { if (anima !== este) return; const t = Math.min(1, (agora - inicio) / DURA); if (t === 1) return chegar(); scrollTo({ top: de + (para - de) * curva(Math.max(0, t)), behavior: 'instant' }); este.q = requestAnimationFrame(passo); };
  este.q = requestAnimationFrame(passo); dispatchEvent(new Event('scroll'));
}

// Para onde o gesto leva; null quando a rolagem é a do navegador
function proxima(dir) {
  const y = scrollY, ult = pontos.length - 1; let i = 0; pontos.forEach((e, k) => { if (alto(e) <= y + 2) i = k; });
  const topo = alto(pontos[i]), fora = y > topo + 2;
  if (i === ult) return dir < 0 && !fora ? pontos[ult - 1] : null;
  const altura = pontos[i].offsetHeight;
  if (altura > innerHeight + 4 && (dir > 0 ? y + innerHeight < topo + altura - 2 : fora)) return null;   // mais alta que a tela: lê primeiro
  return pontos[dir > 0 ? i + 1 : fora ? i : i - 1] || null;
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
let ultimo = 0, forca = 0, preso = false;
addEventListener('wheel', e => {
  if (!ativo() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
  const dir = e.deltaY > 0 ? 1 : -1, agora = e.timeStamp, f = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1);
  // Gesto novo: depois de uma pausa ou, com a inércia ainda correndo, quando a força volta a subir de verdade
  const novo = agora - ultimo > 180 || (!anima && agora - fim > CALMA && f > forca * 1.4 + 8);
  ultimo = agora; forca = f;
  if (anima) { e.preventDefault(); return; }
  if (novo) preso = false; else if (preso) { e.preventDefault(); return; }
  if (rolaPorDentro(e.target, dir)) return;
  const alvo = proxima(dir);
  if (alvo) { e.preventDefault(); preso = true; andar(alvo); return; }
  // Subindo da manhã: para no alto dela; o próximo gesto volta para a casa
  const manha = pontos.at(-1), t = alto(manha); if (dir < 0 && scrollY > t && scrollY - f < t) { e.preventDefault(); preso = true; scrollTo({ top: t, behavior: 'instant' }); }
}, { passive: false });

// ---------- O dedo ----------
let dedo = null;
addEventListener('touchstart', e => { dedo = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, alvo: e.target, eixo: '', feito: !!anima || e.timeStamp - fim < CALMA } : null; }, { passive: true });
addEventListener('touchmove', e => {
  if (!dedo || e.touches.length > 1 || !ativo()) return;
  const dy = dedo.y - e.touches[0].clientY, dx = dedo.x - e.touches[0].clientX, dir = dy > 0 ? 1 : -1;
  if (!dedo.eixo) { if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return; dedo.eixo = Math.abs(dx) > Math.abs(dy) ? 'x' : !dedo.feito && (rolaPorDentro(dedo.alvo, dir) || !proxima(dir)) ? 'livre' : 'y'; dedo.dir = dir; }
  if (dedo.eixo !== 'y') return;
  if (e.cancelable) e.preventDefault();
  if (!dedo.feito && Math.abs(dy) > 22) { dedo.feito = true; const alvo = proxima(dir); if (alvo) andar(alvo); }
}, { passive: false });
for (const n of ['touchend', 'touchcancel']) addEventListener(n, () => { dedo = null; }, { passive: true });

// ---------- O teclado ----------
addEventListener('keydown', e => {
  if (!ativo() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  const dir = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!dir) return;
  const t = e.target instanceof Element ? e.target : document.body;
  if (t.closest('input, textarea, select, [contenteditable], [role="tab"], .chat-painel') || (e.key === ' ' && t.closest('button, a, summary')) || rolaPorDentro(t, dir)) return;
  if (anima) { e.preventDefault(); return; }
  const alvo = proxima(dir); if (alvo) { e.preventDefault(); andar(alvo); }
});

// ---------- O que chega sem gesto (a barra de rolagem, o leitor de tela, a volta da manhã) ----------
let quieto = 0, subiu = false;
addEventListener('touchmove', () => { subiu = !!dedo && dedo.eixo === 'livre' && dedo.dir < 0; }, { passive: true });
addEventListener('click', () => { subiu = false; }, true);
function conferir() {
  const manha = alto(pontos.at(-1)), eraLivre = raiz.classList.contains('livre'), livre = scrollY > manha + 2;
  // O impulso do dedo subindo a manhã para no alto dela; o próximo arrasto volta para a casa
  if (eraLivre && !livre && subiu && !anima && scrollY < manha - 2) { subiu = false; scrollTo({ top: manha, behavior: 'instant' }); }
  raiz.classList.toggle('livre', livre);
  clearTimeout(quieto); if (!livre && !anima) quieto = setTimeout(assentar, 420);
}
// Parou na metade: vai à parada mais perto (menos quando está lendo uma seção mais alta que a tela)
function assentar() {
  if (!ativo() || anima || dedo || raiz.classList.contains('livre')) return;
  const lendo = pontos.some(e => { const r = e.getBoundingClientRect(); return r.height > innerHeight + 4 && r.top <= 2 && r.bottom >= innerHeight - 2; }); if (lendo) return;
  const perto = pontos.reduce((a, e) => Math.abs(e.getBoundingClientRect().top) < Math.abs(a.getBoundingClientRect().top) ? e : a);
  if (Math.abs(perto.getBoundingClientRect().top) > 1.5) andar(perto);
}
addEventListener('scroll', conferir, { passive: true });

addEventListener('resize', () => { encaixar(); conferir(); }); encaixar(); conferir();
