/* Os quadros do que se move na casa: a cortina do living, a do cinema e a porta da entrada (DEC-266, DEC-267). Quem decide a
   posição é o casa.js; aqui só se desenha o quadro dela.
   - Vêm do scripts/casa_imagens.py --movimento: assets/casa/movimento/<parada>[-pe]-<camada>-NN.avif. O 01 é o mais perto de aberto.
     O .cena da parada diz quantos são e de que camadas (data-movimento="12;base,sanca"); sem isso, a página funde as duas pontas.
   - As pontas (aberta e fechada) são as imagens paradas, e entram na mesma fila dos quadros: no primeiro e no último 1/(n+1) do
     caminho, a imagem parada se funde com o quadro ao lado, no tamanho dela, e nada pula ao sair nem ao chegar.
   - Um canvas por camada: a base cobre a imagem parada, e as luzes somam por cima (mix-blend-mode), com a força do controle.
   - Só baixa quando a parada está perto e as imagens paradas, dela e da que está à vista, já chegaram; 4 por vez e primeiro os da
     parada à vista (que chega a 8), para não segurar o resto da página na rede lenta. Só abre os da parada à vista, e solta quando ela se afasta.
     Se um quadro faltar ou o navegador não abrir avif, funde. */
import { emGesto } from './rolagem.js';
const tocadores = {};
const chegou = i => new Promise(ok => { if (i.complete && i.currentSrc) return ok(); i.addEventListener('load', ok, { once: true }); i.addEventListener('error', ok, { once: true }); });
// Duas filas para os três movimentos: a dos downloads, e a de abrir o avif, um quadro por vez e com folga entre eles, para nada travar na rolagem
// A parada à vista não espera os downloads das vizinhas: tem vagas a mais (DEC-269)
function fila(juntos, aMais = 0) {
  const espera = [], aVista = x => x.t.quadro.classList.contains('agora'); let n = 0;
  const puxar = () => { while (espera.length) { const agora = espera.findIndex(aVista); if (n >= juntos + (agora < 0 ? 0 : aMais)) return; const [x] = espera.splice(Math.max(0, agora), 1); if (tocadores[x.t.parada] !== x.t) { x.erro(); continue; } n++; x.faz().then(x.ok, x.erro).finally(() => { n--; puxar(); }); } };
  return Object.assign((t, faz) => new Promise((ok, erro) => { espera.push({ t, faz, ok, erro }); puxar(); }), { puxar });
}
const baixar = fila(4, 4), abrir = fila(1);
// largar: a parada que se afastou devolve a vaga; sem isso, os quadros da seguinte nunca viriam
const trazer = (t, url) => baixar(t, () => new Promise((ok, erro) => { const i = new Image(); i.decoding = 'async'; i.fetchPriority = t.quadro.classList.contains('agora') ? 'auto' : 'low'; i.onload = () => ok(i); i.onerror = erro; i.largar = erro; t.imagens.push(i); i.src = url; }));

// pontas: por camada, a imagem parada aberta e a fechada. avisar: chamado quando os quadros chegam, saem ou faltam.
// abertos: só a parada à vista, já parada, abre os quadros; a vizinha só os baixa (a memória do celular é pouca)
export function carregarQuadros(quadro, parada, emPe, pontas, abertos, avisar) {
  const cena = quadro.querySelector('.cena'), aviso = cena.dataset.movimento; if (!aviso) return;
  if (tocadores[parada]?.emPe !== emPe) {
    soltarQuadros(parada); const [n, camadas] = aviso.split(';'), total = +n;
    const t = tocadores[parada] = { quadro, parada, emPe, total, camadas: {}, pronto: false, falhou: false, abriu: false, avisar, imagens: [], guardados: [] };
    for (const c of camadas.split(',')) {
      const tela = document.createElement('canvas'); tela.className = c === 'base' ? 'meio' : 'meio luz'; tela.hidden = true; tela.setAttribute('aria-hidden', 'true'); cena.insertBefore(tela, cena.querySelector('.marca'));
      t.camadas[c] = { tela, fila: [], pontas: pontas[c] };
    }
    t.baixados = Promise.all([...document.querySelectorAll('.quadro.agora img'), ...cena.querySelectorAll('img')].map(chegou)).then(() => Promise.all(Object.entries(t.camadas).map(async ([c, x]) => {
      const nomes = Array.from({ length: total }, (_, k) => `assets/casa/movimento/${parada}${emPe ? '-pe' : ''}-${c}-${String(k + 1).padStart(2, '0')}.avif`);
      x.largura = +/-(\d+)\.\w+$/.exec(x.pontas[0].currentSrc)[1];   // o tamanho da imagem parada que o navegador escolheu
      x.partes = await Promise.all([x.pontas[0].currentSrc, ...nomes, x.pontas[1].currentSrc].map(u => trazer(t, u)));
    })));
    t.baixados.catch(() => { t.falhou = true; });
  }
  if (quadro.classList.contains('agora')) baixar.puxar();
  const t = tocadores[parada]; if (!abertos || t.abriu) return; t.abriu = true;
  t.baixados.then(() => Promise.all(Object.values(t.camadas).map(async x => {
    x.fila = await Promise.all(x.partes.map(b => abrir(t, async () => { do await new Promise(ok => setTimeout(ok, emGesto() ? 100 : 0)); while (emGesto()); await b.decode(); const i = await createImageBitmap(b); if (tocadores[parada] === t) t.guardados.push(i); else i.close(); return i; }))); x.partes = null;
  }))).then(() => { t.imagens = []; t.pronto = true; }, () => { t.falhou = true; }).then(() => { if (tocadores[parada] === t) avisar(); });
}
export function soltarQuadros(parada) {
  const t = tocadores[parada]; if (!t) return; delete tocadores[parada]; t.imagens.forEach(i => { i.onload = i.onerror = null; i.src = ''; i.largar(); });
  for (const { tela } of Object.values(t.camadas)) { tela.width = tela.height = 0; tela.remove(); } t.guardados.forEach(i => i.close());
  t.avisar();
}
export function quadrosVindo(parada) { const t = tocadores[parada]; return !!t && !t.pronto && !t.falhou; }
export function quadrosProntos(parada) { return !!tocadores[parada]?.pronto; }
export function esconderQuadros(parada) { for (const { tela } of Object.values(tocadores[parada]?.camadas || {})) tela.hidden = true; }

// fechado: de 0 (aberto) a 1. A fila é a imagem aberta, os quadros em intervalos iguais e a imagem fechada
export function desenharQuadro(parada, fechado, luz) {
  const t = tocadores[parada]; if (!t?.pronto) return false;
  const onde = fechado * (t.total + 1), k = Math.min(t.total, Math.floor(onde)), resto = onde - k;
  for (const [c, { tela, fila, largura }] of Object.entries(t.camadas)) {
    // No tamanho da imagem parada: ao trocar uma pela outra, a nitidez é a mesma
    if (tela.width !== largura) { tela.width = largura; tela.height = Math.round(largura * fila[1].height / fila[1].width); }
    const g = tela.getContext('2d'); g.globalAlpha = 1; g.drawImage(fila[k], 0, 0, tela.width, tela.height);
    if (resto > .002) { g.globalAlpha = resto; g.drawImage(fila[k + 1], 0, 0, tela.width, tela.height); }
    tela.hidden = false; if (c !== 'base') tela.style.setProperty('--v', luz[c] ?? 1);
  }
  return true;
}
