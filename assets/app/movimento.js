/* Os quadros do que se move na casa: a cortina do living, a do cinema e a porta da entrada (DEC-266). Quem decide a posição é o
   casa.js; aqui só se desenha o quadro dela.
   - Vêm do scripts/casa_imagens.py --movimento: assets/casa/movimento/<parada>[-pe]-<camada>-NN.avif. O 01 é o mais perto de aberto.
     O .cena da parada diz quantos são e de que camadas (data-movimento="12;base,sanca"); sem isso, a página funde as duas pontas.
   - As pontas (aberta e fechada) são as imagens paradas, em tamanho cheio: os quadros só aparecem no meio do caminho.
   - Um canvas por camada: a base cobre a imagem parada, e as luzes somam por cima (mix-blend-mode), com a força do controle.
   - Só baixa quando a parada está perto, e solta quando ela se afasta. Se um quadro faltar ou o navegador não abrir avif, funde. */
const tocadores = {};

export function carregarQuadros(quadro, parada, emPe) {
  const cena = quadro.querySelector('.cena'), aviso = cena.dataset.movimento; if (!aviso) return;
  if (tocadores[parada]?.emPe === emPe) return; soltarQuadros(quadro, parada);
  const [n, camadas] = aviso.split(';'), total = +n, t = tocadores[parada] = { emPe, total, camadas: {}, pronto: false };
  const marca = cena.querySelector('.marca'), espera = [];
  for (const c of camadas.split(',')) {
    const tela = document.createElement('canvas'); tela.className = c === 'base' ? 'meio' : 'meio luz'; tela.hidden = true; tela.setAttribute('aria-hidden', 'true'); cena.insertBefore(tela, marca);
    const quadros = Array.from({ length: total }, (_, k) => { const i = new Image(); i.decoding = 'async'; i.fetchPriority = 'low'; i.src = `assets/casa/movimento/${parada}${emPe ? '-pe' : ''}-${c}-${String(k + 1).padStart(2, '0')}.avif`; espera.push(i.decode()); return i; });
    t.camadas[c] = { tela, quadros };
  }
  Promise.all(espera).then(() => { for (const { tela, quadros } of Object.values(t.camadas)) { tela.width = quadros[0].naturalWidth; tela.height = quadros[0].naturalHeight; } t.pronto = true; }).catch(() => { t.falhou = true; });
}
export function soltarQuadros(quadro, parada) {
  const t = tocadores[parada]; if (!t) return;
  for (const { tela, quadros } of Object.values(t.camadas)) { tela.remove(); quadros.forEach(i => { i.src = ''; }); }
  delete tocadores[parada];
}
export function esconderQuadros(parada) { for (const { tela } of Object.values(tocadores[parada]?.camadas || {})) tela.hidden = true; }

// fechado: de 0 (aberto) a 1. Os quadros estão em intervalos iguais entre as duas pontas; perto delas, fica o primeiro ou o último
export function desenharQuadro(parada, fechado, luz) {
  const t = tocadores[parada]; if (!t?.pronto) return false;
  const x = Math.min(t.total - 1, Math.max(0, fechado * (t.total + 1) - 1)), k = Math.floor(x), resto = x - k;
  for (const [c, { tela, quadros }] of Object.entries(t.camadas)) {
    const g = tela.getContext('2d'); g.globalAlpha = 1; g.drawImage(quadros[k], 0, 0);
    if (resto > .01) { g.globalAlpha = resto; g.drawImage(quadros[k + 1], 0, 0); }
    tela.hidden = false; if (c !== 'base') tela.style.setProperty('--v', luz[c] ?? 1);
  }
  return true;
}
