/* O 3D dos aparelhos no simulador (DEC-239; docs/fluxo/inicio.md, seção 3, e docs/fluxo/simulador.md, parte 1).
   Este arquivo é pequeno e não carrega nada de 3D sozinho: o three.js e o motor (assets/3d/motor.js) só entram no simulador,
   quando a pessoa toca na imagem de um aparelho (a imagem vira o 3D no mesmo lugar e do mesmo tamanho). No Início, quem
   chama o motor é a casa (assets/app/casa.js), um aparelho por parada (DEC-265).
   Com o pedido de menos movimento, nada gira sozinho: só pelo gesto, pelas setas ou pelos botões.
   Se o 3D não abrir (sem WebGL), a imagem fixa continua e a página fica igual. */
const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');
let motor = null;
function carregarMotor() {
  if (!motor) motor = import('./motor.js').then((m) => m.criarMotor({ reduzido: () => menosMovimento.matches }));
  return motor;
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
window.avx3d = { motor: () => motor };
