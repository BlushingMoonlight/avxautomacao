/* Os quadros do que se move na casa: a cortina do living, a do cinema e a porta da entrada (DEC-266, DEC-267). Quem decide a
   posição é o casa.js; aqui só se desenha o quadro dela.
   - Vêm do scripts/casa_imagens.py --movimento: assets/casa/movimento/<parada>[-pe]-<camada>-NN.avif. O 01 é o mais perto de aberto.
     O .cena da parada diz quantos são e de que camadas (data-movimento="12;base,sanca"); sem isso, a página funde as duas pontas.
   - As pontas (aberta e fechada) são as imagens paradas, e entram na mesma fila dos quadros: no primeiro e no último 1/(n+1) do
     caminho, a imagem parada se funde com o quadro ao lado, no tamanho dela, e nada pula ao sair nem ao chegar.
   - Um canvas por camada: a base cobre a imagem parada, e as luzes somam por cima (mix-blend-mode), com a força do controle.
   - Só baixa quando a parada está perto e as imagens paradas, dela e da que está à vista, já chegaram, 4 por vez e primeiro
     os da parada à vista, para não segurar o resto da página na rede lenta; solta quando ela se afasta. Se um quadro faltar ou o navegador não abrir avif, funde. */
const tocadores = {};
const chegou = i => new Promise(ok => { if (i.complete && i.currentSrc) return ok(); i.addEventListener('load', ok, { once: true }); i.addEventListener('error', ok, { once: true }); });
// A fila dos downloads, uma só para os três movimentos
const JUNTOS = 4, fila = []; let baixando = 0;
function puxar() {
  while (baixando < JUNTOS && fila.length) {
    const da = fila.findIndex(x => x.quadro.classList.contains('agora')), [x] = fila.splice(Math.max(0, da), 1);
    if (tocadores[x.parada] !== x.t) { x.ok(); continue; }
    baixando++; x.i.src = x.src; x.i.decode().then(x.ok, x.erro).finally(() => { baixando--; puxar(); });
  }
}
const serve = i => i?.complete && i.naturalWidth > 0;

// pontas: por camada, a imagem parada aberta e a fechada. avisar: chamado quando os quadros chegam, saem ou faltam
export function carregarQuadros(quadro, parada, emPe, pontas, avisar) {
  const cena = quadro.querySelector('.cena'), aviso = cena.dataset.movimento; if (!aviso) return;
  if (tocadores[parada]?.emPe === emPe) return; soltarQuadros(parada);
  const [n, camadas] = aviso.split(';'), total = +n, t = tocadores[parada] = { emPe, total, camadas: {}, pronto: false, falhou: false, avisar };
  const marca = cena.querySelector('.marca'), paradas = [...document.querySelectorAll('.quadro.agora img'), ...cena.querySelectorAll('img')];
  for (const c of camadas.split(',')) {
    const tela = document.createElement('canvas'); tela.className = c === 'base' ? 'meio' : 'meio luz'; tela.hidden = true; tela.setAttribute('aria-hidden', 'true'); cena.insertBefore(tela, marca);
    t.camadas[c] = { tela, quadros: [], pontas: pontas[c] };
  }
  const baixar = () => {
    if (tocadores[parada] !== t) return; const espera = [];
    for (const [c, x] of Object.entries(t.camadas)) x.quadros = Array.from({ length: total }, (_, k) => { const i = new Image(); i.decoding = 'async'; i.fetchPriority = 'low'; const src = `assets/casa/movimento/${parada}${emPe ? '-pe' : ''}-${c}-${String(k + 1).padStart(2, '0')}.avif`; espera.push(new Promise((ok, erro) => fila.push({ i, src, quadro, parada, t, ok, erro }))); return i; });
    puxar(); return Promise.all(espera).then(() => { t.pronto = true; }, () => { t.falhou = true; }).then(() => { if (tocadores[parada] === t) avisar(); });
  };
  Promise.all(paradas.map(chegou)).then(baixar);
}
export function soltarQuadros(parada) {
  const t = tocadores[parada]; if (!t) return; delete tocadores[parada];
  for (const { tela, quadros } of Object.values(t.camadas)) { tela.remove(); quadros.forEach(i => { i.src = ''; }); }
  t.avisar();
}
export function quadrosVindo(parada) { const t = tocadores[parada]; return !!t && !t.pronto && !t.falhou; }
export function quadrosProntos(parada) { return !!tocadores[parada]?.pronto; }
export function esconderQuadros(parada) { for (const { tela } of Object.values(tocadores[parada]?.camadas || {})) tela.hidden = true; }

// fechado: de 0 (aberto) a 1. A fila é a imagem aberta, os quadros em intervalos iguais e a imagem fechada
export function desenharQuadro(parada, fechado, luz) {
  const t = tocadores[parada]; if (!t?.pronto) return false;
  const onde = fechado * (t.total + 1), k = Math.min(t.total, Math.floor(onde)), resto = onde - k;
  for (const [c, { tela, quadros, pontas }] of Object.entries(t.camadas)) {
    const qual = n => n === 0 ? (serve(pontas[0]) ? pontas[0] : quadros[0]) : n > t.total ? (serve(pontas[1]) ? pontas[1] : quadros.at(-1)) : quadros[n - 1];
    if (tela.hidden) {   // no tamanho da imagem parada que o navegador escolheu: ao trocar uma pela outra, a nitidez é a mesma
      const l = +(/-(\d+)\.\w+$/.exec(pontas[0].currentSrc)?.[1] || quadros[0].naturalWidth), a = Math.round(l * quadros[0].naturalHeight / quadros[0].naturalWidth);
      if (tela.width !== l || tela.height !== a) { tela.width = l; tela.height = a; }
    }
    const g = tela.getContext('2d'); g.globalAlpha = 1; g.drawImage(qual(k), 0, 0, tela.width, tela.height);
    if (resto > .002) { g.globalAlpha = resto; g.drawImage(qual(k + 1), 0, 0, tela.width, tela.height); }
    tela.hidden = false; if (c !== 'base') tela.style.setProperty('--v', luz[c] ?? 1);
  }
  return true;
}
