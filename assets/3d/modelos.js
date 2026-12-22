/* Os modelos 3D da AVX feitos em código, um por aparelho (DEC-248, que refez os da DEC-239).
   Para quem: o motor do 3D do site (assets/3d/motor.js) e o gerador das imagens (scripts/3d_imagens.mjs).
   Medidas em milímetros, na tipologia de cada aparelho (a tomada segue a geometria da NBR 14136: furos a 19 mm e o
   terra 3 mm fora da linha), com o desenho da linha AVX: preto, vidro, metal escovado e o ponto Vermelho AVX. É desenho,
   nunca foto; o modelo e as medidas de cada casa se definem no projeto (DEC-193). As formas e os materiais: kit.js.

   Uso: const M = criarModelos(THREE); const m = M.criar('avx-touchpad', { teclas: 3 });
   m.grupo é o Object3D; m.vista, o ângulo de vitrine; m.explodir(p) (só a central) separa as peças (0 montada, 1 separada);
   m.agir(s), onde existe, mostra o que o aparelho faz no segundo s (em 0, é a imagem fixa); m.mexe diz que a forma muda. */
import { criarKit } from './kit.js';

export function criarModelos(THREE) {
  const K = criarKit(THREE);
  const { TAU, poligono, ret, circ, em, varre, face, bloco, disco, furo, tubo, mat, COR, gravura, texto, desenharLogo, logo, led, montador } = K;
  const PI = Math.PI, FRENTE = [PI / 2, 0, 0], TRAS = [PI / 2, PI, 0]; // nas peças de mesa (altura em z), a face da frente e a de trás
  const suave = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  const deitar = (m, extra) => { const g = new THREE.Group(); m.fechar(); m.grupo.rotation.x = -PI / 2; g.add(m.grupo); return { grupo: g, ...extra }; };
  const faixa = (n, passo) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * passo);

  /* ---------- peças pequenas, viradas para +z ---------- */
  const cruz = (a, b) => poligono([[-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b]]);
  function parafuso(M, x, y, z, r = 2, giro = 0.4, material = mat.aco) {
    M.add(disco(r, z, z + r * 0.32, r * 0.2, 6), material, x, y, 0);
    M.add(face(cruz(r * 0.62, r * 0.13), [], z + r * 0.32 + 0.03), mat.fundo, x, y, 0, 0, 0, giro);
  }
  function fendido(M, x, y, z, r = 1.7, giro = 0.3) { // o parafuso do borne, na cava dele
    M.add(disco(r * 1.25, z - 0.2, z + 0.06, 0.05, 8), mat.furo, x, y, 0);
    M.add(disco(r, z - 0.2, z + 0.45, 0.2, 8), mat.aco, x, y, 0);
    M.add(face(ret(r * 1.7, r * 0.32), [], z + 0.48), mat.fundo, x, y, 0, 0, 0, giro);
  }
  // Uma face plana com aberturas de verdade: a parede de cada uma e o escuro lá dentro.
  function vazada(M, contorno, furos, z, material, { prof = 3, quina = 0.3, dentro = material, fundo = mat.furo, recuo = 0 } = {}) {
    M.add(face(contorno, furos.map((f) => { const g = (i) => f(i - quina * 1.5); g.concavo = f.concavo; return g; }), z, recuo), material);
    for (const f of furos) { M.add(furo(f, z, z - prof, quina, false), dentro); if (fundo) M.add(face(f, [], z - prof), fundo); }
  }
  // A fileira de bornes na frente de um módulo: as entradas do fio e os parafusos em cima. z é a altura.
  function bornes(M, n, passo, y, z0, alt, prof = 9) {
    const w = n * passo + 1.6, xs = faixa(n, passo), furos = xs.map((x) => em(ret(passo * 0.62, alt * 0.46, 0.7, 5), x, -alt * 0.12));
    M.em([0, y, z0 + alt / 2, ...FRENTE], () => {
      M.add(varre(ret(w, alt, 0.8), [[2, -prof], [0, -prof, 0.3], [0, 0, 0.5], [0.8, 0]], { inicio: true }), mat.liso);
      vazada(M, ret(w, alt, 0.8), furos, 0, mat.liso, { prof: 5, quina: 0.35, dentro: mat.fundo, recuo: 0.8 });
      xs.forEach((x) => { M.add(bloco(passo * 0.56, alt * 0.12, -4.6, -1.2, 0.2, 0.15), mat.niquel, x, -alt * 0.12 - alt * 0.15, 0); });
      for (let i = 1; i < n; i++) M.add(bloco(0.35, alt, 0, 0.35, 0.1, 0.1), mat.liso, xs[i] - passo / 2, 0, 0);
    });
    xs.forEach((x, i) => fendido(M, x, y + prof * 0.45, z0 + alt, Math.min(1.9, passo * 0.31), 0.3 + i * 0.7));
  }
  const RJ = poligono([[-5.9, -4.2, 0.3], [5.9, -4.2, 0.3], [5.9, 2.6, 0.3], [3.1, 2.6], [3.1, 4.4, 0.2], [-3.1, 4.4, 0.2], [-3.1, 2.6], [-5.9, 2.6, 0.3]]);
  function rj45(M, z) { // os oito contatos dourados, atrás da abertura
    for (const x of faixa(8, 1.02)) M.add(bloco(0.42, 6.4, 0, 0.35, 0.1, 0.08), mat.dourado, x, -0.6, z - 7.4, 0.62);
  }

  /* ---------- a linha de vidro 4x2 (teclas, tomadas e acabamentos) ---------- */
  const PL = { w: 76, h: 120, r: 7, z: 5 };
  const placaC = ret(PL.w, PL.h, PL.r, 18);
  const INS = { w: 46, h: 27.4 }; // a abertura do módulo no vidro
  function corpoPlaca(M, aberturas = [], { semLogo = false } = {}) {
    // o vidro: a borda polida (mais clara, a espessura aparece) e a face
    M.add(varre(placaC, [[3, 0], [0, 0, 0.5], [0, PL.z, 0.9], [1.1, PL.z]]), mat.borda);
    M.add(face(placaC, aberturas.map((a) => (i) => a(i - 0.6)), PL.z, 1.1), mat.vidro);
    for (const a of aberturas) M.add(furo(a, PL.z, 0.4, 0.4, false), mat.borda);
    // a moldura de metal, a base e a caixa que fica na parede
    M.add(varre(placaC, [[6, -2.6], [1.3, -2.6, 0.4], [1.3, 0], [4, 0]]), mat.escovado);
    M.add(varre(ret(66, 108, 5), [[12, -4.4], [0, -4.4, 0.4], [0, -2.4]]), mat.fosco);
    M.add(varre(ret(50, 84, 4), [[2, -31], [0, -31, 1], [0, -4]], { inicio: true }), mat.fosco);
    M.em([0, 0, -31, 0, PI, 0], () => { // as costas: a tampa parafusada, os respiros e os bornes
      M.add(bloco(46, 60, 0, 0.9, 3, 0.4), mat.liso, 0, 9, 0);
      for (const x of [-19.5, 19.5]) for (const y of [-17, 35]) parafuso(M, x, y, 0.9, 1.7, x + y);
      for (const x of faixa(7, 4)) M.add(bloco(1.5, 15, 0.8, 1, 0.7, 0.06), mat.furo, x, 22, 0);
      M.solto(logo(3.4, COR.discreto), 0, 0, 0.98);
    });
    M.em([0, -33.5, -31, -PI / 2, 0, 0], () => bornes(M, 4, 8, 0, -4, 9, 8));
    for (const y of [-50, 50]) { parafuso(M, 0, y, -4.4 - 1.6, 2.6, 0.7); }
    if (!semLogo) M.solto(logo(3.3, COR.medio), 0, -PL.h / 2 + 7.4, PL.z + 0.03);
  }
  const vistaPlaca = { theta: 0.5, phi: 1.4 };
  const linha = (g, x0, y0, x1, y1) => { const e = g.createLinearGradient(x0, y0, x1, y1); e.addColorStop(0, 'rgba(182,178,170,0)'); e.addColorStop(0.18, 'rgba(182,178,170,.38)'); e.addColorStop(0.82, 'rgba(182,178,170,.38)'); e.addColorStop(1, 'rgba(182,178,170,0)'); g.strokeStyle = e; g.lineWidth = 0.28; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  function marcaTecla(g, x, y, acesa) { // a zona de toque: o anel e a barra de luz
    g.strokeStyle = acesa ? COR.claro : 'rgba(200,196,188,.85)'; g.lineWidth = acesa ? 0.7 : 0.6;
    g.beginPath(); g.arc(x, y - 2.5, 4.4, 0, TAU); g.stroke();
    if (acesa) { g.save(); g.shadowColor = 'rgba(255,238,214,.9)'; g.shadowBlur = 26; g.fillStyle = '#fff6e8'; g.beginPath(); g.roundRect(x - 5, y + 6.5, 10, 0.95, 0.47); g.fill(); g.fill(); g.restore(); }
    else { g.fillStyle = 'rgba(200,196,188,.8)'; g.beginPath(); g.roundRect(x - 5, y + 6.6, 10, 0.7, 0.35); g.fill(); }
  }
  // Cada tecla é uma gravação apagada com a acesa por cima: agir acende uma de cada vez.
  function teclas(M, lugares) {
    const acesas = lugares.map(([x, y], i) => {
      M.solto(gravura(22, 26, (g) => marcaTecla(g, 0, 0, false), 12), x, y, PL.z + 0.03);
      const a = M.solto(gravura(22, 26, (g) => marcaTecla(g, 0, 0, true), 12), x, y, PL.z + 0.05); a.material.opacity = i ? 0 : 1; return a;
    });
    return (s) => { const n = lugares.length, passo = 2.6;
      acesas.forEach((a, i) => { if (n === 1) { const c = s % (2 * passo); a.material.opacity = 1 - suave((c - passo) / 0.35) + suave((c - 2 * passo + 0.35) / 0.35); return; }
        const c = s % (n * passo), ini = i * passo; const entra = suave((c - ini) / 0.35), sai = suave((c - ini - passo) / 0.35); a.material.opacity = i ? entra - sai : 1 - suave((c - passo) / 0.35) + suave((c - n * passo + 0.35) / 0.35); }); };
  }
  function touchpad(n = 1) {
    n = Math.min(4, Math.max(1, n | 0));
    const M = montador(); corpoPlaca(M);
    const topo = 56, baixo = -46, meio = (topo + baixo) / 2, lugares = [], riscos = [];
    if (n === 4) { for (const y of [topo - 25, baixo + 25]) for (const x of [-18, 18]) lugares.push([x, y]); riscos.push([-32, -meio, 32, -meio], [0, -topo + 4, 0, -baixo - 4]); }
    else { const p = (topo - baixo) / n; for (let i = 0; i < n; i++) { lugares.push([0, topo - p * (i + 0.5)]); if (i) riscos.push([-32, -(topo - p * i), 32, -(topo - p * i)]); } }
    if (riscos.length) M.solto(gravura(72, 112, (g) => riscos.forEach((r) => linha(g, ...r)), 8), 0, 0, PL.z + 0.02);
    M.solto(led(0.55), 31, 53, PL.z + 0.04);
    const agir = teclas(M, lugares);
    return { grupo: M.fechar(), vista: vistaPlaca, agir };
  }

  // O módulo que entra na abertura do vidro: a moldura fosca com as aberturas de cada tipo.
  const insC = ret(INS.w - 0.9, INS.h - 0.9, 3, 12), Z = PL.z - 0.5;
  function insere(M, furos, op) {
    M.add(varre(insC, [[0, -4], [0, Z, 0.5], [0.8, Z]]), mat.fosco);
    vazada(M, insC, furos, Z, mat.fosco, { recuo: 0.8, ...op });
  }
  const HEXA = poligono([[-20, 0, 3], [-13.6, -9.6, 2.4], [13.6, -9.6, 2.4], [20, 0, 3], [13.6, 9.6, 2.4], [-13.6, 9.6, 2.4]]);
  const encaixes = {
    tomada(M) { // padrão brasileiro: o rebaixo hexagonal e os três furos, com o terra 3 mm fora da linha
      insere(M, [HEXA], { prof: 9.5, quina: 0.7, dentro: mat.liso, fundo: null });
      const pinos = [[-9.5, 0], [9.5, 0], [0, 3]], z = Z - 9.5, alv = pinos.map(([x, y]) => em(circ(2.5, 8), x, y));
      vazada(M, HEXA, alv, z, mat.fosco, { prof: 6, quina: 0.55, dentro: mat.fundo });
      for (const [x, y] of pinos) M.add(varre(circ(2.45, 8), [[0, z - 3.2], [0.1, z - 2.4, 0.1], [0.75, z - 2.4, 0.1], [0.75, z - 5]]), mat.dourado, x, y, 0);
    },
    usbA2(M) { insere(M, [-10.5, 10.5].map((x) => em(ret(13.4, 5.8, 0.7, 5), x, 0)), { prof: 0.8, fundo: null }); for (const x of [-10.5, 10.5]) usbA(M, x); },
    usbAC(M) { insere(M, [em(ret(13.4, 5.8, 0.7, 5), -10.5, 0), em(ret(9.7, 3.9, 1.9, 8), 10.5, 0)], { prof: 0.8, fundo: null }); usbA(M, -10.5); usbC(M, 10.5); },
    rj45(M) { insere(M, [RJ], { prof: 9, quina: 0.35, dentro: mat.liso }); rj45(M, Z); M.add(varre(ret(18, 17, 1.4, 8), [[-0.5, Z], [0, Z + 0.7, 0.3], [0.9, Z + 0.7, 0.3], [1.4, Z]]), mat.escuro); },
    coax(M) { // o conector F: a porca sextavada, a rosca e o contato do centro
      insere(M, [], {});
      const hex = poligono(Array.from({ length: 6 }, (_, i) => [7 * Math.cos(i * PI / 3), 7 * Math.sin(i * PI / 3)]), 0.6, 6);
      M.add(disco(8.2, Z, Z + 0.7, 0.3, 14), mat.aco); M.add(varre(hex, [[0, Z], [0, Z + 3, 0.5], [2, Z + 3]], { fim: true }), mat.niquel);
      const rosca = [[0, Z + 3]]; for (let i = 0; i < 9; i++) rosca.push([0, Z + 3.3 + i * 0.85], [0.42, Z + 3.72 + i * 0.85]); rosca.push([0.1, Z + 11.2], [0.9, Z + 11.6], [1.3, Z + 11.6, 0.1], [1.3, Z + 6]);
      M.add(varre(circ(4.75, 14), rosca), mat.niquel);
      M.add(disco(3.6, Z + 6, Z + 10.2, 0.2, 12), mat.claro); M.add(disco(0.85, Z + 10, Z + 10.25, 0.05, 8), mat.furo); M.add(varre(circ(1.2, 8), [[0, Z + 10.2], [0, Z + 10.4, 0.1], [0.4, Z + 10.4]]), mat.dourado);
    },
    cego(M) { insere(M, [], {}); M.add(varre(ret(37, 18.6, 1.6), [[0, Z], [0.35, Z + 0.35, 0.2], [0.7, Z]]), mat.escuro); },
  };
  function usbA(M, x) { // a luva de metal, a língua e os quatro contatos
    const z = Z - 0.8;
    M.add(varre(ret(13.1, 5.5, 0.6, 5), [[0, z - 9], [0, z + 0.25, 0.1], [0.42, z + 0.25, 0.1], [0.42, z - 9]]), mat.niquel, x, 0, 0);
    M.add(face(ret(12.4, 4.8), [], z - 9), mat.furo, x, 0, 0);
    M.add(bloco(11.2, 1.9, z - 9, z - 1.2, 0.3, 0.2), mat.liso, x, 1.05, 0);
    for (const dx of [-3.5, -1.2, 1.2, 3.5]) M.add(bloco(1.1, 0.16, z - 8, z - 1.7, 0.05, 0.04), mat.dourado, x + dx, 0.08, 0);
  }
  function usbC(M, x) {
    const z = Z - 0.8;
    M.add(varre(ret(9.4, 3.6, 1.8, 8), [[0, z - 7], [0, z + 0.25, 0.1], [0.36, z + 0.25, 0.1], [0.36, z - 7]]), mat.niquel, x, 0, 0);
    M.add(face(ret(8.7, 2.9, 1.4), [], z - 7), mat.furo, x, 0, 0);
    M.add(bloco(6.6, 0.75, z - 7, z - 0.9, 0.2, 0.15), mat.liso, x, 0, 0);
  }
  // Os encaixes empilhados na placa: a tecla é do próprio vidro; o resto entra numa abertura.
  function placa(tipos, op = {}) {
    const M = montador(), n = tipos.length, passo = n > 2 ? 33 : n === 2 ? 46 : 0, y0 = 4 + passo * (n - 1) / 2, ys = tipos.map((_, i) => y0 - passo * i);
    const toques = [], abre = [];
    tipos.forEach((t, i) => (t === 'tecla' ? toques.push([0, ys[i]]) : abre.push(ys[i])));
    corpoPlaca(M, abre.map((y) => em(ret(INS.w, INS.h, 3.4, 12), 0, y)), op);
    tipos.forEach((t, i) => { if (t !== 'tecla') M.em([0, ys[i], 0], () => encaixes[t](M)); });
    if (tipos.some((t) => t === 'tomada' || t === 'tecla')) M.solto(led(0.55), 31, 53, PL.z + 0.04);
    const agir = toques.length ? teclas(M, toques) : null;
    return { grupo: M.fechar(), vista: vistaPlaca, agir };
  }
  // O acabamento em vidro: o espelho solto da base, para a espessura do vidro e o encaixe aparecerem.
  function painelVidro() {
    const M = montador();
    M.add(varre(placaC, [[4, 0], [0, 0, 0.6], [0, 6, 1.1], [1.4, 6]], { inicio: true }), mat.borda, 0, 0, 9);
    M.add(face(placaC, [], 6, 1.4), mat.vidro, 0, 0, 9);
    M.solto(logo(3.3, COR.medio), 0, -PL.h / 2 + 7.4, 15.03);
    const vao = ret(50, 84, 4);
    M.add(varre(placaC, [[4, -3], [1.6, -3, 0.5], [1.6, 0, 0.5], [2.4, 0]]), mat.escovado); M.add(face(placaC, [vao], 0, 2.4), mat.escovado); M.add(face(placaC, [vao], -3, 4, -1), mat.escovado);
    M.add(varre(vao, [[0, 0], [0, -3]]), mat.escovado);
    for (const x of [-29, 29]) for (const y of [-47, 47]) { M.add(disco(3.2, 0, 8.6, 0.6, 10), mat.fosco, x, y, 0); }
    for (const y of [-47, 47]) parafuso(M, 0, y, 0, 2.8, y);
    return { grupo: M.fechar(), vista: { theta: 0.72, phi: 1.36 } };
  }

  /* ---------- AVX-Pro-Server (a central) ---------- */
  function central() {
    const W = 190, P = 150, R = 20, C = ret(W, P, R, 20), g = new THREE.Group();
    const base = montador(), tampa = montador(), frente = montador(), placaM = montador(), pes = montador();
    // o corpo: uma bandeja de alumínio, com as laterais e as costas furadas de verdade
    base.add(varre(C, [[8, 0], [2.4, 0, 0.6], [2.4, 2, 0.4], [0, 2, 0.8], [0, 36, 0.8], [2.6, 36, 0.3], [2.6, 4, 0.5], [6, 4]], { inicio: true, fim: true, abre: [[1, 0], [-1, 0], [0, 1]] }), mat.anodizado);
    for (const s of [1, -1]) base.em([s * W / 2, 0, 19, PI / 2, s * PI / 2, 0], () => vazada(base, ret(P - 2 * R, 32.4), faixa(20, 4.6).map((x) => em(ret(1.9, 19, 0.95, 6), x, 0)), 0, mat.anodizado, { prof: 2.4, quina: 0.25 }));
    base.em([0, P / 2, 19, ...TRAS], () => { // as costas: a rede, a força e os respiros
      const forca = em(ret(20, 13, 3), -48, -2);
      vazada(base, ret(W - 2 * R, 32.4), [em(RJ, 46, -3), ...faixa(12, 4.4).map((x) => em(ret(1.9, 19, 0.95, 6), x, 0))], 0, mat.anodizado, { prof: 2.5, quina: 0.25, fundo: mat.furo });
      base.add(varre(em(ret(16, 12.4, 0.6), 46, -2.4), [[0, 0], [0, 0.5, 0.2], [0.6, 0.5, 0.2], [0.6, 0]]), mat.niquel);
      base.add(varre(circ(5.4, 12), [[-1.4, 0], [-1.4, 0.9, 0.3], [0, 0.9, 0.3], [0, 0.1]]), mat.aco, -48, -2, 0); base.add(face(circ(5.4), [], 0.12), mat.furo, -48, -2, 0); base.add(disco(1.1, 0, 0.7, 0.3, 8), mat.dourado, -48, -2, 0);
    });
    // a tampa: o quadro de metal escovado com o vidro embutido, uma folga em volta
    tampa.add(varre(C, [[9, -1.6], [2.8, -1.6, 0.4], [2.8, 0], [0, 0, 0.5], [0, 2.4, 0.7], [3, 2.4, 0.4], [3, 1.2], [5, 1.2]], { inicio: true, fim: true }), mat.escovado);
    tampa.add(varre(ret(W - 7.6, P - 7.6, R - 3.8, 20), [[0, 1], [0, 2.9, 0.6], [0.9, 2.9]]), mat.borda); tampa.add(face(ret(W - 7.6, P - 7.6, R - 3.8, 20), [], 2.9, 0.9), mat.vidro);
    tampa.solto(logo(7, COR.claro), 0, 0, 2.94);
    // a frente: a lâmina de vidro com a linha de luz
    const f = ret(W - 2 * R + 6, 25, 4);
    frente.add(varre(f, [[2, -1.6], [0, -1.6], [0, 1.5, 0.5], [0.7, 1.5]]), mat.borda); frente.add(face(f, [], 1.5, 0.7), mat.vidro);
    frente.solto(logo(5, COR.claro), -58, 0, 1.54);
    const luz = frente.solto(gravura(64, 14, (c) => { c.shadowColor = 'rgba(218,41,28,.95)'; c.shadowBlur = 20; c.fillStyle = COR.avx; for (let i = 0; i < 2; i++) { c.beginPath(); c.roundRect(-26, -0.55, 52, 1.1, 0.55); c.fill(); } }, 10), 42, 0, 1.54);
    // por dentro: a placa, o processador sob o dissipador, a memória e os componentes
    placaM.add(bloco(164, 122, 0, 1.6, 4, 0.3), mat.placa);
    placaM.solto(gravura(164, 122, (c) => { c.strokeStyle = 'rgba(120,170,145,.32)'; c.lineWidth = 0.35; for (let i = 0; i < 26; i++) { const y = -52 + i * 1.9; c.beginPath(); c.moveTo(-76, y); c.lineTo(-44 - (i % 5) * 2, y); c.lineTo(-36 - (i % 5) * 2, y + 8); c.lineTo(-10, y + 8); c.stroke(); c.beginPath(); c.moveTo(76, y + 40); c.lineTo(52 + (i % 4) * 3, y + 40); c.lineTo(44 + (i % 4) * 3, y + 32); c.stroke(); } c.fillStyle = 'rgba(214,174,92,.75)'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(-72 + (i * 37) % 146, -54 + (i * 53) % 108, 0.5, 0, TAU); c.fill(); } }, 6), 0, 0, 1.64);
    placaM.add(bloco(46, 46, 1.6, 3.2, 1.5, 0.3), mat.chip, 28, 6, 0); placaM.add(bloco(56, 56, 3.2, 6.6, 2, 0.5), mat.aco, 28, 6, 0);
    for (const x of faixa(13, 4.3)) placaM.add(bloco(1.2, 56, 6.4, 25, 0.4, 0.35), mat.aco, 28 + x, 6, 0);
    for (const [x, y] of [[-3, -25], [59, -25], [-3, 37], [59, 37]]) parafuso(placaM, x, y, 1.6, 2.6, x);
    for (const x of [-52, -42]) { placaM.add(bloco(4, 78, 1.6, 5, 0.6, 0.3), mat.liso, x, 10, 0); placaM.add(bloco(1.2, 72, 4, 24, 0.3, 0.2), mat.placa, x, 10, 0); for (const y of faixa(6, 11.4)) placaM.add(bloco(8, 9.6, 0, 1.1, 0.4, 0.2), mat.chip, x + 0.6, 10 + y, 14.5, 0, PI / 2, 0); }
    placaM.add(bloco(80, 22, 4, 6.2, 0.8, 0.3), mat.liso, 6, -45, 0); for (const x of [-22, 2, 26]) placaM.add(bloco(17, 15, 6.2, 7.4, 0.5, 0.2), mat.chip, x, -45, 0);
    for (const [x, y] of [[-70, 44], [-70, 32], [-70, 20], [70, -30], [70, -42]]) { placaM.add(disco(4, 1.6, 12.5, 0.6, 10), mat.liso, x, y, 0); placaM.add(disco(3.3, 12.5, 12.7, 0.08, 10), mat.aco, x, y, 0); }
    placaM.add(bloco(16, 17, 1.6, 14.5, 0.6, 0.3), mat.aco, -46, 55, 0);
    for (const x of [-78, 78]) for (const y of [-57, 57]) placaM.add(disco(2.4, 1.6, 2.4, 0.3, 8), mat.dourado, x, y, 0);
    for (const x of [-72, 72]) for (const y of [-52, 52]) { pes.add(varre(circ(9, 14), [[2, -5], [0.8, -5, 0.8], [0, 0], [2, 0]], { inicio: true, fim: true }), mat.borracha, x, y, 0); }
    // Onde cada peça fica separada, e em que trecho da rolagem ela encaixa (a placa entra primeiro, a tampa por último).
    const pecas = [
      [placaM, [0, 0, 7], [0, 0, 74], [0, 0.45]], [pes, [0, 0, 0], [0, 0, -34], [0.1, 0.45]],
      [frente, [0, -P / 2, 19], [0, -P / 2 - 62, 19], [0.35, 0.75]], [tampa, [0, 0, 36], [0, 0, 132], [0.55, 1]],
    ].map(([m, a, b, trecho]) => ({ o: m.fechar(), a: new THREE.Vector3(...a), b: new THREE.Vector3(...b), trecho }));
    const mesa = new THREE.Group(); mesa.rotation.x = -PI / 2; mesa.add(base.fechar(), ...pecas.map((p) => p.o)); pecas[2].o.rotation.x = PI / 2; g.add(mesa);
    const explodir = (p) => pecas.forEach(({ o, a, b, trecho: [i, f2] }) => o.position.lerpVectors(b, a, suave((1 - p - i) / (f2 - i))));
    explodir(0);
    return { grupo: g, explodir, agir: (s) => { luz.material.opacity = 0.72 + 0.28 * Math.cos(s * 1.6); }, vista: { theta: -0.55, phi: 1.08 } };
  }

  /* ---------- AVX-IP (o módulo de áudio): as laterais em aletas, o tampo ventilado, a frente de vidro ---------- */
  function ip() {
    const M = montador(), W = 170, P = 140, A = 46, n = 9, h = A - 4;
    const seccao = []; // meia aleta de cada lado, de baixo para cima
    const lado = (s) => { const v = []; for (let i = 0; i < n; i++) { const y = -h / 2 + (i + 0.25) * h / n, e = h / n * 0.5; v.push([s * (W / 2 - 7), y, 0.2], [s * W / 2, y, 0.5], [s * W / 2, y + e, 0.5], [s * (W / 2 - 7), y + e, 0.2]); } return v; };
    seccao.push([-(W / 2 - 7), -h / 2, 0.6], [W / 2 - 7, -h / 2, 0.6], ...lado(1), [W / 2 - 7, h / 2, 0.6], [-(W / 2 - 7), h / 2, 0.6], ...lado(-1).reverse());
    const S = poligono(seccao, 0.4, 4);
    M.em([0, 0, A / 2 + 4, ...FRENTE], () => { M.add(varre(S, [[0.4, -P / 2], [0, -P / 2 + 0.4], [0, P / 2 - 0.4], [0.4, P / 2]], { inicio: true, fim: true }), mat.anodizado); });
    // o tampo escovado, com as fendas de verdade
    const T = ret(W, P, 5), z = 4 + A, fendas = faixa(13, 7).flatMap((x) => [em(ret(2.6, 46, 1.3, 6), x + 22, 22)]);
    M.add(varre(T, [[3, z - 2], [0, z - 2, 0.4], [0, z + 1.6, 0.8], [1.2, z + 1.6]], { inicio: true }), mat.escuro);
    vazada(M, T, fendas, z + 1.6, mat.escuro, { recuo: 1.2, prof: 3, quina: 0.35 });
    M.solto(logo(6.5, COR.claro), -52, -48, z + 1.65);
    // a frente
    const f = ret(W, A - 1, 5);
    M.em([0, -P / 2, A / 2 + 3.6, ...FRENTE], () => {
      M.add(varre(f, [[4, 0.4], [0.8, 0.4], [0.8, 1.4], [0, 1.4, 0.3], [0, 5, 0.9], [1.1, 5]]), mat.borda); M.add(face(f, [], 5, 1.1), mat.vidro);
      M.solto(logo(5.6, COR.claro), -58, 0, 5.04); M.solto(led(0.9), 72, 0, 5.05);
      M.solto(gravura(70, 16, (g) => { g.fillStyle = 'rgba(236,232,225,.8)'; const v = [2, 3, 5, 4, 7, 9, 6, 8, 11, 9, 6, 10, 12, 8, 6, 9, 7, 4, 6, 3, 4, 2]; v.forEach((a, i) => { g.globalAlpha = 0.35 + a / 20; g.beginPath(); g.roundRect(-32 + i * 3, -a / 2, 0.9, a, 0.45); g.fill(); }); }, 12), 18, 0, 5.04);
    });
    // as costas: a rede, os bornes de som e a força
    M.em([0, P / 2, A / 2 + 4, ...TRAS], () => {
      const c = ret(W - 20, h - 6, 3);
      M.add(varre(c, [[0, 0], [0, 9, 0.6], [0.9, 9]]), mat.fosco); vazada(M, c, [em(RJ, 58, 0), em(ret(20, 14, 2.4), -56, 0)], 9, mat.fosco, { recuo: 0.9, prof: 8, dentro: mat.liso });
      M.em([58, 0, 0], () => rj45(M, 9)); for (const x of [-5, 5]) M.add(bloco(1.6, 5, 2, 7.4, 0.3, 0.2), mat.niquel, -56 + x, -1, 0); M.add(bloco(1.6, 5, 2, 7.4, 0.3, 0.2), mat.niquel, -56, 2.4, 0);
      for (const x of [-26, -10, 14, 30]) { const estria = []; for (let i = 0; i < 5; i++) estria.push([0, 11 + i * 1.6, 0.2], [0.5, 11.8 + i * 1.6, 0.2]);
        M.add(varre(circ(5.4, 12), [[0.6, 9], ...estria, [0, 19.4, 0.6], [2, 19.4]], { fim: true }), x === -10 || x === 30 ? mat.rubro : mat.liso, x, 0, 0); M.add(disco(2.2, 19, 19.6, 0.2, 8), mat.dourado, x, 0, 0); }
      for (const x of [-70, 70]) for (const y of [-13, 13]) parafuso(M, x, y, 9, 1.7, x * y);
    });
    for (const x of [-64, 64]) for (const y of [-52, 52]) M.add(varre(circ(8, 12), [[2, 0], [0, 0, 1], [0, 5], [2, 5]], { inicio: true }), mat.borracha, x, y, 0);
    return deitar(M, { vista: { theta: -0.55, phi: 1.12 } });
  }

  /* ---------- AVX-Curtain (o motor, o trilho e a cortina que corre) ---------- */
  function curtain() {
    const M = montador(), L = 204, x0 = -L / 2, yT = 96;
    // o trilho de alumínio em C, com a fenda por baixo e a correia por dentro
    const sec = poligono([[-14, -9, 0.8], [-4, -9, 0.3], [-4, -7.4, 0.2], [-12.2, -7.4], [-12.2, 7.2], [12.2, 7.2], [12.2, -7.4], [4, -7.4, 0.2], [4, -9, 0.3], [14, -9, 0.8], [14, 9, 1.4], [-14, 9, 1.4]], 0.3, 6);
    M.em([0, yT, 0, 0, PI / 2, 0], () => { M.add(varre(sec, [[0.3, -L / 2], [0, -L / 2 + 0.3], [0, L / 2 - 0.3], [0.3, L / 2]], { inicio: true, fim: true }), mat.escuro); });
    for (const z of [-7, 7]) M.add(bloco(L - 8, 1.2, z - 2, z + 2, 0.3, 0.2), mat.borracha, 0, yT + 3, 0);
    // as caixas das polias, nas pontas
    const caixa = (x, w) => { M.em([x, yT, 0, -PI / 2, 0, 0], () => { M.add(bloco(w, 38, -12, 12, 7, 1.4), mat.fosco); M.add(bloco(w - 5, 33, 12, 12.9, 5, 0.4), mat.escuro); for (const y of [-11, 11]) parafuso(M, x < 0 ? -w / 2 + 9 : w / 2 - 9, y, 12.9, 2.1, y); }); };
    caixa(x0 - 18, 58); caixa(-x0 + 10, 34);
    // o motor tubular, em pé sob a caixa de tração
    M.em([x0 - 18, yT - 12, 0, PI / 2, 0, 0], () => {
      const r = 19, c = circ(r, 24);
      M.add(varre(c, [[4, 0], [2, 0], [2, 3], [0, 3, 0.8], [0, 22, 0.8], [1, 22, 0.2], [1, 23.4, 0.2]]), mat.fosco);
      M.add(varre(c, [[1, 23.4], [0, 23.4, 0.6], [0, 150, 0.6], [1, 150, 0.2], [1, 151.4]]), mat.tubo);
      M.add(varre(c, [[1, 151.4], [0, 151.4, 0.6], [0, 176, 2.6], [4, 176, 0.3], [4, 175.2, 0.2], [5.5, 175.2]]), mat.fosco);
      M.add(varre(circ(r - 5.5, 24), [[0, 175.2], [0, 175.8, 0.2], [1.1, 175.8, 0.2], [1.1, 175.2]]), mat.led);
      M.add(varre(circ(r - 6.8, 24), [[0, 174], [0, 176.4, 0.6], [1, 176.4]], { fim: true }), mat.vidro);
      M.solto(logo(3.4, COR.claro), 0, 0, 176.45, 0, 0, PI);
    });
    M.solto(logo(5.4, COR.claro), x0 - 18, yT - 12 - 164, 19.05);
    // o tecido em ondas e os rodízios: agir abre e fecha
    const nx = 200, ny = 4, ondas = 6, alto = 176, comp = 240, g = new THREE.PlaneGeometry(1, 1, nx, ny), pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
    const cor = new THREE.Float32BufferAttribute(new Float32Array(pos.count * 3), 3); g.setAttribute('color', cor); // o fundo da onda, mais escuro
    const pano = new THREE.Mesh(g, mat.tecido); pano.castShadow = pano.receiveShadow = true; M.solto(pano);
    const rodizio = montador(); rodizio.add(bloco(5, 7, -3, 3, 1, 0.5), mat.liso, 0, -11.5, 0); rodizio.add(tubo([[0, -14, 0], [0, -18, 0], [1.6, -20.5, 0], [3, -18.6, 0]], 0.6, 8), mat.niquel);
    const carros = Array.from({ length: ondas + 1 }, () => { const c = rodizio.grupo.children.length ? rodizio.grupo.clone() : rodizio.fechar(); return M.solto(c, 0, yT, 0); });
    const xa = x0 + 14, cheio = L - 30;
    const correr = (W) => {
      const A = Math.min(11, Math.sqrt(Math.max(0, comp * comp - W * W)) / (2.35 * ondas) + 1);
      for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k++) {
        const s = i / nx, v = j / ny, f = s * ondas * TAU, a = A * (0.62 + 0.38 * v), dz = -a * Math.sin(f) * ondas * TAU, l = Math.hypot(dz, W);
        pos.setXYZ(k, xa + s * W, yT - 19 - v * alto, a * Math.cos(f)); nor.setXYZ(k, -dz / l, 0, W / l); uv.setXY(k, s * comp, v * alto); const c = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.cos(f), 0.8); cor.setXYZ(k, c, c, c);
      }
      pos.needsUpdate = nor.needsUpdate = uv.needsUpdate = cor.needsUpdate = true; g.computeBoundingSphere();
      carros.forEach((c, i) => { c.position.x = xa + W * i / ondas; });
    };
    correr(cheio * 0.72);
    return { grupo: M.fechar(), vista: { theta: 0.36, phi: 1.46 }, mexe: true, agir: (s) => { const c = s % 12, p = c < 4 ? suave(c / 3.4) : c < 10 ? 1 - 2.6 * suave((c - 5) / 4.4) : -1.6 + 1.6 * suave((c - 10) / 1.9); correr(cheio * (0.72 + 0.27 * Math.min(1, p))); } };
  }

  /* ---------- os módulos que ficam atrás do interruptor (de mesa: a altura é z) ---------- */
  const ICONES = {
    canais: (n) => (g) => { for (const x of faixa(n, 6.4)) { g.strokeStyle = COR.medio; g.lineWidth = 0.45; g.beginPath(); g.arc(x, 0, 2.3, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(x, -3.2); g.lineTo(x, -0.6); g.strokeStyle = '#1b1c1f'; g.lineWidth = 1.6; g.stroke(); g.strokeStyle = COR.medio; g.lineWidth = 0.45; g.stroke(); } },
    dimmer: (g) => { faixa(7, 2.1).forEach((x, i) => { g.fillStyle = COR.claro; g.globalAlpha = 0.3 + i * 0.11; const h = 1.2 + i * 0.95; g.beginPath(); g.roundRect(x - 0.45, 3.5 - h, 0.9, h, 0.4); g.fill(); }); },
    persiana: (g) => { g.strokeStyle = COR.medio; g.lineWidth = 0.5; g.strokeRect(-4.4, -3.6, 8.8, 0.9); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-3.9, -1.1 + i * 1.7); g.lineTo(3.9, -1.1 + i * 1.7); g.stroke(); } g.fillStyle = COR.claro; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(9 * s, -2.2 * s); g.lineTo(9 * s + 1.9, 0.9 * s); g.lineTo(9 * s - 1.9, 0.9 * s); g.fill(); } },
  };
  function modulo({ bornes: nb, nome, icone, canais, aletas, w = 44 }) {
    const M = montador(), P = 36, A = 17, C = ret(w, P, 4, 12), passo = Math.min(7.6, (w - 5) / nb);
    // duas meias caixas com a emenda e a tampa encaixada
    M.add(varre(C, [[4, 0], [0, 0, 1.4], [0, 9.6, 0.3], [0.5, 9.6], [0.5, 10.1], [0, 10.1, 0.3], [0, A, 1.2], [2.6, A, 0.2], [2.6, A - 0.6], [4, A - 0.6]], { inicio: true, fim: true }), mat.fosco, 0, 4, 0);
    const H = aletas ? 13 : P - 6;
    M.add(bloco(w - 6, H, A - 0.6, A + 0.3, 1.8, 0.35), mat.liso, 0, 4 - (P - 6 - H) / 2, 0);
    if (aletas) for (let i = 0; i < 6; i++) M.add(bloco(w - 7, 1.3, A - 0.6, A + 5, 0.5, 0.4), mat.escovado, 0, 17.6 - i * 2.7, 0); // o dissipador
    const z = A + 0.34;
    if (aletas) { M.solto(gravura(20, 9, icone, 24), -w / 2 + 13.5, -1.2, z); M.solto(logo(2.6, COR.claro), w / 2 - 12, -1.2, z); }
    else { M.solto(gravura(28, 12, icone, 24), 0, 7, z); M.solto(logo(2.7, COR.claro), -w / 2 + 10.5, -5, z); M.solto(gravura(24, 4, (g) => texto(g, nome, 11.5, 1, 2.3, COR.medio, 500, 'right'), 24), w / 2 - 17.2, -5, z); }
    M.solto(led(0.5), w / 2 - 5.4, aletas ? 1.6 : 15.6, z + 0.02);
    M.em([0, 0, 0], () => bornes(M, nb, passo, -22.5, 1.4, 11, 9));
    for (const s of [-1, 1]) { M.add(bloco(2.4, 8, -1, 1.4, 0.8, 0.4), mat.fosco, s * (w / 2 + 0.6), 6, 6, 0, s * PI / 2, 0); } // os encaixes da emenda
    return deitar(M, { vista: { theta: 0.5, phi: 0.98 } });
  }
  // AVX-RGBW: o controlador e um trecho da fita que ele comanda.
  function rgbw() {
    const M = montador(), W = 78, P = 34, A = 16, C = ret(W, P, 4, 12);
    M.add(varre(C, [[4, 0], [0, 0, 1.4], [0, 9, 0.3], [0.5, 9], [0.5, 9.5], [0, 9.5, 0.3], [0, A, 1.2], [2.6, A, 0.2], [2.6, A - 0.6], [4, A - 0.6]], { inicio: true, fim: true }), mat.fosco);
    M.add(bloco(W - 6, P - 6, A - 0.6, A + 0.3, 1.8, 0.35), mat.liso);
    const z = A + 0.34, cores = ['#E5383B', '#3FBF6A', '#3E7BFA', '#F6EFE2'];
    M.solto(logo(3.2, COR.claro), -24, 4, z); M.solto(gravura(24, 5, (g) => texto(g, 'AVX-RGBW', -11.5, 1, 2.6, COR.medio, 500, 'left'), 24), -19.6, -5, z);
    M.solto(gravura(34, 10, (g) => cores.forEach((c, i) => { g.shadowColor = c; g.shadowBlur = 14; g.fillStyle = c; g.beginPath(); g.arc(-12 + i * 8, 0, 1.9, 0, TAU); g.fill(); }), 24), 17, 0, z);
    M.solto(led(0.5), 33, 11, z);
    M.em([0, 0, 0, 0, 0, PI / 2], () => bornes(M, 5, 5.4, -W / 2 - 8, 1.4, 11, 9)); M.em([0, 0, 0, 0, 0, -PI / 2], () => bornes(M, 2, 7.6, -W / 2 - 8, 1.4, 11, 9));
    // os fios e a fita, que sai pela esquerda e passa na frente
    const x0 = -W / 2 - 8, fios = [mat.rubro, mat.cobre, mat.borracha, mat.claro, mat.aco];
    faixa(5, 5.4).forEach((y, i) => { const f = -36 + (i - 2) * -1.6; M.add(tubo([[x0 + 4, y, 5.6], [x0 - 4, y, 5.6], [x0 - 14 + i * 2.2, y - 6, 5], [x0 - 13 + i * 2, -28, 2.4], [-52, f, 1.6], [-40, f, 1.2]], 0.85, 8), fios[i]); });
    M.add(bloco(112, 10, 0, 0.6, 0.6, 0.15), mat.claro, 14, -36, 0);
    const luzes = [];
    faixa(9, 12.4).forEach((x, i) => { M.add(bloco(5, 5, 0.6, 2.1, 0.5, 0.2), mat.leitoso, 14 + x, -36, 0); for (const y of [-3.4, 3.4]) M.add(bloco(2, 1.4, 0.6, 0.72, 0.2, 0.05), mat.cobre, 14 + x + 6.2, -36 + y, 0);
      const l = M.solto(gravura(17, 17, (g) => { const h = g.createRadialGradient(0, 0, 0, 0, 0, 8.4); h.addColorStop(0, '#fff'); h.addColorStop(0.2, 'rgba(255,255,255,.85)'); h.addColorStop(0.42, 'rgba(255,255,255,.2)'); h.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = h; g.fillRect(-9, -9, 18, 18); }, 6), 14 + x, -36, 2.2); luzes.push(l); });
    const cor = new THREE.Color(), agir = (s) => luzes.forEach((l, i) => { l.material.color.copy(cor.setHSL((0.98 + i * 0.075 + s * 0.05) % 1, 0.85, 0.6)); }); agir(0);
    return deitar(M, { vista: { theta: 0.42, phi: 0.92 }, agir });
  }
  // AVX-Pro-4: quatro canais, no trilho DIN.
  function din() {
    const M = montador(), W = 70, perfil = poligono([[-45, 0, 1.2], [-45, 44, 1.6], [-23, 44, 0.8], [-23, 58, 1.6], [23, 58, 1.6], [23, 44, 0.8], [45, 44, 1.6], [45, 0, 1.2], [17.5, 0, 0.5], [17.5, 5, 0.4], [-17.5, 5, 0.4], [-17.5, 0, 0.5]].reverse(), 1, 8);
    // o corpo é o perfil em degrau, extrudado na largura (perfil: y para x, z para y)
    M.em([0, 0, 0, 0, PI / 2, PI / 2], () => { M.add(varre(perfil, [[0.7, -W / 2], [0, -W / 2 + 0.7], [0, W / 2 - 0.7], [0.7, W / 2]], { inicio: true, fim: true }), mat.fosco); });
    for (const x of faixa(4, W / 4).slice(1)) M.add(bloco(0.4, 45, 58, 58.06, 0.1, 0.02), mat.fundo, x - W / 8, 0, 0);
    const f = ret(W - 6, 39, 2.4); M.add(varre(f, [[0, 57.6], [0, 59.4, 0.5], [0.8, 59.4]]), mat.borda); M.add(face(f, [], 59.4, 0.8), mat.vidro);
    M.solto(logo(4.6, COR.claro), -18, 11, 59.45); M.solto(gravura(30, 5, (g) => texto(g, 'AVX-Pro-4', 14, 1, 3, COR.medio, 500, 'right'), 20), 14, 11, 59.45);
    const luz = []; faixa(4, 14.5).forEach((x, i) => { M.solto(gravura(14, 16, (g) => { g.strokeStyle = 'rgba(182,178,170,.45)'; g.lineWidth = 0.35; g.beginPath(); g.roundRect(-5, -6.4, 10, 12.8, 1.4); g.stroke(); texto(g, String(i + 1), 0, 4.2, 4.2, COR.medio, 400); }, 20), x, -7, 59.44); const l = M.solto(led(0.75), x, -3.6, 59.47); luz.push(l); if (i) l.material.opacity = 0.22; });
    for (const s of [1, -1]) { // os bornes de cima e de baixo
      const xs = faixa(8, 8.2);
      M.em([0, s * 45, 30, -s * PI / 2, 0, 0], () => { const c = ret(W - 3, 20, 1); M.add(varre(c, [[0, -1], [0, 1.4, 0.4], [0.7, 1.4]]), mat.liso); vazada(M, c, xs.map((x) => em(ret(5.4, 6.4, 0.7, 5), x, 0)), 1.4, mat.liso, { recuo: 0.7, prof: 1.3, quina: 0.4, dentro: mat.fundo }); xs.forEach((x) => M.add(bloco(4.4, 1.1, 0.05, 0.9, 0.2, 0.1), mat.niquel, x, -s * 2.3, 0)); });
      xs.forEach((x, i) => fendido(M, x, s * 34, 44, 2.5, i * 0.8 + s));
    }
    // o trilho de 35 mm e a trava
    const tr = poligono([[-17.5, 0, 0.3], [-12.8, 0, 0.4], [-12.8, -6.4], [12.8, -6.4], [12.8, 0, 0.4], [17.5, 0, 0.3], [17.5, 1.1, 0.3], [11.7, 1.1], [11.7, -5.3, 0.4], [-11.7, -5.3, 0.4], [-11.7, 1.1], [-17.5, 1.1, 0.3]], 0, 6);
    M.em([0, 0, 1.2, 0, PI / 2, PI / 2], () => M.add(varre(tr, [[0.1, -60], [0, -59.8], [0, 59.8], [0.1, 60]], { inicio: true, fim: true }), mat.niquel));
    M.add(bloco(14, 12, -1.6, 2.2, 1, 0.5), mat.liso, 0, -48, 0); M.add(bloco(7, 2.4, -1.8, -1.5, 0.8, 0.1), mat.furo, 0, -49, 0);
    return { grupo: M.fechar(), vista: { theta: 0.62, phi: 1.2 } };
  }

  /* ---------- os sensores ---------- */
  function costas(M, z, d, alt = 4) { // os dois furos de encaixe na parede e a logo
    M.em([0, 0, z, 0, PI, 0], () => { for (const y of [-d, d]) { M.add(disco(3.6, 0, 0.15, 0.05, 10), mat.furo, 0, y, 0); M.add(bloco(3.4, 9, 0, 0.16, 1.7, 0.05), mat.furo, 0, y + 5, 0); } M.solto(logo(alt, COR.discreto), 0, 0, 0.1); });
  }
  function ht() { // temperatura e umidade: o visor atrás do vidro, o aro de metal e os respiros
    const M = montador(), C = ret(78, 78, 17, 22);
    M.add(varre(C, [[8, -2], [5, -2, 0.6], [5, 0], [1.4, 0, 1], [0, 4, 2], [0, 10.4, 0.4], [0.9, 10.4], [0.9, 11.2]], { inicio: true }), mat.fosco);
    M.add(varre(C, [[0.9, 11.2], [0, 11.2, 0.5], [0, 16, 0.6], [2, 16, 0.3], [2, 15]]), mat.escovado);
    const v = ret(73.4, 73.4, 14.7, 22); M.add(varre(v, [[0, 14.6], [0, 16.7, 0.7], [0.9, 16.7]]), mat.borda); M.add(face(v, [], 16.7, 0.9), mat.vidro);
    M.solto(gravura(62, 46, (g) => {
      const l = texto(g, '23,5', -27.5, 5, 24, COR.claro, 300, 'left'); texto(g, '°', -27.5 + l + 0.6, 5, 24, COR.claro, 300, 'left');
      g.fillStyle = COR.avx; g.fillRect(-26, 10.4, 8, 0.7);
      g.strokeStyle = COR.medio; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-23.6, 14.6); g.bezierCurveTo(-28.4, 20, -25.6, 22, -23.6, 22); g.bezierCurveTo(-21.6, 22, -18.8, 20, -23.6, 14.6); g.stroke();
      texto(g, '52%', -17.4, 21.4, 7.6, COR.medio, 400, 'left');
    }, 18), 0, 6, 16.74);
    M.solto(logo(3.4, COR.medio), 0, -28.6, 16.74);
    for (const s of [0, PI]) for (const x of faixa(9, 4)) M.em([0, 0, 0, 0, 0, s], () => { M.add(bloco(1.6, 3.6, 38.7, 39.04, 0.75, 0.05), mat.furo, x, 0, 7.2, PI / 2, 0, 0); }); // os respiros, em cima e embaixo
    M.em([0, 0, -2, 0, PI, 0], () => { M.add(varre(circ(13, 14), [[-1, 0], [-1, 0.5, 0.3], [0, 0.5, 0.3], [0, 0]]), mat.liso); for (const y of [-23, 23]) M.add(bloco(4, 9, 0, 0.15, 2, 0.05), mat.furo, 0, y, 0); M.solto(logo(3.4, COR.discreto), 0, 0, 0.1); });
    return { grupo: M.fechar(), vista: { theta: 0.5, phi: 1.32 } };
  }
  function rm() { // o controle por infravermelho: a cinta fumê deixa ver os emissores
    const M = montador(), C = circ(46, 30);
    M.add(varre(C, [[9, 0], [5, 0, 0.8], [2, 3.4, 4], [0, 9, 1.4], [0, 11, 0.5], [1.2, 11]], { inicio: true }), mat.fosco);
    M.add(varre(C, [[1.4, 11], [1.4, 23], [2, 23]]), mat.fume);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + 0.13; M.em([0, 0, 17, 0, 0, a], () => M.add(new THREE.SphereGeometry(2.3, 20, 12), i % 3 ? mat.fume : mat.rubro, 43.4, 0, 0)); }
    M.add(varre(C, [[1.4, 23], [0, 23, 0.5], [0, 27.6, 1], [3, 27.6, 0.4], [3, 26.8]]), mat.escovado);
    const v = circ(42.6, 30); M.add(varre(v, [[0, 26.6], [0, 28.2, 0.6], [0.9, 28.2]]), mat.borda); M.add(face(v, [], 28.2, 0.9), mat.vidro);
    M.solto(logo(5.4, COR.claro), 0, 0, 28.25);
    const ondas = M.solto(gravura(40, 22, (g) => { g.strokeStyle = COR.medio; g.lineWidth = 0.7; for (let i = 0; i < 3; i++) { g.globalAlpha = 0.95 - i * 0.28; g.beginPath(); g.arc(0, 7, 4 + i * 3.6, -PI * 0.78, -PI * 0.22); g.stroke(); } g.globalAlpha = 1; g.fillStyle = COR.avx; g.beginPath(); g.arc(0, 7, 1.1, 0, TAU); g.fill(); }, 14), 0, 20, 28.25);
    M.add(varre(circ(38, 24), [[0, -0.8], [0, 0]]), mat.borracha); M.add(face(circ(38, 24), [], -0.8, 0, -1), mat.borracha);
    return deitar(M, { vista: { theta: 0.4, phi: 1.02 }, agir: (s) => { ondas.material.opacity = 0.65 + 0.35 * Math.cos(s * 2.4); } });
  }
  function flood() { // o sensor de inundação: os contatos dourados na borda, rente ao piso, e a água que ele sente
    const M = montador(), C = circ(43, 30);
    M.add(varre(C, [[6, 1.6], [2.4, 1.6, 0.8], [0, 5, 2], [0, 10.4, 0.4], [0.8, 10.4], [0.8, 11.2], [0, 11.2, 0.4], [0, 16, 3], [6, 18.6, 1]], { inicio: true }), mat.fosco);
    const v = circ(36, 30); M.add(varre(circ(37.4, 30), [[0, 17], [0, 18.9, 0.5], [1.4, 18.9, 0.2], [1.4, 18]]), mat.escovado); M.add(varre(v, [[0, 17.6], [0, 19.2, 0.5], [0.8, 19.2]]), mat.borda); M.add(face(v, [], 19.2, 0.8), mat.vidro);
    M.solto(gravura(20, 24, (g) => { g.strokeStyle = COR.claro; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, -9); g.bezierCurveTo(-10, 1.5, -6.6, 8, 0, 8); g.bezierCurveTo(6.6, 8, 10, 1.5, 0, -9); g.stroke(); g.strokeStyle = COR.avx; g.beginPath(); g.arc(0, 2.4, 3, PI * 0.15, PI * 0.6); g.stroke(); }, 16), 0, 7, 19.25);
    M.solto(logo(4.2, COR.claro), 0, -15, 19.25);
    for (let i = 0; i < 3; i++) { const a = -PI / 2 + i * TAU / 3; M.em([0, 0, 0, 0, 0, a], () => { for (const y of [-6, 6]) { M.add(bloco(7, 4.4, 0, 9.4, 1.2, 0.6), mat.fosco, 42, y, 0); M.add(varre(circ(1.7, 10), [[0.4, 0], [0, 0.3, 0.2], [0, 6]], { inicio: true }), mat.dourado, 43.6, y, 0); } }); }
    // a água no piso
    const agua = new THREE.MeshPhysicalMaterial({ color: 0x05080a, roughness: 0.02, clearcoat: 1, ior: 1.6, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); // só o brilho: a água é clara
    for (const [x, y, r, k] of [[27, -52, 8.5, 0.42], [40, -36, 4.4, 0.5], [12, -58, 3.4, 0.55], [52, -52, 2.4, 0.6]]) { const g = new THREE.SphereGeometry(r, 36, 14, 0, TAU, 0, PI / 2).scale(1, k, 0.86).rotateX(PI / 2); M.add(g, agua, x, y, 0); }
    return deitar(M, { vista: { theta: 0.35, phi: 1.0 } });
  }
  function smoke() { // o detector de fumaça: a base, a câmara com a grelha em volta e o botão de teste
    const M = montador(), C = circ(58, 36);
    M.add(varre(C, [[10, 0], [0, 0, 0.8], [0, 9, 1.6], [3, 10.6, 0.5], [7, 10.6]], { inicio: true }), mat.fosco);
    M.add(varre(circ(50, 36), [[0, 10.6], [0, 24]]), mat.furo); // o escuro da câmara
    for (let i = 0; i < 60; i++) M.em([0, 0, 0, 0, 0, i * TAU / 60], () => M.add(bloco(5.4, 1.5, 10, 24.4, 0.5, 0.3, 3), mat.liso, 52.4, 0, 0));
    M.add(varre(circ(55.4, 36), [[0, 16.6], [0, 17.7, 0.2], [2, 17.7, 0.2], [2, 16.6]]), mat.liso);
    M.add(varre(C, [[6, 23.4], [1.4, 23.4, 0.8], [1.4, 26, 1.4], [7, 32, 14], [26, 38, 20], [32.6, 38.2, 0.6], [32.6, 36.8]]), mat.fosco);
    M.add(varre(circ(25, 30), [[0, 36.8], [0, 38.6, 0.5], [1.7, 38.6, 0.3], [1.7, 37.6]]), mat.escovado); // o botão
    M.add(varre(circ(22.8, 30), [[0, 37], [0, 38.9, 0.6], [0.8, 38.9]]), mat.borda); M.add(face(circ(22.8, 30), [], 38.9, 0.8), mat.vidro);
    M.solto(logo(5, COR.claro), 0, 0, 38.95); const l = M.solto(led(0.9), 0, 11.5, 38.95);
    return deitar(M, { vista: { theta: 0.4, phi: 1.02 }, agir: (s) => { l.material.opacity = 0.45 + 0.55 * suave(Math.cos(s * 1.8) * 0.5 + 0.5); } });
  }
  function doorWindow() { // as duas peças: o sensor no batente e o ímã na folha, com a marca de alinhamento
    const M = montador(), I = montador();
    const peca = (N, w, h, d, r) => {
      const C = ret(w, h, r, 14);
      N.add(bloco(w - 2, h - 2, -0.8, 0, r - 1, 0.1), mat.borracha);
      N.add(varre(C, [[2, 0], [0, 0, 0.3], [0, 2.6, 0.2], [0.5, 2.6], [0.5, 3.1], [0, 3.1, 0.2], [0, d - 1.6, 0.4], [0.9, d - 1.6]], { inicio: true }), mat.fosco);
      const v = ret(w - 1.8, h - 1.8, r - 0.9, 14); N.add(varre(v, [[0, d - 1.7], [0, d, 0.8], [1, d]]), mat.borda); N.add(face(v, [], d, 1), mat.vidro);
    };
    peca(M, 26, 78, 15, 7); peca(I, 13, 46, 13, 5);
    const seta = (s) => gravura(5, 5, (g) => { g.fillStyle = COR.medio; g.beginPath(); g.moveTo(1.3 * s, 0); g.lineTo(-1 * s, -1.3); g.lineTo(-1 * s, 1.3); g.fill(); }, 30);
    M.solto(seta(1), 9.4, 0, 15.04); I.solto(seta(-1), -3.6, 0, 13.04);
    M.solto(logo(3.1, COR.claro), 0, -29, 15.04); const l = M.solto(led(0.75), 0, 31, 15.05);
    M.solto(logo(3.1, COR.discreto), 0, 0, -0.84, 0, PI, 0);
    M.add(bloco(9, 1.3, 38.8, 39.06, 0.5, 0.05), mat.furo, 0, 0, 8.4, PI / 2, 0, 0);
    const ima = I.fechar(); M.solto(ima, 23.6, 0, 0); const g = M.fechar();
    return { grupo: g, vista: { theta: 0.5, phi: 1.34 }, mexe: true, agir: (s) => { const c = s % 7, a = suave((c - 1.2) / 1.1) - suave((c - 5) / 1.1); ima.position.x = 23.6 + 13 * a; l.material.opacity = 0.25 + 0.75 * (s < 0.01 ? 1 : Math.max(a, 1 - suave(c / 0.8), suave((c - 6.3) / 0.7))); } };
  }
  function gas() { // o detector de gás: a grelha furada sobre o sensor, o vidro com a chama e o aro de metal
    const M = montador(), C = ret(84, 122, 18, 20);
    M.add(varre(C, [[7, -2], [4, -2, 0.5], [4, 0], [1, 0, 0.8], [0, 5, 2], [0, 22, 0.4], [0.8, 22], [0.8, 22.8]], { inicio: true }), mat.fosco);
    M.add(varre(C, [[0.8, 22.8], [0, 22.8, 0.5], [0, 27, 0.8], [2, 27, 0.3], [2, 26]]), mat.escovado);
    const F = ret(79.4, 117.4, 15.7, 20), boca = em(circ(25, 30), 0, -20);
    M.add(varre(F, [[0, 25.6], [0, 27.7, 0.7], [0.9, 27.7]]), mat.borda); M.add(face(F, [(i) => boca(i - 0.6)], 27.7, 0.9), mat.vidro); M.add(furo(boca, 27.7, 25, 0.4, false), mat.borda);
    const furos = [circ(1.7, 6)]; for (const [n, r] of [[6, 5.6], [12, 11.2], [18, 16.8], [24, 21.4]]) for (let i = 0; i < n; i++) { const a = i * TAU / n + r; furos.push(em(circ(r > 20 ? 1.3 : 1.7, 5), r * Math.cos(a), r * Math.sin(a))); }
    M.em([0, -20, 0], () => vazada(M, circ(24.9, 30), furos, 25.6, mat.escuro, { prof: 2.4, quina: 0.25 }));
    M.solto(gravura(24, 28, (g) => { g.strokeStyle = COR.claro; g.lineWidth = 0.95; g.beginPath(); g.moveTo(0.6, -11); g.bezierCurveTo(1.6, -5, 8, -2.4, 8, 3.4); g.bezierCurveTo(8, 8.4, 4.4, 11, 0, 11); g.bezierCurveTo(-4.4, 11, -8, 8.4, -8, 3.6); g.bezierCurveTo(-8, 0.4, -6, -1.6, -5, -4); g.bezierCurveTo(-4, -1.6, -2.6, -1.4, -2, -1.6); g.bezierCurveTo(-0.4, -3.6, -1.4, -7.6, 0.6, -11); g.stroke(); g.strokeStyle = COR.avx; g.beginPath(); g.arc(0, 5, 3.2, PI * 0.1, PI * 0.9); g.stroke(); }, 14), 0, 32, 27.74);
    M.solto(logo(3.8, COR.claro), 0, -51.6, 27.74); const l = M.solto(led(0.85), 28, 47, 27.75);
    costas(M, -2, 36);
    return { grupo: M.fechar(), vista: { theta: 0.5, phi: 1.34 }, agir: (s) => { l.material.opacity = 0.6 + 0.4 * Math.cos(s * 1.8); } };
  }
  function mmwave() { // o radar de presença: a janela lisa, o aro de metal e o pé articulado
    const M = montador(), T = montador(), C = circ(36, 34);
    // o corpo, de costas arredondadas, com a frente em lente suave
    T.add(varre(C, [[24, -13], [15, -13, 1], [3, -8, 16], [0, 4, 6], [0, 7, 0.4], [0.8, 7], [0.8, 7.7]], { inicio: true }), mat.fosco);
    T.add(varre(C, [[0.8, 7.7], [0, 7.7, 0.5], [0, 12, 0.9], [2, 12, 0.4], [2, 10.6]]), mat.escovado);
    T.add(varre(circ(33.8, 34), [[0, 10.6], [0, 12.4, 0.8], [6, 13.7, 30], [16, 14.8, 60], [28, 15.2, 60], [33, 15.25]], { fim: true }), mat.vidro);
    T.solto(logo(3.6, COR.claro), 0, -19.5, 15.0, 0.02, 0, 0); T.solto(led(0.8), 0, 24, 14.5, -0.12, 0, 0);
    const ondas = [6, 11, 16].map((r, i) => { const o = T.solto(gravura(36, 36, (g) => { g.strokeStyle = COR.claro; g.lineWidth = 0.5; for (const a of [-PI / 4, PI * 3 / 4]) { g.beginPath(); g.arc(0, 0, r, a, a + PI / 2); g.stroke(); } if (!i) { g.fillStyle = COR.avx; g.beginPath(); g.arc(0, 0, 1.5, 0, TAU); g.fill(); } }, 20), 0, 1, 15.35 + i * 0.01); o.material.opacity = 0.85 - i * 0.25; return o; });
    T.em([0, 0, -13, 0, PI, 0], () => { T.add(disco(9, 0, 1.4, 0.5, 16), mat.escuro); });
    const corpo = T.fechar(); corpo.rotation.x = -0.16; M.solto(corpo, 0, 57, 0).rotation.x = -0.16;
    M.em([0, 57, 0, -0.16, 0, 0], () => { M.add(new THREE.SphereGeometry(6.6, 32, 20), mat.escovado, 0, -2, -19); });
    // a haste e a base
    M.add(tubo([[0, 54, -22], [0, 46, -25], [0, 30, -22], [0, 12, -12], [0, 3, -8]], 3, 18), mat.escuro);
    M.em([0, 0, -6, -PI / 2, 0, 0], () => { M.add(varre(circ(25, 30), [[3, -1], [1, -1, 0.3], [1, 0], [0, 0, 0.6], [0, 4, 1.6], [16, 6, 4], [21, 7, 1]], { inicio: true, fim: true }), mat.fosco); M.add(varre(circ(25.02, 30), [[0, 1], [-0.25, 1.4, 0.1], [-0.25, 2.2, 0.1], [0, 2.6]]), mat.escovado); });
    return { grupo: M.fechar(), vista: { theta: 0.5, phi: 1.32 }, agir: (s) => ondas.forEach((o, i) => { const f = ((s * 0.55 - i * 0.16) % 1 + 1) % 1; o.material.opacity = i ? (0.85 - i * 0.25) * (s < 0.01 ? 1 : 0.25 + 0.75 * Math.pow(Math.cos(PI * f), 2)) : 0.85; }) };
  }
  function motion() { // o infravermelho: a lente em gomos, com os sulcos de Fresnel, no corpo curvo
    const M = montador(), C = ret(62, 96, 20, 22);
    M.add(varre(C, [[8, -2], [5, -2, 0.5], [5, 0], [2, 0, 1.4], [0, 8, 5], [0, 24, 0.4], [0.8, 24], [0.8, 24.8]], { inicio: true }), mat.fosco);
    M.add(varre(C, [[0.8, 24.8], [0, 24.8, 0.5], [0, 29, 0.8], [2, 29, 0.3], [2, 28]]), mat.escovado);
    const F = ret(57.4, 91.4, 17.7, 22), boca = em(circ(22.6, 30), 0, 13);
    M.add(varre(F, [[0, 27.6], [0, 29.7, 0.7], [0.9, 29.7]]), mat.borda); M.add(face(F, [(i) => boca(i - 0.6)], 29.7, 0.9), mat.vidro); M.add(furo(boca, 29.7, 26, 0.4, false), mat.borda);
    // a lente: anéis de gomos planos, cada um com a quina marcada
    const R = 23, aneis = [0, 0.3, 0.62, 0.94, 1.27], gomos = [6, 12, 18, 30], cz = 28.6, pos = [], nor = [], uv = [], p = (a, b) => [R * Math.sin(a) * Math.cos(b), R * Math.sin(a) * Math.sin(b), R * Math.cos(a) * 0.58];
    const quad = (a, b, c, d) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n); for (const q of [a, b, c, a, c, d]) { pos.push(...q); nor.push(n[0] / l, n[1] / l, n[2] / l); uv.push(q[0], q[1]); } };
    for (let k = 0; k < 4; k++) for (let i = 0; i < gomos[k]; i++) { const b0 = i * TAU / gomos[k] + k * 0.17, b1 = b0 + TAU / gomos[k], bm = (b0 + b1) / 2, fa = 0.035, m = (b1 - b0) * 0.04, c = [p(aneis[k] + fa * (k ? 1 : 0), b0 + m), p(aneis[k + 1] - fa, b0 + m), p(aneis[k + 1] - fa, b1 - m), p(aneis[k] + fa * (k ? 1 : 0), b1 - m)]; quad(...c); }
    const lente = new THREE.BufferGeometry(); lente.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lente.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); lente.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    M.add(lente, mat.leitoso, 0, 13, cz); M.add(new THREE.SphereGeometry(R - 0.5, 48, 20, 0, TAU, 0, 1.5).rotateX(PI / 2).scale(1, 1, 0.58), mat.claro, 0, 13, cz);
    const l = M.solto(led(0.85), 0, -19, 29.75); M.solto(logo(3.8, COR.claro), 0, -33, 29.74);
    costas(M, -2, 26);
    return { grupo: M.fechar(), vista: { theta: 0.55, phi: 1.34 }, agir: (s) => { l.material.opacity = 0.5 + 0.5 * Math.cos(s * 2.2); } };
  }
  function siren() { // a sirene: a corneta em anéis e a cinta de luz vermelha
    const M = montador(), C = ret(116, 116, 30, 26);
    M.add(varre(C, [[10, -2], [6, -2, 0.6], [6, 0], [2, 0, 1.4], [0, 8, 5], [0, 19, 0.4], [1.2, 19]], { inicio: true }), mat.fosco);
    const cinta = mat.rubro.clone(); M.add(varre(C, [[1.2, 19], [1.2, 27], [2, 27]]), cinta);
    M.add(varre(C, [[1.4, 27], [0, 27, 0.5], [0, 34, 3.4], [6, 36.6, 2], [9, 36.6]]), mat.fosco);
    const boca = circ(39, 34); M.add(face(C, [boca], 36.6, 9), mat.fosco);
    M.add(varre(boca, [[-0.01, 36.6], [-0.01, 37.6, 0.5], [2.4, 37.6, 0.8], [3.4, 30], [6, 24]]), mat.escuro);
    M.add(face(circ(36, 30), [], 23), mat.furo);
    for (const [r, z] of [[31, 32.5], [24.6, 33.4], [18.2, 34.2]]) M.add(varre(circ(r, 30), [[1.2, z - 8], [0, z - 1, 0.6], [0.6, z, 0.5], [2.6, z, 0.6], [4, z - 8]]), mat.liso); // as lamelas
    for (let i = 0; i < 3; i++) M.em([0, 0, 0, 0, 0, i * TAU / 3 + PI / 2], () => M.add(bloco(24, 2, 24, 31, 0.5, 0.4), mat.liso, 24, 0, 0));
    M.add(varre(circ(12.4, 26), [[0, 26], [0, 35.6, 0.8], [1.6, 35.6, 0.4], [1.6, 34.8]]), mat.escovado); M.add(varre(circ(10.6, 26), [[0, 34], [0, 36.1, 0.6], [0.8, 36.1]], { fim: true }), mat.vidro); M.solto(led(1.1), 0, 0, 36.15);
    M.solto(logo(4.4, COR.claro), 0, -47.6, 36.65); costas(M, -2, 34, 5);
    return { grupo: M.fechar(), vista: { theta: 0.5, phi: 1.32 }, agir: (s) => { cinta.emissiveIntensity = 0.35 + 0.75 * suave(0.5 - 0.5 * Math.cos(s * 1.5)); } };
  }

  /* ---------- AVX-Suporte Retrátil (o mecanismo retrátil de teto, DEC-236, DEC-240 e DEC-247) ----------
     Em escala: z = 0 é o forro; o compartimento fica acima e a câmera desce. O compartimento tem 130 mm de diâmetro
     livre por 125 mm de altura (o corpo, de 134 mm, passa no furo de 135 a 140 mm); o aro cobre o furo, e a tampa fica
     rente a ele. A câmera é a domo do instalador (até 111 mm por 110 mm), desenhada só para mostrar o mecanismo aberto:
     o produto é só o mecanismo (DEC-235). O curso é de 130 mm. */
  function suporteRetratil() {
    const M = montador(), C = circ(67, 40);
    M.add(varre(circ(85, 44), [[0, 0], [0, 1.4, 0.7], [2, 3, 0.7], [20.5, 3, 0.7], [22, 1.5, 0.7], [22, 0]]), mat.claro, 0, 0, 0, PI, 0, 0); // o aro, virado para baixo
    M.add(varre(C, [[0, 0], [0, 127, 0.8], [2, 127]]), mat.anodizado); M.add(varre(C, [[2, 127], [2, 0], [0, 0]]), mat.fundo);
    M.add(varre(C, [[0, 14], [-1.4, 14.6, 0.4], [-1.4, 17.4, 0.4], [0, 18]]), mat.fosco); M.add(varre(C, [[0, 108], [-1.4, 108.6, 0.4], [-1.4, 111.4, 0.4], [0, 112]]), mat.fosco);
    for (let i = 0; i < 12; i++) M.em([0, 0, 0, 0, 0, i * TAU / 12 + 0.26], () => M.add(bloco(2.4, 3.4, 18, 108, 0.8, 0.5, 4), mat.fosco, 67.4, 0, 0)); // as nervuras
    M.add(varre(C, [[12, 125], [-2, 125, 0.6], [-2, 130, 1.2], [6, 130]], { inicio: true, fim: true }), mat.fosco);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.5; parafuso(M, 60 * Math.cos(a), 60 * Math.sin(a), 130, 2.6, a); }
    // o acionamento: a caixa de redução, o motor e o cabo
    M.add(bloco(54, 40, 130, 146, 5, 1.2), mat.liso); M.em([-10, 0, 157, 0, PI / 2, 0], () => { M.add(varre(circ(11, 20), [[2, -24], [0, -24, 1], [0, 22, 1], [4, 22]], { inicio: true, fim: true }), mat.escovado); M.add(disco(5, 22, 25, 0.6, 12), mat.aco); });
    M.add(bloco(14, 30, 130, 160, 3, 1), mat.fosco, 19, 0, 0); M.add(tubo([[24, 0, 150], [38, 0, 151], [52, 6, 146], [66, 12, 148], [80, 14, 154]], 2.6, 14), mat.borracha); M.solto(led(1.2), 26.1, 8, 154, 0, PI / 2, 0);
    // os grampos de mola que prendem no forro
    for (const s of [0, PI]) M.em([0, 0, 0, 0, 0, s], () => { M.add(bloco(5, 16, 22, 40, 1.2, 0.6), mat.fosco, 69.6, 0, 0); M.add(tubo([[71, -5, 32], [80, -5, 26], [96, -5, 12], [99, 0, 10], [96, 5, 12], [80, 5, 26], [71, 5, 32]], 1.1, 10), mat.niquel); });
    // a tampa aberta, na dobradiça da borda
    M.em([61.5, 0, -2.4, 0, PI / 2, 0], () => { M.add(varre(circ(60, 40), [[3, -3], [0, -3, 0.6], [0, 0, 0.7], [2, 0]], { inicio: true, fim: true }), mat.claro, 60, 0, 0); M.add(varre(circ(50, 36), [[3, -3], [3, -4.4], [0, -4.4], [0, -3]]), mat.fosco, 60, 0, 0); });
    M.em([61.5, 0, -1.4, PI / 2, 0, 0], () => { for (const z of [-14, 0, 14]) M.add(disco(2.4, z - 5, z + 5, 0.5, 10), mat.aco); });
    // as guias, o fuso e a plataforma, 130 mm abaixo da posição recolhida
    const zc = -10; for (const a of [PI / 2, PI * 7 / 6, PI * 11 / 6]) M.add(disco(2.6, zc, 126, 0.3, 10), mat.niquel, 38 * Math.cos(a), 38 * Math.sin(a), 0);
    const f = []; for (let i = 0; i < 44; i++) f.push([0, zc + i * 3.05], [0.8, zc + i * 3.05 + 1.5]); M.add(varre(circ(4.4, 10), f), mat.aco);
    M.add(bloco(112, 112, zc - 5, zc, 56, 1), mat.escuro); for (const a of [PI / 2, PI * 7 / 6, PI * 11 / 6]) M.add(disco(5.4, zc, zc + 5, 0.8, 12), mat.dourado, 38 * Math.cos(a), 38 * Math.sin(a), 0);
    // a domo do instalador, só para mostrar o mecanismo aberto
    M.em([0, 0, zc - 5, PI, 0, 0], () => {
      const D = circ(55.5, 40); M.add(varre(D, [[3, 0], [0.6, 0, 0.5], [0.6, 1.4], [0, 1.4, 0.6], [0, 30, 1], [1, 30, 0.3], [1, 31], [0, 31, 0.6], [0, 44, 5], [7.5, 50, 3], [10, 50, 0.4], [10, 48]], { inicio: true }), mat.claro);
      const d = new THREE.SphereGeometry(45.4, 64, 32, 0, TAU, 0, PI / 2).rotateX(PI / 2); M.add(d, mat.vidro, 0, 0, 49);
      M.em([0, 0, 49, -0.62, 0.25, 0], () => { M.add(varre(circ(11, 20), [[3, 44], [0, 44, 0.6], [0, 47.2, 0.6], [1.8, 47.2, 0.3], [1.8, 45.9]]), mat.escuro); M.add(varre(circ(9, 20), [[0, 45], [0, 46.4, 0.4], [3, 47, 4], [8, 47.3]], { fim: true }), mat.vidro); });
    });
    M.solto(logo(6.4, COR.escuro), 0, -74, -3.06, PI, 0, 0);
    return deitar(M, { teto: true, vista: { theta: 0.1, phi: 1.86 } });
  }

  /* ---------- o catálogo: cada aparelho da lista aponta para a sua família ---------- */
  const modulos = {
    'avx-plus-1': { bornes: 4, nome: 'AVX-Plus-1', icone: ICONES.canais(1) },
    'avx-plus-2': { bornes: 6, nome: 'AVX-Plus-2', icone: ICONES.canais(2), w: 50 },
    'avx-dimmer': { bornes: 4, nome: 'AVX-Dimmer', icone: ICONES.dimmer, aletas: true, w: 46 },
    'avx-2pm': { bornes: 5, nome: 'AVX-2PM', icone: ICONES.persiana, w: 48 },
  };
  const familias = {
    'avx-pro-server': central, 'avx-touchpad': (p) => touchpad(p.teclas), 'avx-placa': (p) => placa(p.encaixes), 'avx-painel': painelVidro,
    'avx-ht': ht, 'avx-curtain': curtain, 'avx-ip': ip, 'avx-mmwave': mmwave, 'avx-suporte-retratil': suporteRetratil,
    'avx-modulo': (p) => modulo(modulos[p.modulo]), 'avx-rgbw': rgbw, 'avx-din': din, 'avx-rm': rm, 'avx-flood': flood, 'avx-smoke': smoke,
    'avx-door': doorWindow, 'avx-gas': gas, 'avx-motion': motion, 'avx-siren': siren,
  };
  function criar(familia, params = {}) {
    const f = familias[familia];
    if (!f) throw new Error('Família sem modelo: ' + familia);
    return f(params);
  }
  return { criar, materiais: mat };
}

/* Cada aparelho do simulador (o data-id da lista do catalogo.html) aponta para a sua família, com a variação certa:
   o AVX-Touchpad 1 a 4, o AVX-Socket & Touch 1 e 2 e o AVX-Plus-1 e 2 são um modelo só (simulador.md, item 1). */
export const APARELHOS = {
  'avx-pro-server': { familia: 'avx-pro-server', nome: 'AVX-Pro-Server' },
  'avx-rgbw': { familia: 'avx-rgbw', nome: 'AVX-RGBW' },
  'avx-touchpad-1': { familia: 'avx-touchpad', params: { teclas: 1 }, nome: 'AVX-Touchpad 1' },
  'avx-touchpad-2': { familia: 'avx-touchpad', params: { teclas: 2 }, nome: 'AVX-Touchpad 2' },
  'avx-touchpad-3': { familia: 'avx-touchpad', params: { teclas: 3 }, nome: 'AVX-Touchpad 3' },
  'avx-touchpad-4': { familia: 'avx-touchpad', params: { teclas: 4 }, nome: 'AVX-Touchpad 4' },
  'avx-dimmer': { familia: 'avx-modulo', params: { modulo: 'avx-dimmer' }, nome: 'AVX-Dimmer' },
  'avx-plus-1': { familia: 'avx-modulo', params: { modulo: 'avx-plus-1' }, nome: 'AVX-Plus-1' },
  'avx-plus-2': { familia: 'avx-modulo', params: { modulo: 'avx-plus-2' }, nome: 'AVX-Plus-2' },
  'avx-pro-4': { familia: 'avx-din', nome: 'AVX-Pro-4' },
  'avx-socket-touchpad-1': { familia: 'avx-placa', params: { encaixes: ['tecla', 'tomada'] }, nome: 'AVX-Socket & Touch 1' },
  'avx-socket-touchpad-2': { familia: 'avx-placa', params: { encaixes: ['tecla', 'tecla', 'tomada'] }, nome: 'AVX-Socket & Touch 2' },
  'avx-socket-1': { familia: 'avx-placa', params: { encaixes: ['tomada'] }, nome: 'AVX-Socket 1' },
  'avx-socket-2': { familia: 'avx-placa', params: { encaixes: ['tomada', 'tomada'] }, nome: 'AVX-Socket 2' },
  'avx-socket-3': { familia: 'avx-placa', params: { encaixes: ['tomada', 'tomada', 'tomada'] }, nome: 'AVX-Socket 3' },
  'avx-dual-usb-a': { familia: 'avx-placa', params: { encaixes: ['usbA2'] }, nome: 'AVX-Dual USB-A' },
  'avx-usb-a-c': { familia: 'avx-placa', params: { encaixes: ['usbAC'] }, nome: 'AVX-USB-A/C' },
  'avx-ethernet': { familia: 'avx-placa', params: { encaixes: ['rj45'] }, nome: 'AVX-Ethernet' },
  'avx-tv-cabo': { familia: 'avx-placa', params: { encaixes: ['coax'] }, nome: 'AVX-TV Cabo' },
  'avx-painel-vidro': { familia: 'avx-painel', nome: 'AVX-Painel de Vidro' },
  'avx-empty-cover': { familia: 'avx-placa', params: { encaixes: ['cego'] }, nome: 'AVX-Empty Cover' },
  'avx-ht': { familia: 'avx-ht', nome: 'AVX-H&T' },
  'avx-rm': { familia: 'avx-rm', nome: 'AVX-RM' },
  'avx-2pm': { familia: 'avx-modulo', params: { modulo: 'avx-2pm' }, nome: 'AVX-2PM' },
  'avx-curtain': { familia: 'avx-curtain', nome: 'AVX-Curtain' },
  'avx-ip': { familia: 'avx-ip', nome: 'AVX-IP' },
  'avx-door': { familia: 'avx-door', nome: 'AVX-Door Window' },
  'avx-flood': { familia: 'avx-flood', nome: 'AVX-Flood' },
  'avx-gas': { familia: 'avx-gas', nome: 'AVX-GasGLP' },
  'avx-mmwave': { familia: 'avx-mmwave', nome: 'AVX-MMWave' },
  'avx-motion': { familia: 'avx-motion', nome: 'AVX-Motion' },
  'avx-siren': { familia: 'avx-siren', nome: 'AVX-Siren' },
  'avx-smoke': { familia: 'avx-smoke', nome: 'AVX-Smoke' },
  'avx-suporte-retratil': { familia: 'avx-suporte-retratil', nome: 'AVX-Suporte Retrátil' },
};
