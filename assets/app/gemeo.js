/* O gêmeo digital da demonstração: põe o apartamento (apartamento.js) na tela e o deixa igual ao app (DEC-257).
   Usa o renderizador do motor do 3D do site (assets/3d/motor.js): continua um contexto WebGL por página. Desenha só
   quando algo muda (um controle, um giro) e só com a seção na tela.
   Gestos: arrastar para os lados gira; o arrasto para cima e para baixo é sempre da página (touch-action: pan-y); a
   roda do mouse também é da página (aqui não há zoom); um toque num cômodo abre os controles dele. No teclado, as setas.
   Com "menos movimento", cada mudança aparece de uma vez, sem animação. */
import * as THREE from '../3d/vendor/three.module.min.js';
import { criarApartamento, COMODOS3D, LARGURA, FUNDO } from './apartamento.js';

const ABRE = 26;
// De onde se vê a casa: no quadro em pé (o iPad), mais de lado, para ela ocupar a largura
const ANGULO = (emPe) => emPe ? { theta: -1.3, phi: .7 } : { theta: -.44, phi: .78 };
const suavizar = (a, b, k) => Math.abs(b - a) < .002 ? b : a + (b - a) * k;

export async function criarGemeo(palco, { reduzido, aoTocar, aoCair }) {
  if (!window.avx3d || !window.avx3d.carregar) throw new Error('sem o motor do 3D');
  const motor = await window.avx3d.carregar(), { renderer, tela } = motor;
  const apto = criarApartamento(THREE), cena = new THREE.Scene(); cena.add(apto.grupo);
  const camera = new THREE.PerspectiveCamera(ABRE, 1, 1, 90);
  const c2d = document.createElement('canvas'); c2d.className = 'app-gemeo__canvas'; c2d.setAttribute('aria-hidden', 'true');
  const ctx = c2d.getContext('2d'), rotulos = {};
  palco.append(c2d);
  for (const el of palco.querySelectorAll('[data-rotulo]')) rotulos[el.dataset.rotulo] = el;

  let alvo = null, agora = null, foco = null, visivel = false, pedido = false, caiu = false, sombras = true, ultimo = 0, densidade = 2, custo = 16, lentos = 0, emSerie = false;
  const inicial = ANGULO(palco.clientWidth < palco.clientHeight * .75), PHI = inicial.phi;
  const vista = { theta: inicial.theta, x: 0, z: 0, perto: 1 }, meta = { ...vista };

  /* ---------- a transição: cada valor anda até o do app ---------- */
  function andar(k) {
    let falta = false; const n = agora, a = alvo;
    const passo = (o, d, c, f = k) => { const v = suavizar(o[c], d[c], f); if (v !== o[c]) { o[c] = v; falta = true; return true; } return false; };
    passo(n, a, 'noite'); passo(n, a, 'tv'); if (passo(n, a, 'porta')) sombras = true;
    for (const id of Object.keys(COMODOS3D)) {
      passo(n[id], a[id], 'luz'); passo(n[id], a[id], 'ar'); passo(n[id], a[id], 'som'); if (passo(n[id], a[id], 'cortina', k * .7)) sombras = true;
      for (let i = 0; i < 3; i++) passo(n[id].cor, a[id].cor, i);
    }
    for (const c of ['theta', 'x', 'z', 'perto']) passo(vista, meta, c, c === 'theta' ? Math.min(1, k * 2.2) : k);
    return falta;
  }
  const pedir = () => { if (!pedido && !caiu && visivel && agora) { pedido = true; requestAnimationFrame(quadro); } };
  function quadro(t) {
    pedido = false;
    const passou = t - ultimo, dt = Math.min(.12, passou / 1000 || .016); ultimo = t;
    if (passou < 400) { custo += (passou - custo) * .15; if (custo > 42 && densidade > 1) { densidade = Math.max(1, densidade - .5); custo = 16; } } // o aparelho que não acompanha desenha menos pontos
    lentos = passou > 300 && emSerie ? lentos + 1 : 0; if (lentos > 6) { cair(); return; } // sem placa de vídeo que acompanhe: fica a imagem
    const falta = andar(reduzido() ? 1 : 1 - Math.exp(-dt * 6.5));
    desenhar();
    emSerie = falta; if (falta) pedir();
  }

  /* ---------- a câmera: a distância em que a casa inteira cabe, neste giro ---------- */
  const cantos = []; for (const x of [-LARGURA / 2 - .1, LARGURA / 2 + .1]) for (const z of [-FUNDO / 2 - .1, FUNDO / 2 + .1]) for (const y of [-.3, 1.25]) cantos.push(new THREE.Vector3(x, y, z));
  const frente = new THREE.Vector3(), direita = new THREE.Vector3(), cima = new THREE.Vector3(), centro = new THREE.Vector3(), ponto = new THREE.Vector3();
  function mirar(l, a) {
    const s = Math.sin(PHI), tv = Math.tan(ABRE * Math.PI / 360) * .95, th = tv * l / a;
    frente.set(s * Math.sin(vista.theta), Math.cos(PHI), s * Math.cos(vista.theta)); direita.set(Math.cos(vista.theta), 0, -Math.sin(vista.theta)); cima.crossVectors(frente, direita);
    // o centro do desenho na tela (não o da planta), para a casa ficar no meio do quadro
    let d = 0, sobe = 0;
    for (let volta = 0; volta < 3; volta++) {
      d = 0; let alto = -9, baixo = 9;
      for (const c of cantos) { const f = c.dot(frente), u = c.dot(cima) - sobe; d = Math.max(d, Math.abs(c.dot(direita)) / th + f, Math.abs(u) / tv + f); }
      for (const c of cantos) { const u = (c.dot(cima) - sobe) / (d - c.dot(frente)); alto = Math.max(alto, u); baixo = Math.min(baixo, u); }
      sobe += (alto + baixo) / 2 * d;
    }
    const inteiro = Math.min(1, Math.max(0, (vista.perto - .66) / .34));
    centro.set(vista.x, 0, vista.z).addScaledVector(cima, sobe * inteiro);
    camera.position.copy(centro).addScaledVector(frente, d * vista.perto); camera.lookAt(centro); camera.aspect = l / a; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  function desenhar() {
    const r = palco.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || caiu) return;
    const pr = Math.min(densidade, devicePixelRatio || 1), l = Math.round(r.width * pr), a = Math.round(r.height * pr);
    if (c2d.width !== l || c2d.height !== a) { c2d.width = l; c2d.height = a; }
    if (tela.width < l || tela.height < a) renderer.setSize(Math.max(tela.width, l), Math.max(tela.height, a), false);
    mirar(l, a); apto.aplicar(agora);
    if (sombras) { renderer.shadowMap.needsUpdate = true; sombras = false; }
    renderer.toneMappingExposure = 1;
    renderer.setScissorTest(true); renderer.setViewport(0, 0, l, a); renderer.setScissor(0, 0, l, a); renderer.clear(); renderer.render(cena, camera);
    ctx.clearRect(0, 0, l, a); ctx.drawImage(tela, 0, tela.height - a, l, a, 0, 0, l, a);
    for (const [id, el] of Object.entries(rotulos)) {
      const [x, z] = COMODOS3D[id].rotulo; ponto.set(x - LARGURA / 2, .2, z - FUNDO / 2).project(camera);
      el.style.transform = `translate(-50%, -50%) translate(${((ponto.x + 1) / 2 * r.width).toFixed(1)}px, ${((1 - ponto.y) / 2 * r.height).toFixed(1)}px)`;
    }
    palco.classList.add('app-gemeo--pronto');
  }

  // Prepara os programas da placa de vídeo sem travar a página; até lá, fica a imagem.
  await renderer.compileAsync(cena, camera).catch(() => {});

  /* ---------- os gestos ---------- */
  let dedo = null, moveu = 0;
  palco.addEventListener('pointerdown', (e) => { if (e.isPrimary && !e.target.closest('button')) { dedo = { id: e.pointerId, x: e.clientX }; moveu = 0; } });
  palco.addEventListener('pointermove', (e) => {
    if (!dedo || e.pointerId !== dedo.id) return;
    const d = e.clientX - dedo.x; dedo.x = e.clientX; moveu += Math.abs(d);
    if (moveu > 6) { if (!palco.hasPointerCapture(e.pointerId)) palco.setPointerCapture(e.pointerId); meta.theta -= d * .008; pedir(); }
  });
  const soltar = () => { dedo = null; }; palco.addEventListener('pointerup', soltar); palco.addEventListener('pointercancel', soltar);
  const raio = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.25), onde = new THREE.Vector2();
  function comodoEm(cx, cy) {
    const r = palco.getBoundingClientRect(); onde.set((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2); raio.setFromCamera(onde, camera);
    if (!raio.ray.intersectPlane(plano, ponto)) return null; const x = ponto.x + LARGURA / 2, z = ponto.z + FUNDO / 2;
    for (const [id, c] of Object.entries(COMODOS3D)) { const [x1, z1, x2, z2] = c.ret; if (x >= x1 && x <= x2 && z >= z1 && z <= z2) return id; }
    return x > 3.2 && x < 6.8 && z > 0 && z < 3.4 ? 'sala' : null; // o hall é da sala
  }
  palco.addEventListener('click', (e) => { if (e.target.closest('button') || moveu > 6) return; const id = comodoEm(e.clientX, e.clientY); if (id) aoTocar(id); });
  palco.addEventListener('keydown', (e) => { if (e.target !== palco) return; const d = { ArrowLeft: .3, ArrowRight: -.3 }[e.key]; if (d) { e.preventDefault(); girar(d); } });

  function girar(d) { meta.theta += d; pedir(); }
  function focar(id) {
    foco = id; const c = id && COMODOS3D[id];
    Object.assign(meta, c ? { x: c.foco[0] - LARGURA / 2, z: c.foco[1] - FUNDO / 2, perto: c.perto } : { x: 0, z: 0, perto: 1 }); pedir();
  }
  function mostrar(v) { alvo = v; if (!agora) agora = JSON.parse(JSON.stringify(v)); pedir(); }

  new IntersectionObserver((es) => { visivel = es[es.length - 1].isIntersecting; pedir(); }, { rootMargin: '200px' }).observe(palco);
  new ResizeObserver(() => pedir()).observe(palco);
  // O último quadro do 3D fica no lugar até a imagem da cena chegar
  function cair() { if (caiu) return; caiu = true; Promise.resolve(aoCair()).finally(() => { palco.classList.remove('app-gemeo--pronto'); c2d.remove(); }); }
  tela.addEventListener('webglcontextlost', cair);
  return { mostrar, focar, girar, vista, meta, comodoEm, cair, foco: () => foco, pontoDe: (id) => { const r = palco.getBoundingClientRect(), [x, z] = COMODOS3D[id].foco; ponto.set(x - LARGURA / 2, .25, z - FUNDO / 2).project(camera); return [r.left + (ponto.x + 1) / 2 * r.width, r.top + (1 - ponto.y) / 2 * r.height]; }, agora: () => { if (!agora) return; andar(1); visivel = true; desenhar(); }, quadro: () => c2d.toDataURL('image/webp', .74) };
}
