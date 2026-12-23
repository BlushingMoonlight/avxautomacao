/* O apartamento da demonstração em 3D (a seção "A casa viva" do Início; DEC-257, docs/fluxo/inicio.md, seção 4).
   Só o modelo: a planta, as paredes baixas (em corte), os móveis, as luzes e o que mexe (cortinas, porta, TV, ar, som).
   Planta, prédio e móveis inventados, desenhados em código, sem arquivo de fora. Quem desenha na tela: gemeo.js.

   Medidas em metros. A planta conta x da esquerda para a direita (0 a 11,4) e z do fundo para a frente (0 a 8,8).
   As paredes aparecem cortadas a 1,25 m, mas a luz obedece às paredes inteiras: caixas invisíveis (os "anteparos"),
   até o teto, fazem a sombra. Por isso a luz de um cômodo não vaza para o outro, o sol só entra pelas janelas, e a
   cortina fechada escurece o piso de verdade. */

export const COMODOS3D = {
  sala: { ret: [0, 3.3, 6.8, 7.2], rotulo: [3.1, 5.9], foco: [3.6, 5.3], perto: .66 },
  cozinha: { ret: [0, 0, 3.2, 3.3], rotulo: [1.7, 1.55], foco: [1.7, 1.9], perto: .52 },
  banheiro: { ret: [4.6, 0, 6.8, 2.5], rotulo: [5.75, 1.45], foco: [5.6, 1.4], perto: .44 },
  quarto: { ret: [6.8, 0, 11.4, 3.9], rotulo: [8.5, 2.35], foco: [9.1, 2], perto: .56 },
  suite: { ret: [6.8, 3.9, 11.4, 7.6], rotulo: [8.8, 5.2], foco: [9.3, 5.7], perto: .56 },
  varanda: { ret: [0, 7.2, 6.8, 8.8], rotulo: [3.4, 8.05], foco: [3.4, 7.9], perto: .6 },
};
export const LARGURA = 11.4, FUNDO = 8.8, CORTE = 1.25;
const TETO = 2.6;

export function criarApartamento(THREE) {
  const casa = new THREE.Group(), estatico = new Map(), anteparos = [];
  casa.position.set(-LARGURA / 2, 0, -FUNDO / 2);

  /* ---------- os materiais ---------- */
  const mat = (cor, rough = .85, extra = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: rough, ...extra });
  const M = {
    parede: mat(0xf6f3ee, .95), corte: mat(0xc9c2b6, .9), laje: mat(0xe4dfd6, .9), branco: mat(0xffffff, .5), fosco: mat(0xf3f0ea, .9),
    madeira: mat(0xc79a6b, .6), madeiraEscura: mat(0x8a6242, .6), pedra: mat(0xe9e6e1, .3), tecido: mat(0xb9b4aa, 1), tecidoEscuro: mat(0x6f7680, 1),
    areia: mat(0xd9ccb8, 1), azul: mat(0x7f97ab, 1), terracota: mat(0xbf7657, 1), grafite: mat(0x33363b, .45), metal: mat(0xb8bcc2, .3, { metalness: .6 }),
    folha: mat(0x5f8a5c, .8), folhaClara: mat(0x86a86f, .8), vaso: mat(0xefe9df, .8), louca: mat(0xffffff, .2),
    vidro: new THREE.MeshStandardMaterial({ color: 0xcfe3ec, roughness: .1, transparent: true, opacity: .28, depthWrite: false }),
  };
  const semCor = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

  /* ---------- as texturas, desenhadas aqui ---------- */
  function tela(l, a, desenhar) { const c = document.createElement('canvas'); c.width = l; c.height = a; desenhar(c.getContext('2d'), l, a); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  let sorte = 7; const sorteio = () => (sorte = (sorte * 16807) % 2147483647) / 2147483647;
  const tabuas = tela(1024, 1024, (g, l, a) => { // 4 m x 4 m de piso de madeira
    const h = a / 24;
    for (let i = 0; i < 24; i++) for (let x = -sorteio() * 300; x < l; ) {
      const w = 260 + sorteio() * 240, c = 58 + sorteio() * 9;
      g.fillStyle = `hsl(${30 + sorteio() * 4} 38% ${c}%)`; g.fillRect(x, i * h, w, h);
      g.globalAlpha = .1; g.fillStyle = '#6b4526'; for (let k = 0; k < 4; k++) g.fillRect(x, i * h + sorteio() * h, w, 1 + sorteio() * 1.5); g.globalAlpha = 1;
      g.fillStyle = 'rgba(90,60,35,.35)'; g.fillRect(x + w - 1.5, i * h, 1.5, h); x += w;
    }
    g.fillStyle = 'rgba(90,60,35,.3)'; for (let i = 0; i < 24; i++) g.fillRect(0, i * h, l, 1.5);
  });
  const placas = (cor, junta, n) => tela(512, 512, (g, l) => { g.fillStyle = cor; g.fillRect(0, 0, l, l); g.fillStyle = junta; for (let i = 0; i < n; i++) { g.fillRect(i * l / n, 0, 2.5, l); g.fillRect(0, i * l / n, l, 2.5); } });
  const ripas = tela(512, 512, (g, l) => { for (let i = 0; i < 16; i++) { g.fillStyle = `hsl(28 26% ${50 + sorteio() * 8}%)`; g.fillRect(0, i * 32, l, 29); g.fillStyle = '#5d4a3a'; g.fillRect(0, i * 32 + 29, l, 3); } });
  const suave = tela(128, 128, (g, l) => { // a sombra macia embaixo dos móveis
    const d = g.createImageData(l, l), f = (t) => { t = Math.min(1, t / .26); return t * t * (3 - 2 * t); };
    for (let y = 0; y < l; y++) for (let x = 0; x < l; x++) { const u = (x + .5) / l, v = (y + .5) / l; d.data[(y * l + x) * 4 + 3] = 255 * f(Math.min(u, 1 - u)) * f(Math.min(v, 1 - v)); }
    g.putImageData(d, 0, 0);
  });
  const filme = tela(512, 288, (g, l, a) => { // a imagem da TV: um pôr do sol no mar, inventado
    let c = g.createLinearGradient(0, 0, 0, a * .62); c.addColorStop(0, '#24407e'); c.addColorStop(.6, '#d9748a'); c.addColorStop(1, '#ffd59a'); g.fillStyle = c; g.fillRect(0, 0, l, a * .62);
    g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(l * .62, a * .55, 30, 0, 7); g.fill();
    c = g.createLinearGradient(0, a * .62, 0, a); c.addColorStop(0, '#e79a86'); c.addColorStop(1, '#1b2c55'); g.fillStyle = c; g.fillRect(0, a * .62, l, a);
    g.fillStyle = '#1b2440'; g.beginPath(); g.moveTo(0, a * .62); g.lineTo(0, a * .4); g.lineTo(90, a * .3); g.lineTo(230, a * .62); g.fill();
    g.fillStyle = 'rgba(255,235,200,.7)'; for (let i = 0; i < 9; i++) g.fillRect(l * .62 - 34 + i * 3, a * (.66 + i * .034), 68 - i * 6, 3);
  });

  /* ---------- as formas ---------- */
  // Caixa de cantos arredondados: cada vértice de um cubo subdividido vai para o canto mais perto mais o raio.
  function geoCaixa(l, a, p, r) {
    r = Math.min(r, l / 2, a / 2, p / 2); if (r < .004) return new THREE.BoxGeometry(l, a, p);
    const s = 5, g = new THREE.BoxGeometry(1, 1, 1, s, s, s), q = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), m = .5 / s;
    for (let i = 0; i < q.count; i++) {
      v.fromBufferAttribute(q, i); const sx = Math.sign(v.x), sy = Math.sign(v.y), sz = Math.sign(v.z);
      v.set(v.x - sx * m, v.y - sy * m, v.z - sz * m).normalize(); n.setXYZ(i, v.x, v.y, v.z);
      q.setXYZ(i, sx * (l / 2 - r) + v.x * r, sy * (a / 2 - r) + v.y * r, sz * (p / 2 - r) + v.z * r);
    }
    return g;
  }
  // O que não mexe entra numa lista por material e vira uma malha só no fim (poucas chamadas de desenho).
  const guardar = (material, geo, x, y, z, giro = 0, inclina = 0) => {
    const o = new THREE.Object3D(); o.position.set(x, y, z); o.rotation.set(inclina, giro, 0, 'YXZ'); o.updateMatrix(); geo.applyMatrix4(o.matrix);
    if (!estatico.has(material)) estatico.set(material, []); estatico.get(material).push(geo);
  };
  // x, z: o centro; y: a base
  const caixa = (m, x, y, z, l, a, p, r = .02, giro = 0) => guardar(m, geoCaixa(l, a, p, r), x, y + a / 2, z, giro);
  const cilindro = (m, x, y, z, r, a, r2 = r, lados = 24) => guardar(m, new THREE.CylinderGeometry(r2, r, a, lados), x, y + a / 2, z);
  const bola = (m, x, y, z, rx, ry = rx, rz = rx) => { const g = new THREE.SphereGeometry(1, 14, 10); g.scale(rx, ry, rz); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { const v = new THREE.Vector3(n.getX(i) / rx, n.getY(i) / ry, n.getZ(i) / rz).normalize(); n.setXYZ(i, v.x, v.y, v.z); } guardar(m, g, x, y, z); };
  const sombraMat = new THREE.MeshBasicMaterial({ map: suave, color: 0x2a2018, transparent: true, opacity: .42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const sombra = (x, z, l, p, giro = 0, y = .012) => { const g = new THREE.PlaneGeometry(l + .34, p + .34); g.rotateX(-Math.PI / 2); guardar(sombraMat, g, x, y, z, giro); };
  const anteparo = (x, y, z, l, a, p) => { const g = new THREE.BoxGeometry(l, a, p); g.translate(x, y + a / 2, z); anteparos.push(g); };
  const soltar = (geo, material, pai = casa) => { const m = new THREE.Mesh(geo, material); m.castShadow = m.receiveShadow = true; pai.add(m); return m; };
  function piso(textura, x1, z1, x2, z2, metros, y = .002, rough = .55) {
    const g = new THREE.PlaneGeometry(x2 - x1, z2 - z1), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * (x2 - x1) / metros, u.getY(i) * (z2 - z1) / metros);
    textura.wrapS = textura.wrapT = THREE.RepeatWrapping; g.rotateX(-Math.PI / 2);
    const m = soltar(g, new THREE.MeshStandardMaterial({ map: textura, roughness: rough })); m.castShadow = false; m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
  }

  /* ---------- a laje, os pisos e as paredes ---------- */
  caixa(M.laje, 5.7, -.34, 3.8, 11.8, .33, 7.96, .06); caixa(M.laje, 3.42, -.34, 8.1, 7.24, .33, 1.68, .06);
  const clara = placas('#dfe3e2', '#c3c9c8', 6), cinza = placas('#e6e1d8', '#cfc8bb', 3);
  piso(tabuas, 0, 3.3, 6.8, 7.2, 4); piso(tabuas, 3.2, 0, 4.6, 3.3, 4); piso(tabuas, 4.6, 2.5, 6.8, 3.3, 4); piso(tabuas, 6.8, 0, 11.4, 7.6, 4);
  piso(cinza, 0, 0, 3.2, 3.3, 2.4, .002, .35); piso(clara, 4.6, 0, 6.8, 2.5, 1.8, .002, .3); piso(clara, 6.9, 5.7, 8.3, 7.6, 1.8, .004, .3); piso(ripas, 0, 7.2, 6.8, 8.8, 2, .002, .8);

  // Uma parede reta, com vãos [de, até, tipo, peitoril]: 'porta' (vão com verga), 'janela' (vidro) ou 'livre'.
  const E = .14;
  function parede(eixo, fixo, de, ate, vaos = []) {
    const peca = (a, b, y, alt, m, esp = E, r = 0) => { const c = (a + b) / 2, l = b - a; eixo === 'x' ? caixa(m, c, y, fixo, l, alt, esp, r) : caixa(m, fixo, y, c, esp, alt, l, r); };
    const luz = (a, b, y, alt) => { const c = (a + b) / 2, l = b - a; eixo === 'x' ? anteparo(c, y, fixo, l, alt, E) : anteparo(fixo, y, c, E, alt, l); };
    let p = de;
    const cheia = (a, b) => { if (b - a < .01) return; peca(a, b, 0, CORTE, M.parede); peca(a, b, CORTE, .025, M.corte, E + .012); luz(a, b, 0, TETO); };
    for (const [a, b, tipo, peitoril = 0] of vaos) {
      cheia(p, a); p = b;
      if (tipo === 'livre') continue;
      luz(a, b, tipo === 'porta' ? 2.1 : 2.4, TETO - (tipo === 'porta' ? 2.1 : 2.4));
      if (tipo !== 'janela') continue;
      if (peitoril) { peca(a, b, 0, peitoril, M.parede); luz(a, b, 0, peitoril); }
      peca(a, b, peitoril, .04, M.branco, .08); peca(a, b, CORTE - .015, .04, M.branco, .08);
      const n = Math.max(2, Math.round((b - a) / 1.15)); for (let i = 0; i <= n; i++) { const c = a + (b - a) * i / n; peca(Math.max(a, c - .025), Math.min(b, c + .025), peitoril, CORTE - peitoril, M.branco, .07); }
      peca(a, b, peitoril + .04, CORTE - peitoril - .05, M.vidro, .02);
    }
    cheia(p, ate);
  }
  const e = E / 2;
  parede('x', 0, -e, 11.4 + e, [[.9, 2.2, 'janela', .95], [3.45, 4.35, 'porta'], [8, 10.4, 'janela', .45]]);
  parede('z', 0, 0, 7.2);
  parede('z', 11.4, 0, 7.6);
  parede('x', 7.6, 6.8, 11.4 + e, [[8.8, 11, 'janela', .3]]);
  parede('x', 7.2, -e, 6.8, [[.5, 6.3, 'janela']]);
  parede('z', 3.2, e, 1.9);
  parede('z', 4.6, e, 2.5); parede('x', 2.5, 4.6 - e, 6.8, [[4.85, 5.6, 'porta']]);
  parede('z', 6.8, e, 7.6 + e, [[2.72, 3.5, 'porta'], [4.1, 4.88, 'porta']]);
  parede('x', 3.9, 6.8 + e, 11.4);
  parede('x', 5.7, 6.8 + e, 8.37, [[7.5, 8.15, 'porta']]); parede('z', 8.3, 5.7, 7.6);
  anteparo(5.7, TETO, 3.6, 11.6, .1, 7.3); anteparo(9.1, TETO, 7.4, 4.8, .1, .6);
  // as portas de dentro, meio abertas
  const folha = (x, z, giro, l = .76) => caixa(M.madeira, x + Math.cos(giro) * l / 2, .01, z - Math.sin(giro) * l / 2, l, CORTE - .03, .04, .008, giro);
  folha(4.86, 2.5, 1.35, .72); folha(6.86, 3.5, .12, .76); folha(6.86, 4.12, -.12, .76); folha(8.14, 5.7, 1.75, .62);
  // o guarda-corpo de vidro da varanda
  for (const [x, z, l, p] of [[3.4, 8.78, 6.8, .03], [.02, 8, .03, 1.56], [6.78, 8.2, .03, 1.16]]) { caixa(M.vidro, x, .08, z, l, .84, p, 0); caixa(M.metal, x, .92, z, Math.max(l, .05), .04, Math.max(p, .05), .015); caixa(M.metal, x, 0, z, Math.max(l, .05), .08, Math.max(p, .05), .01); }

  /* ---------- as peças que acendem, com um brilho por cômodo ---------- */
  const brilho = {}; for (const id of Object.keys(COMODOS3D)) brilho[id] = new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: .7, emissive: 0xffffff, emissiveIntensity: 0 });
  const abajur = (id, x, y, z, r = .13, a = .2) => { cilindro(M.metal, x, y, z, .06, .02); cilindro(M.metal, x, y, z, .012, .18, .012, 8); guardar(brilho[id], new THREE.CylinderGeometry(r * .75, r, a, 28, 1), x, y + .16 + a / 2, z); };
  const planta = (x, z, t = 1, claro = false) => {
    sombra(x, z, .34 * t, .34 * t); cilindro(M.vaso, x, 0, z, .13 * t, .3 * t, .18 * t);
    for (let i = 0; i < 11; i++) { const a = i * 2.4, r = (.07 + .017 * i) * t; bola(i % 3 ? (claro ? M.folhaClara : M.folha) : (claro ? M.folha : M.folhaClara), x + Math.cos(a) * r, (.42 + (11 - i) * .045 + (i % 2) * .05) * t, z + Math.sin(a) * r, .1 * t, .15 * t, .1 * t); }
  };
  const banco = (x, z) => { sombra(x, z, .3, .3); cilindro(M.madeira, x, .6, z, .17, .05); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; cilindro(M.grafite, x + Math.cos(a) * .12, 0, z + Math.sin(a) * .12, .013, .6, .013, 8); } };
  const cadeira = (x, z, giro) => {
    const c = Math.cos(giro), s = Math.sin(giro), em = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c]; sombra(x, z, .4, .4);
    caixa(M.fosco, x, .42, z, .44, .06, .44, .03, giro); const [ex, ez] = em(0, .2); caixa(M.fosco, ex, .5, ez, .44, .38, .05, .025, giro);
    for (const [a, b] of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) { const [px, pz] = em(a, b); cilindro(M.madeira, px, 0, pz, .016, .43, .016, 8); }
  };
  const som = {}; // a caixa de som: o anel acende com a música
  const caixaDeSom = (id, x, y, z) => { som[id] = new THREE.MeshStandardMaterial({ color: 0xd9d6d0, emissive: 0xff8fb4, emissiveIntensity: 0, roughness: .5 }); cilindro(M.branco, x, y, z, .075, .17, .07); const g = new THREE.TorusGeometry(.066, .014, 10, 28); g.rotateX(Math.PI / 2); guardar(som[id], g, x, y + .175, z); };

  /* ---------- a sala ---------- */
  { const tapete = new THREE.MeshStandardMaterial({ color: 0xe9e0d2, roughness: 1 }); caixa(tapete, 4.75, .004, 5.75, 2.5, .022, 2.5, .01); }
  sombra(3.4, 5.75, 1, 2.5);
  caixa(M.tecido, 3.4, .1, 5.75, .95, .3, 2.45, .07); caixa(M.tecido, 3.02, .2, 5.75, .24, .56, 2.45, .09);           // o sofá, de frente para a TV
  for (const z of [4.6, 6.9]) caixa(M.tecido, 3.42, .15, z, .98, .43, .2, .08);
  for (const z of [5.18, 5.75, 6.32]) { caixa(M.fosco, 3.55, .38, z, .66, .14, .55, .06); caixa(M.fosco, 3.23, .46, z, .16, .34, .52, .07); }
  caixa(M.terracota, 3.36, .52, 5.02, .13, .32, .34, .06, .2); caixa(M.azul, 3.36, .52, 6.5, .13, .32, .34, .06, -.15);
  sombra(4.75, 5.75, .7, 1.05, 0, .03); caixa(M.madeira, 4.75, .3, 5.75, .62, .05, 1.05, .025); for (const [a, b] of [[-.24, -.42], [.24, -.42], [-.24, .42], [.24, .42]]) cilindro(M.madeiraEscura, 4.75 + a, .02, 5.75 + b, .018, .29, .018, 8);
  caixa(M.terracota, 4.68, .35, 5.5, .2, .035, .28, .006, .2); cilindro(M.vaso, 4.82, .35, 6, .05, .12, .035); bola(M.folhaClara, 4.82, .55, 6, .09, .1, .09);
  sombra(6.52, 6.05, .42, 1.9); caixa(M.madeira, 6.52, .12, 6.05, .4, .34, 1.9, .02); for (const z of [5.42, 6.05, 6.68]) caixa(M.fosco, 6.315, .16, z, .012, .26, .59, .005);
  caixaDeSom('sala', 6.5, .46, 5.24);
  sombra(1.6, 5.1, 1.7, .95); caixa(M.madeira, 1.6, .7, 5.1, 1.7, .05, .92, .03); caixa(M.madeiraEscura, 1.05, 0, 5.1, .08, .7, .6, .02); caixa(M.madeiraEscura, 2.15, 0, 5.1, .08, .7, .6, .02);
  for (const x of [1.15, 2.05]) { cadeira(x, 4.45, Math.PI); cadeira(x, 5.75, 0); }
  cilindro(M.vaso, 1.6, .75, 5.1, .15, .07, .19); for (const [a, b] of [[-.05, 0], [.06, .04], [.01, -.06]]) bola(M.terracota, 1.6 + a, .84, 5.1 + b, .055);
  planta(.45, 6.7, 1.25); planta(5.95, 2.95, .85, true);
  sombra(3.02, 7 - .02, .2, .1); cilindro(M.grafite, 2.55, 0, 6.88, .13, .02); cilindro(M.grafite, 2.55, 0, 6.88, .012, 1.15, .012, 8); guardar(brilho.sala, new THREE.CylinderGeometry(.13, .2, .26, 32), 2.55, 1.2, 6.88);
  // o hall: o tapete e o aparador
  caixa(M.azul, 3.9, .004, .75, .85, .014, .5, .006); sombra(4.38, 1.5, .24, .9); caixa(M.madeira, 4.38, .68, 1.5, .26, .04, .95, .015); for (const z of [1.1, 1.9]) caixa(M.madeira, 4.38, 0, z, .24, .68, .03, .01); cilindro(M.terracota, 4.38, .72, 1.3, .05, .2, .03); 

  /* ---------- a cozinha ---------- */
  sombra(1.25, .38, 2.4, .62); caixa(M.fosco, 1.25, .08, .38, 2.36, .78, .58, .012); caixa(M.pedra, 1.25, .86, .38, 2.4, .045, .62, .012);
  for (let i = 0; i < 4; i++) caixa(M.branco, .365 + i * .59, .12, .675, .57, .71, .014, .006);
  sombra(.38, 1.75, .62, 2.1); caixa(M.fosco, .38, .08, 1.68, .58, .78, 2, .012); caixa(M.pedra, .38, .86, 1.68, .62, .045, 2.06, .012);
  caixa(M.grafite, .38, .905, 1.9, .5, .012, .6, .01); for (const [a, b] of [[-.11, -.15], [.11, -.15], [-.11, .15], [.11, .15]]) cilindro(M.metal, .38 + a, .917, 1.9 + b, .075, .004);
  caixa(M.metal, 1.5, .87, .38, .6, .04, .38, .02); cilindro(M.metal, 1.5, .9, .15, .014, .24, .014, 10); caixa(M.metal, 1.5, 1.13, .22, .025, .022, .16, .01);
  sombra(2.8, .42, .66, .66); caixa(M.metal, 2.8, .02, .4, .66, CORTE - .02, .66, .03); caixa(M.grafite, 2.8, .78, .735, .64, .008, .008, 0); caixa(M.branco, 2.55, .86, .75, .022, .32, .03, .01);
  sombra(1.75, 2.75, 1.9, .75); caixa(M.madeira, 1.75, .04, 2.72, 1.8, .82, .6, .015); caixa(M.pedra, 1.75, .86, 2.78, 1.96, .05, .82, .015);
  for (const x of [1.15, 1.75, 2.35]) banco(x, 3.42);
  cilindro(M.vaso, 2.3, .91, 2.7, .12, .06, .16); for (const [a, b, m] of [[-.04, 0, M.folhaClara], [.05, .03, M.terracota], [.01, -.05, M.folhaClara]]) bola(m, 2.3 + a, .99, 2.7 + b, .05);
  caixaDeSom('cozinha', .3, .905, .95);
  caixa(brilho.cozinha, 1.25, .915, .09, 2.2, .025, .02, 0);                                                          // a fita de luz da bancada
  for (const x of [1.3, 1.75]) { cilindro(M.metal, x, .91, 2.62, .05, .02); cilindro(M.metal, x, .91, 2.62, .01, .2, .01, 8); guardar(brilho.cozinha, new THREE.SphereGeometry(.075, 20, 14), x, 1.16, 2.62); }

  /* ---------- o banheiro e o banho da suíte ---------- */
  function banho(x, z, gx) { // o vaso, virado para gx
    sombra(x, z, .55, .4); caixa(M.louca, x - gx * .22, .02, z, .18, .78, .4, .05); const g = new THREE.CylinderGeometry(.19, .13, .4, 28); g.scale(1.25, 1, 1); guardar(M.louca, g, x + gx * .08, .21, z); const t = new THREE.CylinderGeometry(.2, .2, .035, 28); t.scale(1.25, 1, 1); guardar(M.branco, t, x + gx * .08, .43, z);
  }
  caixa(M.louca, 5.35, .01, .55, 1.3, .06, .92, .03); caixa(M.vidro, 5.35, .05, 1.02, 1.3, CORTE - .08, .02, 0); caixa(M.vidro, 6, .05, .55, .02, CORTE - .08, .92, 0); cilindro(M.metal, 4.8, .07, .5, .014, CORTE - .15, .014, 8); cilindro(M.metal, 4.95, 1.1, .5, .1, .02);
  sombra(6.48, 1.75, .5, 1.05); caixa(M.madeira, 6.48, .36, 1.75, .46, .36, 1, .015); caixa(M.pedra, 6.48, .72, 1.75, .5, .045, 1.04, .012); { const g = new THREE.CylinderGeometry(.19, .14, .11, 30); guardar(M.louca, g, 6.46, .82, 1.75); } cilindro(M.metal, 6.65, .76, 1.75, .012, .2, .012, 8);
  { const g = new THREE.TorusGeometry(.24, .016, 10, 40); g.rotateY(Math.PI / 2); guardar(brilho.banheiro, g, 6.712, 1.0, 1.75); const v = new THREE.CircleGeometry(.23, 36); v.rotateY(-Math.PI / 2); guardar(M.metal, v, 6.715, 1.0, 1.75); }
  banho(4.98, 1.62, 1); caixa(M.azul, 5.75, .004, 1.75, .55, .016, .8, .008); 
  caixa(M.louca, 7.35, .01, 7.1, .82, .06, .82, .03); caixa(M.vidro, 7.35, .05, 6.68, .82, CORTE - .08, .02, 0); caixa(M.vidro, 7.77, .05, 7.1, .02, CORTE - .08, .82, 0);
  banho(7.24, 6.25, 1); caixa(M.madeira, 8.08, .4, 6.55, .28, .3, .6, .01); caixa(M.pedra, 8.08, .7, 6.55, .32, .04, .64, .01); { const g = new THREE.CylinderGeometry(.12, .09, .09, 24); guardar(M.louca, g, 8.07, .79, 6.55); }

  /* ---------- os quartos ---------- */
  function cama(x, z, l, c, manta, dupla) { // cabeceira na parede da direita
    sombra(x - c / 2, z, c, l + .1); caixa(M.madeira, x - .05, .05, z, .1, .92, l + .24, .03); caixa(M.madeira, x - c / 2 - .04, .1, z, c, .16, l + .06, .03);
    caixa(M.branco, x - c / 2 - .04, .25, z, c - .04, .22, l, .08); caixa(M.fosco, x - c * .6 - .02, .33, z, c * .72, .18, l + .06, .08); caixa(manta, x - c * .78, .345, z, c * .34, .185, l + .08, .08);
    for (const d of dupla ? [-l / 4, l / 4] : [0]) { caixa(M.branco, x - .36, .45, z + d, .36, .15, l / (dupla ? 2.3 : 1.5), .07); }
  }
  const criado = (x, z) => { sombra(x, z, .42, .42); caixa(M.madeira, x, .08, z, .4, .38, .42, .02); caixa(M.fosco, x - .205, .13, z, .01, .28, .36, .004); };
  cama(11.28, 1.7, 1.25, 2.05, M.azul, false); criado(11.08, .72); abajur('quarto', 11.08, .46, .72);
  sombra(8.05, 3.55, 1.9, .5); caixa(M.fosco, 9.7, .02, 3.55, 3.1, CORTE - .02, .56, .012); for (let i = 1; i < 5; i++) caixa(M.corte, 8.15 + i * .62, .06, 3.268, .008, CORTE - .1, .008, 0); caixa(M.corte, 9.7, CORTE, 3.55, 3.1, .012, .56, 0);
  sombra(7.25, 1.45, .55, 1.3); caixa(M.madeira, 7.2, .68, 1.45, .56, .04, 1.3, .015); for (const z of [.86, 2.04]) caixa(M.fosco, 7.2, 0, z, .5, .68, .04, .01); caixa(M.grafite, 7.05, .74, 1.45, .03, .3, .55, .012); caixa(M.metal, 7.05, .72, 1.45, .14, .02, .2, .008); caixa(M.fosco, 7.3, .722, 1.45, .14, .012, .38, .005);
  cadeira(7.75, 1.45, Math.PI / 2); caixa(M.areia, 9.05, .004, 1.7, 1.5, .02, 1.6, .01); planta(7.2, .4 + 2.05, .7);
  cama(11.28, 5.75, 1.75, 2.1, M.terracota, true); criado(11.08, 4.58); criado(11.08, 6.92); abajur('suite', 11.08, .46, 4.58); abajur('suite', 11.08, .46, 6.92); caixaDeSom('suite', 10.95, .46, 7.06);
  caixa(M.areia, 9.35, .004, 5.75, 1.9, .02, 2.4, .01); sombra(8.78, 5.75, .4, 1.2); caixa(M.tecidoEscuro, 8.9, .12, 5.75, .42, .32, 1.25, .08); planta(10.9 - 2.2, 7.15, .9, true);

  /* ---------- a varanda ---------- */
  for (const [x, g] of [[1.2, .5], [2.5, -.5]]) { sombra(x, 7.95, .7, .7, g); caixa(M.madeira, x, .1, 7.95, .72, .14, .72, .03, g); caixa(M.fosco, x, .24, 7.95, .64, .14, .64, .06, g); caixa(M.fosco, x + Math.sin(g) * -.3, .3, 7.95 - Math.cos(g) * .3, .66, .38, .14, .06, g); }
  sombra(1.85, 8.2, .5, .5); cilindro(M.pedra, 1.85, .34, 8.2, .24, .035); cilindro(M.grafite, 1.85, 0, 8.2, .03, .34, .03); 
  sombra(5.1, 8, 1.5, .6); caixa(M.madeira, 5.1, .1, 8, 1.7, .12, .62, .03); caixa(M.areia, 5.15, .22, 8, 1.6, .12, .58, .05); caixa(M.areia, 5.86, .3, 8, .14, .34, .58, .05);
  planta(.42, 8.35, 1, true); planta(6.4, 8.4, 1.05); planta(3.6, 8.45, .8); caixaDeSom('varanda', 3.4, 0, 7.55);
  for (const [x, z] of [[1.85, 8.2]]) guardar(brilho.varanda, new THREE.SphereGeometry(.09, 20, 14), x, .46, z);
  for (const x of [.42, 3.05, 4.15, 6.45]) { cilindro(M.grafite, x, 0, 8.62 - (x > 1 && x < 6 ? 0 : .95), .05, .03); guardar(brilho.varanda, new THREE.CylinderGeometry(.05, .05, .24, 20), x, .15, 8.62 - (x > 1 && x < 6 ? 0 : .95)); }

  /* ---------- as cortinas: duas folhas com pregas, que correm para os lados ---------- */
  const linho = new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 1, side: THREE.DoubleSide });
  const cortinas = {};
  function cortina(id, a, b, z) {
    const l = (b - a) / 2 + .04, n = Math.round(l * 34), g = new THREE.PlaneGeometry(l, CORTE - .03, n, 1), q = g.attributes.position;
    for (let i = 0; i < q.count; i++) q.setZ(i, Math.sin((q.getX(i) / l) * Math.PI * 2 * Math.round(l * 5)) * .035);
    g.translate(l / 2, (CORTE - .03) / 2 + .015, 0); g.computeVertexNormals();
    const inteira = new THREE.BoxGeometry(l, 2.45, .03); inteira.translate(l / 2, 1.225, 0);
    cortinas[id] = [[a, 1], [b, -1]].map(([x, s]) => { const p = new THREE.Group(); p.position.set(x, 0, z); const m = soltar(g, linho, p), t = new THREE.Mesh(inteira, semCor); t.castShadow = true; p.add(t); p.userData.lado = s; m.castShadow = false; casa.add(p); return p; });
    caixa(M.metal, (a + b) / 2, CORTE - .01, z, b - a + .1, .03, .03, .01);
  }
  cortina('sala', .42, 6.38, 7.2 - .2); cortina('quarto', 7.9, 10.5, .2); cortina('suite', 8.72, 11.08, 7.6 - .2);

  /* ---------- a porta de entrada, a TV, o ar ---------- */
  const porta = new THREE.Group(); porta.position.set(3.46, 0, 0); casa.add(porta);
  { const f = soltar(geoCaixa(.88, CORTE - .02, .06, .01), M.madeiraEscura, porta); f.position.set(.44, (CORTE - .02) / 2 + .01, 0); const p = soltar(geoCaixa(.03, .24, .05, .012), M.metal, porta); p.position.set(.78, 1, .05); const t = new THREE.Mesh(new THREE.BoxGeometry(.88, 2.1, .05), semCor); t.position.set(.44, 1.05, 0); t.castShadow = true; porta.add(t); }
  const trava = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0x4fd07a, emissiveIntensity: .9 }); { const l = soltar(geoCaixa(.05, .05, .02, .008), trava, porta); l.position.set(.78, 1.16, .045); }
  caixa(M.grafite, 6.7, .52, 6.05, .045, .7, 1.24, .012);
  const telaTV = new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: .25, emissive: 0xffffff, emissiveMap: filme, emissiveIntensity: 0 });
  { const g = new THREE.PlaneGeometry(1.2, .66); g.rotateY(-Math.PI / 2); const t = soltar(g, telaTV); t.position.set(6.674, .87, 6.05); t.castShadow = false; }
  const luzTV = new THREE.PointLight(0xa9b8ff, 0, 5, 1.6); luzTV.position.set(6.1, 1, 6.05); casa.add(luzTV);
  const sopro = tela(64, 128, (g, l, a) => { for (let i = 0; i < 5; i++) { const x = 6 + i * 12.5, c = g.createLinearGradient(0, 0, 0, a); c.addColorStop(0, 'rgba(255,255,255,.95)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 7, a * .35, x - 2, a * .6); g.quadraticCurveTo(x - 6, a * .8, x + 1, a); g.lineTo(x + 4, a); g.quadraticCurveTo(x - 1, a * .8, x + 3, a * .6); g.quadraticCurveTo(x + 12, a * .35, x + 5, 0); g.fill(); } });
  const ares = {};
  function ar(id, x, z) { // o aparelho na parede do fundo do cômodo, soprando para a frente
    caixa(M.branco, x, .95, z + .1, .86, .25, .2, .05); caixa(M.corte, x, .965, z + .19, .74, .02, .03, .005);
    const led = new THREE.MeshStandardMaterial({ color: 0xdddddd, emissive: 0x58b7ff, emissiveIntensity: 0 }); { const l = soltar(geoCaixa(.05, .022, .01, .004), led); l.position.set(x + .34, 1.1, z + .202); }
    const m = new THREE.MeshBasicMaterial({ map: sopro, color: 0x8fd0ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    const g = new THREE.PlaneGeometry(.8, 1.15, 1, 10), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const t = .5 - q.getY(i) / 1.15; q.setXYZ(i, q.getX(i) * (1 + t * .35), .95 - t * t * .78 - t * .1, z + .22 + t * 1.1); }
    const p = new THREE.Mesh(g, m); p.position.x = x; p.renderOrder = 5; casa.add(p); ares[id] = { led, sopro: m };
  }
  ar('sala', 6.22, 2.5 + e); ar('quarto', 7.4, e); ar('suite', 9.9, 3.9 + e);

  /* ---------- as luzes ---------- */
  const luzes = {}, LAMPADA = { sala: [3.4, 5.2, 30], cozinha: [1.65, 1.75, 17], banheiro: [5.7, 1.35, 13], quarto: [9, 1.8, 19], suite: [9.75, 5.6, 20], varanda: [3.4, 8, 12] };
  for (const [id, [x, z, forca]] of Object.entries(LAMPADA)) {
    const l = new THREE.SpotLight(0xffffff, 0, 9, id === 'varanda' ? 1.12 : 1.36, .55, 1.5); l.position.set(x, 2.5, z); l.target.position.set(x, 0, z);
    l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = .2; l.shadow.camera.far = 9; l.shadow.bias = -.002; l.shadow.normalBias = .02; l.shadow.radius = 1.4;
    l.userData.forca = forca; casa.add(l, l.target); luzes[id] = l;
  }
  const ceu = new THREE.HemisphereLight(0xffffff, 0xd9c9b4, 1); casa.add(ceu);
  const frente = new THREE.DirectionalLight(0xffffff, .4); frente.position.set(-6, 9, 14); frente.target.position.set(5.7, 0, 4.4); casa.add(frente, frente.target); // sem sombra: só dá volume aos móveis
  const sol = new THREE.DirectionalLight(0xffffff, 1); sol.target.position.set(5.7, 0, 4); sol.position.set(5.7 + 4.2, 7.4, 4 + 9.5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -8.5, right: 8.5, top: 7.5, bottom: -7.5, near: 1, far: 26 }); sol.shadow.bias = -.0008; sol.shadow.normalBias = .02; sol.shadow.radius = 1.4; casa.add(sol, sol.target);

  /* ---------- juntar o que não mexe ---------- */
  function juntar(lista) {
    let nv = 0, ni = 0; for (const g of lista) { nv += g.attributes.position.count; ni += g.index.count; }
    const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), u = new Float32Array(nv * 2), ix = new Uint32Array(ni); let v = 0, i = 0;
    for (const g of lista) { p.set(g.attributes.position.array, v * 3); n.set(g.attributes.normal.array, v * 3); u.set(g.attributes.uv.array, v * 2); for (const k of g.index.array) ix[i++] = k + v; v += g.attributes.position.count; g.dispose(); }
    const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(p, 3)); r.setAttribute('normal', new THREE.BufferAttribute(n, 3)); r.setAttribute('uv', new THREE.BufferAttribute(u, 2)); r.setIndex(new THREE.BufferAttribute(ix, 1)); return r;
  }
  for (const [material, lista] of estatico) { const m = soltar(juntar(lista), material); if (material === M.vidro || material === sombraMat) { m.castShadow = false; m.receiveShadow = false; m.renderOrder = material === M.vidro ? 4 : 1; } if (Object.values(brilho).includes(material)) m.castShadow = false; }
  { const m = new THREE.Mesh(juntar(anteparos), semCor); m.castShadow = true; casa.add(m); }

  /* ---------- pôr o estado na maquete ----------
     v: os valores do quadro (já no meio da transição): noite 0..1 e, por cômodo, luz 0..1, cor [r, g, b], cortina 0..1
     (1 aberta), ar 0..1, som 0..1; e tv, porta 0..1. */
  const corDia = new THREE.Color(0xfff4e4), corLua = new THREE.Color(0xa9bfee), ceuDia = new THREE.Color(0xffffff), ceuNoite = new THREE.Color(0xa9b7d6), chaoDia = new THREE.Color(0xe9dfd0), chaoNoite = new THREE.Color(0x6a6f80);
  function aplicar(v) {
    const n = v.noite;
    ceu.intensity = 2.35 + (.85 - 2.35) * n; ceu.color.lerpColors(ceuDia, ceuNoite, n); ceu.groundColor.lerpColors(chaoDia, chaoNoite, n);
    frente.intensity = .75 + (.16 - .75) * n; frente.color.copy(ceu.color);
    sol.intensity = 3.3 + (.75 - 3.3) * n; sol.color.lerpColors(corDia, corLua, n);
    for (const [id, l] of Object.entries(luzes)) {
      const c = v[id]; l.color.setRGB(...c.cor); l.intensity = l.userData.forca * c.luz * (.62 + .38 * n);
      brilho[id].emissive.setRGB(...c.cor); brilho[id].emissiveIntensity = c.luz * 1.5;
      if (som[id]) som[id].emissiveIntensity = (c.som || 0) * 1.6;
      if (cortinas[id]) for (const p of cortinas[id]) p.scale.x = p.userData.lado * (1 - .84 * c.cortina);
      if (ares[id]) { ares[id].led.emissiveIntensity = c.ar * 2; ares[id].sopro.opacity = c.ar * (.55 + .2 * (1 - n)); }
    }
    telaTV.emissiveIntensity = v.tv * 1.25; luzTV.intensity = v.tv * 5 * (.4 + .6 * n);
    porta.rotation.y = -v.porta * 1.25; trava.emissive.setHex(v.porta > .02 ? 0xffb03a : 0x4fd07a);
  }
  return { grupo: casa, aplicar };
}
