/* A Central de Controle (AVX-Pro-Server) em 3D (DEC-254): a caixa branca e baixa, fechada, com a rede e a força atrás.
   Para quem: o assets/3d/modelos.js, que liga este arquivo à lista dos aparelhos. As formas vêm do kit.js.
   É desenho, nunca foto (DEC-239), e só com o que o site diz que ela pede: a força e a rede. O miolo, que se montava com a
   rolagem do Início, saiu com a DEC-265.
   Medidas em milímetros, z para cima e a frente em -y. */

export function criarCentral(THREE, K) {
  const { TAU, ret, circ, em, varre, face, bloco, disco, furo, mat, gravura, montador } = K;
  const PI = Math.PI, FRENTE = [PI / 2, 0, 0], TRAS = [PI / 2, PI, 0];
  const faixa = (n, passo) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * passo);

  /* ---------- as medidas ---------- */
  const W = 160, R = 36, ALT = 44, PE = 3, JUNTA = 9;          // a caixa: quadrada, baixa, cantos bem redondos
  const ESP = 1.6, PY = 7, PZ = 11;           // a placa (a face de cima fica em PZ + ESP)
  const FIXA = [[-55, -55], [55, -55], [-55, 55], [55, 55]];    // os quatro furos, na placa
  const REDE = 30, FORCA = -30;                                 // o x das duas portas de trás

  const S = (o) => new THREE.MeshStandardMaterial(o);
  const branco = mat.branco; // o branco da linha (DEC-253)
  const brancoDentro = S({ color: 0xc6c8ca, roughness: 0.7 });
  const pe = S({ color: 0x6a6c6f, roughness: 0.9 });

  /* ---------- por fora ---------- */
  const C = ret(W, W, R, 22);
  function caixaBase() {
    const M = montador();
    M.add(varre(ret(W - 22, W - 22, R - 11, 20), [[3, 0], [0, 0, 1], [0, PE + 0.4]], { inicio: true }), pe);
    // a bandeja, rasa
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

  /* ---------- a central inteira, fechada (a que se montava com a rolagem saiu do Início, DEC-265) ---------- */
  function central() {
    const g = new THREE.Group(), mesa = new THREE.Group(); mesa.rotation.x = -PI / 2; g.add(mesa);
    const { g: tampa, luz } = caixaTampa(); mesa.add(caixaBase(), tampa);
    const M = montador(); M.em([0, PY + 1, PZ + ESP], () => portas(M, materiaisDeFora())); mesa.add(M.fechar());
    return { grupo: g, agir: (s) => { luz.material.opacity = 0.8 + 0.2 * Math.cos(s * 1.6); }, vista: { theta: -0.55, phi: 1.08 } };
  }
  function materiaisDeFora() { return { aluminio: mat.niquel, estanho: mat.niquel, ouro: mat.dourado, preto: mat.liso, aco: mat.aco }; }
  return central;
}
