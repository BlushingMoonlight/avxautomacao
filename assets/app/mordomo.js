/* O mordomo da demonstração do app AVX (o Início, a seção "A casa viva"; DEC-239, DEC-242, docs/fluxo/inicio.md).
   Quem responde é a Maria, assistente da AVX, no papel de mordomo da casa de demonstração. Ela só muda a casa
   simulada da página; nada sai daqui para uma casa de verdade.

   Duas formas, com o mesmo contrato de resposta { fala, acoes[] }:
   - o workflow 98 da Maria, no modo "mordomo": o endereço, a origem e a versão da Política vêm de um lugar só, o
     assets/chat/chat.js (que os publica em window.avxMaria, congelados, antes de qualquer outra coisa). O pedido é um
     POST com o cabeçalho x-avx-origem e o corpo { conversa?, mensagem, modo: "mordomo", contexto: { hora: "HH:MM",
     comodos: [{ id, luz, cortina, clima, musica }], cenas: [...] }, politica_versao };
   - o intérprete local: entende pedidos simples, sem rede. Vale enquanto a Maria não diz que o mordomo está no ar (a
     pergunta do chat.js, DEC-251: só então o app mostra que quem responde é uma IA), com o endereço vazio, com a resposta "desligado" (pelo
     resto da aba), com o limite da conversa ou do dia (também pelo resto da aba), com erro, demora ou sem rede, sem a
     pessoa perceber a troca.
   Das ações que voltam do 98, só as da lista fechada que esta casa conhece seguem (traduzidas para o vocabulário do
   app); depois, toda ação passa ainda pelo validarAcao do app antes de mudar a casa. A fala entra só por textContent
   (no app). Uma conversa só (DEC-243): o mordomo e o chat do site usam a mesma conversa, guardada só nesta aba
   (sessionStorage) na chave do chat (avxChat): o id que o 98 devolveu vale para os dois e conta como 1 das conversas por
   endereço. Do mordomo, ali fica só se o 98 parou de responder ao modo mordomo. Nada vai ao Google Analytics. */

const LIMITE = 500;                          // o tamanho máximo de uma mensagem, como o workflow 98 aceita
const ESPERA = 15000;                        // depois disso, responde o intérprete local
const GUARDA = 'avxChat';                   // a mesma chave do assets/chat/chat.js: uma conversa só (DEC-243)
const TIPOS = ['luz', 'cortina', 'clima', 'musica', 'cena'];   // a lista fechada do 98 (trava 137 da Maria)
// Os códigos de 429 que valem pelo resto da conversa ou do dia: dali em diante, só o local nesta aba
const PARADO = ['conversa', 'pessoa', 'dia', 'verba'];

// O endereço do 98, a origem e a versão da Política: só do assets/chat/chat.js (um lugar só). Sem ele, o local.
function maria() {
  const m = typeof window !== 'undefined' && window.avxMaria;
  if (!m || typeof m.endereco !== 'string' || !m.endereco || !/^https:\/\//.test(m.endereco)) return null;
  return m;
}

// A conversa da aba, a mesma do chat: o id, o fim que o chat já viu e o "parado" do mordomo.
function guardado() {
  try { const e = JSON.parse(sessionStorage.getItem(GUARDA) || 'null'); if (e && typeof e === 'object' && !Array.isArray(e)) return e; } catch (e) {}
  return {};
}
function ler() {
  const g = guardado();
  const fim = typeof g.fim === 'string' && PARADO.includes(g.fim);
  // O "desligado" que o chat viu também vale aqui: o mordomo só liga com a conversa do site ligada.
  return { conversa: typeof g.conversa === 'string' ? g.conversa : '', noAr: g.noAr === true && g.mordomoNoAr === true, parado: !!g.mordomoParado || !!g.desligado || fim };
}
// Grava só o que é do mordomo, sem apagar o que o chat guardou (as mensagens, o fim, o "desligado" dele).
function gravar(e) {
  try {
    const g = guardado();
    if (e.conversa) g.conversa = e.conversa;
    if (!Array.isArray(g.msgs)) g.msgs = [];
    g.mordomoParado = !!e.parado;
    sessionStorage.setItem(GUARDA, JSON.stringify(g));
  } catch (x) {}
  window.dispatchEvent(new Event('avx-maria'));
}
// Se quem responde é a Maria, a IA: o app mostra o aviso ao lado do campo só com isto, e só com isto algo vai ao 98 (DEC-251).
export function mariaResponde() { const e = ler(); return !!maria() && e.noAr && !e.parado; }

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
async function perguntarAoServidor(m, mensagem, casa) {
  const e = ler();
  const corpo = { mensagem, modo: 'mordomo', contexto: contextoDaCasa(casa), politica_versao: m.politica };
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
  if (status !== 200 || typeof r.fala !== 'string' || !r.fala.trim()) return null;
  const acoes = (Array.isArray(r.acoes) ? r.acoes.slice(0, 10) : []).map(a => traduzirAcao(a, casa)).filter(Boolean);
  return { fala: r.fala.slice(0, 1000), acoes };
}

export async function perguntarAoMordomo(texto, casa) {
  const mensagem = String(texto || '').slice(0, LIMITE);
  const m = maria();
  if (m && mariaResponde()) { const r = await perguntarAoServidor(m, mensagem, casa); if (r) return r; }
  return interpretarLocal(mensagem, casa);
}

/* ---------- O intérprete local (o do protótipo aprovado) ---------- */
const SINONIMOS = [
  ['casa toda', 'todos'], ['casa inteira', 'todos'], ['\\btudo\\b', 'todos'], ['todas', 'todos'], ['todos', 'todos'],
  ['suite', 'suite'], ['quarto principal', 'suite'], ['nosso quarto', 'suite'], ['quarto', 'quarto'],
  ['cozinha', 'cozinha'], ['banheiro', 'banheiro'], ['varanda', 'varanda'], ['sacada', 'varanda'],
  ['\\bsala\\b', 'sala'], ['\\bestar\\b', 'sala'], ['jantar', 'sala'], ['\\bhall\\b', 'sala'], ['entrada', 'sala']
];
const normalizar = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
const acharComodo = t => { for (const [re, id] of SINONIMOS) if (new RegExp(re).test(t)) return id; return null; };

function interpretarLocal(texto, casa) {
  const t = normalizar(texto);
  const comodo = acharComodo(t);
  const acoes = []; let fala;
  const numero = (t.match(/(\d{1,3})/) || [])[1];
  const pct = (t.match(/(\d{1,3})\s*(%|por cento)/) || [])[1];
  const nome = id => id === 'todos' ? 'a casa toda' : casa.nome(id).toLowerCase();
  const negar = /\b(desliga|apaga|para|pare|pausa|fecha|tira)\b/.test(t);

  if (/@\S+\.\S|(\d[\s().+-]*){10,}/.test(t)) {
    // Um contato que a Maria não recebeu: a página não guarda nada, e o caminho é o formulário (a mesma frase do preço)
    fala = 'Sobre o projeto da sua casa e os valores, quem cuida é a equipe da AVX. Pelo formulário do site, ela marca uma conversa sem compromisso.';
  } else if (/\b(robo|bot|ia|inteligencia artificial|humano|humana|pessoa de verdade|gente de verdade)\b|voce e real/.test(t)) {
    fala = 'Sou a Maria, assistente da AVX: uma IA. Nesta demonstração, cuido só desta casa simulada. Se quiser falar com a equipe da AVX, é pelo formulário do site.';
  } else if (/preco|valor|quanto custa|orcamento|comprar|contratar|instala|ter isso|na minha casa|no meu apartamento/.test(t)) {
    fala = 'Sobre o projeto da sua casa e os valores, quem cuida é a equipe da AVX. Pelo formulário do site, ela marca uma conversa sem compromisso.';
  } else if (/cinema|filme|assistir/.test(t)) {
    acoes.push({ tipo: 'cena', valor: 'cinema' }); fala = 'Sala pronta para o filme: luz baixa, cortinas fechadas, TV ligada e ar em 22 °C.';
  } else if (/boa noite|dormir|deitar/.test(t)) {
    acoes.push({ tipo: 'cena', valor: 'boa-noite' }); fala = 'Boa noite. Fechei as cortinas, tranquei a porta e deixei só uma luz baixa na suíte, com o ar dos quartos em 23 °C.';
  } else if (/bom dia|acordar|\bmanha\b/.test(t)) {
    acoes.push({ tipo: 'cena', valor: 'manha' }); fala = 'Bom dia. Abri as cortinas e coloquei uma música leve na cozinha.';
  } else if (/saindo|vou sair|vamos sair|estamos indo|sair de casa/.test(t)) {
    acoes.push({ tipo: 'luz', comodo: 'todos', valor: 0 }, { tipo: 'clima', comodo: 'todos', valor: 'desligar' }, { tipo: 'musica', comodo: 'todos', valor: 'parar' }, { tipo: 'tv', comodo: 'sala', valor: 'desligar' }, { tipo: 'porta', comodo: 'sala', valor: 'fechar' });
    fala = 'Tudo certo para sair: luzes, ar, TV e música desligados, e a porta trancada.';
  } else if (/cheguei|chegando|estou em casa/.test(t)) {
    acoes.push({ tipo: 'cena', valor: 'cheguei' }); fala = 'Que bom que você chegou. Abri a porta, acendi a sala, a cozinha e a varanda e liguei o ar da sala.';
  } else if (/\bporta\b|\btranca|destranca/.test(t)) {
    const abre = /\b(abre|abrir|abra|destranca|destrancar|destranque)\b/.test(t); acoes.push({ tipo: 'porta', comodo: 'sala', valor: abre ? 'abrir' : 'fechar' });
    fala = abre ? 'Porta de entrada aberta.' : 'Porta de entrada trancada.';
  } else if (/\btv\b|televisao|televisor/.test(t)) {
    acoes.push({ tipo: 'tv', comodo: 'sala', valor: negar ? 'desligar' : 'ligar' }); fala = negar ? 'TV da sala desligada.' : 'TV da sala ligada.';
  } else if (/\bar\b|ar-condicionado|ar condicionado|temperatura|graus|calor|frio|clima/.test(t)) {
    const alvo = comodo || 'sala';
    if (alvo !== 'todos' && !casa.temAr(alvo)) fala = `${casa.nome(alvo)} não tem ar nesta demonstração. Experimente na sala, no quarto ou na suíte.`;
    else if (/\b(desliga|desligar)\b/.test(t)) { acoes.push({ tipo: 'clima', comodo: alvo, valor: 'desligar' }); fala = `Ar desligado: ${nome(alvo)}.`; }
    else {
      const n = numero ? Number(numero) : (/calor/.test(t) ? 22 : /frio/.test(t) ? 25 : 23);
      if (n < 17 || n > 28) fala = 'Consigo deixar o ar entre 17 e 28 °C. Qual temperatura você prefere?';
      else { acoes.push({ tipo: 'clima', comodo: alvo, valor: n }); fala = `Ar em ${n} °C: ${nome(alvo)}.`; }
    }
  } else if (/cortina|persiana|blackout/.test(t)) {
    const alvo = comodo || 'sala';
    const v = Math.min(100, /meio|metade/.test(t) ? 50 : (pct ? Number(pct) : (/\b(fecha|fechar|fechem)\b/.test(t) ? 0 : 100)));
    if (alvo !== 'todos' && !casa.temCortina(alvo)) fala = `${casa.nome(alvo)} não tem cortina nesta demonstração. Experimente na sala, no quarto ou na suíte.`;
    else acoes.push({ tipo: 'cortina', comodo: alvo, valor: v });
    if (acoes.length) fala = v === 0 ? `Fechando as cortinas: ${nome(alvo)}.` : v === 100 ? `Abrindo as cortinas: ${nome(alvo)}.` : `Cortinas em ${v}%: ${nome(alvo)}.`;
  } else if (/musica|toca|tocar|\bsom\b|playlist|volume/.test(t)) {
    const alvo = comodo || 'sala';
    // Só o número do volume, nunca o de um cômodo ("suite 2"; DEC-243): tira-o do texto e aceita o número logo
    // depois de "volume" ("volume 40", "volume em 40", "volume para 40"), depois do cômodo ("volume da sala em 40") ou com "%".
    const semComodo = t.replace(/\bsuite\s*\d+\b/g, ' ');
    const volume = (semComodo.match(/\bvolume\s+(?:(?:em|para|pra|no|na|a|de)\s+)?(\d{1,3})\b/) || [])[1]
      ?? (semComodo.match(/\bvolume\s+(?:d[ao]|n[ao])\s+(?:[a-z]+\s+){1,3}?(?:em|para|pra)\s+(\d{1,3})\b/) || [])[1]
      ?? (semComodo.match(/(\d{1,3})\s*(%|por cento)/) || [])[1];
    const subir = /aumenta|sobe|mais alto|\balto\b/.test(t), descer = /abaixa|diminui|\bbaixa\b|mais baixo|\bbaixo\b/.test(t);
    const parar = /\b(desliga|desligar|desligue|tira|tirar|zera|zerar)\b.*\b(volume|som|musica)\b/.test(t) || /\bsem som\b/.test(t) || (negar && !/\bvolume\b/.test(t));
    if (alvo !== 'todos' && !casa.temSom(alvo)) fala = `${casa.nome(alvo)} não tem som nesta demonstração. Experimente na sala, na cozinha, na suíte ou na varanda.`;
    else if (volume != null || ((subir || descer) && !parar)) {
      // O volume: o número pedido ou 20 a mais ou a menos que o de agora (30, se estiver parada), de 5 a 100.
      const agora = (casa.salas.find(s => s.id === (alvo === 'todos' ? 'sala' : alvo)) || {}).musica;
      const base = typeof agora === 'number' ? agora : 30;
      const v = volume != null ? Math.min(100, Number(volume)) : Math.max(5, Math.min(100, base + (subir ? 20 : -20)));
      if (v === 0) { acoes.push({ tipo: 'musica', comodo: alvo, valor: 'parar' }); fala = `Música parada: ${nome(alvo)}.`; }
      else { acoes.push({ tipo: 'musica', comodo: alvo, valor: v }); fala = `Música no volume ${v}: ${nome(alvo)}.`; }
    }
    else if (parar) { acoes.push({ tipo: 'musica', comodo: alvo, valor: 'parar' }); fala = `Música parada: ${nome(alvo)}.`; }
    else { acoes.push({ tipo: 'musica', comodo: alvo, valor: 'tocar' }); fala = `Música tocando: ${nome(alvo)}.`; }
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
    fala = 'Olá. Posso cuidar das luzes, das cortinas, do ar, da música e das cenas. O que você quer na casa agora?';
  } else {
    fala = 'Ainda não entendi esse pedido. Experimente: "cinema", "boa noite", "apaga a sala", "abre as cortinas" ou "ar em 22".';
  }
  const espera = casa.semEspera ? 0 : 450 + Math.min(700, fala.length * 6);
  return new Promise(resolve => setTimeout(() => resolve({ fala, acoes }), espera));
}
