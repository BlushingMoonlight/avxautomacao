/* A conversa com a Maria, assistente da AVX, no site (DEC-239; o fluxo em docs/fluxo/simulador.md, parte 2).
   Um componente só: o atalho discreto no canto de cada página que carrega este arquivo e, no simulador, a entrada
   dentro da montagem (o lugar marcado com data-chat-entrada), que leva junto os ambientes e os aparelhos escolhidos.

   Desligado de verdade: com o ENDERECO vazio, este arquivo para aqui, sem desenhar nada, sem carregar o estilo e sem
   chamar nada. Com o endereço, ele pergunta uma vez por aba se a conversa está no ar (DEC-249: só { modo: "estado" },
   nada da pessoa) e só desenha com o "ligado"; com qualquer outra resposta, erro ou sem rede, nada aparece. Se a Maria
   desligar no meio, a resposta "desligado" esconde o atalho e a conversa pelo resto da aba.
   O que vale (conferido pelo scripts/verificar_site.mjs):
   - o endereço é o do workflow 98 da Maria, no mesmo n8n do formulário, com o cabeçalho de origem do site;
   - a conversa fica só nesta aba (sessionStorage), sem cookie, e some ao fechar a aba; o site nunca manda o
     histórico, só o id da conversa que a Maria devolveu;
   - uma conversa só (DEC-243): o mordomo da demonstração do app (assets/app/mordomo.js) usa a mesma chave (avxChat) e
     o mesmo id, e os dois contam como 1 das conversas por endereço; cada lado grava só o que é seu;
   - todo texto entra por textContent, nunca como HTML; a mensagem tem até 500 letras;
   - nenhum envio ao Google Analytics; nenhum canal de mensagem de celular no site;
   - a versão da Política que a pessoa vê na conversa vai junto (POLITICA, a mesma do topo da privacidade.html). */
(function () {
  'use strict';
  // O endereço do workflow 98, público como o do formulário (vazio, nada aparece). Quem liga e desliga a conversa é a Maria
  // (o touch point avx.chat_site): desligada, ela responde "desligado", e nada aparece (DEC-252).
  const ENDERECO = 'https://ml-n8nwithpostgres-002353-187-127-49-110.sslip.io/webhook/ml-e0578516518afbc1014cd6d9179855bf38c496c2088a89c1';
  const ORIGEM = 'avx-site-2026';
  const POLITICA = '2026-12-v16';
  const LIMITE = 500;
  const GUARDA = 'avxChat';
  // Um lugar só (DEC-242): o mordomo da demonstração do app (assets/app/mordomo.js) lê daqui o endereço, a origem e a
  // versão da Política, congelados; vazio, ele responde pelo intérprete local.
  try { Object.defineProperty(window, 'avxMaria', { value: Object.freeze({ endereco: ENDERECO, origem: ORIGEM, politica: POLITICA }) }); } catch (e) {}
  if (!ENDERECO) return;

  // O estado da conversa, só nesta aba
  // A mesma conversa do mordomo da demonstração do app (DEC-243): lê sempre o que está guardado e grava só o que é do chat.
  const guardado = () => { try { const g = JSON.parse(sessionStorage.getItem(GUARDA) || 'null'); if (g && typeof g === 'object' && !Array.isArray(g)) return g; } catch (e) {} return {}; };
  const inicial = guardado();
  const estado = { conversa: typeof inicial.conversa === 'string' ? inicial.conversa : '', msgs: Array.isArray(inicial.msgs) ? inicial.msgs : [],
    fim: typeof inicial.fim === 'string' ? inicial.fim : '', desligado: !!inicial.desligado };
  if (estado.desligado) return;
  // O mordomo da demonstração (assets/app/mordomo.js) confere de novo se responde pela Maria (DEC-251)
  const avisar = () => window.dispatchEvent(new Event('avx-maria'));
  const daAba = () => { if (!estado.conversa) { const g = guardado(); if (typeof g.conversa === 'string') estado.conversa = g.conversa; } };
  const salvar = () => {
    try {
      daAba(); estado.msgs = estado.msgs.slice(-40);
      const g = guardado();
      sessionStorage.setItem(GUARDA, JSON.stringify(Object.assign(g, { conversa: estado.conversa, msgs: estado.msgs, fim: estado.fim, desligado: estado.desligado })));
    } catch (e) {}
    avisar();
  };

  // O estilo só entra quando a conversa está no ar (no montar)
  const daqui = document.currentScript && document.currentScript.src;
  const folha = document.createElement('link');
  folha.rel = 'stylesheet'; folha.href = daqui ? new URL('chat.css', daqui).href : '/assets/chat/chat.css';

  const OLA = 'Olá! Sou a Maria, assistente da AVX. Posso ajudar a montar o seu projeto. É para uma casa pronta ou em obra?';
  // Os códigos da Maria, em palavras
  const FIM = {
    conversa: 'Esta conversa chegou ao limite de mensagens.',
    pessoa: 'Você chegou ao limite de conversas por hoje.',
    dia: 'A conversa chegou ao limite de hoje.',
    verba: 'A conversa chegou ao limite de hoje.'
  };
  const AVISO = {
    ocupada: 'A Maria ainda está respondendo a mensagem anterior. Espere um instante e envie de novo.',
    segurou: 'A Maria não pode responder a isso por aqui. A equipe da AVX responde pelo formulário.',
    pedido: 'Não deu para enviar essa mensagem. Confira o texto e tente de novo.',
    indisponivel: 'A conversa está fora do ar agora. Tente de novo em instantes ou use o formulário.',
    rede: 'Sem conexão. O que você escreveu continua aqui. Envie quando a conexão voltar.'
  };

  const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto != null) e.textContent = texto; return e; };
  const formulario = () => { const a = el('a', 'link link--alvo', 'Ir ao formulário'); a.href = '/#contato'; a.addEventListener('click', () => { painel.hidden = true; atalho.hidden = false; atalho.setAttribute('aria-expanded', 'false'); }); return a; };

  // O atalho, no canto
  // O texto, sempre; no Início pelo celular ele vira só o balão, no canto da folha do aplicativo (chat.css), e o leitor de
  // tela continua ouvindo o nome (DEC-265)
  const atalho = el('button', 'botao chat-atalho');
  const balao = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), traco = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  balao.setAttribute('viewBox', '0 0 24 24'); balao.setAttribute('aria-hidden', 'true'); balao.setAttribute('class', 'chat-balao');
  traco.setAttribute('d', 'M4 4.75h16v11.5h-8.5L7 20v-3.75H4z'); balao.append(traco);
  atalho.append(balao, el('span', 'chat-atalho__texto', 'Fale com a AVX'));
  atalho.type = 'button'; atalho.setAttribute('aria-expanded', 'false'); atalho.setAttribute('aria-controls', 'chat-painel');

  // A conversa
  const painel = el('section', 'chat-painel'); painel.id = 'chat-painel'; painel.hidden = true;
  painel.setAttribute('role', 'dialog'); painel.setAttribute('aria-labelledby', 'chat-titulo');
  const topo = el('div', 'chat-topo');
  const nomes = el('div');
  nomes.append(el('p', 'rotulo', 'Assistente virtual (IA)'));
  const titulo = el('h2', 'chat-titulo', 'Maria, assistente da AVX'); titulo.id = 'chat-titulo'; nomes.append(titulo);
  const fechar = el('button', 'botao', 'Fechar'); fechar.type = 'button';
  topo.append(nomes, fechar);
  const lista = el('ol', 'chat-lista'); lista.setAttribute('aria-live', 'polite');
  const status = el('p', 'texto-3 chat-status'); status.setAttribute('role', 'status');
  const fimBloco = el('div', 'aviso chat-fim'); fimBloco.hidden = true; fimBloco.setAttribute('role', 'status');
  const form = el('form', 'chat-form'); form.noValidate = true;
  const campo = el('label', 'campo');
  campo.append(el('span', 'rotulo', 'Sua mensagem'));
  const entrada = el('textarea', 'campo__entrada'); entrada.rows = 2; entrada.maxLength = LIMITE; entrada.id = 'chat-entrada';
  const ajuda = el('span', 'campo__ajuda', `0 de ${LIMITE} letras`);
  campo.append(entrada, ajuda);
  const enviar = el('button', 'botao botao--principal', 'Enviar'); enviar.type = 'submit';
  form.append(campo, enviar);
  const nota = el('p', 'texto-3 chat-nota', 'A Maria é uma assistente virtual, uma IA. Não escreva senhas nem dados de outras pessoas. O contato que você deixar aqui é usado só para a equipe da AVX falar com você, como diz a ');
  const pol = el('a', '', 'Política de Privacidade'); pol.href = '/privacidade.html#chat'; nota.append(pol, '.');
  painel.append(topo, lista, status, fimBloco, form, nota);

  function linha(m) {
    const li = el('li', 'chat-msg chat-msg--' + (m.de === 'pessoa' ? 'pessoa' : 'maria'));
    li.append(el('p', 'rotulo', m.de === 'pessoa' ? 'Você' : 'Maria'), el('p', 'chat-texto', m.t));
    return li;
  }
  function desenhar() {
    lista.textContent = '';
    lista.append(linha({ de: 'maria', t: OLA }));
    estado.msgs.forEach(m => lista.append(linha(m)));
    if (estado.fim) {
      fimBloco.textContent = '';
      const aviso = el('p', 'aviso__texto', 'Não deu para enviar essa mensagem. ' + (FIM[estado.fim] || FIM.dia) + ' Se você já deixou o seu contato, a equipe da AVX entra em contato por ele. Se ainda não deixou, use o formulário.');
      aviso.id = 'chat-fim-texto';
      const link = formulario(); link.setAttribute('aria-describedby', aviso.id);
      fimBloco.append(aviso, link);
      fimBloco.hidden = false; form.hidden = true;
    }
    lista.scrollTop = lista.scrollHeight;
  }
  function contar() { ajuda.textContent = `${entrada.value.length} de ${LIMITE} letras`; }

  // O projeto do simulador, só os nomes (sem dígitos nem @, como o workflow 98 aceita)
  const limpo = s => String(s || '').replace(/[^\p{L} .,'()\/&+-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
  function contexto() {
    if (!document.querySelector('.sim-item')) return null;
    let dados = {}; try { dados = JSON.parse(localStorage.getItem('avxBudgetData') || '{}') || {}; } catch (e) { return null; }
    const ambientes = [], itens = [];
    for (const r in dados) {
      const a = limpo(r); if (a && !ambientes.includes(a)) ambientes.push(a);
      for (const pid in dados[r]) {
        const li = document.querySelector(`.sim-item[data-id="${CSS.escape(pid)}"] .sim-item__nome`);
        const n = li ? limpo(li.textContent) : ''; if (n && !itens.includes(n)) itens.push(n);
      }
    }
    if (!ambientes.length && !itens.length) return null;
    const a = ambientes.slice(0, 10);
    return { ambientes: a, itens: itens.slice(0, 30 - a.length) };
  }

  function desligar() {
    estado.desligado = true; salvar();
    atalho.remove(); painel.remove();
    document.querySelectorAll('[data-chat-entrada], [data-chat-barra]').forEach(e => { e.textContent = ''; e.hidden = true; });
    document.querySelectorAll('[data-chat-convite]').forEach(e => { e.hidden = true; });
    document.querySelectorAll('[data-chat-menu]').forEach(e => e.remove());
  }

  async function pedir(corpo, espera) {
    const parar = new AbortController(), relogio = setTimeout(() => parar.abort(), espera);
    try {
      const res = await fetch(ENDERECO, { method: 'POST', body: JSON.stringify(corpo), signal: parar.signal,
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'x-avx-origem': ORIGEM } });
      const r = await res.json().catch(() => ({}));
      return { status: res.status, r: r && typeof r === 'object' ? r : {} };
    } catch (e) { return { status: 0, r: {} }; }
    finally { clearTimeout(relogio); }
  }
  function mandar(texto) {
    daAba();
    const corpo = { mensagem: texto, modo: 'maria', politica_versao: POLITICA };
    if (estado.conversa) corpo.conversa = estado.conversa;
    const c = contexto(); if (c) corpo.contexto = c;
    return pedir(corpo, 45000);
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (enviar.getAttribute('aria-busy') === 'true') return;
    const texto = entrada.value.replace(/\r\n?/g, '\n').trim().slice(0, LIMITE);
    if (!texto) { status.textContent = 'Escreva uma mensagem.'; entrada.focus(); return; }
    estado.msgs.push({ de: 'pessoa', t: texto }); salvar(); desenhar();
    entrada.value = ''; contar();
    enviar.disabled = true; enviar.setAttribute('aria-busy', 'true'); status.textContent = 'A Maria está escrevendo…';
    const { status: s, r } = await mandar(texto);
    enviar.disabled = false; enviar.removeAttribute('aria-busy'); status.textContent = '';
    if (typeof r.conversa === 'string' && /^[0-9a-f-]{36}$/.test(r.conversa)) estado.conversa = r.conversa;
    const devolver = aviso => { estado.msgs.pop(); entrada.value = texto; contar(); status.textContent = aviso; };
    if (s === 200 && r.codigo === 'desligado') { desligar(); return; }
    if (s === 200 && typeof r.fala === 'string' && r.fala) estado.msgs.push({ de: 'maria', t: r.fala });
    // No limite, a mensagem não entrou (nem o contato que estava nela): ela sai da lista, e o aviso diz isso (DEC-249).
    else if (s === 429 && FIM[r.codigo]) { estado.msgs.pop(); estado.fim = r.codigo; }
    else if (s === 429) devolver(AVISO.ocupada);
    else if (s === 422) status.textContent = AVISO.segurou;
    else if (s === 400) devolver(AVISO.pedido);
    else if (s === 0 && navigator.onLine === false) devolver(AVISO.rede);
    else devolver(AVISO.indisponivel);
    salvar(); desenhar();
    // No limite, o campo some: o foco vai para o link do formulário, e o Esc continua fechando (DEC-250)
    (form.hidden ? fimBloco.querySelector('a') : entrada).focus();
  });
  entrada.addEventListener('input', contar);
  entrada.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });

  // De onde a pessoa abriu: ao fechar, o foco volta para lá, ou para o que estiver à vista (o atalho some no formulário)
  let veio = atalho;
  function abrir(e) {
    veio = e && e.currentTarget || atalho;
    painel.hidden = false; atalho.hidden = true; atalho.setAttribute('aria-expanded', 'true');
    desenhar(); if (!form.hidden) entrada.focus(); else fechar.focus();
  }
  function fecharPainel() { painel.hidden = true; atalho.hidden = false; atalho.setAttribute('aria-expanded', 'false'); acima();
    const volta = [veio, atalho, document.querySelector('[data-chat-entrada] button')].find(x => x && x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden');
    if (volta) volta.focus({ preventScroll: true });
  }
  atalho.addEventListener('click', abrir);
  fechar.addEventListener('click', fecharPainel);
  painel.addEventListener('keydown', e => { if (e.key === 'Escape') fecharPainel(); });

  // O atalho nunca cobre o que está preso embaixo da tela (o aviso de cookies e a conta do simulador)
  function acima() {
    let h = 0;
    document.querySelectorAll('.cookie.show, .sim-fim').forEach(x => { const r = x.getBoundingClientRect(); if (r.height && r.top < innerHeight && r.bottom >= innerHeight - 1) h = Math.max(h, innerHeight - r.top); });
    document.documentElement.style.setProperty('--chat-acima', h + 'px');
    // Nem um campo de formulário, a mensagem de erro dele ou o aviso do envio: enquanto um passa por baixo dele, o atalho sai da frente (DEC-250)
    const a = atalho.getBoundingClientRect();
    // No simulador, também sai da frente da lista inteira: os botões de somar e tirar ficam embaixo dele (DEC-258); ali,
    // a conversa abre pela barra do fim
    const lista = document.querySelector('.sim-linha'), l = lista && lista.getBoundingClientRect();
    const naLista = !!l && l.height > 0 && l.top < a.bottom && l.bottom > a.top;
    const cobre = a.height > 0 && (naLista || [...document.querySelectorAll('form:not(.chat-form) :is(input:not([type="hidden"]), select, textarea, button, label, p), .form-aviso, .form-estado')].some(x => {
      const r = x.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.left < a.right && r.right > a.left && r.top < a.bottom && r.bottom > a.top; }));
    // Fora da casa do Início (DEC-265): abaixo de 1024 px o atalho não existe (a conversa fica no menu e nos convites); no
    // computador, ele sai da frente dos blocos de texto que passam por baixo dele
    const embaixo = s => [...document.querySelectorAll(s)].some(x => { const r = x.getBoundingClientRect(); return r.height > 1 && r.left < a.right && r.right > a.left && r.top < a.bottom && r.bottom > a.top; });
    const casa = document.documentElement.classList.contains('vivo') && document.querySelector('.quadro');
    const texto = innerWidth < 1024 ? !casa || embaixo('.cobre') : embaixo('.cobre :is(h2, .residencias, .valor, .passos, .oficio, .marcas, .faq-item, .faq-mais, .elo), .site-rodape__colunas, #normas, .doc, .sumario');
    atalho.classList.toggle('chat-atalho--fora', cobre || texto);
  }
  let quadro = 0;
  const depois = () => { if (!quadro) quadro = requestAnimationFrame(() => { quadro = 0; acima(); }); };

  function montar() {
    folha.addEventListener('load', depois);
    document.head.appendChild(folha);
    document.body.append(atalho, painel); acima();
    addEventListener('scroll', depois, { passive: true }); addEventListener('resize', depois); addEventListener('avx-cookies', depois);
    new MutationObserver(depois).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    // No simulador: a entrada dentro da montagem, a mesma conversa
    document.querySelectorAll('[data-chat-entrada]').forEach(lugar => {
      const b = el('button', 'botao', 'Montar com ajuda'); b.type = 'button'; b.addEventListener('click', abrir);
      lugar.textContent = ''; lugar.append(b); lugar.hidden = false;
    });
    document.querySelectorAll('[data-chat-barra]').forEach(lugar => {
      const b = el('button', 'link link--alvo chat-na-barra', 'Fale com a AVX'); b.type = 'button'; b.addEventListener('click', abrir);
      lugar.textContent = ''; lugar.append(b); lugar.hidden = false;
    });
    // No menu do celular e do iPad em pé (DEC-265)
    document.querySelectorAll('.site-folha').forEach(menu => {
      const b = el('button', '', 'Fale com a AVX'); b.type = 'button'; b.dataset.chatMenu = '';
      b.addEventListener('click', () => { menu.closest('details').open = false; abrir({ currentTarget: menu.closest('details').querySelector('summary') }); }); menu.append(b);
    });
    // No Início: o convite perto da chamada e do formulário ("Só uma dúvida? Converse agora"), já escrito na página (DEC-265)
    document.querySelectorAll('[data-chat-convite]').forEach(lugar => { lugar.querySelector('button').addEventListener('click', abrir); lugar.hidden = false; });
  }
  // A conversa só aparece quando está no ar (DEC-249). O "ligado" vale para a aba inteira, e quem já conversa nela segue
  // sem perguntar de novo; o "desligado" também vale para a aba. O resto não: a página seguinte pergunta outra vez.
  async function comecar() {
    if (!inicial.noAr && !estado.conversa && !estado.msgs.length) {
      const { status: s, r } = await pedir({ modo: 'estado' }, 10000);
      if (s === 200 && r.codigo === 'desligado') { estado.desligado = true; salvar(); return; }
      if (s !== 200 || r.codigo !== 'ligado') return;
      try { sessionStorage.setItem(GUARDA, JSON.stringify(Object.assign(guardado(), { noAr: true, mordomoNoAr: r.mordomo === true }))); } catch (e) {}
      avisar();
    }
    montar();
  }
  // Depois de a página carregar, para não disputar com ela
  if (document.readyState === 'complete') comecar(); else addEventListener('load', comecar, { once: true });
})();
