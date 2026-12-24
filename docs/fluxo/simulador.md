# Fluxo: o simulador, com o 3D dos aparelhos e a Maria

O que muda no simulador (`catalogo.html`) e em todas as páginas do site, sem visual (o passo 1 do método). **Aprovado
pelo Jean em 17/12/2026**, com todas as sugestões aceitas (o fim do documento); é a base da prancheta e o que as
sessões do Claude e o revisor seguem. A decisão é a DEC-239; o simulador
continua o da prancheta aprovada (DEC-231) e do acabamento (DEC-238).

## Quem usa e o que precisa resolver

- **Quem vai morar na casa:** ver cada aparelho de perto antes de pôr no projeto, e ter ajuda para montar o projeto sem
  saber de automação.
- **O arquiteto:** conferir o aparelho e tirar dúvida rápida enquanto monta o projeto de um cliente.
- **A AVX:** conhecer quem já chegou ao simulador (quem chega lá tem interesse) e ficar com o contato, para a equipe
  continuar a conversa depois.

## O caminho no simulador (DEC-258)

```mermaid
flowchart TD
  N["Dá o nome ao primeiro ambiente"] --> L["Soma os aparelhos, categoria por categoria<br/>(os nomes das 7 categorias, no alto da lista, levam a cada uma)"]
  L --> B{"Na barra que acompanha a lista"}
  B -- "troca o ambiente" --> L
  B -- "Criar outro ambiente" --> N
  B -- "Ver resumo" --> R["Revê o projeto"]
  R --> P["Baixa o PDF"]
  R --> F["Pede a proposta: o projeto vai na mensagem do formulário"]
```

- **Trocar de ambiente não perde o lugar:** a pessoa troca pela barra que acompanha a lista e continua na mesma
  categoria. Pelos nomes dos ambientes, no começo da página, também se troca.
- **O que se faz com o ambiente atual** (clonar e excluir) vem depois de criar, com o nome dele escrito; o excluir por
  último, com a confirmação.
- **O projeto na mensagem do formulário** (que leva até 3.000 letras): inteiro quando cabe; o que não cabe vai compacto,
  com todos os ambientes, os aparelhos e as quantidades, sem a descrição de cada um; se nem assim couber, com o total de
  cada ambiente e o total de cada aparelho. Nos dois casos, a tela avisa e pede para mandar também o PDF. O texto deixa
  folga para a pessoa completar, e nada é cortado no caminho.
- **O PDF** diz a data, os totais, que é uma referência para a conversa (não é orçamento nem proposta) e a assinatura da
  marca.

## Parte 1: o 3D ao lado de cada aparelho

- O que a pessoa vê: ao lado de cada aparelho da lista, uma imagem do modelo (o tamanho vem na prancheta).
- Um toque na imagem: ela vira o 3D do aparelho, no mesmo lugar e do mesmo tamanho; a pessoa gira com o dedo e
  aproxima e afasta com a pinça. Outro toque (ou sair dali) volta à imagem.
- Toques: **1** para ver em 3D, **1** para voltar; o giro e a aproximação são gestos. Somar o aparelho ao ambiente
  continua igual, e ver o 3D não soma nada.
- **O AVX-Touchpad 1 a 4** é um modelo só, com o número certo de teclas em cada um (1, 2, 3 ou 4), uma
  embaixo da outra (DEC-253). O mesmo vale para
  as famílias com variação parecida (o AVX-Socket & Touch 1 e 2, o AVX-Plus-1 e 2), como decidido (item 1 do fim).
- A página abre sem esperar nenhum 3D: cada modelo só carrega quando a pessoa toca na imagem.
- Com o pedido de menos movimento (DEC-144), o 3D aparece parado, e só gira pelo gesto.
- No teclado, a imagem recebe o foco, abre com a tecla Enter e gira pelas setas.
- O AVX-Suporte Retrátil (DEC-247): é um produto de AI Security como os outros, com imagem, 3D (desenho em escala, aberto, nunca foto
  do produto) e quantidade. Vem só o mecanismo, sem câmera.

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
  sugere, e a pessoa decide (item 3 do fim).
- **Em qualquer página:** no computador, um atalho discreto no canto abre a mesma conversa. Ele sai da frente do texto,
  da chamada e do formulário que passam por baixo dele, e não abre sozinho. Abaixo de 1024 px (o celular e o iPad em pé), fora
  da casa do Início não há atalho: a conversa abre pelo "Fale com a AVX" do menu (2 toques) e pelos convites.
- **Na lista do simulador (DEC-258):** o atalho sai da frente dos aparelhos, para nunca ficar em cima do que soma e tira;
  ali, a conversa abre pela barra que acompanha a lista.
- **No Início (DEC-265):** o atalho fica à vista em toda parada da casa, embaixo do aplicativo (no celular, um balão no canto da
  folha dele), e o convite "Só uma dúvida? Converse agora", perto da chamada e do formulário, abre a mesma conversa.
- **Só quando está no ar (DEC-249):** ao abrir a primeira página, o site pergunta à Maria, uma vez por aba e sem mandar
  nada da pessoa, se a conversa está no ar. Desligada, no limite, sem resposta ou sem rede, o atalho e a entrada do
  simulador não aparecem, e o caminho é o formulário, como sempre. Ligada do lado da Maria, ela aparece na próxima aba
  aberta, sem mudar o site.
- **A aba Assistente do aplicativo**, no Início, é outra: o Mordomo ou a Ava, da casa de demonstração, numa conversa separada ([`inicio.md`](inicio.md)).

### O que vale na conversa

- **Os botões (DEC-263):** antes de a conversa abrir, o visitante não sabe quem é a Maria, e nenhum botão usa o nome
  dela: o atalho do canto e a barra do simulador dizem "Fale com a AVX", e a entrada da montagem, "Montar com ajuda".
  Nenhum promete uma pessoa. O nome aparece com a conversa aberta.
- **Quem é:** "Maria, assistente da AVX". Ela não se anuncia como robô a cada mensagem, mas, perguntada a sério se é
  pessoa ou IA, diz que é uma assistente virtual, uma IA da AVX, e segue ajudando.
- **O contato:** ela pede o nome e um telefone ou e-mail logo depois da primeira ajuda útil; se a pessoa não quiser,
  ela continua ajudando e pede de novo uma vez, quando o projeto já tiver aparelhos ou antes do fim do limite. O
  contato vai à Maria pelo mesmo caminho protegido do formulário (o cabeçalho de origem, a armadilha contra robô e o
  limite), com a origem da visita (DEC-238) e o resumo do projeto montado. A equipe da AVX chama a pessoa depois.
- **Sem WhatsApp no site:** nem link, nem número, nem a palavra na tela, também nas respostas da Maria (item 4 do fim). O canal de entrada continua o formulário, e agora também a conversa.
- **O que ela diz:** só o que está em `maria/conhecimento.md`. Preço, desconto, prazo de obra e fechamento são sempre
  da reunião com a equipe da AVX. Os claims seguem a redação fechada. Ela nunca diz o nome da plataforma
  de automação por trás do app.
- **Reclamação e imprensa:** vão direto à equipe da AVX, sem a Maria responder ao mérito (DEC-189, DEC-191).
- **Entre as páginas:** a conversa continua quando a pessoa troca de página. Ela fica guardada só na aba do
  navegador, sem cookie, e recomeça do zero ao fechar a aba.
- **O limite:** cada pessoa tem um limite de mensagens (item 5 do fim), como o que já existe no atendimento da Maria. Chegou ao limite,
  a Maria encerra com gentileza: se já tem o contato, diz que a equipe continua por ele; se não tem, pede uma última
  vez ou indica o formulário. A mensagem que passou do limite não entra, nem o contato que estiver nela: ela sai da
  conversa, e o aviso diz que não foi enviada (DEC-249). O limite é conferido do lado da Maria, nunca só no navegador. Sem conta e sem cadastro.
- **A Política:** a conversa e o serviço de IA que responde entram na Política no PR de código que liga a conversa;
  o pedido de apagar continua indo a `privacidade@avxautomacao.com.br`.

## Os toques

| Caminho | Toques |
| --- | --- |
| Ver um aparelho em 3D no simulador | 1 (e 1 para voltar) |
| Trocar de ambiente, de qualquer ponto da lista | 2 (abrir a escolha e escolher) |
| Ir a uma categoria, do alto da lista | 1 |
| Abrir a conversa de qualquer página | 1 |
| Deixar o contato na conversa | 0 além das mensagens (ela pede; a pessoa escreve) |
| Do Início ao pedido pelo formulário | 5, como hoje (DEC-238) |
| Pelo simulador até o pedido | 8 a 9, como hoje; a conversa é opcional e não soma toque ao caminho |

## Decidido em 17/12/2026

O Jean aprovou este fluxo e aceitou todas as sugestões (DEC-239):

1. **Modelo só para as famílias com variação:** sim. Além do AVX-Touchpad 1 a 4, o AVX-Socket & Touch 1 e 2 e o
   AVX-Plus-1 e 2 também viram um modelo só, com a variação certa, para o site ficar leve.
2. **O AVX-Suporte Retrátil:** tem imagem, 3D e quantidade, como os outros (DEC-240 e DEC-247).
3. **A Maria mexe no projeto?** Ela só sugere ("quer que eu some 2 AVX-Touchpad 3 na sala?") e a pessoa confirma com
   1 toque; ela nunca muda o projeto sem a confirmação.
4. **Como ela diz que a equipe chama depois:** "a equipe da AVX entra em contato pelo telefone que você deixar".
5. **O limite:** 20 mensagens por conversa (a da Maria e a do assistente da casa de demonstração contam cada uma a sua), e um número pequeno de conversas por dia vindas do mesmo aparelho; o número exato fica com a Maria, que confere do lado dela.
6. **Quando ela pede o contato:** depois da primeira resposta útil (na segunda ou na terceira mensagem), e de novo uma
   única vez, como na regra acima.
7. **A primeira mensagem:** ela cumprimenta quando a pessoa abre a conversa, com uma pergunta simples ("É para uma casa
   pronta ou em obra?"), e nunca abre sozinha.
