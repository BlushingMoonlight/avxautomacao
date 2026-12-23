/* A Central de Controle (AVX-Pro-Server) em 3D (DEC-254): a caixa branca e baixa por fora e, por dentro, a placa de
   circuito com as trilhas, as vias, a serigrafia e os componentes, que se monta com a rolagem do Início.
   Para quem: o assets/3d/modelos.js, que liga este arquivo à lista dos aparelhos. As formas vêm do kit.js.

   É desenho, nunca foto (DEC-239): a disposição é a de uma placa de mini computador qualquer (o processador sob o
   dissipador, a fila de indutores da alimentação, a memória deitada, o SSD em cartão, a bateria do relógio, o módulo
   de rádio blindado com as antenas), sem marca, modelo nem número de ninguém. Por fora, só o que o site diz que ela
   pede: a força e a rede.

   Medidas em milímetros, z para cima e a frente em -y. As trilhas são roteadas aqui mesmo, numa grade que sabe o que já
   está ocupado: por isso nenhuma cruza outra, e a que não tem saída termina numa via, como na placa de verdade.
   A placa usa duas pinturas: a cor e os dados (vermelho = relevo, verde = rugosidade, azul = metal). */

export function criarCentral(THREE, K) {
  const { TAU, ret, circ, em, varre, face, bloco, disco, furo, mat, gravura, montador } = K;
  const PI = Math.PI, FRENTE = [PI / 2, 0, 0], TRAS = [PI / 2, PI, 0];
  const faixa = (n, passo) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * passo);
  // a curva das peças: sai e chega parada, sem tranco (velocidade e aceleração zero nas pontas)
  const curva = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (t * 6 - 15) + 10); };

  /* ---------- as medidas ---------- */
  const W = 160, R = 36, ALT = 44, PE = 3, JUNTA = 9;          // a caixa: quadrada, baixa, cantos bem redondos
  const L = 132, RP = 18, ESP = 1.6, PY = 7, PZ = 11;           // a placa (a face de cima fica em PZ + ESP)
  const FIXA = [[-55, -55], [55, -55], [-55, 55], [55, 55]];    // os quatro furos, na placa
  const REDE = 30, FORCA = -30;                                 // o x das duas portas de trás

  /* ---------- os materiais só dela ---------- */
  const S = (o) => new THREE.MeshStandardMaterial(o);
  let proprios = null, pintadas = {}; // feitos uma vez por página: a segunda central aproveita
  function materiais() {
    if (proprios) return proprios;
    const [placa, modulo, cartao] = [pintar('placa'), pintar('modulo'), pintar('cartao')];
    proprios = {
      placa: S({ map: placa.cor, bumpMap: placa.dados, bumpScale: 1.4, roughnessMap: placa.dados, metalnessMap: placa.dados, roughness: 1, metalness: 1 }),
      modulo: S({ map: modulo.cor, bumpMap: modulo.dados, bumpScale: 1, roughnessMap: modulo.dados, metalnessMap: modulo.dados, roughness: 1, metalness: 1 }),
      cartao: S({ map: cartao.cor, bumpMap: cartao.dados, bumpScale: 1, roughnessMap: cartao.dados, metalnessMap: cartao.dados, roughness: 1, metalness: 1 }),
      canto: S({ map: laminas(), roughness: 0.8 }),
      estanho: S({ color: 0xc4c7cb, metalness: 1, roughness: 0.34 }),
      componente: S({ color: 0xffffff, roughness: 0.55 }),
      indutor: S({ color: 0x4b4d51, roughness: 0.72, metalness: 0.15 }),
      epoxi: S({ color: 0x1b1c1f, roughness: 0.5 }),
      flex: S({ color: 0xc98d58, metalness: 0.55, roughness: 0.45 }),
      marfim: S({ color: 0xd9d3c3, roughness: 0.55 }),
      preto: S({ color: 0x141517, roughness: 0.6 }),
      aluminio: S({ color: 0xc9cbcf, metalness: 1, roughness: 0.36 }),
      aletas: S({ color: 0xc2c4c8, metalness: 0.72, roughness: 0.5 }),
      ouro: mat.dourado, aco: mat.aco, niquel: mat.niquel,
    };
    return proprios;
  }
  const branco = mat.branco; // o branco da linha (DEC-253)
  const brancoDentro = S({ color: 0xc6c8ca, roughness: 0.7 });
  const pe = S({ color: 0x6a6c6f, roughness: 0.9 });

  /* ---------- a pintura: a cor e os dados desenhados juntos, em milímetros, com o y para cima ---------- */
  function pintura(w, h, px, base) {
    const telas = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); const g = c.getContext('2d'); g.setTransform(px, 0, 0, -px, c.width / 2, c.height / 2); g.lineCap = g.lineJoin = 'round'; return g; });
    const cada = (tinta, fn) => telas.forEach((g, i) => { g.fillStyle = g.strokeStyle = tinta[i]; fn(g); });
    const P = {
      ret(x, y, l, a, r, t) { cada(t, (g) => { g.beginPath(); g.roundRect(x - l / 2, y - a / 2, l, a, r); g.fill(); }); return P; },
      moldura(x, y, l, a, r, e, t) { cada(t, (g) => { g.lineWidth = e; g.beginPath(); g.roundRect(x - l / 2, y - a / 2, l, a, r); g.stroke(); }); return P; },
      circ(x, y, r, t) { cada(t, (g) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }); return P; },
      anel(x, y, r, e, t) { cada(t, (g) => { g.lineWidth = e; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }); return P; },
      linha(pts, e, t) { cada(t, (g) => { g.lineWidth = e; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }); return P; },
      area(pts, t, e = 0) { cada(t, (g) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); if (e) { g.lineWidth = e; g.stroke(); } }); return P; },
      escrito(s, x, y, tam, t, giro = 0) { cada(t, (g) => { g.save(); g.translate(x, y); g.rotate(giro); g.scale(1, -1); g.font = `500 ${tam}px Inter, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 0); g.restore(); }); return P; },
      fechar() {
        const [cor, dados] = telas.map((g) => { const t = new THREE.CanvasTexture(g.canvas); t.repeat.set(1 / w, 1 / h); t.offset.set(0.5, 0.5); t.anisotropy = 8; return t; });
        cor.colorSpace = THREE.SRGBColorSpace; return { cor, dados };
      },
    };
    return P.ret(0, 0, w, h, 0, base);
  }
  const dado = (relevo, rugoso, metal) => `rgb(${relevo},${rugoso},${metal})`;
  const TINTA = {
    mascara: ['#073227', dado(110, 105, 0)], derrame: ['#0b4335', dado(126, 100, 0)], folga: ['#031a13', dado(92, 120, 0)],
    trilha: ['#17644e', dado(172, 92, 40)], ouro: ['#d8ae5e', dado(150, 78, 255)], estanho: ['#b9bdc1', dado(180, 95, 255)],
    seda: ['#e3e8e3', dado(142, 175, 0)], buraco: ['#020403', dado(20, 220, 0)], via: ['#1d6a54', dado(165, 95, 60)],
  };
  // o corte da placa: a fibra clara entre as camadas de cobre
  function laminas() {
    const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#a79a68'; g.fillRect(0, 0, 4, 64); g.fillStyle = '#0a3a2c'; g.fillRect(0, 0, 4, 5); g.fillRect(0, 59, 4, 5);
    g.fillStyle = '#b87446'; for (const y of [8, 18, 29, 39, 50]) g.fillRect(0, y, 4, 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(1, 1 / ESP); return t;
  }

  /* ---------- o projeto da placa: o que fica onde, e as trilhas ---------- */
  let feito = null;
  function projeto() {
    if (feito) return feito;
    let s = 20261; const sorte = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, entre = (a, b) => a + (b - a) * sorte();
    const PASSO = 0.5, N = Math.round(L / PASSO), grade = new Uint8Array(N * N);
    const casa = (v) => Math.round((v + L / 2) / PASSO);
    const dentro = (x, y) => { const a = L / 2 - 1.2, c = a - RP + 1.2, dx = Math.abs(x) - c, dy = Math.abs(y) - c; return Math.abs(x) < a && Math.abs(y) < a && !(dx > 0 && dy > 0 && Math.hypot(dx, dy) > RP - 1.2); };
    const varrer = (x, y, l, a, fn) => { for (let j = casa(y - a / 2); j <= casa(y + a / 2); j++) for (let i = casa(x - l / 2); i <= casa(x + l / 2); i++) if (i >= 0 && j >= 0 && i < N && j < N && fn(j * N + i) === false) return false; return true; };
    const ocupar = (x, y, l, a, v = 1) => varrer(x, y, l, a, (k) => { grade[k] = v; });
    const livre = (x, y, l, a) => dentro(x - l / 2, y - a / 2) && dentro(x + l / 2, y + a / 2) && dentro(x - l / 2, y + a / 2) && dentro(x + l / 2, y - a / 2) && varrer(x, y, l, a, (k) => grade[k] === 0);
    // 1 = componente grande, 2 = trilha, 3 = ilha de solda. As trilhas passam por baixo de nada: contornam.

    // as peças grandes: [tipo, x, y, largura, altura]
    const chips = [ // os circuitos com pernas (qfp) e sem (qfn): [x, y, lado x, lado y, pernas por lado]
      { x: 27, y: -19, w: 13, h: 13, n: 24, qfp: true }, { x: 26.5, y: 34, w: 8, h: 8, n: 12 }, { x: -52, y: 40, w: 6, h: 6, n: 9 },
      { x: 2, y: 56, w: 7, h: 7, n: 11 }, { x: -11, y: 57, w: 5, h: 5, n: 7 }, { x: 62.4, y: 20, w: 3.4, h: 3, n: 4 },
    ];
    const soics = [[14, 57, 0], [-60.5, -18, 0], [33, -60, 1], [62, -12, 0]].map(([x, y, g]) => ({ x, y, g }));
    const indutores = faixa(5, 8.6).map((y) => [-49.5, 12 + y]);
    const mosfets = indutores.map(([x, y]) => [x - 7.6, y]);
    const capacitores = [[-61.5, 24], [-61.5, 15.5], [-61.5, 7], [-61.5, -1.5], [-41, 55]];
    for (const [x, y] of FIXA) ocupar(x, y, 8, 8);
    ocupar(-14, 21, 37, 37); for (const x of [-38, 10]) for (const y of [0, 42]) ocupar(x, y, 6, 6);
    ocupar(-24, -11, 78, 13); for (const x of [-60, 12]) ocupar(x, -31, 5, 32); ocupar(48, 36, 23, 9); ocupar(48, -46.5, 7, 7); ocupar(REDE, 57, 17, 25); ocupar(FORCA, 58, 11, 16); ocupar(26, -43, 22, 23); ocupar(27, 9, 18, 15);
    ocupar(-10, -60, 26, 3.4); ocupar(12, -59, 12, 5);
    for (const c of chips) ocupar(c.x, c.y, c.w + (c.qfp ? 4 : 1.4), c.h + (c.qfp ? 4 : 1.4));
    for (const c of soics) ocupar(c.x, c.y, c.g ? 7 : 5.4, c.g ? 5.4 : 7);
    for (const [x, y] of indutores) ocupar(x, y, 8.4, 7.8); for (const [x, y] of mosfets) ocupar(x, y, 5.4, 6);
    for (const [x, y] of capacitores) ocupar(x, y, 7, 7);

    /* os feixes: o barramento largo, em paralelo, com os cantos a 45 graus */
    const trilhas = [], vias = [];
    const deslocar = (pts, d) => pts.map((p, i) => {
      const n = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
      const a = i ? n(pts[i - 1], p) : n(p, pts[1]), b = i < pts.length - 1 ? n(p, pts[i + 1]) : a, k = d / (1 + a[0] * b[0] + a[1] * b[1]);
      return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
    });
    const marcar = (pts, v = 2) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.35); for (let k = 0; k <= m; k++) { const c = casa(a[1] + (b[1] - a[1]) * k / m) * N + casa(a[0] + (b[0] - a[0]) * k / m); if (!grade[c]) grade[c] = v; } } };
    const feixe = (pts, n, passo, e, sanfona) => faixa(n, passo).forEach((d, i) => {
      let c = deslocar(pts, d); if (sanfona && i % sanfona === 0) c = ondular(c, 0.42 * passo * 1.7);
      trilhas.push([c, e]); marcar(c); vias.push([...c[0], 0.42], [...c[c.length - 1], 0.42]);
    });
    // a sanfona que iguala o comprimento das trilhas da memória
    const ondular = (pts, amp) => { let k = 1, maior = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (l > maior) { maior = l; k = i; } }
      const [a, b] = [pts[k - 1], pts[k]], ux = (b[0] - a[0]) / maior, uy = (b[1] - a[1]) / maior, m = Math.floor((maior * 0.6) / 1.6), s0 = maior * 0.2, w = [];
      for (let j = 0; j < m; j++) { const t = s0 + j * 1.6; for (const [dt, o] of [[0, 0], [0.4, amp], [0.8, amp], [1.2, 0]]) w.push([a[0] + ux * (t + dt) - uy * o, a[1] + uy * (t + dt) + ux * o]); }
      return [...pts.slice(0, k), ...w, ...pts.slice(k)]; };
    feixe([[4.8, 13], [9, 13], [14, 18], [14, 24], [22.5, 24], [37, 27], [41, 31]], 8, 0.62, 0.24);     // do processador ao SSD
    feixe([[4.8, 30], [12, 30], [17, 35], [21.5, 35]], 6, 0.7, 0.22);                                  // à rede
    feixe([[-3, 40], [-3, 46], [2, 51.5]], 7, 0.7, 0.2); feixe([[4.8, 5], [12, 5], [15, -2], [15, -13], [20, -18]], 7, 0.62, 0.2);
    feixe([[34, -26], [36, -30], [36, -52], [31, -57]], 5, 0.62, 0.2); feixe([[34.5, -14], [37, -11], [37, 18], [34, 21]], 6, 0.6, 0.2, 2);
    feixe([[59.5, 32], [61.5, 28], [61.5, 23]], 4, 0.6, 0.2); feixe([[60.5, 16], [60.5, -6]], 7, 0.75, 0.2, 2); feixe([[60.5, -18], [60.5, -44]], 7, 0.75, 0.2, 3);
    feixe([[-20, 40.2], [-20, 47], [-14, 53]], 6, 0.7, 0.2, 2);

    /* os componentes miúdos: em fileiras alinhadas, como a máquina os põe */
    const miudos = [], letras = [], conta = { C: 1, R: 1 };
    const CORES = { C: [0xa98a62, 0x9c7c57, 0xb79a72], R: [0x17181a, 0x1c1d20], L: [0x3c4046] };
    const fila = (x, y, n, deitado, tipo, t) => {
      const [c, l, h] = t, passo = l + 0.5; let postos = 0;
      for (let i = 0; i < n; i++) {
        const px = deitado ? x : x + i * passo, py = deitado ? y + i * passo : y, w = deitado ? c : l, a = deitado ? l : c;
        if (!livre(px, py, w + 0.45, a + 0.45)) continue;
        ocupar(px, py, w, a, 3); postos++;
        miudos.push({ x: px, y: py, c, l, h, giro: deitado ? 0 : PI / 2, cor: CORES[tipo][Math.floor(sorte() * CORES[tipo].length)] });
      }
      if (postos) letras.push([x + (deitado ? 0 : (n - 1) * passo / 2), y + (deitado ? -1.7 : c / 2 + 1.15), tipo + (conta[tipo === 'R' ? 'R' : 'C'] += postos)]);
    };
    const P2 = [1, 0.52, 0.45], P3 = [1.6, 0.82, 0.75], P5 = [2.1, 1.3, 1.25];
    // junto de cada peça que pede: em volta do processador, na alimentação, na memória, no rádio, na rede
    for (let x = -40; x < 10; x += 7.5) fila(x, -2.3, 5, false, 'C', P3);
    for (let y = 2; y < 40; y += 6.6) { fila(-35.2, y, 4, true, 'C', P3); fila(-37.8, y + 0.6, 4, true, 'R', P2); fila(7.4, y, 5, true, y > 20 ? 'R' : 'C', P2); fila(-42.8, y, 3, true, 'C', P5); }
    for (let x = -34; x < 8; x += 6.4) { fila(x, 42.6, 5, false, 'C', P3); fila(x + 1, 45.4, 4, false, 'R', P2); }
    for (let i = 0; i < 800; i++) { const x = entre(-63, 63), y = entre(-63, 63), deitado = sorte() < 0.45, q = sorte();
      const n = 3 + Math.floor(sorte() * 5), t = q < 0.6 ? P2 : q < 0.9 ? P3 : P5, tipo = sorte() < 0.58 ? 'C' : 'R', gx = Math.round(x), gy = Math.round(y), dupla = q < 0.5 ? 2 : 1;
      if (i < 300 && !livre(gx + (deitado ? 0 : n * 0.6), gy + (deitado ? n * 0.6 : 0), deitado ? 2 : n * 1.1, deitado ? n * 1.1 : 2)) continue; // primeiro as fileiras inteiras, em pares; depois, o que couber
      for (let k = 0; k < dupla; k++) fila(gx + (deitado ? k * (t[0] + 0.75) : 0), gy + (deitado ? 0 : k * (t[0] + 0.75)), n, deitado, tipo, t); }

    /* o roteador: reta, diagonal, reta; se bate em algo, para numa via (a trilha segue noutra camada) */
    const andar = (a, b, corte) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.abs(dx), Math.abs(dy)), hor = Math.abs(dx) > Math.abs(dy), reta = (hor ? Math.abs(dx) : Math.abs(dy)) - d, r1 = reta * corte;
      const p1 = hor ? [a[0] + Math.sign(dx) * r1, a[1]] : [a[0], a[1] + Math.sign(dy) * r1];
      return [a, p1, [p1[0] + Math.sign(dx) * d, p1[1] + Math.sign(dy) * d], b];
    };
    const seguir = (pts, folga) => { // até onde dá para ir
      const s2 = [pts[0]]; let anda = 0;
      for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.ceil(l / 0.3); let ult = a;
        for (let k = 1; k <= m; k++) { const q = [a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m]; anda += l / m;
          if (anda > folga && (!dentro(...q) || !varrer(q[0], q[1], 0.5, 0.5, (c) => grade[c] === 0))) { if (ult !== a) s2.push(ult); return { pts: s2, anda }; } ult = q; }
        if (l > 0.01) s2.push(b); }
      return { pts: s2, anda };
    };
    const ligar = (a, saida, alcance) => {
      let melhor = null;
      for (let t = 0; t < 7; t++) { const g = saida + entre(-0.9, 0.9), r = entre(3, alcance), b = [a[0] + Math.cos(g) * r, a[1] + Math.sin(g) * r], c = seguir(andar(a, b, entre(0.1, 0.8)), 0.9); if (c.pts.length > 1 && (!melhor || c.anda > melhor.anda)) melhor = c; }
      if (!melhor || melhor.anda < 1.6) return;
      const f = melhor.pts[melhor.pts.length - 1]; trilhas.push([melhor.pts, 0.19]); marcar(melhor.pts); vias.push([...f, 0.36]); ocupar(f[0], f[1], 0.5, 0.5, 2);
    };
    for (const m of miudos) for (const lado of [1, -1]) { const c = Math.cos(m.giro) * lado, z = Math.sin(m.giro) * lado; ligar([m.x + c * m.c / 2, m.y + z * m.c / 2], Math.atan2(z, c), 11); }
    for (const c of chips) for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const d of faixa(c.n, (ux ? c.h : c.w) * 0.86 / c.n)) if (sorte() < 0.75) { const e = c.qfp ? 1.9 : 0.5; ligar([c.x + ux * (c.w / 2 + e) + (ux ? 0 : d), c.y + uy * (c.h / 2 + e) + (uy ? 0 : d)], Math.atan2(uy, ux), 14); }
    // as vias do terra, costuradas onde sobrou lugar
    for (let y = -63; y < 64; y += 2.4) for (let x = -63; x < 64; x += 2.4) { const px = x + entre(-0.3, 0.3), py = y + entre(-0.3, 0.3); if (livre(px, py, 1.4, 1.4)) vias.push([px, py, 0.4]); }
    // a legenda só onde não cobre nada
    const legendas = letras.filter(([x, y]) => livre(x, y, 2.6, 0.9)).map((l) => { ocupar(l[0], l[1], 2.6, 0.9); return l; });
    return (feito = { chips, soics, indutores, mosfets, capacitores, miudos, trilhas, vias, legendas });
  }

  /* ---------- as três pinturas: a placa, o módulo de memória e o cartão do SSD ---------- */
  const pintar = (nome) => (pintadas[nome] ??= pinturas[nome]());
  const T = TINTA, pinturas = { placa() {
    const p = projeto(), placa = pintura(L, L, 12, T.mascara);
    // os derrames de cobre: o terra por toda a placa e as ilhas largas da alimentação
    placa.ret(0, 0, L - 2, L - 2, RP - 1, T.derrame);
    for (const [x, y] of p.indutores) placa.ret(x + 5.4, y, 9, 7.6, 0.8, T.folga).ret(x + 5.4, y, 8.4, 7, 0.6, T.trilha);
    placa.ret(-61.5, 11, 9, 36, 1, T.folga).ret(-61.5, 11, 8.4, 35.4, 0.8, T.trilha);
    placa.ret(-14, 21, 39, 39, 1, T.folga).ret(-14, 21, 38.4, 38.4, 1, T.mascara);
    for (const [pts, e] of p.trilhas) placa.linha(pts, e + 0.42, T.folga);
    for (const [pts, e] of p.trilhas) placa.linha(pts, e, T.trilha);
    for (const [x, y, r] of p.vias) placa.circ(x, y, r, T.via).circ(x, y, r * 0.42, T.buraco);
    // as ilhas de solda
    for (const m of p.miudos) { const d = m.giro > 1; for (const l of [1, -1]) placa.ret(m.x + (d ? 0 : l * m.c * 0.5), m.y + (d ? l * m.c * 0.5 : 0), d ? m.l + 0.12 : m.c * 0.62, d ? m.c * 0.62 : m.l + 0.12, 0.1, T.estanho); }
    for (const c of p.chips) { const e = c.qfp ? 1 : 0.1; for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const passo = (ux ? c.h : c.w) * 0.86 / c.n; for (const d of faixa(c.n, passo)) placa.ret(c.x + ux * (c.w / 2 + e) + (ux ? 0 : d), c.y + uy * (c.h / 2 + e) + (uy ? 0 : d), ux ? 1.2 : passo * 0.55, ux ? passo * 0.55 : 1.2, 0.05, T.estanho); }
      const f = c.qfp ? 4.4 : 2.2; placa.moldura(c.x, c.y, c.w + f, c.h + f, 0.2, 0.16, T.seda).circ(c.x - c.w / 2 - f / 2 - 0.7, c.y + c.h / 2 + f / 2 - 0.4, 0.38, T.seda); }
    for (const [x, y] of p.capacitores) placa.moldura(x, y, 7.2, 7.2, 1.2, 0.18, T.seda).escrito('+', x + 2.9, y + 4.4, 1.6, T.seda);
    for (const [x, y] of p.indutores) placa.moldura(x, y, 8, 7.8, 0.2, 0.15, T.seda);
    // os furos de fixação, com a coroa dourada e as vias em volta
    for (const [x, y] of FIXA) { placa.circ(x, y, 3.9, T.folga).circ(x, y, 3.6, T.ouro); for (let k = 0; k < 10; k++) placa.circ(x + 2.9 * Math.cos(k * TAU / 10), y + 2.9 * Math.sin(k * TAU / 10), 0.26, T.buraco); }
    for (const x of [-38, 10]) for (const y of [0, 42]) placa.circ(x, y, 2.6, T.ouro).circ(x, y, 1.4, T.buraco);
    // a serigrafia: os contornos das peças grandes e a referência de cada grupo
    placa.moldura(-14, 21, 56, 50, 1, 0.2, T.seda).moldura(26, -43, 22.5, 22.5, 11, 0.2, T.seda).moldura(27, 9, 18, 14.8, 0.4, 0.18, T.seda).moldura(48, -5, 23, 74, 0.5, 0.18, T.seda).circ(48, -46.5, 2.8, T.ouro);
    placa.moldura(-24, -31, 72, 38, 0.6, 0.18, T.seda);
    for (const [t, x, y, g = 0] of [['U1', -39.6, 48, 0], ['J1', 48, 43, 0], ['J2', -62.6, -36, PI / 2], ['BT1', 26, -29.8, 0], ['+', 35.5, -33.4, 0], ['U9', 27, 17.6, 0], ['J5', REDE - 11, 62, 0], ['J6', FORCA + 9, 62, 0], ['J8', 12, -62.8, 0]]) placa.escrito(t, x, y, 2, T.seda, g);
    for (const [x, y, t] of p.legendas) placa.escrito(t, x, y, 1.05, T.seda);
    // os alvos da máquina de montagem e a fileira de pontos de teste
    for (const [x, y] of [[-44, -62], [44, -62], [46, 62]]) placa.circ(x, y, 1.5, T.mascara).circ(x, y, 0.55, T.ouro);
    for (const x of faixa(9, 2)) placa.circ(-36 + x, -57.6, 0.62, T.ouro);

    return placa.fechar();
  }, modulo() {
    // o módulo de memória (67,6 × 30): os contatos dourados na borda e as trilhas até os chips
    const m = pintura(67.6, 30, 14, ['#073f2d', dado(110, 100, 0)]); let s = 77; const sorte = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 118; i++) { const x = -32 + i * 0.545; if (Math.abs(x - 8) < 1.3) continue; m.ret(x, 13.4, 0.36, 2.6, 0.05, T.ouro); const y1 = 10.6 - (i % 7) * 0.5, alvo = x + (sorte() - 0.5) * 3; m.linha([[x, 12], [x, y1 + 0.8], [alvo, y1 - 0.8], [alvo, y1 - 2 - sorte() * 9]], 0.17, T.trilha); if (sorte() < 0.6) m.circ(alvo, y1 - 2 - sorte() * 9, 0.3, T.via); }
    for (let i = 0; i < 150; i++) m.circ(-32 + sorte() * 64, -13.6 + sorte() * 20, 0.26, T.via);
    for (const x of faixa(4, 15.4)) m.moldura(x, -5, 12.4, 12.4, 0.2, 0.14, T.seda);
    return m.fechar();
  }, cartao() {
    let s = 91; const sorte = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    // o cartão do SSD (22 × 80), de máscara preta
    const c = pintura(22, 80, 14, ['#121417', dado(110, 105, 0)]), cinza = ['#23272c', dado(165, 95, 20)];
    for (let i = 0; i < 70; i++) { const x = -10 + sorte() * 20, y = -36 + sorte() * 70, d = sorte() < 0.5 ? 1 : -1, l = 2 + sorte() * 7; c.linha([[x, y], [x, y + l], [x + d * 1.6, y + l + 1.6]], 0.17, cinza).circ(x, y, 0.28, ['#8d7440', dado(160, 90, 200)]); }
    for (let i = 0; i < 38; i++) { const x = -9.4 + i * 0.508; if (x > 4.6 && x < 6.6) continue; c.ret(x, 38.6, 0.33, 2.6, 0.04, T.ouro); }
    c.circ(0, -40, 3, T.ouro);
    return c.fechar();
  } };

  /* ---------- as etiquetas: tudo o que é impresso sobre as peças, num quadro só (uma chamada de desenho) ---------- */
  function etiquetas() {
    const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const material = S({ map: t, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    let cx = 2, cy = 2, linha = 0, s = 31; const sorte = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    return {
      sorte,
      por(M, w, h, px, desenhar, ...lugar) {
        const lw = Math.ceil(w * px), lh = Math.ceil(h * px); if (cx + lw > N - 2) { cx = 2; cy += linha + 3; linha = 0; }
        g.save(); g.translate(cx, cy); g.scale(px, px); g.beginPath(); g.rect(0, 0, w, h); g.clip(); desenhar(g, w, h); g.restore();
        const q = new THREE.PlaneGeometry(w, h), u = q.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (cx + u.getX(i) * lw) / N, 1 - (cy + (1 - u.getY(i)) * lh) / N);
        cx += lw + 3; linha = Math.max(linha, lh); M.add(q, material, ...lugar);
      },
    };
  }
  // o código quadrado gravado a laser e o ponto do pino 1: é o que se vê num chip de verdade, sem nome de ninguém
  const laser = (sorte) => (g, w, h) => {
    g.fillStyle = 'rgba(205,208,212,.5)'; g.beginPath(); g.arc(w * 0.13, h * 0.13, Math.min(w, h) * 0.035, 0, TAU); g.fill();
    const l = Math.min(w, h) * 0.24, n = 10, q = l / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (i === 0 || j === n - 1 || sorte() < 0.5) g.fillRect(w * 0.88 - l + i * q, h * 0.88 - l + j * q, q, q);
    for (let k = 0; k < 3; k++) { let x = w * 0.14; const y = h * (0.36 + k * 0.13); while (x < w * (0.62 + 0.2 * sorte())) { const t = w * 0.045; if (sorte() < 0.85) g.fillRect(x, y, t * 0.72, h * 0.065); x += t; } }
  };

  /* ---------- as instâncias: centenas de peças iguais em duas ou três chamadas de desenho ---------- */
  function instancias(geometria, material2, lista, sombra = false) { // lista: [x, y, z, sx, sy, sz, giro, cor]
    const m = new THREE.InstancedMesh(geometria, material2, lista.length), o = new THREE.Object3D(), c = new THREE.Color();
    lista.forEach(([x, y, z, a, b, d, giro = 0, cor], i) => { o.position.set(x, y, z); o.scale.set(a, b, d); o.rotation.z = giro; o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (cor !== undefined) m.setColorAt(i, c.set(cor)); });
    m.castShadow = sombra; m.receiveShadow = true; m.computeBoundingSphere(); return m;
  }
  const cubo = () => { const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0, 0.5); return g; };
  const pontas = () => { // os dois terminais de solda de um componente de tamanho 1
    const a = [], n = [], u = [], i = []; for (const s of [1, -1]) { const g = new THREE.BoxGeometry(0.24, 1.06, 1.03); g.translate(s * 0.4, 0, 0.51); const b = a.length / 3; a.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); u.push(...g.attributes.uv.array); i.push(...[...g.index.array].map((k) => k + b)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(i); return g;
  };

  /* ---------- por fora ---------- */
  const C = ret(W, W, R, 22);
  function caixaBase() {
    const M = montador();
    M.add(varre(ret(W - 22, W - 22, R - 11, 20), [[3, 0], [0, 0, 1], [0, PE + 0.4]], { inicio: true }), pe);
    // a bandeja: rasa, para a placa aparecer inteira até a tampa descer
    M.add(varre(C, [[14, PE], [3, PE, 3], [0, PE + 3, 1.2], [0, JUNTA - 1.5, 0.5], [2.4, JUNTA - 1.5, 0.3], [2.4, PE + 2.2, 0.8], [2.9, PE + 2.2]], { inicio: true }), branco);
    M.add(face(C, [], PE + 2.2, 2.9), brancoDentro);
    // a junta: um degrau cinza por dentro, que vira a linha de sombra entre a base e a tampa
    M.add(varre(C, [[2.5, JUNTA - 2], [2.5, JUNTA + 1.2, 0.3], [4, JUNTA + 1.2], [4, PE + 2.2]]), pe);
    const fundo = PE + 2.2; // os pinos que recebem a placa, as nervuras e as fendas do ar
    for (const [x, y] of FIXA) { M.add(varre(circ(4.4, 16), [[-1.6, fundo], [0, fundo, 1.2], [0.4, PZ], [2.6, PZ]]), brancoDentro, x, y + PY, 0); M.add(varre(circ(1.8, 12), [[0, PZ], [0, PZ - 3]]), mat.furo, x, y + PY, 0); }
    for (const x of faixa(15, 6)) M.add(face(ret(2.2, 62, 1.1, 5), [], fundo + 0.03), mat.fundo, x, 0, 0);
    for (const y of [-40, 40]) M.add(bloco(100, 1.6, fundo, fundo + 2.4, 0.5, 0.3, 3), brancoDentro, 0, y, 0);
    return M.fechar();
  }
  function caixaTampa() {
    const M = montador(), RAIO = 6.5, z0 = JUNTA + 0.4, z1 = ALT - RAIO, h = z1 - z0, meio = (z0 + z1) / 2;
    M.add(varre(C, [[3, JUNTA], [0, JUNTA, 0.4], [0, ALT, RAIO], [16, ALT]], { inicio: false, fim: true, abre: [[0, 1]] }), branco);
    // as costas: a rede, a força e os respiros, abertos de verdade
    M.em([0, W / 2, meio, ...TRAS], () => {
      const y = (z) => z - meio, topo = PZ + ESP;
      vazada(M, ret(W - 2 * R, h), faixa(9, 4.2).map((x) => em(ret(1.9, 17, 0.95, 6), x, 0)), [em(ret(17, 14.4, 1), -REDE, y(topo + 7)), em(circ(5.6, 14), -FORCA, y(topo + 6))]);
    });
    const g = M.fechar(); g.traverse((o) => { o.castShadow = false; }); // solta no ar, ela não escurece a placa
    // o ponto Vermelho AVX, na frente
    const luz = gravura(9, 9, (c) => { const b = c.createRadialGradient(0, 0, 0.8, 0, 0, 2.6); b.addColorStop(0, 'rgba(218,41,28,.22)'); b.addColorStop(1, 'rgba(218,41,28,0)'); c.fillStyle = b; c.fillRect(-4.5, -4.5, 9, 9); c.fillStyle = '#DA291C'; c.beginPath(); c.arc(0, 0, 1.05, 0, TAU); c.fill(); }, 24);
    luz.position.set(34, -W / 2 - 0.05, 21); luz.rotation.x = PI / 2; g.add(luz);
    return { g, luz };
  }
  function vazada(M, contorno, furos, passam) { // a parede com as aberturas: nos respiros, o escuro lá dentro; as que passam mostram o conector da placa
    M.add(face(contorno, [...furos, ...passam].map((f) => { const g = (i) => f(i - 0.45); g.concavo = f.concavo; return g; }), 0), branco);
    for (const f of [...furos, ...passam]) M.add(furo(f, 0, -2.6, 0.3, false), branco);
    for (const f of furos) M.add(face(f, [], -2.6), mat.furo);
  }
  function portas(M, m) { // a rede e a força, na borda de trás da placa (z = 0 na face de cima dela)
    M.add(bloco(16, 21, 0, 13.4, 0.5, 0.3, 2), m.aluminio, REDE, 58.6, 0);
    for (const s of [1, -1]) for (const y of [54, 63]) M.add(bloco(0.5, 4.6, 3, 9.6, 0.2, 0.15, 2), m.estanho, REDE + s * 8.1, y, 0); // as molas da blindagem
    M.add(bloco(16.8, 1, -0.2, 14, 0.4, 0.2, 2), m.estanho, REDE, 68.4, 0); for (const y of [51, 60]) M.add(face(ret(9, 0.35, 0.1, 2), [], 13.43), mat.fundo, REDE, y, 0);
    M.em([REDE, 69.2, 7, ...TRAS], () => { M.add(face(ret(12, 8.6, 0.4, 2), [], 0.03), mat.furo, 0, -0.6, 0); M.add(varre(ret(12.4, 9, 0.5, 2), [[-1, 0], [-1, 0.3, 0.1], [0, 0.3, 0.1], [0, 0]]), m.estanho, 0, -0.6, 0); for (const x of faixa(8, 1.05)) M.add(bloco(0.4, 2.6, 0, 0.12, 0.1, 0.04, 2), m.ouro, x, 2, 0); });
    M.add(bloco(9.6, 14, 0, 11.2, 0.8, 0.4, 3), m.preto, FORCA, 61.6, 0); M.add(bloco(12, 0.8, 0, 12, 0.6, 0.2, 2), m.preto, FORCA, 68.2, 0); // o corpo e o espelho, que fecha a abertura
    M.em([FORCA, 68.6, 6, ...TRAS], () => { M.add(varre(circ(3.9, 14), [[-0.8, 0], [-0.8, 0.4, 0.1], [0, 0.4, 0.1], [0, 0]]), m.aco); M.add(face(circ(3.9, 14), [], 0.05), mat.furo); M.add(disco(1, 0, 0.6, 0.2, 6), m.ouro); });
  }

  /* ---------- a placa com tudo o que é soldado nela (z = 0 embaixo dela) ---------- */
  function placaMontada(E) {
    const m = materiais(), p = projeto(), M = montador(), z = ESP, corpo = ret(L, L, RP, 14), furos = FIXA.map(([x, y]) => em(circ(1.8, 12), x, y));
    M.add(face(corpo, furos, z), m.placa); M.add(varre(corpo, [[0, 0], [0, z]]), m.canto); M.add(face(corpo, furos, 0, 0, -1), mat.placa);
    M.em([0, 1, z], () => portas(M, m));
    // o processador: o substrato, a tampa de metal e os capacitores em volta
    M.add(bloco(36, 36, z + 0.3, z + 1.5, 0.6, 0.15, 3), mat.placa, -14, 21, 0); M.add(bloco(25, 25, z + 1.5, z + 3.1, 2, 0.5, 5), m.aluminio, -14, 21, 0);
    // a alimentação: os indutores, os transistores e os capacitores de polímero
    for (const [x, y] of p.indutores) { M.add(bloco(7, 7, z + 0.15, z + 4.1, 0.7, 0.5, 3), m.indutor, x, y, 0); for (const s of [1, -1]) M.add(bloco(0.7, 4.6, z, z + 1.5, 0.15, 0.1, 2), m.estanho, x + s * 3.5, y, 0); E.por(M, 4.4, 2.2, 14, (g) => { g.fillStyle = 'rgba(225,226,228,.75)'; g.font = '600 2px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('R22', 2.2, 1.15); }, x, y, z + 4.12, 0, 0, PI / 2); }
    for (const [x, y] of p.mosfets) { M.add(bloco(4.6, 5.4, z, z + 1, 0.2, 0.12, 2), m.epoxi, x, y, 0); E.por(M, 4, 4.8, 9, laser(E.sorte), x, y, z + 1.02); }
    for (const [x, y] of p.capacitores) { M.add(bloco(6.6, 6.6, z, z + 1, 1.2, 0.2, 2), m.preto, x, y, 0); M.add(varre(circ(3.1, 14), [[0, z + 0.9], [0, z + 1.6, 0.2], [0.25, z + 1.9, 0.2], [0, z + 2.2, 0.2], [0, z + 7.4, 0.7], [1.2, z + 7.4]], { fim: true }), m.aluminio, x, y, 0);
      E.por(M, 5, 5, 12, (g) => { g.fillStyle = 'rgba(28,30,34,.92)'; g.beginPath(); g.arc(2.5, 2.5, 2.2, PI * 0.72, PI * 1.28); g.fill(); g.strokeStyle = 'rgba(60,62,66,.5)'; g.lineWidth = 0.12; for (const a of [0, PI / 2]) { g.beginPath(); g.moveTo(2.5 - 1.9 * Math.cos(a), 2.5 - 1.9 * Math.sin(a)); g.lineTo(2.5 + 1.9 * Math.cos(a), 2.5 + 1.9 * Math.sin(a)); g.stroke(); } }, x, y, z + 7.43); }
    // os circuitos integrados e as pernas
    const pernas = [];
    for (const c of p.chips) { M.add(bloco(c.w, c.h, z + (c.qfp ? 0.12 : 0), z + (c.qfp ? 1.5 : 0.9), 0.25, 0.16, 2), m.epoxi, c.x, c.y, 0); E.por(M, c.w - 0.6, c.h - 0.6, 12, laser(E.sorte), c.x, c.y, z + (c.qfp ? 1.52 : 0.92));
      if (c.qfp) for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const d of faixa(c.n, c.w * 0.86 / c.n)) { const g = ux ? 0 : PI / 2; pernas.push([c.x + ux * (c.w / 2 + 0.35) + (ux ? 0 : d), c.y + uy * (c.h / 2 + 0.35) + (uy ? 0 : d), z + 0.55, 0.75, 0.24, 0.16, g], [c.x + ux * (c.w / 2 + 0.72) + (ux ? 0 : d), c.y + uy * (c.h / 2 + 0.72) + (uy ? 0 : d), z + 0.05, 0.16, 0.24, 0.62, g], [c.x + ux * (c.w / 2 + 1.1) + (ux ? 0 : d), c.y + uy * (c.h / 2 + 1.1) + (uy ? 0 : d), z + 0.03, 0.8, 0.24, 0.15, g]); } }
    for (const { x, y, g } of p.soics) M.em([x, y, 0, 0, 0, g ? PI / 2 : 0], () => { M.add(bloco(3.9, 4.9, z + 0.12, z + 1.5, 0.15, 0.14, 2), m.epoxi); E.por(M, 3.4, 4.4, 12, laser(E.sorte), 0, 0, z + 1.52); for (const s of [1, -1]) for (const d of faixa(4, 1.27)) M.add(bloco(1, 0.42, z, z + 0.5, 0.05, 0.05, 2), m.estanho, s * 2.3, d, 0); });
    // os miúdos
    const grupo = M.grupo;
    grupo.add(instancias(cubo(), m.componente, p.miudos.map((q) => [q.x, q.y, z + 0.02, q.c * 0.9, q.l, q.h, q.giro, q.cor])), instancias(pontas(), m.estanho, p.miudos.map((q) => [q.x, q.y, z, q.c, q.l, q.h, q.giro])));
    // os miúdos sobre o substrato do processador
    const volta = []; for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const d of faixa(9, 2.7)) volta.push([-14 + ux * 15.3 + (ux ? 0 : d), 21 + uy * 15.3 + (uy ? 0 : d), z + 1.5, 1, 0.5, 0.45, ux ? 0 : PI / 2]);
    grupo.add(instancias(pontas(), m.estanho, volta), instancias(cubo(), m.componente, volta.map((v) => [...v.slice(0, 3), 0.9, 0.5, 0.45, v[6], 0xa98a62])));
    // o conector da memória, com as travas de mola; os contatos aparecem em fila
    for (const [y, alto] of [[-14.6, 4.2], [-8.4, 8.4]]) {
      M.add(bloco(73, 5.6, z, z + alto, 0.4, 0.25, 2), m.preto, -24, y, 0); for (let i = 0; i < 110; i++) pernas.push([-24 - 32 + i * 0.587, y + 3.1, z + 0.05, 0.26, 1.1, 0.3]);
      for (const s of [1, -1]) { M.add(bloco(2.6, 27, z + alto - 2.6, z + alto - 0.4, 0.5, 0.3, 2), m.preto, -24 + s * 35.6, y - 15.6, 0); M.add(bloco(0.5, 24, z + alto - 2.4, z + alto + 1.2, 0.15, 0.1, 2), m.estanho, -24 + s * 34.5, y - 16.4, 0); M.add(bloco(3.4, 3.2, z + alto + 0.6, z + alto + 1.2, 0.5, 0.2, 2), m.estanho, -24 + s * 34.6, y - 26.4, 0); }
    }
    // o conector do SSD e o pino do parafuso dele
    M.add(bloco(21.9, 6.6, z, z + 4.2, 0.5, 0.25, 2), m.preto, 48, 37.4, 0); for (const x of faixa(34, 0.56)) pernas.push([48 + x, 41, z + 0.05, 0.26, 1.2, 0.3]);
    M.add(varre(circ(2.7, 12), [[0, z], [0, z + 2.2, 0.2], [1.4, z + 2.2]], { fim: true }), m.ouro, 48, -46.2, 0);
    // a bateria do relógio, no suporte
    M.add(varre(circ(11, 22), [[3, z], [0, z, 0.3], [0, z + 2.6, 0.4], [0.9, z + 2.6]], {}), m.preto, 26, -43, 0); M.add(varre(circ(10, 26), [[0.4, z + 0.8], [0, z + 1, 0.2], [0, z + 3.3, 0.6], [1.1, z + 3.3, 0.2], [1.3, z + 3.5, 0.2], [3, z + 3.5]], { fim: true }), m.niquel, 26, -43, 0);
    M.add(bloco(3.4, 6, z + 3.5, z + 3.9, 0.4, 0.15, 2), m.estanho, 26, -34.4, 0); E.por(M, 7, 7, 12, (g) => { g.fillStyle = 'rgba(70,72,76,.8)'; g.font = '500 5px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('+', 3.5, 3.6); }, 26, -46, z + 3.53);
    // o módulo de rádio blindado, os dois conectores e os cabos das antenas
    M.add(bloco(17, 13.6, z, z + 0.8, 0.3, 0.1, 2), mat.placa, 27, 9, 0); M.add(bloco(15.4, 10.6, z + 0.8, z + 2.6, 0.7, 0.35, 3), m.niquel, 27, 10, 0); E.por(M, 9, 6, 12, (g, w, h) => { g.globalAlpha = 0.55; g.fillStyle = '#3b3d42'; for (let k = 0; k < 4; k++) { let x = 0.4; while (x < 5) { if (E.sorte() < 0.85) g.fillRect(x, 0.8 + k * 1.2, 0.34, 0.6); x += 0.48; } } for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) if (i === 0 || j === 11 || E.sorte() < 0.5) g.fillRect(5.6 + i * 0.25, 1.2 + j * 0.25, 0.25, 0.25); }, 27, 10.2, z + 2.62);
    for (const [x, cor] of [[21.4, m.preto], [24.4, pe]]) { M.add(disco(1.1, z + 0.8, z + 1.7, 0.2, 8), m.ouro, x, 3.4, 0);
      const fim = x < 22 ? [[16.4, -4, z + 2.6], [16, -22, z + 1.4], [15.4, -50, z + 1.6], [10, -56, z + 3], [4, -60.8, z + 5]] : [[18.4, -5, z + 3], [17.6, -22, z + 1.9], [15.6, -40, z + 3.4], [15.8, -52, z + 2], [25, -58.4, z + 2], [30, -63.4, z + 5]];
      M.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x, 3.4, z + 1.7], [x, 1.2, z + 2.7], ...fim].map((q) => new THREE.Vector3(...q))), 56, 0.55, 6), cor); }
    for (const x of [-8, 34]) { M.add(bloco(24, 0.5, z, z + 9, 0.2, 0.1, 2), m.preto, x, -63.6, 0); M.add(bloco(20, 0.2, z + 2, z + 7.6, 0.1, 0.05, 2), m.flex, x, -63.95, 0); }
    // a barra de pinos, o conector de fita e o do botão
    M.add(bloco(11, 4.4, z, z + 2.4, 0.2, 0.15, 2), m.preto, 12, -59, 0); for (const x of faixa(4, 2.54)) for (const y of [-1.1, 1.1]) M.add(bloco(0.6, 0.6, z, z + 7.4, 0.1, 0.12, 2), m.ouro, 12 + x, -59 + y, 0);
    M.add(bloco(13, 4, z, z + 2, 0.3, 0.2, 2), m.marfim, -8, 49, 0); M.add(bloco(13.4, 1.3, z + 0.4, z + 2.3, 0.2, 0.15, 2), m.preto, -8, 47.2, 0);
    grupo.add(instancias(cubo(), m.estanho, pernas));
    M.fechar(); return grupo;
  }

  /* ---------- a memória, o SSD e o dissipador ---------- */
  function memoria(E, espelho) { // a origem é o encaixe: o módulo entra inclinado e deita
    const m = materiais(), M = montador();
    M.em([0, -15, 0], () => { const d = ret(67.6, 30, 0.6, 2); M.add(face(d, [], 1.2), m.modulo); M.add(varre(d, [[0, 0], [0, 1.2]]), m.canto); M.add(face(d, [], 0, 0, -1), mat.placa);
      for (const x of faixa(4, 15.4)) { M.add(bloco(11, 10.4, 1.2, 2.2, 0.2, 0.14, 2), m.epoxi, x, -5, 0); E.por(M, 10, 9.6, 8, laser(E.sorte), x, -5, 2.22); }
      const mi = []; for (const x of faixa(22, 2.9)) if (Math.abs(x - 8) > 1.6) mi.push([x, 5.4 + (Math.round(x) % 2) * 0.8, 1.2, 1.05, 0.55, 0.5, PI / 2]);
      M.grupo.add(...[instancias(pontas(), m.estanho, mi), instancias(cubo(), m.componente, mi.map((v) => [...v.slice(0, 3), 0.9, 0.55, 0.5, v[6], espelho ? 0x1a1b1d : 0xa98a62]))].map((o) => { o.position.y = -15; return o; })); });
    return M.fechar();
  }
  function ssd(E) {
    const m = materiais(), M = montador(), d = ret(22, 80, 0.5, 2);
    M.em([0, -40, 0], () => { M.add(face(d, [], 0.8), m.cartao); M.add(varre(d, [[0, 0], [0, 0.8]]), m.preto); M.add(face(d, [], 0, 0, -1), m.preto);
      for (const [y, w, h] of [[22, 13, 13], [2, 14, 18], [-21, 14, 18]]) M.add(bloco(w, h, 0.8, 2, 0.25, 0.16, 2), m.epoxi, 0, y, 0);
      E.por(M, 12, 12, 10, laser(E.sorte), 0, 22, 2.02);
      E.por(M, 20, 46, 9, (g, w, h) => { // a etiqueta: barras, código e linhas miúdas, sem nome nem número
        g.fillStyle = '#eceae5'; g.beginPath(); g.roundRect(0, 0, w, h, 0.6); g.fill(); g.fillStyle = '#26272b';
        let x = 1.6; while (x < w - 1.8) { const l = 0.14 + E.sorte() * 0.34; g.fillRect(x, 2, l, 5); x += l + 0.16 + E.sorte() * 0.3; }
        for (let j = 0; j < 18; j++) for (let i = 0; i < 18; i++) if (i === 0 || j === 17 || E.sorte() < 0.5) g.fillRect(1.8 + i * 0.36, 10 + j * 0.36, 0.36, 0.36);
        for (let k = 0; k < 17; k++) { let q = k < 5 ? 10 : 1.8; const y = 10.4 + (k < 5 ? k * 1.4 : 1.4 + k * 1.75); const ate = w - 1.6 - E.sorte() * 7; g.globalAlpha = 0.8; while (q < ate) { const l = 0.5 + E.sorte() * 1.8; g.fillRect(q, y, l, 0.62); q += l + 0.45; } } g.globalAlpha = 1;
        g.fillStyle = '#DA291C'; g.fillRect(0, h - 2.2, w, 0.7);
      }, 0, -9, 2.05);
      const mi = [[-8, 32], [-6, 32], [-4, 32], [5, 32.4], [7, 32.4], [-9, 12.6], [-9, 14.4], [9, 13], [9, 15], [9, 28], [9, 26], [-8.6, 26]].map(([x, y]) => [x, y - 40, 0.8, 1.05, 0.55, 0.5, PI / 2]);
      M.grupo.add(instancias(pontas(), m.estanho, mi), instancias(cubo(), m.componente, mi.map((v) => [...v.slice(0, 3), 0.9, 0.55, 0.5, v[6], 0xa98a62]))); });
    // o parafuso dele, na ponta
    M.add(varre(circ(2.6, 14), [[0, 0.8], [0, 1.9, 0.5], [1.2, 1.9]], { fim: true }), m.aco, 0, -80.6, 0); M.add(face(cruzeta(1.5, 0.34), [], 1.93), mat.fundo, 0, -80.6, 0, 0, 0, 0.5);
    return M.fechar();
  }
  const cruzeta = (a, b) => K.poligono([[-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b]]);
  function dissipador() { // a origem é a face de baixo, no centro
    const m = materiais(), M = montador(), w = 56, h = 50;
    M.add(bloco(27, 27, -0.6, 0.6, 1.5, 0.2, 3), mat.cobre); M.add(bloco(w, h, 0.4, 3.4, 2.4, 0.4, 4), m.aluminio);
    for (const x of faixa(17, 3.05)) for (const [y, l] of [[-16.6, 14.6], [0, 15.4], [16.6, 14.6]]) { if (Math.abs(x) > 21 && y) continue; M.add(bloco(0.95, l, 3.2, 21, 0.2, 0.18, 2), m.aletas, x, y, 0); }
    return M.fechar();
  }
  function helice(r, e, z0, z1, voltas) { // a mola: um tubo de quatro lados, leve
    class Volta extends THREE.Curve { getPoint(t, p = new THREE.Vector3()) { const a = t * voltas * TAU; return p.set(r * Math.cos(a), r * Math.sin(a), z0 + (z1 - z0) * t); } }
    return new THREE.TubeGeometry(new Volta(), voltas * 12, e, 4, false);
  }
  const CANTOS = [-24, 24].flatMap((x) => [-21, 21].map((y) => [x, y]));
  function presilhas() { // os quatro parafusos de mola do dissipador
    const m = materiais(), M = montador();
    for (const [x, y] of CANTOS) { M.add(helice(2, 0.3, 3.6, 9.3, 4), m.aco, x, y, 0); parafuso(M, x, y, 9.4, 2.9, 1.1, -1); }
    return M.fechar();
  }
  function parafuso(M, x, y, z, r, haste, ate) { // de cabeça para cima; a rosca é um perfil de dentes
    const m = materiais(); M.add(varre(circ(r, 7), [[r - haste, z], [0, z, 0.2], [0, z + r * 0.62, r * 0.4], [r * 0.7, z + r * 0.62]], { fim: true }), m.aco, x, y, 0); M.add(face(cruzeta(r * 0.6, r * 0.14), [], z + r * 0.62 + 0.03), mat.fundo, x, y, 0, 0, 0, 0.4);
    const dentes = [[0.5, ate], [0, ate + 0.6]]; for (let q = ate + 0.6; q < z - 0.7; q += 1.3) dentes.push([-0.02, q + 0.1], [0.34, q + 0.65]); dentes.push([0, z]);
    M.add(varre(circ(haste, 3), dentes, { inicio: true }), m.aco, x, y, 0);
  }
  function parafusos() { // os quatro que fecham a caixa, por baixo: a origem é a face de baixo da base
    const M = montador(); for (const [x, y] of FIXA) M.em([x, y + PY, 0, PI, 0, 0], () => parafuso(M, 0, 0, 0, 3, 1.5, -26));
    return M.fechar();
  }

  /* ---------- a central inteira. interior: só a que se monta leva a placa; fechada, ninguém a vê ---------- */
  function central({ interior = false } = {}) {
    const g = new THREE.Group(), mesa = new THREE.Group(); mesa.rotation.x = -PI / 2; g.add(mesa);
    const base = caixaBase(), { g: tampa, luz } = caixaTampa(); mesa.add(base, tampa);
    const vista = { theta: -0.55, phi: 1.08 }, agir = (s) => { luz.material.opacity = 0.8 + 0.2 * Math.cos(s * 1.6); };
    if (!interior) { const M = montador(); M.em([0, PY + 1, PZ + ESP], () => portas(M, materiaisDeFora())); mesa.add(M.fechar()); return { grupo: g, agir, vista }; }

    const E = etiquetas(), z = PZ + ESP;
    /* As peças, na ordem em que se monta: onde ficam, de onde vêm (o quanto acima, e o giro da que entra inclinada) e em
       que trecho da rolagem encaixam. Os trechos se sobrepõem: uma ainda chega e a outra já parte. */
    const pecas = [
      { o: placaMontada(E), a: [0, PY, PZ], sobe: 46, trecho: [0.04, 0.32] },
      { o: ssd(E), a: [48, PY + 35.4, z + 2.2], sobe: 74, giro: -0.42, trecho: [0.22, 0.46] },
      { o: memoria(E, false), a: [-24, PY - 14.2, z + 2], sobe: 74, giro: -0.42, trecho: [0.27, 0.5] },
      { o: memoria(E, true), a: [-24, PY - 8, z + 6.2], sobe: 88, giro: -0.42, trecho: [0.33, 0.56] },
      { o: dissipador(), a: [-14, PY + 21, z + 3.4], sobe: 104, trecho: [0.44, 0.7] },
      { o: presilhas(), a: [-14, PY + 21, z + 3.4], sobe: 124, trecho: [0.5, 0.76] },
      { o: tampa, a: [0, 0, 0], sobe: 238, trecho: [0.6, 0.93] },
      { o: parafusos(), a: [0, 0, PE], sobe: -44, trecho: [0.76, 1] },
    ];
    for (const p of pecas) if (p.o !== tampa) mesa.add(p.o);
    const explodir = (solta) => { for (const { o, a, sobe, giro = 0, trecho: [i, f] } of pecas) { const t = curva((1 - solta - i) / (f - i)); o.position.set(a[0], a[1], a[2] + sobe * (1 - t)); o.rotation.x = giro * (1 - curva((1 - solta - i - (f - i) * 0.45) / ((f - i) * 0.55))); } };
    explodir(0);
    /* A câmera acompanha: começa do alto, de lado, e desce até o ângulo da imagem fixa. Os pontos são os que o quadro
       tem de caber (os cantos de cada peça, no sistema do modelo, com o y para cima). */
    const pontos = (p) => { const s = []; const por = (x, y, h0, h1, l) => { for (const a of [1, -1]) for (const b of [1, -1]) s.push([x + a * l, h0, -(y + b * l)], [x + a * l, h1, -(y + b * l)]); };
      por(0, 0, 0, 8, 70); const alto = pecas[4].o.position.z + 24, junto = Math.max(1 - curva(p / 0.2), curva((p - 0.56) / 0.26)); // a tampa sai por cima do quadro enquanto a placa é o assunto
      const h = junto * pecas[6].o.position.z + (1 - junto) * Math.min(pecas[6].o.position.z, alto - ALT); por(0, 0, h + JUNTA, h + ALT, 70); const q = pecas[7].o.position.z; por(0, PY, q - 2, q, 56); const d = pecas[5].o.position.z; por(-14, PY + 21, d - 4, d + 17, 27); return s; };
    const camera = (p) => { const t = curva(p), d = curva((p - 0.1) / 0.9); return { theta: vista.theta + (1 - d) * 1.2, phi: vista.phi - (1 - t) * 0.2 }; };
    return { grupo: g, explodir, camera, pontos, agir, vista };
  }
  // o que dá para fazer antes, em pedaços curtos
  central.passos = [projeto, () => pintar('placa'), () => pintar('modulo'), () => pintar('cartao'), materiais];
  return central;

  function materiaisDeFora() { return { aluminio: mat.niquel, estanho: mat.niquel, ouro: mat.dourado, preto: mat.liso, aco: mat.aco }; }
}
