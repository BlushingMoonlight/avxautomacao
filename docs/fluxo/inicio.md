# Fluxo: o Início com menos texto, o 3D e a casa viva

O que muda no Início (`/`) e como a pessoa o usa, sem visual (o passo 1 do método). **Aprovado pelo Jean em
17/12/2026**, com todas as sugestões aceitas (o fim do documento); é a base da prancheta e o que as sessões do Claude e
o revisor seguem. A decisão é a DEC-239; o que continua valendo é o da
prancheta aprovada (DEC-231) e do acabamento (DEC-238).

## Quem usa e o que precisa resolver

- **Quem vai morar na casa** (o principal): entender em poucos segundos o que a AVX faz, ver os aparelhos de perto e
  sentir como é viver numa casa AVX, antes de pedir o projeto.
- **O arquiteto e a incorporadora:** ver a linha e o acabamento dos aparelhos e como a casa se comporta, para indicar.

O Início continua uma página de venda com **uma chamada principal** ("Montar meu projeto", que leva ao simulador), com o "Pedir proposta" ao lado, que leva direto ao formulário, antes
da primeira rolagem. Nada aqui cria um segundo caminho de pedido: a conversa com a Maria é opcional e manda o contato
para o mesmo lugar do formulário.

## A ordem das informações

```mermaid
flowchart TD
  A["1. A promessa<br/>(o que a AVX é, em uma frase, e a chamada)"] --> B["2. O objeto 3D que se forma<br/>(acompanha a rolagem)"]
  B --> C["3. As sete categorias<br/>(nome, uma linha e o aparelho em 3D)"]
  C --> D["4. A casa viva<br/>(um apartamento em 3D, comandado pelo app AVX num celular)"]
  D --> E["5. A voz e as marcas compatíveis"]
  E --> F["6. Residências entregues"]
  F --> G["7. Do projeto à casa pronta<br/>(do simulador à garantia, em 6 passos)"]
  G --> H["8. Perguntas frequentes"]
  H --> I["9. A chamada final e o formulário"]
```

O que sai ou encolhe, a pedido do Jean (texto demais seguido):

- **os números** saem do topo; o que deles for claim de redação fechada só aparece onde já tem a fonte;
- **o "Princípio · 01"** sai como seção própria: a frase vira a legenda do objeto 3D (uma frase só);
- **as sete categorias** ficam com o nome e uma linha cada, e o resto do texto sai (quem quer o detalhe vai ao
  simulador, que já tem cada aparelho).

Os claims que ficarem seguem a redação fechada do `CLAUDE.md`; nenhum texto novo promete resultado.

## Onde uma parte termina e a outra começa (DEC-259)

A pessoa percebe a mudança de assunto sem ler: as partes 4, 7 e 9 (a casa viva, do projeto à casa pronta e a chamada
final) têm o fundo diferente das outras, nunca duas seguidas. A 1, a 2 e a 3, que mostram os aparelhos, ficam sempre no
fundo escuro.

## 2. O objeto 3D que se forma

- O que a pessoa vê: a Central de Controle (o AVX-Pro-Server) que começa em partes e se
  monta conforme ela rola, na ordem em que se monta de verdade: a base, a placa, o SSD e a memória, o dissipador, a
  tampa e, por último, os parafusos (DEC-254); cada parte que encaixa acompanha uma frase curta (a promessa, o "100% local", a garantia).
- Toques: **0**. Só a rolagem. Voltar a rolagem desfaz a montagem.
- O objeto fica parado na tela enquanto a página anda por um trecho a mais, para a montagem ser vista do começo ao fim. A
  rolagem nunca trava: quem quer passar, passa.
- Nenhum nome de peça nem especificação aparece: o que há por dentro é desenho, e o modelo se define no projeto (DEC-193).
- Com o pedido de menos movimento no aparelho (DEC-144), não há trecho a mais, e o objeto aparece já montado, parado, com as frases em
  sequência.
- A página abre e se lê sem esperar o 3D: até ele carregar, a pessoa vê uma imagem do objeto montado, e a chamada
  principal já funciona.

## 3. As sete categorias com o aparelho em 3D

Cada categoria mostra o nome, uma linha e um aparelho que representa a categoria:

| Categoria | O aparelho em 3D |
| --- | --- |
| Central de Controle | a central (AVX-Pro-Server) |
| Iluminação | o keypad (AVX-Touchpad) |
| Elétrica & Acabamentos | a tomada (AVX-Socket) |
| Climatização | o sensor (AVX-H&T) |
| Cortinas & Persianas | o motor (AVX-Curtain) |
| Multimídia | o módulo (AVX-IP) |
| AI Security | o sensor de presença (AVX-MMWave) |

- O que a pessoa faz: arrasta com o dedo (ou o mouse) para girar o aparelho e faz o gesto de pinça (ou a roda do
  mouse) para aproximar e afastar. Toques: **0** para ver; o giro e a aproximação são gestos, não passos.
- A rolagem da página continua funcionando por cima do aparelho: o giro só começa quando o arrasto é para os lados, e
  a aproximação só com dois dedos, para a pessoa nunca ficar presa no 3D.
- No teclado: o aparelho recebe o foco e gira pelas setas; quem não vê ouve o nome do aparelho e a linha.
- O AVX-Suporte Retrátil aparece pelo nome na linha de AI Security: a categoria tem um aparelho em 3D (o AVX-MMWave), e o 3D dele
  fica no simulador (DEC-240).
- O controle por voz não é uma categoria: abre a parte das marcas compatíveis, com o aviso delas.

## 4. A casa viva: o app AVX comanda um apartamento em 3D

Refeita em 23/12/2026 (DEC-257), a pedido do Jean: antes, não se via onde o site acabava e o app começava, a planta não
se entendia e a rolagem ora movia o app, ora o site. A seção mostra duas coisas que mudam juntas: um apartamento em 3D
(o gêmeo digital) e um celular com o app AVX. O apartamento, a planta e os móveis são inventados; o site não mostra
prédio real, apartamento de cliente nem foto de casa real.

```mermaid
flowchart TD
  V["A pessoa rola até a seção<br/>(uma faixa separada do resto da página)"] --> R["Vê o apartamento de dia e o celular com 4 cenas e 6 ambientes<br/>(nada muda sozinho)"]
  R --> C["Toca numa cena (1 toque)<br/>Bom dia, Cheguei, Cinema, Boa noite"]
  R --> A["Toca num ambiente, no app ou no próprio 3D (1 toque)"]
  R --> P["Escreve ao mordomo (a aba Mordomo)"]
  A --> X["O 3D chega perto do ambiente, e o app mostra só os controles dele"]
  X --> K["Muda a luz, a cor, a cortina, o ar, a TV, a porta ou a música (+1 toque)"]
  C --> M["O apartamento muda na hora"]
  K --> M
  P --> M
  M --> R
```

- **O que a pessoa vê, em que ordem:** o título (o que fazer), o apartamento inteiro com o nome dos ambientes e o
  celular aberto na casa: as cenas primeiro (a mudança maior com um toque só), depois os ambientes com o estado de cada
  luz. No celular da pessoa, a demonstração inteira é um celular só: o 3D no alto da tela dele e os controles embaixo,
  os dois à vista ao mesmo tempo.
- **Os ambientes e o que cada um tem:**

| Ambiente | Controles |
| --- | --- |
| Sala (com o jantar e a entrada) | luz e cor, cortina, ar, TV, porta de entrada, música |
| Cozinha | luz, música |
| Quarto | luz e cor, cortina, ar |
| Suíte | luz e cor, cortina, ar, música |
| Banheiro | luz |
| Varanda | luz, música |

- **As cenas:** "Bom dia" (de dia, cortinas abertas, luzes apagadas, música na cozinha); "Cheguei" (noite, porta
  aberta, sala, cozinha e varanda acesas, ar e música na sala); "Cinema" (noite, luz baixa, cortinas fechadas, TV e ar);
  "Boa noite" (cortinas fechadas, porta trancada, uma luz baixa na suíte, ar nos quartos). Mudar um controle depois
  desmarca a cena.
- **O dia e a noite:** a pessoa troca com um toque; de dia, o sol entra pelas janelas, e a cortina fechada o tira do piso.
- **Nada muda sozinho:** saíram os moradores, a rotina sorteada e o relógio acelerado. Cada mudança é resposta a um
  toque ou a um pedido, para a pessoa entender o que o app faz.
- **A rolagem é sempre da página:** nenhuma parte da seção rola por dentro. Arrastar para cima ou para baixo sobre o 3D,
  as faixas ou a conversa rola o site; arrastar para os lados gira a casa (há também dois botões e as setas do teclado);
  a roda do mouse não aproxima. Da conversa, fica à vista o fim que cabe; só uma resposta maior que a tela rola.
- **Toques:** 1 para uma cena; 2 para um controle (o ambiente e o controle); 1 para voltar à casa toda.
- **O mordomo:** a pessoa escreve para a assistente da casa ("apaga a sala", "deixa o quarto pronto para dormir", "o
  que está ligado?"). Quem responde é a Maria, uma IA de verdade, no papel de mordomo da casa de demonstração: ela muda
  a casa simulada e explica o que fez. Toques: **1** para abrir a conversa, e cada mensagem é escrita.
- **O que ela pode mudar:** só a casa simulada da página. Nada sai dali para uma casa de verdade.
- **Quando a Maria não responde (DEC-242):** o mordomo fala com o workflow 98 da Maria, no modo mordomo, pelo endereço
  da conversa do site (um lugar só, o mesmo da conversa; DEC-252). Quem liga e desliga é a Maria: com a conversa
  desligada, no limite da conversa ou do dia, com erro, demora ou sem rede, responde o intérprete da própria página,
  sem aviso de quebra; desligada ou no limite, ele não chama a Maria de novo naquela aba. Das ações que voltam, só as
  da lista fechada da casa de demonstração mudam a casa (luz, cortina, ar, música e cena); o resto é ignorado. Na
  música, o número que volta é o volume: a música fica tocando nele, e o 0 para (DEC-243). O intérprete da página
  também entende o volume ("volume 70 na sala", "volume da sala em 40", "abaixa a música").
- **Quem responde, dito ali (DEC-251):** com a Maria no ar, uma linha junto do campo diz que quem responde é uma assistente
  virtual (IA) e leva à Política. O site sabe disso pela mesma consulta da conversa (DEC-249); sem essa resposta, a linha não
  aparece e nada do que a pessoa escreve sai da página. O contato escrito ali vale como no atalho da conversa: vai à
  equipe, e a Maria confirma. Se for a própria página que responde, ela indica o formulário.
- **Uma conversa só (DEC-243):** o mordomo e o atalho da conversa do site são a mesma conversa, com o mesmo
  identificador, guardado só na aba: quem começa (o mordomo ou o atalho) abre a conversa, e o outro segue nela. Por
  isso, a pessoa que fala com os dois gasta uma conversa só do limite por pessoa.
- **Ela não nega ser IA:** perguntada a sério, diz que é a Maria, assistente da AVX, uma IA.
- **Do mordomo à venda:** se a pessoa perguntar como ter isso em casa, a Maria segue como no simulador (ajuda a montar
  o projeto e pede o contato; o detalhe em [`simulador.md`](simulador.md)). A conversa é a mesma nas duas páginas.
- **O limite:** a conversa com o mordomo conta no mesmo limite por pessoa do chat do simulador.
- **Menos movimento (DEC-144):** cada mudança aparece de uma vez, sem animação.
- **Sem o 3D** (o navegador não abre ou o aparelho não acompanha): fica uma imagem do mesmo apartamento, que acompanha a
  cena, e todos os controles e o mordomo continuam funcionando.
- **O que o site nunca diz:** o nome da plataforma de automação por trás do app. É sempre "o app AVX".
- O app e o mordomo aparecem só como a demonstração do que o cliente AVX usa, sem mensalidade (DEC-224, DEC-228).

## 8. Perguntas frequentes: a linha do fim (DEC-261)

Depois da última pergunta, a linha que já existia ("Outra pergunta?", com o formulário e o e-mail) leva também a três
guias, para quem ainda está decidindo: o que é automação residencial, automação sem obra e como escolher a empresa. São
links no texto, sem botão nem cartão: não é uma segunda chamada. Toques: **1** até o guia, e dele o "Pedir proposta" já
leva ao formulário.

## Os toques, do Início ao pedido

Continuam **5** do Início até o pedido enviado pelo formulário, pelo "Pedir proposta" (DEC-238): nada do 3D nem da casa viva entra no caminho.
Pela conversa com a Maria, o pedido é o contato deixado no chat (o caminho em [`simulador.md`](simulador.md)).

## Decidido em 17/12/2026

O Jean aprovou este fluxo e aceitou todas as sugestões (DEC-239):

1. **O objeto que se forma no topo:** a Central de Controle (AVX-Pro-Server), que é o "coração" da casa e já abre a
   lista das categorias.
2. **Os modelos 3D:** o Claude modela cada aparelho, leve, a partir das fotos e das medidas públicas do fabricante, e
   o Jean confere nas capturas do PR; se a AVX tiver o arquivo 3D de algum, ele substitui.
3. **A planta, o ritmo do relógio e os cenários sorteados** (os itens 3, 4 e 5 daquele dia) saíram com a DEC-257: o
   apartamento é inventado, e nada muda sozinho.

6. **O nome do mordomo para fora:** "Maria, assistente da AVX", o mesmo nome no Início e no simulador, para a pessoa
   entender que é a mesma conversa.
