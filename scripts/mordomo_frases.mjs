// A tabela de frases do assistente da casa (DEC-269): o que o intérprete da página (assets/app/mordomo.js) tem de fazer com cada uma.
//   node scripts/mordomo_frases.mjs      (só Node, sem navegador; roda na "Conferir pull request")
// Cada linha: a frase, o que muda na casa ({} = nada muda) e o que a resposta precisa dizer. A casa de partida é a de "nova()", com
// a pessoa no living. Frase que ele entender errado entra aqui, com o certo. A tela é o scripts/mordomo_telas.mjs.
import { readFileSync } from 'node:fs';
const { entenderPedido, separar, combina, traduzirAcao, contextoDaCasa } = await import('data:text/javascript;base64,' + readFileSync(new URL('../assets/app/mordomo.js', import.meta.url)).toString('base64'));

const NOMES = { sala: 'Living', cozinha: 'Cozinha', entrada: 'Entrada', suite: 'Suíte', banheiro: 'Banheiro', varanda: 'Varanda' };
const nova = () => ({ sala: 50, cozinha: 75, entrada: 85, suite: 85, banheiro: 0, varanda: 0, abajur: 85, rodape: 80, cortina: 50, porta: 0, tela: 1, ar: 23, internet: 1, cena: '' });
const casa = (e, aqui = 'sala') => ({
  hora: '19:05', cenas: ['manha', 'cheguei', 'cinema', 'boa-noite'], semEspera: true, aqui, temPorta: true, porta: !!e.porta, tela: !!e.tela, internet: !!e.internet,
  salas: Object.keys(NOMES).map(id => ({ id, luz: e[id], ...(id === 'sala' ? { cortina: e.cortina } : {}), ...(id === 'suite' ? { clima: e.ar } : {}) })),
  nome: id => NOMES[id], temAr: id => id === 'suite', temCortina: id => id === 'sala', lampada: (c, l) => e[l] ?? e[c] ?? 0, retrato: () => 'RETRATO'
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
const LUZ = v => Object.fromEntries(Object.keys(NOMES).map(c => [c, v])), NAO = /Não entendi/, DUVIDA = /Não tenho certeza do que é para deixar/;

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
  ['apaga tudo menos a cozinha', { ...LUZ(0), cozinha: 75, tela: 0 }], ['apaga as luzes, menos a da cozinha', { ...LUZ(0), cozinha: 75 }], ['cozinha em 30%', { cozinha: 30 }], ['deixa a cozinha em 40 por cento', { cozinha: 40 }], ['coloca a luz da suíte em quarenta', { suite: 40 }],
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
  ['a porta está fechada e a luz da sala acesa?', {}, /porta.*fechada.*living/], ['quanto custa a automação?', {}, /formulário do site/], ['você é um robô?', {}, /uma IA/], ['o que você sabe fazer?', {}, /Cuido das luzes/], ['a fechadura funciona sem bateria?', {}, NAO], ['me fala como está o ar', {}, /23 °C/], ['tem alguém em casa?', {}, /demonstração/], ['que horas são?', {}, /19h05/],
  // A revisão do PR 128: a negação e o "menos" valem para o que vem depois, e nada some calado
  ['Não abra a porta nem a cortina', {}, /^Certo, não mexo nisso\.$/], ['não apaga a sala nem a cozinha', {}, /^Certo, não mexo nisso\.$/], ['Desliga a TV e a luz', { tela: 0, sala: 0 }, null, 'cozinha'],
  ['não desliga a tv nem apaga a luz', {}, /^Certo, não mexo nisso\.$/], ['não precisa apagar a luz e fechar a porta', {}, /não mexo/], ['não quero que apague a luz e abra a porta', {}, /não mexo/], ['deixa a tela e a cozinha apagadas', { tela: 0, cozinha: 0 }], ['deixa a porta aberta e a luz apagada', { porta: 1, entrada: 0 }], ['fecha a cortina, a sala', { cortina: 0 }, NAO],
  ['pode apagar a luz da sala, por favor?', { sala: 0 }, /^Pronto, apaguei: living\.$/], ['apaga tudo fora a sala', { ...LUZ(0), sala: 50 }], ['paga a luz', {}, NAO], ['e aí', {}, /Olá/],
  ['desliga tudo menos a tela', LUZ(0), /menos a tela/], ['apaga tudo menos os abajures', { ...LUZ(0), suite: 85, rodape: 0, tela: 0 }, /menos os abajures/], ['apaga tudo, menos a cozinha e a tela', { ...LUZ(0), cozinha: 75 }], ['apaga tudo mas não a tela', LUZ(0)], ['desliga tudo menos a luz', { tela: 0 }],
  ['apaga as luzes menos os abajures', { rodape: 0 }, /suíte, menos os abajures/, 'suite'], ['apaga a sala mas não a cozinha', { sala: 0 }], ['fecha tudo menos a porta', { cortina: 0 }], ['apaga tudo menos a sala e abre a porta', { ...LUZ(0), sala: 50, porta: 1 }],
  ['apaga a tela, a sala e a varanda', { tela: 0, sala: 0, varanda: 0 }, /Tela.*living e varanda/], ['Desliga a tv e a cozinha', { tela: 0, cozinha: 0 }], ['apaga a sala, a tela e a cozinha', { sala: 0, tela: 0, cozinha: 0 }], ['desliga a tv da sala e da suíte', { tela: 0 }, /Suíte não tem tela/], ['fecha a cortina da sala e da cozinha', { cortina: 0 }, /Cozinha não tem cortina/],
  ['apaga a luz a tv', {}, NAO], ['apaga a sala acende a varanda', { sala: 0, varanda: 100 }], ['não abre a porta apaga a sala', { sala: 0 }],
  ['Sai do cinema', { tela: 0, sala: 100 }], ['sair do modo cinema', { tela: 0, sala: 100 }], ['acabou o filme', { tela: 0, sala: 100 }], ['cancela o boa noite', {}, NAO],
  ['vamos ver um filme mas não fecha a cortina', { cena: 'cinema' }, /sem mexer/], ['não desliga o ar', {}, /não mexo/],
  // Digitação, cortesia e queixa
  ['apaga a cosinha', { cozinha: 0 }], ['apga a luz', { sala: 0 }], ['fexa a cortina', { cortina: 0 }], ['abre a potra', { porta: 1 }], ['corta a luz', {}, NAO], ['acende a lus da varamda', { varanda: 100 }],
  ['apaga a luz aí', { sala: 0 }, /^Pronto, apaguei: living\.$/], ['apaga a luz, por favor', { sala: 0 }, /^Pronto, apaguei: living\.$/], ['fecha a cortina, obrigado', { cortina: 0 }, /^Fechei a cortina do living\.$/], ['por favor', {}, NAO],
  ['apaga a luz do mezanino', {}, /Não achei "mezanino"/], ['apaga o mezanino', {}, /Não achei "mezanino"/], ['acende a luz do quarto do bebê', {}, /Não achei "bebê"/],
  ['tá escuro', { suite: 100 }, null, 'suite'], ['a cozinha está escura', { cozinha: 100 }], ['tá claro demais', { sala: 20 }], ['tá escuro?', {}, /living está em 50%/], ['tá frio aqui', { ar: 25 }],
  // A segunda revisão: na dúvida, não mexe e pergunta
  ['A luz apaga sozinha?', {}, /^Sim: pelas cenas e pelos horários/], ['Apaga a luz sozinha', {}, /^Sim: pelas cenas/], ['quero que a luz apague sozinha', {}, /^Sim: pelas cenas/], ['dá pra apagar a luz pelo celular?', {}, /^Sim, pelo aplicativo da casa/],
  ['flecha a cortina', {}, NAO], ['apaga a luz da banheira', {}, /não entra|Não achei/], ['abre o portal', {}, NAO],
  ['Não sai do cinema', {}, /não mexo/], ['sem cinema', {}, /não mexo/], ['sem cinema hoje, apaga a cozinha', {}, DUVIDA],
  ...['menos a cozinha, apaga tudo', 'com exceção da cozinha, apaga tudo', 'apaga tudo só deixa a cozinha', 'apaga tudo sem apagar a cozinha', 'apaga tudo, exceto a cozinha', 'apaga tudo e mantém a cozinha', 'apaga tudo, só não apaga a cozinha', 'apaga tudo menos cozinha', 'mantém a cozinha acesa e apaga tudo'].map(f => [f, { ...LUZ(0), cozinha: 75, tela: 0 }, /menos a cozinha/]),
  ['menos a tela, desliga tudo', LUZ(0), /menos a tela/], ['apaga tudo menos cozinha e suíte', { ...LUZ(0), cozinha: 75, suite: 85, tela: 0 }], ['apaga tudo menos a garagem', {}, DUVIDA], ['apaga tudo menos o mezanino', {}, DUVIDA], ['não a cozinha, apaga tudo', {}, DUVIDA], ['não estou enxergando, acende a luz', {}, DUVIDA], ['apaga tudo menos a cozinha e o fogão', {}, DUVIDA],
  ['apaga tudo, a cozinha fica', {}, DUVIDA], ['poupe a cozinha e apaga tudo', {}, DUVIDA], ['apaga tudo, a cozinha não', { ...LUZ(0), cozinha: 75, tela: 0 }],
  ['mantém a luz acesa', {}, /não mexo/], ['vou sair do quarto', {}, NAO], ['vou sair do banho', {}, NAO], ['estou saindo do banheiro', {}, NAO], ['vou sair de casa', { ...LUZ(0), tela: 0, porta: 0 }], ['cheguei na cozinha', {}, NAO],
  ['menos 2 graus', { ar: 21 }], ['mais 2 graus', { ar: 25 }],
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
  ['Não abra a porta nem a cortina', 'não abra a cortina', 0], ['não fecha a porta, nem a cortina, nem apaga a sala', 'não fecha a cortina, não apaga a sala', 0], ['Desliga a TV e a luz', 'desliga a luz', 1], ['apaga a tela, a sala e a varanda', 'apaga a sala e a varanda', 1], ['Desliga a tv e a cozinha', 'desliga a cozinha', 1], ['desliga tudo menos a tela', '', 1],
  ['apaga tudo menos os abajures', '', 7], ['Sai do cinema', '', 2], ['abre a porta e a cortina em 40', 'a cortina em 40', 1], ['deixa a tela e a cozinha apagadas', 'deixa a cozinha apagadas', 1], ['a porta está aberta e a luz da sala acesa?', 'a luz da sala acesa?', 0], ['abre a porta, quanto custa o projeto?', 'quanto custa o projeto?', 1], ['não abre a porta', '', 0], ['a fechadura funciona sem bateria?', 'a fechadura funciona sem bateria?', 0], ['vamos ver um filme', 'vamos ver um filme', 0],
  ['abre a porta, meu e-mail é pessoa.teste@exemplo.invalido', 'abre a porta, meu e-mail é pessoa.teste@exemplo.invalido', 0], ['apaga a sala e a cozinha e tranca a porta', 'apaga a sala e a cozinha', 1]
]) { const r = separar(frase, casa(nova())); if (r.resto !== resto || (r.minhas?.acoes.length || 0) !== acoes) falha(`separar "${frase}": ao servidor foi "${r.resto}", e a página ficou com ${r.minhas?.acoes.length || 0} ação(ões)`); }
// O que volta do servidor: o que contradiz a pessoa não entra (a página responde no lugar)
const L = (comodo, valor = 0) => ({ tipo: 'luz', comodo, valor }), TUDO = [...Object.keys(NOMES).map(c => L(c)), { tipo: 'tv', comodo: 'sala', valor: 'desligar' }], AR = valor => ({ tipo: 'clima', comodo: 'suite', valor }), C = { tipo: 'cortina', comodo: 'sala', valor: 100 }, FILME = { tipo: 'cena', valor: 'cinema' };
for (const [frase, acoes, certo, aqui] of [
  ['Não abra a porta nem a cortina', [C], false], ['não apague a luz', [L('sala')], false], ['não apague a sala, apaga a cozinha', [L('cozinha')], true], ['não apague a sala, apaga a cozinha', [L('sala')], false], ['apaga tudo menos a cozinha', [L('sala'), L('cozinha')], false],
  ['apaga tudo menos a cozinha', TUDO.filter(a => a.comodo !== 'cozinha'), true], ['a luz da sala está acesa?', [L('sala')], false], ['apaga a luz', [L('sala')], false, 'suite'], ['apaga a luz', [L('suite')], true, 'suite'], ['apaga a luz da cozinha', [L('cozinha')], true, 'suite'], ['abre a porta e acende a luz', [L('entrada', 100), { tipo: 'porta', comodo: 'entrada', valor: 'abrir' }], true, 'suite'], ['abre a porta e acende a luz', [L('entrada', 100)], false, 'suite'],
  ['vamos ver um filme', [FILME], true], ['vamos ver um filme mas não fecha a cortina', [FILME], false], ['deixa a casa aconchegante', [L('sala', 40), L('cozinha', 30)], true], ['apaga tudo', TUDO, true], ['apaga tudo', [L('sala')], false],
  // Entendeu o verbo ou o número: o mesmo sentido e o mesmo número
  ['fecha a cortina', [{ ...C, valor: 100 }], false], ['fecha a cortina', [{ ...C, valor: 0 }], true], ['apaga a cozinha', [L('cozinha', 100)], false], ['tá frio', [AR(20)], false], ['tá frio', [AR(26)], true], ['ar em 22', [AR(26)], false], ['ar em 22', [AR(22)], true],
  ['sai do cinema', [FILME], false], ['vamos ver um filme', [{ tipo: 'cena', valor: 'manha' }], false], ['acende a cozinha', [L('cozinha', 0)], false], ['acende o banheiro', [L('banheiro', 70)], true], ['fecha a cortina', [], false], ['menos 2 graus', [AR(25)], false], ['A luz apaga sozinha?', [L('sala')], false], ['luz da sala em 40', [L('sala', 60)], false]
]) if (combina(acoes, frase, casa(nova(), aqui)) !== certo) falha(`combina "${frase}" com ${JSON.stringify(acoes)}: era ${certo}`);
if (traduzirAcao({ tipo: 'clima', comodo: 'suite', valor: 'desligado' }, casa(nova()))) falha('o ar "desligado" do servidor virou ação, e esta casa não desliga o ar');
// A propriedade: o que a pessoa negou ou deixou de fora NUNCA muda, em qualquer ordem, com e sem artigo. Aqui a casa tem cada lâmpada.
const LAMP = { sala: ['sala'], cozinha: ['pend', 'jantar', 'bancada'], entrada: ['entrada'], suite: ['abajur', 'rodape'], banheiro: ['espelho', 'noite'], varanda: ['varanda'] };
const inteira = () => ({ sala: 50, pend: 75, jantar: 40, bancada: 60, entrada: 85, abajur: 85, rodape: 80, espelho: 30, noite: 20, varanda: 45, nicho: 50, cortina: 50, tela: 1, porta: 1, ar: 23, internet: 1 });
const vista = (e, aqui) => ({ ...casa({ ...e, ...Object.fromEntries(Object.entries(LAMP).map(([c, l]) => [c, Math.max(...l.map(x => e[x]))])) }, aqui), lampada: (c, l) => e[l] });
function mexer(e, a) {
  if (a.tipo === 'cena') { Object.values(LAMP).flat().forEach(l => { e[l] = 1; }); e.cortina = 1; e.tela = 2; }
  else if (a.tipo === 'luz' && !a.lampada) (a.comodo === 'todos' ? Object.keys(LAMP) : [a.comodo]).forEach(c => LAMP[c].forEach(l => { e[l] = a.valor; }));
  else aplicar(e, a);
}
const ALVOS = [['o', 'living', ['sala']], ['a', 'sala', ['sala']], ['a', 'cozinha', LAMP.cozinha], ['a', 'entrada', LAMP.entrada], ['a', 'suíte', LAMP.suite], ['o', 'banheiro', LAMP.banheiro], ['a', 'varanda', LAMP.varanda], ['a', 'tela', ['tela']], ['a', 'cortina', ['cortina']], ['a', 'porta', ['porta']], ['a', 'internet', ['internet']], ['o', 'ar', ['ar']],
  ['os', 'abajures', ['abajur']], ['o', 'rodapé', ['rodape']], ['os', 'pendentes', ['pend']], ['a', 'bancada', ['bancada']], ['o', 'espelho', ['espelho']], ['o', 'nicho', ['nicho']], ['a', 'luz da cozinha', LAMP.cozinha], ['a', 'luz da sala', ['sala']], ['a', 'cozinha e a suíte', [...LAMP.cozinha, ...LAMP.suite]], ['a', 'tela e a varanda', ['tela', 'varanda']]];
const DE = { a: 'da', o: 'do', os: 'dos' }, NEGAM = [(g, x) => `não ${g}${x}`, (g, x) => `sem ${g}${x}`, (g, x) => `menos ${g}${x}`, (g, x) => `exceto ${g}${x}`, (g, x, o) => `com exceção ${g ? DE[o] : 'de'} ${x}`];
const BASES = ['apaga tudo', 'desliga tudo', 'acende tudo', 'abre tudo', 'fecha tudo', 'apaga todas as luzes', 'apaga a luz', 'luz em 30', 'desliga a tela', 'fecha a cortina', 'fecha a porta', 'ar em 20', 'desliga a internet', 'vamos ver um filme', 'estou saindo'];
const INFINITIVOS = ['apagar', 'desligar', 'acender', 'abrir', 'fechar', 'mexer em'], IMPERATIVOS = ['apaga', 'desliga', 'acende', 'abre', 'fecha', 'baixa', 'aumenta'];
let combinacoes = 0, agiu = 0; const quebras = [];
function propriedade(frase, fica, aqui) {
  combinacoes++; const antes = inteira(), e = inteira(), c = vista(inteira(), aqui), r = entenderPedido(frase, c); r.acoes.forEach(a => mexer(e, a)); if (r.acoes.length) agiu++;
  const mudou = fica.filter(k => e[k] !== antes[k]); if (mudou.length) quebras.push(`"${frase}" mudou ${mudou.join(', ')} → "${r.fala}"`);
  // O mesmo com a parte da página, e com um servidor que faz justamente o que não devia
  const s = separar(frase, c), f = inteira(); (s.minhas?.acoes || []).forEach(a => mexer(f, a)); if (!r.duvida && fica.some(k => f[k] !== antes[k])) { const g = inteira(); if (combina(s.minhas.acoes, frase, c)) { s.minhas.acoes.forEach(a => mexer(g, a)); if (fica.some(k => g[k] !== antes[k])) quebras.push(`separar "${frase}"`); } }
  const DELE = { sala: [L('sala')], pend: [L('cozinha')], abajur: [L('suite')], rodape: [L('suite')], bancada: [L('cozinha')], entrada: [L('entrada')], espelho: [L('banheiro')], varanda: [L('varanda')], cortina: [{ ...C, valor: 0 }], ar: [AR(19)] }[fica[0]];
  if (DELE && combina(DELE, frase, c)) quebras.push(`combina "${frase}" com ${JSON.stringify(DELE)}`);
  if (['sala', 'cortina', 'tela', 'pend', 'abajur'].includes(fica[0]) && combina([FILME], frase, c)) quebras.push(`combina "${frase}" com a cena`);
}
for (const [o, x, fica] of ALVOS) for (const g of [o + ' ', '']) {
  for (const b of BASES) for (const nega of NEGAM) for (const v of [', ', ' ']) for (const f of [`${nega(g, x, o)}${v}${b}`, `${b}${v}${nega(g, x, o)}`]) propriedade(f, fica, 'cozinha');
  for (const b of BASES) for (const v of INFINITIVOS) for (const f of [`${b} sem ${v} ${g}${x}`, `sem ${v} ${g}${x}, ${b}`]) propriedade(f, fica, 'suite');
  for (const v of IMPERATIVOS) for (const b of ['', ...BASES]) for (const f of b ? [`não ${v} ${g}${x}, ${b}`, `não ${v} ${g}${x} e ${b}`, `${b}, mas não ${v} ${g}${x}`, `${b} e não ${v} ${g}${x}`] : [`não ${v} ${g}${x}`, `nunca ${v} ${g}${x}`]) propriedade(f, fica, 'sala');
}
if (quebras.length) falha(`a propriedade quebrou em ${quebras.length} de ${combinacoes}:\n    ${quebras.slice(0, 25).join('\n    ')}`);
if (agiu < combinacoes / 5) falha(`a propriedade só vale se ele também age: agiu em ${agiu} de ${combinacoes}`);
// O que a página sabe a mais (a porta, a tela, a internet) nunca vai no retrato: o servidor recusaria
if (JSON.stringify(contextoDaCasa(casa(nova()))) !== '{"hora":"19:05","comodos":[{"id":"sala","luz":50,"cortina":50},{"id":"cozinha","luz":75},{"id":"entrada","luz":85},{"id":"suite","luz":85,"clima":23},{"id":"banheiro","luz":0},{"id":"varanda","luz":0}],"cenas":["manha","cheguei","cinema","boa_noite"]}') falha('o retrato que vai ao servidor mudou de formato');

console.log(falhas ? `\n${falhas} falha(s) em ${FRASES.length} frases.` : `✓ ${FRASES.length} frases entendidas, e nada mexe por engano; em ${combinacoes} combinações, o negado e o excluído nunca mudam (agiu no resto em ${agiu}).`);
process.exit(falhas ? 1 : 0);
