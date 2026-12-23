/* O 3D dos aparelhos nas páginas do site (DEC-239; docs/fluxo/inicio.md, seção 3, e docs/fluxo/simulador.md, parte 1).
   Este arquivo é pequeno e não carrega nada de 3D sozinho: o three.js e o motor (assets/3d/motor.js) só entram
   - no Início, quando a lista das categorias chega perto da tela (antes disso, a imagem fixa do mesmo modelo), e
     quando o princípio chega perto, para a central que se monta com a rolagem;
   - no simulador, quando a pessoa toca na imagem de um aparelho (a imagem vira o 3D no mesmo lugar e do mesmo tamanho).
   Com o pedido de menos movimento, nada gira sozinho: só pelo gesto, pelas setas ou pelos botões.
   Se o 3D não abrir (sem WebGL), a imagem fixa continua e a página fica igual. */
const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');
let motor = null;
function carregarMotor() {
  if (!motor) motor = import('./motor.js').then((m) => m.criarMotor({ reduzido: () => menosMovimento.matches }));
  return motor;
}
const botao = (texto, rotulo, extra = {}) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'botao avx3d__botao'; b.textContent = texto;
  if (rotulo) b.setAttribute('aria-label', rotulo);
  for (const [k, v] of Object.entries(extra)) b.setAttribute(k, v);
  return b;
};

/* ---------- o Início: a central que se monta com a rolagem (docs/fluxo/inicio.md, seção 2) ----------
   As peças se juntam conforme a pessoa rola até a seção; voltar a rolagem desfaz. Cada frase da marca acende quando
   a peça dela encaixa. O palco para na tela pelo tempo de um trilho (3d.css), e a página nunca trava. Toques: 0 (sem gesto, para nunca prender a rolagem). Com menos movimento, a central fica
   montada e parada, com as frases todas acesas. Antes do 3D (e sem ele), a imagem fixa da central montada. */
const montagem = document.querySelector('.avx3d[data-avx3d-montar]');
if (montagem) {
  const secao = montagem.closest('section') || montagem;
  const frases = [...secao.querySelectorAll('[data-encaixe]')];
  const perto = new IntersectionObserver((entradas) => {
    if (!entradas.some((e) => e.isIntersecting)) return;
    perto.disconnect();
    carregarMotor().then(async (m) => { await m.preparar(montagem.dataset.avx3d); ligarMontagem(m, montagem, frases); }).catch((erro) => { montagem.classList.add('avx3d--parada'); console.warn('3D indisponível:', erro.message); });
  }, { rootMargin: '200px' });
  perto.observe(secao);
}
function ligarMontagem(m, lugar, frases) {
  const palco = lugar.querySelector('.avx3d__palco');
  const v = m.visor(palco, lugar.dataset.avx3d, { gestos: false, montagem: true });
  // O quanto já montou. Com o trilho (3d.css), o palco fica parado na tela enquanto a página anda por ele: começa um
  // pouco antes de ele prender e termina um pouco antes de soltar. Sem o trilho, começa quando o alto do palco entra por
  // baixo da tela e termina quando o meio dele chega a 45% da altura.
  const progresso = () => {
    const r = palco.getBoundingClientRect(), h = innerHeight, t = lugar.getBoundingClientRect(), percurso = t.height - r.height;
    if (percurso > h * 0.4) { const antes = h * 0.1, andou = (parseFloat(getComputedStyle(palco).top) || 0) - t.top; return Math.min(1, Math.max(0, (andou + antes) / (percurso * 0.9 + antes))); }
    const fim = h * 0.45 - r.height / 2;
    return Math.min(1, Math.max(0, (h - r.top) / (h - fim)));
  };
  // A rolagem anda aos saltos (a roda do mouse, o quadro perdido); a montagem vai atrás dela com um atraso curto, e o
  // movimento sai liso nos dois sentidos.
  let pedido = false, mostrado = -1, antes = 0;
  const atualizar = (agora) => {
    pedido = false;
    const parada = menosMovimento.matches, p = parada ? 1 : progresso();
    if (mostrado < 0 || parada) mostrado = p; else mostrado += (p - mostrado) * (1 - Math.exp(-Math.min(200, agora - antes) / 80));
    antes = agora;
    if (Math.abs(p - mostrado) < 0.0008) mostrado = p;
    m.montar(v, mostrado, mostrado !== p);
    lugar.dataset.montagem = p >= 1 ? 'montada' : 'montando';
    frases.forEach((f) => f.classList.toggle('site-frase--apagada', p < +f.dataset.encaixe - 0.002));
    lugar.dataset.progresso = p.toFixed(4);
    if (mostrado !== p) pedir(true);
  };
  const pedir = (segue) => { if (pedido) return; pedido = true; if (segue !== true) antes = performance.now() - 16; requestAnimationFrame(atualizar); };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir);
  menosMovimento.addEventListener?.('change', pedir);
  atualizar(performance.now());
}

/* ---------- o Início: as sete categorias ---------- */
const lugares = [...document.querySelectorAll('.avx3d[data-avx3d]:not([data-avx3d-montar])')];
if (lugares.length) {
  const secao = lugares[0].closest('section') || lugares[0];
  const perto = new IntersectionObserver((entradas) => {
    if (!entradas.some((e) => e.isIntersecting)) return;
    perto.disconnect();
    carregarMotor().then(async (m) => { // um por vez, com a página livre entre eles
      for (const l of lugares) { ligarCategoria(m, l); await new Promise((ok) => setTimeout(ok, 30)); }
    }).catch((erro) => console.warn('3D indisponível:', erro.message));
  }, { rootMargin: '200px' });
  perto.observe(secao);
}
function ligarCategoria(m, lugar) {
  const palco = lugar.querySelector('.avx3d__palco');
  const nome = () => palco.dataset.nome || lugar.querySelector('img')?.alt || '';
  palco.tabIndex = 0; palco.setAttribute('role', 'img');
  const rotular = () => palco.setAttribute('aria-label', `${nome()} em 3D. Arraste para os lados para girar; as setas também giram, e mais e menos aproximam.`);
  rotular();
  const v = m.visor(palco, lugar.dataset.avx3d, { giroSozinho: true });
  const controles = document.createElement('div'); controles.className = 'avx3d__controles';
  const giro = document.createElement('div'); giro.className = 'avx3d__grupo'; giro.setAttribute('role', 'group'); giro.setAttribute('aria-label', 'Girar e aproximar');
  giro.append(
    botao('‹', 'Girar para a esquerda'), botao('›', 'Girar para a direita'),
    botao('+', 'Aproximar'), botao('−', 'Afastar'));
  const [esq, dir, mais, menos] = giro.children;
  esq.addEventListener('click', () => m.girar(v, 0.35)); dir.addEventListener('click', () => m.girar(v, -0.35));
  mais.addEventListener('click', () => m.aproximar(v, 0.88)); menos.addEventListener('click', () => m.aproximar(v, 1.12));
  controles.append(giro);
  // A Iluminação: o mesmo AVX-Touchpad, de 1 a 4 teclas (simulador.md, item 1).
  if (lugar.dataset.avx3dTeclas !== undefined) {
    const teclas = document.createElement('div'); teclas.className = 'avx3d__grupo'; teclas.setAttribute('role', 'group'); teclas.setAttribute('aria-label', 'Número de teclas do AVX-Touchpad');
    const atual = +(lugar.dataset.avx3d.match(/(\d)$/) || [0, 4])[1];
    for (let n = 1; n <= 4; n++) {
      const b = botao(String(n), `${n} ${n === 1 ? 'tecla' : 'teclas'}`, { 'aria-pressed': String(n === atual) });
      b.addEventListener('click', () => {
        teclas.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        m.trocar(v, `avx-touchpad-${n}`); palco.dataset.nome = `AVX-Touchpad ${n}`; rotular();
      });
      teclas.append(b);
    }
    const r = document.createElement('span'); r.className = 'rotulo avx3d__rotulo'; r.textContent = 'Teclas';
    controles.append(r, teclas);
  }
  lugar.append(controles);
}

/* ---------- o simulador: a imagem que vira 3D ao tocar ---------- */
const minis = [...document.querySelectorAll('.avx3d-mini[data-avx3d]')];
let aberta = null;
function fechar(mini) {
  if (!mini._v) return;
  motor.then((m) => { m.remover(mini._v); mini._v = null; });
  mini.setAttribute('aria-pressed', 'false');
  mini.setAttribute('aria-label', `Ver o ${mini.dataset.nome} em 3D`);
  if (aberta === mini) aberta = null;
}
async function abrir(mini) {
  if (aberta && aberta !== mini) fechar(aberta);
  aberta = mini;
  mini.setAttribute('aria-busy', 'true');
  try {
    const m = await carregarMotor();
    if (aberta !== mini) return;
    mini._v = m.visor(mini, mini.dataset.avx3d, { giroSozinho: true, aoSair: () => fechar(mini) });
    mini.setAttribute('aria-pressed', 'true');
    mini.setAttribute('aria-label', `${mini.dataset.nome} em 3D. Arraste para os lados ou use as setas para girar; toque de novo para voltar à imagem.`);
  } catch (erro) {
    console.warn('3D indisponível:', erro.message); aberta = null;
  } finally { mini.removeAttribute('aria-busy'); }
}
minis.forEach((mini) => {
  mini.dataset.nome = mini.closest('.sim-item')?.querySelector('.sim-item__nome')?.textContent || '';
  mini.setAttribute('aria-pressed', 'false');
  mini.addEventListener('click', () => {
    if (mini._v && mini._v.moveu > 8) { mini._v.moveu = 0; return; } // foi um giro, não um toque
    if (mini._v) fechar(mini); else abrir(mini);
  });
});

// Para os testes de tela (scripts/3d_telas.mjs): o estado do motor, sem mexer em nada.
// O carregar serve à demonstração do app (assets/app/gemeo.js), que desenha no mesmo contexto WebGL (DEC-257).
window.avx3d = { motor: () => motor, carregar: carregarMotor };
