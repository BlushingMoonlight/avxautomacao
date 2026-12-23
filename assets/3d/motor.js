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
  try { await Promise.all([300, 400, 500, 600].map((p) => document.fonts.load(p + ' 120px Inter'))); } catch (e) { /* segue com a reserva */ }
  const M = criarModelos(THREE);
  const tela = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(1); // o motor conta em pixels do aparelho (até 2 por ponto)
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping; // guarda a cor da marca (o vermelho não vira laranja)
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; // só quando a forma muda
  // até 2 pixels por ponto; no aparelho que não acompanha o giro (menos de 22 quadros por segundo), menos
  let ritmo = 16, quadros = 0, lento = false;
  const densidade = () => Math.min(lento ? 1.25 : 2, window.devicePixelRatio || 1);

  /* O estúdio feito no navegador (sem baixar HDR): uma sala cinza com caixas de luz de borda suave, passada pelo PMREM.
     É a luz de foto de produto branco (DEC-253): neutra, a principal pela esquerda e pela frente, a direita mais baixa
     para a forma aparecer no degradê, e o alto contido, para o tampo não estourar. Duas tiras finas atrás clareiam a
     borda e soltam o contorno do fundo escuro. O estúdio gira com a câmera, como num prato giratório: o aparelho fica bem iluminado de todo lado. */
  const ambiente = (() => {
    const sala = new THREE.Scene(), plano = new THREE.PlaneGeometry(1, 1);
    sala.background = new THREE.Color(0x3a3a3d);
    const borda = (largura) => {
      const n = 64, d = new Uint8Array(n * n * 4), f = (t) => { t = Math.min(1, t / largura); return t * t * (3 - 2 * t); };
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = (x + 0.5) / n, v = (y + 0.5) / n, a = 255 * f(Math.min(u, 1 - u)) * f(Math.min(v, 1 - v)), i = (y * n + x) * 4; d[i] = d[i + 1] = d[i + 2] = a; d[i + 3] = 255; }
      const t = new THREE.DataTexture(d, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
    };
    const suave = borda(0.34), nitida = borda(0.14);
    const caixa = (cor, forca, x, y, z, w, h, giro = 0, map = suave) => {
      const m = new THREE.Mesh(plano, new THREE.MeshBasicMaterial({ map, color: new THREE.Color(cor).multiplyScalar(forca), blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
      m.position.set(x, y, z); m.scale.set(w, h, 1); m.lookAt(0, 0, 0); m.rotateZ(giro); sala.add(m);
    };
    caixa(0xffffff, 2.5, -0.6, 6, 0.8, 7, 5);       // o teto de luz
    caixa(0xffffff, 11, -5.4, 1.8, -3.6, 1.1, 7);   // as tiras de recorte, atrás
    caixa(0xffffff, 11, 5.4, 1.8, -3.6, 1.1, 7);
    caixa(0xfffcf8, 5.5, -5.4, 2, 3.6, 3.4, 6);     // a principal, larga, pela esquerda
    caixa(0xf3f7ff, 0.9, 6, 0.6, 2.6, 2.6, 5);      // o preenchimento, baixo
    caixa(0xffffff, 2.1, -4.8, 1.2, 6.6, 6, 10, -0.42, nitida); // a janela que corta o vidro da frente em diagonal
    caixa(0xffffff, 1.9, -1.2, 2.2, 6.6, 7, 6);      // a frente, do alto: o vidro em pé ganha degradê
    caixa(0xffffff, 0.9, 1.2, 3.6, -6, 6, 3.4, 0.2); // o fundo alto: o degradê no vidro deitado
    caixa(0xffffff, 0.35, 0, -5, 0, 8, 8);          // o rebote do piso
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(sala, 0.008).texture;
    pmrem.dispose(); plano.dispose(); suave.dispose(); nitida.dispose();
    return env;
  })();

  /* O piso: a sombra de contato do próprio aparelho (a silhueta vista de baixo, mais forte onde ele encosta, borrada em
     dois passos), sobre a luz suave que o palco da página já tem. */
  const TAM = 256, LADO = 3.2;
  const cheio = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); cheio.frustumCulled = false;
  const cenaCheia = new THREE.Scene(); cenaCheia.add(cheio);
  const camCheia = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const alvoNovo = () => new THREE.WebGLRenderTarget(TAM, TAM, { depthBuffer: true });
  const auxiliar = alvoNovo();
  const VERT = 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const altura = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying float a; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); a = -p.z; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying float a; void main(){ gl_FragColor = vec4(vec3(exp(-a * 3.2)), 1.0); }' });
  const borrao = new THREE.ShaderMaterial({ depthTest: false, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: VERT,
    fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform vec2 d; void main(){ float s = 0.0, k = 0.0; for (int i = -8; i <= 8; i++) { float w = exp(-float(i * i) / 24.0); s += w * texture2D(t, u + d * float(i)).r; k += w; } gl_FragColor = vec4(vec3(s / k), 1.0); }' });
  const pisoMat = (tex) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { t: { value: tex } }, vertexShader: VERT,
    fragmentShader: 'varying vec2 u; uniform sampler2D t; void main(){ gl_FragColor = vec4(vec3(0.0), min(1.0, texture2D(t, u).r * 1.3) * smoothstep(1.0, 0.55, length(u - 0.5) * 2.0) * 0.85); }' });
  function sombrear(c) { // refaz a sombra de contato; o piso sai da cena enquanto isso
    const antes = renderer.getClearColor(new THREE.Color()), alfa = renderer.getClearAlpha();
    c.piso.visible = false; c.cena.overrideMaterial = altura; renderer.setClearColor(0x000000, 1); renderer.setScissorTest(false);
    renderer.setRenderTarget(c.alvo); renderer.clear(); renderer.render(c.cena, c.debaixo);
    c.cena.overrideMaterial = null; cheio.material = borrao;
    for (const e of [1.5, 0.7]) {
      borrao.uniforms.t.value = c.alvo.texture; borrao.uniforms.d.value.set(e / TAM, 0); renderer.setRenderTarget(auxiliar); renderer.render(cenaCheia, camCheia);
      borrao.uniforms.t.value = auxiliar.texture; borrao.uniforms.d.value.set(0, e / TAM); renderer.setRenderTarget(c.alvo); renderer.render(cenaCheia, camCheia);
    }
    renderer.setRenderTarget(null); renderer.setClearColor(antes, alfa); c.piso.visible = true;
  }

  // A cena de um aparelho: o modelo normalizado (cabe numa esfera de raio 1), as luzes e o piso.
  function montarCena(id, extra = {}) {
    const a = APARELHOS[id]; if (!a) throw new Error('Aparelho sem modelo: ' + id);
    const m = M.criar(a.familia, { ...a.params, ...extra });
    const caixa = new THREE.Box3().setFromObject(m.grupo);
    const centro = caixa.getCenter(new THREE.Vector3()), p = new THREE.Vector3(); let raio = 0;
    m.grupo.updateMatrixWorld(true);
    m.grupo.traverse((o) => { if (o.isMesh && !o.userData.proprio) { const q = o.geometry.attributes.position; for (let i = 0; i < q.count; i += 3) raio = Math.max(raio, p.fromBufferAttribute(q, i).applyMatrix4(o.matrixWorld).distanceToSquared(centro)); } });
    const escala = 1 / Math.sqrt(raio), pivo = new THREE.Group();
    m.grupo.position.copy(centro).multiplyScalar(-1);
    pivo.add(m.grupo); pivo.scale.setScalar(escala);
    const cena = new THREE.Scene(); cena.environment = ambiente; cena.environmentIntensity = 1; cena.add(pivo);
    // a luz principal, do alto, dá a sombra própria das peças; as duas de trás acompanham a câmera e recortam a borda
    const chave = new THREE.DirectionalLight(0xfffaf4, 1.15); chave.position.set(...(m.teto ? [-2.2, -1.8, 3] : [-2.3, 2.7, 2.6])); chave.castShadow = true;
    chave.shadow.mapSize.set(1024, 1024); Object.assign(chave.shadow.camera, { left: -1.05, right: 1.05, top: 1.05, bottom: -1.05, near: 1, far: 7 }); chave.shadow.bias = -0.0006; chave.shadow.normalBias = 0.006; chave.shadow.radius = 3;
    cena.add(chave);
    const recorte = new THREE.Group();
    for (const [x, y, z, f, cor] of [[-3, 1.4, -2.6, 0.9, 0xffffff], [3, 1.8, -2.4, 0.8, 0xf2f6ff]]) { const l = new THREE.DirectionalLight(cor, f); l.position.set(x, y, z); recorte.add(l, l.target); }
    cena.add(recorte);
    // a distância em que o aparelho enche o quadro sem cortar, em qualquer ponto do giro (a câmera abre 30 graus)
    const { phi } = m.vista, folga = 0.9 * Math.tan(Math.PI / 12); let longe = 0;
    m.grupo.traverse((o) => { if (!o.isMesh || o.userData.proprio) return; const q = o.geometry.attributes.position, passo = Math.max(1, q.count >> 9);
      for (let i = 0; i < q.count; i += passo) { p.fromBufferAttribute(q, i).applyMatrix4(o.matrixWorld).sub(centro).multiplyScalar(escala);
        const rh = Math.hypot(p.x, p.z), a0 = Math.atan2(p.x, p.z);
        for (let k = 0; k < 24; k++) { const a = a0 + k * Math.PI / 12, x = rh * Math.sin(a), z = rh * Math.cos(a), frente = p.y * Math.cos(phi) + z * Math.sin(phi), alto = p.y * Math.sin(phi) - z * Math.cos(phi); longe = Math.max(longe, Math.max(Math.abs(x), Math.abs(alto)) / folga + frente); } } });
    const c = { cena, modelo: m, recorte, chave, escala, centro, suja: true, cabe: longe };
    if (!m.teto) { // o que fica no teto não tem piso
      const y = (caixa.min.y - centro.y) * escala - 0.004;
      c.alvo = alvoNovo(); c.piso = new THREE.Mesh(new THREE.PlaneGeometry(LADO, LADO), pisoMat(c.alvo.texture)); c.piso.rotation.x = -Math.PI / 2; c.piso.position.y = y; c.piso.renderOrder = -1; cena.add(c.piso);
      c.debaixo = new THREE.OrthographicCamera(-LADO / 2, LADO / 2, LADO / 2, -LADO / 2, 0, 3); c.debaixo.position.y = y; c.debaixo.up.set(0, 0, 1); c.debaixo.lookAt(0, y + 1, 0); c.debaixo.updateMatrixWorld();
    }
    return c;
  }
  // As texturas e os materiais próprios de cada modelo (as gravações, o piso, a sombra) saem com ele; os da linha ficam.
  const liberar = (v) => {
    v.cena.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.userData.proprio) { o.material.map?.dispose(); o.material.dispose(); } } if (o.isDirectionalLight) o.shadow.map?.dispose(); });
    if (v.piso) { v.piso.material.dispose(); v.alvo.dispose(); }
  };

  /* ---------- os visores ---------- */
  const visores = new Set();
  const observar = new IntersectionObserver((entradas) => {
    for (const e of entradas) for (const v of visores) if (v.palco === e.target) { v.visivel = e.isIntersecting; if (v.aoSair && !v.visivel) v.aoSair(); }
    pedir();
  }, { rootMargin: '100px' });

  /* dist: 1 enche o quadro; maior, afasta. Um visor desenha um aparelho dentro de um elemento da página (o "palco", que já tem a imagem fixa do mesmo
     ângulo). opcoes: giroSozinho (gira devagar enquanto ninguém mexe, nunca com menos movimento), dist. */
  function visor(palco, id, opcoes = {}) {
    const c = montarCena(id, opcoes.montagem ? { interior: true } : {}), { modelo } = c;
    const c2d = document.createElement('canvas'); c2d.setAttribute('aria-hidden', 'true'); c2d.className = 'avx3d__canvas';
    palco.appendChild(c2d);
    const v = { palco, c2d, ctx: c2d.getContext('2d'), ...c, id, tempo: 0, camera: new THREE.PerspectiveCamera(30, 1, 0.1, 50),
      theta: modelo.vista.theta, phi: modelo.vista.phi, dist: c.cabe * (opcoes.dist || 1), distMin: 2.2, distMax: 6,
      mira: 0, montagem: !!opcoes.montagem, giroSozinho: !!opcoes.giroSozinho, ativo: false, visivel: true, sujo: true, aoSair: opcoes.aoSair || null };
    if (opcoes.montagem) { // as peças soltas sobem: a luz que faz a sombra cobre a pilha
      const k = v.chave.shadow; Object.assign(k.camera, { left: -1.7, right: 1.7, top: 1.7, bottom: -1.7, near: 0.5, far: 9 }); k.mapSize.set(1536, 1536);
      v.chave.position.y += 0.6; v.chave.target.position.y = 0.6; v.cena.add(v.chave.target);
    }
    v.inicial = { theta: v.theta, phi: v.phi, dist: v.dist };
    visores.add(v); observar.observe(palco);
    if (opcoes.gestos !== false) ligarGestos(v);
    aprontar(v);
    return v;
  }
  function trocar(v, id) {
    liberar(v); Object.assign(v, { piso: null, alvo: null }, montarCena(id), { id, tempo: 0, sujo: true }); aprontar(v);
  }
  function remover(v) {
    visores.delete(v); observar.unobserve(v.palco); liberar(v); v.c2d.remove(); if (v.soltarGestos) v.soltarGestos();
    v.palco.classList.remove('avx3d--pronto');
  }
  const girar = (v, d) => { v.giroSozinho = false; v.theta += d; v.sujo = true; pedir(); };
  const aproximar = (v, f) => { v.dist = Math.min(v.distMax, Math.max(v.distMin, v.dist * f)); v.sujo = true; pedir(); };
  const inclinar = (v, d) => { v.phi = Math.min(2.6, Math.max(0.35, v.phi + d)); v.sujo = true; pedir(); };
  const voltarAoInicio = (v) => { Object.assign(v, v.inicial, { tempo: 0 }); v.modelo.agir?.(0); if (v.modelo.mexe) v.suja = true; v.sujo = true; pedir(); };
  /* A central que se monta com a rolagem (docs/fluxo/inicio.md, seção 2): p = 0 em peças, 1 montada. A câmera acompanha:
     a cada passo, acha o meio do que está solto e a distância em que tudo cabe no quadro, de pé ou deitado. */
  const ponto = new THREE.Vector3(), olho = new THREE.Vector3(), lado = new THREE.Vector3(), cima = new THREE.Vector3();
  const montar = (v, p, andando = false) => {
    const m = v.modelo; if (!m.explodir) return false;
    p = Math.min(1, Math.max(0, p)); m.explodir(1 - p); v.suja = true; v.andando = andando; v.progresso = p;
    const { theta, phi } = m.camera(p), r = v.palco.getBoundingClientRect(), aspecto = r.height > 2 ? r.width / r.height : 1;
    olho.set(Math.sin(phi) * Math.sin(theta), Math.cos(phi), Math.sin(phi) * Math.cos(theta)); // do alvo para a câmera
    lado.set(Math.cos(theta), 0, -Math.sin(theta)); cima.crossVectors(olho, lado);
    const pts = m.pontos(p).map((q) => ponto.fromArray(q).sub(v.centro).multiplyScalar(v.escala).clone());
    const tv = 0.92 * Math.tan(Math.PI / 12), th = tv * aspecto;
    // o alvo sobe e desce pelo eixo da caixa até a folga de cima e a de baixo ficarem iguais
    let y = 0, dist = 0;
    for (let k = 0; k < 6; k++) {
      let alto = 0, baixo = 0, largo = 0;
      for (const q of pts) { ponto.copy(q); ponto.y -= y; const f = ponto.dot(olho), c = ponto.dot(cima); alto = Math.max(alto, c / tv + f); baixo = Math.max(baixo, -c / tv + f); largo = Math.max(largo, Math.abs(ponto.dot(lado)) / th + f); }
      dist = Math.max(largo, (alto + baixo) / 2); y += (alto - baixo) / 2 * tv / cima.y;
    }
    v.theta = theta; v.phi = phi; v.dist = dist; v.mira = y;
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
    v.camera.position.set(v.dist * s * Math.sin(v.theta), v.mira + v.dist * Math.cos(v.phi), v.dist * s * Math.cos(v.theta));
    v.camera.lookAt(0, v.mira, 0);
    // o estúdio e as luzes de recorte acompanham o giro da câmera
    const giro = v.theta - v.modelo.vista.theta; v.cena.environmentRotation.y = giro; v.recorte.rotation.y = giro;
    if (v.suja) { if (v.piso && !(v.montagem && v.desenhado)) sombrear(v); // na montagem, a base não sai do piso: a sombra dela é uma só
      renderer.shadowMap.needsUpdate = true; v.suja = false; }
    renderer.setScissorTest(true);
    renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h);
    renderer.clear();
    renderer.render(v.cena, v.camera);
    // O quadro fica no canto de baixo do canvas WebGL (a origem do viewport é embaixo à esquerda).
    v.ctx.clearRect(0, 0, w, h);
    if (fundo) { v.ctx.fillStyle = fundo; v.ctx.fillRect(0, 0, w, h); }
    v.ctx.drawImage(tela, 0, tela.height - h, w, h, 0, 0, w, h);
    v.sujo = false; v.desenhado = true; // o primeiro quadro sai mesmo fora da tela: ao rolar, já é o 3D
    if (v.montagem) v.palco.dataset.quadro = v.progresso.toFixed(4); // o quanto está montado no quadro que se vê (o teste espera por ele)
    v.palco.classList.add('avx3d--pronto');
    return true;
  }
  // Um aparelho por vez, na roda, até encher o tempo do quadro: com vários na tela, a página continua respondendo ao
  // toque. Na máquina lenta (sem placa de vídeo), o próximo quadro espera o tanto que o último custou.
  let vez = 0, ultimo = 0; // de quem é a vez e quando foi o último quadro
  function quadro() {
    pedido = false;
    const prontos = [...visores].filter((v) => v.pronta), lista = prontos.filter((v) => v.visivel);
    // o que está fora da tela faz só o primeiro quadro, e só depois de todos os da tela terem o deles
    if (lista.every((v) => v.desenhado)) { const fora = prontos.find((v) => !v.visivel && !v.desenhado); if (fora) lista.push(fora); }
    const inicio = performance.now(); let falta = false;
    for (let i = 0; i < lista.length; i++) {
      const v = lista[(vez + i) % lista.length], agora = performance.now();
      if (agora - inicio > 12) { vez = (vez + i) % lista.length; falta = true; break; }
      if (v.visivel && v.giroSozinho && !reduzido()) {
        // enquanto ninguém mexe: o giro devagar e, se houver, o que o aparelho faz (acende, abre, corre)
        const dt = Math.min(0.1, (agora - (v.antes || agora)) / 1000); v.antes = agora;
        v.theta += 0.24 * dt; v.tempo += dt; if (v.modelo.agir) { v.modelo.agir(v.tempo); if (v.modelo.mexe) v.suja = true; }
        v.sujo = true; falta = true;
      }
      if (v.sujo) desenharVisor(v);
    }
    if (prontos.some((v) => !v.desenhado)) falta = true;
    const custo = performance.now() - inicio;
    const andando = lista.some((v) => v.andando); // a montagem corre atrás da rolagem: ali o quadro tem de sair mais ligeiro
    if (falta || andando) { const d = inicio - ultimo; if (d < 1000) { ritmo += (d - ritmo) * 0.12; if (!lento && ++quadros > 12 && ritmo > (andando ? 28 : 45)) lento = true; } } ultimo = inicio;
    if (falta) { if (custo > 40) { pedido = true; setTimeout(() => { pedido = false; pedir(); }, custo / 2); } else pedir(); }
  }
  // Prepara os programas da placa de vídeo sem travar a página; até lá, fica a imagem fixa.
  function aprontar(v) {
    const { cena } = v; v.pronta = false; renderer.compile(cena, v.camera);
    const programas = [...renderer.info.programs]; // só os dele: não espera os dos aparelhos que vierem depois
    const ver = () => { if (v.cena !== cena || !visores.has(v) || perdido) return; if (programas.every((p) => p.isReady())) { v.pronta = true; pedir(); } else setTimeout(ver, 20); };
    ver();
  }
  addEventListener('resize', () => { for (const v of visores) v.sujo = true; pedir(); });
  tela.addEventListener('webglcontextlost', (e) => {
    // Sem a placa de vídeo, volta a imagem fixa de cada lugar e a página continua igual.
    e.preventDefault(); perdido = true;
    for (const v of visores) v.palco.classList.remove('avx3d--pronto');
  });

  return {
    visor, trocar, remover, girar, aproximar, montar,
    preparar: async (id) => { for (const passo of M.passos(APARELHOS[id].familia)) { passo(); await new Promise((ok) => setTimeout(ok, 16)); } }, // o trabalho pesado em pedaços, com a página livre entre eles
    voltarAoInicio,
    desenharAgora: (v) => desenharVisor(v),
    redesenhar: () => { for (const v of visores) v.sujo = true; pedir(); },
    renderer, tela, // o mesmo contexto WebGL desenha também o apartamento da demonstração (assets/app/gemeo.js, DEC-257)
    estado: () => ({ visores: visores.size, visiveis: [...visores].filter((v) => v.visivel).length }),
  };
}
