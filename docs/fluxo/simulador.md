# Fluxo: o 3D dos aparelhos e a Maria no simulador

O que muda no simulador (`catalogo.html`) e em todas as páginas do site, sem visual (o passo 1 do método). É para o
Jean aprovar antes da prancheta e para as sessões do Claude e o revisor seguirem. A decisão é a DEC-239; o simulador
continua o da prancheta aprovada (DEC-231) e do acabamento (DEC-238).

## Quem usa e o que precisa resolver

- **Quem vai morar na casa:** ver cada aparelho de perto antes de pôr no projeto, e ter ajuda para montar o projeto sem
  saber de automação.
- **O arquiteto:** conferir o aparelho e tirar dúvida rápida enquanto monta o projeto de um cliente.
- **A AVX:** conhecer quem já chegou ao simulador (quem chega lá tem interesse) e ficar com o contato, para a equipe
  continuar a conversa depois.

## Parte 1: o 3D ao lado de cada aparelho

- O que a pessoa vê: ao lado de cada aparelho da lista, uma imagem do modelo (o tamanho vem na prancheta).
- Um toque na imagem: ela vira o 3D do aparelho, no mesmo lugar e do mesmo tamanho; a pessoa gira com o dedo e
  aproxima e afasta com a pinça. Outro toque (ou sair dali) volta à imagem.
- Toques: **1** para ver em 3D, **1** para voltar; o giro e a aproximação são gestos. Somar o aparelho ao ambiente
  continua igual, e ver o 3D não soma nada.
- **O AVX-Touchpad 1 a 4** é um modelo só, com o número certo de teclas em cada um (1, 2, 3 ou 4). O mesmo vale para
  as famílias com variação parecida (o AVX-Socket & Touch 1 e 2, o AVX-Plus-1 e 2), se o Jean aprovar (questão 1).
- A página abre sem esperar nenhum 3D: cada modelo só carrega quando a pessoa toca na imagem.
- Com o pedido de menos movimento (DEC-144), o 3D aparece parado, e só gira pelo gesto.
- No teclado, a imagem recebe o foco, abre com a tecla Enter e gira pelas setas.
- O AVX-CamLift fica só com a imagem, sem 3D próprio (DEC-232: o site não leva foto nem vídeo do produto). Ver a
  questão 2.

## Parte 2: a Maria dentro do site

A Maria conversa com a pessoa dentro do site: ajuda a montar o projeto, explica os aparelhos, conhece a pessoa (como é
a casa, em que fase está a obra, o que ela quer resolver) e pede o contato o quanto antes. O tom é o da Maria pela AVX
(o de concierge, de `maria/conhecimento.md`): ajuda primeiro, sem parecer vendedora.

```mermaid
flowchart TD
  E["Entrada na conversa<br/>(no simulador ou pelo atalho em qualquer página)"] --> O["A Maria se apresenta<br/>(Maria, assistente da AVX) e pergunta como ajudar"]
  O --> A["Ajuda e conhece a pessoa<br/>(a casa, a fase, o que ela quer)"]
  A --> K{"Ela já deixou o contato?"}
  K -- não --> P["A Maria pede o nome e um telefone ou e-mail<br/>(o quanto antes, depois da primeira ajuda)"]
  P --> R{"A pessoa deixou?"}
  R -- sim --> G["O contato vai à Maria, como um pedido do site<br/>(origem: a conversa do site, com o resumo e o projeto montado)"]
  R -- não --> A
  K -- sim --> A
  G --> A
  A --> L{"Chegou ao limite da conversa?"}
  L -- sim --> F["A Maria encerra com gentileza<br/>(a equipe continua pelo contato; sem contato, ela pede uma última vez ou indica o formulário)"]
```

### Onde a conversa fica

- **No simulador:** a conversa vem junto do projeto. A Maria vê o que a pessoa já somou (os ambientes e os aparelhos)
  e pode sugerir o que falta; a pessoa continua somando pela lista. A Maria não soma nem tira aparelho sozinha: ela
  sugere, e a pessoa decide (ver a questão 3).
- **Em qualquer página:** um atalho discreto, sempre ao alcance, abre a mesma conversa. Ele não cobre a chamada
  principal nem o formulário, e não abre sozinho.
- **No Início:** a mesma conversa é a do mordomo da casa viva ([`inicio.md`](inicio.md)).

### O que vale na conversa

- **Quem é:** "Maria, assistente da AVX". Ela não se anuncia como robô a cada mensagem, mas, perguntada a sério se é
  pessoa ou IA, diz que é uma assistente virtual, uma IA da AVX, e segue ajudando.
- **O contato:** ela pede o nome e um telefone ou e-mail logo depois da primeira ajuda útil; se a pessoa não quiser,
  ela continua ajudando e pede de novo uma vez, quando o projeto já tiver aparelhos ou antes do fim do limite. O
  contato vai à Maria pelo mesmo caminho protegido do formulário (o cabeçalho de origem, a armadilha contra robô e o
  limite), com a origem da visita (DEC-238) e o resumo do projeto montado. A equipe da AVX chama a pessoa depois.
- **Sem WhatsApp no site:** nem link, nem número, nem a palavra na tela, também nas respostas da Maria (ver a questão
  4). O canal de entrada continua o formulário, e agora também a conversa.
- **O que ela diz:** só o que está em `maria/conhecimento.md`. Preço, desconto, prazo de obra e fechamento são sempre
  da reunião com a equipe da AVX. Os claims seguem a redação fechada. Ela nunca diz o nome da plataforma
  de automação por trás do app.
- **Reclamação e imprensa:** vão direto à equipe da AVX, sem a Maria responder ao mérito (DEC-189, DEC-191).
- **Entre as páginas:** a conversa continua quando a pessoa troca de página. Ela fica guardada só na aba do
  navegador, sem cookie, e recomeça do zero ao fechar a aba.
- **O limite:** cada pessoa tem um limite de mensagens, como o que já existe no atendimento da Maria. Chegou ao limite,
  a Maria encerra com gentileza: se já tem o contato, diz que a equipe continua por ele; se não tem, pede uma última
  vez ou indica o formulário. O limite é conferido do lado da Maria, nunca só no navegador. Sem conta e sem cadastro.
- **A Política:** a conversa e o serviço de IA que responde entram na Política no PR de código que liga a conversa;
  o pedido de apagar continua indo a `privacidade@avxautomacao.com.br`.

## Os toques

| Caminho | Toques |
| --- | --- |
| Ver um aparelho em 3D no simulador | 1 (e 1 para voltar) |
| Abrir a conversa de qualquer página | 1 |
| Deixar o contato na conversa | 0 além das mensagens (ela pede; a pessoa escreve) |
| Do Início ao pedido pelo formulário | 5, como hoje (DEC-238) |
| Pelo simulador até o pedido | 8 a 9, como hoje; a conversa é opcional e não soma toque ao caminho |

## Questões abertas para o Jean

1. **Modelo só para as famílias com variação:** além do AVX-Touchpad 1 a 4, o AVX-Socket & Touch 1 e 2 e o
   AVX-Plus-1 e 2 também viram um modelo só, com a variação certa? Sugestão: sim, para o site ficar leve.
2. **O AVX-CamLift:** a DEC-232 diz que o site não leva foto nem vídeo do produto. Sugestão: ele fica sem imagem e
   sem 3D, só com o nome, até o Jean decidir o contrário.
3. **A Maria mexe no projeto?** Sugestão: ela só sugere ("quer que eu some 2 AVX-Touchpad 3 na sala?") e a pessoa
   confirma com 1 toque; ela nunca muda o projeto sem a confirmação.
4. **Como ela diz que a equipe chama depois:** a palavra "WhatsApp" não aparece no site. Sugestão: "a equipe da AVX
   entra em contato pelo telefone que você deixar".
5. **O limite:** quantas mensagens por pessoa? Sugestão: 30 mensagens por conversa e 2 conversas por dia vindas do
   mesmo aparelho, somando o mordomo do Início, dentro do mesmo teto de gasto de IA que já existe.
6. **Quando ela pede o contato:** sugestão: depois da primeira resposta útil (na segunda ou na terceira mensagem), e de
   novo uma única vez, como na regra acima.
7. **A primeira mensagem:** a conversa espera a pessoa escrever, ou a Maria diz "oi" quando a pessoa abre? Sugestão:
   ela cumprimenta ao abrir, com uma pergunta simples ("É para uma casa pronta ou em obra?"), e nunca abre sozinha.
