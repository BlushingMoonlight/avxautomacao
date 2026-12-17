/* O mordomo da demonstração do app AVX (o Início, a seção "A casa viva"; DEC-239, docs/fluxo/inicio.md).
   Quem responde é a Maria, assistente da AVX, no papel de mordomo da casa de demonstração. Ela só muda a casa
   simulada da página; nada sai daqui para uma casa de verdade.

   Duas formas, com o mesmo contrato de resposta { conversa, fala, acoes[] }:
   - o intérprete local (hoje): entende pedidos simples, sem rede;
   - o workflow 98 da Maria, no modo "mordomo" (depois): liga quando ENDERECO deixar de ser vazio. O pedido é um POST
     com o cabeçalho x-avx-origem e o corpo { conversa?, mensagem, modo: "mordomo", contexto: { hora: "HH:MM",
     comodos: [{ id, luz, cortina, clima, musica }], cenas: [...] }, politica_versao }.
   Toda ação que volta, da IA ou do intérprete, passa pelo validarAcao do app (o vocabulário fechado) antes de mudar a
   casa. */

export const ENDERECO = '';                 // vazio = modo local; o endereço do workflow 98 entra por PR, quando ligar
export const ORIGEM = 'avx-site-2026';
export const POLITICA_VERSAO = '2026-12-v10';
const LIMITE = 500;                          // o tamanho máximo de uma mensagem

let conversa = null;                         // o número da conversa que o servidor devolver; só na memória da aba

export function contextoDaCasa(casa) {
  return {
    hora: casa.hora,
    comodos: casa.salas.map(s => ({ id: s.id, luz: s.luz, cortina: s.cortina, clima: s.clima, musica: s.musica })),
    cenas: casa.cenas
  };
}

export async function perguntarAoMordomo(texto, casa) {
  const mensagem = String(texto || '').slice(0, LIMITE);
  if (!ENDERECO) return { conversa: null, ...(await interpretarLocal(mensagem, casa)) };
  const r = await fetch(ENDERECO, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-avx-origem': ORIGEM },
    body: JSON.stringify({ ...(conversa ? { conversa } : {}), mensagem, modo: 'mordomo', contexto: contextoDaCasa(casa), politica_versao: POLITICA_VERSAO })
  });
  if (!r.ok) throw new Error('mordomo ' + r.status);
  const d = await r.json();
  if (d && d.conversa) conversa = d.conversa;
  return { conversa: d && d.conversa || null, fala: String(d && d.fala || ''), acoes: Array.isArray(d && d.acoes) ? d.acoes : [] };
}

/* ---------- O intérprete local (o do protótipo aprovado) ---------- */
const SINONIMOS = [
  ['sala de tv', 'tv'], ['sala de cinema', 'tv'], ['cinema da casa', 'tv'], ['\\btv\\b', 'tv'], ['televisao', 'tv'],
  ['quarto do theo', 'suite2'], ['suite do theo', 'suite2'], ['suite 2', 'suite2'], ['suite 3', 'suite3'], ['suite 4', 'suite4'], ['hospedes', 'suite3'],
  ['suite master', 'master'], ['nosso quarto', 'master'], ['quarto principal', 'master'], ['master', 'master'], ['closet', 'master'], ['banheira', 'master'], ['\\bquarto\\b', 'master'],
  ['lounge', 'lounge'], ['escritorio', 'lounge'], ['home office', 'lounge'], ['jogos', 'lounge'], ['\\bbar\\b', 'lounge'],
  ['sala de jantar', 'jantar'], ['jantar', 'jantar'], ['\\bmesa\\b', 'jantar'],
  ['cozinha', 'cozinha'], ['copa', 'cozinha'],
  ['sacada', 'sacada'], ['varanda', 'sacada'], ['piscina', 'sacada'], ['gourmet', 'sacada'], ['churrasqueira', 'sacada'],
  ['lavabo', 'lavabo'], ['\\bhall\\b', 'hall'], ['entrada', 'hall'], ['elevador', 'hall'], ['servico', 'servico'], ['lavanderia', 'servico'], ['dependencia', 'dependencia'],
  ['living', 'living'], ['\\bsala\\b', 'living'], ['estar', 'living'], ['lareira', 'living'],
  ['casa toda', 'todos'], ['casa inteira', 'todos'], ['\\btudo\\b', 'todos'], ['todas', 'todos'], ['todos', 'todos']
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

  if (/\b(robo|bot|ia|inteligencia artificial|humano|humana|pessoa de verdade|gente de verdade)\b|voce e real/.test(t)) {
    fala = 'Sou a Maria, assistente da AVX: uma IA. Nesta demonstração, cuido só desta casa simulada. Se quiser falar com a equipe da AVX, é pelo formulário do site.';
  } else if (/preco|valor|quanto custa|orcamento|comprar|contratar|instala|ter isso|na minha casa|no meu apartamento/.test(t)) {
    fala = 'Sobre o projeto da sua casa e os valores, quem cuida é a equipe da AVX. Pelo formulário do site, ela marca uma conversa sem compromisso.';
  } else if (/cinema|filme|assistir/.test(t)) {
    acoes.push({ tipo: 'cena', valor: 'cinema' }); fala = 'Sala de TV pronta para o filme: luz baixa, cortinas fechadas e ar em 22 °C.';
  } else if (/boa noite|dormir|deitar/.test(t)) {
    acoes.push({ tipo: 'cena', valor: 'boa-noite' }); fala = 'Boa noite. Apaguei as luzes, fechei as cortinas e deixei o ar dos quartos em 23 °C.';
  } else if (/bom dia|acordar|\bmanha\b/.test(t)) {
    acoes.push({ tipo: 'cena', valor: 'manha' }); fala = 'Bom dia. Abri as cortinas da frente e coloquei uma música leve na cozinha.';
  } else if (/saindo|vou sair|vamos sair|estamos indo|sair de casa/.test(t)) {
    acoes.push({ tipo: 'cena', valor: 'saindo' }); fala = 'Tudo certo para sair: luzes, ar e música desligados.';
  } else if (/lareira/.test(t)) {
    const ligar = !negar; acoes.push({ tipo: 'lareira', comodo: 'living', valor: ligar ? 'ligar' : 'desligar' });
    fala = ligar ? 'Lareira do living acesa.' : 'Lareira do living apagada.';
  } else if (/\bar\b|ar-condicionado|ar condicionado|temperatura|graus|calor|frio|clima/.test(t)) {
    const alvo = comodo || 'living';
    if (/\b(desliga|desligar)\b/.test(t)) { acoes.push({ tipo: 'clima', comodo: alvo, valor: 'desligar' }); fala = `Ar desligado: ${nome(alvo)}.`; }
    else {
      const n = numero ? Number(numero) : (/calor/.test(t) ? 22 : /frio/.test(t) ? 25 : 23);
      if (n < 17 || n > 28) fala = 'Consigo deixar o ar entre 17 e 28 °C. Qual temperatura você prefere?';
      else { acoes.push({ tipo: 'clima', comodo: alvo, valor: n }); fala = `Ar em ${n} °C: ${nome(alvo)}.`; }
    }
  } else if (/cortina|persiana|blackout/.test(t)) {
    const alvo = comodo || 'living';
    const v = Math.min(100, /meio|metade/.test(t) ? 50 : (pct ? Number(pct) : (/\b(fecha|fechar|fechem)\b/.test(t) ? 0 : 100)));
    acoes.push({ tipo: 'cortina', comodo: alvo, valor: v });
    fala = v === 0 ? `Fechando as cortinas: ${nome(alvo)}.` : v === 100 ? `Abrindo as cortinas: ${nome(alvo)}.` : `Cortinas em ${v}%: ${nome(alvo)}.`;
  } else if (/musica|toca|tocar|\bsom\b|playlist/.test(t)) {
    const alvo = comodo || 'living';
    if (alvo !== 'todos' && !casa.temSom(alvo)) fala = `${casa.nome(alvo)} não tem som nesta demonstração. Experimente no living, no lounge, na sala de TV, na suíte master, na sacada ou na cozinha.`;
    else if (negar) { acoes.push({ tipo: 'musica', comodo: alvo, valor: 'parar' }); fala = `Música parada: ${nome(alvo)}.`; }
    else { acoes.push({ tipo: 'musica', comodo: alvo, valor: 'tocar' }); fala = `Música tocando: ${nome(alvo)}.`; }
  } else if (/apaga|desliga|acende|liga|luz|luzes|ilumina|diminui|aumenta|escurece|clareia/.test(t)) {
    const alvo = comodo || 'living';
    const v = Math.min(100, /\b(apaga|apague|desliga|desligue)\b/.test(t) ? 0 : pct ? Number(pct) : /diminui|baixa|meia luz|escurece/.test(t) ? 30 : 100);
    acoes.push({ tipo: 'luz', comodo: alvo, valor: v });
    fala = v === 0 ? `Pronto, apaguei: ${nome(alvo)}.` : `Luz em ${v}%: ${nome(alvo)}.`;
  } else if (/quem|em casa|onde esta|onde estao|cade/.test(t)) {
    fala = casa.quemEstaEmCasa();
  } else if (/status|resumo|como esta a casa|o que esta ligado|ligado agora/.test(t)) {
    fala = casa.retrato();
  } else if (/^(oi|ola|e ai|boa tarde|opa)\b/.test(t)) {
    fala = 'Olá. Posso cuidar das luzes, das cortinas, do ar, da música e das cenas. O que você quer na casa agora?';
  } else {
    fala = 'Ainda não entendi esse pedido. Experimente: "cinema", "boa noite", "apaga a sala", "abre as cortinas" ou "temperatura 22".';
  }
  const espera = casa.semEspera ? 0 : 450 + Math.min(700, fala.length * 6);
  return new Promise(resolve => setTimeout(() => resolve({ fala, acoes }), espera));
}
