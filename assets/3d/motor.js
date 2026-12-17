/* O motor do 3D do site (DEC-239; a pesquisa: three.js puro, um contexto WebGL por página, modelos procedurais).
   Para quem: o assets/3d/avx3d.js (o Início e o simulador) e o gerador das imagens (scripts/3d_imagens.mjs).

   Um renderizador só, fora da página, desenha a cena de cada "visor" e copia o quadro para um canvas 2D que fica no
   próprio lugar do visor (dentro do fluxo da página). Assim há um contexto WebGL por página, nunca um por aparelho, e
   o 3D rola junto com a página, sem camada fixa por cima. Desenha só quando algo muda (gesto, giro, rolagem que o
   mostra); fora da tela, para.

   O three.js vem do próprio site (assets/3d/vendor/, versão fixa 0.183.2, licença MIT ao lado): nada de CDN, de
   WebAssembly, de Worker nem de eval, e a regra de segurança da página não precisa de nada além do 'self'. */
import * as THREE from './vendor/three.module.min.js';
import { criarModelos, APARELHOS } from './modelos.js';

export { APARELHOS };

export async function criarMotor({ reduzido = () => false, fundo = null } = {}) {
  // A logo desenhada no canvas usa a Inter do site: espera a fonte para não sair na reserva.
  try { await document.fonts.load('600 120px Inter'); } catch (e) { /* segue com a reserva */ }
  const M = criarModelos(THREE);
  const tela = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(1); // o motor conta em pixels do aparelho (até 2 por ponto)
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const densidade = () => Math.min(2, window.devicePixelRatio || 1);

  /* O estúdio gerado no navegador: uma sala com painéis de luz, passada pelo PMREM. Reflexo de estúdio no vidro e no
     metal sem baixar HDR (o mesmo do protótipo aprovado). */
  const ambiente = (() => {
    const sala = new THREE.Scene(), caixa = new THREE.BoxGeometry();
    const paredes = new THREE.Mesh(caixa, new THREE.MeshStandardMaterial({ side: THREE.BackSide, color: 0x161616, roughness: 1 }));
    paredes.scale.set(12, 8, 12); paredes.position.y = 2; sala.add(paredes);
    sala.add(new THREE.AmbientLight(0xffffff, 0.6));
    const painel = (cor, forca, x, y, z, sx, sy, sz) => {
      const m = new THREE.Mesh(caixa, new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(forca) }));
      m.position.set(x, y, z); m.scale.set(sx, sy, sz); sala.add(m);
    };
    painel(0xffffff, 18, 0, 5.8, 0, 7, 0.1, 5);
    painel(0xfff1e0, 12, -5.8, 2.2, 1, 0.1, 4, 6);
    painel(0xffffff, 7, 5.8, 1.6, -1, 0.1, 3, 5);
    painel(0xffe6cc, 14, 0, 3.4, 5.8, 8, 1.2, 0.1);
    painel(0xffffff, 5, 0, 1.2, -5.8, 5, 2.5, 0.1);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(sala, 0.035).texture;
    pmrem.dispose(); caixa.dispose();
    return env;
  })();

  // A sombra de contato falsa (um plano com gradiente), igual para todos.
  const sombraMat = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,0,0,0.65)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false });
  })();

  // A cena de um aparelho: o modelo normalizado (cabe numa esfera de raio 1), a luz de recorte quente e a sombra.
  function montarCena(id) {
    const a = APARELHOS[id]; if (!a) throw new Error('Aparelho sem modelo: ' + id);
    const m = M.criar(a.familia, a.params || {});
    if (m.explodir) m.explodir(0);
    if (m.abrir) m.abrir(1); // o AVX-CamLift cabe aberto também (a câmera embaixo do forro)
    const caixa = new THREE.Box3().setFromObject(m.grupo);
    const esfera = caixa.getBoundingSphere(new THREE.Sphere());
    if (m.abrir) m.abrir(0);
    const escala = 1 / esfera.radius;
    const pivo = new THREE.Group();
    m.grupo.position.copy(esfera.center).multiplyScalar(-1);
    pivo.add(m.grupo); pivo.scale.setScalar(escala);
    const cena = new THREE.Scene();
    cena.environment = ambiente; cena.environmentIntensity = 1.35;
    cena.add(pivo);
    const recorte = new THREE.DirectionalLight(0xffd9b0, 1.6); recorte.position.set(-3, 2, -4); cena.add(recorte);
    const chave = new THREE.DirectionalLight(0xffffff, 0.5); chave.position.set(3, 4, 3); cena.add(chave);
    if (!m.abrir) { // o que fica no teto não tem sombra no chão
      const sombra = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), sombraMat);
      sombra.rotation.x = -Math.PI / 2; sombra.position.y = (caixa.min.y - esfera.center.y) * escala - 0.02; sombra.renderOrder = -1;
      cena.add(sombra);
    }
    return { cena, modelo: m };
  }
  const liberar = (cena) => cena.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); // os materiais ficam (divididos)

  /* ---------- os visores ---------- */
  const visores = new Set();
  const observar = new IntersectionObserver((entradas) => {
    for (const e of entradas) for (const v of visores) if (v.palco === e.target) { v.visivel = e.isIntersecting; if (v.aoSair && !v.visivel) v.aoSair(); }
    pedir();
  }, { rootMargin: '100px' });

  /* Um visor desenha um aparelho dentro de um elemento da página (o "palco", que já tem a imagem fixa do mesmo
     ângulo). opcoes: giroSozinho (gira devagar enquanto ninguém mexe, nunca com menos movimento), dist. */
  function visor(palco, id, opcoes = {}) {
    const { cena, modelo } = montarCena(id);
    const c2d = document.createElement('canvas'); c2d.setAttribute('aria-hidden', 'true'); c2d.className = 'avx3d__canvas';
    palco.appendChild(c2d);
    const v = { palco, c2d, ctx: c2d.getContext('2d'), cena, modelo, id, camera: new THREE.PerspectiveCamera(30, 1, 0.1, 50),
      theta: modelo.vista.theta, phi: modelo.vista.phi, dist: opcoes.dist || 4.1, distMin: 2.4, distMax: 6,
      giroSozinho: !!opcoes.giroSozinho, ativo: false, visivel: true, sujo: true, aoSair: opcoes.aoSair || null,
      abertura: 0, alvoAbertura: 0 };
    v.inicial = { theta: v.theta, phi: v.phi, dist: v.dist };
    visores.add(v); observar.observe(palco);
    if (opcoes.gestos !== false) ligarGestos(v);
    pedir();
    return v;
  }
  function trocar(v, id) {
    const { cena, modelo } = montarCena(id);
    liberar(v.cena); Object.assign(v, { cena, modelo, id, sujo: true, abertura: 0, alvoAbertura: 0 }); pedir();
  }
  function remover(v) {
    visores.delete(v); observar.unobserve(v.palco); liberar(v.cena); v.c2d.remove(); if (v.soltarGestos) v.soltarGestos();
    v.palco.classList.remove('avx3d--pronto');
  }
  const girar = (v, d) => { v.giroSozinho = false; v.theta += d; v.sujo = true; pedir(); };
  const aproximar = (v, f) => { v.dist = Math.min(v.distMax, Math.max(v.distMin, v.dist * f)); v.sujo = true; pedir(); };
  const inclinar = (v, d) => { v.phi = Math.min(2.6, Math.max(0.35, v.phi + d)); v.sujo = true; pedir(); };
  // O AVX-CamLift: abre (1) ou fecha (0) a câmera, devagar; com menos movimento, de uma vez. Devolve se há o que abrir.
  const abrir = (v, alvo) => { if (!v.modelo.abrir) return false; v.alvoAbertura = alvo ? 1 : 0; v.sujo = true; pedir(); return true; };
  const voltarAoInicio = (v) => { Object.assign(v, v.inicial); v.sujo = true; pedir(); };
  /* A central que se monta com a rolagem (docs/fluxo/inicio.md, seção 2): p = 0 em peças, 1 montada. A câmera recua e
     gira um pouco enquanto as peças estão soltas, para caber tudo, e volta ao ângulo da imagem fixa quando monta. */
  const montar = (v, p) => {
    if (!v.modelo.explodir) return false;
    const solta = 1 - Math.min(1, Math.max(0, p));
    v.modelo.explodir(solta);
    v.theta = v.inicial.theta + solta * 0.9; v.dist = v.inicial.dist + solta * 1.6;
    v.sujo = true; pedir(); return true;
  };

  /* Gestos: o arrasto para os lados gira (o vertical fica com a rolagem, pelo touch-action: pan-y); dois dedos
     aproximam; a roda do mouse só aproxima depois que a pessoa tocou no visor (para não prender a rolagem). No teclado:
     setas giram, + e - aproximam, Home volta ao início. */
  function ligarGestos(v) {
    const el = v.palco, dedos = new Map(); let distDedos = 0;
    v.moveu = 0;
    const baixo = (e) => {
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); v.ativo = true; v.moveu = 0;
      if (e.pointerType === 'mouse') el.setPointerCapture(e.pointerId);
      if (dedos.size === 2) { const [a, b] = [...dedos.values()]; distDedos = Math.hypot(a.x - b.x, a.y - b.y); }
    };
    const mover = (e) => {
      const antes = dedos.get(e.pointerId); if (!antes) return;
      const agora = { x: e.clientX, y: e.clientY }; dedos.set(e.pointerId, agora);
      v.moveu += Math.abs(agora.x - antes.x) + Math.abs(agora.y - antes.y);
      if (dedos.size === 1) {
        v.giroSozinho = false; v.theta -= (agora.x - antes.x) * 0.012;
        if (e.pointerType === 'mouse') v.phi = Math.min(2.6, Math.max(0.35, v.phi - (agora.y - antes.y) * 0.01));
      } else if (dedos.size === 2) {
        const [a, b] = [...dedos.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (distDedos > 0 && d > 0) v.dist = Math.min(v.distMax, Math.max(v.distMin, v.dist * distDedos / d));
        distDedos = d;
      }
      v.sujo = true; pedir();
    };
    const soltar = (e) => { dedos.delete(e.pointerId); distDedos = 0; };
    const sairSemMouse = (e) => { if (e.pointerType !== 'mouse') soltar(e); };
    const roda = (e) => {
      if (!v.ativo && !e.ctrlKey) return;
      e.preventDefault(); aproximar(v, 1 + Math.sign(e.deltaY) * 0.08);
    };
    const tecla = (e) => {
      const passo = { ArrowLeft: 0.25, ArrowRight: -0.25 }[e.key], inc = { ArrowUp: -0.15, ArrowDown: 0.15 }[e.key];
      if (passo) { e.preventDefault(); girar(v, passo); }
      else if (inc) { e.preventDefault(); v.giroSozinho = false; inclinar(v, inc); }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); aproximar(v, 0.9); }
      else if (e.key === '-') { e.preventDefault(); aproximar(v, 1.1); }
      else if (e.key === 'Home') { e.preventDefault(); voltarAoInicio(v); }
    };
    const desfocar = () => { v.ativo = false; };
    const pares = [['pointerdown', baixo], ['pointermove', mover], ['pointerup', soltar], ['pointercancel', soltar], ['pointerleave', sairSemMouse], ['keydown', tecla], ['blur', desfocar]];
    pares.forEach(([n, f]) => el.addEventListener(n, f));
    el.addEventListener('wheel', roda, { passive: false });
    v.soltarGestos = () => { pares.forEach(([n, f]) => el.removeEventListener(n, f)); el.removeEventListener('wheel', roda); };
  }

  /* ---------- o desenho ---------- */
  let pedido = false, perdido = false;
  function pedir() { if (pedido || perdido) return; pedido = true; requestAnimationFrame(quadro); }
  function desenharVisor(v) {
    const r = v.palco.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const pr = densidade(), w = Math.round(r.width * pr), h = Math.round(r.height * pr);
    if (v.c2d.width !== w || v.c2d.height !== h) { v.c2d.width = w; v.c2d.height = h; }
    if (tela.width < w || tela.height < h) renderer.setSize(Math.max(tela.width, w), Math.max(tela.height, h), false);
    v.camera.aspect = w / h; v.camera.updateProjectionMatrix();
    const s = Math.sin(v.phi);
    v.camera.position.set(v.dist * s * Math.sin(v.theta), v.dist * Math.cos(v.phi), v.dist * s * Math.cos(v.theta));
    v.camera.lookAt(0, 0, 0);
    renderer.setScissorTest(true);
    renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h);
    renderer.clear();
    renderer.render(v.cena, v.camera);
    // O quadro fica no canto de baixo do canvas WebGL (a origem do viewport é embaixo à esquerda).
    v.ctx.clearRect(0, 0, w, h);
    if (fundo) { v.ctx.fillStyle = fundo; v.ctx.fillRect(0, 0, w, h); }
    v.ctx.drawImage(tela, 0, tela.height - h, w, h, 0, 0, w, h);
    v.sujo = false;
    v.palco.classList.add('avx3d--pronto');
    return true;
  }
  function quadro() {
    pedido = false;
    let animando = false;
    for (const v of visores) {
      if (!v.visivel) continue;
      if (v.giroSozinho && !reduzido()) { v.theta += 0.004; v.sujo = true; animando = true; }
      if (v.modelo.abrir && v.abertura !== v.alvoAbertura) {
        const passo = reduzido() ? 1 : 0.025, falta = v.alvoAbertura - v.abertura;
        v.abertura += Math.sign(falta) * Math.min(passo, Math.abs(falta));
        v.modelo.abrir(v.abertura); v.sujo = true;
        if (v.abertura !== v.alvoAbertura) animando = true;
      }
      if (v.sujo) desenharVisor(v);
    }
    if (animando) pedir();
  }
  addEventListener('resize', () => { for (const v of visores) v.sujo = true; pedir(); });
  tela.addEventListener('webglcontextlost', (e) => {
    // Sem a placa de vídeo, volta a imagem fixa de cada lugar e a página continua igual.
    e.preventDefault(); perdido = true;
    for (const v of visores) v.palco.classList.remove('avx3d--pronto');
  });

  return {
    visor, trocar, remover, girar, aproximar, abrir, montar, voltarAoInicio,
    desenharAgora: (v) => desenharVisor(v),
    redesenhar: () => { for (const v of visores) v.sujo = true; pedir(); },
    estado: () => ({ visores: visores.size, visiveis: [...visores].filter((v) => v.visivel).length }),
  };
}
