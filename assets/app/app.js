/* A demonstração do app AVX no Início (a seção "A casa viva"; DEC-239, DEC-257, docs/fluxo/inicio.md, seção 4).
   Um apartamento inventado, em duas partes que mudam juntas: o gêmeo digital em 3D (gemeo.js e apartamento.js) e o app,
   claro, dentro de um celular desenhado aqui. Nada muda sozinho: a casa só muda pelo toque, pela cena ou pelo mordomo.
   Quem carrega: assets/app/carregar.js, só quando a seção chega perto da tela (o LCP não espera por isto).
   Peças isoladas: o mordomo (mordomo.js), o vocabulário fechado das ações (validarAcao) e o 3D, que só lê o estado.
   Sem WebGL, fica a imagem da casa na cena mais próxima (imagens/), e os controles continuam funcionando. */
import { perguntarAoMordomo, mariaResponde } from './mordomo.js';

export function iniciarApp(raiz) {
  'use strict';
  const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- O apartamento (inventado): o que cada ambiente tem ---------- */
  const SALAS = [
    { id: 'sala', nome: 'Sala', de: 'da sala', icone: 'sofa', cor: true, cortina: true, clima: true, tv: true, porta: true, musica: true },
    { id: 'cozinha', nome: 'Cozinha', de: 'da cozinha', icone: 'panela', musica: true },
    { id: 'quarto', nome: 'Quarto', de: 'do quarto', icone: 'cama', cor: true, cortina: true, clima: true },
    { id: 'suite', nome: 'Suíte', de: 'da suíte', icone: 'camaDupla', cor: true, cortina: true, clima: true, musica: true },
    { id: 'banheiro', nome: 'Banheiro', de: 'do banheiro', icone: 'gota' },
    { id: 'varanda', nome: 'Varanda', de: 'da varanda', icone: 'folha', musica: true }
  ];
  const SALA = Object.fromEntries(SALAS.map(s => [s.id, s]));
  const FAIXAS = ['Bossa ao entardecer', 'Jazz de domingo', 'Piano calmo', 'Clássicos brasileiros'];
  const CORES = [['quente', 'Branco quente', [1, .62, .3]], ['neutra', 'Branco neutro', [1, .84, .66]], ['fria', 'Branco frio', [.78, .88, 1]], ['azul', 'Azul', [.22, .36, 1]], ['rosa', 'Rosa', [1, .24, .5]]];
  const COR = Object.fromEntries(CORES.map(c => [c[0], c[2]]));
  const CENAS = [
    { id: 'manha', nome: 'Bom dia', icone: 'sol' }, { id: 'cheguei', nome: 'Cheguei', icone: 'casa' },
    { id: 'cinema', nome: 'Cinema', icone: 'tv' }, { id: 'boa-noite', nome: 'Boa noite', icone: 'lua' }
  ];
  const CENA = Object.fromEntries(CENAS.map(c => [c.id, c]));

  /* ---------- Os ícones: traços simples, desenhados para este app ---------- */
  const TRACOS = {
    sofa: 'M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 17v2M18 17v2', panela: 'M5 10h14v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM2.500 12H5M19 12h2.500M8 7h8M12 4.500V7',
    cama: 'M3 19v-7h13a5 5 0 0 1 5 5v2M3 5v14M3 16h18M6 12V9.500h5V12', camaDupla: 'M3 19v-4a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v4M3 16.500h18M5 12V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5M8 12V9.500h3V12M13 12V9.500h3V12',
    gota: 'M12 3.500s6 6.300 6 10.500a6 6 0 0 1-12 0c0-4.200 6-10.500 6-10.500z', folha: 'M5 19C5 9 11 5 20 4.500 20 14 15 19 8 17.500M5 20c1-5 4-8 9-10',
    luz: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.600 10.800c.7.600 1.100 1.300 1.100 2.200h5c0-.9.4-1.600 1.100-2.200A6 6 0 0 0 12 3z', cortina: 'M3 4h18M5 4v16h5c0-7-1-12-1.500-16M19 4v16h-5c0-7 1-12 1.500-16',
    ar: 'M4 5h16a1 1 0 0 1 1 1v5H3V6a1 1 0 0 1 1-1zM6 8.500h8M7 14c0 2-1.500 2-1.500 4M12 14c0 2-1.500 2-1.500 4M17 14c0 2-1.500 2-1.500 4', tv: 'M4 5h16v11H4zM9 20h6M12 16v4',
    porta: 'M6 21V4h12v17M3.500 21h17M14.500 12v1.500', som: 'M9 18a2.500 2.500 0 1 1-2.500-2.500H9V5l10-2v12.500M19 16a2.500 2.500 0 1 1-2.500-2.500H19', sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400',
    casa: 'M4 11l8-7 8 7v9H4zM10 20v-5h4v5', lua: 'M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z', fala: 'M4 5h16v11H11l-4.500 4v-4H4z', volta: 'M15 5l-7 7 7 7', vai: 'M9 5l7 7-7 7'
  };
  const icone = nome => `<svg class="app-icone" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRACOS[nome]}"/></svg>`;

  /* ---------- A moldura: o palco do 3D e o celular ---------- */
  const imagem = raiz.querySelector('[data-app-avx-imagem]');
  const barra = classe => `<div class="app-barra ${classe}" aria-hidden="true"><span class="numero" data-hora></span><span class="app-barra__ilha"></span><span class="app-barra__sinal"><i></i><i></i><i></i><b></b></span></div>`;
  raiz.innerHTML = `
  ${barra('app-barra--fora')}
  <div class="app-gemeo" data-ref="palco" role="group" tabindex="0" aria-label="O apartamento em 3D. Toque num cômodo para abrir os controles dele; arraste para os lados ou use as setas para girar.">
    ${SALAS.map(s => `<span class="app-gemeo__rotulo" data-rotulo="${s.id}" aria-hidden="true">${s.nome}</span>`).join('')}
    <div class="app-gemeo__alto">
      <div class="app-gemeo__par" role="group" aria-label="A hora lá fora">
        <button type="button" data-noite="0" aria-pressed="true">Dia</button><button type="button" data-noite="1" aria-pressed="false">Noite</button>
      </div>
      <button class="app-gemeo__inteira" data-ref="inteira" type="button" hidden>Casa toda</button>
    </div>
    <div class="app-gemeo__giro" data-ref="giro" role="group" aria-label="Girar a casa">
      <button type="button" data-giro=".5" aria-label="Girar para a esquerda">${icone('volta')}</button><button type="button" data-giro="-.5" aria-label="Girar para a direita">${icone('vai')}</button>
    </div>
  </div>
  <div class="app-celular"><div class="app-celular__tela">
    ${barra('app-barra--dentro')}
    <div class="app-avx__corpo">
      <div class="app-avx__vista" data-vista="casa" id="app-vista-casa" role="tabpanel" aria-label="Casa">
        <div data-ref="inicio" class="app-avx__pagina">
          <div class="app-avx__cabeca"><p class="app-avx__titulo">Minha casa</p><p class="app-avx__sub" data-ref="resumo"></p></div>
          <p class="app-avx__secao">Cenas</p><div class="app-avx__cenas" data-ref="cenas"></div>
          <p class="app-avx__secao">Ambientes</p><div class="app-avx__ambientes" data-ref="ambientes"></div>
        </div>
        <div data-ref="ambiente" class="app-avx__pagina" hidden></div>
      </div>
      <div class="app-avx__vista app-avx__vista--mordomo" data-vista="mordomo" id="app-vista-mordomo" role="tabpanel" aria-label="Mordomo" hidden>
        <div class="app-avx__cabeca"><p class="app-avx__titulo">Mordomo</p><p class="app-avx__sub">Maria, assistente da AVX</p></div>
        <div class="app-avx__conversa" data-ref="conversa" role="log" aria-live="polite" aria-relevant="additions" tabindex="0" aria-label="Conversa com o mordomo"></div>
        <div class="app-avx__pe">
          <div class="app-avx__sugestoes" data-ref="sugestoes" role="group" aria-label="Sugestões"></div>
          <form class="app-avx__envio" data-ref="envio" autocomplete="off">
            <label class="sr" for="app-avx-pergunta">Mensagem para o mordomo</label>
            <input class="app-avx__entrada" id="app-avx-pergunta" name="pergunta" type="text" maxlength="500" placeholder="Peça algo para a casa" enterkeyhint="send">
            <button class="app-avx__enviar" type="submit">Enviar</button>
          </form>
          <p class="app-avx__ia" data-ref="ia" hidden>Assistente virtual (IA). <a href="/privacidade.html#chat">Política de Privacidade</a></p>
        </div>
      </div>
    </div>
    <div class="app-avx__abas" role="tablist" aria-label="Seções do app">
      <button class="app-avx__aba" data-aba="casa" role="tab" aria-controls="app-vista-casa" aria-selected="true" type="button">${icone('casa')}Casa</button>
      <button class="app-avx__aba" data-aba="mordomo" role="tab" aria-controls="app-vista-mordomo" aria-selected="false" tabindex="-1" type="button">${icone('fala')}Mordomo</button>
    </div>
  </div></div>`;
  const $ = ref => raiz.querySelector(`[data-ref="${ref}"]`);
  const palco = $('palco');
  if (imagem) palco.prepend(imagem); // a imagem da casa continua no lugar até o 3D desenhar

  /* ---------- O estado da casa ---------- */
  const estado = { noite: false, hora: '10:20', cena: { id: null, origem: '' }, salas: {}, aberta: null };
  function casaDeDia() {
    for (const s of SALAS) estado.salas[s.id] = {
      luz: 0, ultimaLuz: 80, cor: 'quente', cortina: s.cortina ? 100 : null, clima: s.clima ? { ligado: false, alvo: 23 } : null,
      musica: s.musica ? { tocando: false, volume: 30, faixa: FAIXAS[0] } : null, tv: s.tv ? false : null, porta: s.porta ? false : null
    };
    Object.assign(estado, { noite: false, hora: '10:20', cena: { id: null, origem: '' } });
  }

  /* ---------- Mudar a casa: um caminho só, para os toques, as cenas e o mordomo ---------- */
  const dentro = (n, a, z) => Math.max(a, Math.min(z, Math.round(n)));
  function mudarLuz(id, nivel) { const s = estado.salas[id]; s.luz = dentro(nivel, 0, 100); if (s.luz >= 30) s.ultimaLuz = s.luz; }
  function mudarCortina(id, pos) { const s = estado.salas[id]; if (s.cortina != null) s.cortina = dentro(pos, 0, 100); }
  function mudarClima(id, ligado, alvo) { const c = estado.salas[id].clima; if (!c) return; c.ligado = ligado; if (alvo != null) c.alvo = dentro(alvo, 17, 28); }
  function mudarMusica(id, tocando, volume, faixa) { const m = estado.salas[id].musica; if (!m) return; m.tocando = tocando; if (volume != null) m.volume = volume; if (faixa) m.faixa = faixa; }
  const mudarTV = (id, ligada) => { if (estado.salas[id].tv != null) estado.salas[id].tv = ligada; };
  const mudarPorta = (id, aberta) => { if (estado.salas[id].porta != null) estado.salas[id].porta = aberta; };

  function aplicarCena(id, origem) {
    const luzes = l => { for (const s of SALAS) { mudarLuz(s.id, l[s.id] || 0); if (s.cor) estado.salas[s.id].cor = 'quente'; } };
    const cortinas = v => { for (const s of SALAS) mudarCortina(s.id, v); };
    const desligar = () => { for (const s of SALAS) { mudarClima(s.id, false); mudarMusica(s.id, false); mudarTV(s.id, false); mudarPorta(s.id, false); } };
    desligar();
    if (id === 'manha') { luzes({}); cortinas(100); mudarMusica('cozinha', true, 25, 'Bossa ao entardecer'); }
    if (id === 'cheguei') { luzes({ sala: 85, cozinha: 75, varanda: 60 }); cortinas(100); mudarClima('sala', true, 23); mudarMusica('sala', true, 25, 'Jazz de domingo'); mudarPorta('sala', true); }
    if (id === 'cinema') { luzes({ sala: 10 }); cortinas(0); mudarClima('sala', true, 22); mudarTV('sala', true); }
    if (id === 'boa-noite') { luzes({ suite: 15 }); cortinas(0); mudarClima('suite', true, 23); mudarClima('quarto', true, 23); }
    estado.noite = id !== 'manha'; estado.hora = { manha: '07:10', cheguei: '18:50', cinema: '20:40', 'boa-noite': '23:00' }[id];
    estado.cena = { id, origem };
  }

  /* ---------- O vocabulário fechado das ações (vale para o intérprete local e para a IA) ---------- */
  const TIPOS = ['cena', 'luz', 'cortina', 'clima', 'musica', 'tv', 'porta'];
  function validarAcao(a) {
    if (!a || typeof a !== 'object' || !TIPOS.includes(a.tipo)) return null;
    if (a.tipo === 'cena') return CENA[a.valor] ? { tipo: 'cena', valor: a.valor } : null;
    if (!(a.comodo === 'todos' || SALA[a.comodo])) return null;
    const { tipo, comodo } = a, n = Number(a.valor), inteiro = Math.round(n);
    if (tipo === 'luz' || tipo === 'cortina') return Number.isFinite(n) && n >= 0 && n <= 100 ? { tipo, comodo, valor: inteiro } : null;
    if (tipo === 'clima') return a.valor === 'desligar' ? { tipo, comodo, valor: 'desligar' } : Number.isFinite(n) && n >= 17 && n <= 28 ? { tipo, comodo, valor: inteiro } : null;
    // A música: tocar, parar ou o volume (1 a 100), que deixa tocando nele (DEC-243)
    if (tipo === 'musica') return ['tocar', 'parar'].includes(a.valor) ? { tipo, comodo, valor: a.valor } : typeof a.valor === 'number' && Number.isFinite(n) && n >= 1 && n <= 100 ? { tipo, comodo, valor: inteiro } : null;
    if (tipo === 'tv') return ['ligar', 'desligar'].includes(a.valor) ? { tipo, comodo, valor: a.valor } : null;
    return ['abrir', 'fechar'].includes(a.valor) ? { tipo, comodo, valor: a.valor } : null;
  }
  function aplicarAcao(a, origem) {
    if (a.tipo === 'cena') { aplicarCena(a.valor, origem); return `cena ${CENA[a.valor].nome}`; }
    estado.cena = { id: null, origem };
    for (const id of a.comodo === 'todos' ? SALAS.map(s => s.id) : [a.comodo]) {
      if (a.tipo === 'luz') mudarLuz(id, a.valor);
      if (a.tipo === 'cortina') mudarCortina(id, a.valor);
      if (a.tipo === 'clima') a.valor === 'desligar' ? mudarClima(id, false) : mudarClima(id, true, a.valor);
      if (a.tipo === 'musica') typeof a.valor === 'number' ? mudarMusica(id, true, a.valor) : mudarMusica(id, a.valor === 'tocar');
      if (a.tipo === 'tv') mudarTV(id, a.valor === 'ligar');
      if (a.tipo === 'porta') mudarPorta(id, a.valor === 'abrir');
    }
    const onde = a.comodo === 'todos' ? 'casa toda' : SALA[a.comodo].nome.toLowerCase();
    if (a.tipo === 'luz') return `luz, ${onde}: ${a.valor ? a.valor + '%' : 'apagada'}`;
    if (a.tipo === 'cortina') return `cortina, ${onde}: ${a.valor === 100 ? 'aberta' : a.valor === 0 ? 'fechada' : a.valor + '%'}`;
    if (a.tipo === 'clima') return `ar, ${onde}: ${a.valor === 'desligar' ? 'desligado' : a.valor + ' °C'}`;
    if (a.tipo === 'musica') return `música, ${onde}: ${typeof a.valor === 'number' ? 'volume ' + a.valor : a.valor === 'tocar' ? 'tocando' : 'parada'}`;
    if (a.tipo === 'tv') return `TV: ${a.valor === 'ligar' ? 'ligada' : 'desligada'}`;
    return `porta de entrada: ${a.valor === 'abrir' ? 'aberta' : 'trancada'}`;
  }
  const casaParaOMordomo = () => ({
    hora: estado.hora, cenas: CENAS.map(c => c.id),
    salas: SALAS.map(s => { const e = estado.salas[s.id]; return { id: s.id, luz: e.luz, cortina: e.cortina, clima: e.clima ? (e.clima.ligado ? e.clima.alvo : 'desligado') : null, musica: e.musica ? (e.musica.tocando ? e.musica.volume : 'desligado') : null }; }),
    nome: id => SALA[id].nome, temSom: id => !!SALA[id].musica, temCortina: id => !!SALA[id].cortina, temAr: id => !!SALA[id].clima,
    retrato: () => {
      const acesas = SALAS.filter(s => estado.salas[s.id].luz).map(s => s.nome.toLowerCase()), S = estado.salas.sala;
      return `${acesas.length ? 'Luz acesa: ' + acesas.join(', ') : 'Todas as luzes apagadas'}. TV ${S.tv ? 'ligada' : 'desligada'}, porta de entrada ${S.porta ? 'aberta' : 'trancada'}.`;
    }
  });

  /* ---------- As peças do app: o cartão, com o ícone, o nome e o estado, e o controle ---------- */
  const cria = (tag, classe, html) => { const e = document.createElement(tag); if (classe) e.className = classe; if (html) e.innerHTML = html; return e; };
  const aoTocar = fn => () => { fn(); estado.cena = { id: null, origem: 'app' }; desenhar(); };
  /* tipo: a cor do ícone aceso; alternar: o toque no ícone e no nome; ler: { ligado, texto } */
  function cartao({ tipo, nome, icone: ic, alternar, ler, extra, largo }) {
    const c = cria('div', `app-cartao app-cartao--${tipo}${largo ? ' app-cartao--largo' : ''}`);
    const b = cria('button', 'app-cartao__toque', `<span class="app-cartao__icone">${icone(ic)}</span><span class="app-cartao__texto"><span class="app-cartao__nome">${nome}</span><span class="app-cartao__estado"></span></span>`);
    b.type = 'button'; b.setAttribute('role', 'switch'); b.addEventListener('click', aoTocar(alternar));
    c.append(b); if (extra) c.append(...extra);
    c.atualizar = () => { const { ligado, texto } = ler(); b.setAttribute('aria-checked', String(ligado)); b.setAttribute('aria-label', `${nome}: ${texto}`); b.querySelector('.app-cartao__estado').textContent = texto; c.classList.toggle('app-cartao--ligado', ligado); };
    return c;
  }
  function faixa(rotulo, ler, mudar) {
    const i = cria('input', 'app-faixa'); Object.assign(i, { type: 'range', min: 0, max: 100, step: 5 }); i.setAttribute('aria-label', rotulo);
    i.addEventListener('input', aoTocar(() => mudar(Number(i.value))));
    // Quem começa a rolar a página com o dedo sobre a faixa não muda a casa: quando o gesto vira rolagem, tudo volta ao que era
    let antes = null;
    i.addEventListener('pointerdown', () => { antes = { sala: JSON.stringify(estado.salas[estado.aberta]), cena: estado.cena }; }, true);
    i.addEventListener('pointercancel', () => { if (antes) { Object.assign(estado.salas[estado.aberta], JSON.parse(antes.sala)); estado.cena = antes.cena; desenhar(); } antes = null; });
    i.atualizar = () => { const v = ler(); if (Number(i.value) !== v) i.value = v; i.style.setProperty('--p', v / 100); i.setAttribute('aria-valuetext', v + '%'); };
    return i;
  }
  let pecas = [];
  function montarAmbiente(id) {
    const s = SALA[id], st = estado.salas[id], lugar = $('ambiente'); lugar.textContent = ''; pecas = [];
    const cab = cria('div', 'app-avx__cabeca app-avx__cabeca--volta', `<button class="app-avx__voltar" type="button" aria-label="Voltar para a casa">${icone('volta')}</button><div><p class="app-avx__titulo" tabindex="-1"></p><p class="app-avx__sub"></p></div>`);
    cab.querySelector('.app-avx__titulo').textContent = s.nome; cab.querySelector('button').addEventListener('click', () => abrir(null)); cab.atualizar = () => { cab.querySelector('.app-avx__sub').textContent = resumoSala(id); };
    const grade = cria('div', 'app-avx__controles'), por = c => { grade.append(c); pecas.push(c); };
    lugar.append(cab, grade); pecas.push(cab);
    const fLuz = faixa('Brilho da luz', () => st.luz, v => mudarLuz(id, v)); pecas.push(fLuz);
    const extra = [fLuz];
    if (s.cor) {
      const cores = cria('div', 'app-cores'); cores.setAttribute('role', 'group'); cores.setAttribute('aria-label', 'Cor da luz');
      for (const [c, n] of CORES) { const b = cria('button', `app-cor app-cor--${c}`); b.type = 'button'; b.setAttribute('aria-label', n); b.addEventListener('click', aoTocar(() => { st.cor = c; if (!st.luz) mudarLuz(id, st.ultimaLuz); })); b.atualizar = () => b.setAttribute('aria-pressed', String(st.cor === c)); cores.append(b); pecas.push(b); }
      extra.push(cores);
    }
    por(cartao({ tipo: 'luz', nome: 'Luz', icone: 'luz', largo: true, extra, alternar: () => mudarLuz(id, st.luz ? 0 : st.ultimaLuz), ler: () => ({ ligado: st.luz > 0, texto: st.luz ? `${st.luz}%` : 'Apagada' }) }));
    if (s.cortina) { const f = faixa('Abertura da cortina', () => st.cortina, v => mudarCortina(id, v)); pecas.push(f); por(cartao({ tipo: 'cortina', nome: 'Cortina', icone: 'cortina', largo: true, extra: [f], alternar: () => mudarCortina(id, st.cortina ? 0 : 100), ler: () => ({ ligado: st.cortina > 0, texto: st.cortina === 100 ? 'Aberta' : st.cortina ? `${st.cortina}% aberta` : 'Fechada' }) })); }
    if (s.clima) {
      const passo = cria('div', 'app-passo', '<button type="button" aria-label="Baixar 1 grau">−</button><output class="numero"></output><button type="button" aria-label="Subir 1 grau">+</button>');
      const [menos, , mais] = passo.children; menos.addEventListener('click', aoTocar(() => mudarClima(id, true, st.clima.alvo - 1))); mais.addEventListener('click', aoTocar(() => mudarClima(id, true, st.clima.alvo + 1)));
      passo.atualizar = () => { passo.children[1].textContent = `${st.clima.alvo}°`; }; pecas.push(passo);
      por(cartao({ tipo: 'clima', nome: 'Ar', icone: 'ar', largo: true, extra: [passo], alternar: () => mudarClima(id, !st.clima.ligado), ler: () => ({ ligado: st.clima.ligado, texto: st.clima.ligado ? 'Resfriando' : 'Desligado' }) }));
    }
    if (s.tv) por(cartao({ tipo: 'tv', nome: 'TV', icone: 'tv', alternar: () => mudarTV(id, !st.tv), ler: () => ({ ligado: st.tv, texto: st.tv ? 'Ligada' : 'Desligada' }) }));
    if (s.porta) por(cartao({ tipo: 'porta', nome: 'Porta', icone: 'porta', alternar: () => mudarPorta(id, !st.porta), ler: () => ({ ligado: st.porta, texto: st.porta ? 'Aberta' : 'Trancada' }) }));
    if (s.musica) { const f = faixa('Volume da música', () => st.musica.volume, v => mudarMusica(id, v > 0, v)); pecas.push(f); por(cartao({ tipo: 'musica', nome: 'Música', icone: 'som', largo: true, extra: [f], alternar: () => mudarMusica(id, !st.musica.tocando), ler: () => ({ ligado: st.musica.tocando, texto: st.musica.tocando ? 'Tocando' : 'Parada' }) })); }
  }
  // Abre os controles de um ambiente (pelo app ou pelo toque no 3D), ou volta para a casa
  function abrir(id, foco = true) {
    const antes = estado.aberta; estado.aberta = id;
    if (abaAberta() !== 'casa') mostrarAba('casa');
    $('inicio').hidden = !!id; $('ambiente').hidden = !id;
    if (id) montarAmbiente(id);
    desenhar(); if (gemeo) gemeo.focar(id);
    if (foco) { const alvo = id ? $('ambiente').querySelector('.app-avx__titulo') : raiz.querySelector(`.app-ambiente[data-id="${antes}"]`); if (alvo) alvo.focus({ preventScroll: true }); }
  }

  /* ---------- O desenho: os textos do app e o estado que o 3D mostra ---------- */
  function resumoSala(id) {
    const s = estado.salas[id], p = [s.luz ? `Luz ${s.luz}%` : 'Luz apagada'];
    if (s.tv) p.push('TV'); if (s.clima && s.clima.ligado) p.push(`Ar ${s.clima.alvo}°`); if (s.musica && s.musica.tocando) p.push('Música');
    return p.slice(0, 3).join(' · ');
  }
  function montarInicio() {
    for (const c of CENAS) { const b = cria('button', 'app-cena', `<span class="app-cartao__icone">${icone(c.icone)}</span><span>${c.nome}</span>`); b.type = 'button'; b.dataset.id = c.id; b.addEventListener('click', () => { aplicarCena(c.id, 'app'); desenhar(); }); $('cenas').append(b); }
    for (const s of SALAS) { const b = cria('button', 'app-ambiente', `<span class="app-cartao__icone">${icone(s.icone)}</span><span class="app-cartao__texto"><span class="app-cartao__nome">${s.nome}</span><span class="app-cartao__estado"></span></span>`); b.type = 'button'; b.dataset.id = s.id; b.addEventListener('click', () => abrir(s.id)); $('ambientes').append(b); }
  }
  let gemeo = null;
  function paraO3D() {
    const v = { noite: estado.noite ? 1 : 0, tv: estado.salas.sala.tv ? 1 : 0, porta: estado.salas.sala.porta ? 1 : 0 };
    for (const s of SALAS) { const e = estado.salas[s.id]; v[s.id] = { luz: e.luz / 100, cor: COR[e.cor].slice(), cortina: e.cortina == null ? 1 : e.cortina / 100, ar: e.clima && e.clima.ligado ? 1 : 0, som: e.musica && e.musica.tocando ? 1 : 0 }; }
    return v;
  }
  function desenhar() {
    raiz.querySelectorAll('[data-hora]').forEach(h => { h.textContent = estado.hora; });
    raiz.classList.toggle('app-avx--noite', estado.noite);
    raiz.querySelectorAll('[data-noite]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.noite === '1') === estado.noite)));
    const acesas = SALAS.filter(s => estado.salas[s.id].luz).length;
    $('resumo').textContent = `${acesas === 0 ? 'Luzes apagadas' : acesas === 1 ? '1 ambiente aceso' : acesas + ' ambientes acesos'} · porta ${estado.salas.sala.porta ? 'aberta' : 'trancada'}`;
    raiz.querySelectorAll('.app-cena').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === estado.cena.id)));
    raiz.querySelectorAll('.app-ambiente').forEach(b => { const s = estado.salas[b.dataset.id]; b.classList.toggle('app-cartao--ligado', s.luz > 0); b.querySelector('.app-cartao__estado').textContent = s.luz ? `Luz ${s.luz}%` : 'Luz apagada'; b.setAttribute('aria-label', `${SALA[b.dataset.id].nome}. ${resumoSala(b.dataset.id)}. Abrir os controles`); });
    raiz.querySelectorAll('[data-rotulo]').forEach(r => { r.classList.toggle('app-gemeo__rotulo--aberto', r.dataset.rotulo === estado.aberta); });
    $('inteira').hidden = !estado.aberta; palco.classList.toggle('app-gemeo--ambiente', !!estado.aberta);
    if (estado.aberta) for (const p of pecas) p.atualizar();
    if (gemeo) gemeo.mostrar(paraO3D()); else mostrarImagem();
  }
  // Sem o 3D: a imagem da cena que mais se parece com a casa de agora
  const pasta = new URL('imagens/', import.meta.url);
  let querida = '';
  function mostrarImagem() {
    if (!imagem || raiz.dataset.gemeo !== 'imagem') return;
    const s = estado.salas.sala, qual = !estado.noite ? 'dia' : s.tv ? 'cinema' : s.luz > 30 || estado.salas.cozinha.luz > 30 ? 'cheguei' : 'boa-noite';
    const src = new URL(`${qual}.webp`, pasta).href; querida = src;
    if (imagem.src === src) return imagem.decode().catch(() => {});
    // A imagem nova só entra depois de chegar: até lá fica a de antes, e o palco nunca pisca vazio
    const nova = new Image(); nova.src = src;
    return nova.decode().then(() => { if (querida === src) imagem.src = src; return imagem.decode(); }).catch(() => {});
  }

  /* ---------- A conversa com o mordomo ---------- */
  const SUGESTOES = ['Cinema', 'Apaga tudo', 'Ar em 22'];
  const conversa = $('conversa');
  function mensagem(quem, texto, feitos) {
    const m = document.createElement('div');
    m.className = 'app-avx__msg app-avx__msg--' + quem;
    m.textContent = texto;
    if (feitos && feitos.length) { const f = document.createElement('span'); f.className = 'app-avx__feito'; f.textContent = 'Feito: ' + feitos.join(' · '); m.appendChild(f); }
    conversa.appendChild(m); arrumarConversa();
    return m;
  }
  // Na tela, só o fim da conversa que cabe: assim ela não rola por dentro e não prende a rolagem da página
  function arrumarConversa() {
    const todas = [...conversa.children]; todas.forEach(m => { m.hidden = false; });
    for (const m of todas.slice(0, -1)) { if (conversa.scrollHeight <= conversa.clientHeight + 1) break; m.hidden = true; }
    conversa.scrollTop = 0;
  }
  let ocupado = false;
  async function enviar(texto) {
    texto = String(texto || '').trim().slice(0, 500);
    if (!texto || ocupado) return;
    ocupado = true;
    mensagem('pessoa', texto);
    const digitando = mensagem('mordomo', 'Digitando…'); digitando.classList.add('app-avx__msg--digitando');
    let resposta;
    try { resposta = await perguntarAoMordomo(texto, casaParaOMordomo()); }
    catch (e) { resposta = { fala: 'Não consegui responder agora. Tente de novo em instantes.', acoes: [] }; }
    digitando.remove();
    const feitos = [];
    for (const bruta of (Array.isArray(resposta.acoes) ? resposta.acoes.slice(0, 10) : [])) {
      const a = validarAcao(bruta);
      if (a) feitos.push(aplicarAcao(a, 'mordomo'));
    }
    mensagem('mordomo', String(resposta.fala || ''), feitos);
    if (feitos.length && estado.aberta) abrir(null, false);   // a casa inteira à vista, para ver o que mudou
    if (feitos.length) mostrarAba('mordomo');
    desenhar();
    ocupado = false;
  }
  function montarMordomo() {
    mensagem('mordomo', 'Olá, eu sou a Maria. Peça uma cena, uma luz, a cortina, o ar ou uma música, e veja a casa mudar no 3D.');
    for (const t of SUGESTOES) { const b = cria('button', 'app-avx__sugestao'); b.type = 'button'; b.textContent = t; b.addEventListener('click', () => enviar(t)); $('sugestoes').append(b); }
    // Só com a Maria no ar: fora do ar, quem responde é a própria página (DEC-251)
    const aviso = () => { $('ia').hidden = !mariaResponde(); arrumarConversa(); };
    window.addEventListener('avx-maria', aviso); aviso();
    $('envio').addEventListener('submit', e => { e.preventDefault(); const i = raiz.querySelector('#app-avx-pergunta'); enviar(i.value); i.value = ''; });
    new ResizeObserver(arrumarConversa).observe(conversa);
  }

  /* ---------- As abas ---------- */
  const abas = [...raiz.querySelectorAll('.app-avx__aba')];
  const abaAberta = () => abas.find(a => a.getAttribute('aria-selected') === 'true').dataset.aba;
  function mostrarAba(qual) {
    for (const a of abas) { a.setAttribute('aria-selected', String(a.dataset.aba === qual)); a.tabIndex = a.dataset.aba === qual ? 0 : -1; }
    raiz.querySelectorAll('.app-avx__vista').forEach(v => { v.hidden = v.dataset.vista !== qual; });
    if (qual === 'mordomo') arrumarConversa();
  }
  abas.forEach(a => a.addEventListener('click', () => { if (a.dataset.aba === 'casa' && abaAberta() === 'casa' && estado.aberta) abrir(null); else mostrarAba(a.dataset.aba); }));
  raiz.querySelector('.app-avx__abas').addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const outra = abas.find(a => a.getAttribute('aria-selected') !== 'true');
    mostrarAba(outra.dataset.aba); outra.focus();
  });

  /* ---------- O palco: o dia e a noite, o giro e o 3D ---------- */
  raiz.querySelectorAll('[data-noite]').forEach(b => b.addEventListener('click', () => { estado.noite = b.dataset.noite === '1'; estado.hora = estado.noite ? '20:30' : '10:20'; estado.cena = { id: null, origem: 'app' }; desenhar(); }));
  raiz.querySelectorAll('[data-giro]').forEach(b => b.addEventListener('click', () => { if (gemeo) gemeo.girar(Number(b.dataset.giro)); }));
  $('inteira').addEventListener('click', () => abrir(null));
  function semO3D() { gemeo = null; raiz.dataset.gemeo = 'imagem'; $('giro').hidden = true; palco.removeAttribute('tabindex'); palco.setAttribute('aria-label', 'Imagem do apartamento da demonstração'); return mostrarImagem(); }

  casaDeDia(); montarInicio(); montarMordomo(); desenhar();
  raiz.classList.add('app-avx--pronto');
  const pronto3D = import('./gemeo.js').then(m => m.criarGemeo(palco, { reduzido: () => menosMovimento.matches, aoTocar: abrir, aoCair: semO3D }))
    .then(g => { gemeo = g; raiz.dataset.gemeo = '3d'; g.mostrar(paraO3D()); if (estado.aberta) g.focar(estado.aberta); return g; })
    .catch(e => { console.warn('3D indisponível:', e.message); semO3D(); return null; });

  /* Para os testes de tela e o gerador das imagens */
  return { estado, validarAcao, enviar, abrir, cena: id => { aplicarCena(id, 'app'); desenhar(); }, noAr3D: pronto3D };
}
