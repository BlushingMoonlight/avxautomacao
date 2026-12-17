/* Os modelos 3D da AVX feitos em código (procedurais), um por família.
   Para quem: o motor do 3D do site (assets/3d/motor.js) e o gerador das imagens (scripts/3d_imagens.mjs), vindos do
   protótipo aprovado (DEC-239). Não usa arquivo de modelo nem textura baixada:
   cada peça é geometria simples do three.js com materiais baratos (vidro preto com clearcoat, sem transmission;
   alumínio; anodizado; LED por emissive). A logo "AVX." é desenhada num canvas.

   Uso: const M = criarModelos(THREE); const m = M.criar('avx-touchpad', { teclas: 3 });
   m.grupo é o Object3D; m.explodir(p) (só a central) separa as peças (p = 0 montada, 1 separada);
   m.abrir(t) (só o AVX-CamLift, DEC-240) abre a tampa e baixa a câmera (t = 0 fechado, 1 aberto); ele é desenho,
   nunca foto do produto (DEC-232). Medidas em unidades livres (o AVX-CamLift, em escala):
   o visor normaliza o tamanho de cada modelo. */

export function criarModelos(THREE) {
  const AVX = 0xDA291C;

  /* ---------- materiais (um conjunto para todos os modelos) ---------- */
  const mat = {
    vidro: new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, ior: 1.5 }),
    aluminio: new THREE.MeshStandardMaterial({ color: 0xc4c4c8, metalness: 1, roughness: 0.34 }),
    escovado: new THREE.MeshPhysicalMaterial({ color: 0xbdbdc1, metalness: 1, roughness: 0.4, anisotropy: 0.6 }),
    anodizado: new THREE.MeshStandardMaterial({ color: 0x2b2c30, metalness: 1, roughness: 0.42 }),
    grafite: new THREE.MeshStandardMaterial({ color: 0x222226, metalness: 0.1, roughness: 0.62 }),
    fosco: new THREE.MeshStandardMaterial({ color: 0xe6e3dd, metalness: 0, roughness: 0.55 }),
    lente: new THREE.MeshPhysicalMaterial({ color: 0xdcd9d2, metalness: 0, roughness: 0.3, clearcoat: 0.6 }),
    preto: new THREE.MeshStandardMaterial({ color: 0x060607, metalness: 0, roughness: 0.85 }),
    placa: new THREE.MeshStandardMaterial({ color: 0x1b2420, metalness: 0.2, roughness: 0.6 }),
    chip: new THREE.MeshStandardMaterial({ color: 0x101012, metalness: 0.3, roughness: 0.35 }),
    divisoria: new THREE.MeshBasicMaterial({ color: 0x34343a, toneMapped: false }),
    ledVermelho: new THREE.MeshStandardMaterial({ color: AVX, emissive: AVX, emissiveIntensity: 2.2 }),
    ledBranco: new THREE.MeshStandardMaterial({ color: 0xf3ece0, emissive: 0xf3ece0, emissiveIntensity: 0.9 }),
    ledBrancoFraco: new THREE.MeshBasicMaterial({ color: 0x8a857c, toneMapped: false }),
  };

  /* ---------- texturas desenhadas no navegador ---------- */
  function texturaLogo(cor) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 160;
    const g = c.getContext('2d');
    g.font = '600 120px Inter, "Helvetica Neue", Arial, sans-serif';
    g.textBaseline = 'middle'; g.textAlign = 'left';
    const largura = g.measureText('AVX').width;
    const x = (512 - largura - 34) / 2;
    g.fillStyle = cor; g.fillText('AVX', x, 84);
    g.fillStyle = '#DA291C'; g.beginPath(); g.arc(x + largura + 18, 118, 14, 0, Math.PI * 2); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  const logoClaro = texturaLogo('#ECE8E1');
  const logoDiscreto = texturaLogo('#8D8980');
  const logoEscuro = texturaLogo('#3a3a3e');

  function logo(largura, tom = 'discreto') {
    const mapa = tom === 'claro' ? logoClaro : tom === 'escuro' ? logoEscuro : logoDiscreto;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(largura, largura * 160 / 512),
      new THREE.MeshBasicMaterial({ map: mapa, transparent: true, toneMapped: false, depthWrite: false }));
    m.renderOrder = 2;
    return m;
  }

  function texturaVisor() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 320;
    const g = c.getContext('2d');
    g.fillStyle = '#0a0a0b'; g.fillRect(0, 0, 512, 320);
    g.fillStyle = '#ECE8E1'; g.font = '300 150px Inter, "Helvetica Neue", Arial, sans-serif';
    g.textBaseline = 'alphabetic'; g.fillText('23,5°', 34, 190);
    g.fillStyle = '#B6B2AA'; g.font = '400 54px Inter, "Helvetica Neue", Arial, sans-serif';
    g.fillText('52%', 40, 276);
    g.fillStyle = '#DA291C'; g.fillRect(40, 214, 58, 4);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  /* ---------- geometrias de apoio ---------- */
  // Caixa com cantos arredondados: o arredondado fica no plano XY e a espessura em Z (a frente é +Z).
  function rbox(w, h, d, r) {
    const b = Math.min(r * 0.5, d * 0.25, 0.04);
    const ww = w - 2 * b, hh = h - 2 * b, rr = Math.max(0.001, Math.min(r - b, ww / 2, hh / 2));
    const s = new THREE.Shape();
    s.moveTo(-ww / 2 + rr, -hh / 2);
    s.lineTo(ww / 2 - rr, -hh / 2); s.quadraticCurveTo(ww / 2, -hh / 2, ww / 2, -hh / 2 + rr);
    s.lineTo(ww / 2, hh / 2 - rr); s.quadraticCurveTo(ww / 2, hh / 2, ww / 2 - rr, hh / 2);
    s.lineTo(-ww / 2 + rr, hh / 2); s.quadraticCurveTo(-ww / 2, hh / 2, -ww / 2, hh / 2 - rr);
    s.lineTo(-ww / 2, -hh / 2 + rr); s.quadraticCurveTo(-ww / 2, -hh / 2, -ww / 2 + rr, -hh / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 8 });
    g.translate(0, 0, -(d - 2 * b) / 2);
    g.computeVertexNormals();
    return g;
  }
  // A mesma caixa deitada: arredondada no plano XZ (cantos verticais), altura em Y.
  function rboxDeitada(w, h, d, r) { return rbox(w, d, h, r).rotateX(-Math.PI / 2); }

  function malha(geo, material, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); return m; }
  function cilindroZ(r, h, material, seg = 40) { return new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg).rotateX(Math.PI / 2), material); }
  function cilindroX(r, h, material, seg = 48) { return new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg).rotateZ(Math.PI / 2), material); }
  function capa(raio, abertura, material) { // calota de esfera virada para +Z
    const g = new THREE.SphereGeometry(raio, 40, 16, 0, Math.PI * 2, 0, abertura).rotateX(Math.PI / 2);
    const m = new THREE.Mesh(g, material); m.position.z = -raio * Math.cos(abertura); return m;
  }

  /* ---------- AVX-Pro-Server (a central) ---------- */
  function central() {
    const g = new THREE.Group();
    const corpo = malha(rboxDeitada(2.0, 0.42, 1.6, 0.14), mat.anodizado);
    const ventilacao = new THREE.Group();
    for (let i = 0; i < 9; i++) for (const lado of [-1, 1]) ventilacao.add(malha(new THREE.BoxGeometry(0.012, 0.03, 0.09), mat.preto, lado * 1.0, -0.04, -0.5 + i * 0.125));
    const traseira = new THREE.Group();
    for (let i = 0; i < 3; i++) traseira.add(malha(new THREE.BoxGeometry(0.15, 0.11, 0.02), mat.preto, -0.55 + i * 0.22, -0.02, -0.805));
    traseira.add(malha(new THREE.BoxGeometry(0.09, 0.04, 0.02), mat.preto, 0.25, -0.02, -0.805));
    const forca = cilindroZ(0.05, 0.02, mat.preto); forca.position.set(0.7, -0.02, -0.805); traseira.add(forca);
    const base = new THREE.Group(); base.add(corpo, ventilacao, traseira);

    const tampa = malha(rboxDeitada(1.84, 0.03, 1.44, 0.1), mat.vidro, 0, 0.222, 0);
    const frente = new THREE.Group();
    frente.add(malha(rbox(1.78, 0.25, 0.03, 0.05), mat.vidro, 0, -0.005, 0));
    frente.add(malha(new THREE.BoxGeometry(0.42, 0.012, 0.006), mat.ledVermelho, 0.55, -0.07, 0.016));
    const lg = logo(0.3, 'claro'); lg.position.set(-0.6, 0.02, 0.0165); frente.add(lg);
    frente.position.set(0, 0, 0.81);

    const placa = new THREE.Group();
    placa.add(malha(new THREE.BoxGeometry(1.6, 0.03, 1.25), mat.placa));
    placa.add(malha(new THREE.BoxGeometry(0.34, 0.04, 0.34), mat.chip, -0.3, 0.035, 0.1));
    placa.add(malha(new THREE.BoxGeometry(0.22, 0.03, 0.12), mat.chip, 0.35, 0.03, -0.3));
    for (let i = 0; i < 8; i++) placa.add(malha(new THREE.BoxGeometry(0.02, 0.12, 0.4), mat.aluminio, 0.2 + i * 0.06, 0.075, 0.18));
    placa.add(malha(new THREE.BoxGeometry(0.5, 0.02, 0.06), mat.aluminio, -0.35, 0.025, -0.4));

    const pes = new THREE.Group();
    for (const x of [-0.8, 0.8]) for (const z of [-0.6, 0.6]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 24), mat.preto); p.position.set(x, -0.226, z); pes.add(p); }

    g.add(base, tampa, frente, placa, pes);
    // Onde cada peça fica separada, e em que trecho da rolagem ela encaixa (a placa entra primeiro, a tampa por último).
    const pecas = [
      { o: placa, montada: new THREE.Vector3(0, -0.02, 0), solta: new THREE.Vector3(0, 0.7, 0), trecho: [0.0, 0.45] },
      { o: pes, montada: new THREE.Vector3(0, 0, 0), solta: new THREE.Vector3(0, -0.4, 0), trecho: [0.1, 0.45] },
      { o: frente, montada: new THREE.Vector3(0, 0, 0.81), solta: new THREE.Vector3(0, 0, 1.5), trecho: [0.35, 0.75] },
      { o: tampa, montada: new THREE.Vector3(0, 0.222, 0), solta: new THREE.Vector3(0, 1.3, 0), trecho: [0.55, 1.0] },
    ];
    const suave = (t) => t * t * (3 - 2 * t);
    function explodir(p) { // p = 0 montada, 1 separada
      const montagem = 1 - p;
      for (const pc of pecas) {
        const t = suave(Math.min(1, Math.max(0, (montagem - pc.trecho[0]) / (pc.trecho[1] - pc.trecho[0]))));
        pc.o.position.lerpVectors(pc.solta, pc.montada, t);
      }
    }
    explodir(0);
    return { grupo: g, explodir, vista: { theta: -0.55, phi: 1.12 } };
  }

  /* ---------- placa de vidro 4x2 (keypad, tomadas e acabamentos) ---------- */
  const PL = { w: 0.75, h: 1.2, d: 0.09 };
  function corpoPlaca(g) {
    g.add(malha(rbox(PL.w, PL.h, PL.d, 0.06), mat.vidro));
    g.add(malha(rbox(PL.w - 0.1, PL.h - 0.12, 0.2, 0.04), mat.anodizado, 0, 0, -0.14)); // a caixa atrás, que fica na parede
    const lg = logo(0.15); lg.position.set(0, -PL.h / 2 + 0.055, PL.d / 2 + 0.0015); g.add(lg);
  }
  const ZF = PL.d / 2 + 0.001; // a face da frente
  function linhaH(g, y, x0, x1) { g.add(malha(new THREE.PlaneGeometry(x1 - x0, 0.004), mat.divisoria, (x0 + x1) / 2, y, ZF)); }
  function linhaV(g, x, y0, y1) { g.add(malha(new THREE.PlaneGeometry(0.004, y1 - y0), mat.divisoria, x, (y0 + y1) / 2, ZF)); }

  function tecla(g, cx, cy, ativa) {
    g.add(malha(new THREE.PlaneGeometry(0.1, 0.01), ativa ? mat.ledBranco : mat.ledBrancoFraco, cx, cy, ZF + 0.0005));
    const anel = new THREE.Mesh(new THREE.RingGeometry(0.034, 0.04, 40), mat.divisoria); anel.position.set(cx, cy + 0.07, ZF + 0.0005); g.add(anel);
  }
  function tomada(g, cx, cy) {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.012, 12, 56), mat.anodizado); aro.position.set(cx, cy, ZF); g.add(aro);
    const fundo = cilindroZ(0.16, 0.01, mat.grafite, 56); fundo.position.set(cx, cy, ZF - 0.003); g.add(fundo);
    for (const [dx, dy] of [[-0.065, -0.02], [0.065, -0.02], [0, 0.05]]) { const f = cilindroZ(0.022, 0.012, mat.preto, 20); f.position.set(cx + dx, cy + dy, ZF + 0.002); g.add(f); }
  }
  function porta(g, cx, cy, w, h) {
    g.add(malha(rbox(w, h, 0.012, Math.min(w, h) * 0.2), mat.preto, cx, cy, ZF));
    g.add(malha(new THREE.BoxGeometry(w * 0.7, h * 0.3, 0.008), mat.aluminio, cx, cy + h * 0.12, ZF + 0.004));
  }
  function encaixe(g, tipo, cx, cy) {
    if (tipo === 'tomada') tomada(g, cx, cy);
    else if (tipo === 'tecla') tecla(g, cx, cy - 0.02, false);
    else if (tipo === 'usbA2') { porta(g, cx, cy + 0.06, 0.13, 0.05); porta(g, cx, cy - 0.06, 0.13, 0.05); }
    else if (tipo === 'usbAC') { porta(g, cx, cy + 0.06, 0.13, 0.05); g.add(malha(rbox(0.1, 0.035, 0.012, 0.017), mat.preto, cx, cy - 0.06, ZF)); }
    else if (tipo === 'rj45') { porta(g, cx, cy, 0.14, 0.12); }
    else if (tipo === 'coax') { const a = cilindroZ(0.05, 0.05, mat.aluminio); a.position.set(cx, cy, ZF + 0.02); g.add(a); const p = cilindroZ(0.008, 0.06, mat.preto, 12); p.position.set(cx, cy, ZF + 0.03); g.add(p); }
  }
  // Os encaixes ficam empilhados, cada um no seu trecho da placa, com uma linha entre eles.
  function placa(encaixes) {
    const g = new THREE.Group(); corpoPlaca(g);
    const topo = PL.h / 2 - 0.08, baixo = -PL.h / 2 + 0.11, n = encaixes.length;
    const passo = (topo - baixo) / Math.max(1, n);
    encaixes.forEach((t, i) => {
      const cy = topo - passo * (i + 0.5);
      encaixe(g, t, 0, cy);
      if (i > 0) linhaH(g, topo - passo * i, -PL.w / 2 + 0.08, PL.w / 2 - 0.08);
    });
    return { grupo: g, vista: { theta: 0.45, phi: 1.38 } };
  }
  // AVX-Touchpad: um modelo só; de 1 a 3 teclas empilhadas, 4 teclas em 2 × 2.
  function touchpad(n = 1) {
    n = Math.min(4, Math.max(1, n | 0));
    const g = new THREE.Group(); corpoPlaca(g);
    const topo = PL.h / 2 - 0.06, baixo = -PL.h / 2 + 0.11, esq = -PL.w / 2 + 0.06, dir = PL.w / 2 - 0.06;
    const linhas = n === 4 ? 2 : n, colunas = n === 4 ? 2 : 1;
    const ph = (topo - baixo) / linhas, pw = (dir - esq) / colunas;
    let k = 0;
    for (let i = 0; i < linhas; i++) for (let j = 0; j < colunas; j++) {
      tecla(g, esq + pw * (j + 0.5), topo - ph * (i + 0.5) - 0.03, k === 0); k++;
    }
    for (let i = 1; i < linhas; i++) linhaH(g, topo - ph * i, esq + 0.02, dir - 0.02);
    for (let j = 1; j < colunas; j++) linhaV(g, esq + pw * j, baixo + 0.02, topo - 0.02);
    const led = malha(new THREE.CircleGeometry(0.009, 16), mat.ledVermelho, dir - 0.03, topo - 0.02, ZF + 0.0006); g.add(led);
    return { grupo: g, vista: { theta: 0.45, phi: 1.38 } };
  }

  /* ---------- AVX-H&T (temperatura e umidade) ---------- */
  function ht() {
    const g = new THREE.Group();
    g.add(malha(rbox(0.72, 0.72, 0.16, 0.14), mat.anodizado));
    g.add(malha(rbox(0.68, 0.68, 0.02, 0.12), mat.vidro, 0, 0, 0.085));
    const visor = malha(new THREE.PlaneGeometry(0.46, 0.2875), new THREE.MeshBasicMaterial({ map: texturaVisor(), toneMapped: false }), 0, 0.05, 0.0962);
    g.add(visor);
    const lg = logo(0.13); lg.position.set(0, -0.24, 0.0962); g.add(lg);
    return { grupo: g, vista: { theta: 0.5, phi: 1.32 } };
  }

  /* ---------- AVX-Curtain (motor de cortina) ---------- */
  function curtain() {
    const g = new THREE.Group();
    g.add(cilindroX(0.2, 1.8, mat.escovado));
    const cabeca = cilindroX(0.21, 0.32, mat.anodizado); cabeca.position.x = 1.06; g.add(cabeca);
    const tampa = cilindroX(0.2, 0.02, mat.vidro); tampa.position.x = 1.23; g.add(tampa);
    const anel = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.01, 10, 48), mat.ledVermelho); anel.rotation.y = Math.PI / 2; anel.position.x = 1.242; g.add(anel);
    const fundo = cilindroX(0.2, 0.04, mat.anodizado); fundo.position.x = -0.92; g.add(fundo);
    const lg = logo(0.2); lg.position.set(1.06, 0.0, 0.2115); g.add(lg);
    // um trecho do trilho por cima, para dar a escala
    g.add(malha(rboxDeitada(2.9, 0.12, 0.34, 0.03), mat.aluminio, -0.1, 0.36, 0));
    g.add(malha(new THREE.BoxGeometry(2.9, 0.02, 0.1), mat.preto, -0.1, 0.295, 0));
    for (const x of [-0.6, -0.2]) g.add(malha(new THREE.BoxGeometry(0.1, 0.08, 0.08), mat.grafite, x, 0.25, 0));
    return { grupo: g, vista: { theta: 0.5, phi: 1.25 } };
  }

  /* ---------- AVX-IP (módulo de áudio IP) ---------- */
  function ip() {
    const g = new THREE.Group();
    g.add(malha(rboxDeitada(1.3, 0.34, 1.1, 0.09), mat.anodizado));
    g.add(malha(rboxDeitada(1.18, 0.02, 0.98, 0.07), mat.vidro, 0, 0.172, 0));
    for (let i = 0; i < 7; i++) g.add(malha(new THREE.BoxGeometry(0.5, 0.004, 0.02), mat.preto, 0.18, 0.183, -0.3 + i * 0.07));
    const frente = malha(rbox(1.16, 0.2, 0.02, 0.04), mat.vidro, 0, 0, 0.555); g.add(frente);
    const lg = logo(0.22, 'claro'); lg.position.set(-0.38, 0.01, 0.5665); g.add(lg);
    g.add(malha(new THREE.CircleGeometry(0.012, 16), mat.ledVermelho, 0.45, 0, 0.5666));
    for (let i = 0; i < 2; i++) g.add(malha(new THREE.BoxGeometry(0.15, 0.11, 0.02), mat.preto, -0.4 + i * 0.2, -0.02, -0.555));
    g.add(malha(new THREE.BoxGeometry(0.3, 0.1, 0.03), mat.grafite, 0.3, -0.02, -0.56));
    for (let i = 0; i < 4; i++) { const p = cilindroZ(0.018, 0.02, mat.aluminio, 16); p.position.set(0.19 + i * 0.075, -0.02, -0.58); g.add(p); }
    return { grupo: g, vista: { theta: -0.5, phi: 1.1 } };
  }

  /* ---------- AVX-MMWave (presença por radar) ---------- */
  function mmwave() {
    const g = new THREE.Group();
    g.add(malha(rbox(0.7, 0.7, 0.22, 0.2), mat.grafite));
    g.add(malha(rbox(0.6, 0.6, 0.02, 0.16), mat.vidro, 0, 0, 0.11));
    const radome = capa(0.34, 0.62, mat.vidro); radome.position.z += 0.115; g.add(radome);
    g.add(malha(new THREE.CircleGeometry(0.012, 16), mat.ledVermelho, 0.23, -0.23, 0.1215));
    const lg = logo(0.12); lg.position.set(0, -0.25, 0.1213); g.add(lg);
    return { grupo: g, vista: { theta: 0.55, phi: 1.3 } };
  }

  /* ---------- AVX-CamLift (o mecanismo retrátil de teto, DEC-236 e DEC-240) ----------
     Em escala: 1 unidade = 100 mm. y = 0 é o forro; o compartimento fica acima e a câmera desce para -y.
     O compartimento tem 130 mm de diâmetro livre por 125 mm de altura (o corpo, de 134 mm, passa no furo de 135 a
     140 mm); o aro cobre o furo, e a tampa fica rente a ele. A câmera é a domo do instalador (até 111 mm por 110 mm),
     desenhada só para mostrar o movimento: o produto é só o mecanismo (DEC-235). O curso é de 130 mm.
     abrir(t): t = 0 fechado (a tampa rente ao forro), 1 aberto (a câmera inteira abaixo do forro). */
  function camlift() {
    const g = new THREE.Group();
    const dentro = mat.anodizado.clone(); dentro.side = THREE.DoubleSide;
    // o aro no forro (cobre o furo) e o pescoço que entra nele
    const aro = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.85, 72).rotateX(Math.PI / 2), mat.fosco); aro.position.y = -0.03; g.add(aro);
    const borda = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.03, 72, 1, true), mat.fosco); borda.position.y = -0.015; g.add(borda);
    const lg = logo(0.18); lg.rotation.x = Math.PI / 2; lg.position.set(0, -0.031, 0.735); g.add(lg);
    // o corpo acima do forro: 125 mm livres por dentro, o tampo e o acionamento em cima
    const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.67, 0.67, 1.33, 64, 1, true), dentro); corpo.position.y = 0.635; g.add(corpo);
    const tampo = new THREE.Mesh(new THREE.CylinderGeometry(0.67, 0.67, 0.03, 64), mat.anodizado); tampo.position.y = 1.315; g.add(tampo);
    g.add(malha(rboxDeitada(0.5, 0.2, 0.36, 0.05), mat.grafite, 0, 1.43, 0));
    g.add(malha(new THREE.BoxGeometry(0.012, 0.21, 0.37), mat.preto, 0.18, 1.43, 0));
    const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 16).rotateZ(Math.PI / 2), mat.preto); cabo.position.set(0.5, 1.43, 0); g.add(cabo);
    g.add(malha(new THREE.CircleGeometry(0.012, 16), mat.ledVermelho, -0.12, 1.43, 0.1815));
    // a tampa: fecha o furo rente ao forro e gira para baixo numa dobradiça na borda
    const dobradica = new THREE.Group(); dobradica.position.set(0.615, -0.03, 0); g.add(dobradica);
    const tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.025, 64), mat.fosco); tampa.position.set(-0.6, 0.0125, 0); dobradica.add(tampa);
    // a haste: sai do acionamento e acompanha a câmera (o comprimento muda com o curso)
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 24).translate(0, -0.5, 0), mat.aluminio); haste.position.y = 1.3; g.add(haste);
    // a domo do instalador no suporte da haste (só para mostrar o movimento)
    const elevador = new THREE.Group(); g.add(elevador);
    elevador.add(malha(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 48), mat.anodizado, 0, -0.02, 0));
    elevador.add(malha(new THREE.CylinderGeometry(0.555, 0.555, 0.06, 64), mat.fosco, 0, -0.07, 0));
    elevador.add(malha(new THREE.CylinderGeometry(0.555, 0.52, 0.5, 64, 1, true), mat.fosco, 0, -0.35, 0));
    const domo = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat.vidro); domo.position.y = -0.6; elevador.add(domo);
    const cabeca = new THREE.Group(); cabeca.position.y = -0.72; cabeca.rotation.x = 0.6; elevador.add(cabeca);
    const lenteAro = cilindroZ(0.12, 0.06, mat.aluminio); lenteAro.position.z = 0.24; cabeca.add(lenteAro);
    const lente = cilindroZ(0.09, 0.062, mat.vidro); lente.position.z = 0.245; cabeca.add(lente);
    const led = malha(new THREE.CircleGeometry(0.014, 16), mat.ledVermelho, 0.17, 0, 0.27); cabeca.add(led);
    const FECHADO = 1.2, CURSO = 1.3; // em cima, a domo inteira dentro do corpo; aberto, 130 mm abaixo
    function abrir(t) {
      t = Math.min(1, Math.max(0, t));
      const a = Math.min(1, t / 0.35), ea = a * a * (3 - 2 * a);
      dobradica.rotation.z = ea * Math.PI / 2;
      const b = Math.min(1, Math.max(0, (t - 0.3) / 0.7)), s = b * b * (3 - 2 * b);
      elevador.position.y = FECHADO - CURSO * s;
      haste.scale.y = Math.max(0.02, 1.3 - elevador.position.y);
      led.visible = t > 0.95;
    }
    abrir(0);
    return { grupo: g, abrir, vista: { theta: 0.4, phi: 1.95 } };
  }

  /* ---------- os outros aparelhos da lista, em famílias simples ---------- */
  function modulo(bornes = 3) { // AVX-Plus, Dimmer, RGBW, 2PM: o módulo que fica atrás do interruptor
    const g = new THREE.Group();
    g.add(malha(rboxDeitada(0.46, 0.2, 0.42, 0.05), mat.grafite));
    g.add(malha(rboxDeitada(0.4, 0.01, 0.36, 0.04), mat.vidro, 0, 0.102, 0));
    const lg = logo(0.14); lg.rotation.x = -Math.PI / 2; lg.position.set(-0.05, 0.1085, 0.05); g.add(lg);
    for (let i = 0; i < bornes; i++) { const p = cilindroZ(0.022, 0.02, mat.aluminio, 16); p.position.set(-0.17 + i * (0.34 / Math.max(1, bornes - 1)), 0, 0.215); g.add(p); }
    g.add(malha(new THREE.CircleGeometry(0.01, 16).rotateX(-Math.PI / 2), mat.ledVermelho, 0.15, 0.1086, -0.12));
    return { grupo: g, vista: { theta: 0.5, phi: 1.0 } };
  }
  function din() { // AVX-Pro-4: módulo de trilho
    const g = new THREE.Group();
    g.add(malha(rbox(0.72, 0.9, 0.42, 0.03), mat.grafite));
    g.add(malha(rbox(0.72, 0.46, 0.12, 0.02), mat.grafite, 0, 0, 0.25));
    g.add(malha(rbox(0.66, 0.4, 0.01, 0.02), mat.vidro, 0, 0, 0.312));
    const lg = logo(0.16, 'claro'); lg.position.set(-0.18, 0.1, 0.318); g.add(lg);
    for (let i = 0; i < 4; i++) g.add(malha(new THREE.CircleGeometry(0.012, 16), i === 0 ? mat.ledVermelho : mat.ledBrancoFraco, 0.06 + i * 0.07, -0.1, 0.318));
    for (const y of [0.38, -0.38]) for (let i = 0; i < 4; i++) { const p = cilindroZ(0.03, 0.02, mat.aluminio, 16); p.position.set(-0.26 + i * 0.173, y, 0.215); g.add(p); }
    return { grupo: g, vista: { theta: 0.5, phi: 1.3 } };
  }
  function disco(raio, altura, material, frente) { // RM, Flood, Smoke: peças redondas
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(raio, raio * 1.04, altura, 64), material));
    const topo = new THREE.Mesh(new THREE.CylinderGeometry(raio * 0.9, raio * 0.9, 0.01, 64), frente || mat.vidro); topo.position.y = altura / 2; g.add(topo);
    const lg = logo(raio * 0.4, material === mat.fosco ? 'escuro' : 'discreto'); lg.rotation.x = -Math.PI / 2; lg.position.set(0, altura / 2 + 0.006, raio * 0.45); g.add(lg);
    g.add(malha(new THREE.CircleGeometry(0.015, 16).rotateX(-Math.PI / 2), mat.ledVermelho, raio * 0.55, altura / 2 + 0.007, -raio * 0.2));
    return { grupo: g, vista: { theta: 0.4, phi: 0.95 } };
  }
  function smoke() {
    const r = disco(0.62, 0.22, mat.fosco, mat.fosco);
    for (let i = 1; i <= 3; i++) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.15 + i * 0.1, 0.008, 8, 64), mat.lente); a.rotation.x = Math.PI / 2; a.position.y = 0.116; r.grupo.add(a); }
    return r;
  }
  function doorWindow() {
    const g = new THREE.Group();
    g.add(malha(rbox(0.24, 0.8, 0.16, 0.06), mat.grafite, -0.14, 0, 0));
    g.add(malha(rbox(0.2, 0.74, 0.01, 0.05), mat.vidro, -0.14, 0, 0.083));
    g.add(malha(rbox(0.12, 0.5, 0.12, 0.04), mat.grafite, 0.12, 0, -0.02));
    g.add(malha(new THREE.CircleGeometry(0.012, 16), mat.ledVermelho, -0.14, 0.3, 0.089));
    const lg = logo(0.12); lg.rotation.z = Math.PI / 2; lg.position.set(-0.14, -0.15, 0.0885); g.add(lg);
    return { grupo: g, vista: { theta: 0.5, phi: 1.35 } };
  }
  function caixaSensor(lenteTipo) { // Gas, Motion, Siren
    const g = new THREE.Group();
    g.add(malha(rbox(0.66, 0.86, 0.26, 0.14), mat.grafite));
    g.add(malha(rbox(0.6, 0.8, 0.01, 0.12), mat.vidro, 0, 0, 0.13));
    if (lenteTipo === 'grade') for (let i = 0; i < 6; i++) g.add(malha(new THREE.BoxGeometry(0.36, 0.02, 0.01), mat.preto, 0, 0.22 - i * 0.07, 0.136));
    if (lenteTipo === 'domo') { const d = capa(0.24, 1.0, mat.lente); d.position.y = 0.12; d.position.z += 0.135; g.add(d); }
    if (lenteTipo === 'sirene') { for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.08 + i * 0.07, 0.01, 8, 48), i === 2 ? mat.ledVermelho : mat.preto); a.position.set(0, 0.08, 0.14); g.add(a); } }
    g.add(malha(new THREE.CircleGeometry(0.012, 16), mat.ledVermelho, 0.22, -0.33, 0.136));
    const lg = logo(0.14); lg.position.set(0, -0.3, 0.1365); g.add(lg);
    return { grupo: g, vista: { theta: 0.5, phi: 1.35 } };
  }

  /* ---------- o catálogo: cada aparelho da lista aponta para a sua família ---------- */
  const familias = {
    'avx-pro-server': () => central(),
    'avx-touchpad': (p) => touchpad(p.teclas),
    'avx-placa': (p) => placa(p.encaixes || []),
    'avx-ht': () => ht(),
    'avx-curtain': () => curtain(),
    'avx-ip': () => ip(),
    'avx-mmwave': () => mmwave(),
    'avx-camlift': () => camlift(),
    'avx-modulo': (p) => modulo(p.bornes),
    'avx-din': () => din(),
    'avx-rm': () => disco(0.5, 0.2, mat.grafite),
    'avx-flood': () => disco(0.45, 0.16, mat.grafite),
    'avx-smoke': () => smoke(),
    'avx-door': () => doorWindow(),
    'avx-gas': () => caixaSensor('grade'),
    'avx-motion': () => caixaSensor('domo'),
    'avx-siren': () => caixaSensor('sirene'),
  };
  function criar(familia, params = {}) {
    const f = familias[familia];
    if (!f) throw new Error('Família sem modelo: ' + familia);
    return f(params);
  }
  return { criar, materiais: mat };
}

/* Cada aparelho do simulador (o data-id da lista do catalogo.html) aponta para a sua família, com a variação certa:
   o AVX-Touchpad 1 a 4, o AVX-Socket & Touch 1 e 2 e o AVX-Plus-1 e 2 são um modelo só (simulador.md, item 1).
   O AVX-CamLift tem 3D desde a DEC-240 (desenho, sem foto do produto), fora do projeto do simulador. */
export const APARELHOS = {
  'avx-pro-server': { familia: 'avx-pro-server', nome: 'AVX-Pro-Server' },
  'avx-rgbw': { familia: 'avx-modulo', params: { bornes: 5 }, nome: 'AVX-RGBW' },
  'avx-touchpad-1': { familia: 'avx-touchpad', params: { teclas: 1 }, nome: 'AVX-Touchpad 1' },
  'avx-touchpad-2': { familia: 'avx-touchpad', params: { teclas: 2 }, nome: 'AVX-Touchpad 2' },
  'avx-touchpad-3': { familia: 'avx-touchpad', params: { teclas: 3 }, nome: 'AVX-Touchpad 3' },
  'avx-touchpad-4': { familia: 'avx-touchpad', params: { teclas: 4 }, nome: 'AVX-Touchpad 4' },
  'avx-dimmer': { familia: 'avx-modulo', params: { bornes: 3 }, nome: 'AVX-Dimmer' },
  'avx-plus-1': { familia: 'avx-modulo', params: { bornes: 3 }, nome: 'AVX-Plus-1' },
  'avx-plus-2': { familia: 'avx-modulo', params: { bornes: 4 }, nome: 'AVX-Plus-2' },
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
  'avx-painel-vidro': { familia: 'avx-placa', params: { encaixes: [] }, nome: 'AVX-Painel de Vidro' },
  'avx-empty-cover': { familia: 'avx-placa', params: { encaixes: [] }, nome: 'AVX-Empty Cover' },
  'avx-ht': { familia: 'avx-ht', nome: 'AVX-H&T' },
  'avx-rm': { familia: 'avx-rm', nome: 'AVX-RM' },
  'avx-2pm': { familia: 'avx-modulo', params: { bornes: 4 }, nome: 'AVX-2PM' },
  'avx-curtain': { familia: 'avx-curtain', nome: 'AVX-Curtain' },
  'avx-ip': { familia: 'avx-ip', nome: 'AVX-IP' },
  'avx-door': { familia: 'avx-door', nome: 'AVX-Door Window' },
  'avx-flood': { familia: 'avx-flood', nome: 'AVX-Flood' },
  'avx-gas': { familia: 'avx-gas', nome: 'AVX-GasGLP' },
  'avx-mmwave': { familia: 'avx-mmwave', nome: 'AVX-MMWave' },
  'avx-camlift': { familia: 'avx-camlift', nome: 'AVX-CamLift' },
  'avx-motion': { familia: 'avx-motion', nome: 'AVX-Motion' },
  'avx-siren': { familia: 'avx-siren', nome: 'AVX-Siren' },
  'avx-smoke': { familia: 'avx-smoke', nome: 'AVX-Smoke' },
};
