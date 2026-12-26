// A tabela de frases do assistente da casa (DEC-269): o que o intérprete da página (assets/app/mordomo.js) tem de fazer com cada uma.
//   node scripts/mordomo_frases.mjs      (só Node, sem navegador; roda na "Conferir pull request")
// Cada linha: a frase, o que muda na casa ({} = nada muda) e o que a resposta precisa dizer. A casa de partida é a de "nova()", com
// a pessoa no living. Frase que ele entender errado entra aqui, com o certo. A tela é o scripts/mordomo_telas.mjs.
import { readFileSync } from 'node:fs';
const { entenderPedido, separar, contextoDaCasa } = await import('data:text/javascript;base64,' + readFileSync(new URL('../assets/app/mordomo.js', import.meta.url)).toString('base64'));

const NOMES = { sala: 'Living', cozinha: 'Cozinha', entrada: 'Entrada', suite: 'Suíte', banheiro: 'Banheiro', varanda: 'Varanda' };
const nova = () => ({ sala: 50, cozinha: 75, entrada: 85, suite: 85, banheiro: 0, varanda: 0, abajur: 85, cortina: 50, porta: 0, tela: 1, ar: 23, internet: 1, cena: '' });
const casa = (e, aqui = 'sala') => ({
  hora: '19:05', cenas: ['manha', 'cheguei', 'cinema', 'boa-noite'], semEspera: true, aqui, temPorta: true, porta: !!e.porta, tela: !!e.tela, internet: !!e.internet,
  salas: Object.keys(NOMES).map(id => ({ id, luz: e[id], ...(id === 'sala' ? { cortina: e.cortina } : {}), ...(id === 'suite' ? { clima: e.ar } : {}) })),
  nome: id => NOMES[id], temAr: id => id === 'suite', temCortina: id => id === 'sala', lampada: (c, l) => l in e ? e[l] : 0, retrato: () => 'RETRATO'
});
function aplicar(e, a) {
  if (a.tipo === 'cena') e.cena = a.valor;
  else if (a.tipo === 'luz' && a.lampada) e[a.lampada] = a.valor;
  else if (a.tipo === 'luz') (a.comodo === 'todos' ? Object.keys(NOMES) : [a.comodo]).forEach(c => { e[c] = a.valor; });
  else if (a.tipo === 'cortina') e.cortina = a.valor;
  else if (a.tipo === 'clima') e.ar = a.valor;
  else if (a.tipo === 'porta') e.porta = a.valor === 'abrir' ? 1 : 0;
  else if (a.tipo === 'tv') e.tela = a.valor === 'ligar' ? 1 : 0;
  else if (a.tipo === 'internet') e.internet = a.valor === 'ligar' ? 1 : 0;
  else throw new Error('ação desconhecida: ' + JSON.stringify(a));
}
const LUZ = v => Object.fromEntries(Object.keys(NOMES).map(c => [c, v])), NAO = /Não entendi/;

const FRASES = [
  // Os defeitos do pente fino de 26/12/2026
  ['Desliga a tela', { tela: 0 }, /Tela da sala desligada/], ['A porta está aberta?', {}, /porta da entrada está fechada/], ['Abaixa a cortina', { cortina: 0 }, /Fechei a cortina/],
  ['cortina em 30', { cortina: 30 }, /30% aberta/], ['Não apague a luz', {}, /não mexo/], ['Luz da sala em 40', { sala: 40 }, /40%: living/],
  ['Apaga a sala e a cozinha', { sala: 0, cozinha: 0 }, /living e cozinha/], ['Desliga a internet', { internet: 0 }, /internet/], ['Quem é você?', {}, /Sou o Mordomo.*uma IA/],
  ['abre a porta e acende a luz', { porta: 1, entrada: 100 }, /Abri a porta.*100%: entrada/], ['Vamos ver um filme', { cena: 'cinema' }, /tela ligada e a cortina fechada/],
  ['Como está a casa?', {}, /RETRATO/], ['Apaga a luz da suíte', { suite: 0 }, /apaguei: suíte/],
  // Luz
  ['apaga a luz', { sala: 0 }], ['acende a luz', { sala: 100 }], ['Apaga a luz', { suite: 0 }, null, 'suite'], ['acende a luz do banheiro', { banheiro: 100 }], ['desliga a sala', { sala: 0 }],
  ['liga a varanda', { varanda: 100 }], ['apaga tudo', { ...LUZ(0), tela: 0 }], ['apaga todas as luzes', LUZ(0)], ['acende a casa toda', LUZ(100)], ['apaga todas as luzes da cozinha', { cozinha: 0 }],
  ['apaga tudo menos a cozinha', { ...LUZ(0), cozinha: 75 }], ['apaga as luzes, menos a da cozinha', { ...LUZ(0), cozinha: 75 }], ['cozinha em 30%', { cozinha: 30 }], ['deixa a cozinha em 40 por cento', { cozinha: 40 }], ['coloca a luz da suíte em quarenta', { suite: 40 }],
  ['luz da sala em trinta e cinco por cento', { sala: 35 }], ['sala em 40 e cozinha em 60', { sala: 40, cozinha: 60 }], ['a sala e a cozinha em 20', { sala: 20, cozinha: 20 }], ['acende a sala, a cozinha e o banheiro', { sala: 100, cozinha: 100, banheiro: 100 }],
  ['apaga a sala e acende a varanda', { sala: 0, varanda: 100 }], ['apaga a luz da sala e acende a da varanda', { sala: 0, varanda: 100 }], ['diminui a luz da cozinha', { cozinha: 45 }], ['aumenta a luz', { sala: 80 }], ['aumenta a luz da sala para 70', { sala: 70 }],
  ['diminui a luz da sala em 60', { sala: 60 }], ['Abaixa a luz', { sala: 20 }], ['luz no máximo', { sala: 100 }], ['luz da sala pela metade', { sala: 50 }], ['deixa a luz do banheiro acesa', { banheiro: 100 }], ['quero a cozinha apagada', { cozinha: 0 }],
  ['deixa a sala e a cozinha apagadas', { sala: 0, cozinha: 0 }], ['Mordomo, apaga a luz da entrada, por favor', { entrada: 0 }], ['apaga a luz da sala de jantar', { cozinha: 0 }], ['acende os abajures', { abajur: 100 }], ['abajur em 20', { abajur: 20 }], ['apaga o quarto', { suite: 0 }],
  ['luz em 150', {}, /0 a 100/], ['apaga a luz da garagem', {}, /garagem/], ['pode apagar a luz?', { sala: 0 }], ['você consegue acender a luz do banheiro?', { banheiro: 100 }],
  // Cortina
  ['fecha a cortina', { cortina: 0 }], ['abre a cortina', { cortina: 100 }], ['sobe a cortina', { cortina: 100 }], ['desce a persiana', { cortina: 0 }], ['cortina em 30%', { cortina: 30 }], ['deixa a cortina em 70', { cortina: 70 }], ['abre a cortina até 40', { cortina: 40 }],
  ['fecha um pouco a cortina', { cortina: 20 }], ['cortina pela metade', { cortina: 50 }], ['cortina da suíte em 30', {}, /não tem cortina/], ['não feche a cortina', {}, /não mexo/], ['a cortina está fechada?', {}, /50% aberta/], ['fecha a cortina e a porta', { cortina: 0, porta: 0 }, /Fechei a cortina.*Fechei a porta/],
  ['fecha a cortina do cinema', { cortina: 0 }], ['deixa a cortina aberta', { cortina: 100 }], ['pode fechar a cortina?', { cortina: 0 }], ['pode abrir a porta e fechar a cortina?', { porta: 1, cortina: 0 }],
  // Porta
  ['abre a porta', { porta: 1 }], ['destranca a porta', { porta: 1 }], ['tranca a porta', { porta: 0 }, /Fechei a porta/], ['fecha a porta', { porta: 0 }, /Fechei a porta/], ['não abre a porta', {}, /não mexo/], ['a porta tá fechada', {}, /está fechada/], ['fechou a porta?', {}, /está fechada/],
  ['abre a porta do banheiro', {}, /só a porta da entrada/], ['Abre a porta, apaga a cozinha e fecha a cortina', { porta: 1, cozinha: 0, cortina: 0 }], ['como está a porta?', {}, /está fechada/], ['não abra a porta e apaga a luz da sala', { sala: 0 }, /não mexo.*apaguei/],
  // Tela, som e internet
  ['liga a TV', { tela: 1 }, /Tela da sala ligada/], ['desliga a televisão', { tela: 0 }], ['apaga a tela', { tela: 0 }], ['a tela está ligada?', {}, /está ligada/], ['desliga a TV e a luz', { tela: 0, sala: 0 }], ['não desliga a tela', {}, /não mexo/],
  ['toca uma música', {}, /som não entra/], ['aumenta o volume da TV', {}, /som não entra/], ['desliga o wi-fi', { internet: 0 }], ['a internet caiu?', {}, /conectada/], ['liga a internet', { internet: 1 }, /conectada/],
  // Ar
  ['ar em 22', { ar: 22 }], ['ar em vinte e um', { ar: 21 }], ['deixa a suíte em 20 graus', { ar: 20 }], ['liga o ar da sala', {}, /não tem ar/], ['ar em 12', {}, /entre 18 e 28/], ['estou com calor', { ar: 22 }], ['estou com frio', { ar: 25 }],
  ['aumenta a temperatura', { ar: 25 }], ['diminui 2 graus', { ar: 21 }], ['qual a temperatura da suíte?', {}, /23 °C/], ['desliga o ar', {}, /só ajusto/], ['ar em 21,5 graus', { ar: 22 }],
  // Cenas
  ['Apaga tudo, vou dormir', { cena: 'boa-noite' }, /só a luz baixa da suíte/], ['boa noite', { cena: 'boa-noite' }], ['bom dia', { cena: 'manha' }], ['cheguei', { cena: 'cheguei' }], ['cinema', { cena: 'cinema' }], ['quero assistir um filme', { cena: 'cinema' }],
  ['Vamos ver um filme?', { cena: 'cinema' }], ['estou saindo', { ...LUZ(0), tela: 0, porta: 0 }], ['boa noite, acende a luz da suíte', { suite: 100 }], ['cinema e abre a cortina', { cena: 'cinema', cortina: 100 }], ['não vou dormir', {}, /não mexo/],
  // Pergunta nunca mexe
  ['a luz da cozinha está acesa?', {}, /cozinha está em 75%/], ['quais luzes estão acesas?', {}, /RETRATO/], ['você apagou a luz?', {}, /living está em 50%/], ['apaga a luz?', {}, /living está em 50%/], ['como está a cozinha?', {}, /75%/], ['a sala está acesa', {}, /living está em 50%/],
  ['a porta está fechada e a luz da sala acesa?', {}, /porta.*fechada.*living/], ['quanto custa a automação?', {}, /formulário do site/], ['você é um robô?', {}, /uma IA/], ['o que você sabe fazer?', {}, /Cuido das luzes/], ['a fechadura funciona sem bateria?', {}, NAO], ['me fala como está o ar', {}, /23 °C/], ['tem alguém em casa?', {}, /só sua/], ['que horas são?', {}, /19h05/],
  // O que ele não entende, diz, e não mexe
  ['faz um bolo', {}, NAO], ['liga o ventilador da sala', {}, /não entra/], ['pinta a sala de azul', {}, NAO], ['abre a sala', {}, NAO], ['luz', {}, NAO], ['desliga', {}, NAO], ['asdf qwer', {}, NAO], ['acende o fogo na cozinha', {}, NAO], ['abre a porta e faz um bolo', { porta: 1 }, /Abri a porta.*Não entendi esta parte: "faz um bolo"/],
  ['apaga a luz daqui a 10 minutos', {}, /sem agendar/], ['acende a sala às 19 horas', {}, /sem agendar/], ['meu e-mail é pessoa.teste@exemplo.invalido', {}, /formulário do site/], ['obrigado', {}, /Por nada/], ['oi', {}, /Olá/], ['deixa como está', {}, /como está/]
];

let falhas = 0; const falha = m => { falhas++; console.log('✗ ' + m); };
for (const [frase, muda, diz, aqui] of FRASES) {
  const e = nova(), quer = { ...nova(), ...muda }, r = entenderPedido(frase, casa(e, aqui)); r.acoes.forEach(a => aplicar(e, a));
  const erros = Object.keys(quer).filter(k => e[k] !== quer[k]).map(k => `${k}: ${e[k]}, e era ${quer[k]}`);
  if (!Object.keys(muda).length && r.acoes.length) erros.push('mexeu na casa');
  if (diz && !diz.test(r.fala)) erros.push('a resposta não diz o esperado');
  if (erros.length) falha(`"${frase}": ${erros.join('; ')}  →  "${r.fala}"`);
}
if (new Set(FRASES.map(f => f[0] + f[3])).size !== FRASES.length) falha('frase repetida na tabela');

// O que o servidor não conhece fica na página, e o resto vai a ele sem perder nada (a porta, a tela, a internet, uma lâmpada só)
for (const [frase, resto, acoes] of [
  ['abre a porta e acende a luz', 'acende a luz', 1], ['abre a porta', '', 1], ['deixa a cozinha mais clara', 'deixa a cozinha mais clara', 0], ['desliga a tela e fecha a cortina', 'fecha a cortina', 1],
  ['a porta está aberta e a luz da sala acesa?', 'a luz da sala acesa?', 0], ['abre a porta, quanto custa o projeto?', 'quanto custa o projeto?', 1], ['não abre a porta', '', 0], ['a fechadura funciona sem bateria?', 'a fechadura funciona sem bateria?', 0], ['vamos ver um filme', 'vamos ver um filme', 0],
  ['abre a porta, meu e-mail é pessoa.teste@exemplo.invalido', 'abre a porta, meu e-mail é pessoa.teste@exemplo.invalido', 0], ['apaga a sala e a cozinha e tranca a porta', 'apaga a sala e a cozinha', 1]
]) { const r = separar(frase, casa(nova())); if (r.resto !== resto || (r.minhas?.acoes.length || 0) !== acoes) falha(`separar "${frase}": ao servidor foi "${r.resto}", e a página ficou com ${r.minhas?.acoes.length || 0} ação(ões)`); }
// O que a página sabe a mais (a porta, a tela, a internet) nunca vai no retrato: o servidor recusaria
if (JSON.stringify(contextoDaCasa(casa(nova()))) !== '{"hora":"19:05","comodos":[{"id":"sala","luz":50,"cortina":50},{"id":"cozinha","luz":75},{"id":"entrada","luz":85},{"id":"suite","luz":85,"clima":23},{"id":"banheiro","luz":0},{"id":"varanda","luz":0}],"cenas":["manha","cheguei","cinema","boa_noite"]}') falha('o retrato que vai ao servidor mudou de formato');

console.log(falhas ? `\n${falhas} falha(s) em ${FRASES.length} frases.` : `✓ ${FRASES.length} frases entendidas, e nada mexe por engano.`);
process.exit(falhas ? 1 : 0);
