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

## Uma parada

```mermaid
flowchart TD
  R["A pessoa rola (a rolagem é sempre a do navegador)"] --> N["A parada chega: a imagem troca, e o aplicativo mostra o ambiente"]
  N --> Q{"A pessoa já mexeu neste ambiente?"}
  Q -- "não" --> X["A casa age uma vez (a luz, a cortina, a porta)"]
  Q -- "sim" --> Y["Fica como ela deixou"]
  X --> T["O aplicativo muda a imagem na hora"]
  Y --> T
```

- **Toques:** **0** para ver a noite inteira; **1** para mudar uma luz, a cortina ou a tela. No celular, o primeiro controle de
  cada ambiente fica sempre à mão, e "Abrir o app" (+1) mostra o resto.
- **A casa age uma vez** ao chegar na parada; depois, só a pessoa. Na Central, a internet cai e volta quando a pessoa
  segue adiante, a não ser que ela tenha mexido.
- **O aplicativo**, com três abas: *Ambiente* (segue a parada), *Casa* (1 toque leva a página ao ambiente) e *Maria*. É uma
  demonstração: nada dali comanda uma casa de verdade, e o site nunca diz o nome da plataforma por trás dele.
- **O 3D:** um aparelho pequeno por parada, girando devagar; arrastar gira. Nenhum botão.
- **O que é baixado:** a parada da vez e as vizinhas. O 3D só entra quando chega a primeira parada que tem aparelho.
- **Menos movimento (DEC-144), sem JavaScript ou no celular deitado:** cada parada é uma imagem comum, já acesa, com o texto
  embaixo. Com JavaScript, o aplicativo é um bloco no fim da casa; sem ele, não aparece.
- **Sem o 3D:** fica a imagem fixa do aparelho.

## A Maria em dois lugares, que não se confundem

| Onde | Quem é ali | O que faz |
| --- | --- | --- |
| A aba *Maria*, dentro do aplicativo | A assistente da casa de demonstração | Muda a luz, a cortina, o ar e as cenas da casa da página |
| O botão "Fale com a AVX", no canto da casa e, abaixo de 1024 px, também no menu, e o convite "Só uma dúvida? Converse agora" | A assistente da AVX | Tira dúvidas e passa o contato à equipe |

- **O botão do canto fica à vista em toda parada**, embaixo do aplicativo; no celular, é um balão no canto da folha do
  aplicativo. Nunca cobre o aplicativo, o aviso de cookies nem um campo do formulário (ali, ele sai da frente, e o convite
  fica ao lado).
- **O convite** aparece perto da chamada, no alto e no fim da casa, e ao lado do formulário. Toques: **1** para abrir a conversa.
- **Quem responde, dito com todas as letras:** na hora, a Maria, que é assistente virtual; a equipe da AVX continua a conversa
  quando a pessoa pede. O site não promete atendente ao vivo.
- **Fora do ar (DEC-249):** nem o botão nem o convite aparecem.
- **A aba Maria** fala com o workflow 98, no modo mordomo, só com a Maria no ar, e então mostra que é uma IA e a Política
  (DEC-251). Sem ela, responde o intérprete da página, só sobre o que esta casa tem: as luzes, a cortina do living, o ar da
  suíte, a porta, a tela e as cenas. Um contato escrito ali com a Maria no ar vai à equipe; sem ela, a resposta indica o
  formulário.
- **É uma conversa só (DEC-243)**, com o mesmo identificador, só na aba do navegador.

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
