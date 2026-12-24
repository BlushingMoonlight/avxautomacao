/* O assistente da casa de demonstração (o Início, a aba Assistente do aplicativo; DEC-242, DEC-265, DEC-266,
   docs/fluxo/inicio.md). Ele se chama Mordomo ou Ava: a pessoa escolhe. É da casa da página, e não a assistente comercial da
   AVX, que atende no "Fale com a AVX" (assets/chat/). Só muda a casa simulada; nada sai daqui para uma casa de verdade.

   Duas formas, com o mesmo contrato de resposta { fala, acoes[] }:
   - o workflow 98, no modo "mordomo": o endereço, a origem e a versão da Política vêm de um lugar só, o
     assets/chat/chat.js (que os publica em window.avxMaria, congelados, antes de qualquer outra coisa). O pedido é um
     POST com o cabeçalho x-avx-origem e o corpo { conversa?, mensagem, modo: "mordomo", assistente: "mordomo" | "ava",
     contexto: { hora: "HH:MM", comodos: [{ id, luz, cortina, clima, musica }], cenas: [...] }, politica_versao };
   - o intérprete local: entende pedidos simples, sem rede. Vale enquanto o servidor não diz que este modo está no ar (a
     pergunta do chat.js, DEC-251: só então o app mostra que quem responde é uma IA), com o endereço vazio, com a resposta
     "desligado" ou com o limite (pelo resto da aba), com erro, recusa, demora ou sem rede, sem a pessoa perceber a troca.
     Vale também se a fala do servidor vier com o nome da assistente comercial: na casa, ela não aparece.
   Das ações que voltam do 98, só as da lista fechada que esta casa conhece seguem (traduzidas para o vocabulário do
   app); depois, toda ação passa ainda pela conferência do app antes de mudar a casa. A fala entra só por textContent
   (no app). A conversa é separada da do site (DEC-266, no lugar da DEC-243): o id fica só nesta aba (sessionStorage), numa
   chave própria. Nada vai ao Google Analytics. */

const LIMITE = 500;                          // o tamanho máximo de uma mensagem, como o workflow 98 aceita
const ESPERA = 15000;                        // depois disso, responde o intérprete local
const GUARDA = 'avxCasa';                    // a conversa da casa, separada da do site (DEC-266)
const DO_SITE = 'avxChat';                   // a do assets/chat/chat.js: aqui só se lê se o servidor está no ar
const TIPOS = ['luz', 'cortina', 'clima', 'musica', 'cena'];   // a lista fechada do 98
// Os códigos de 429 que valem pelo resto da conversa ou do dia: dali em diante, só o local nesta aba
const PARADO = ['conversa', 'pessoa', 'dia', 'verba'];

// O endereço do 98, a origem e a versão da Política: só do assets/chat/chat.js (um lugar só). Sem ele, o local.
function maria() {
  const m = typeof window !== 'undefined' && window.avxMaria;
  if (!m || typeof m.endereco !== 'string' || !m.endereco || !/^https:\/\//.test(m.endereco)) return null;
  return m;
}

// A conversa da casa nesta aba: o id e o "parado"
function guardado(chave = GUARDA) {
  try { const e = JSON.parse(sessionStorage.getItem(chave) || 'null'); if (e && typeof e === 'object' && !Array.isArray(e)) return e; } catch (e) {}
  return {};
}
function ler() {
  const g = guardado(), s = guardado(DO_SITE);
  // O "desligado" e o limite do dia que a conversa do site viu também valem aqui; o fim de uma conversa dela, não
  const fim = typeof s.fim === 'string' && s.fim !== 'conversa' && PARADO.includes(s.fim);
  return { conversa: typeof g.conversa === 'string' ? g.conversa : '', noAr: s.noAr === true && s.mordomoNoAr === true, parado: !!g.parado || !!s.desligado || fim };
}
function gravar(e) {
  try {
    sessionStorage.setItem(GUARDA, JSON.stringify({ conversa: e.conversa, parado: !!e.parado }));
  } catch (x) {}
  window.dispatchEvent(new Event('avx-maria'));
}
// Se quem responde é o servidor, a IA: o app mostra o aviso ao lado do campo só com isto, e só com isto algo vai ao 98 (DEC-251).
export function servidorResponde() { const e = ler(); return !!maria() && e.noAr && !e.parado; }

// A chave curta que o 98 aceita (letras minúsculas, números e "_"): a cena "boa-noite" vai como "boa_noite".
const paraChave = v => String(v).replace(/-/g, '_');
const deChave = v => String(v).replace(/_/g, '-');
// Só número de verdade: null, "", true ou [] nunca viram 0 (o 0 da música para).
const inteiro = (v, a, z) => { if (typeof v !== 'number') return null; const n = Math.round(v); return Number.isFinite(n) && n >= a && n <= z ? n : null; };

// O retrato da casa que vai no contexto, só com as chaves e as faixas que o 98 aceita.
export function contextoDaCasa(casa) {
  return {
    hora: /^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(casa.hora) ? casa.hora : undefined,
    comodos: casa.salas.slice(0, 20).map(s => {
      const c = { id: paraChave(s.id) };
      const luz = s.luz == null ? null : inteiro(s.luz, 0, 100); if (luz != null) c.luz = luz;
      const cortina = s.cortina == null ? null : inteiro(s.cortina, 0, 100); if (cortina != null) c.cortina = cortina;
      if (s.clima === 'desligado') c.clima = 'desligado'; else if (s.clima != null) { const n = inteiro(s.clima, 18, 28); if (n != null) c.clima = n; }
      if (s.musica === 'desligado') c.musica = 'desligado'; else if (s.musica != null) { const n = inteiro(s.musica, 0, 100); if (n != null) c.musica = n; }
      return c;
    }),
    cenas: casa.cenas.slice(0, 20).map(paraChave)
  };
}

// Uma ação do 98 no vocabulário do app (o validarAcao do app confere de novo). Fora da lista fechada: null.
export function traduzirAcao(a, casa) {
  if (!a || typeof a !== 'object' || Array.isArray(a) || !TIPOS.includes(a.tipo)) return null;
  if (a.tipo === 'cena') { const v = typeof a.valor === 'string' ? deChave(a.valor) : ''; return casa.cenas.includes(v) ? { tipo: 'cena', valor: v } : null; }
  const comodo = typeof a.comodo === 'string' ? deChave(a.comodo) : '';
  if (!casa.salas.some(s => s.id === comodo)) return null;
  if (a.tipo === 'luz' || a.tipo === 'cortina') { const n = inteiro(a.valor, 0, 100); return n == null ? null : { tipo: a.tipo, comodo, valor: n }; }
  if (a.tipo === 'clima') { if (a.valor === 'desligado') return { tipo: 'clima', comodo, valor: 'desligar' }; const n = inteiro(a.valor, 18, 28); return n == null ? null : { tipo: 'clima', comodo, valor: n }; }
  // A música: "desligado" para; o número é o volume (0 a 100) e deixa tocando nele; 0 para (DEC-243).
  if (a.tipo === 'musica') { if (a.valor === 'desligado') return { tipo: 'musica', comodo, valor: 'parar' }; const n = inteiro(a.valor, 0, 100); return n == null ? null : { tipo: 'musica', comodo, valor: n > 0 ? n : 'parar' }; }
  return null;
}

// Pergunta ao 98. Devolve { fala, acoes } quando ele respondeu de verdade; null para o local responder.
async function perguntarAoServidor(m, mensagem, casa, quem) {
  const e = ler();
  const corpo = { mensagem, modo: 'mordomo', assistente: quem, contexto: contextoDaCasa(casa), politica_versao: m.politica };
  if (e.conversa) corpo.conversa = e.conversa;
  const parar = new AbortController(), relogio = setTimeout(() => parar.abort(), ESPERA);
  let status = 0, r = {};
  try {
    const res = await fetch(m.endereco, { method: 'POST', body: JSON.stringify(corpo), signal: parar.signal, credentials: 'omit',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'x-avx-origem': m.origem } });
    status = res.status;
    r = await res.json().catch(() => ({}));
    if (!r || typeof r !== 'object' || Array.isArray(r)) r = {};
  } catch (x) { return null; }
  finally { clearTimeout(relogio); }
  if (typeof r.conversa === 'string' && /^[0-9a-f-]{36}$/.test(r.conversa)) e.conversa = r.conversa;
  if ((status === 200 && r.codigo === 'desligado') || (status === 429 && PARADO.includes(r.codigo))) { e.parado = true; gravar(e); return null; }
  gravar(e);
  if (status !== 200 || typeof r.fala !== 'string' || !r.fala.trim() || /\bmaria\b/i.test(r.fala)) return null;
  const acoes = (Array.isArray(r.acoes) ? r.acoes.slice(0, 10) : []).map(a => traduzirAcao(a, casa)).filter(Boolean);
  return { fala: r.fala.slice(0, 1000), acoes };
}

export async function perguntarAoMordomo(texto, casa, quem = 'mordomo') {
  const mensagem = String(texto || '').slice(0, LIMITE);
  const m = maria();
  // A porta fica fora da lista fechada do 98: o pedido só dela é do intérprete da página, que sabe abrir e fechar
  if (casa.temPorta && soDaPorta(mensagem)) return interpretarLocal(mensagem, casa, quem);
  if (m && servidorResponde()) { const r = await perguntarAoServidor(m, mensagem, casa, quem); if (r) return r; }
  return interpretarLocal(mensagem, casa, quem);
}

/* ---------- O intérprete local (vale quando o servidor não responde; só fala do que esta casa tem) ---------- */
const SINONIMOS = [
  ['casa toda', 'todos'], ['casa inteira', 'todos'], ['\\btudo\\b', 'todos'], ['todas', 'todos'], ['todos', 'todos'],
  ['suite', 'suite'], ['quarto', 'suite'],
  ['cozinha', 'cozinha'], ['jantar', 'cozinha'], ['banheiro', 'banheiro'], ['varanda', 'varanda'], ['piscina', 'varanda'], ['jardim', 'varanda'],
  ['\\bsala\\b', 'sala'], ['living', 'sala'], ['\\bestar\\b', 'sala'], ['\\bhall\\b', 'entrada'], ['entrada', 'entrada']
];
const normalizar = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
const acharComodo = t => { for (const [re, id] of SINONIMOS) if (new RegExp(re).test(t)) return id; return null; };

const soDaPorta = texto => { const t = normalizar(texto); return /\bporta\b/.test(t) && /\b(abr[aei]r?|fech(a|e|ar)|(des)?tran(ca|car|que))\b/.test(t) && !/\b(luz|luzes|cortinas?|ar|tela|tv|cena|cinema|acend\w+|apag\w+|quanto|preco)\b/.test(t); };

function interpretarLocal(texto, casa, quem) {
  const t = normalizar(texto);
  const comodo = acharComodo(t);
  const acoes = []; let fala;
  const numero = (t.match(/(\d{1,3})/) || [])[1];
  const pct = (t.match(/(\d{1,3})\s*(%|por cento)/) || [])[1];
  const nome = id => id === 'todos' ? 'a casa toda' : casa.nome(id).toLowerCase();
  const negar = /\b(desliga|apaga|para|pare|pausa|fecha|tira)\b/.test(t);

  if (/@\S+\.\S|(\d[\s().+-]*){10,}/.test(t)) {
    // Um contato que o servidor não recebeu: a página não guarda nada, e o caminho é o formulário (a mesma frase do preço)
    fala = 'Sobre o projeto da sua casa e os valores, quem cuida é a equipe da AVX. Pelo formulário do site, ela marca uma conversa sem compromisso.';
  } else if (/\b(robo|bot|ia|inteligencia artificial|humano|humana|pessoa de verdade|gente de verdade)\b|voce e real/.test(t)) {
    fala = `Sou ${quem === 'ava' ? 'a Ava, a' : 'o Mordomo, o'} assistente virtual desta casa: uma IA. Cuido só desta demonstração. Para falar com a equipe da AVX, use o formulário do site.`;
  } else if (/preco|valor|quanto custa|orcamento|comprar|contratar|instala|ter isso|na minha casa|no meu apartamento/.test(t)) {
    fala = 'Sobre o projeto da sua casa e os valores, quem cuida é a equipe da AVX. Pelo formulário do site, ela marca uma conversa sem compromisso.';
  } else if (/cinema|filme|assistir/.test(t)) {
    acoes.push({ tipo: 'cena', valor: 'cinema' }); fala = 'Pronto. O living está em 15%, com a cortina fechada.';
  } else if (/boa noite|dormir|deitar/.test(t)) {
    acoes.push({ tipo: 'cena', valor: 'boa-noite' }); fala = 'Pronto. Ficou só a luz baixa da suíte.';
  } else if (/bom dia|acordar|\bmanha\b/.test(t)) {
    acoes.push({ tipo: 'cena', valor: 'manha' }); fala = 'Bom dia. Acendi a cozinha, o banheiro e a luz baixa da suíte.';
  } else if (/saindo|vou sair|vamos sair|estamos indo|sair de casa/.test(t)) {
    acoes.push({ tipo: 'luz', comodo: 'todos', valor: 0 }, { tipo: 'tv', comodo: 'sala', valor: 'desligar' }); if (casa.temPorta) acoes.push({ tipo: 'porta', comodo: 'entrada', valor: 'fechar' });
    fala = casa.temPorta ? 'Tudo certo para sair: as luzes e a tela desligadas, e a porta fechada.' : 'Tudo certo para sair: as luzes e a tela desligadas.';
  } else if (/cheguei|chegando|estou em casa/.test(t)) {
    acoes.push({ tipo: 'cena', valor: 'cheguei' }); fala = 'Pronto. O caminho está aceso.';
  } else if (/\bporta\b|\btranca|destranca/.test(t) && !casa.temPorta) {
    fala = 'A porta não entra nesta demonstração. Experimente a luz, a cortina, o ar da suíte ou uma cena.';
  } else if (/\bporta\b|\btranca|destranca/.test(t)) {
    const abre = /\b(abre|abrir|abra|destranca|destrancar|destranque)\b/.test(t); acoes.push({ tipo: 'porta', comodo: 'entrada', valor: abre ? 'abrir' : 'fechar' });
    fala = abre ? 'Abri a porta da entrada.' : 'Fechei a porta da entrada.';
  } else if (/\btv\b|televisao|televisor/.test(t)) {
    acoes.push({ tipo: 'tv', comodo: 'sala', valor: negar ? 'desligar' : 'ligar' }); fala = negar ? 'Tela da sala desligada.' : 'Tela da sala ligada.';
  } else if (/\bar\b|ar-condicionado|ar condicionado|temperatura|graus|calor|frio|clima/.test(t)) {
    const alvo = comodo || 'suite';
    if (alvo !== 'todos' && !casa.temAr(alvo)) fala = `${casa.nome(alvo)} não tem ar nesta demonstração. Experimente na suíte.`;
    else if (/\b(desliga|desligar)\b/.test(t)) fala = 'Nesta demonstração, eu só ajusto a temperatura da suíte, entre 18 e 28 °C.';
    else {
      const n = numero ? Number(numero) : (/calor/.test(t) ? 22 : /frio/.test(t) ? 25 : 23);
      if (n < 18 || n > 28) fala = 'Consigo deixar o ar entre 18 e 28 °C. Qual temperatura você prefere?';
      else { acoes.push({ tipo: 'clima', comodo: alvo, valor: n }); fala = `Ar da suíte em ${n} °C.`; }
    }
  } else if (/cortina|persiana|blackout/.test(t)) {
    const alvo = comodo || 'sala';
    const v = pct ? Math.min(100, Number(pct)) : /\b(fecha|fechar|feche|fechem)\b/.test(t) ? 0 : 100;
    if (alvo !== 'todos' && !casa.temCortina(alvo)) fala = `${casa.nome(alvo)} não tem cortina nesta demonstração. Experimente no living.`;
    else acoes.push({ tipo: 'cortina', comodo: alvo, valor: v });
    if (acoes.length) fala = v === 0 ? 'Fechei a cortina do living.' : v === 100 ? 'Abri a cortina do living.' : `Cortina do living ${v}% aberta.`;
  } else if (/musica|\btoca\b|tocar|\bsom\b|playlist|volume/.test(t)) {
    fala = 'O som não entra nesta demonstração. Experimente a luz, a cortina, o ar da suíte ou uma cena.';
  } else if (/apaga|desliga|acende|liga|luz|luzes|ilumina|diminui|aumenta|escurece|clareia/.test(t)) {
    const alvo = comodo || 'sala';
    const v = Math.min(100, /\b(apaga|apague|desliga|desligue)\b/.test(t) ? 0 : pct ? Number(pct) : /diminui|baixa|meia luz|escurece/.test(t) ? 30 : 100);
    acoes.push({ tipo: 'luz', comodo: alvo, valor: v });
    fala = v === 0 ? `Pronto, apaguei: ${nome(alvo)}.` : `Luz em ${v}%: ${nome(alvo)}.`;
  } else if (/quem|em casa|onde esta|onde estao|cade/.test(t)) {
    fala = 'Nesta demonstração, a casa é só sua: ninguém mais está aqui.';
  } else if (/status|resumo|como esta a casa|o que esta ligado|ligado agora/.test(t)) {
    fala = casa.retrato();
  } else if (/^(oi|ola|e ai|boa tarde|opa)\b/.test(t)) {
    fala = 'Olá. Posso cuidar das luzes, da cortina do living, do ar da suíte e das cenas. O que você quer na casa agora?';
  } else {
    fala = 'Ainda não entendi esse pedido. Experimente: "cinema", "boa noite", "apaga a sala", "abre a cortina" ou "ar em 22".';
  }
  const espera = casa.semEspera ? 0 : 450 + Math.min(700, fala.length * 6);
  return new Promise(resolve => setTimeout(() => resolve({ fala, acoes }), espera));
}
