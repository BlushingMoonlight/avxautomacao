# Fluxo: o Início com menos texto, o 3D e a casa viva

O que muda no Início (`/`) e como a pessoa o usa, sem visual (o passo 1 do método). **Aprovado pelo Jean em
17/12/2026**, com todas as sugestões aceitas (o fim do documento); é a base da prancheta e o que as sessões do Claude e
o revisor seguem. A decisão é a DEC-239; o que continua valendo é o da
prancheta aprovada (DEC-231) e do acabamento (DEC-238).

## Quem usa e o que precisa resolver

- **Quem vai morar na casa** (o principal): entender em poucos segundos o que a AVX faz, ver os aparelhos de perto e
  sentir como é viver numa casa AVX, antes de pedir o projeto.
- **O arquiteto e a incorporadora:** ver a linha e o acabamento dos aparelhos e como a casa se comporta, para indicar.

O Início continua uma página de venda com **uma chamada principal** ("Iniciar Projeto", que leva ao formulário), antes
da primeira rolagem. Nada aqui cria um segundo caminho de pedido: a conversa com a Maria é opcional e manda o contato
para o mesmo lugar do formulário.

## A ordem das informações

```mermaid
flowchart TD
  A["1. A promessa<br/>(o que a AVX é, em uma frase, e a chamada)"] --> B["2. O objeto 3D que se forma<br/>(acompanha a rolagem)"]
  B --> C["3. As sete categorias<br/>(nome, uma linha e o aparelho em 3D)"]
  C --> D["4. A casa viva<br/>(o app AVX numa unidade tipo do Millennium Palace)"]
  D --> E["5. As marcas compatíveis"]
  E --> F["6. Residências entregues"]
  F --> G["7. Do projeto à casa pronta"]
  G --> H["8. Perguntas frequentes"]
  H --> I["9. A chamada final e o formulário"]
```

O que sai ou encolhe, a pedido do Jean (texto demais seguido):

- **os números** saem do topo; o que deles for claim de redação fechada só aparece onde já tem a fonte;
- **o "Princípio · 01"** sai como seção própria: a frase vira a legenda do objeto 3D (uma frase só);
- **as sete categorias** ficam com o nome e uma linha cada, e o resto do texto sai (quem quer o detalhe vai ao
  simulador, que já tem cada aparelho).

Os claims que ficarem seguem a redação fechada do `CLAUDE.md`; nenhum texto novo promete resultado.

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
- Sai daqui para o simulador só quem quiser, pelo link que já existe ("Montar meu projeto"); a chamada principal
  continua a do formulário.

## 4. A casa viva: o app AVX no Millennium Palace

A seção mostra o app AVX, o que o cliente AVX usa, funcionando numa unidade tipo do Millennium Palace (FG, Balneário
Camboriú), em que a casa parece habitada. O nome do prédio e da FG pode aparecer (autorizado; DEC-239). A planta é a
de divulgação pública da unidade tipo; o site não mostra apartamento de cliente nem foto de casa real.

```mermaid
flowchart TD
  V["A pessoa chega à seção"] --> S["O site sorteia um cenário da visita<br/>(hora de partida, quem está em casa, a rotina)"]
  S --> R["A casa roda sozinha<br/>(o relógio anda; luzes, cortinas e clima mudam como se alguém usasse)"]
  R --> T{"A pessoa toca num ambiente ou num comando?"}
  T -- sim --> M["O comando muda a casa na hora<br/>(e o relógio continua)"]
  T -- não --> R
  R --> P{"A pessoa fala com o mordomo?"}
  P -- sim --> C["A conversa com a Maria, a assistente da casa<br/>(o mesmo chat do simulador, no papel de mordomo)"]
  C --> M
```

- **O cenário da visita:** a cada visita, o site sorteia um começo (por exemplo: 19h40 de uma sexta, dois moradores,
  jantar; ou 7h10 de uma terça, alguém saindo para o trabalho). O relógio anda segundo a segundo, num ritmo acelerado,
  e a rotina sorteada acende e apaga luzes, abre e fecha cortinas e muda o clima nos ambientes. O sorteio é feito no
  próprio navegador e não grava nada.
- **O app:** a pessoa vê o que o morador vê no app: os ambientes, o que está ligado, as cenas e a temperatura. Um toque
  num ambiente ou numa cena muda a casa na hora. Toques: **1** por comando; **0** para só assistir.
- **O mordomo:** a pessoa escreve para a assistente da casa ("apaga a sala", "deixa o quarto pronto para dormir", "o
  que está ligado?"). Quem responde é a Maria, uma IA de verdade, no papel de mordomo da casa de demonstração: ela muda
  a casa simulada e explica o que fez. Toques: **1** para abrir a conversa, e cada mensagem é escrita.
- **O que ela pode mudar:** só a casa simulada da página. Nada sai dali para uma casa de verdade.
- **Quando a Maria não responde (DEC-242):** o mordomo fala com o workflow 98 da Maria, no modo mordomo, só quando o
  endereço da conversa do site estiver preenchido (um lugar só, o mesmo da conversa). Sem o endereço, com a conversa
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
- **Menos movimento (DEC-144):** a casa fica parada no cenário sorteado, e só muda pelo toque ou pelo mordomo.
- **O que o site nunca diz:** o nome da plataforma de automação por trás do app. É sempre "o app AVX".
- O app e o mordomo aparecem só como a demonstração do que o cliente AVX usa, sem mensalidade (DEC-224, DEC-228).

## Os toques, do Início ao pedido

Continuam **5** do Início até o pedido enviado pelo formulário (DEC-238): nada do 3D nem da casa viva entra no caminho.
Pela conversa com a Maria, o pedido é o contato deixado no chat (o caminho em [`simulador.md`](simulador.md)).

## Decidido em 17/12/2026

O Jean aprovou este fluxo e aceitou todas as sugestões (DEC-239):

1. **O objeto que se forma no topo:** a Central de Controle (AVX-Pro-Server), que é o "coração" da casa e já abre a
   lista das categorias.
2. **Os modelos 3D:** o Claude modela cada aparelho, leve, a partir das fotos e das medidas públicas do fabricante, e
   o Jean confere nas capturas do PR; se a AVX tiver o arquivo 3D de algum, ele substitui.
3. **A planta do Millennium Palace:** o Jean manda a planta de divulgação pública da unidade tipo; os ambientes e os
   nomes saem dela, sem medida exata nem número de unidade.
   A planta chegou em 17/12/2026 (a unidade tipo de 313 m²), e o esquema da demonstração foi redesenhado por ela, sem
   copiar a imagem: as quatro suítes (a master com closet e banho, e as suítes 2, 3 e 4), o núcleo de escada,
   elevadores e hall social, o living de três ambientes (o living da lareira, a sala de TV e o lounge, na fachada
   curva) com o jantar, a sacada gourmet com a piscina, a cozinha e copa, a dependência, o serviço e o lavabo. A
   unidade não tem escritório: o home office da rotina acontece no lounge. O aviso da seção diz "inspirada na planta de
   divulgação da unidade tipo".
4. **O ritmo do relógio:** 1 minuto da casa a cada segundo da página, para a pessoa ver a casa mudar em menos de um
   minuto de visita.
5. **Os cenários:** 6 cenários (manhã de semana, tarde de home office, fim de tarde, jantar, cinema, noite e casa
   dormindo), sorteados a cada visita.
6. **O nome do mordomo para fora:** "Maria, assistente da AVX", o mesmo nome no Início e no simulador, para a pessoa
   entender que é a mesma conversa.
