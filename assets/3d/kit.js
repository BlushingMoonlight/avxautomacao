/* O kit de modelagem do 3D dos aparelhos (DEC-248 e DEC-253): as formas, os materiais e as gravações que todos os modelos usam.
   Para quem: o assets/3d/modelos.js e o assets/3d/central.js. Tudo é código (nenhum arquivo de modelo nem de textura), em milímetros.

   A peça de base é a varredura: um contorno fechado (retângulo, círculo ou polígono, de cantos redondos) percorre um
   perfil de pares [recuo, altura, raio do canto]. As normais saem da conta, não da média das faces: por isso o canto é
   liso em qualquer aproximação e a face plana continua plana no reflexo. O mesmo desenho faz corpo, chanfro, sulco,
   rebaixo e furo. O montador junta as peças de mesmo material numa malha só (poucas chamadas de desenho no celular). */

export function criarKit(THREE) {
  const TAU = Math.PI * 2;

  /* ---------- contornos (sentido anti-horário, visto da frente) ---------- */
  // Polígono de cantos redondos: contorno(recuo) devolve os pontos [x, y, nx, ny]; o recuo negativo cresce. O canto
  // [x, y, raio] tem raio próprio; o canto para dentro fica vivo.
  function poligono(pts, r = 0, passos = 14) {
    const n = pts.length;
    const arestas = pts.map((p, k) => {
      const q = pts[(k + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy);
      return { nx: dy / l, ny: -dx / l, d: (p[0] * dy - p[1] * dx) / l };
    });
    const cruza = (a, b, folga) => {
      const det = a.nx * b.ny - a.ny * b.nx, da = a.d - folga, db = b.d - folga;
      return [(da * b.ny - db * a.ny) / det, (a.nx * db - b.nx * da) / det];
    };
    let concavo = false;
    const f = (recuo) => {
      const s = [];
      for (let k = 0; k < n; k++) {
        const a = arestas[(k + n - 1) % n], b = arestas[k];
        const giro = Math.atan2(a.nx * b.ny - a.ny * b.nx, a.nx * b.nx + a.ny * b.ny);
        if (giro < 0) { concavo = true; const [x, y] = cruza(a, b, recuo); s.push([x, y, a.nx, a.ny], [x, y, b.nx, b.ny]); continue; }
        const R = Math.max(0, (pts[k][2] ?? r) - recuo), [cx, cy] = cruza(a, b, recuo + R), m = Math.max(2, Math.ceil(passos * giro / (Math.PI / 2)));
        const a0 = Math.atan2(a.ny, a.nx);
        for (let j = 0; j <= m; j++) { const t = a0 + giro * j / m, c = Math.cos(t), z = Math.sin(t); s.push([cx + R * c, cy + R * z, c, z]); }
      }
      return s;
    };
    f(0); f.concavo = concavo;
    return f;
  }
  const ret = (w, h, r = 0, passos) => poligono([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], Math.min(r, w / 2, h / 2), passos);
  const circ = (r, passos = 24) => ret(2 * r, 2 * r, r, passos);
  /* O retângulo de canto contínuo: a curva entra e sai do lado reto sem salto de curvatura (o arco de círculo salta, e o
     reflexo quebra ali). r é o raio do círculo que passa pelo mesmo canto; com r igual à metade, volta a ser círculo. */
  function cont(w, h, r, passos = 22) {
    return (recuo) => {
      const a = w / 2 - recuo, b = h / 2 - recuo, q = Math.max(0.02, Math.min(r, w / 2, h / 2) - recuo), e = Math.min(1.528 * q, a, b);
      const n = Math.max(2, Math.log(2) / -Math.log(1 - 0.29289 * q / e)), quarto = [];
      for (let j = 0; j <= passos; j++) {
        const t = (Math.PI / 2) * j / passos, u = j === passos ? 0 : Math.pow(Math.cos(t), 2 / n), v = j ? Math.pow(Math.sin(t), 2 / n) : 0;
        const x = Math.pow(u, n - 1), y = Math.pow(v, n - 1), l = Math.hypot(x, y); quarto.push([a - e + e * u, b - e + e * v, x / l, y / l]);
      }
      const volta = quarto.slice().reverse();
      return [...quarto, ...volta.map(([x, y, i, k]) => [-x, y, -i, k]), ...quarto.map(([x, y, i, k]) => [-x, -y, -i, -k]), ...volta.map(([x, y, i, k]) => [x, -y, i, -k])];
    };
  }
  // O mesmo contorno noutro lugar da face.
  const em = (c, x, y) => { const f = (i) => c(i).map((p) => [p[0] + x, p[1] + y, p[2], p[3]]); f.concavo = c.concavo; return f; };

  /* ---------- o perfil com os cantos arredondados ---------- */
  function suavizar(perfil) {
    const p = perfil.map(([i, z, r = 0]) => ({ o: -i, z, r })), s = [];
    const dir = (a, b) => { const x = b.o - a.o, y = b.z - a.z, l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l, l }; };
    for (let k = 0; k < p.length; k++) {
      const a = k > 0 ? dir(p[k - 1], p[k]) : null, b = k < p.length - 1 ? dir(p[k], p[k + 1]) : null;
      const n1 = a && [a.y, -a.x], n2 = b && [b.y, -b.x];
      if (!a) { s.push([p[k].o, p[k].z, ...n2]); continue; }
      if (!b) { s.push([p[k].o, p[k].z, ...n1]); continue; }
      const giro = Math.atan2(a.x * b.y - a.y * b.x, a.x * b.x + a.y * b.y);
      if (Math.abs(giro) < 1e-4) { s.push([p[k].o, p[k].z, ...n1]); continue; }
      if (p[k].r <= 0) { s.push([p[k].o, p[k].z, ...n1], [p[k].o, p[k].z, ...n2]); continue; }
      const tg = Math.tan(Math.abs(giro) / 2), t = Math.min(p[k].r * tg, a.l * 0.499, b.l * 0.499), r = t / tg, lado = giro > 0 ? 1 : -1;
      const cx = p[k].o - a.x * t - lado * r * n1[0], cz = p[k].z - a.y * t - lado * r * n1[1];
      const m = r < 0.35 ? 2 : Math.max(2, Math.ceil(Math.abs(giro) / (r < 1.2 ? 0.4 : 0.2))), a0 = Math.atan2(n1[1], n1[0]);
      for (let j = 0; j <= m; j++) { const q = a0 + giro * j / m, c = Math.cos(q), e = Math.sin(q); s.push([cx + lado * r * c, cz + lado * r * e, c, e]); }
    }
    return s;
  }

  // A tangente vai junto: sem ela, o escovado muda de rumo a cada face e o anel de metal parece facetado de perto.
  function geo(pos, nor, uv, ind, tan) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('tangent', new THREE.Float32BufferAttribute(tan, 4));
    g.setIndex(ind); return g;
  }

  /* A varredura. O perfil vai de trás para a frente por fora (e desce por dentro, no rebaixo). fim e inicio tapam as
     pontas; abre deixa sem parede os lados planos daquelas direções (para a parede com furos de verdade entrar); o UV fica em milímetros: ao longo do contorno (o escovado acompanha a volta) e do perfil. */
  function varre(contorno, perfil, { inicio = false, fim = false, abre = [] } = {}) {
    const pos = [], nor = [], uv = [], tan = [], ind = [], pf = suavizar(perfil);
    let v = 0, nv = 0;
    pf.forEach(([o, z, no, nz], j) => {
      const an = contorno(-o); let u = 0; nv = an.length + 1;
      if (j) v += Math.hypot(o - pf[j - 1][0], z - pf[j - 1][1]);
      for (let k = 0; k < nv; k++) {
        const q = an[k % an.length];
        if (k) { const w = an[k - 1]; u += Math.hypot(q[0] - w[0], q[1] - w[1]); }
        pos.push(q[0], q[1], z); nor.push(q[2] * no, q[3] * no, nz); uv.push(u, v); tan.push(-q[3], q[2], 0, 1);
      }
      if (j) { const A = (j - 1) * nv, B = j * nv; const reta = no > 0.999 && pf[j - 1][2] > 0.999;
        for (let k = 0; k < nv - 1; k++) {
          const a = an[k], b = an[(k + 1) % an.length];
          if (reta && abre.some(([x, y]) => a[2] * x + a[3] * y > 0.9999 && b[2] * x + b[3] * y > 0.9999)) continue;
          ind.push(A + k, A + k + 1, B + k + 1, A + k, B + k + 1, B + k);
        } }
    });
    const tampar = ([o, z], sinal) => {
      const f = face(contorno, [], z, -o, sinal), b = pos.length / 3;
      pos.push(...f.attributes.position.array); nor.push(...f.attributes.normal.array); uv.push(...f.attributes.uv.array); tan.push(...f.attributes.tangent.array);
      for (const i of f.index.array) ind.push(b + i);
    };
    if (inicio) tampar(pf[0], -1);
    if (fim) tampar(pf[pf.length - 1], 1);
    return geo(pos, nor, uv, ind, tan);
  }
  /* O seixo: a superfície abaulada, sem face plana (o corpo dos sensores). O perfil é uma curva [s, z]: s é a escala do
     contorno (1 na borda, 0 no meio) e z a altura; a normal sai da conta. arco(alto, m, k) é o abaulado: m maior deixa
     o meio mais plano, k maior deixa a borda mais cheia. */
  const arco = (alto, m = 2.6, k = 2, de = 1, ate = 0, passos = 26) => { // só o trecho de s = de até s = ate
    const t0 = Math.acos(Math.pow(de, m / 2)), t1 = Math.acos(Math.pow(ate, m / 2));
    return Array.from({ length: passos + 1 }, (_, j) => { const t = t0 + (t1 - t0) * j / passos; return [Math.pow(Math.max(0, Math.cos(t)), 2 / m), alto * Math.pow(Math.max(0, Math.sin(t)), 2 / k)]; });
  };
  function seixo(contorno, curva, z0 = 0) {
    const base = contorno(0), nv = base.length + 1, pos = [], nor = [], uv = [], tan = [], ind = [];
    curva.forEach(([s, z], j) => {
      const a = curva[Math.max(0, j - 1)], b = curva[Math.min(curva.length - 1, j + 1)], ds = a[0] - b[0], dz = b[1] - a[1];
      for (let k = 0; k < nv; k++) {
        const q = base[k % base.length], d = dz / Math.max(1e-6, q[0] * q[2] + q[1] * q[3]); let n = [q[2] * d, q[3] * d, ds];
        if (s < 1e-4) n = [0, 0, 1]; const l = Math.hypot(...n) || 1;
        pos.push(q[0] * s, q[1] * s, z0 + z); nor.push(n[0] / l, n[1] / l, n[2] / l); uv.push(q[0] * s, q[1] * s); tan.push(-q[3], q[2], 0, 1);
      }
      if (j) { const A = (j - 1) * nv, B = j * nv; for (let k = 0; k < nv - 1; k++) ind.push(A + k, A + k + 1, B + k + 1, A + k, B + k + 1, B + k); }
    });
    return geo(pos, nor, uv, ind, tan);
  }
  // A face plana, com furos de verdade.
  function face(contorno, furos = [], z = 0, recuo = 0, sinal = 1) {
    const pt = (c, i) => { const s = []; for (const p of c(i)) { const u = s[s.length - 1]; if (!u || Math.hypot(u.x - p[0], u.y - p[1]) > 1e-4) s.push(new THREE.Vector2(p[0], p[1])); } if (s.length > 1 && s[0].distanceTo(s[s.length - 1]) < 1e-4) s.pop(); return s; };
    const fora = pt(contorno, recuo), dentro = furos.map((f) => pt(f, 0).reverse());
    const tri = THREE.ShapeUtils.triangulateShape(fora, dentro), todos = [fora, ...dentro].flat();
    const pos = [], nor = [], uv = [], tan = [];
    for (const p of todos) { pos.push(p.x, p.y, z); nor.push(0, 0, sinal); uv.push(p.x, p.y); tan.push(1, 0, 0, sinal); }
    return geo(pos, nor, uv, tri.flatMap(([a, b, c]) => (sinal > 0 ? [a, b, c] : [a, c, b])), tan);
  }
  // O bloco de cantos e quinas redondas, de z0 a z1.
  function bloco(w, h, z0, z1, r, q = 0.6, passos) {
    const e = Math.min(q * 1.6 + 0.01, w / 2.2, h / 2.2);
    return varre(ret(w, h, r, passos), [[e, z0], [0, z0, q], [0, z1, q], [e, z1]], { inicio: true, fim: true });
  }
  const disco = (r, z0, z1, q = 0.6, passos) => bloco(2 * r, 2 * r, z0, z1, r, q, passos);
  // O furo (ou rebaixo) aberto numa face na altura z: a quina quebrada, a parede e o fundo.
  const furo = (c, z, fundo, q = 0.4, tapa = true) => varre(c, [[-q * 1.5, z], [0, z, q], [0, fundo, q * 0.5], [Math.max(q, 0.2), fundo]], { fim: tapa });
  // O anel de secção redonda (tubo) e o fio que segue pontos.
  const tubo = (pontos, r, lados = 12, fechado = false) => {
    const c = new THREE.CatmullRomCurve3(pontos.map((p) => new THREE.Vector3(...p)), fechado);
    const g = new THREE.TubeGeometry(c, Math.max(24, pontos.length * 12), r, lados, fechado); const L = c.getLength(), u = g.attributes.uv;
    for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * L, u.getY(i) * TAU * r); return g;
  };

  /* ---------- texturas feitas na hora (repetem sem emenda; sorteio fixo, para a imagem sair sempre igual) ---------- */
  let semente = 7; const sorte = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
  function relevo(n, altura, forca) { // o mapa de normais de um relevo
    const d = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = (altura[y * n + (x + 1) % n] - altura[y * n + (x + n - 1) % n]) * forca, dy = (altura[((y + 1) % n) * n + x] - altura[((y + n - 1) % n) * n + x]) * forca;
      const l = 1 / Math.hypot(dx, dy, 1), i = (y * n + x) * 4;
      d[i] = 127.5 - 127.5 * dx * l; d[i + 1] = 127.5 - 127.5 * dy * l; d[i + 2] = 127.5 + 127.5 * l; d[i + 3] = 255;
    }
    const t = new THREE.DataTexture(d, n, n);
    Object.assign(t, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
    return t;
  }
  function borrar(a, n, rx, ry) {
    const passa = (e, r, px, py) => { if (!r) return e; const s = new Float32Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let t = 0; for (let k = -r; k <= r; k++) t += e[((y + k * py + n) % n) * n + (x + k * px + n) % n]; s[y * n + x] = t / (2 * r + 1); } return s; };
    return passa(passa(a, rx, 1, 0), ry, 0, 1);
  }
  const ruido = (n) => Float32Array.from({ length: n * n }, sorte);
  const grao = relevo(128, borrar(ruido(128), 128, 1, 1), 1.1); grao.repeat.set(1 / 5, 1 / 5);
  const risco = relevo(256, borrar(ruido(256), 256, 40, 0), 2.6); risco.repeat.set(1 / 40, 1 / 22);
  const trama = (() => { // o tecido da cortina
    const n = 64, a = new Float32Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / 8 * Math.PI, w = y / 8 * Math.PI, c = (Math.floor(x / 8) + Math.floor(y / 8)) % 2; a[y * n + x] = (c ? Math.abs(Math.sin(u)) : Math.abs(Math.sin(w))) + sorte() * 0.25; }
    const t = relevo(n, a, 0.9); t.repeat.set(1 / 9, 1 / 9); return t;
  })();

  /* ---------- os materiais da linha (DEC-253: tudo branco) ----------
     O corpo é o branco fosco; o que encosta na mão ou na luz é o branco liso; as teclas e as tomadas, o vidro branco.
     A junta é um cinza (a sombra da emenda). Só a lente, a tela, o furo, o contato e o LED têm o tom do material real.
     O albedo fica em torno de 0,8, e não em 1: é o que deixa lugar para a sombra e para o brilho sem estourar. */
  const V2 = (x) => new THREE.Vector2(x, x);
  const F = (o) => new THREE.MeshPhysicalMaterial(o), S = (o) => new THREE.MeshStandardMaterial(o);
  const mat = {
    branco: S({ color: 0xebebea, roughness: 0.5, normalMap: grao, normalScale: V2(0.07) }), // o corpo: plástico fosco
    brancoLiso: F({ color: 0xececea, roughness: 0.27, clearcoat: 0.35, clearcoatRoughness: 0.22 }), // botões, tampas e miolos
    vidroBranco: F({ color: 0xf0f1f0, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, ior: 1.52 }),
    bordaVidro: F({ color: 0xd3dcd9, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.04, ior: 1.52 }), // o vidro visto de topo: esverdeado
    perola: S({ color: 0xc9cac9, roughness: 0.55, normalMap: grao, normalScale: V2(0.1) }), // o cinza claro: bases, bornes e pés
    junta: S({ color: 0x77787a, roughness: 0.9 }), // a emenda entre duas peças
    aluminio: S({ color: 0xd6d8da, metalness: 0.75, roughness: 0.4, normalMap: grao, normalScale: V2(0.12) }),
    opala: F({ color: 0xf4f4f1, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.16, emissive: 0xf1f3f6, emissiveIntensity: 0.07 }), // a lente do infravermelho
    papel: S({ color: 0xc4c6c0, roughness: 0.62 }), // o visor de papel eletrônico
    vidro: F({ color: 0x08090a, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.02, ior: 1.52 }),
    borda: F({ color: 0x5b6466, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.04, ior: 1.52 }), // o vidro visto de topo: mais claro
    escovado: F({ color: 0xa9aaaf, metalness: 1, roughness: 0.3, normalMap: risco, normalScale: V2(0.45), anisotropy: 0.55 }),
    tubo: S({ color: 0xa9aaaf, metalness: 1, roughness: 0.27, normalMap: risco, normalScale: V2(0.5) }),
    escuro: F({ color: 0x55565c, metalness: 1, roughness: 0.34, normalMap: risco, normalScale: V2(0.7), anisotropy: 0.5 }), // o escovado grafite
    anodizado: S({ color: 0x65666d, metalness: 1, roughness: 0.42, normalMap: grao, normalScale: V2(0.25) }),
    fosco: S({ color: 0x212226, roughness: 0.54, normalMap: grao, normalScale: V2(0.3) }),
    liso: F({ color: 0x141518, roughness: 0.36, clearcoat: 0.25, clearcoatRoughness: 0.3 }),
    borracha: S({ color: 0x101011, roughness: 0.92, normalMap: grao, normalScale: V2(0.4) }),
    fundo: S({ color: 0x0b0b0d, roughness: 0.85 }), // o que fica dentro do rebaixo
    furo: new THREE.MeshBasicMaterial({ color: 0x010101 }),
    claro: S({ color: 0xcfccc5, roughness: 0.52, normalMap: grao, normalScale: V2(0.35) }),
    niquel: S({ color: 0xd4d2cc, metalness: 1, roughness: 0.2 }),
    aco: S({ color: 0x9a9ba0, metalness: 1, roughness: 0.28 }),
    dourado: S({ color: 0xdcae5c, metalness: 1, roughness: 0.24 }),
    cobre: S({ color: 0xc27c50, metalness: 1, roughness: 0.3 }),
    leitoso: F({ color: 0xe9e6df, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.2, emissive: 0xe9e6df, emissiveIntensity: 0.05 }),
    fume: F({ color: 0x1a0b0c, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 }), // a janela do infravermelho
    rubro: F({ color: 0xb01a10, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0xDA291C, emissiveIntensity: 0.35 }),
    placa: S({ color: 0x0f1d19, metalness: 0.2, roughness: 0.5 }),
    chip: S({ color: 0x17181a, roughness: 0.42 }),
    tecido: S({ color: 0xe9e5dc, roughness: 0.95, normalMap: trama, normalScale: V2(0.6), side: THREE.DoubleSide, vertexColors: true }),
    led: new THREE.MeshBasicMaterial({ color: 0xDA291C, toneMapped: false }),
  };

  /* ---------- as gravações (a logo, os ícones, a tela): desenho nítido num plano rente à peça ---------- */
  const FONTE = 'Inter, "Helvetica Neue", Arial, sans-serif';
  const COR = { claro: '#ECE8E1', medio: '#B6B2AA', discreto: '#8D8980', escuro: '#3a3a3e', avx: '#DA291C', traco: '#77787c', fino: '#a2a3a6' }; // traco e fino: a gravação no branco
  function gravura(w, h, desenhar, pxmm = 10) {
    const c = document.createElement('canvas'); c.width = Math.round(w * pxmm); c.height = Math.round(h * pxmm);
    const g = c.getContext('2d'); g.scale(pxmm, pxmm); g.translate(w / 2, h / 2); g.lineCap = g.lineJoin = 'round';
    desenhar(g, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.renderOrder = 2; m.userData.proprio = true;
    return m;
  }
  const texto = (g, s, x, y, tam, cor, peso = 500, alinha = 'center') => { g.font = `${peso} ${tam}px ${FONTE}`; g.textAlign = alinha; g.textBaseline = 'alphabetic'; g.fillStyle = cor; g.fillText(s, x, y); return g.measureText(s).width; };
  function desenharLogo(g, x, y, alt, cor) { // a logo "AVX.": as letras e o ponto em Vermelho AVX, centrada em x
    const tam = alt / 0.727; g.font = `600 ${tam}px ${FONTE}`; const l = g.measureText('AVX').width, r = alt * 0.115, tudo = l + r * 2.9;
    texto(g, 'AVX', x - tudo / 2, y + alt / 2, tam, cor, 600, 'left');
    g.fillStyle = COR.avx; g.beginPath(); g.arc(x + tudo / 2 - r, y + alt / 2 - r, r, 0, TAU); g.fill();
  }
  const logo = (alt, cor = COR.medio) => gravura(alt * 4, alt * 1.6, (g) => desenharLogo(g, 0, 0, alt, cor), 160 / (alt * 1.6));
  // O LED: o ponto aceso com um halo curto.
  const led = (r = 0.7, cor = '218,41,28') => gravura(r * 8, r * 8, (g) => {
    const h = g.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 3.8); h.addColorStop(0, `rgba(${cor},.5)`); h.addColorStop(0.45, `rgba(${cor},.12)`); h.addColorStop(1, `rgba(${cor},0)`);
    g.fillStyle = h; g.fillRect(-r * 4, -r * 4, r * 8, r * 8);
    g.fillStyle = `rgb(${cor})`; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    const b = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.8); b.addColorStop(0, 'rgba(255,235,225,.85)'); b.addColorStop(1, 'rgba(255,235,225,0)'); g.fillStyle = b; g.fill();
  }, 64 / (r * 8) * 1.5);

  /* ---------- o montador ---------- */
  function tangentes(g) { // para a esfera, o tubo e a lente, que não vêm da varredura
    const n = g.attributes.normal, t = new Float32Array(n.count * 4);
    for (let i = 0; i < n.count; i++) { let x = n.getZ(i), z = -n.getX(i); const l = Math.hypot(x, z); if (l < 1e-3) { x = 1; z = 0; } else { x /= l; z /= l; } t.set([x, 0, z, 1], i * 4); }
    g.setAttribute('tangent', new THREE.BufferAttribute(t, 4)); return g;
  }
  function montador() {
    const lotes = new Map(), grupo = new THREE.Group(), v = new THREE.Vector3(), um = new THREE.Vector3(1, 1, 1), q = new THREE.Quaternion(), eu = new THREE.Euler();
    let base = new THREE.Matrix4();
    const lugar = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(v.set(x, y, z), q.setFromEuler(eu.set(rx, ry, rz)), um);
    const M = {
      grupo,
      // um quadro: tudo o que entra dentro de fn fica naquele lugar e naquele giro
      em(pos, fn) { const antes = base; base = base.clone().multiply(lugar(...pos)); fn(); base = antes; return M; },
      add(peca, material, ...pos) { const c = (peca.attributes.tangent ? peca.clone() : tangentes(peca.clone())).applyMatrix4(base.clone().multiply(lugar(...pos))); if (!lotes.has(material)) lotes.set(material, []); lotes.get(material).push(c); return M; },
      solto(o, ...pos) { base.clone().multiply(lugar(...pos)).decompose(o.position, o.quaternion, o.scale); grupo.add(o); return o; }, // gravação ou parte que se mexe
      fechar() {
        for (const [material, gs] of lotes) {
          let nv = 0, ni = 0; for (const g of gs) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
          const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), u = new Float32Array(nv * 2), t = new Float32Array(nv * 4), d = new Uint32Array(ni); let a = 0, b = 0;
          for (const g of gs) {
            p.set(g.attributes.position.array, a * 3); n.set(g.attributes.normal.array, a * 3); u.set(g.attributes.uv.array, a * 2); t.set(g.attributes.tangent.array, a * 4);
            const c = g.index ? g.index.count : g.attributes.position.count; for (let i = 0; i < c; i++) d[b + i] = a + (g.index ? g.index.array[i] : i);
            a += g.attributes.position.count; b += c;
          }
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('tangent', new THREE.BufferAttribute(t, 4)); g.setIndex(new THREE.BufferAttribute(d, 1));
          const malha = new THREE.Mesh(g, material); malha.castShadow = malha.receiveShadow = !material.isMeshBasicMaterial; grupo.add(malha);
        }
        lotes.clear(); return grupo;
      },
    };
    return M;
  }
  return { TAU, poligono, ret, cont, circ, em, varre, seixo, arco, face, bloco, disco, furo, tubo, mat, COR, gravura, texto, desenharLogo, logo, led, montador };
}
