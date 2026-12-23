/* Os modelos 3D da AVX feitos em código, um por aparelho (DEC-253, que refez em branco os da DEC-248).
   Para quem: o motor do 3D do site (assets/3d/motor.js) e o gerador das imagens (scripts/3d_imagens.mjs).
   Medidas em milímetros, na proporção de cada tipo de aparelho (a tomada segue a geometria da NBR 14136: furos a 19 mm e
   o terra 3 mm fora da linha), com o desenho da linha AVX: corpo branco fosco, canto contínuo, uma junta fina, pouco
   detalhe e o ponto Vermelho AVX. É desenho, nunca foto; o modelo e as medidas de cada casa se definem no projeto
   (DEC-193). As formas e os materiais: kit.js.

   Uso: const M = criarModelos(THREE); const m = M.criar('avx-touchpad', { teclas: 3 });
   m.grupo é o Object3D; m.vista, o ângulo de vitrine; m.explodir(p) (só a central) separa as peças (0 montada, 1 separada);
   m.agir(s), onde existe, mostra o que o aparelho faz no segundo s (em 0, é a imagem fixa); m.mexe diz que a forma muda. */
import { criarKit } from './kit.js';

export function criarModelos(THREE) {
  const K = criarKit(THREE);
  const { TAU, poligono, ret, cont, circ, em, varre, seixo, arco, face, bloco, disco, furo, tubo, mat, COR, gravura, texto, desenharLogo, logo, led, montador } = K;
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
    M.add(disco(r * 1.2, z - 0.2, z + 0.06, 0.05, 8), mat.junta, x, y, 0);
    M.add(disco(r, z - 0.2, z + 0.45, 0.2, 8), mat.niquel, x, y, 0);
    M.add(face(ret(r * 1.7, r * 0.32), [], z + 0.48), mat.fundo, x, y, 0, 0, 0, giro);
  }
  // Uma face plana com aberturas de verdade: a parede de cada uma e o escuro lá dentro.
  function vazada(M, contorno, furos, z, material, { prof = 3, quina = 0.3, dentro = material, fundo = mat.furo, recuo = 0 } = {}) {
    M.add(face(contorno, furos.map((f) => { const g = (i) => f(i - quina * 1.5); g.concavo = f.concavo; return g; }), z, recuo), material);
    for (const f of furos) { M.add(furo(f, z, z - prof, quina, false), dentro); if (fundo) M.add(face(f, [], z - prof), fundo); }
  }
  // A junta fina entre duas peças: o recuo da emenda e a sombra dentro dele (entra no perfil do corpo, na altura z).
  const emenda = (z, r = 0.45, a = 0.55) => [[0, z, 0.18], [r, z], [r, z + a], [0, z + a, 0.18]];
  const sombraDaJunta = (M, c, z, r = 0.4, a = 0.55) => M.add(varre(c, [[r, z - 0.05], [r, z + a + 0.05]]), mat.junta);
  // A fileira de bornes na frente de um módulo: as entradas do fio e os parafusos em cima. z é a altura.
  function bornes(M, n, passo, y, z0, alt, prof = 9) {
    const w = n * passo + 1.6, xs = faixa(n, passo), furos = xs.map((x) => em(ret(passo * 0.6, alt * 0.46, 0.8, 5), x, -alt * 0.12));
    M.em([0, y, z0 + alt / 2, ...FRENTE], () => {
      M.add(varre(ret(w, alt, 1), [[2, -prof], [0, -prof, 0.3], [0, 0, 0.5], [0.8, 0]], { inicio: true }), mat.perola);
      vazada(M, ret(w, alt, 1), furos, 0, mat.perola, { prof: 5, quina: 0.35, dentro: mat.junta, recuo: 0.8 });
      xs.forEach((x) => { M.add(bloco(passo * 0.54, alt * 0.12, -4.6, -1.2, 0.2, 0.15), mat.niquel, x, -alt * 0.12 - alt * 0.15, 0); });
    });
    xs.forEach((x, i) => fendido(M, x, y + prof * 0.45, z0 + alt, Math.min(1.9, passo * 0.31), 0.3 + i * 0.7));
  }
  const RJ = poligono([[-5.9, -4.2, 0.3], [5.9, -4.2, 0.3], [5.9, 2.6, 0.3], [3.1, 2.6], [3.1, 4.4, 0.2], [-3.1, 4.4, 0.2], [-3.1, 2.6], [-5.9, 2.6, 0.3]]);
  function rj45(M, z) { // os oito contatos dourados, atrás da abertura
    for (const x of faixa(8, 1.02)) M.add(bloco(0.42, 6.4, 0, 0.35, 0.1, 0.08), mat.dourado, x, -0.6, z - 7.4, 0.62);
  }

  /* ---------- a linha de vidro branco 4x2 (teclas, tomadas e acabamentos) ---------- */
  const PL = { w: 74, h: 120, z: 5 };
  const placaC = cont(PL.w, PL.h, 8);
  const INS = { w: 46, h: 27.4 }; // a abertura do módulo no vidro
  function corpoPlaca(M, aberturas = [], cavas = []) {
    // o vidro: a borda polida (esverdeada, a espessura aparece) e a face
    M.add(varre(placaC, [[3, 0.6], [0, 0.6, 0.5], [0, PL.z, 1], [1.2, PL.z]]), mat.bordaVidro);
    M.add(face(placaC, [...aberturas.map((a) => (i) => a(i - 0.6)), ...cavas.map(([x, y]) => em(circ(TECLA, 20), x, y))], PL.z, 1.2), mat.vidroBranco);
    for (const a of aberturas) M.add(furo(a, PL.z, 0.4, 0.4, false), mat.bordaVidro);
    // a base branca, recuada (a sombra em volta solta o vidro da parede), e a caixa que fica na parede
    M.add(varre(placaC, [[2.4, -0.2], [2.4, 0.8]]), mat.junta);
    M.add(varre(placaC, [[8, -4], [1.4, -4, 0.8], [1.4, 0, 0.5], [6, 0]], { inicio: true }), mat.branco);
    M.add(varre(cont(50, 84, 6), [[2, -30], [0, -30, 1.2], [0, -3.4]], { inicio: true }), mat.perola);
    M.em([0, 0, -30, 0, PI, 0], () => { // as costas: a tampa parafusada e a logo
      M.add(bloco(44, 60, 0, 0.8, 4, 0.4), mat.branco, 0, 9, 0);
      for (const x of [-18, 18]) for (const y of [-16, 34]) parafuso(M, x, y, 0.8, 1.6, x + y);
      M.solto(logo(3.4, COR.traco), 0, 9, 0.88);
    });
    M.em([0, -33.5, -30, -PI / 2, 0, 0], () => bornes(M, 4, 8, 0, -4, 9, 8));
    M.solto(logo(2.9, COR.fino), 0, -PL.h / 2 + 8, PL.z + 0.03);
  }
  const vistaPlaca = { theta: 0.5, phi: 1.4 };
  /* A tecla é uma bolinha: a cava rasa no vidro, que o dedo acha sem olhar, e o anel de luz em volta. */
  const TECLA = 8.2;
  const cavaDaTecla = (M, x, y) => M.add(seixo(circ(TECLA, 20), Array.from({ length: 9 }, (_, i) => { const s = 1 - i / 8; return [s, -0.55 * (1 - s * s)]; })), mat.vidroBranco, x, y, PL.z);
  function anelDeLuz(g, aceso) {
    g.beginPath(); g.arc(0, 0, TECLA, 0, TAU);
    if (!aceso) { g.strokeStyle = COR.fino; g.lineWidth = 0.75; g.stroke(); return; }
    const h = g.createRadialGradient(0, 0, TECLA * 0.55, 0, 0, TECLA * 1.5); h.addColorStop(0, 'rgba(218,41,28,0)'); h.addColorStop(0.47, 'rgba(218,41,28,.3)'); h.addColorStop(1, 'rgba(218,41,28,0)');
    g.save(); g.fillStyle = h; g.fillRect(-13, -13, 26, 26); g.restore(); g.strokeStyle = COR.avx; g.lineWidth = 1.15; g.stroke();
  }
  // Cada tecla é uma gravação apagada com a acesa por cima: agir acende uma de cada vez.
  function teclas(M, lugares) {
    const acesas = lugares.map(([x, y], i) => {
      cavaDaTecla(M, x, y); M.solto(gravura(26, 26, (g) => anelDeLuz(g, false), 12), x, y, PL.z + 0.03);
      const a = M.solto(gravura(26, 26, (g) => anelDeLuz(g, true), 12), x, y, PL.z + 0.05); a.material.opacity = i ? 0 : 1; return a;
    });
    return (s) => { const n = lugares.length, passo = 2.6;
      acesas.forEach((a, i) => { if (n === 1) { const c = s % (2 * passo); a.material.opacity = 1 - suave((c - passo) / 0.35) + suave((c - 2 * passo + 0.35) / 0.35); return; }
        const c = s % (n * passo), ini = i * passo; const entra = suave((c - ini) / 0.35), sai = suave((c - ini - passo) / 0.35); a.material.opacity = i ? entra - sai : 1 - suave((c - passo) / 0.35) + suave((c - n * passo + 0.35) / 0.35); }); };
  }
  // As bolinhas uma embaixo da outra, sempre no mesmo passo e centradas na placa.
  function touchpad(n = 1) {
    n = Math.min(4, Math.max(1, n | 0));
    const M = montador(), passo = n === 4 ? 23 : 25, lugares = faixa(n, passo).map((y) => [0, 3 - y]);
    corpoPlaca(M, [], lugares);
    const agir = teclas(M, lugares);
    return { grupo: M.fechar(), vista: vistaPlaca, agir };
  }

  // O módulo que entra na abertura do vidro: a moldura branca com as aberturas de cada tipo.
  const insC = ret(INS.w - 0.9, INS.h - 0.9, 3, 12), Z = PL.z - 0.5;
  function insere(M, furos, op) {
    M.add(varre(insC, [[0, -4], [0, Z, 0.5], [0.8, Z]]), mat.branco);
    M.add(varre(insC, [[-0.6, 0.5], [0.4, 0.5]]), mat.junta);
    vazada(M, insC, furos, Z, mat.branco, { recuo: 0.8, ...op });
  }
  const HEXA = poligono([[-20, 0, 3], [-13.6, -9.6, 2.4], [13.6, -9.6, 2.4], [20, 0, 3], [13.6, 9.6, 2.4], [-13.6, 9.6, 2.4]]);
  const encaixes = {
    tomada(M) { // padrão brasileiro: o rebaixo hexagonal e os três furos, com o terra 3 mm fora da linha
      insere(M, [HEXA], { prof: 9.5, quina: 0.7, dentro: mat.brancoLiso, fundo: null });
      const pinos = [[-9.5, 0], [9.5, 0], [0, 3]], z = Z - 9.5, alv = pinos.map(([x, y]) => em(circ(2.5, 8), x, y));
      vazada(M, HEXA, alv, z, mat.branco, { prof: 6, quina: 0.55, dentro: mat.fundo });
      for (const [x, y] of pinos) M.add(varre(circ(2.45, 8), [[0, z - 3.2], [0.1, z - 2.4, 0.1], [0.75, z - 2.4, 0.1], [0.75, z - 5]]), mat.dourado, x, y, 0);
    },
    usbA2(M) { insere(M, [-10.5, 10.5].map((x) => em(ret(13.4, 5.8, 0.7, 5), x, 0)), { prof: 0.8, fundo: null }); for (const x of [-10.5, 10.5]) usbA(M, x); },
    usbAC(M) { insere(M, [em(ret(13.4, 5.8, 0.7, 5), -10.5, 0), em(ret(9.7, 3.9, 1.9, 8), 10.5, 0)], { prof: 0.8, fundo: null }); usbA(M, -10.5); usbC(M, 10.5); },
    rj45(M) { insere(M, [RJ], { prof: 9, quina: 0.35, dentro: mat.junta }); rj45(M, Z); M.add(varre(ret(18, 17, 1.8, 8), [[-0.5, Z], [0, Z + 0.7, 0.3], [0.9, Z + 0.7, 0.3], [1.4, Z]]), mat.brancoLiso); },
    coax(M) { // o conector F: a porca sextavada, a rosca e o contato do centro
      insere(M, [], {});
      const hex = poligono(Array.from({ length: 6 }, (_, i) => [7 * Math.cos(i * PI / 3), 7 * Math.sin(i * PI / 3)]), 0.6, 6);
      M.add(disco(8.2, Z, Z + 0.7, 0.3, 14), mat.aco); M.add(varre(hex, [[0, Z], [0, Z + 3, 0.5], [2, Z + 3]], { fim: true }), mat.niquel);
      const rosca = [[0, Z + 3]]; for (let i = 0; i < 9; i++) rosca.push([0, Z + 3.3 + i * 0.85], [0.42, Z + 3.72 + i * 0.85]); rosca.push([0.1, Z + 11.2], [0.9, Z + 11.6], [1.3, Z + 11.6, 0.1], [1.3, Z + 6]);
      M.add(varre(circ(4.75, 14), rosca), mat.niquel);
      M.add(disco(3.6, Z + 6, Z + 10.2, 0.2, 12), mat.claro); M.add(disco(0.85, Z + 10, Z + 10.25, 0.05, 8), mat.furo); M.add(varre(circ(1.2, 8), [[0, Z + 10.2], [0, Z + 10.4, 0.1], [0.4, Z + 10.4]]), mat.dourado);
    },
    cego(M) { insere(M, [], {}); },
  };
  function usbA(M, x) { // a luva de metal, a língua e os quatro contatos
    const z = Z - 0.8;
    M.add(varre(ret(13.1, 5.5, 0.6, 5), [[0, z - 9], [0, z + 0.25, 0.1], [0.42, z + 0.25, 0.1], [0.42, z - 9]]), mat.niquel, x, 0, 0);
    M.add(face(ret(12.4, 4.8), [], z - 9), mat.furo, x, 0, 0);
    M.add(bloco(11.2, 1.9, z - 9, z - 1.2, 0.3, 0.2), mat.brancoLiso, x, 1.05, 0);
    for (const dx of [-3.5, -1.2, 1.2, 3.5]) M.add(bloco(1.1, 0.16, z - 8, z - 1.7, 0.05, 0.04), mat.dourado, x + dx, 0.08, 0);
  }
  function usbC(M, x) {
    const z = Z - 0.8;
    M.add(varre(ret(9.4, 3.6, 1.8, 8), [[0, z - 7], [0, z + 0.25, 0.1], [0.36, z + 0.25, 0.1], [0.36, z - 7]]), mat.niquel, x, 0, 0);
    M.add(face(ret(8.7, 2.9, 1.4), [], z - 7), mat.furo, x, 0, 0);
    M.add(bloco(6.6, 0.75, z - 7, z - 0.9, 0.2, 0.15), mat.fosco, x, 0, 0);
  }
  // Os encaixes empilhados na placa: a tecla é do próprio vidro; o resto entra numa abertura.
  function placa(tipos) {
    const M = montador(), nt = tipos.filter((t) => t === 'tecla').length, nm = tipos.length - nt;
    // as teclas ficam em cima, no passo das bolinhas; os módulos, embaixo, no passo deles
    const passo = nm > 2 ? 33 : 38, alto = (nt ? (nt - 1) * 23 + 2 * TECLA + 11 : 0) + (nm - 1) * passo + INS.h; let y = 4 + alto / 2; const ys = [];
    tipos.forEach((t, i) => { if (t === 'tecla') { y -= TECLA; ys.push(y); y -= tipos[i + 1] === 'tecla' ? 23 - TECLA : TECLA + 11; } else { y -= INS.h / 2; ys.push(y); y -= passo - INS.h / 2; } });
    const toques = [], abre = [];
    tipos.forEach((t, i) => (t === 'tecla' ? toques.push([0, ys[i]]) : abre.push(ys[i])));
    corpoPlaca(M, abre.map((v) => em(ret(INS.w, INS.h, 3.4, 12), 0, v)), toques);
    tipos.forEach((t, i) => { if (t !== 'tecla') M.em([0, ys[i], 0], () => encaixes[t](M)); });
    const agir = toques.length ? teclas(M, toques) : null;
    return { grupo: M.fechar(), vista: vistaPlaca, agir };
  }
  // O acabamento em vidro: o espelho solto da base, para a espessura do vidro e o encaixe aparecerem.
  function painelVidro() {
    const M = montador();
    M.add(varre(placaC, [[4, 0], [0, 0, 0.6], [0, 6, 1.1], [1.4, 6]], { inicio: true }), mat.bordaVidro, 0, 0, 11);
    M.add(face(placaC, [], 6, 1.4), mat.vidroBranco, 0, 0, 11);
    M.solto(logo(2.9, COR.fino), 0, -PL.h / 2 + 8, 17.03);
    const vao = cont(50, 84, 6);
    M.add(varre(placaC, [[4, -4], [1.4, -4, 0.8], [1.4, 0, 0.8], [2.4, 0]]), mat.branco); M.add(face(placaC, [vao], 0, 2.4), mat.branco); M.add(face(placaC, [vao], -4, 4, -1), mat.branco);
    M.add(varre(vao, [[0, 0], [0, -4]]), mat.branco);
    for (const x of [-29, 29]) for (const y of [-47, 47]) { M.add(disco(3.2, 0, 10.6, 0.6, 10), mat.perola, x, y, 0); }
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

  /* ---------- AVX-IP (o módulo de áudio): a caixa baixa, com a frente lisa e o tampo ventilado ---------- */
  function ip() {
    const M = montador(), W = 170, P = 140, A = 44, C = cont(W, P, 22), z = 4;
    M.add(varre(C, [[10, z], [3, z, 1], [0, z + 3, 3], [0, z + A, 4.5], [8, z + A]], { inicio: true }), mat.branco);
    M.add(varre(cont(W - 14, P - 14, 16), [[1.5, 0], [0, 0, 0.8], [0, z + 0.5]], { inicio: true }), mat.perola);
    // o tampo: os respiros em pílula, no miolo
    const fendas = faixa(15, 6.4).map((x) => em(ret(2.4, 54, 1.2, 6), x, 14));
    vazada(M, C, fendas, z + A, mat.branco, { recuo: 8, prof: 4, quina: 0.5, dentro: mat.junta, fundo: mat.fundo });
    M.solto(logo(6.5, COR.traco), 0, -42, z + A + 0.05);
    M.em([0, -P / 2, z + A / 2 + 1, ...FRENTE], () => { // a frente: o desenho do som e a luz
      M.solto(gravura(76, 18, (g) => { g.fillStyle = COR.traco; const v = [2, 3, 5, 4, 7, 9, 6, 8, 12, 14, 9, 13, 16, 12, 8, 11, 7, 5, 7, 4, 3, 2]; v.forEach((a, i) => { g.beginPath(); g.roundRect(-35 + i * 3.28, -a / 2, 1.1, a, 0.55); g.fill(); }); }, 12), 0, 0, 0.05);
      M.solto(led(0.9), 50, 0, 0.05);
    });
    M.em([0, P / 2, z + A / 2, ...TRAS], () => { // as costas: a rede, os bornes de som e a força
      const c = cont(118, 28, 6);
      M.add(varre(c, [[0, 0], [0, 5, 1], [1.6, 5]]), mat.perola); vazada(M, c, [em(RJ, 46, 0), em(ret(20, 14, 2.4), -44, 0)], 5, mat.perola, { recuo: 1.6, prof: 4.6, dentro: mat.junta });
      for (const [x, y] of [[-49, -1], [-39, -1], [-44, 2.4]]) M.add(bloco(1.6, 5, 0.4, 4, 0.3, 0.2), mat.niquel, x, y, 0); for (const x of faixa(8, 1.02)) M.add(bloco(0.42, 6, 0.5, 0.8, 0.1, 0.08), mat.dourado, 46 + x, -0.6, 0);
      for (const x of [-20, -6, 12, 26]) { M.add(varre(circ(5.2, 12), [[0.4, 5], [0, 6, 0.4], [0, 14, 1], [2, 14]], { fim: true }), x === -6 || x === 26 ? mat.rubro : mat.brancoLiso, x, 0, 0); M.add(disco(2.1, 13.6, 14.2, 0.2, 8), mat.dourado, x, 0, 0); }
    });
    return deitar(M, { vista: { theta: -0.5, phi: 1.1 } });
  }

  /* ---------- AVX-Curtain (o motor, o trilho e a cortina que corre) ---------- */
  function curtain() {
    const M = montador(), L = 204, x0 = -L / 2, yT = 96;
    // o trilho em C, com a fenda por baixo e a correia por dentro
    const sec = poligono([[-14, -9, 0.8], [-4, -9, 0.3], [-4, -7.4, 0.2], [-12.2, -7.4], [-12.2, 7.2], [12.2, 7.2], [12.2, -7.4], [4, -7.4, 0.2], [4, -9, 0.3], [14, -9, 0.8], [14, 9, 2.4], [-14, 9, 2.4]], 0.3, 6);
    M.em([0, yT, 0, 0, PI / 2, 0], () => { M.add(varre(sec, [[0.3, -L / 2], [0, -L / 2 + 0.3], [0, L / 2 - 0.3], [0.3, L / 2]], { inicio: true, fim: true }), mat.branco); });
    for (const z of [-7, 7]) M.add(bloco(L - 8, 1.2, z - 2, z + 2, 0.3, 0.2), mat.junta, 0, yT + 3, 0);
    // as caixas das polias, nas pontas
    const caixa = (x, w) => M.em([x, yT, 0, -PI / 2, 0, 0], () => { const c = cont(w, 38, 11); M.add(varre(c, [[4, -12], [0, -12, 2], [0, 12, 2.6], [5, 12]], { inicio: true, fim: true }), mat.branco); });
    caixa(x0 - 18, 58); caixa(-x0 + 10, 34);
    // o motor, em pé sob a caixa de tração: um corpo só, com a junta e o anel de luz na ponta
    M.em([x0 - 18, yT - 12, 0, PI / 2, 0, 0], () => {
      const c = cont(42, 38, 15);
      M.add(varre(c, [[4, 0], [1, 0], [1, 1.2], [0, 1.2, 0.6], ...emenda(26), [0, 172, 7], [9, 172]], { fim: true }), mat.branco); M.add(varre(c, [[0.9, -0.2], [0.9, 1.4]]), mat.junta); sombraDaJunta(M, c, 26);
      M.add(varre(circ(8, 24), [[0, 171.9], [0, 172.3, 0.2], [1, 172.3, 0.2], [1, 171.9]]), mat.led);
      M.add(varre(circ(6.9, 24), [[0, 171.8], [0, 172.5, 0.4], [1, 172.5]], { fim: true }), mat.brancoLiso);
    });
    M.solto(logo(5.4, COR.traco), x0 - 18, yT - 12 - 156, 19.06);
    // o tecido em ondas e os rodízios: agir abre e fecha
    const nx = 200, ny = 4, ondas = 6, alto = 176, comp = 240, g = new THREE.PlaneGeometry(1, 1, nx, ny), pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
    const cor = new THREE.Float32BufferAttribute(new Float32Array(pos.count * 3), 3); g.setAttribute('color', cor); // o fundo da onda, mais escuro
    const pano = new THREE.Mesh(g, mat.tecido); pano.castShadow = pano.receiveShadow = true; M.solto(pano);
    const rodizio = montador(); rodizio.add(bloco(5, 7, -3, 3, 1, 0.5), mat.brancoLiso, 0, -11.5, 0); rodizio.add(tubo([[0, -14, 0], [0, -18, 0], [1.6, -20.5, 0], [3, -18.6, 0]], 0.6, 8), mat.niquel);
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
    canais: (n) => (g) => { for (const x of faixa(n, 7)) { g.strokeStyle = COR.traco; g.lineWidth = 0.6; g.beginPath(); g.arc(x, 0.4, 2.5, -PI * 0.32, PI * 1.32); g.stroke(); g.beginPath(); g.moveTo(x, -3.2); g.lineTo(x, -0.4); g.stroke(); } },
    dimmer: (g) => { faixa(7, 2.2).forEach((x, i) => { g.fillStyle = COR.traco; g.globalAlpha = 0.35 + i * 0.1; const h = 1.2 + i * 0.95; g.beginPath(); g.roundRect(x - 0.5, 3.5 - h, 1, h, 0.5); g.fill(); }); },
    persiana: (g) => { g.strokeStyle = COR.traco; g.lineWidth = 0.6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-4.4, -3 + i * 2); g.lineTo(4.4, -3 + i * 2); g.stroke(); } g.fillStyle = COR.traco; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(9 * s, -2 * s); g.lineTo(9 * s + 1.8, 0.9 * s); g.lineTo(9 * s - 1.8, 0.9 * s); g.fill(); } },
  };
  // O contorno do módulo: os dois cantos de trás cortados, para passar na caixa 4x2 redonda.
  const contornoModulo = (w, p) => poligono([[-w / 2, -p / 2, 2.5], [w / 2, -p / 2, 2.5], [w / 2, p / 2 - 9, 5], [w / 2 - 9, p / 2, 5], [-w / 2 + 9, p / 2, 5], [-w / 2, p / 2 - 9, 5]], 4, 14);
  const corpoModulo = (M, C, A) => { M.add(varre(C, [[4, 0], [0, 0, 1.6], ...emenda(A * 0.42), [0, A, 2], [3, A]], { inicio: true, fim: true }), mat.branco); sombraDaJunta(M, C, A * 0.42); };
  function modulo({ bornes: nb, nome, icone, respiros, w = 44 }) {
    const M = montador(), A = 17, z = A + 0.04, passo = Math.min(7.6, (w - 5) / nb);
    M.em([0, 3, 0], () => corpoModulo(M, contornoModulo(w, 38), A));
    M.solto(gravura(28, 12, icone, 24), 0, respiros ? 2.5 : 8, z); M.solto(logo(2.8, COR.traco), -w / 2 + 10.5, -8, z); M.solto(gravura(24, 4, (g) => texto(g, nome, 11.5, 1, 2.9, COR.traco, 500, 'right'), 24), w / 2 - 16, -8, z);
    if (respiros) for (const x of faixa(9, 2.9)) M.add(bloco(1.2, 7.6, A - 0.3, A + 0.03, 0.6, 0.02), mat.junta, x, 14.5, 0); // o dimmer dissipa por cima
    M.solto(led(0.55), w / 2 - 6, 8, z + 0.02);
    bornes(M, nb, passo, -22.5, 1.6, 11, 9);
    return deitar(M, { vista: { theta: 0.5, phi: 0.98 } });
  }
  // AVX-RGBW: o controlador e um trecho da fita que ele comanda.
  function rgbw() {
    const M = montador(), W = 78, P = 34, A = 16, z = A + 0.04, cores = ['#E5383B', '#3FBF6A', '#3E7BFA', '#F6EFE2'];
    corpoModulo(M, cont(W, P, 7), A);
    M.solto(logo(3.4, COR.traco), -22, 4, z); M.solto(gravura(24, 5, (g) => texto(g, 'AVX-RGBW', -11.5, 1, 2.6, COR.traco, 500, 'left'), 24), -17.4, -5, z);
    M.solto(gravura(34, 10, (g) => cores.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(-12 + i * 8, 0, 2.1, 0, TAU); g.fill(); g.strokeStyle = COR.fino; g.lineWidth = 0.25; g.stroke(); }), 24), 17, 0, z);
    M.em([0, 0, 0, 0, 0, PI / 2], () => bornes(M, 5, 5.4, -W / 2 - 8, 1.4, 11, 9)); M.em([0, 0, 0, 0, 0, -PI / 2], () => bornes(M, 2, 7.6, -W / 2 - 8, 1.4, 11, 9));
    // os fios e a fita, que sai pela esquerda e passa na frente
    const x0 = -W / 2 - 8, fios = [mat.rubro, mat.cobre, mat.junta, mat.branco, mat.perola];
    faixa(5, 5.4).forEach((y, i) => { const f = -36 + (i - 2) * -1.6; M.add(tubo([[x0 + 4, y, 5.6], [x0 - 4, y, 5.6], [x0 - 14 + i * 2.2, y - 6, 5], [x0 - 13 + i * 2, -28, 2.4], [-52, f, 1.6], [-40, f, 1.2]], 0.85, 8), fios[i]); });
    M.add(bloco(112, 10, 0, 0.6, 0.6, 0.15), mat.branco, 14, -36, 0);
    const luzes = [];
    faixa(9, 12.4).forEach((x, i) => { M.add(bloco(5, 5, 0.6, 2.1, 0.5, 0.2), mat.leitoso, 14 + x, -36, 0); for (const y of [-3.4, 3.4]) M.add(bloco(2, 1.4, 0.6, 0.72, 0.2, 0.05), mat.cobre, 14 + x + 6.2, -36 + y, 0);
      const l = M.solto(gravura(17, 17, (g) => { const h = g.createRadialGradient(0, 0, 0, 0, 0, 8.4); h.addColorStop(0, '#fff'); h.addColorStop(0.24, 'rgba(255,255,255,.95)'); h.addColorStop(0.46, 'rgba(255,255,255,.35)'); h.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = h; g.fillRect(-9, -9, 18, 18); }, 6), 14 + x, -36, 2.2); luzes.push(l); });
    const cor = new THREE.Color(), agir = (s) => luzes.forEach((l, i) => { l.material.color.copy(cor.setHSL((0.98 + i * 0.075 + s * 0.05) % 1, 0.9, 0.55)); }); agir(0);
    return deitar(M, { vista: { theta: 0.42, phi: 0.92 }, agir });
  }
  // AVX-Pro-4: quatro canais, no trilho DIN, com as mesmas bolinhas dos touchpads.
  function din() {
    const M = montador(), W = 70, perfil = poligono([[-45, 0, 1.4], [-45, 44, 2.4], [-23, 44, 1], [-23, 58, 3], [23, 58, 3], [23, 44, 1], [45, 44, 2.4], [45, 0, 1.4], [17.5, 0, 0.5], [17.5, 5, 0.4], [-17.5, 5, 0.4], [-17.5, 0, 0.5]].reverse(), 1, 8);
    // o corpo é o perfil em degrau, extrudado na largura (perfil: y para x, z para y)
    M.em([0, 0, 0, 0, PI / 2, PI / 2], () => { M.add(varre(perfil, [[1, -W / 2], [0, -W / 2 + 1, 0.5], [0, W / 2 - 1, 0.5], [1, W / 2]], { inicio: true, fim: true }), mat.branco); });
    const f = cont(W - 6, 38, 5); M.add(varre(f, [[-0.3, 57.9], [0.4, 57.9]]), mat.junta); M.add(varre(f, [[0, 57.4], [0, 59, 0.7], [1, 59]]), mat.brancoLiso); M.add(face(f, [], 59, 1), mat.brancoLiso);
    M.solto(logo(4.2, COR.traco), -20, 11, 59.04); M.solto(gravura(30, 5, (g) => texto(g, 'AVX-Pro-4', 14, 1, 3, COR.traco, 500, 'right'), 20), 14, 11, 59.04);
    faixa(4, 14.5).forEach((x, i) => { // o botão de cada canal, com o anel aceso no canal ligado
      M.add(disco(4.4, 58.9, 60, 0.5, 18), mat.brancoLiso, x, -3.4, 0);
      M.solto(gravura(14, 14, (g) => { g.strokeStyle = i ? COR.fino : COR.avx; g.lineWidth = i ? 0.55 : 0.8; g.beginPath(); g.arc(0, 0, 5.1, 0, TAU); g.stroke(); }, 20), x, -3.4, 59.05); M.solto(gravura(6, 5, (g) => texto(g, String(i + 1), 0, 1.2, 3.4, COR.traco, 500), 24), x, -12.8, 59.04); });
    for (const s of [1, -1]) { // os bornes de cima e de baixo
      const xs = faixa(8, 8.2);
      M.em([0, s * 45, 30, -s * PI / 2, 0, 0], () => { const c = ret(W - 3, 20, 1.4); M.add(varre(c, [[0, -1], [0, 1.4, 0.4], [0.7, 1.4]]), mat.perola); vazada(M, c, xs.map((x) => em(ret(5.4, 6.4, 0.8, 5), x, 0)), 1.4, mat.perola, { recuo: 0.7, prof: 1.3, quina: 0.4, dentro: mat.junta }); xs.forEach((x) => M.add(bloco(4.4, 1.1, 0.05, 0.9, 0.2, 0.1), mat.niquel, x, -s * 2.3, 0)); });
      xs.forEach((x, i) => fendido(M, x, s * 34, 44, 2.5, i * 0.8 + s));
    }
    // o trilho de 35 mm e a trava
    const tr = poligono([[-17.5, 0, 0.3], [-12.8, 0, 0.4], [-12.8, -6.4], [12.8, -6.4], [12.8, 0, 0.4], [17.5, 0, 0.3], [17.5, 1.1, 0.3], [11.7, 1.1], [11.7, -5.3, 0.4], [-11.7, -5.3, 0.4], [-11.7, 1.1], [-17.5, 1.1, 0.3]], 0, 6);
    M.em([0, 0, 1.2, 0, PI / 2, PI / 2], () => M.add(varre(tr, [[0.1, -60], [0, -59.8], [0, 59.8], [0.1, 60]], { inicio: true, fim: true }), mat.aluminio));
    M.add(bloco(14, 12, -1.6, 2.2, 1, 0.5), mat.perola, 0, -48, 0);
    return { grupo: M.fechar(), vista: { theta: 0.62, phi: 1.2 } };
  }

  /* ---------- os sensores: o corpo em seixo, a junta fina e um ponto de luz ---------- */
  function costas(M, z, d, alt = 4) { // os dois furos de encaixe na parede e a logo
    M.em([0, 0, z, 0, PI, 0], () => { for (const y of [-d, d]) { M.add(disco(3.4, 0, 0.12, 0.05, 12), mat.junta, 0, y, 0); M.add(bloco(3.2, 9, 0, 0.13, 1.6, 0.05), mat.junta, 0, y + 5, 0); } M.solto(logo(alt, COR.traco), 0, 0, 0.1); });
  }
  function ht() { // temperatura e umidade: o visor de papel eletrônico na moldura larga
    const M = montador(), C = cont(78, 78, 20), v = cont(55, 55, 5);
    M.add(varre(C, [[9, -2], [5, -2, 0.8], [5, 0]], { inicio: true }), mat.perola);
    M.add(varre(C, [[5, 0], [1, 0, 1], [0, 3, 3], ...emenda(8), [0, 20, 5.5], [7, 20.6]]), mat.branco); sombraDaJunta(M, C, 8);
    M.em([0, 0, 0], () => { M.add(face(C, [em((i) => v(i - 0.9), 0, 4)], 20.6, 7), mat.branco); M.add(furo(em(v, 0, 4), 20.6, 19.5, 0.6, false), mat.branco); M.add(face(em(v, 0, 4), [], 19.6), mat.papel); });
    M.solto(gravura(52, 52, (g) => {
      const T = '#26272a', l = texto(g, '23,5', -22.5, 5, 18.5, T, 500, 'left'); texto(g, '°', -22.5 + l, 5, 18.5, T, 500, 'left');
      g.fillStyle = T; g.fillRect(-22, 9.6, 44, 0.35);
      g.strokeStyle = T; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-19.6, 13); g.bezierCurveTo(-24.4, 18.6, -22, 21, -19.6, 21); g.bezierCurveTo(-17.2, 21, -14.8, 18.6, -19.6, 13); g.stroke();
      texto(g, '52%', -13, 20.6, 8.4, T, 500, 'left');
      texto(g, 'Sala', -22, -17, 4.4, T, 500, 'left');
    }, 20), 0, 4, 19.65);
    M.solto(logo(3.2, COR.traco), 0, -30.2, 20.66);
    for (const s of [0, PI]) for (const x of faixa(9, 3.6)) M.em([0, 0, 0, 0, 0, s], () => { M.add(bloco(1.4, 3.4, 38.7, 39.04, 0.7, 0.05), mat.junta, x, 0, 13, PI / 2, 0, 0); }); // os respiros, em cima e embaixo
    costas(M, -2, 20);
    return { grupo: M.fechar(), vista: { theta: 0.5, phi: 1.32 } };
  }
  function rm() { // o controle por infravermelho: o seixo redondo sobre a cinta escura por onde o sinal sai
    const M = montador(), C = circ(43, 34);
    M.add(varre(C, [[9, 0], [5, 0, 0.8], [3, 2, 2], [3, 3]], { inicio: true }), mat.perola);
    M.add(varre(C, [[2.6, 2.4], [1, 3, 0.6], [1, 10], [2, 10]]), mat.fume);
    M.add(seixo(C, arco(17, 3.4, 2.2), 9.6), mat.branco); M.add(varre(C, [[1, 9.2], [0, 9.6]]), mat.junta);
    M.solto(logo(5.2, COR.traco), 0, 0, 26.7);
    const ondas = M.solto(gravura(30, 16, (g) => { g.strokeStyle = COR.traco; g.lineWidth = 0.8; for (let i = 0; i < 3; i++) { g.globalAlpha = 0.95 - i * 0.25; g.beginPath(); g.arc(0, 6, 3.4 + i * 3, -PI * 0.76, -PI * 0.24); g.stroke(); } g.globalAlpha = 1; g.fillStyle = COR.avx; g.beginPath(); g.arc(0, 6, 1, 0, TAU); g.fill(); }, 16), 0, 14, 26.6, -0.05, 0, 0);
    return deitar(M, { vista: { theta: 0.4, phi: 1.02 }, agir: (s) => { ondas.material.opacity = 0.65 + 0.35 * Math.cos(s * 2.4); } });
  }
  function flood() { // o sensor de inundação: o seixo baixo, os contatos rentes ao piso e a água que ele sente
    const M = montador(), C = cont(78, 78, 30);
    M.add(varre(C, [[8, 1.6], [3, 1.6, 0.8], [0.6, 5, 2], [0.6, 7]], { inicio: true }), mat.perola); M.add(varre(C, [[0.9, 6.6], [0.9, 7.8]]), mat.junta);
    const H = 13, curva = arco(H, 3.2, 2.2); M.add(seixo(C, curva, 7.4), mat.branco); const topo = 7.4 + H;
    M.solto(gravura(18, 22, (g) => { g.strokeStyle = COR.traco; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -9); g.bezierCurveTo(-10, 1.5, -6.6, 8, 0, 8); g.bezierCurveTo(6.6, 8, 10, 1.5, 0, -9); g.stroke(); }, 16), 0, 7, topo + 0.05);
    M.solto(logo(3.8, COR.traco), 0, -12, topo - 0.05, 0.05, 0, 0);
    for (let i = 0; i < 4; i++) { const a = -PI / 2 + i * PI / 2; M.em([0, 0, 0, 0, 0, a], () => { M.add(varre(circ(3, 14), [[0.6, 0], [0, 0.4, 0.3], [0, 3]], { inicio: true }), mat.dourado, 32, 0, 0); }); }
    // a água no piso
    const agua = new THREE.MeshPhysicalMaterial({ color: 0x05080a, roughness: 0.02, clearcoat: 1, ior: 1.6, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); // só o brilho: a água é clara
    for (const [x, y, r, k] of [[27, -52, 8.5, 0.42], [42, -38, 4.4, 0.5], [12, -58, 3.4, 0.55], [52, -52, 2.4, 0.6]]) { const g = new THREE.SphereGeometry(r, 36, 14, 0, TAU, 0, PI / 2).scale(1, k, 0.86).rotateX(PI / 2); M.add(g, agua, x, y, 0); }
    return deitar(M, { vista: { theta: 0.35, phi: 1.0 } });
  }
  function smoke() { // o detector de fumaça: a base de teto, a fresta da câmara em volta e a cúpula com o botão de teste
    const M = montador(), C = circ(54, 40);
    M.add(varre(C, [[10, 0], [2, 0, 1], [0, 3, 2], [0, 10, 2.4], [5, 11]], { inicio: true, fim: true }), mat.branco);
    M.add(varre(circ(44, 40), [[0, 10.6], [0, 20]]), mat.fundo); // o escuro da câmara
    for (let i = 0; i < 40; i++) M.em([0, 0, 0, 0, 0, i * TAU / 40], () => M.add(bloco(5, 1.7, 10.6, 19.6, 0.6, 0.3, 3), mat.brancoLiso, 46.4, 0, 0));
    M.add(varre(circ(51, 40), [[7, 18.2], [1.2, 18.2, 0.8], [0, 19.4, 0.8], [0, 20]]), mat.branco);
    const cur = arco(15, 2.8, 2.1, 1, 0.36), c2 = arco(15, 2.8, 2.1, 0.345, 0); // a cúpula e o botão, uma curva só com a junta no meio
    M.add(seixo(circ(51, 40), cur, 20), mat.branco); M.add(seixo(circ(51, 40), c2, 20), mat.brancoLiso);
    M.add(face(circ(18.6, 30), [], 20 + cur[cur.length - 1][1] - 0.15), mat.junta);
    M.solto(logo(4.6, COR.traco), 0, -2, 35.04); const l = M.solto(led(1), 0, 9.6, 34.95);
    return deitar(M, { vista: { theta: 0.4, phi: 1.02 }, agir: (s) => { l.material.opacity = 0.45 + 0.55 * suave(Math.cos(s * 1.8) * 0.5 + 0.5); } });
  }
  function doorWindow() { // as duas peças: o sensor no batente e o ímã na folha, com a marca de alinhamento
    const M = montador(), I = montador();
    const peca = (N, w, h, d, r) => {
      const C = cont(w, h, r);
      N.add(bloco(w - 2, h - 2, -0.8, 0, r - 1, 0.1), mat.perola);
      N.add(varre(C, [[2, 0], [0, 0, 0.3], ...emenda(3.4), [0, d, 2.6], [4, d]], { inicio: true, fim: true }), mat.branco); sombraDaJunta(N, C, 3.4);
    };
    peca(M, 34, 72, 12.5, 7.5); peca(I, 14, 72, 12.5, 5.5);
    const seta = (s) => gravura(5, 5, (g) => { g.fillStyle = COR.fino; g.beginPath(); g.moveTo(1.3 * s, 0); g.lineTo(-1 * s, -1.3); g.lineTo(-1 * s, 1.3); g.fill(); }, 30);
    M.solto(seta(1), 13, 0, 12.54); I.solto(seta(-1), -3.4, 0, 12.54);
    M.solto(logo(3.4, COR.traco), 0, -26, 12.54); const l = M.solto(led(0.8), 0, 27, 12.55); M.solto(logo(3.4, COR.traco), 0, 0, -0.86, 0, PI, 0);
    const ima = I.fechar(); M.solto(ima, 28, 0, 0); const g = M.fechar();
    return { grupo: g, vista: { theta: 0.5, phi: 1.34 }, mexe: true, agir: (s) => { const c = s % 7, a = suave((c - 1.2) / 1.1) - suave((c - 5) / 1.1); ima.position.x = 28 + 13 * a; l.material.opacity = 0.25 + 0.75 * (s < 0.01 ? 1 : Math.max(a, 1 - suave(c / 0.8), suave((c - 6.3) / 0.7))); } };
  }
  function gas() { // o detector de gás: a frente abaulada e o miolo de furos finos sobre o sensor
    const M = montador(), C = cont(104, 104, 32), y = 7;
    M.add(varre(C, [[9, -2], [5, -2, 0.8], [5, 0]], { inicio: true }), mat.perola);
    M.add(varre(C, [[5, 0], [1, 0, 1], [0, 4, 3], ...emenda(9), [0, 24, 9], [13, 27, 20], [20, 27]]), mat.branco); sombraDaJunta(M, C, 9);
    const boca = em(circ(27, 34), 0, y), furos = [circ(1.15, 5)]; for (const [n, r] of [[6, 4.4], [12, 8.8], [18, 13.2], [24, 17.6], [30, 22]]) for (let i = 0; i < n; i++) { const a = i * TAU / n; furos.push(em(circ(1.15, 5), r * Math.cos(a), r * Math.sin(a))); }
    M.add(face(C, [(i) => boca(i - 0.5)], 27, 20), mat.branco); M.add(furo(boca, 27, 26.2, 0.3, false), mat.junta); M.add(varre(boca, [[0, 26.3], [1, 26.3]]), mat.junta);
    M.em([0, y, 0], () => { const g = circ(26.4, 34); M.add(varre(g, [[0, 25.4], [0, 26.8, 0.6], [1, 26.8]]), mat.brancoLiso); vazada(M, g, furos, 26.8, mat.brancoLiso, { recuo: 1, prof: 2, quina: 0.2, dentro: mat.junta, fundo: mat.fundo }); });
    M.solto(logo(3.9, COR.traco), 0, -29, 27.05); const l = M.solto(led(1), 0, -37.4, 26.3); costas(M, -2, 28, 5);
    return { grupo: M.fechar(), vista: { theta: 0.5, phi: 1.34 }, agir: (s) => { l.material.opacity = 0.6 + 0.4 * Math.cos(s * 1.8); } };
  }
  function mmwave() { // o radar de presença: o corpo em pé, liso (o radar enxerga pelo plástico), no suporte em L
    const M = montador(), T = montador(), C = cont(48, 72, 16);
    const cur = arco(9, 3.6, 2.3);
    T.add(varre(C, [[8, -9], [2, -9, 1.5], [0, -5, 3], [0, 0]], { inicio: true }), mat.branco); T.add(varre(C, [[0.5, -0.1], [0.5, 0.7]]), mat.junta); T.add(seixo(C, cur, 0.55), mat.branco);
    const topo = 9.6;
    const ondas = [5, 9.5, 14].map((r, i) => { const o = T.solto(gravura(32, 32, (g) => { g.strokeStyle = COR.traco; g.lineWidth = 0.7; for (const a of [-PI / 4, PI * 3 / 4]) { g.beginPath(); g.arc(0, 0, r, a, a + PI / 2); g.stroke(); } if (!i) { g.fillStyle = COR.avx; g.beginPath(); g.arc(0, 0, 1.4, 0, TAU); g.fill(); } }, 20), 0, 8, topo + 0.02 + i * 0.01); o.material.opacity = 0.9 - i * 0.22; return o; });
    T.solto(logo(3.4, COR.traco), 0, -15.5, topo - 0.02, 0.03, 0, 0);
    T.add(disco(1.5, topo - 0.6, topo - 0.26, 0.1, 12), mat.vidro, 0, -24, 0); // o sensor de luz
    const corpo = T.fechar(); M.solto(corpo, 0, 45, 4, -0.1, 0, 0);
    // o suporte: a base e a haste numa peça só, dobrada
    const p = poligono([[-17, 0, 1.4], [17, 0, 1.4], [17, 4, 1.8], [-11, 4, 6], [-13.4, 44, 1.8], [-17.4, 44, 1.8]], 1.5, 10); // visto de lado: a frente é +x
    M.em([0, 0, 0, 0, -PI / 2, 0], () => M.add(varre(p, [[1.4, -17], [0, -15.6, 0.8], [0, 15.6, 0.8], [1.4, 17]], { inicio: true, fim: true }), mat.branco));
    return { grupo: M.fechar(), vista: { theta: 0.55, phi: 1.3 }, agir: (s) => ondas.forEach((o, i) => { const f = ((s * 0.55 - i * 0.16) % 1 + 1) % 1; o.material.opacity = i ? (0.9 - i * 0.22) * (s < 0.01 ? 1 : 0.25 + 0.75 * Math.pow(Math.cos(PI * f), 2)) : 0.9; }) };
  }
  function motion() { // o infravermelho: um seixo branco, com a lente opala no meio da frente, na mesma curva do corpo
    const M = montador(), C = cont(58, 50, 20), H = 17, cz = 13, corte = 0.52;
    M.add(varre(C, [[9, 0], [3, 0, 1.6], [0, 6, 6], [0, cz - 0.6]], { inicio: true }), mat.branco); M.add(varre(C, [[0.5, cz - 0.7], [0.5, cz + 0.1]]), mat.junta);
    M.add(seixo(C, arco(H, 2.5, 2.1, 1, corte), cz), mat.branco); // o corpo até a lente
    const z1 = arco(H, 2.5, 2.1, corte, 0)[0][1]; M.add(face((i) => C(i).map(([x, y, a, b]) => [x * (corte + 0.002), y * (corte + 0.002), a, b]), [], cz + z1 - 0.5), mat.junta);
    M.add(seixo(C, arco(H, 2.5, 2.1, corte - 0.012, 0).map(([s, z]) => [s, z + 0.12]), cz), mat.opala); // a lente
    const l = M.solto(led(0.8), 0, -8, cz + H - 0.3, 0.09, 0, 0);
    M.solto(logo(2.8, COR.traco), 0, -17.4, cz + 13.4, 0.56, 0, 0); costas(M, 0, 13, 3);
    return { grupo: M.fechar(), vista: { theta: 0.55, phi: 1.24 }, agir: (s) => { l.material.opacity = 0.5 + 0.5 * Math.cos(s * 2.2); } };
  }
  function siren() { // a sirene: a saída do som em anéis e a cinta de luz vermelha
    const M = montador(), C = cont(112, 112, 34);
    M.add(varre(C, [[10, -2], [5, -2, 0.8], [5, 0]], { inicio: true }), mat.perola);
    M.add(varre(C, [[5, 0], [1, 0, 1], [0, 4, 3], [0, 16, 0.6], [1.4, 16]]), mat.branco);
    const cinta = mat.rubro.clone(); M.add(varre(C, [[1.2, 15.8], [1.2, 21.2]]), cinta);
    M.add(varre(C, [[1.4, 21], [0, 21, 0.6], [0, 34, 9], [13, 37, 20], [17, 37]]), mat.branco);
    const boca = circ(37, 40); M.add(face(C, [(i) => boca(i - 0.8)], 37, 17), mat.branco); M.add(furo(boca, 37, 30, 0.8, false), mat.branco); M.add(face(boca, [], 30), mat.fundo);
    for (const r of [34.4, 28, 21.6, 15.2]) M.add(varre(circ(r, 36), [[0, 30], [0, 36.6, 1], [3.6, 36.6, 1], [3.6, 30]]), mat.brancoLiso); // os anéis
    M.add(varre(circ(8.8, 30), [[0, 30], [0, 36.6, 1], [2, 36.6]], { fim: true }), mat.brancoLiso); M.solto(led(1.2), 0, 0, 36.65);
    M.solto(logo(4, COR.traco), 0, -44.4, 36.4, 0.16, 0, 0); costas(M, -2, 30, 5);
    return { grupo: M.fechar(), vista: { theta: 0.5, phi: 1.32 }, agir: (s) => { cinta.emissiveIntensity = 0.35 + 0.75 * suave(0.5 - 0.5 * Math.cos(s * 1.5)); } };
  }

  /* ---------- AVX-Suporte Retrátil (o mecanismo retrátil de teto, DEC-236, DEC-240 e DEC-247) ----------
     Em escala: z = 0 é o forro; o compartimento fica acima e a câmera desce. O compartimento tem 130 mm de diâmetro
     livre por 125 mm de altura (o corpo, de 134 mm, passa no furo de 135 a 140 mm); o aro cobre o furo, e a tampa fica
     rente a ele. A câmera é a domo do instalador (até 111 mm por 110 mm), desenhada só para mostrar o mecanismo aberto:
     o produto é só o mecanismo (DEC-235). O curso é de 130 mm. */
  function suporteRetratil() {
    const M = montador(), C = circ(67, 44);
    M.add(varre(circ(85, 48), [[0, 0], [0, 2, 1.4], [3, 3.4, 1.4], [20.5, 3.4, 0.7], [22, 1.5, 0.7], [22, 0]]), mat.branco, 0, 0, 0, PI, 0, 0); // o aro, virado para baixo
    M.add(varre(C, [[0, 0], [0, 63, 0.2], [0.5, 63], [0.5, 63.7], [0, 63.7, 0.2], [0, 127, 4], [5, 127]], { fim: true }), mat.branco); M.add(varre(C, [[0.4, 62.8], [0.4, 63.9]]), mat.junta); M.add(varre(C, [[2, 126], [2, 0], [0, 0]]), mat.junta);
    // o acionamento, numa tampa só, e o cabo
    M.add(varre(cont(78, 52, 16), [[0, 126.5], [0, 150, 6], [8, 150]], { fim: true }), mat.branco); M.add(tubo([[36, 0, 136], [48, 0, 137], [58, 6, 134], [70, 12, 136], [82, 14, 142]], 2.6, 14), mat.perola);
    // os grampos de mola que prendem no forro
    for (const s of [0, PI]) M.em([0, 0, 0, 0, 0, s], () => { M.add(bloco(5, 16, 22, 40, 2, 0.8), mat.perola, 69, 0, 0); M.add(tubo([[71, -5, 32], [80, -5, 26], [96, -5, 12], [99, 0, 10], [96, 5, 12], [80, 5, 26], [71, 5, 32]], 1.1, 10), mat.niquel); });
    // a tampa aberta, na dobradiça da borda
    M.em([61.5, 0, -2.4, 0, PI / 2, 0], () => { M.add(varre(circ(60, 44), [[3, -3], [0, -3, 0.8], [0, 0, 0.9], [2, 0]], { inicio: true, fim: true }), mat.branco, 60, 0, 0); });
    M.em([61.5, 0, -1.4, PI / 2, 0, 0], () => { for (const z of [-14, 0, 14]) M.add(disco(2.4, z - 5, z + 5, 0.5, 10), mat.aluminio); });
    // as guias, o fuso e a plataforma, 130 mm abaixo da posição recolhida
    const zc = -10; for (const a of [PI / 2, PI * 7 / 6, PI * 11 / 6]) M.add(disco(2.6, zc, 126, 0.3, 10), mat.niquel, 38 * Math.cos(a), 38 * Math.sin(a), 0);
    const f = []; for (let i = 0; i < 44; i++) f.push([0, zc + i * 3.05], [0.8, zc + i * 3.05 + 1.5]); M.add(varre(circ(4.4, 10), f), mat.aco);
    M.add(varre(circ(56, 44), [[2, zc - 5], [0, zc - 5, 1], [0, zc, 1], [2, zc]], { inicio: true, fim: true }), mat.brancoLiso);
    // a domo do instalador, só para mostrar o mecanismo aberto
    M.em([0, 0, zc - 5, PI, 0, 0], () => {
      const D = circ(55.5, 44); M.add(varre(D, [[3, 0], [0.6, 0, 0.5], [0.6, 1.4], [0, 1.4, 0.6], ...emenda(30), [0, 45, 6], [8.5, 50, 4], [10, 50, 0.4], [10, 48]], { inicio: true }), mat.branco); sombraDaJunta(M, D, 30);
      const d = new THREE.SphereGeometry(45.4, 64, 32, 0, TAU, 0, PI / 2).rotateX(PI / 2); M.add(d, mat.vidro, 0, 0, 49); // a lente é escura de verdade
      M.em([0, 0, 49, -0.62, 0.25, 0], () => { M.add(varre(circ(11, 20), [[3, 44], [0, 44, 0.6], [0, 47.2, 0.6], [1.8, 47.2, 0.3], [1.8, 45.9]]), mat.escuro); M.add(varre(circ(9, 20), [[0, 45], [0, 46.4, 0.4], [3, 47, 4], [8, 47.3]], { fim: true }), mat.vidro); });
    });
    M.solto(logo(6.4, COR.traco), 0, -74, -3.46, PI, 0, 0);
    return deitar(M, { teto: true, vista: { theta: -0.75, phi: 1.8 } });
  }

  /* ---------- o catálogo: cada aparelho da lista aponta para a sua família ---------- */
  const modulos = {
    'avx-plus-1': { bornes: 4, nome: 'AVX-Plus-1', icone: ICONES.canais(1) },
    'avx-plus-2': { bornes: 6, nome: 'AVX-Plus-2', icone: ICONES.canais(2), w: 50 },
    'avx-dimmer': { bornes: 4, nome: 'AVX-Dimmer', icone: ICONES.dimmer, respiros: true, w: 46 },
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
