/* O assistente da casa de demonstração (o Início, a aba Assistente do aplicativo; DEC-242, DEC-265, DEC-266, DEC-269,
   docs/fluxo/inicio.md). Ele se chama Mordomo ou Ava: a pessoa escolhe. É da casa da página, e não a assistente comercial da
   AVX, que atende no "Fale com a AVX" (assets/chat/). Só muda a casa simulada; nada sai daqui para uma casa de verdade.

   Duas formas, com o mesmo contrato de resposta { fala, acoes[] }:
   - o workflow 98, no modo "mordomo": o endereço, a origem e a versão da Política vêm de um lugar só, o
     assets/chat/chat.js (que os publica em window.avxMaria, congelados, antes de qualquer outra coisa). O pedido é um
     POST com o cabeçalho x-avx-origem e o corpo { conversa?, mensagem, modo: "mordomo", assistente: "mordomo" | "ava",
     contexto: { hora: "HH:MM", comodos: [{ id, luz, cortina, clima, musica }], cenas: [...] }, politica_versao };
   - o intérprete da página (entenderPedido): entende pedidos simples, sem rede; as frases que ele tem de acertar estão no
     scripts/mordomo_frases.mjs. Vale enquanto o servidor não diz que este modo está no ar (a
     pergunta do chat.js, DEC-251: só então o app mostra que quem responde é uma IA), com o endereço vazio, com a resposta
     "desligado" ou com o limite (pelo resto da aba), com erro, recusa, demora ou sem rede, sem a pessoa perceber a troca.
     Vale também se a fala do servidor vier com o nome da assistente comercial: na casa, ela não aparece.
   O 98 não conhece a porta, a tela, a internet nem uma lâmpada só: essa parte do pedido a página resolve, e o resto vai a ele
   (DEC-269); as duas respostas viram uma. Das ações que voltam do 98, só as da lista fechada que esta casa conhece seguem (traduzidas para o vocabulário do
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
  if ((a.tipo === 'cortina' && !casa.temCortina(comodo)) || (a.tipo === 'clima' && !casa.temAr(comodo)) || a.tipo === 'musica') return null;   // esta casa não tem
  if (a.tipo === 'luz' || a.tipo === 'cortina') { const n = inteiro(a.valor, 0, 100); return n == null ? null : { tipo: a.tipo, comodo, valor: n }; }
  if (a.tipo === 'clima') { const n = inteiro(a.valor, 18, 28); return n == null ? null : { tipo: 'clima', comodo, valor: n }; }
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
  // Desligar o ar e tocar música esta casa não faz: a fala dele diria que fez
  if (Array.isArray(r.acoes) && r.acoes.some(a => a && (a.tipo === 'musica' || (a.tipo === 'clima' && a.valor === 'desligado')))) return null;
  // Nenhuma das ações existe nesta casa: a fala diria que fez o que não aconteceu
  if (!acoes.length && Array.isArray(r.acoes) && r.acoes.length) return null;
  return { fala: r.fala.slice(0, 1000), acoes };
}

export async function perguntarAoMordomo(texto, casa, quem = 'mordomo') {
  const mensagem = String(texto || '').slice(0, LIMITE);
  const m = maria();
  if (m && servidorResponde()) {
    const daPagina = entenderPedido(mensagem, casa, quem), { minhas, resto } = separar(mensagem, casa);
    if (daPagina.duvida) return demorar(daPagina, casa);   // o "não" ou o "menos" que não deu para encaixar: ninguém mexe
    if (minhas && !resto) return demorar(minhas, casa);
    const r = await perguntarAoServidor(m, resto, casa, quem);
    if (r) {
      const acoes = [...(minhas?.acoes || []), ...r.acoes];
      // "Desliga tudo" leva a tela, que o servidor não conhece
      if (r.acoes.length && daPagina.acoes.some(a => a.tipo === 'tv') && !acoes.some(a => a.tipo === 'tv' || a.tipo === 'cena')) acoes.push(...daPagina.acoes.filter(a => a.tipo === 'tv'));
      // O que contradiz o que a pessoa disse não entra: responde a página, com a fala que combina com o que ela fez
      if (!combina(acoes, mensagem, casa)) return demorar(daPagina, casa);
      return { fala: minhas ? `${minhas.fala} ${r.fala}` : r.fala, acoes };
    }
  }
  return demorar(entenderPedido(mensagem, casa, quem), casa);
}
const demorar = (r, casa) => new Promise(ok => setTimeout(() => ok(r), casa.semEspera ? 0 : 450 + Math.min(700, r.fala.length * 6)));

/* ---------- O intérprete da página (DEC-269; só fala do que esta casa tem) ----------
   1. O texto vira partes, nas vírgulas e no "e"; a parte sem verbo segue a anterior ("apaga a sala e a cozinha").
   2. Pergunta responde o estado e nunca mexe. Negação ("não apague") também não mexe.
   3. O que sobra sem sentido não vira ação: ele diz que não entendeu, com exemplos.
   4. Na dúvida, não mexe e pergunta. Com "não", "sem", "menos" e parecidos, se sobra qualquer palavra que ele não encaixou, nada
      muda. E o que vem depois dessas palavras é conferido à parte, no texto (protegidos): se uma ação tocar nele, nada muda.
      Fazer menos é aceitável; fazer o contrário, nunca. */
const normalizar = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9%.@ -]/g, ' ').replace(/\s+/g, ' ').replace(/ por cento\b/g, '%').trim();
const p = (...x) => new RegExp(`\\b(?:${x.join('|')})\\b`);

// Os números por extenso (quem fala em vez de escrever), antes de separar no "e"
const DEZENAS = { vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90 };
const UNIDADES = { um: 1, uma: 1, dois: 2, duas: 2, 'três': 3, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9 };
const SOLTOS = { zero: 0, dez: 10, onze: 11, doze: 12, treze: 13, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, cem: 100 };
const emNumeros = t => t
  .replace(new RegExp(`\\b(${Object.keys(DEZENAS).join('|')})(?:\\s+e\\s+(${Object.keys(UNIDADES).join('|')})(?![\\wà-ú]))?(?![\\wà-ú])`, 'gi'), (_, d, u) => DEZENAS[d.toLowerCase()] + (u ? UNIDADES[u.toLowerCase()] : 0))
  .replace(new RegExp(`\\b(${Object.keys(SOLTOS).join('|')})(?![\\wà-ú])`, 'gi'), x => SOLTOS[x.toLowerCase()])
  .replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)\s*(?:°\s*c?|º\s*c?)(?![a-z])/gi, '$1 graus ');

// Um erro de digitação comum ("cosinha", "apga", "fexa"): só na palavra que ninguém aqui conhece, e a uma letra de distância
const CERTAS = ['apaga', 'apagar', 'acende', 'acender', 'desliga', 'desligar', 'fecha', 'fechar', 'cortina', 'cozinha', 'banheiro', 'varanda', 'entrada', 'suite', 'porta', 'living', 'internet', 'cinema', 'televisao', 'abajur', 'temperatura'];
const semAcento = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// Existem em português: não são erro de digitação ("sozinha" não é "cozinha")
const EXISTEM = new Set('sozinha sozinhas sozinho cozinho cozinhar vizinha flecha flechar fecho ficha fechas feixe banheira banheiras portal portais porto portar portao portos aporta estrada entrava entrado entradas suites paga pagar pagas apega apegar afaga afagar apagao ascende ascender acendo desligo desliza deslizar religa religar cortinas cortinha cantina varandas varada cinemas cinema internei interne temperaturas temperada abajures liga ligar'.split(' '));
const TROCAS = ['sz', 'sc', 'zc', 'mn', 'ei', 'ou', 'bv', 'gj', 'lu', 'lr'];
function perto(x, y) {
  if (Math.abs(x.length - y.length) > 1) return false;
  let i = 0; while (i < x.length && x[i] === y[i]) i++;
  if (x.length !== y.length) return x.length > y.length ? x.slice(i + 1) === y.slice(i) : x.slice(i) === y.slice(i + 1);
  return (x[i] === y[i + 1] && x[i + 1] === y[i] && x.slice(i + 2) === y.slice(i + 2)) || (y.length > 5 && x.slice(i + 1) === y.slice(i + 1) && TROCAS.some(t => t.includes(x[i]) && t.includes(y[i])));   // uma letra por outra, só as que se confundem
}
const corrigir = t => t.replace(/[a-zà-ú]{3,}/gi, x => {
  const n = semAcento(x); if (n === 'lus' || n === 'lux') return 'luz'; if (/^fex/.test(n)) return n.replace('x', 'ch'); if (n.length < 4 || EXISTEM.has(n) || conhece(n)) return x;
  return CERTAS.find(y => perto(n, y)) || x;
});

// Os verbos: o que mandam fazer, e as formas que só contam (o passado) ou descrevem (o particípio)
const VERBOS = [
  ['desliga', p('desl[ei]g(?:a|ar|ue|uem|o)', 'apag(?:a|ar|ue|uem|o)', 'desativ(?:a|ar|e)')],
  ['liga', p('lig(?:a|ar|ue|uem)', 'acend(?:e|er|a|am)', 'ativ(?:a|ar|e)', 'ilumin(?:a|ar|e)')],
  ['abre', p('abr(?:e|ir|a|am)', 'destranc(?:a|ar)', 'destranque', 'levant(?:a|ar|e)')],
  ['fecha', p('fech(?:a|ar|e|em)', 'tranc(?:a|ar)', 'tranque', 'encost(?:a|ar|e)')],
  ['baixa', p('a?baix(?:a|ar|e|em)', 'desc(?:e|er)', 'desca', 'diminu(?:i|ir|a)', 'reduz(?:ir|a)?', 'escurec(?:e|er)', 'escureca', 'esfri(?:a|ar|e)', 'refresc(?:a|ar)', 'gel(?:a|ar)', 'mais (?:frio|fria|fresco|gelado|fraco|fraca|baixo|baixa|escuro|escura)', 'menos (?:luz|forte|claro|clara|quente)')],
  ['sobe', p('sob(?:e|ir)', 'suba', 'aument(?:a|ar|e)', 'clare(?:ia|ar|ie)', 'esquent(?:a|ar|e)', 'aquec(?:e|er)', 'mais (?:quente|quentinho|forte|claro|clara|alto|alta|luz)', 'menos (?:frio|fria|gelado|escuro|escura)')],
  ['poe', p('deix(?:a|ar|e|o)', 'coloc(?:a|ar)', 'coloque', 'bot(?:a|ar|e)', 'poe', 'por', 'ponha', 'ajust(?:a|ar|e)', 'regul(?:a|ar|e)', 'mud(?:a|ar|e)', 'mant(?:em|enha)', 'quero', 'queria', 'prefiro')]
];
const PASSADO = p('(?:des)?lig(?:ou|uei|aram|ado ficou)', 'apag(?:ou|uei|aram)', 'acend(?:eu|i|eram)', 'abri(?:u|ram)', 'fech(?:ou|ei|aram)', 'tranc(?:ou|aram)', 'tranquei');
const PARTICIPIO = [['desliga', p('desligad[ao]s?', 'apagad[ao]s?')], ['liga', p('ligad[ao]s?', 'aces[ao]s?')], ['abre', p('abert[ao]s?', 'destrancad[ao]')], ['fecha', p('fechad[ao]s?', 'trancad[ao]')]];
const CONTA = p('esta', 'estao', 'ta', 'tao', 'ficou', 'ficaram', 'continua', 'continuam', 'segue', 'seguem');
const PERGUNTA = /^(?:e )?(?:me (?:fala|diz|diga|conta) )?(?:se |como|qual|quais|quanto|quanta|quantos|quantas|quem|onde|cade|o que|que horas|que luz|que luzes|que hora|sera|por que|porque|tem (?:alguma|algum|alguem|luz)|esta|estao|ta)\b/;
const PEDIDO_EDUCADO = /^(?:por favor )?(?:(?:voce|vc) )?(?:pode(?:ria)?|consegue|da (?:pra|para)|tem como|sera que (?:voce |vc )?(?:pode|consegue)|quer|vamos|bora|que tal)\b/;
const NEGA = p('nao', 'nada de', 'nunca', 'jamais', 'nem', 'sem (?=\\w+[aei]r\\b)', '^sem', 'mant(?:em|enha)(?!.*\\d)', 'para de', 'pare de', 'evit(?:a|ar|e)');
const DEPOIS = /\b(?:daqui a|amanha (?:cedo|as|de)|mais tarde|(?:as|ate as|depois das) \d{1,2}(?: ?h| horas?|\.\d\d)?\b(?! ?%| graus)|em \d+ (?:minutos?|horas?|segundos?)|todo dia|todos os dias|sempre que|toda vez|quando|caso|se (?:eu|a|o|chover|fizer|estiver))\b/;

// Os aparelhos. A ordem importa: a "luz da tela" é a tela, e "o som da TV" é o som
const APARELHOS = [
  ['som', p('musicas?', 'toca', 'tocar', 'toque', 'som', 'playlist', 'volume', 'radio', 'spotify')],
  ['porta', p('portas?', 'fechadura', '(?:des)?tranc(?:a|ar|ad[ao])', '(?:des)?tranque')],
  ['tela', p('telas?', 'tv', 'tevê', 'teve', 'televis(?:ao|or)', 'telao')],
  ['cortina', p('cortinas?', 'persianas?', 'blackout', 'blecaute')],
  ['internet', p('internet', 'wi-?fi', 'wi fi')],
  ['lampada', p('abajur(?:es)?', 'cabeceira', 'rodape', 'pendentes?', 'mesa(?: de jantar)?', 'luz do jantar', 'bancada', 'espelho', 'luz da noite', 'nicho')],
  ['luz', p('luz', 'luzes', 'lampadas?', 'iluminacao', 'sanca', 'lustre', 'brilho', 'claridade')],
  ['ar', p('ar', 'ar-condicionado', 'temperatura', 'graus', 'calor', 'frio', 'clima', 'climatizacao', 'esquent(?:a|ar|e)', 'aquec(?:e|er)', 'esfri(?:a|ar|e)', 'refresc(?:a|ar)', 'gel(?:a|ar)', 'mais (?:quente|quentinho|fresco|gelado)', 'menos (?:quente|gelado)')]
];
const LAMPADAS = [[/abajur|cabeceira/, 'suite', 'abajur', 'os abajures'], [/rodape/, 'suite', 'rodape', 'a luz do rodapé'], [/pendente/, 'cozinha', 'pend', 'os pendentes'], [/mesa|jantar/, 'cozinha', 'jantar', 'a luz da mesa de jantar'], [/bancada/, 'cozinha', 'bancada', 'a luz da bancada'], [/espelho/, 'banheiro', 'espelho', 'a luz do espelho'], [/luz da noite/, 'banheiro', 'noite', 'a luz da noite'], [/nicho/, 'central', 'nicho', 'a luz do nicho']];
const COMODOS = [['cozinha', 'sala de jantar', 'cozinha', 'copa', 'jantar'], ['suite', 'suite', 'quarto', 'dormitorio'], ['banheiro', 'banheiro', 'lavabo'], ['varanda', 'varanda', 'piscina', 'jardim', 'area externa', 'la fora', 'fachada'], ['entrada', 'hall', 'entrada', 'caminho'], ['sala', 'sala', 'salas', 'living', 'estar', 'cinema']].map(([id, ...x]) => [id, new RegExp(p(...x).source, 'g')]);
const TUDO = p('casa toda', 'casa inteira', 'toda a casa', 'tudo', 'todas', 'todos', 'luzes da casa', 'luz da casa');
const FORA = p('garagem', 'escritorio', 'closet', 'lavanderia', 'sotao', 'porao', 'churrasqueira', 'sauna', 'corredor', 'despensa', 'escada', 'edicula', 'portao');
const VAZIAS = new RegExp(p('por favor', 'por gentileza', 'pf', 'pfv', 'favor', 'mordomo', 'ava', 'ok', 'certo', 'entao', 'ai', 'la', 'aqui', 'agora', 'ja', 'so', 'pra', 'para', 'mim', 'gente', 'tambem', 'depois', 'um', 'uma', 'pouco', 'pouquinho', 'bem', 'eu', 'voce', 'vc', 'gostaria', 'de', 'da', 'do', 'das', 'dos', 'a', 'o', 'as', 'os', 'ao', 'na', 'no', 'nas', 'nos', 'em', 'com', 'ate', 'isso', 'esse', 'essa', 'este', 'esta', 'ali', 'minha', 'meu', 'nossa', 'casa', 'logo', 'rapido', 'novo', 'novamente', 'outra', 'vez', 'pode', 'poderia', 'consegue', 'dar', 'que', 'toda', 'todo', 'inteira', 'inteiro', 'ambiente', 'comodo', 'vai', 'vamos', 'bora', 'hey', 'ei', 'oi', 'ola', 'e', 'mas', 'por cento', '%', 'tal', 'tem', 'como', 'quer', 'vou', 'metade', 'pela', 'pelo', 'maximo', 'minimo', 'meia', 'total', 'totalmente', 'completamente', 'muito', 'demais', 'obrigad[ao]', 'valeu', 'principal', 'agradeco', 'brigad[ao]', 'mais', 'menos', 'nivel', 'qual', 'quais', 'quanto', 'quanta', 'quem', 'onde', 'sera', 'me fala', 'me diz').source, 'g');

const conhece = x => [...APARELHOS, ...VERBOS, ...PARTICIPIO, ...COMODOS, ['', PASSADO], ['', TUDO], ['', FORA], ['', VAZIAS]].some(([, re]) => x.replace(new RegExp(re.source, 'g'), '') === '');

const EXEMPLOS = 'Experimente: "apaga a sala e a cozinha", "luz da suíte em 40", "fecha a cortina", "abre a porta", "ar em 22" ou "vamos ver um filme".';
const PROJETO = 'Sobre o projeto da sua casa e os valores, quem cuida é a equipe da AVX. Pelo formulário do site, ela marca uma conversa sem compromisso.';
const CENAS_DITAS = [
  ['cinema', p('cinema', 'filmes?', 'assistir', 'series?', 'netflix', 'sessao'), () => 'Pronto. O living está em 35%, com a tela ligada e a cortina fechada.'],
  ['boa-noite', p('boa noite', 'dormir', 'deitar', 'pra cama', 'para a cama', 'modo noite'), () => 'Pronto. Ficou só a luz baixa da suíte.'],
  ['manha', p('bom dia', 'acordar', 'acordei', 'de manha', 'modo manha'), () => 'Bom dia. Acendi a cozinha, o banheiro e a luz baixa da suíte.'],
  ['saindo', p('saindo', 'vou sair', 'vamos sair', 'estamos indo', 'sair de casa', 'to indo'), casa => casa.temPorta ? 'Tudo certo para sair: as luzes e a tela desligadas, e a porta fechada.' : 'Tudo certo para sair: as luzes e a tela desligadas.'],
  ['cheguei', p('cheguei', 'chegamos', 'chegando', 'estou em casa'), () => 'Pronto. O caminho está aceso.']
];

// Uma parte do pedido: o que ela diz, sem decidir nada ainda
function lerParte(bruto, interroga, gentil) {
  const t = normalizar(bruto).replace(/\b(?:por favor|por gentileza|pfv?|favor|(?:muito )?(?:obrigad[ao]|brigad[ao])|valeu)\b/g, ' ').replace(/^(?!e ai)(.*)$/, x => x.replace(/\bai\b/g, ' ')).replace(/\s+/g, ' ').trim(), s = { bruto, t, interroga, comodos: [], aparelho: null, verbo: null };
  const educado = PEDIDO_EDUCADO.test(t) || (gentil && /\b\w+[aei]r\b/.test(t)); let resto = ` ${t} `; const tira = re => { resto = resto.replace(new RegExp(re.source, 'g'), ' '); };
  s.nega = NEGA.test(t);
  // O aparelho antes do verbo: "tranca" e "esquenta" são os dois
  for (const [nome, re] of APARELHOS) if (re.test(t)) { s.aparelho ??= nome; if (nome !== 'ar' || s.aparelho === 'ar') tira(re); }
  if (s.aparelho === 'lampada') s.lampada = LAMPADAS.find(x => x[0].test(t));
  for (const [nome, re] of VERBOS) if (re.test(t)) { if (!s.verbo || s.verbo === 'poe') { s.verbo = nome; s.palavra = re.exec(t)[0]; } tira(re); }
  for (const [nome, re] of PARTICIPIO) if (re.test(t)) { s.estado = nome; s.estadoDito = re.exec(t)[0]; tira(re); }
  // "Sala de jantar" é a cozinha, e não a sala: quem é achado antes sai do texto
  let busca = t; for (const [id, re] of COMODOS) if (busca.match(re)) { if (!(id === 'cozinha' && s.lampada?.[2] === 'jantar')) s.comodos.push(id); busca = busca.replace(re, ' '); tira(re); }
  if (TUDO.test(t)) { if (!s.comodos.length) s.comodos = ['todos']; s.tudo = /\btudo\b/.test(t); tira(TUDO); }
  const menosEste = /\b(?:menos|exceto|fora|tirando) (?:a |o |as |os )?(.+)$/.exec(t); if (menosEste && TUDO.test(t.slice(0, menosEste.index))) { s.menos = s.comodos.filter(c => c !== 'todos'); s.comodos = ['todos']; tira(/\b(?:menos|exceto|fora|tirando)\b/); }
  s.fora = (FORA.exec(t) || [])[0] || null;
  const n = /(?:^|[^\w.])(\d{1,4}(?:\.\d+)?)\s*(%|por cento|graus)?(?!\w)/.exec(t);
  if (n) { s.numero = Math.round(+n[1]); s.exato = /\b(?:em|para|pra|ate|a|com|de)\s*$/.test(t.slice(0, n.index + n[0].indexOf(n[1]))); resto = resto.replace(/\d+(?:\.\d+)?/g, ' '); }
  else if (/\bmetade\b|\bmeio aberta\b|\bmeia luz\b/.test(t)) { s.numero = 50; s.exato = true; }
  else if (/\bmaximo\b/.test(t)) { s.numero = 100; s.exato = true; } else if (/\bminimo\b/.test(t)) { s.numero = 5; s.exato = true; }
  s.pouco = /\bpouc|pouquinho\b/.test(t);
  // A cena só vale quando a parte não fala de um aparelho ("a cortina do cinema" é a cortina)
  if (!s.aparelho || (s.aparelho === 'tela' && !['liga', 'desliga'].includes(s.verbo))) for (const [id, re] of CENAS_DITAS) if (!s.cena && re.test(t)) s.cena = id;
  // "Sai do cinema", "acabou o filme": é o fim da cena, e não ela
  if (s.cena && /\b(?:sai|saia|sair|saindo|saimos|acab\w+|termin\w+|fim|encerr\w+|cancel\w+|chega)\b|^(?:para|pare|parar) (?:o|com|de)\b/.test(t) && s.cena !== 'saindo') { if (!s.nega) { s.verbo = 'desliga'; s.fim = true; } }
  // "Vou sair do quarto" não é sair de casa; "cheguei na cozinha" não é chegar em casa
  if (s.cena && s.cena !== 'cinema' && (s.comodos.some(c => c !== 'todos' && !(c === 'suite' && /noite|manha/.test(s.cena))) || FORA.test(t) || (/saindo|cheguei/.test(s.cena) && /\b(?:d[aeo]s?|n[ao]s?) (?!casa\b)\w/.test(t)))) s.cena = null;
  // "Menos 2 graus", "mais 10%"
  if (n && !s.verbo && /\b(?:menos|mais) \d/.test(t)) { s.verbo = s.palavra = /\bmenos \d/.test(t) ? 'baixa' : 'sobe'; s.exato = false; }
  if (s.cena) { tira(CENAS_DITAS.find(x => x[0] === s.cena)[1]); tira(/\b(?:estou|to|ver|hora|modo|cena|e[hn]? hora)\b/); }
  s.pergunta = !educado && (PERGUNTA.test(t) || PASSADO.test(t) || (!!s.estado && CONTA.test(t) && s.verbo !== 'poe') || interroga);
  // "Tá escuro", "tá claro demais", "tá frio": quem diz quer que mude
  const queixa = !interroga && !s.nega && !s.verbo && !s.cena && (CONTA.test(t) || /\b(?:muito|demais)\b/.test(t));
  const pede = !queixa ? null : /\bescur[oa]\b/.test(t) ? ['luz', 'liga', 'acende'] : /\bclar[oa]\b/.test(t) && /\b(?:muito|demais)\b/.test(t) ? ['luz', 'baixa', 'diminui'] : /\b(?:calor|quente|abafado)\b/.test(t) ? ['ar', 'baixa', 'esfria'] : /\b(?:frio|fria|gelad[ao])\b/.test(t) ? ['ar', 'sobe', 'esquenta'] : null;
  if (pede && (!s.aparelho || s.aparelho === pede[0])) { [s.aparelho, s.verbo, s.palavra] = pede; s.pergunta = false; s.queixa = true; resto = resto.replace(/\b(?:escur[oa]|clar[oa]|quente|abafado|fri[ao]|gelad[ao]|calor)\b/g, ' '); }
  if (interroga && !s.aparelho && /\b(?:escur|clar)[oa]\b/.test(t)) { s.aparelho = 'luz'; resto = resto.replace(/\b(?:escur|clar)[oa]\b/g, ' '); }
  // Dois aparelhos sem vírgula nem "e" ("apaga a luz a tv"): não dá para ter certeza
  s.duplo = APARELHOS.filter(([n, re]) => n !== 'ar' && n !== 'som' && new RegExp(`\\b(?:a|o|as|os) ${re.source}`).test(t)).length > 1 && !/\b(?:ver|assistir)\b/.test(t);
  s.depois = !s.pergunta && DEPOIS.test(t);
  tira(NEGA); tira(VAZIAS); tira(CONTA); s.sobra = resto.replace(/[^a-z@]+/g, ' ').trim();
  return s;
}

// "Apaga a sala acende a cozinha", sem vírgula: corta no segundo verbo, quando o primeiro já disse o que é
const MANDA = VERBOS.slice(0, 4).map(([n, re]) => [n, re.source]);
function cortar(parte) {
  const f = semAcento(parte.normalize('NFC')), achados = f.length !== parte.length ? [] : MANDA.flatMap(([n, re]) => [...f.matchAll(new RegExp(re, 'g'))].map(m => [m.index, n])).sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < achados.length; i++) {
    const meio = f.slice(achados[i - 1][0], achados[i][0]), nega = /\b(?:nao|nunca|sem)\s*$/.exec(meio), em = achados[i][0] - (nega ? nega[0].length : 0);
    if (APARELHOS.slice(0, 7).some(([, re]) => re.test(meio.replace(/^\w+/, ''))) || COMODOS.some(([, re]) => meio.match(re)) || TUDO.test(meio)) return [parte.slice(0, em), ...cortar(parte.slice(em))];
  }
  return [parte];
}
const MENOS = /^menos\b(?! \d)/;
// Todo jeito de deixar algo de fora vira ", menos X", no fim: "com exceção da cozinha, apaga tudo", "apaga tudo, só deixa a cozinha"
const QUANTIA = '(?!\\s+(?:\\d|luz(?!\\s+d)|clar|escur|quente|fri[ao]|gelad|fort|brilho|volume|calor))';
const FORTE = new RegExp(VERBOS.slice(0, 6).map(x => x[1].source).join('|'), 'g');
function porFora(frase) {
  let f = frase.replace(new RegExp(`[\\s,]*(?:\\bcom (?:a )?exce[cç][aã]o d[aeo]s?\\b|\\bexceto\\b|\\bsalvo\\b|\\btirando\\b|\\ba n[aã]o ser\\b|\\bmenos\\b${QUANTIA})`, 'gi'), ', menos');
  if (/\b(?:tudo|todas?|todos?|casa inteira|luzes)\b/i.test(f)) {
    f = f.replace(/(^|[^aá]\s+|,\s*)fora(?=\s+(?:a|o|as|os)\s)/gi, '$1, menos').replace(/[\s,]*\bsem\b(?:\s+(?:apagar|desligar|acender|ligar|fechar|abrir|mexer|tocar|incluir)\b)?(?:\s+em\b)?/gi, ', menos');
    if (!/\d/.test(f)) f = f.replace(/[\s,]*(?:\be\s+)?\b(?:(?:s[oó]|somente|apenas)\s+(?:deixa|deixe|deixar|n[aã]o\s+(?:apaga|apague|desliga|desligue|acende|acenda|mexe|mexa))|(?:deixa|deixe)\s+(?:s[oó]|somente|apenas)|mant[eé]m|mantenha)(?=\s)(?:\s+em\b)?/gi, ', menos');
  }
  const antes = /^[\s,]*menos\s/i.exec(f); if (!antes) return f;
  const v = semAcento(f).length === f.length && [...semAcento(f).matchAll(FORTE)][0]; if (!v) return f;
  return `${f.slice(v.index)}, menos ${f.slice(antes[0].length, v.index).replace(/[\s,]+(?:e\s*)?$/i, '')}`;
}

// O pedido inteiro em grupos: a parte sem verbo segue a anterior
export function lerPedido(texto) {
  const grupos = [];
  for (const [, frase, sinal] of corrigir(emNumeros(String(texto).normalize('NFC'))).matchAll(/([^.!?;\n]*(?:[.](?=\S)[^.!?;\n]*)*)([.!?;\n]*)/g)) {
    if (!frase.trim()) continue;
    const partes = porFora(frase).split(/\s*,\s*|\s+(?:e|mas|depois|ent[aã]o)\s+|\s+(?=nem\s)/i).flatMap(cortar).map(x => x.trim()).filter(Boolean), da = [];
    partes.forEach((bruto, i) => {
      const s = lerParte(bruto, /\?/.test(sinal) && i === partes.length - 1, PEDIDO_EDUCADO.test(normalizar(partes[0]))), a = da.at(-1);
      // "Apaga tudo, menos a cozinha e a tela", "apaga a sala, mas não a cozinha": o que fica de fora
      const coisa = s.comodos.length || s.aparelho, tira1 = MENOS.test(s.t) || (s.nega && a && !a.nega), segue = a?.excluindo && !s.nega;
      if (a && (a.verbo || a.estado) && !a.cena && coisa && (MENOS.test(s.t) || (!s.verbo && !s.estado)) && s.numero == null && (tira1 || segue)) {
        a.sobra = `${a.sobra} ${s.sobra}`.trim(); a.fora ||= s.fora;
        if (s.comodos[0] === 'todos') { a.comodos = ['todos']; a.bruto += ` ${bruto}`; return; }
        if (s.lampada) (a.menosLamp ||= []).push(s.lampada); else if (s.comodos.length && (!s.aparelho || s.aparelho === 'luz')) (a.menos ||= []).push(...s.comodos); else (a.menosAp ||= []).push(s.aparelho);
        if (!a.comodos.length && a.menos) a.comodos = ['todos'];
        a.excluindo = true; a.bruto += tira1 ? `, ${MENOS.test(s.t) ? '' : 'menos '}${bruto.replace(/^n[aã]o\s+/i, '')}` : ` e ${bruto}`; return;
      }
      if (a?.cena && coisa && MENOS.test(s.t)) s.nega = true;
      // "Não precisa apagar a luz e fechar a porta", "não quero que apague a luz e feche a porta": o "não" vale para os dois
      if (a?.nega && s.verbo && !s.nega && (/[aei]r$/.test(s.palavra) || /\bque\b/.test(a.t))) s.nega = s.semNega = true;
      // "Deixa a porta aberta e a luz apagada"
      if (a?.verbo === 'poe' && a.estado && s.estado && !s.verbo && !s.pergunta) { s.verbo = 'poe'; s.palavra = a.palavra; s.semVerbo = true; }
      const solta = !s.verbo && !s.estado && !s.cena && !PERGUNTA.test(s.t);
      if (!s.t) return;   // só "por favor", "obrigado"
      if (!s.sobra && !s.aparelho && !s.comodos.length && !s.verbo && !s.estado && !s.cena && s.numero == null && !s.fora && !s.pergunta) { if (a) a.bruto += `, ${bruto}`; else if (!s.nega) da.push({ ...s, vazia: true }); return; }
      if (a && !a.vazia && !a.cena && !a.sobra && solta && !s.sobra && !s.fora) {
        // "Apaga a tela, a sala e a varanda": a sala é a luz dela; "a cortina da sala e da suíte" é a cortina das duas
        const outraCoisa = !s.aparelho && s.comodos.length && a.aparelho && a.aparelho !== 'luz' && !/^d[ao]s?\b/.test(s.t); if (outraCoisa) { if (['abre', 'fecha'].includes(a.verbo)) s.duplo = true; else s.aparelho = 'luz'; }
        const mesmo = !s.aparelho || s.aparelho === a.aparelho || (s.aparelho === 'luz' && !a.aparelho);
        // "a sala e a cozinha em 40": o número vale para as duas; "a sala em 40 e a cozinha em 60": cada uma com o seu
        if (mesmo && !s.duplo && !s.lampada && !a.lampada && (s.comodos.length || s.numero != null) && !(s.numero != null && a.numero != null)) { a.comodos.push(...s.comodos.filter(c => !a.comodos.includes(c))); a.numero ??= s.numero; a.exato ||= s.exato; a.interroga ||= s.interroga; a.pergunta ||= s.pergunta; a.bruto += ` e ${bruto}`; return; }
        if (!s.aparelho) { s.aparelho = a.lampada ? 'luz' : a.aparelho; s.semAparelho = true; }
        if ((s.numero == null || a.verbo === 'poe') && a.verbo) { s.verbo = a.verbo; s.palavra = a.palavra; s.semVerbo = true; }
        if (s.numero == null && a.estado) { s.estado = a.estado; s.estadoDito = a.estadoDito; s.semEstado = true; }
        if (a.nega && !s.nega) s.nega = s.semNega = true; s.pergunta ||= a.pergunta;
      } else if (a && !s.aparelho && ['abre', 'fecha'].includes(s.verbo) && ['cortina', 'porta'].includes(a.aparelho) && !s.tudo) { s.aparelho = a.aparelho; s.semAparelho = true; }   // "...e abre a do cinema"
      // Sem dizer onde: o cômodo da parte anterior ("abre a porta e acende a luz" é a da entrada)
      if (a && !s.comodos.length && (s.aparelho === 'luz' || !s.aparelho)) s.herdado = a.comodos.find(c => c !== 'todos') || { porta: 'entrada', tela: 'sala', cortina: 'sala', ar: 'suite', lampada: a.lampada?.[1] === 'central' ? null : a.lampada?.[1] }[a.aparelho] || a.herdado;
      da.push(s);
    });
    // "Abre e fecha a porta", "a sala e a cozinha apagadas": o que falta na primeira está na seguinte
    for (let i = da.length - 2; i >= 0; i--) { const a = da[i], b = da[i + 1]; if (a.vazia || a.sobra || a.cena || a.nega) continue; if (a.verbo && !a.aparelho && !a.comodos.length && b.aparelho && !a.pergunta) { a.aparelho = b.aparelho; a.lampada = b.lampada; a.comodos = [...b.comodos]; a.semAparelho = true; } else if ((!a.verbo || (a.verbo === 'poe' && b.estado && !b.verbo)) && !a.estado && a.numero == null && !a.pergunta && (a.comodos.length || a.aparelho)) { if (!a.verbo) { a.semVerbo = !!b.verbo; a.palavra = b.palavra; } if (!b.verbo && a.verbo) { b.semVerbo = true; b.palavra = a.palavra; } a.verbo = b.verbo ||= a.verbo; a.semEstado = !!b.estado; a.estado = b.estado; a.estadoDito = b.estadoDito; a.semNumero = b.numero != null; a.semNega = b.nega && !a.nega; a.numero = b.numero; a.exato = b.exato; a.pergunta = b.pergunta; a.nega = b.nega; a.aparelho ||= b.aparelho; } }
    grupos.push(...da);
  }
  return grupos;
}

const DE = { sala: 'do living', cozinha: 'da cozinha', entrada: 'da entrada', suite: 'da suíte', banheiro: 'do banheiro', varanda: 'da varanda' };
const juntar = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
const SEM = { som: 'O som não entra nesta demonstração. Experimente a luz, a cortina, o ar da suíte ou uma cena.' };

// O que uma parte faz ou responde: { fala, acoes }, ou null quando não dá para ter certeza
function resolver(s, casa, quem) {
  const t = s.t, nome = id => id === 'todos' ? 'a casa toda' : casa.nome(id).toLowerCase(), so = (fala, ...acoes) => ({ fala, acoes });
  const luzDe = id => casa.salas.find(x => x.id === id)?.luz ?? 0, luzDita = id => luzDe(id) ? `está em ${luzDe(id)}%` : 'está apagada';
  const cortina = casa.salas.find(x => x.cortina != null)?.cortina ?? 0, ar = casa.salas.find(x => typeof x.clima === 'number')?.clima ?? 23;
  const diz = {
    porta: () => casa.temPorta ? `A porta da entrada está ${casa.porta ? 'aberta' : 'fechada'}.` : 'A porta não entra nesta demonstração. Experimente a luz, a cortina, o ar da suíte ou uma cena.',
    tela: () => `A tela do living está ${casa.tela ? 'ligada' : 'desligada'}.`, internet: () => casa.internet ? 'A internet da casa está conectada.' : 'A casa está sem internet, e tudo segue funcionando.',
    cortina: () => `A cortina do living está ${cortina === 0 ? 'fechada' : cortina === 100 ? 'aberta' : cortina + '% aberta'}.`, ar: () => `O ar da suíte está em ${ar} °C.`,
    lampada: () => { const v = casa.lampada(s.lampada[1], s.lampada[2]), varios = /^os /.test(s.lampada[3]); return `${s.lampada[3][0].toUpperCase()}${s.lampada[3].slice(1)} ${v ? `${varios ? 'estão' : 'está'} em ${v}%` : varios ? 'estão apagados' : 'está apagada'}.`; },
    luz: () => { const l = s.comodos.length ? s.comodos : [s.herdado || casa.aqui].filter(Boolean); return !l.length || l[0] === 'todos' || /\b(?:luzes|quais|que luz)\b/.test(t) && !s.comodos.length ? casa.retrato() : l.map(id => `A luz ${DE[id]} ${luzDita(id)}.`).join(' '); }
  };

  if (s.duplo) return null;
  // Pergunta de quem pensa em ter: o que a casa faz sozinha e pelo celular, sem prometer número nem recurso
  if (/\bsozinh[ao]s?\b|\bautomatic/.test(t) && (s.aparelho || s.verbo)) return ['luz', 'lampada', 'cortina', 'ar'].includes(s.aparelho) ? so('Sim: pelas cenas e pelos horários definidos no projeto da casa, sem ninguém tocar.') : null;
  if (/\b(?:pelo|no|do) (?:meu )?(?:celular|telefone|aplicativo|app)\b/.test(t) && (s.aparelho || s.verbo)) return so('Sim, pelo aplicativo da casa, como este que você está usando aqui.');
  /* A conversa: quem é, o preço, o que sabe fazer */
  if (/\bquem (?:e|eh) (?:voce|vc)\b|\bseu nome\b|\bvoce (?:e|eh) (?:um |uma )?(?:robo|bot|ia|humano|humana|pessoa|gente|real|de verdade)|inteligencia artificial|\bfalo com (?:um |uma )?(?:robo|pessoa|ia)|pessoa de verdade|gente de verdade/.test(t) || (/\b(?:robo|bot|ia|humano|humana)\b/.test(t) && !s.verbo))
    return so(`Sou ${quem === 'ava' ? 'a Ava, a' : 'o Mordomo, o'} assistente virtual desta casa: uma IA. Cuido só desta demonstração. Para falar com a equipe da AVX, use o formulário do site.`);
  if (/\bprecos?\b|\bvalor(?:es)?\b|quanto (?:custa|sai|fica|e|que custa)\b|orcamento|\bcomprar\b|\bcontratar\b|\binstala|\bter isso\b/.test(t) || (/\bn(?:a minha casa|o meu apartamento)\b/.test(t) && !s.verbo && !s.pergunta) || /\bfunciona na minha casa\b/.test(t)) return so(PROJETO);
  if (/\bo que (?:mais )?(?:voce|vc|da)?\b.*\b(?:faz|fazer|sabe|consegue|pode)\b|\bcomo (?:voce|vc|isso|isto) funciona\b|\bajuda\b|\bcomandos?\b/.test(t)) return so(`Cuido das luzes, da cortina e da tela do living, da porta da entrada, do ar da suíte, da internet e das cenas. ${EXEMPLOS}`);
  if (/\bque horas?\b/.test(t)) return so(`Nesta casa, agora são ${casa.hora.replace(':', 'h')}.`);
  if (/\bquem (?:esta|ta|chegou|tem)\b|\balguem (?:em casa|ai|aqui)\b|\btem alguem\b|\b(?:onde|cade) (?:esta|estao|ta)?\s*(?:o|a|os|as) (?!luz|porta|cortina|tela)/.test(t) && !s.aparelho) return so('Esta casa é só uma demonstração: não mora ninguém nela.');
  if (/\b(?:deixa|fica|continua) (?:tudo )?(?:como|assim)\b/.test(t)) return so('Certo, fica como está.');

  /* Pergunta: responde o estado, e nunca mexe */
  const estado = () => {
    if (/\bcomo (?:esta|ta|estao|ficou|anda) (?:a |tudo|as coisas)?\s*(?:minha |nossa )?(?:casa)?\b/.test(t) && !s.aparelho && (!s.comodos.length || s.comodos[0] === 'todos')) return so(casa.retrato());
    if (/\bstatus\b|\bresumo\b|o que (?:esta|ta) (?:ligado|aceso|aberto)|\bligado agora\b/.test(t) && !s.aparelho && !s.comodos.length) return so(casa.retrato());
    // "A fechadura funciona sem internet?" é sobre o produto, e não sobre como a casa está agora
    if (s.pergunta && s.sobra && !s.estado && !s.verbo && !PASSADO.test(t) && !CONTA.test(t) && !/\b(?:caiu|voltou|funcionando)\b/.test(t)) return null;
    if (s.aparelho === 'som') return so(SEM.som);
    if (s.fora) return so(`Isso não entra nesta demonstração: ${s.fora}. ${casa.retrato()}`);
    if (s.aparelho === 'ar' && s.comodos.length && !s.comodos.some(c => c === 'todos' || casa.temAr(c))) return so(`${casa.nome(s.comodos[0])} não tem ar nesta demonstração. ${diz.ar()}`);
    if (s.aparelho) return so(diz[s.aparelho]());
    if (s.comodos[0] === 'todos') return so(casa.retrato());
    if (s.comodos.length) return so(s.comodos.map(id => [`A luz ${DE[id]} ${luzDita(id)}.`, casa.temCortina(id) && diz.cortina(), casa.temCortina(id) && diz.tela(), casa.temAr(id) && diz.ar(), id === 'entrada' && casa.temPorta && diz.porta()].filter(Boolean).join(' ')).join(' '));
    return null;
  };
  if (s.pergunta) return estado();
  if (s.depois) return so('Nesta demonstração, eu faço na hora, sem agendar. É só pedir quando quiser.');
  if (s.nega) return s.sobra && !s.cena && !s.aparelho && !s.comodos.length && !s.verbo ? null : so('Certo, não mexo nisso.');

  /* As cenas */
  if (s.cena) {
    if (s.verbo === 'desliga' && s.cena === 'cinema') return so('Pronto, tela desligada e a luz do living acesa.', { tipo: 'tv', comodo: 'sala', valor: 'desligar' }, { tipo: 'luz', comodo: 'sala', valor: 100 });
    if (s.fim) return null;
    const fala = CENAS_DITAS.find(x => x[0] === s.cena)[2](casa);
    if (s.verbo && !['liga', 'poe'].includes(s.verbo)) return null;
    if (s.cena !== 'saindo') return so(fala, { tipo: 'cena', valor: s.cena });
    return so(fala, { tipo: 'luz', comodo: 'todos', valor: 0 }, { tipo: 'tv', comodo: 'sala', valor: 'desligar' }, ...(casa.temPorta ? [{ tipo: 'porta', comodo: 'entrada', valor: 'fechar' }] : []));
  }
  // "Deixa a luz acesa", "quero a porta fechada": o particípio é o que se pede. Sozinho ("luz apagada"), é conversa: diz o estado
  let v = s.verbo; if (s.estado) { if (v && v !== 'poe') return null; if (!v) return estado(); v = s.estado; }
  const n = s.numero, onde = s.comodos;
  if (s.fora && s.aparelho !== 'som') return so(`Isso não entra nesta demonstração: ${s.fora}. Os ambientes são o living, a cozinha, a entrada, a suíte, o banheiro e a varanda.`);
  if (/\b(?:ventilador|geladeira|fogao|forno|alarme|cameras?|aspirador|aquecedor|irrigacao|elevador|cafeteira|cafe|tomadas?|chuveiro|banheira|lareira|coifa|microondas|janelas?|computador|celular)\b/.test(t) && s.aparelho !== 'porta') return so(`Isso não entra nesta demonstração. ${EXEMPLOS}`);

  // O cômodo que esta casa não tem ("a luz do mezanino"): dizer, e não mexer em outro
  const achei = /\b(?:d[ao]s?|de|n[ao]s?) (?:(?:minha|meu|nossa) )?([a-z]{3,})/g, semLugar = s.sobra.split(' ');
  const perdido = (!onde.length || /\bquarto\b/.test(t)) && s.aparelho ? [...t.matchAll(achei)].map(x => x[1]).find(x => semLugar.includes(x) && !/^(?:hora|noite|jeito|modo|momento|vez|frente|teto|parede|canto|lado|instante)$/.test(x)) : !s.aparelho && !onde.length && ['liga', 'desliga'].includes(v) && semLugar.length === 1 && s.sobra.length > 3 && !/^(?:el[ae]s?|essa|esses?|aquel[ae]|aquilo|coisa|nada)$/.test(s.sobra) ? s.sobra : null;
  if (perdido) return so(`Não achei "${s.bruto.normalize('NFC').split(/[^\wÀ-ú]+/).find(x => semAcento(x) === perdido) || perdido}" nesta casa. Os ambientes são o living, a cozinha, a entrada, a suíte, o banheiro e a varanda.`);
  // De vários cômodos, os que não têm o aparelho: a fala diz
  const faltam = (oQue, tem) => onde.filter(c => c !== 'todos' && !tem(c)).map(c => ` ${casa.nome(c)} não tem ${oQue} nesta demonstração.`).join('');

  switch (s.aparelho) {
    case 'som': return so(SEM.som);
    case 'porta': {
      if (!casa.temPorta) return so(diz.porta());
      if (onde.length && !onde.every(c => ['entrada', 'sala', 'todos'].includes(c))) return so(`Nesta demonstração, só a porta da entrada abre e fecha. ${diz.porta()}`);
      if (v === 'abre') return so('Abri a porta da entrada.', { tipo: 'porta', comodo: 'entrada', valor: 'abrir' });
      if (v === 'fecha') return so('Fechei a porta da entrada.', { tipo: 'porta', comodo: 'entrada', valor: 'fechar' });
      return null;
    }
    case 'tela': {
      if (onde.length && !onde.some(c => c === 'sala' || c === 'todos')) return so(`${casa.nome(onde[0])} não tem tela nesta demonstração. ${diz.tela()}`);
      if (v === 'liga' || (v === 'poe' && !s.sobra && n == null)) return so('Tela da sala ligada.' + faltam('tela', c => c === 'sala'), { tipo: 'tv', comodo: 'sala', valor: 'ligar' });
      if (v === 'desliga') return so('Tela da sala desligada.' + faltam('tela', c => c === 'sala'), { tipo: 'tv', comodo: 'sala', valor: 'desligar' });
      return null;
    }
    case 'internet':
      if (v === 'desliga') return so('Desliguei a internet. A casa segue funcionando sem ela.', { tipo: 'internet', valor: 'desligar' });
      if (v === 'liga') return so('Internet conectada.', { tipo: 'internet', valor: 'ligar' });
      return null;
    case 'cortina': {
      if (onde.length && !onde.some(c => c === 'todos' || casa.temCortina(c))) return so(`${casa.nome(onde[0])} não tem cortina nesta demonstração. Experimente no living.`);
      if (n > 100) return so('A cortina vai de 0 a 100%. Em quanto você quer?');
      let x = n ?? null;
      if (v === 'desliga' || v === 'liga') return null;
      if (v === 'fecha' || v === 'baixa') x = n == null ? (s.pouco ? Math.max(0, cortina - 30) : 0) : s.exato ? n : 100 - n;
      else if (v === 'abre' || v === 'sobe') x = n ?? (s.pouco ? Math.min(100, cortina + 30) : 100);
      if (x == null) return null;
      return so((x === 0 ? 'Fechei a cortina do living.' : x === 100 ? 'Abri a cortina do living.' : `Cortina do living ${x}% aberta.`) + faltam('cortina', casa.temCortina), { tipo: 'cortina', comodo: 'sala', valor: x });
    }
    case 'ar': {
      if (onde.length && !onde.some(c => c === 'todos' || casa.temAr(c))) return so(`${casa.nome(onde[0])} não tem ar nesta demonstração. Experimente na suíte.`);
      if (v === 'desliga') return so('Nesta demonstração, eu só ajusto a temperatura da suíte, entre 18 e 28 °C.');
      const passo = s.exato || n == null || n > 9 ? null : n;
      let x = passo == null ? n ?? null : v === 'baixa' ? ar - passo : v === 'sobe' ? ar + passo : n;
      const preso = z => Math.max(18, Math.min(28, z));
      if (x == null) x = v === 'baixa' || /\bcalor\b/.test(t) ? preso(Math.min(22, ar - 1)) : v === 'sobe' || /\bfrio\b/.test(t) ? preso(Math.max(25, ar + 1)) : v === 'liga' ? ar : null;
      if (x == null) return null;
      if (x < 18 || x > 28) return so('Consigo deixar o ar entre 18 e 28 °C. Qual temperatura você prefere?');
      return so(`Ar da suíte em ${x} °C.` + faltam('ar', casa.temAr), { tipo: 'clima', comodo: 'suite', valor: x });
    }
  }

  /* A luz: dita, ou só o cômodo ("apaga a sala"), e então sem nenhuma palavra que ele não conheça */
  if (!s.aparelho && s.sobra) return null;
  if (!s.aparelho && ['abre', 'fecha'].includes(v)) {
    if (!s.tudo) return null;
    const abre = v === 'abre', fora = s.menosAp || []; if (fora.includes('porta')) return so(`${abre ? 'Abri' : 'Fechei'} a cortina do living.`, { tipo: 'cortina', comodo: 'sala', valor: abre ? 100 : 0 });
    if (fora.includes('cortina')) return casa.temPorta ? so(`${abre ? 'Abri' : 'Fechei'} a porta da entrada.`, { tipo: 'porta', comodo: 'entrada', valor: abre ? 'abrir' : 'fechar' }) : null;
    return so(casa.temPorta ? `${abre ? 'Abri' : 'Fechei'} a cortina do living e a porta da entrada.` : `${abre ? 'Abri' : 'Fechei'} a cortina do living.`, { tipo: 'cortina', comodo: 'sala', valor: abre ? 100 : 0 }, ...(casa.temPorta ? [{ tipo: 'porta', comodo: 'entrada', valor: abre ? 'abrir' : 'fechar' }] : []));
  }
  if (!s.aparelho && !onde.length && !(v === 'liga' || (v === 'desliga' && /\bapag/.test(t)))) return null;
  if (n > 100) return so('A luz vai de 0 a 100%. Em quanto você quer?');
  const quanto = de => {
    if (v === 'desliga' || (v === 'fecha' && n == null)) return 0;
    if (v === 'baixa') return n == null ? Math.min(de, Math.max(5, de - 30)) : s.exato ? n : Math.max(0, de - n);
    if (v === 'sobe') return n == null ? Math.min(100, de + 30) : s.exato ? n : Math.min(100, de + n);
    return n ?? (v === 'liga' || v === 'abre' ? 100 : null);
  };
  if (s.lampada) {
    const [, comodo, lampada, dita] = s.lampada; if (onde.some(c => c !== comodo && c !== 'todos')) return so(`${casa.nome(onde.find(c => c !== comodo))} não tem isso nesta demonstração. ${diz.lampada()}`);
    const x = quanto(casa.lampada(comodo, lampada)); if (x == null) return null;
    return so(x === 0 ? `Pronto, apaguei ${dita}.` : `Pronto, ${dita} em ${x}%.`, { tipo: 'luz', comodo, lampada, valor: x });
  }
  const todos = casa.salas.map(x => x.id), fora = s.menos || [], foraAp = s.menosAp || [], foraLamp = s.menosLamp || [];
  let alvos = onde.length ? onde : [s.herdado || casa.aqui || 'sala']; if (!onde.length && foraLamp.some(x => !alvos.includes(x[1]))) alvos = ['todos'];
  const aCasa = alvos.includes('todos'), tela = s.tudo && !s.aparelho && v === 'desliga' && casa.tela && !foraAp.includes('tela') && !fora.includes('sala') ? [{ tipo: 'tv', comodo: 'sala', valor: 'desligar' }] : [];   // "apaga tudo" leva a tela junto
  if (foraAp.includes('luz')) return tela.length ? so('Tela da sala desligada.', ...tela) : null;
  const ditos = [...fora.map(id => ({ sala: 'o living', cozinha: 'a cozinha', entrada: 'a entrada', suite: 'a suíte', banheiro: 'o banheiro', varanda: 'a varanda' })[id]), ...foraLamp.map(x => x[3]), ...(foraAp.includes('tela') ? ['a tela'] : [])], salvo = ditos.length ? `, menos ${juntar(ditos)}` : '';
  if (aCasa) alvos = fora.length || foraLamp.length || ['baixa', 'sobe'].includes(v) ? todos : ['todos'];
  alvos = alvos.filter(c => !fora.includes(c)); if (!alvos.length) return null;
  const vs = alvos.map(c => quanto(luzDe(c))); if (vs.some(x => x == null)) return null;
  // O cômodo com uma lâmpada de fora muda as outras, uma a uma
  const acoes = alvos.flatMap((comodo, i) => foraLamp.some(x => x[1] === comodo) ? LAMPADAS.filter(x => x[1] === comodo && !foraLamp.some(y => y[2] === x[2])).map(x => ({ tipo: 'luz', comodo, lampada: x[2], valor: vs[i] })) : [{ tipo: 'luz', comodo, valor: vs[i] }]);
  acoes.push(...tela); const quais = (aCasa ? 'a casa toda' : juntar(alvos.map(nome))) + salvo;
  if (vs.every(x => x === 0)) return so(`Pronto, apaguei: ${quais}.`, ...acoes);
  if (vs.every(x => x === vs[0])) return so(`Luz em ${vs[0]}%: ${quais}.`, ...acoes);
  return so(`Luz: ${juntar(alvos.map((c, i) => `${nome(c)} em ${vs[i]}%`))}${salvo}.`, ...acoes);
}

/* ---------- A conferência do "não" e do "menos", à parte da leitura das frases ---------- */
const DUVIDA = 'Não tenho certeza do que é para deixar como está, e por isso não mexi em nada. Diga de outro jeito, por exemplo: "apaga tudo, menos a cozinha".';
const FRASE_NEGA = new RegExp(`\\b(?:nao|nunca|jamais|nem|sem|menos${QUANTIA}|nada de|pare? de|evit\\w+|mant(?:em|enha))\\b`);
const emTexto = texto => String(texto).normalize('NFC').split(/[.!?;\n]+/).map(f => semAcento(porFora(corrigir(emNumeros(f))))).join('.');
const lampadasDe = c => { const l = LAMPADAS.filter(x => x[1] === c).map(x => x[2]); return l.length ? l : [null]; };
const COM_LUZ = ['sala', 'cozinha', 'entrada', 'suite', 'banheiro', 'varanda'], daLuz = c => lampadasDe(c).map(l => `luz:${c}:${l}`), TODAS_AS_LUZES = COM_LUZ.flatMap(daLuz);
const TODO_O_RESTO = ['cortina', 'tela', 'porta', 'clima', 'internet'];

// O que vem depois do "não", do "sem" e do "menos", até o próximo verbo que manda: nada disso pode mudar
function protegidos(texto) {
  const fica = new Set();
  for (const f of emTexto(texto).split('.')) for (const m of f.matchAll(new RegExp(FRASE_NEGA.source, 'g'))) {
    const de = m.index + m[0].length, verbos = [...f.matchAll(FORTE)].filter(v => v.index >= de); let fim = f.length;
    const manda = /^(?:menos|mant)/.test(m[0]); let i = 0;
    if (!manda && verbos[0] && !/,|\be\b/.test(f.slice(de, verbos[0].index))) { i = 1; while (verbos[i] && (/[aei]r$/.test(verbos[i][0]) || /\bque\b/.test(f.slice(de, verbos[i].index)))) i++; }
    if (verbos[i]) fim = verbos[i].index;
    let x = f.slice(de, fim); if (/^mant/.test(m[0]) && /\d/.test(x)) continue;
    const temLuz = /\b(?:luz|luzes|lampadas?)\b/.test(x), aparelhos = APARELHOS.filter(([n, re]) => !['som', 'luz', 'lampada'].includes(n) && re.test(x)).map(([n]) => n === 'ar' ? 'clima' : n), soltas = LAMPADAS.filter(l => l[0].test(x));
    const comodos = []; for (const [id, re] of COMODOS) { const ms = [...x.matchAll(re)]; if (!ms.length) continue; if (temLuz || !aparelhos.length || ms.some(k => !/\b[dn][ao]s? $/.test(x.slice(0, k.index)))) comodos.push(id); x = x.replace(re, ' '); }   // "a cortina da sala" é a cortina; "a tela e a varanda", a luz dela também
    aparelhos.forEach(a => fica.add(a)); soltas.forEach(l => fica.add(`luz:${l[1]}:${l[2]}`));
    if (/\b(?:nada|tudo|todas|todos|casa)\b/.test(x)) [...TODAS_AS_LUZES, ...TODO_O_RESTO].forEach(k => fica.add(k));
    else if (comodos.length && !(soltas.length && comodos.every(c => c === 'cozinha'))) comodos.forEach(c => { daLuz(c).forEach(k => fica.add(k)); if (c === 'sala' && !temLuz) fica.add('tela'); });
    else if (temLuz && !soltas.length) TODAS_AS_LUZES.forEach(k => fica.add(k));
  }
  return fica;
}
// O que as ações, juntas, mudam de verdade: devolver ao valor de agora não é mexer
function efeito(acoes, casa) {
  const muda = new Map(), por = (k, v, agora) => v === agora ? muda.delete(k) : muda.set(k, v), sala = id => casa.salas.find(x => x.id === id) || {};
  for (const a of acoes) {
    if (a.tipo === 'cena') { muda.set('cena', a.valor); [...TODAS_AS_LUZES, 'cortina', 'tela'].forEach(k => muda.set(k, 'cena')); }
    else if (a.tipo === 'luz') (a.lampada ? [[a.comodo, a.lampada]] : (a.comodo === 'todos' ? COM_LUZ : [a.comodo]).flatMap(c => lampadasDe(c).map(l => [c, l]))).forEach(([c, l]) => por(`luz:${c}:${l}`, a.valor, l ? casa.lampada(c, l) : sala(c).luz));
    else if (a.tipo === 'cortina') por('cortina', a.valor, sala('sala').cortina);
    else if (a.tipo === 'clima') por('clima', a.valor, sala('suite').clima);
    else if (a.tipo === 'tv') por('tela', a.valor === 'ligar', !!casa.tela);
    else if (a.tipo === 'porta') por('porta', a.valor === 'abrir', !!casa.porta);
    else if (a.tipo === 'internet') por('internet', a.valor === 'ligar', !!casa.internet);
  }
  return muda;
}
const toca = (acoes, fica, casa) => [...efeito(acoes, casa).keys()].some(k => fica.has(k));

const NAO_ENTENDI = `Não entendi esse pedido, e não mexi em nada. ${EXEMPLOS}`;
const temContato = t => /@\S+\.\S|(\d[\s().+-]*){10,}/.test(t);
// O pedido inteiro, sem rede: { fala, acoes }
export function entenderPedido(texto, casa, quem = 'mordomo') {
  // Um contato que o servidor não recebeu: a página não guarda nada, e o caminho é o formulário (a mesma frase do preço)
  if (temContato(String(texto))) return { fala: PROJETO, acoes: [] };
  let grupos = lerPedido(texto).filter(s => !s.vazia);
  if (!grupos.length) return { fala: /\b(?:obrigad|valeu)/.test(normalizar(String(texto))) ? 'Por nada. O que mais você quer na casa?' : /^(?:oi|ola|ei|hey|e ai|opa)\b/.test(normalizar(String(texto))) ? `Olá. ${EXEMPLOS}` : NAO_ENTENDI, acoes: [] };
  // "Boa noite, acende a sala": aqui é só o cumprimento; "apaga tudo, vou dormir" é a cena
  if (grupos.length > 1) grupos = grupos.filter((s, i) => !(i === 0 && /^(?:boa noite|bom dia)(?: mordomo| ava)?$/.test(s.t)));
  if (grupos.some(s => ['boa-noite', 'saindo'].includes(s.cena) && !s.pergunta && !s.nega)) grupos = grupos.filter(s => !(s.verbo === 'desliga' && s.comodos[0] === 'todos' && !s.nega && !s.pergunta));
  const falas = [], acoes = [], cenas = [], perdidas = [];
  for (const s of grupos) {
    if (/^(?:boa tarde|opa|e ai|tudo bem|oi|ola)(?: |$)/.test(s.t) && !s.verbo && !s.aparelho) { if (grupos.length === 1) falas.push(`Olá. ${EXEMPLOS}`); continue; }
    const r = resolver(s, casa, quem); if (!r) { perdidas.push(s.bruto.slice(0, 60)); continue; }
    if (!falas.includes(r.fala)) falas.push(r.fala); (s.cena ? cenas : acoes).push(...r.acoes);
  }
  // "Vamos ver um filme, mas não fecha a cortina": a cena vale, e o que a pessoa pediu para não mexer fica como estava
  const guardar = cenas.length ? grupos.filter(s => s.nega && !s.pergunta).flatMap(s => { const t = doQue(s); if (s.lampada) return [{ tipo: 'luz', comodo: s.lampada[1], lampada: s.lampada[2], valor: casa.lampada(s.lampada[1], s.lampada[2]) }];
    const tem = s.comodos.length && s.comodos[0] !== 'todos' ? s.comodos : casa.salas.map(x => x.id);
    return t === 'luz' ? casa.salas.filter(x => tem.includes(x.id)).flatMap(x => lampadasDe(x.id).map(l => l ? { tipo: 'luz', comodo: x.id, lampada: l, valor: casa.lampada(x.id, l) } : { tipo: 'luz', comodo: x.id, valor: x.luz })) : t === 'cortina' ? [{ tipo: 'cortina', comodo: 'sala', valor: casa.salas.find(x => x.cortina != null).cortina }] : t === 'tela' ? [{ tipo: 'tv', comodo: 'sala', valor: casa.tela ? 'ligar' : 'desligar' }] : t === 'porta' ? [{ tipo: 'porta', comodo: 'entrada', valor: casa.porta ? 'abrir' : 'fechar' }] : []; }) : [];
  const todas = [...cenas, ...guardar, ...acoes];
  // "Apaga tudo, a cozinha fica": com a casa toda em jogo, a parte que não se entendeu pode ser a exceção
  if (perdidas.length && todas.some(a => a.tipo === 'cena' || a.comodo === 'todos')) return { fala: DUVIDA, acoes: [], duvida: true };
  if (todas.length && FRASE_NEGA.test(emTexto(texto)) && (perdidas.length || grupos.some(s => !s.pergunta && (s.sobra || s.fora)) || toca(todas, protegidos(texto), casa))) return { fala: DUVIDA, acoes: [], duvida: true };
  if (guardar.length) return { fala: 'Pronto, a cena está ligada, sem mexer no que você pediu para deixar.', acoes: [...cenas, ...guardar, ...acoes] };
  if (!falas.length) return { fala: NAO_ENTENDI, acoes: [] };
  if (perdidas.length) falas.push(`Não entendi esta parte: "${perdidas.join('", "')}".`);
  // "certo": entendeu tudo, e a resposta do servidor tem de dar no mesmo (combina)
  return { fala: falas.join(' '), acoes: [...cenas, ...acoes], certo: !perdidas.length && !grupos.some(s => /\bajuda\b/.test(s.t)), exato: grupos.every(s => !['baixa', 'sobe', 'liga'].includes(s.verbo) || s.numero != null || s.aparelho === 'cortina') };   // a cena primeiro, para o que foi pedido à parte valer por cima
}

// De que tipo de ação uma parte fala
const doQue = s => ({ luz: 'luz', lampada: 'luz', cortina: 'cortina', ar: 'clima', tela: 'tela', porta: 'porta' })[s.aparelho] || (s.aparelho ? null : ['abre', 'fecha'].includes(s.verbo) ? 'cortina' : s.comodos.length || s.verbo ? 'luz' : null);

// As ações (as do 98 com as da página) combinam com o que a pessoa disse? O que ela negou ou deixou de fora não muda, pergunta não
// mexe, e a luz pedida sem dizer onde é a do cômodo em que ela está. Quando a página entendeu tudo, têm de dar no mesmo: o mesmo
// lugar, o mesmo sentido e o mesmo número. Se não dão, vale a página, que faz o que foi dito.
export function combina(acoes, mensagem, casa) {
  const daPagina = entenderPedido(mensagem, casa), partes = lerPedido(mensagem);
  if (acoes.length && (daPagina.duvida || toca(acoes, protegidos(mensagem), casa))) return false;
  if (daPagina.certo) {
    const x = efeito(acoes, casa), y = efeito(daPagina.acoes, casa);
    if (x.size !== y.size) return false;
    for (const [k, quer] of y) {
      const v = x.get(k); if (v === undefined) return false; if (v === quer) continue;
      if (daPagina.exato || typeof v !== 'number' || typeof quer !== 'number') return false;
      const [, c, l] = k.split(':'), agora = k === 'clima' ? casa.salas.find(z => z.id === 'suite').clima : k === 'cortina' ? casa.salas.find(z => z.id === 'sala').cortina : l !== 'null' ? casa.lampada(c, l) : casa.salas.find(z => z.id === c).luz;
      if (quer === 0 || Math.sign(v - agora) !== Math.sign(quer - agora)) return false;   // "acende", "baixa", "tá frio": o quanto é dele; o sentido, não
    }
    return true;
  }
  if (!acoes.length) return true;
  const ditas = partes.filter(s => !s.vazia), sim = ditas.filter(s => !s.nega && !s.pergunta), nao = ditas.filter(s => s.nega && !s.pergunta && (s.cena || doQue(s)));
  if (ditas.length && !sim.length && ditas.every(s => s.pergunta || nao.includes(s))) return false;
  const pedidos = sim.flatMap(s => s.comodos), alvo = s => s.comodos.length ? s.comodos : [s.herdado || casa.aqui || 'todos'];
  if (nao.length && acoes.some(a => a.tipo === 'cena')) return false;
  for (const a of acoes) {
    if (nao.some(s => doQue(s) === a.tipo && (a.tipo !== 'luz' || (s.comodos.length && s.comodos[0] !== 'todos' ? s.comodos.includes(a.comodo) : !pedidos.includes(a.comodo))))) return false;
    if (a.tipo === 'luz' && sim.some(s => s.menos?.includes(a.comodo) || s.menosAp?.includes('luz'))) return false;
    if (a.tipo === 'cortina' && sim.some(s => s.menosAp?.includes('cortina'))) return false;
  }
  // Só quando a página sabe do que cada parte fala ("deixa aconchegante" fica por conta dele)
  if (!sim.every(s => !s.cena && !(s.sobra && !s.aparelho) && doQue(s))) return true;
  const luzes = sim.filter(s => doQue(s) === 'luz').flatMap(alvo);
  return luzes.includes('todos') || acoes.every(a => a.tipo !== 'luz' || luzes.includes(a.comodo));
}

// O que o 98 não conhece (a porta, a tela, a internet, uma lâmpada só) a página resolve; o resto vai a ele, com as palavras da
// pessoa e o que a parte herdou da anterior: o verbo, o "não", o aparelho, o número
const DA_PAGINA = ['porta', 'tela', 'internet', 'lampada'];
const NOME = { cortina: 'a cortina', luz: 'a luz', ar: 'o ar' };
const porExtenso = s => (s.semNega || /^nem\s/i.test(s.bruto) ? 'não ' : '') + (s.semVerbo ? `${s.palavra} ` : '') + s.bruto.replace(/^nem\s+/i, '') + (s.semAparelho && NOME[s.aparelho] ? ` (${NOME[s.aparelho]})` : '') + (s.semEstado ? ` ${s.estadoDito}` : '') + (s.semNumero ? ` em ${s.numero}` : '') + (s.interroga ? '?' : '');
export function separar(mensagem, casa) {
  if (temContato(mensagem)) return { minhas: null, resto: mensagem };
  const falas = [], acoes = [], resto = [];
  for (const s of lerPedido(mensagem)) {
    const minha = !s.vazia && (s.cena ? s.fim : DA_PAGINA.includes(s.aparelho) || s.menosLamp || s.menosAp?.includes('tela')), r = minha && resolver(s, casa, 'mordomo');
    if (r && r.fala !== PROJETO) { if (!falas.includes(r.fala)) falas.push(r.fala); acoes.push(...r.acoes); } else if (!s.vazia) resto.push(porExtenso(s));
  }
  return falas.length ? { minhas: { fala: falas.join(' '), acoes }, resto: resto.join(', ') } : { minhas: null, resto: mensagem };
}
