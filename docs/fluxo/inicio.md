# Fluxo: o Início em que a casa conta a página

Como a pessoa usa o Início (`/`), sem visual (o passo 1 do método). **O Jean aprovou o conceito, os textos e a chamada
única em 23/12/2026** (DEC-265), e pediu que quem só quer tirar uma dúvida possa conversar ali. Substitui o fluxo de
17/12/2026 (a Central que se montava, as sete categorias em grade e a casa viva numa seção só).

## Quem usa e o que precisa resolver

- **Quem vai morar na casa** (o principal): ver a casa funcionando, e não peças, e marcar uma conversa.
- **O arquiteto e a incorporadora:** ver o aparelho no lugar real e o que a AVX faz em cada fase da obra.
- **Quem só tem uma dúvida:** perguntar e ter resposta na hora, sem formulário.

## A ordem das informações

```mermaid
flowchart TD
  A["17h52, a fachada<br/>(a promessa e a chamada)"] --> B["18h40, a entrada<br/>AI Security"]
  B --> C["19h05, o living<br/>Cortinas & Persianas"]
  C --> D["20h10, a cozinha<br/>Iluminação"]
  D --> P["Residências entregues<br/>(a prova, cobre a casa)"]
  P --> E["21h30, o cinema<br/>Multimídia"]
  E --> F["22h50, a suíte<br/>Climatização"]
  F --> G["23h15, o banheiro<br/>Elétrica & Acabamentos"]
  G --> H["00h20, a Central<br/>(a internet cai, e nada para)"]
  H --> I["A casa inteira<br/>(a pessoa comanda; a chamada de novo)"]
  I --> J["08h00, a manhã: do projeto à casa pronta, em 5 passos"]
  J --> K["Para quem projeta"]
  K --> L["Perguntas frequentes"]
  L --> M["Marque a reunião (o formulário)"]
```

É uma noite na mesma casa, e a hora é o fio. Cada parada mostra uma categoria, com um aparelho no lugar real dele.

## A rolagem: um gesto, uma parada (DEC-266)

```mermaid
flowchart TD
  G["Um gesto: 1 a 3 arrastos rápidos, a roda, o trackpad ou uma tecla"] --> Q{"Onde a pessoa está?"}
  Q -- "da abertura até Agora a casa é sua, com as residências no meio" --> P["Vai sozinha à parada seguinte (ou à anterior) e encaixa exata"]
  P --> F["O resto do mesmo gesto não anda outra vez"]
  Q -- "da manhã em diante" --> L["A rolagem comum: ler e preencher, sem prender"]
  L -- "subiu até o alto da manhã" --> T["Para ali; o próximo gesto volta para a casa"]
```

- **Nunca para na metade.** O que chega sem gesto (a barra de rolagem, o leitor de tela) assenta na parada mais perto.
- **Não anda de parada:** a pinça, Ctrl com a roda, o arrasto para os lados numa faixa do aplicativo e o que rola por dentro (a
  conversa, o menu, o aplicativo).
- **Se o texto de uma parada não cabe na tela** (a letra ampliada, a janela baixa), nada encaixa: a rolagem é a comum. As
  residências, quando passam da altura da tela, se leem em trechos: um gesto, um trecho, até o fim delas.
- **Girar a tela:** a pessoa continua na mesma parada, na hora. Quem lê ou preenche (da manhã ao rodapé, ou um trecho das
  residências) continua no mesmo trecho (DEC-271).
- **A letra ampliada** (até 150%) não faz a página rolar para o lado: a chamada do topo que não cabe sai (fica no menu), as
  colunas do rodapé descem e o que não cabe na linha quebra (DEC-271).
- **Endereço que não existe:** abre a página da AVX, que diz isso numa frase e leva ao Início e aos destinos principais
  (DEC-271).
- **Menos movimento:** encaixa na hora, sem animação.

## Uma parada

```mermaid
flowchart TD
  R["A parada chega: a imagem troca, e o aplicativo mostra o ambiente"] --> Q{"A pessoa já mexeu neste ambiente?"}
  Q -- "não" --> X["A casa age uma vez (a luz, a cortina, o ar)"]
  Q -- "sim" --> Y["Fica como ela deixou"]
  X --> T["O aplicativo muda a imagem na hora"]
  Y --> T
```

- **Toques:** **0** para ver a noite inteira; **1** para mudar uma luz, a cortina, a tela ou uma cena. No celular, o primeiro cartão
  de cada ambiente fica sempre à mão, e "Abrir o app" (+1) mostra o resto, sem esconder a casa (DEC-270).
- **A casa age uma vez** ao chegar na parada; depois, só a pessoa. Na Central, a internet cai e volta quando a pessoa
  segue adiante, a não ser que ela tenha mexido.
- **No celular, a casa é o principal (DEC-268):** a imagem fica à vista na metade de cima, e a fala, curta, encosta no aplicativo:
  a hora, o título e o texto. O aparelho aparece só na etiqueta da imagem.
- **O 3D:** um aparelho pequeno por parada, girando devagar; arrastar gira. Nenhum botão. No celular, não entra nem é baixado.
- **O que é baixado:** a parada da vez e as vizinhas. O 3D só entra quando chega a primeira parada que tem aparelho.
- **Menos movimento (DEC-144):** a mesma casa, trocando direto, sem 3D. **Sem JavaScript ou no celular deitado:** cada parada é
  uma imagem comum, já acesa, com o texto embaixo; com JavaScript, o aplicativo
  fica no fim, ao lado da imagem da casa inteira, para se ver o que muda (DEC-270).
- **Sem o 3D:** fica a imagem fixa do aparelho.

## O aplicativo: um cartão por aparelho (DEC-266)

Três abas: *Ambiente* (segue a parada), *Casa* (1 toque leva a página ao ambiente) e *Assistente*. Cada cartão tem o ícone, que
acende quando está ligado, o nome e o estado; o toque liga e desliga, e o que regula tem uma faixa embaixo. **Tudo o que aparece
se usa, e a casa muda:** não há linha que só informa. É uma demonstração: nada dali comanda uma casa de verdade, e o site nunca
diz o nome da plataforma por trás dele.

| Parada | O que a pessoa usa | O que muda na casa |
| --- | --- | --- |
| Fachada | Luzes da casa; varanda e piscina | A luz de cada parte |
| Entrada | A cena Cheguei; a luz do caminho; a porta, com "Abrir" e "Fechar" | A luz; a porta abre e fecha |
| Living | A cortina, de 0 a 100% ou com "Abrir" e "Fechar"; a luz da sanca | A cortina corre em 1,2 s e inverte no meio; a luz |
| Cozinha | Pendentes, mesa de jantar e bancada | A luz de cada um |
| Cinema | A cena Cinema; a luz da sanca; a tela; a cortina, de 0 a 100% ou com "Abrir" e "Fechar" | A luz, a tela e a cortina; a cena Cinema fecha a cortina |
| Suíte | O ar; os abajures; a luz do rodapé | A temperatura do quarto caminha até a escolhida, e o tom da luz vai junto (mais frio ou mais quente); a luz |
| Banheiro | O espelho; a luz da noite | A luz |
| Central | A internet; a luz do nicho | A luz da rede no aparelho (verde com a internet, vermelha sem ela); a luz do nicho continua obedecendo |
| Casa inteira | Quatro cenas e os seis ambientes | A luz de cada ambiente |

### No celular, a folha do aplicativo (DEC-270)

```mermaid
flowchart TD
  F["Folha fechada: o nome do ambiente e o primeiro controle"] -- "1 toque: Abrir o app" --> A["Folha aberta, na metade de baixo"]
  A --> C["A casa se enquadra na metade de cima: tudo o que se mexe se vê mudar"]
  A -- "Fechar o app, arrastar a alça para baixo ou Esc" --> F
  A -- "aba Assistente" --> T["A última resposta e o campo sempre à vista"]
  T -- "o teclado abre" --> K["A folha sobe para cima dele, só com a conversa e o campo"]
  K -- "enviar" --> C
```

- **A ordem na folha aberta:** primeiro o que abre, fecha ou regula o ambiente (a cortina, a porta, o ar; na Central, a internet),
  depois as luzes e, por fim, as cenas e a tela. "Abrir" e "Fechar" e a primeira luz aparecem sem rolar.
- **Com a folha aberta**, a fala da parada sai (o nome do ambiente está na folha); o que passa da folha rola dentro dela, e o dedo
  na folha não anda a página.
- **Deitado:** a casa inteira de um lado e o aplicativo do outro, na mesma tela.

### O que se move (DEC-267)

A cortina do living, a do cinema e a porta da entrada abrem e fecham de verdade, quadro a quadro, em 1,2 s de ponta a ponta.

```mermaid
flowchart TD
  P["Abrir, Fechar, a faixa, uma cena ou o assistente"] --> Q{"Os quadros já chegaram?"}
  Q -- "sim" --> M["Corre do ponto em que está; dá para inverter no meio"]
  Q -- "ainda não" --> E["A imagem parada espera por eles, até 8 s"]
  E --> M
  Q -- "não vêm" --> F["As duas imagens paradas se fundem"]
  M --> Z["Numa ponta, volta a imagem parada; no meio, fica no quadro mais perto do valor pedido"]
```

- **Toques:** **1** (no celular, +1 em "Abrir o app"; a cortina do living já tem a faixa à mão). O toque no nome também abre e fecha.
- **O que é baixado:** os quadros da parada da vez e das vizinhas, depois das imagens paradas; nada disso entra na primeira tela.
- **Trocar de parada no caminho:** o movimento termina, e na volta a casa está como a pessoa deixou.
- **Menos movimento:** troca direto, sem correr. **No celular deitado:** a imagem fica aberta ou fechada, nunca no meio.

## Dois atendentes, que não se confundem

| Onde | Quem é ali | O que faz |
| --- | --- | --- |
| A aba *Assistente*, dentro do aplicativo | O **Mordomo** ou a **Ava**: a pessoa escolhe (1 toque), e o começo é o Mordomo | Cuida da casa de demonstração: a luz, a cortina, a porta, o ar e as cenas |
| O botão "Fale com a AVX", no canto da casa (menos no celular) e, abaixo de 1024 px, no menu, e o convite "Só uma dúvida? Converse agora" | A **Maria**, assistente da AVX | Tira dúvidas e passa o contato à equipe |

- **A Maria é da AVX e não mora na casa do cliente:** o nome dela não aparece no aplicativo nem na casa.
- **No iPad e no computador, o botão do canto fica à vista em toda parada**, embaixo do aplicativo. Nunca cobre o aplicativo, o
  aviso de cookies nem um campo do formulário (ali, ele sai da frente, e o convite fica ao lado).
- **No celular, a conversa da AVX fica só no menu e no formulário (DEC-270):** nenhum botão nem convite dela sobre a casa ou dentro
  do aplicativo, onde só atendem o Mordomo e a Ava.
- **O convite** aparece perto da chamada, no alto e no fim da casa, e ao lado do formulário; no celular, só no formulário.
  Toques: **1** para abrir a conversa (pelo menu, 2).
- **Quem responde, dito com todas as letras:** na conversa da AVX, a Maria, que é assistente virtual; a equipe continua quando a
  pessoa pede. Na casa, o Mordomo ou a Ava se apresenta como assistente virtual. O site não promete atendente ao vivo.
- **Fora do ar (DEC-249):** nem o botão nem o convite aparecem.
- **O assistente da casa** fala com o workflow 98, no modo mordomo, dizendo quem atende, só com esse modo no ar, e então mostra que
  é uma IA e a Política (DEC-251). Sem ele, na recusa, no erro, ou se a resposta vier com o nome da Maria, responde o intérprete
  da página, só sobre o que esta casa tem. Um contato escrito ali com o servidor no ar vai à equipe; sem ele, a resposta indica
  o formulário.
- **A cortina que o assistente mexe** é a da parada à vista: no cinema, a do cinema; nas outras, a do living. A cena
  *Cinema*, pedida a ele, fecha as duas.
- **A porta** quem abre e fecha é sempre o intérprete da página: o servidor não a conhece.
- **São duas conversas separadas**, cada uma com o seu identificador, só na aba do navegador.

## A chamada: uma só

"Marcar a reunião" é a única ação principal, sempre com o mesmo nome: no topo de todas as páginas, na abertura, no fim da casa
e no formulário. "Montar meu projeto" é um link ao lado. "Falar de um projeto do escritório" leva ao mesmo formulário, já
marcado como arquiteto. Do Início ao pedido enviado: **4 toques** (a chamada, o nome, o e-mail e o envio).

## O formulário

```mermaid
flowchart LR
  T["Dois toques: quem é e como está o imóvel"] --> C["Nome e e-mail<br/>(cidade e telefone, opcionais)"]
  C --> O["Mensagem, opcional e recolhida<br/>(o resumo do simulador entra aqui)"]
  O --> V["A página escreve: Quero marcar a reunião. O imóvel está em obra."]
  V --> W["A Maria (workflow 95), com os campos que ela já aceita"]
```

"Quem é" vai no campo do assunto: quem vai morar, arquiteto ou designer, incorporadora ou outro. O estado não é mais
pedido, e a cidade é escrita, sem consulta a outro serviço. O momento do imóvel vai na mensagem, em palavras, e não num campo novo.

## Os cookies

Uma tira de uma linha (duas no celular), com **Recusar** e **Aceitar** iguais. Nada é medido antes do aceite, e "Cookies", no rodapé, reabre.

## Perguntas frequentes: a linha do fim (DEC-261)

Depois da última pergunta, a linha leva ao formulário, ao e-mail e a três guias, em texto: não é uma segunda chamada.
