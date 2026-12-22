/* A demonstração do app AVX no Início (a seção "A casa viva"; DEC-239, docs/fluxo/inicio.md, seção 4).
   O app que o cliente AVX usa, numa unidade tipo do Millennium Palace (FG, Balneário Camboriú), com a casa viva:
   um cenário sorteado a cada visita (a semente fica só na memória da página, nada é gravado), o relógio acelerado
   (1 minuto da casa a cada segundo) e moradores inventados. A planta é ilustrativa. Vem do protótipo aprovado.
   Quem carrega: assets/app/carregar.js, só quando a seção chega perto da tela (o LCP não espera por isto).
   Peças isoladas: o mordomo (assets/app/mordomo.js), o vocabulário fechado das ações (validarAcao) e a rotina (ROTINA). */
import { perguntarAoMordomo, mariaResponde } from './mordomo.js';

export function iniciarApp(raiz) {
  'use strict';
  const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- A unidade (planta ilustrativa, inspirada na planta de divulgação da unidade tipo; sem medida exata) ----------
     A distribuição segue a de divulgação: as suítes no alto e à esquerda, a master com closet e banho no canto de cima,
     o núcleo de escada, elevadores e hall no meio, o living de três ambientes (lareira, TV e lounge, na fachada curva)
     com o jantar, a sacada gourmet com a piscina embaixo, e a cozinha, a copa, a dependência e o serviço à esquerda.
     Cada ambiente: o retângulo principal (x, y, w, h; o nome, a informação e os moradores ficam nele), o contorno
     próprio quando não é retângulo (d) e as partes que abrem o mesmo ambiente (partes: [x, y, w, h, rótulo]). */
  const SALAS = [
    { id: 'sacada', nome: 'Sacada gourmet', de: 'da sacada', x: 78, y: 210, w: 154, h: 64, luz: true, musica: true, piscina: { x: 152, y: 234, w: 76, h: 34 }, churrasqueira: [104, 252, 30, 6] },
    { id: 'living', nome: 'Living', de: 'do living', x: 138, y: 96, w: 74, h: 72, luz: true, clima: true, musica: true, lareira: [174, 98, 28, 5] },
    { id: 'lounge', nome: 'Lounge', de: 'do lounge', x: 212, y: 96, w: 36, h: 112, d: 'M212 96H246Q258 152 248 208H212Z', janela: [246, 106, 246, 198], luz: true, clima: true, musica: true },
    { id: 'jantar', nome: 'Jantar', de: 'do jantar', x: 156, y: 168, w: 56, h: 40, janela: [158, 208, 210, 208], luz: true, clima: true },
    { id: 'tv', nome: 'Sala de TV', de: 'da sala de TV', x: 96, y: 168, w: 60, h: 40, janela: [108, 208, 154, 208], luz: true, clima: true, musica: true },
    { id: 'master', nome: 'Suíte master', de: 'da suíte master', x: 152, y: 52, w: 72, h: 44, janela: [224, 54, 224, 94], partes: [[152, 0, 72, 52, 'Banho'], [120, 16, 32, 48, 'Closet']], luz: true, clima: true, musica: true },
    { id: 'suite2', nome: 'Suíte 2', de: 'da suíte 2', x: 12, y: 10, w: 44, h: 51, janela: [14, 10, 54, 10], luz: true, clima: true },
    { id: 'suite3', nome: 'Suíte 3', de: 'da suíte 3', x: 78, y: 10, w: 42, h: 54, janela: [80, 10, 118, 10], luz: true, clima: true },
    { id: 'suite4', nome: 'Suíte 4', de: 'da suíte 4', x: 12, y: 110, w: 46, h: 36, janela: [12, 112, 12, 144], luz: true, clima: true },
    { id: 'hall', nome: 'Hall social', de: 'do hall', x: 110, y: 110, w: 28, h: 28, luz: true },
    { id: 'lavabo', nome: 'Lavabo', de: 'do lavabo', x: 78, y: 168, w: 18, h: 18, luz: true },
    { id: 'cozinha', nome: 'Cozinha e copa', de: 'da cozinha', x: 24, y: 222, w: 54, h: 52, partes: [[24, 166, 26, 56, '']], luz: true, musica: true },
    { id: 'dependencia', nome: 'Dependência', de: 'da dependência', x: 50, y: 166, w: 28, h: 36, partes: [[50, 202, 28, 20, 'Banho']], luz: true, clima: true },
    { id: 'servico', nome: 'Serviço', de: 'da área de serviço', x: 0, y: 146, w: 24, h: 86, luz: true }
  ];
  /* O que não se comanda: os banhos das suítes, a circulação, a escada e os elevadores (só desenho) */
  const ESTRUTURA = [
    { tipo: 'banho', x: 56, y: 22, w: 22, h: 42 }, { tipo: 'banho', x: 0, y: 62, w: 42, h: 23 }, { tipo: 'banho', x: 0, y: 85, w: 42, h: 23 },
    { tipo: 'banho', x: 78, y: 188, w: 18, h: 20 },
    { tipo: 'circulacao', x: 42, y: 64, w: 110, h: 16 }, { tipo: 'circulacao', x: 42, y: 80, w: 16, h: 30 }, { tipo: 'circulacao', x: 24, y: 146, w: 54, h: 20 },
    { tipo: 'escada', x: 58, y: 82, w: 52, h: 56 },
    { tipo: 'elevador', x: 110, y: 83, w: 26, h: 25 }, { tipo: 'elevador', x: 78, y: 139, w: 32, h: 27 }, { tipo: 'elevador', x: 110, y: 139, w: 26, h: 27 }
  ];
  const SALA = Object.fromEntries(SALAS.map(s => [s.id, s]));
  const FAIXAS = ['Bossa da manhã', 'Bossa ao entardecer', 'Jazz de domingo', 'Piano calmo', 'Clássicos brasileiros', 'Lo-fi para trabalhar'];

  /* ---------- Os moradores inventados e a rotina (só dados). Cada linha: [hora, onde, estado, variação em minutos] ---------- */
  const MORADORES = [
    { id: 'rafael', nome: 'Rafael', letra: 'R', quarto: 'master' },
    { id: 'carolina', nome: 'Carolina', letra: 'C', quarto: 'master' },
    { id: 'theo', nome: 'Theo', letra: 'T', quarto: 'suite2' }
  ];
  const ROTINA = {
    rafael: {
      util: [['06:30', 'master', 'acordado', 15], ['06:55', 'cozinha', 'acordado', 10], ['07:35', 'fora', '', 10], ['18:40', 'living', 'acordado', 30], ['20:00', 'jantar', 'acordado', 15], ['20:45', 'tv', 'acordado', 20], ['23:00', 'master', 'acordado', 20], ['23:20', 'master', 'dormindo', 20]],
      fim: [['08:10', 'master', 'acordado', 40], ['08:40', 'cozinha', 'acordado', 20], ['10:00', 'sacada', 'acordado', 30], ['12:30', 'living', 'acordado', 20], ['15:30', 'lounge', 'acordado', 30], ['17:30', 'sacada', 'acordado', 20], ['19:30', 'living', 'acordado', 20], ['20:30', 'tv', 'acordado', 20], ['23:40', 'master', 'dormindo', 30]]
    },
    carolina: {
      util: [['06:45', 'master', 'acordado', 15], ['07:05', 'cozinha', 'acordado', 10], ['08:10', 'fora', '', 15], ['17:40', 'living', 'acordado', 30], ['19:00', 'sacada', 'acordado', 20], ['20:00', 'jantar', 'acordado', 15], ['20:45', 'living', 'acordado', 20], ['22:50', 'master', 'acordado', 20], ['23:15', 'master', 'dormindo', 20]],
      fim: [['08:30', 'master', 'acordado', 40], ['08:50', 'cozinha', 'acordado', 20], ['10:00', 'sacada', 'acordado', 30], ['12:30', 'cozinha', 'acordado', 20], ['14:00', 'living', 'acordado', 30], ['17:30', 'sacada', 'acordado', 20], ['20:30', 'tv', 'acordado', 20], ['23:30', 'master', 'dormindo', 30]]
    },
    theo: {
      util: [['06:50', 'suite2', 'acordado', 10], ['07:05', 'cozinha', 'acordado', 10], ['07:35', 'fora', '', 10], ['12:40', 'cozinha', 'acordado', 15], ['13:20', 'suite2', 'acordado', 20], ['16:00', 'sacada', 'acordado', 30], ['17:30', 'tv', 'acordado', 20], ['20:00', 'jantar', 'acordado', 15], ['20:45', 'suite2', 'acordado', 20], ['21:30', 'suite2', 'dormindo', 20]],
      fim: [['08:40', 'suite2', 'acordado', 40], ['09:10', 'cozinha', 'acordado', 20], ['10:00', 'sacada', 'acordado', 30], ['12:30', 'jantar', 'acordado', 20], ['13:30', 'tv', 'acordado', 30], ['16:00', 'sacada', 'acordado', 30], ['20:30', 'tv', 'acordado', 20], ['22:15', 'suite2', 'dormindo', 30]]
    }
  };
  const VARIACOES = { homeOffice: .45, cinemaUtil: .25, cinemaSabado: 1, piscinaTheo: .6, visitaJantar: .2 };

  /* ---------- Os 6 cenários da visita (docs/fluxo/inicio.md, decidido em 17/12/2026, item 5): um é sorteado ---------- */
  const CENARIOS = [
    { nome: 'Manhã de semana', semana: 2, inicio: '06:35', homeOffice: false },
    { nome: 'Tarde de home office', semana: 3, inicio: '14:10', homeOffice: true },
    { nome: 'Fim de tarde', semana: 4, inicio: '17:25', homeOffice: false },
    { nome: 'Jantar', semana: 5, inicio: '19:40', visita: true },
    { nome: 'Cinema', semana: 6, inicio: '20:15', cinema: true },
    { nome: 'Noite e casa dormindo', semana: 0, inicio: '23:20' }
  ];

  /* ---------- O gerador com semente (mulberry32); a semente é da visita e não é gravada ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const novaSemente = () => ((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0) || 1;
  const sementeDaUrl = () => { const n = Number(new URLSearchParams(location.search).get('semente')); return n ? n >>> 0 : 0; };

  /* ---------- O relógio ---------- */
  const DIAS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const paraMin = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  const hhmm = min => { const m = ((min % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const hCurta = min => { const m = ((min % 1440) + 1440) % 1440; return Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0'); };
  const NASCER = paraMin('05:20'), POR = paraMin('19:10');

  /* ---------- A moldura do app ---------- */
  raiz.innerHTML = `
  <div class="app-avx__topo">
    <span class="app-avx__logo" aria-hidden="true">AVX<b>.</b></span>
    <div class="app-avx__casa"><span class="app-avx__nome">Millennium Palace</span><span class="app-avx__sub">FG · Balneário Camboriú</span></div>
    <span class="selo">Demonstração</span>
  </div>
  <div class="app-avx__corpo">
    <div class="app-avx__vista" data-vista="casa" role="tabpanel" aria-label="Casa">
      <section class="app-avx__abertura" aria-label="Agora na casa">
        <p class="eyebrow">Unidade tipo · dados inventados</p>
        <div class="app-avx__linha">
          <div><p class="app-avx__hora numero" data-ref="hora">--:--</p><p class="app-avx__dia" data-ref="dia">&nbsp;</p></div>
          <div class="app-avx__tempo" aria-label="Clima lá fora"><span class="app-avx__graus numero" data-ref="graus">-- °C</span><span class="app-avx__ceu" data-ref="ceu">&nbsp;</span></div>
        </div>
        <hr class="regua">
        <p class="app-avx__cena-atual" data-ref="cena-atual">Cena: <span>—</span></p>
      </section>
      <section class="app-avx__grupo" aria-label="Cenas">
        <p class="eyebrow">Cenas</p>
        <div class="app-avx__cenas" data-ref="cenas"></div>
      </section>
      <section class="app-avx__agora" aria-label="Acabou de acontecer">
        <p class="eyebrow">Acabou de acontecer</p>
        <p class="app-avx__agora-texto" data-ref="agora">A casa está acordando para a demonstração.</p>
        <ul class="app-avx__antes" data-ref="antes"></ul>
      </section>
      <section class="app-avx__bloco" aria-label="A casa agora">
        <div class="app-avx__planta-cabeca"><p class="eyebrow">A casa agora</p><span class="selo">Planta ilustrativa</span></div>
        <svg class="app-avx__planta" data-ref="planta" viewBox="-2 -2 258 278" role="group" aria-label="Planta ilustrativa da unidade, inspirada na planta de divulgação da unidade tipo. Toque num ambiente para abrir os controles."></svg>
        <ul class="app-avx__legenda" aria-label="Legenda da planta">
          <li><i class="app-l-luz"></i>Luz acesa</li><li><i class="app-l-cortina"></i>Cortina fechada</li>
          <li><i class="app-l-morador"></i>Morador acordado</li><li><i class="app-l-dormindo"></i>Dormindo</li>
        </ul>
        <p class="app-avx__nota app-avx__planta-fonte">Inspirada na planta de divulgação da unidade tipo, sem medidas exatas.</p>
      </section>
      <section class="app-avx__grupo" aria-label="Ambientes">
        <p class="eyebrow">Ambientes</p>
        <ul class="app-avx__ambientes" data-ref="ambientes"></ul>
      </section>
      <div class="app-avx__rodape">
        <p>Demonstração com moradores, rotina e dados inventados. Planta ilustrativa, inspirada na planta de divulgação da unidade tipo, que não é a planta oficial. Relógio acelerado: 1 segundo aqui é 1 minuto na casa.</p>
        <p data-ref="cenario">&nbsp;</p>
        <div class="app-avx__acoes">
          <button class="botao" data-ref="pausar" type="button" aria-pressed="false">Pausar a demonstração</button>
          <button class="botao" data-ref="outro" type="button">Outro cenário</button>
        </div>
      </div>
    </div>
    <div class="app-avx__vista app-avx__vista--mordomo" data-vista="mordomo" role="tabpanel" aria-label="Mordomo" hidden>
      <section class="app-avx__mordomo" aria-label="Mordomo da casa">
        <div class="app-avx__mordomo-cabeca">
          <p class="eyebrow">Mordomo da casa</p>
          <p class="app-avx__mordomo-titulo">Maria, assistente da AVX</p>
          <p class="app-avx__nota">Nesta demonstração, ela entende pedidos simples de luz, cortinas, ar, música e cenas, e muda só esta casa simulada.</p>
        </div>
        <div class="app-avx__conversa" data-ref="conversa" role="log" aria-live="polite" aria-relevant="additions" tabindex="0" aria-label="Conversa com o mordomo"></div>
        <div class="app-avx__pe">
          <div class="app-avx__sugestoes" data-ref="sugestoes" aria-label="Sugestões"></div>
          <form class="app-avx__envio" data-ref="envio" autocomplete="off">
            <label class="sr" for="app-avx-pergunta">Mensagem para o mordomo</label>
            <input class="app-avx__entrada" id="app-avx-pergunta" name="pergunta" type="text" maxlength="500" placeholder="Peça algo para a casa" enterkeyhint="send">
            <button class="botao" type="submit">Enviar</button>
          </form>
          <p class="app-avx__nota app-avx__ia" data-ref="ia" hidden>Assistente virtual (IA). <a href="/privacidade.html#chat">Política de Privacidade</a></p>
        </div>
      </section>
    </div>
  </div>
  <div class="app-avx__abas" role="tablist" aria-label="Seções do app">
    <button class="app-avx__aba" data-aba="casa" role="tab" aria-selected="true" type="button">Casa</button>
    <button class="app-avx__aba" data-aba="mordomo" role="tab" aria-selected="false" type="button">Mordomo</button>
  </div>
  <div class="app-avx__veu" data-ref="veu" hidden><section class="app-avx__painel" data-ref="painel" role="dialog" aria-modal="true" aria-label="Controles do ambiente"></section></div>`;
  const $ = ref => raiz.querySelector(`[data-ref="${ref}"]`);
  const corpo = raiz.querySelector('.app-avx__corpo');

  /* ---------- O estado da casa ---------- */
  const estado = { semente: 0, cenario: null, semana0: 0, minuto: 0, pausado: menosMovimento, cena: { id: null, origem: '' }, salas: {}, moradores: {}, dia: null, registro: [], aberta: null };
  function estadoInicialDasSalas() {
    for (const s of SALAS) {
      estado.salas[s.id] = {
        luz: 0, cortina: s.janela ? 100 : null,
        clima: s.clima ? { ligado: false, alvo: 23 } : null,
        musica: s.musica ? { tocando: false, volume: 30, faixa: FAIXAS[0] } : null,
        lareira: s.lareira ? false : null,
        piscina: s.piscina ? { aquecendo: true, agua: 29 } : null,
        temp: 25, vazioDesde: 0, manualAte: -1, ocupantes: []
      };
    }
  }

  /* ---------- O plano do dia: a rotina com a variação sorteada; o dia 0 segue o cenário ---------- */
  function planoDoDia(dia) {
    const rng = mulberry32((estado.semente ^ Math.imul(dia + 1, 2654435761)) >>> 0);
    const semana = (estado.semana0 + dia) % 7;
    const fimDeSemana = semana === 0 || semana === 6;
    const c = dia === 0 ? estado.cenario : {};
    const plano = { semana, fimDeSemana, eventos: {}, cinema: null, visita: null, homeOffice: false, clima: { desvio: (rng() * 3) - 1.5, ceu: ['Céu limpo', 'Poucas nuvens', 'Parcialmente nublado'][Math.floor(rng() * 3)] } };
    plano.homeOffice = !fimDeSemana && (c.homeOffice ?? (rng() < VARIACOES.homeOffice));
    const temCinema = c.cinema || (semana === 6 ? rng() < VARIACOES.cinemaSabado : rng() < VARIACOES.cinemaUtil);
    if (temCinema) plano.cinema = paraMin('20:40') + Math.round((rng() * 2 - 1) * 20);
    if (!fimDeSemana && (c.visita || rng() < VARIACOES.visitaJantar)) plano.visita = [paraMin('19:30') + Math.round(rng() * 30), paraMin('22:00') + Math.round(rng() * 40)];
    const semPiscina = !fimDeSemana && rng() > VARIACOES.piscinaTheo;
    for (const m of MORADORES) {
      let linhas = ROTINA[m.id][fimDeSemana ? 'fim' : 'util'].map(l => l.slice());
      if (m.id === 'carolina' && plano.homeOffice) {
        linhas = linhas.filter(l => l[1] !== 'fora');
        linhas.splice(2, 0, ['08:30', 'lounge', 'acordado', 15], ['12:30', 'cozinha', 'acordado', 15], ['13:30', 'lounge', 'acordado', 20]);
        linhas.sort((a, b) => paraMin(a[0]) - paraMin(b[0]));
      }
      if (m.id === 'theo' && semPiscina) linhas = linhas.map(l => (l[1] === 'sacada' && l[0] === '16:00') ? ['16:00', 'suite2', 'acordado', 30] : l);
      let anterior = -1;
      const eventos = linhas.map(([h, onde, est, varia]) => {
        let min = paraMin(h) + Math.round((rng() * 2 - 1) * varia);
        if (min <= anterior) min = anterior + 5;
        anterior = min;
        return { min, onde, estado: est || 'fora' };
      });
      if (plano.cinema != null) {
        const idx = eventos.findIndex(e => e.min > plano.cinema);
        const dormir = eventos.find(e => e.estado === 'dormindo');
        if (dormir && dormir.min > plano.cinema + 30) {
          eventos.splice(idx < 0 ? eventos.length : idx, 0, { min: plano.cinema, onde: 'tv', estado: 'acordado', cinema: true });
          eventos.sort((a, b) => a.min - b.min);
          for (const e of eventos) if (e.min > plano.cinema && e.min < plano.cinema + 110 && e.estado !== 'dormindo') e.onde = 'tv';
        }
      }
      plano.eventos[m.id] = eventos;
    }
    return plano;
  }
  function ondeEsta(m, minDia) {
    let atual = null;
    for (const e of estado.dia.eventos[m.id]) if (e.min <= minDia) atual = e;
    return atual || { onde: m.quarto, estado: 'dormindo' };
  }

  /* ---------- Clima lá fora (inventado, coerente com dezembro no litoral) ---------- */
  function tempoLaFora(minDia) {
    const graus = 24.5 + 4 * Math.sin((minDia / 60 - 9.5) / 24 * 2 * Math.PI) + estado.dia.clima.desvio;
    const escuro = minDia < NASCER || minDia >= POR;
    const ceu = escuro ? (estado.dia.clima.ceu === 'Parcialmente nublado' ? 'Noite com nuvens' : 'Noite clara') : estado.dia.clima.ceu;
    return { graus: Math.round(graus * 10) / 10, ceu, escuro };
  }
  const escuroDentro = minDia => minDia < NASCER + 40 || minDia >= POR - 30;

  function registrar(texto) {
    estado.registro.unshift({ min: estado.minuto, texto });
    estado.registro.length = Math.min(estado.registro.length, 6);
    desenharRegistro();
  }

  /* ---------- Mudar a casa: um caminho só, para a rotina, os toques e o mordomo ---------- */
  function mudarLuz(id, nivel, origem) {
    const s = estado.salas[id]; nivel = Math.max(0, Math.min(100, Math.round(nivel)));
    if (s.luz === nivel) return false;
    const antes = s.luz; s.luz = nivel;
    if (origem === 'rotina') registrar(nivel === 0 ? `Luz ${SALA[id].de} apagada` + (s.ocupantes.length ? '' : ': ambiente vazio') : (antes === 0 ? `Luz ${SALA[id].de} acendendo, ${nivel}%` : `Luz ${SALA[id].de} em ${nivel}%`));
    return true;
  }
  function mudarCortina(id, pos, origem) {
    const s = estado.salas[id]; if (s.cortina == null) return false;
    pos = Math.max(0, Math.min(100, Math.round(pos)));
    if (s.cortina === pos) return false;
    const abrindo = pos > s.cortina; s.cortina = pos;
    if (origem === 'rotina') registrar(`Cortinas ${SALA[id].de} ${abrindo ? 'abrindo' : 'fechando'}`);
    return true;
  }
  function mudarClima(id, ligado, alvo, origem) {
    const s = estado.salas[id]; if (!s.clima) return false;
    const novoAlvo = alvo == null ? s.clima.alvo : Math.max(17, Math.min(28, Math.round(alvo)));
    if (s.clima.ligado === ligado && s.clima.alvo === novoAlvo) return false;
    s.clima.ligado = ligado; s.clima.alvo = novoAlvo;
    if (origem === 'rotina') registrar(ligado ? `Ar ${SALA[id].de} ligado, ${novoAlvo} °C` : `Ar ${SALA[id].de} desligado`);
    return true;
  }
  function mudarMusica(id, tocando, origem, faixa, volume) {
    const s = estado.salas[id]; if (!s.musica) return false;
    const novoVolume = volume != null && volume !== s.musica.volume;
    if (novoVolume) s.musica.volume = volume;
    if (s.musica.tocando === tocando && !faixa) return novoVolume;
    s.musica.tocando = tocando; if (faixa) s.musica.faixa = faixa;
    if (origem === 'rotina') registrar(tocando ? `Música ${SALA[id].de}: ${s.musica.faixa}` : `Música ${SALA[id].de} parada`);
    return true;
  }
  const marcarManual = id => { if (estado.salas[id]) estado.salas[id].manualAte = estado.minuto + 45; };

  /* ---------- As cenas ---------- */
  const CENAS = [{ id: 'manha', nome: 'Manhã' }, { id: 'saindo', nome: 'Saindo' }, { id: 'cinema', nome: 'Cinema' }, { id: 'boa-noite', nome: 'Boa noite' }];
  const CENA = Object.fromEntries(CENAS.map(c => [c.id, c]));
  function aplicarCena(id, origem) {
    const minDia = estado.minuto % 1440, escuro = escuroDentro(minDia), S = estado.salas;
    if (id === 'manha') {
      for (const sid of ['master', 'lounge', 'jantar', 'tv']) mudarCortina(sid, 100);
      if (S.suite2.ocupantes.length === 0 || origem !== 'rotina') mudarCortina('suite2', 100);
      if (escuro) { mudarLuz('master', 40); mudarLuz('cozinha', 80); mudarLuz('hall', 30); }
      mudarMusica('cozinha', true, null, 'Bossa da manhã'); S.cozinha.musica.volume = 25;
    } else if (id === 'saindo') {
      for (const s of SALAS) { mudarLuz(s.id, 0); mudarClima(s.id, false); mudarMusica(s.id, false); }
      S.living.lareira = false;
      for (const sid of ['lounge', 'jantar', 'tv', 'master']) mudarCortina(sid, 60);
    } else if (id === 'cinema') {
      mudarLuz('tv', 8); mudarCortina('tv', 0); mudarClima('tv', true, 22); mudarMusica('tv', false);
      if (S.living.luz > 20) mudarLuz('living', 15);
      mudarLuz('hall', S.hall.luz ? 10 : 0);
    } else if (id === 'boa-noite') {
      for (const s of SALAS) { mudarLuz(s.id, 0); mudarMusica(s.id, false); }
      S.living.lareira = false;
      for (const s of SALAS) if (S[s.id].cortina != null) mudarCortina(s.id, 0);
      for (const sid of ['master', 'suite2']) mudarClima(sid, true, 23);
      for (const sid of ['living', 'lounge', 'jantar', 'tv', 'cozinha']) mudarClima(sid, false);
    }
    estado.cena = { id, origem };
    if (origem !== 'rotina') for (const s of SALAS) marcarManual(s.id);
    registrar(`Cena ${CENA[id].nome}` + (origem === 'rotina' ? '' : origem === 'mordomo' ? ', pelo mordomo' : ', pelo app'));
  }

  /* ---------- Um minuto da casa ---------- */
  let anterior = { emCasa: -1, acordados: -1 };
  function passarUmMinuto() {
    estado.minuto += 1;
    const dia = Math.floor(estado.minuto / 1440);
    if (!estado.dia || estado.dia.indice !== dia) { estado.dia = planoDoDia(dia); estado.dia.indice = dia; }
    simular(estado.minuto % 1440, true);
    desenhar();
  }
  function simular(minDia, comEventos) {
    const S = estado.salas, fora = tempoLaFora(minDia);
    for (const s of SALAS) S[s.id].ocupantes = [];
    let emCasa = 0, acordados = 0, noCinema = false;
    for (const m of MORADORES) {
      const e = ondeEsta(m, minDia), antes = estado.moradores[m.id];
      estado.moradores[m.id] = { onde: e.onde, estado: e.estado };
      if (comEventos && antes) {
        if (antes.onde === 'fora' && e.onde !== 'fora') registrar(`${m.nome} chegou em casa`);
        else if (antes.onde !== 'fora' && e.onde === 'fora') registrar(`${m.nome} saiu`);
        else if (antes.estado === 'dormindo' && e.estado === 'acordado') registrar(`${m.nome} acordou`);
      }
      if (e.onde !== 'fora') {
        emCasa++; if (e.estado !== 'dormindo') acordados++;
        S[e.onde].ocupantes.push({ letra: m.letra, nome: m.nome, dormindo: e.estado === 'dormindo' });
      }
      if (e.cinema && e.min === minDia) noCinema = true;
    }
    const v = estado.dia.visita;
    if (v && minDia >= v[0] && minDia < v[1]) {
      S[minDia < v[0] + 40 ? 'sacada' : 'jantar'].ocupantes.push({ letra: 'V', nome: 'Visita', dormindo: false });
      if (comEventos && minDia === v[0]) registrar('Visita chegou para o jantar');
    }
    if (!comEventos) { anterior = { emCasa, acordados }; return; }
    if (anterior.emCasa > 0 && emCasa === 0) aplicarCena('saindo', 'rotina');
    else if (anterior.acordados === 0 && acordados > 0 && minDia > paraMin('05:00') && minDia < paraMin('11:00')) aplicarCena('manha', 'rotina');
    else if (noCinema) aplicarCena('cinema', 'rotina');
    else if (anterior.acordados > 0 && acordados === 0 && emCasa > 0) aplicarCena('boa-noite', 'rotina');
    anterior = { emCasa, acordados };
    const escuro = escuroDentro(minDia);
    for (const s of SALAS) {
      const st = S[s.id];
      const ocupado = st.ocupantes.some(o => !o.dormindo), dormindo = st.ocupantes.some(o => o.dormindo);
      if (ocupado || dormindo) st.vazioDesde = estado.minuto;
      const vazioHa = estado.minuto - st.vazioDesde;
      if (st.manualAte >= estado.minuto) continue;
      if (dormindo && !ocupado) {
        if (st.luz) mudarLuz(s.id, 0, 'rotina');
        if (st.cortina) mudarCortina(s.id, 0, 'rotina');
        if (st.clima && !st.clima.ligado) mudarClima(s.id, true, 23, 'rotina');
        continue;
      }
      if (ocupado && escuro && st.luz === 0 && estado.cena.id !== 'cinema') mudarLuz(s.id, s.id === 'sacada' ? 50 : (minDia >= paraMin('22:00') || minDia < paraMin('05:30') ? 30 : 70), 'rotina');
      if (ocupado && !escuro && st.cortina != null && st.cortina < 100 && estado.cena.id !== 'cinema') mudarCortina(s.id, 100, 'rotina');
      if (!ocupado && vazioHa >= 10 && st.luz > 0 && !(s.id === 'hall' && escuro && vazioHa < 20)) mudarLuz(s.id, 0, 'rotina');
      if (st.clima) {
        if (ocupado && st.temp > 25.5 && !st.clima.ligado) mudarClima(s.id, true, 23, 'rotina');
        if (!ocupado && vazioHa >= 30 && st.clima.ligado) mudarClima(s.id, false, null, 'rotina');
      }
      if (st.musica && st.musica.tocando && !ocupado && vazioHa >= 15) mudarMusica(s.id, false, 'rotina');
    }
    if (minDia === POR) for (const sid of ['lounge', 'jantar', 'tv']) if (S[sid].manualAte < estado.minuto && S[sid].cortina > 50) mudarCortina(sid, 50, 'rotina');
    if (S.cozinha.manualAte < estado.minuto && S.cozinha.ocupantes.some(o => !o.dormindo) && !S.cozinha.musica.tocando && (minDia < paraMin('09:30') || (minDia > paraMin('19:30') && minDia < paraMin('21:30')))) mudarMusica('cozinha', true, 'rotina', minDia < paraMin('09:30') ? 'Bossa da manhã' : 'Jazz de domingo');
    const p = S.sacada.piscina;
    if (minDia === paraMin('00:30') && p.aquecendo) { p.aquecendo = false; registrar('Aquecimento da piscina em pausa até de manhã'); }
    if (minDia === paraMin('06:00') && !p.aquecendo) { p.aquecendo = true; registrar('Aquecimento da piscina ligado'); }
    for (const s of SALAS) {
      const st = S[s.id];
      const alvo = st.clima && st.clima.ligado ? st.clima.alvo : fora.graus + (st.ocupantes.length ? .6 : 0) + (st.lareira ? 2 : 0);
      st.temp += (alvo - st.temp) * (st.clima && st.clima.ligado ? .08 : .02);
    }
    p.agua += ((p.aquecendo ? 31 : fora.graus) - p.agua) * .01;
  }

  /* ---------- O vocabulário fechado das ações (vale para o intérprete local e para a IA) ---------- */
  const TIPOS = ['cena', 'luz', 'cortina', 'clima', 'musica', 'lareira'];
  function validarAcao(a) {
    if (!a || typeof a !== 'object' || !TIPOS.includes(a.tipo)) return null;
    if (a.tipo === 'cena') return CENA[a.valor] ? { tipo: 'cena', valor: a.valor } : null;
    if (!(a.comodo === 'todos' || SALA[a.comodo])) return null;
    if (a.tipo === 'luz' || a.tipo === 'cortina') { const n = Number(a.valor); return Number.isFinite(n) && n >= 0 && n <= 100 ? { tipo: a.tipo, comodo: a.comodo, valor: Math.round(n) } : null; }
    if (a.tipo === 'clima') { if (a.valor === 'desligar') return { tipo: 'clima', comodo: a.comodo, valor: 'desligar' }; const n = Number(a.valor); return Number.isFinite(n) && n >= 17 && n <= 28 ? { tipo: 'clima', comodo: a.comodo, valor: Math.round(n) } : null; }
    // A música: tocar, parar ou o volume (1 a 100), que deixa tocando nele (DEC-243)
    if (a.tipo === 'musica') { if (['tocar', 'parar'].includes(a.valor)) return { tipo: 'musica', comodo: a.comodo, valor: a.valor }; const n = Number(a.valor); return typeof a.valor === 'number' && Number.isFinite(n) && n >= 1 && n <= 100 ? { tipo: 'musica', comodo: a.comodo, valor: Math.round(n) } : null; }
    if (a.tipo === 'lareira') return ['ligar', 'desligar'].includes(a.valor) && a.comodo === 'living' ? { tipo: 'lareira', comodo: 'living', valor: a.valor } : null;
    return null;
  }
  function aplicarAcao(a, origem) {
    if (a.tipo === 'cena') { aplicarCena(a.valor, origem); return `Cena ${CENA[a.valor].nome}`; }
    const alvos = a.comodo === 'todos' ? SALAS.map(s => s.id) : [a.comodo];
    const nomeAlvo = a.comodo === 'todos' ? 'casa toda' : SALA[a.comodo].nome.toLowerCase();
    for (const id of alvos) {
      marcarManual(id);
      if (a.tipo === 'luz') mudarLuz(id, a.valor, origem);
      if (a.tipo === 'cortina') mudarCortina(id, a.valor, origem);
      if (a.tipo === 'clima') a.valor === 'desligar' ? mudarClima(id, false, null, origem) : mudarClima(id, true, a.valor, origem);
      if (a.tipo === 'musica') typeof a.valor === 'number' ? mudarMusica(id, true, origem, null, a.valor) : mudarMusica(id, a.valor === 'tocar', origem);
      if (a.tipo === 'lareira') estado.salas.living.lareira = a.valor === 'ligar';
    }
    if (a.tipo === 'luz') return `Luz, ${nomeAlvo}: ${a.valor ? a.valor + '%' : 'apagada'}`;
    if (a.tipo === 'cortina') return `Cortinas, ${nomeAlvo}: ${a.valor === 100 ? 'abertas' : a.valor === 0 ? 'fechadas' : a.valor + '%'}`;
    if (a.tipo === 'clima') return `Ar, ${nomeAlvo}: ${a.valor === 'desligar' ? 'desligado' : a.valor + ' °C'}`;
    if (a.tipo === 'musica') return `Música, ${nomeAlvo}: ${typeof a.valor === 'number' ? 'volume ' + a.valor : a.valor === 'tocar' ? 'tocando' : 'parada'}`;
    return `Lareira: ${a.valor === 'ligar' ? 'acesa' : 'apagada'}`;
  }

  /* ---------- O que o mordomo recebe da casa (o retrato que vai no contexto) ---------- */
  function casaParaOMordomo() {
    const S = estado.salas;
    return {
      hora: hhmm(estado.minuto % 1440),
      salas: SALAS.map(s => ({ id: s.id, luz: S[s.id].luz, cortina: S[s.id].cortina, clima: S[s.id].clima ? (S[s.id].clima.ligado ? S[s.id].clima.alvo : 'desligado') : null, musica: S[s.id].musica ? (S[s.id].musica.tocando ? S[s.id].musica.volume : 'desligado') : null })),
      cenas: CENAS.map(c => c.id),
      nome: id => SALA[id].nome,
      temSom: id => !!SALA[id].musica,
      semEspera: menosMovimento,
      quemEstaEmCasa: () => MORADORES.map(m => {
        const p = estado.moradores[m.id];
        if (!p || p.onde === 'fora') return `${m.nome} saiu`;
        return `${m.nome} ${p.estado === 'dormindo' ? 'dormindo ' : ''}${SALA[p.onde].de.replace(/^do /, 'no ').replace(/^da /, 'na ')}`;
      }).join('; ') + '.',
      retrato: () => {
        const acesas = SALAS.filter(s => S[s.id].luz > 0).map(s => s.nome.toLowerCase());
        const ar = SALAS.filter(s => S[s.id].clima && S[s.id].clima.ligado).map(s => `${s.nome.toLowerCase()} (${S[s.id].clima.alvo} °C)`);
        const som = SALAS.filter(s => S[s.id].musica && S[s.id].musica.tocando).map(s => s.nome.toLowerCase());
        return `São ${hCurta(estado.minuto % 1440)}. Luzes acesas: ${acesas.length ? acesas.join(', ') : 'nenhuma'}. Ar ligado: ${ar.length ? ar.join(', ') : 'nenhum'}. Música: ${som.length ? som.join(', ') : 'parada'}.`;
      }
    };
  }

  /* ---------- Desenho: a planta ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, pai) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (pai) pai.appendChild(e); return e; };
  const refs = {};
  const svg = $('planta');
  const VB = { x: -2, y: -2, w: 258, h: 278 };
  function montarPlanta() {
    for (const e of ESTRUTURA) {
      const g = el('g', { class: 'app-estrutura app-estrutura--' + e.tipo, 'aria-hidden': 'true' }, svg);
      el('rect', { x: e.x, y: e.y, width: e.w, height: e.h }, g);
      if (e.tipo === 'elevador') {
        el('line', { x1: e.x + 3, y1: e.y + 3, x2: e.x + e.w - 3, y2: e.y + e.h - 3 }, g);
        el('line', { x1: e.x + e.w - 3, y1: e.y + 3, x2: e.x + 3, y2: e.y + e.h - 3 }, g);
      }
      if (e.tipo === 'escada') for (let y = e.y + 6; y < e.y + e.h - 2; y += 6) el('line', { x1: e.x + 4, y1: y, x2: e.x + e.w / 2 - 2, y2: y }, g), el('line', { x1: e.x + e.w / 2 + 2, y1: y, x2: e.x + e.w - 4, y2: y }, g);
    }
    for (const s of SALAS) {
      const g = el('g', { class: 'app-sala', tabindex: '0', role: 'button', 'data-id': s.id }, svg);
      const formas = [s.d ? ['path', { d: s.d }] : ['rect', { x: s.x, y: s.y, width: s.w, height: s.h }], ...(s.partes || []).map(([x, y, w, h]) => ['rect', { x, y, width: w, height: h }])];
      for (const [tag, at] of formas) el(tag, { ...at, class: 'app-sala__piso' }, g);
      const luzes = formas.map(([tag, at]) => el(tag, { ...at, class: 'app-sala__luz', opacity: 0 }, g));
      const partes = (s.partes || []).filter(p => p[4]).map(([x, y, w, h, rotulo]) => {
        const t = el('text', { x: x + 3, y: y + 3, class: 'app-sala__parte', 'dominant-baseline': 'hanging' }, g); t.textContent = rotulo;
        return { t, w, h };
      });
      let cortina = null, piscina = null, piscinaTxt = null, lareira = null;
      if (s.janela) {
        const [x1, y1, x2, y2] = s.janela;
        el('line', { x1, y1, x2, y2, class: 'app-janela' }, g);
        cortina = el('line', { x1, y1, x2: x1, y2: y1, class: 'app-cortina' }, g);
      }
      if (s.lareira) { const [x, y, w, h] = s.lareira; lareira = el('rect', { x, y, width: w, height: h, class: 'app-lareira' }, g); }
      if (s.churrasqueira) { const [x, y, w, h] = s.churrasqueira; el('rect', { x, y, width: w, height: h, class: 'app-detalhe' }, g); }
      if (s.piscina) {
        const p = s.piscina;
        piscina = el('rect', { x: p.x, y: p.y, width: p.w, height: p.h, rx: 1.5, class: 'app-piscina' }, g);
        piscinaTxt = el('text', { x: p.x + p.w / 2, y: p.y + p.h / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g);
      }
      const nome = el('text', { x: s.x + 3, y: s.y + 3, class: 'app-sala__nome', 'dominant-baseline': 'hanging' }, g); nome.textContent = s.nome;
      const info = el('text', { x: s.x + 3, y: s.y + s.h - 3 }, g);
      const moradores = el('g', {}, g);
      refs[s.id] = { g, luzes, partes, cortina, nome, info, moradores, piscina, piscinaTxt, lareira };
      const abrir = () => abrirPainel(s.id, g);
      g.addEventListener('click', abrir);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } });
    }
  }
  /* A letra da planta nunca fica abaixo de 12 px na tela: a escala muda com a largura */
  let escalaPlanta = 1;
  function ajustarLetraDaPlanta() {
    const largura = svg.getBoundingClientRect().width;
    if (!largura) return;
    escalaPlanta = largura / VB.w;
    const fs = 12.5 / escalaPlanta;
    svg.style.fontSize = fs + 'px';
    for (const s of SALAS) {
      const r = refs[s.id];
      r.nome.removeAttribute('display');
      const cabe = r.nome.getBBox().width <= s.w - 5 && fs * 2.4 <= s.h;
      r.nome.setAttribute('display', cabe ? 'inline' : 'none');
      r.infoCabe = fs * 3.6 <= s.h && s.w > fs * 3.2;
      for (const p of r.partes) { p.t.removeAttribute('display'); p.t.setAttribute('display', p.t.getBBox().width <= p.w - 5 && fs * 1.4 <= p.h ? 'inline' : 'none'); }
    }
    const pis = refs.sacada.piscinaTxt; pis.removeAttribute('display');
    pis.setAttribute('display', SALA.sacada.piscina.h >= fs * 1.4 && pis.getBBox().width <= SALA.sacada.piscina.w - 4 ? 'inline' : 'none');
    desenharPlanta();
  }
  function desenharPlanta() {
    if (!estado.salas.sacada) return;
    const fs = 12.5 / escalaPlanta, raio = Math.max(3.2, 10 / escalaPlanta), visivel = svg.getBoundingClientRect().width > 0;
    for (const s of SALAS) {
      const st = estado.salas[s.id], r = refs[s.id];
      for (const l of r.luzes) l.setAttribute('opacity', (st.luz / 100 * .55 + (st.lareira ? .08 : 0)).toFixed(3));
      if (r.lareira) r.lareira.classList.toggle('app-lareira--acesa', !!st.lareira);
      r.g.classList.toggle('app-sala--acesa', st.luz >= 55);
      r.g.classList.toggle('app-sala--aberta', estado.aberta === s.id);
      r.g.setAttribute('aria-label', `${s.nome}: ${resumoSala(s.id)}`);
      if (r.cortina) {
        const [x1, y1, x2, y2] = s.janela, f = 1 - st.cortina / 100;
        r.cortina.setAttribute('x2', x1 + (x2 - x1) * f); r.cortina.setAttribute('y2', y1 + (y2 - y1) * f);
        r.cortina.setAttribute('opacity', f > 0 ? 1 : 0);
      }
      const partes = [];
      if (st.clima && st.clima.ligado) partes.push(`Ar ${st.clima.alvo}°`);
      if (st.musica && st.musica.tocando) partes.push('Música');
      if (st.lareira) partes.push('Lareira');
      r.info.textContent = partes.join(' · ');
      if (r.piscina) { r.piscina.classList.toggle('app-piscina--quente', st.piscina.aquecendo); r.piscinaTxt.textContent = `Piscina ${Math.round(st.piscina.agua)}°`; }
      r.moradores.textContent = '';
      st.ocupantes.forEach((o, i) => {
        const cx = s.x + s.w - raio - 2 - i * (raio * 2 + 1), cy = s.y + s.h - raio - 2;
        el('circle', { cx, cy, r: raio, class: 'app-morador' + (o.dormindo ? ' app-morador--dormindo' : '') }, r.moradores);
        el('text', { x: cx, y: cy, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'app-morador__letra', 'font-size': fs }, r.moradores).textContent = o.letra;
      });
      /* A informação só aparece se couber ao lado dos moradores, sem passar por cima deles */
      if (!visivel) continue;
      r.info.setAttribute('display', 'inline');
      const livre = s.w - 5 - st.ocupantes.length * (raio * 2 + 1);
      r.info.setAttribute('display', r.infoCabe && r.info.textContent && r.info.getBBox().width <= livre ? 'inline' : 'none');
    }
  }

  /* ---------- Desenho: textos, lista e cenas ---------- */
  function resumoSala(id) {
    const st = estado.salas[id], p = [];
    p.push(st.luz ? `luz ${st.luz}%` : 'luz apagada');
    if (st.cortina != null) p.push(st.cortina === 100 ? 'cortina aberta' : st.cortina === 0 ? 'cortina fechada' : `cortina ${st.cortina}%`);
    if (st.clima) p.push(st.clima.ligado ? `ar ligado, ${st.clima.alvo} °C` : 'ar desligado');
    if (st.musica && st.musica.tocando) p.push('música tocando');
    if (st.lareira) p.push('lareira acesa');
    if (st.piscina) p.push(`piscina ${Math.round(st.piscina.agua)} °C, ${st.piscina.aquecendo ? 'aquecendo' : 'aquecimento em pausa'}`);
    return p.join(' · ').replace(/^./, c => c.toUpperCase());
  }
  function quemNaSala(id) {
    const oc = estado.salas[id].ocupantes;
    if (!oc.length) return 'Vazio';
    if (oc.every(o => o.dormindo)) return 'Dormindo';
    return oc.map(o => o.nome).join(', ');
  }
  function montarCenas() {
    for (const c of CENAS) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'app-avx__cena'; b.dataset.id = c.id; b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span class="app-avx__cena-nome"></span><span class="app-avx__cena-estado">Inativa</span>';
      b.firstChild.textContent = c.nome;
      b.addEventListener('click', () => { aplicarCena(c.id, 'app'); desenhar(); });
      $('cenas').appendChild(b);
    }
  }
  function montarAmbientes() {
    for (const s of SALAS) {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'app-avx__ambiente';
      b.innerHTML = '<span class="app-avx__ambiente-nome"></span><span class="app-avx__ambiente-quem"></span><span class="app-avx__ambiente-detalhe"></span>';
      b.firstChild.textContent = s.nome;
      b.addEventListener('click', () => abrirPainel(s.id, b));
      li.appendChild(b); $('ambientes').appendChild(li);
      refs[s.id].lista = b;
    }
  }
  function desenharRegistro() {
    const r = estado.registro;
    $('agora').textContent = r[0] ? `${r[0].texto}, ${hCurta(r[0].min)}` : 'A casa está tranquila.';
    const ul = $('antes'); ul.textContent = '';
    for (const item of r.slice(1, 3)) { const li = document.createElement('li'); li.textContent = `${item.texto}, ${hCurta(item.min)}`; ul.appendChild(li); }
  }
  function desenhar() {
    const minDia = estado.minuto % 1440, fora = tempoLaFora(minDia);
    $('hora').textContent = hhmm(minDia);
    $('dia').textContent = `${DIAS[estado.dia.semana]} na casa${estado.dia.homeOffice ? ' · dia de home office' : ''}`;
    $('graus').textContent = `${Math.round(fora.graus)} °C`;
    $('ceu').textContent = `${fora.ceu} · Balneário Camboriú`;
    $('cena-atual').querySelector('span').textContent = estado.cena.id ? CENA[estado.cena.id].nome : 'rotina do dia';
    raiz.querySelectorAll('.app-avx__cena').forEach(b => {
      const ativa = b.dataset.id === estado.cena.id;
      b.setAttribute('aria-pressed', String(ativa));
      b.lastChild.textContent = ativa ? 'Ativa' : 'Inativa';
    });
    for (const s of SALAS) {
      const b = refs[s.id].lista, quem = quemNaSala(s.id);
      b.children[1].textContent = quem;
      b.children[2].textContent = resumoSala(s.id);
      b.classList.toggle('app-avx__ambiente--ocupado', quem !== 'Vazio');
      b.setAttribute('aria-label', `${s.nome}. ${quem}. ${resumoSala(s.id)}. Abrir controles`);
    }
    desenharPlanta();
    if (estado.aberta) atualizarPainel();
  }

  /* ---------- O painel de um ambiente (dentro da moldura) ---------- */
  let voltarFoco = null;
  const painel = $('painel'), veu = $('veu');
  function interruptor(nome, ligado, rotuloLigado, rotuloDesligado, aoMudar) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'interruptor'; b.setAttribute('role', 'switch'); b.setAttribute('aria-label', nome);
    b.innerHTML = '<span class="interruptor__estado"></span><span class="interruptor__trilho" aria-hidden="true"></span>';
    b.atualizar = v => { b.setAttribute('aria-checked', String(v)); b.firstChild.textContent = v ? rotuloLigado : rotuloDesligado; };
    b.atualizar(ligado);
    b.addEventListener('click', () => aoMudar(b.getAttribute('aria-checked') !== 'true'));
    return b;
  }
  function faixa(rotulo, valor, aoMudar) {
    const i = document.createElement('input');
    i.type = 'range'; i.min = 0; i.max = 100; i.step = 5; i.value = valor; i.className = 'app-faixa';
    i.setAttribute('aria-label', rotulo);
    i.pintar = () => i.style.setProperty('--p', i.value + '%');
    i.pintar();
    i.addEventListener('input', () => { i.pintar(); aoMudar(Number(i.value)); });
    return i;
  }
  function bloco(nome) {
    const d = document.createElement('div'); d.className = 'app-avx__controle';
    const linha = document.createElement('div'); linha.className = 'app-avx__controle-linha';
    const n = document.createElement('span'); n.className = 'app-avx__controle-nome'; n.textContent = nome;
    linha.appendChild(n); d.appendChild(linha); painel.appendChild(d);
    return { d, linha };
  }
  const valor = () => { const v = document.createElement('span'); v.className = 'app-avx__controle-valor'; return v; };
  const botao = (texto, extra) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'botao'; b.textContent = texto; if (extra) b.setAttribute('aria-label', extra); return b; };
  const toque = (id, fn) => { marcarManual(id); fn(); desenhar(); };
  function abrirPainel(id, origem) {
    const s = SALA[id], st = estado.salas[id], ctl = {};
    voltarFoco = origem || document.activeElement;
    estado.aberta = id;
    painel.textContent = '';
    painel.setAttribute('aria-label', `Controles: ${s.nome}`);
    const cab = document.createElement('div'); cab.className = 'app-avx__painel-cabeca';
    cab.innerHTML = '<div class="app-avx__painel-titulos"><p class="eyebrow">Ambiente</p><p class="app-avx__painel-titulo"></p><p class="app-avx__painel-estado"></p></div>';
    cab.querySelector('.app-avx__painel-titulo').textContent = s.nome;
    const fechar = botao('Fechar'); fechar.addEventListener('click', fecharPainel);
    cab.appendChild(fechar); painel.appendChild(cab);
    ctl.estado = cab.querySelector('.app-avx__painel-estado');
    if (s.luz) {
      const { d, linha } = bloco('Luzes');
      ctl.luzValor = valor();
      ctl.luzInt = interruptor('Luzes', st.luz > 0, 'Acesas', 'Apagadas', v => toque(id, () => mudarLuz(id, v ? (st.ultimaLuz || 80) : 0, 'app')));
      linha.append(ctl.luzValor, ctl.luzInt);
      ctl.luzFaixa = faixa('Intensidade das luzes', st.luz, v => toque(id, () => { mudarLuz(id, v, 'app'); if (v) st.ultimaLuz = v; }));
      d.appendChild(ctl.luzFaixa);
    }
    if (st.cortina != null) {
      const { d, linha } = bloco('Cortinas');
      ctl.cortValor = valor(); linha.appendChild(ctl.cortValor);
      const seg = document.createElement('div'); seg.className = 'app-avx__segmentos';
      ctl.cortBotoes = [['Abrir', 100], ['Meio', 50], ['Fechar', 0]].map(([n, v]) => {
        const b = botao(n); b.dataset.v = v; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => toque(id, () => mudarCortina(id, v, 'app')));
        seg.appendChild(b); return b;
      });
      d.appendChild(seg);
    }
    if (st.clima) {
      const { d, linha } = bloco('Ar-condicionado');
      ctl.arInt = interruptor('Ar-condicionado', st.clima.ligado, 'Ligado', 'Desligado', v => toque(id, () => mudarClima(id, v, null, 'app')));
      linha.appendChild(ctl.arInt);
      const passo = document.createElement('div'); passo.className = 'passo';
      const menos = botao('−', 'Baixar 1 grau'), mais = botao('+', 'Subir 1 grau');
      ctl.arAlvo = document.createElement('span'); ctl.arAlvo.className = 'passo__valor'; ctl.arAlvo.setAttribute('aria-live', 'polite');
      menos.addEventListener('click', () => toque(id, () => mudarClima(id, true, st.clima.alvo - 1, 'app')));
      mais.addEventListener('click', () => toque(id, () => mudarClima(id, true, st.clima.alvo + 1, 'app')));
      passo.append(menos, ctl.arAlvo, mais);
      ctl.arAmb = valor();
      d.append(passo, ctl.arAmb);
    }
    if (st.musica) {
      const { d, linha } = bloco('Música');
      ctl.musInt = interruptor('Música', st.musica.tocando, 'Tocando', 'Parada', v => toque(id, () => mudarMusica(id, v, 'app')));
      linha.appendChild(ctl.musInt);
      ctl.musNome = valor();
      const trocar = botao('Próxima');
      trocar.addEventListener('click', () => toque(id, () => { const i = FAIXAS.indexOf(st.musica.faixa); mudarMusica(id, true, 'app', FAIXAS[(i + 1) % FAIXAS.length]); }));
      const l2 = document.createElement('div'); l2.className = 'app-avx__controle-linha'; l2.append(ctl.musNome, trocar);
      ctl.musVol = faixa('Volume', st.musica.volume, v => { st.musica.volume = v; marcarManual(id); });
      d.append(l2, ctl.musVol);
    }
    if (st.lareira != null) {
      const { linha } = bloco('Lareira');
      ctl.lar = interruptor('Lareira', st.lareira, 'Acesa', 'Apagada', v => toque(id, () => { st.lareira = v; }));
      linha.appendChild(ctl.lar);
    }
    if (st.piscina) {
      const { d, linha } = bloco('Piscina aquecida');
      ctl.pis = interruptor('Aquecimento da piscina', st.piscina.aquecendo, 'Aquecendo', 'Em pausa', v => toque(id, () => { st.piscina.aquecendo = v; }));
      linha.appendChild(ctl.pis);
      ctl.pisAgua = valor(); d.appendChild(ctl.pisAgua);
    }
    painel.ctl = ctl;
    veu.hidden = false;
    atualizarPainel();
    desenharPlanta();
    fechar.focus();
  }
  const graus = n => n.toFixed(1).replace('.', ',');
  function atualizarPainel() {
    const id = estado.aberta, st = estado.salas[id], c = painel.ctl;
    if (!c) return;
    const quem = quemNaSala(id);
    c.estado.textContent = `${quem === 'Vazio' ? 'Ninguém aqui agora' : quem === 'Dormindo' ? 'Alguém dormindo' : 'Aqui agora: ' + quem} · ${graus(st.temp)} °C no ambiente`;
    if (c.luzInt) {
      c.luzInt.atualizar(st.luz > 0);
      c.luzValor.textContent = st.luz ? `${st.luz}%` : '';
      if (document.activeElement !== c.luzFaixa) { c.luzFaixa.value = st.luz; c.luzFaixa.pintar(); }
    }
    if (c.cortValor) {
      c.cortValor.textContent = st.cortina === 100 ? 'Aberta' : st.cortina === 0 ? 'Fechada' : `Aberta ${st.cortina}%`;
      c.cortBotoes.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === st.cortina)));
    }
    if (c.arInt) {
      c.arInt.atualizar(st.clima.ligado);
      c.arAlvo.textContent = `${st.clima.alvo} °C`;
      c.arAmb.textContent = st.clima.ligado ? `Alvo ${st.clima.alvo} °C · ambiente ${graus(st.temp)} °C` : `Desligado · ambiente ${graus(st.temp)} °C`;
    }
    if (c.musInt) {
      c.musInt.atualizar(st.musica.tocando); c.musNome.textContent = st.musica.faixa;
      if (document.activeElement !== c.musVol) { c.musVol.value = st.musica.volume; c.musVol.pintar(); }
    }
    if (c.lar) c.lar.atualizar(st.lareira);
    if (c.pis) { c.pis.atualizar(st.piscina.aquecendo); c.pisAgua.textContent = `Água a ${graus(st.piscina.agua)} °C`; }
  }
  function fecharPainel() {
    estado.aberta = null; veu.hidden = true; painel.ctl = null;
    desenharPlanta();
    if (voltarFoco && raiz.contains(voltarFoco)) voltarFoco.focus();
  }
  veu.addEventListener('click', e => { if (e.target === veu) fecharPainel(); });
  raiz.addEventListener('keydown', e => {
    if (!estado.aberta) return;
    if (e.key === 'Escape') fecharPainel();
    if (e.key === 'Tab') {
      const f = [...painel.querySelectorAll('button, input')];
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- A conversa com o mordomo ---------- */
  const SUGESTOES = ['Cinema', 'Boa noite', 'Apaga a sala', 'Abre as cortinas', 'Temperatura 22', 'Quem está em casa?'];
  const conversa = $('conversa');
  function mensagem(quem, texto, feitos) {
    const m = document.createElement('div');
    m.className = 'app-avx__msg app-avx__msg--' + quem;
    m.textContent = texto;
    if (feitos && feitos.length) { const f = document.createElement('span'); f.className = 'app-avx__feito'; f.textContent = 'Feito: ' + feitos.join(' · '); m.appendChild(f); }
    conversa.appendChild(m); conversa.scrollTop = conversa.scrollHeight;
    return m;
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
    if (feitos.length) registrar('Pedido ao mordomo: ' + feitos[0].charAt(0).toLowerCase() + feitos[0].slice(1));
    mensagem('mordomo', String(resposta.fala || ''), feitos);
    desenhar();
    ocupado = false;
  }
  function montarMordomo() {
    mensagem('mordomo', 'Olá, eu sou a Maria. Cuido desta casa por vocês. Peça uma cena, uma luz, as cortinas, o ar ou uma música.');
    for (const t of SUGESTOES) {
      const b = botao(t); b.classList.add('app-avx__sugestao');
      b.addEventListener('click', () => enviar(t));
      $('sugestoes').appendChild(b);
    }
    // Só com a Maria no ar: fora do ar, quem responde é a própria página (DEC-251)
    const aviso = () => { $('ia').hidden = !mariaResponde(); };
    window.addEventListener('avx-maria', aviso); aviso();
    $('envio').addEventListener('submit', e => {
      e.preventDefault();
      const i = raiz.querySelector('#app-avx-pergunta');
      enviar(i.value); i.value = '';
    });
  }

  /* ---------- As abas (na moldura estreita; na larga, a casa e o mordomo ficam lado a lado) ---------- */
  const abas = [...raiz.querySelectorAll('.app-avx__aba')];
  function mostrarAba(qual) {
    for (const a of abas) a.setAttribute('aria-selected', String(a.dataset.aba === qual));
    raiz.querySelectorAll('.app-avx__vista').forEach(v => { v.hidden = v.dataset.vista !== qual; });
    corpo.scrollTop = 0;
    if (qual === 'mordomo') conversa.scrollTop = conversa.scrollHeight; else ajustarLetraDaPlanta();
  }
  abas.forEach(a => a.addEventListener('click', () => mostrarAba(a.dataset.aba)));
  raiz.querySelector('.app-avx__abas').addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const outra = abas.find(a => a.getAttribute('aria-selected') !== 'true');
    mostrarAba(outra.dataset.aba); outra.focus();
  });

  /* ---------- Começar ---------- */
  function iniciar(semente) {
    estado.semente = semente;
    const rng = mulberry32(semente);
    estado.cenario = CENARIOS[Math.floor(rng() * CENARIOS.length)];
    estado.semana0 = estado.cenario.semana;
    const inicio = paraMin(estado.cenario.inicio) + Math.round((rng() * 2 - 1) * 10);
    estado.registro = []; estado.cena = { id: null, origem: '' }; estado.moradores = {};
    anterior = { emCasa: -1, acordados: -1 };
    estadoInicialDasSalas();
    estado.dia = planoDoDia(0); estado.dia.indice = 0;
    /* Aquece a casa: roda a hora e meia anterior em silêncio, para abrir já coerente com o horário */
    for (let m = Math.max(0, inicio - 90); m < inicio; m++) { estado.minuto = m; simular(m, true); }
    estado.minuto = inicio;
    if (!estado.cena.id) estado.cena = { id: inicio >= paraMin('22:30') || inicio < paraMin('06:00') ? 'boa-noite' : inicio < paraMin('10:00') ? 'manha' : null, origem: 'rotina' };
    $('cenario').textContent = `Cenário: ${estado.cenario.nome}`;
    desenhar();
    desenharRegistro();
  }
  /* O relógio só anda com a seção na tela e a aba à vista; com menos movimento (DEC-144), a casa começa parada */
  let naTela = false;
  setInterval(() => { if (naTela && !estado.pausado && !document.hidden) passarUmMinuto(); }, 1000);
  new IntersectionObserver(es => { naTela = es.some(e => e.isIntersecting); }).observe(raiz);
  const pausar = $('pausar');
  const rotuloPausa = () => { pausar.setAttribute('aria-pressed', String(estado.pausado)); pausar.textContent = estado.pausado ? 'Rodar a demonstração' : 'Pausar a demonstração'; };
  pausar.addEventListener('click', () => { estado.pausado = !estado.pausado; rotuloPausa(); });
  $('outro').addEventListener('click', () => iniciar(novaSemente()));

  montarPlanta();
  montarCenas();
  montarAmbientes();
  montarMordomo();
  iniciar(sementeDaUrl() || novaSemente());
  rotuloPausa();
  new ResizeObserver(() => ajustarLetraDaPlanta()).observe(svg);
  raiz.classList.add('app-avx--pronto');

  /* Para os testes de tela e para a troca pela IA */
  return { estado, validarAcao, enviar, passarUmMinuto, iniciar };
}
