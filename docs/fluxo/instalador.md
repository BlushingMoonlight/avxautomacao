# Fluxo: o instalador e o AVX-CamLift

O instalador de câmera e alarme é um público novo no site da AVX. Até aqui, o site falava com quem vai morar na casa e
com o arquiteto. Este documento conta:

- onde o instalador entra na árvore do site novo;
- o que ele lê, e em que ordem;
- o caminho até reservar o lote 1 do **AVX-CamLift** (DEC-232 e DEC-233).

Não diz **como** nada aparece (regra do [LEIA-ME.md](LEIA-ME.md)). É o passo 1 do método, aprovado pelo Jean em
10/12/2026 com as respostas às Q-001 a Q-008 (DEC-233). Depois dele vêm a pesquisa e a prancheta em HTML, e só então o
código (a partir de 14/12/2026, DEC-232).

**O AVX-CamLift** é a câmera de teto retrátil da AVX:

- o corpo fica embutido no forro, e um mini atuador de 12 V move a câmera;
- a câmera desce quando a central de alarme arma, pela saída PGM;
- ela sobe e fica sem energia quando a central desarma;
- recolhida, é um spot embutido no teto;
- o lote 1 é para a Tapo C200 e não tem rádio próprio: o comando é por fio.

## Como o instalador chega

Ele chega por três caminhos, e os três levam à mesma página do produto:

1. **O link que o Jean manda** numa conversa particular, fora do site, com o vídeo do produto à parte. O link substitui
   o PDF que ia antes.
2. **A área do instalador**, pelo menu do site.
3. **A categoria AI Security** do Início, e a busca e os assistentes de IA. As duas páginas são públicas (DEC-233).

```mermaid
flowchart TD
  J[O Jean manda o link e, à parte, o vídeo<br/>numa conversa particular, fora do site] --> PV[A prévia do link<br/>título, uma frase e a arte da marca]
  PV -- 1 toque --> P
  B[Google e assistentes de IA] --> A
  B --> P
  H[O Início do site novo] -- Para instaladores, no menu --> A[A área do instalador<br/>/instaladores/]
  H -- a categoria AI Security --> P
  A -- o AVX-CamLift, 1 toque --> P[A página do AVX-CamLift<br/>/instaladores/camera-retratil/]
  P -- Reservar no lote 1, 1 toque --> R[A reserva, na própria página<br/>quantidade, câmeras, cidade e o contato]
  R -- Enviar a reserva, 1 toque --> M[A Maria: o workflow 95 dela<br/>grava no CRM e manda o e-mail ao encarregado]
  M --> E[A equipe da AVX fecha a reserva<br/>confirma as medidas do ponto, 50% de entrada e nota fiscal]
  M -- com telefone --> MR[A Maria responde uma vez<br/>e tira dúvidas pelo conhecimento dela]
```

## 1. A árvore do site novo, antes e depois

A prancheta aprovada (`prototipo/site/`, DEC-231) tem três partes:

- o Início (H);
- o simulador (C);
- o formulário de contato (F).

Os endereços que já existem continuam funcionando: `catalogo.html`, `guias/`, `material/`, `privacidade.html` e
`termos.html`.

**Antes:**

```
/                       o Início (H): a promessa, as sete categorias, como funciona, o formulário (F)
/catalogo.html          o simulador (C), que leva ao formulário
/guias/                 os guias (busca e IA)
/material/...           o material de vendas, só por link
/privacidade.html       a Política
/termos.html            os Termos
```

**Depois:**

```
/                                 o Início: o menu ganha "Para instaladores", e a categoria AI Security cita o AVX-CamLift
/instaladores/                    NOVO: a área do instalador, a porta do profissional, com os produtos para ele
/instaladores/camera-retratil/    NOVO: a página do AVX-CamLift, com a ficha e a reserva do lote 1
/catalogo.html, /guias/, /material/..., /privacidade.html, /termos.html   iguais
```

- **A estrutura nasce definitiva (DEC-233).** A área do instalador nasce com o AVX-CamLift como o primeiro produto.
  As duas páginas entram no Google e no sitemap, com a prévia do link e os dados estruturados.
- **O endereço não leva o nome do produto.** O nome AVX-CamLift é provisório (DEC-232). Com "camera-retratil", os
  links já mandados continuam valendo se o nome mudar.
- **O preço do lote fica na área do instalador.** É a área do profissional, o padrão do mercado. Fora dela, o site não
  mostra o preço: nem o Início, nem a categoria AI Security, nem o simulador.
- **O produto aparece também na categoria AI Security** do Início, com o nome, uma frase e o caminho para a página dele,
  dizendo que é vendido a instaladores.
- **O simulador não muda.** Ele monta o projeto da casa com a AVX. O AVX-CamLift entra pelo instalador.
- **A página não tem foto nem vídeo do produto.** Ela é completa assim, com desenhos e a marca. O vídeo e as fotos
  entram quando o Jean quiser, sem pendência.

## 2. A área do instalador (`/instaladores/`)

A porta do profissional: quem é, o que a AVX oferece a ele e os produtos. A ação principal é abrir o produto.

| # | Parte | O que responde |
| --- | --- | --- |
| 1 | **A abertura** | Para quem é: o instalador de câmera e alarme e o integrador. Em uma frase: produtos da AVX para o instalador vender e instalar na base de clientes dele |
| 2 | **Os produtos** | Um por produto, nesta ordem: o nome, o que ele resolve em uma frase, a condição do lote em curso e o caminho para a página dele. Hoje, só o AVX-CamLift: "lote 1: R$ 890 por unidade, mínimo de 5" |
| 3 | **Como funciona a compra** | Em três passos: o instalador reserva pela página do produto; a equipe da AVX responde, confirma as medidas do ponto e fecha com 50% de entrada; a AVX entrega no prazo do lote, com nota fiscal |
| 4 | **O suporte** | Quem atende é a equipe da AVX, pelo formulário da página do produto e pelo `sac@` |
| 5 | **O fim** | A assinatura da AVX e os links da Política e dos Termos |

- Da área ao produto: **1 toque**. Do Início à área: **2 toques** (o menu e "Para instaladores").
- A área não tem formulário: a reserva é por produto, na página dele.

## 3. A página do produto: o que o instalador lê, nesta ordem

A ação principal da página é **"Reservar no lote 1"**. Ela aparece já na abertura, para quem viu o vídeo e já decidiu.
A mesma ação volta no fim, depois das condições do lote. A ordem é a de uma página de venda para um profissional: o
problema, a prova, como funciona, o encaixe no trabalho dele, as condições e a chamada.

| # | Parte | O que responde | De onde vem |
| --- | --- | --- | --- |
| 1 | **A abertura** | O que é, em uma frase: "a câmera interna que some no forro". Recolhida e sem energia quando há pessoas; desce quando a central de alarme arma. Logo depois, "Reservar no lote 1" | DEC-232 |
| 2 | **O problema** | O mercado cresce, mas a câmera interna trava na privacidade. Os números de mercado, cada um com a fonte junto, conferidos de novo na pesquisa | A pesquisa (passo 2) |
| 3 | **Como funciona** | Três estados, num desenho. **Recolhida:** dentro do forro, sem energia, com a aparência de um spot. **Descendo:** a central arma, a câmera liga, inicia e só então desce. **Estendida:** abaixo do forro, operando pelo app dela. Ao desarmar, ela sobe até o fim do curso, e a energia da câmera é cortada | O produto |
| 4 | **A integração** | A central decide, de quatro jeitos: a saída PGM programada para acompanhar o armado e o desarmado; por horário; por um botão de contato seco; ou por uma automação. A PGM só dá o sinal; quem move o motor é a fonte de 12 V do AVX-CamLift. "Confira o modo de acionamento no manual de cada central." | O produto |
| 5 | **Onde vender** | Os clientes dele que recusaram câmera interna: residência, alto padrão e arquitetura, escritório e clínica, loja e showroom, e a base de alarme que ele já tem. Junto, o uso responsável: nunca em banheiro, quarto de terceiros, vestiário, área de descanso de funcionários nem imóvel anunciado no Airbnb (que proíbe câmera interna, com a fonte) | DEC-232, DEC-233 |
| 6 | **O comparativo** | O que o cliente tem hoje, contra o AVX-CamLift, que some e fica sem energia: a câmera aparente; o modo privacidade (a lente vira, a câmera fica); e o elevador importado sob encomenda, com o preço e a fonte | A pesquisa (passo 2) |
| 7 | **A conta dele** | Um ponto a mais por obra: o preço do lote, a câmera que ele já compra e a mão de obra dele, com um exemplo de preço ao cliente. Diz que cada instalador define o próprio preço | DEC-232 |
| 8 | **A ficha técnica** | Primeiro, o que vale para todas: o forro (gesso, drywall ou madeira); a energia (tomada até a fonte de 12 V inclusa); o comando (cabo de 2 vias até a PGM ou o botão); a rede (Wi-Fi 2,4 GHz no ponto); "sem rádio próprio: o comando é por fio, e a câmera mantém a homologação Anatel do fabricante"; e a garantia. Depois, **uma tabela por câmera compatível**. No lote 1, a Tapo C200, com as medidas publicadas pelo fabricante e a fonte. O furo, o espaço acima do forro e o curso acompanham o tamanho da câmera e são confirmados pela equipe da AVX no pedido | DEC-233 |
| 9 | **O lote 1** | R$ 890 por unidade, mínimo de 5, 50% de entrada na reserva, entrega em 30 a 45 dias, com nota fiscal. Depois, "Reservar no lote 1" de novo | DEC-232 |
| 10 | **As garantias, separadas** | O AVX-CamLift tem garantia de 90 dias, própria do produto vendido ao instalador. Os "5 anos de garantia com check-ups anuais inclusos" são dos projetos de automação da AVX, não deste produto. A página diz as duas coisas, para ninguém confundir | DEC-232 |
| 11 | **A reserva** | A seção 4 | DEC-233 |
| 12 | **O fim** | A assinatura da AVX e os links da Política e dos Termos | Padrão de marca |

- **Uma ação principal só:** "Reservar no lote 1". Não há outra chamada: nem o simulador, nem "Iniciar Projeto".
- **Nenhum número sem fonte**, nenhuma medida inventada, nada de "[XX]". As medidas da câmera são as do fabricante, com
  a fonte. As do ponto (o furo, o espaço acima do forro e o curso) a equipe confirma no pedido, para a câmera escolhida.
- **Nada de "comissão" nem de "reserva técnica"**, nem para negar. "Margem" pode.
- **Quem atende é "a equipe da AVX".** O site não cita o Jean pelo nome e não tem o número dele nem link de conversa.

## 4. A reserva do lote 1

A reserva fica **na própria página do produto**, logo depois do lote 1, e não no formulário do Início. O instalador
chega pelo celular e já leu as condições: mandá-lo para outra página seria um passo a mais.

| Passo | O que ele faz | Conta |
| --- | --- | --- |
| Abrir o link | Chega na página pela prévia do link | 1 toque |
| Ir à reserva | "Reservar no lote 1", na abertura ou depois do lote 1: leva à reserva, na mesma página | 1 toque |
| Quantidade | Quantas unidades, a partir de 5 | 1 (digitar conta como 1) |
| Câmeras | As câmeras que ele mais instala, em texto livre | 1 |
| O contato | Nome, e-mail, telefone (opcional), estado e cidade, como no formulário do site | 1 por campo |
| Enviar | "Enviar a reserva" | 1 toque |

- **Quantidade abaixo de 5:** a reserva não sai, e a pessoa lê, ao lado da quantidade, que o lote 1 pede no mínimo 5
  unidades.
- **"Enviar a reserva" é o envio do formulário**, e não uma segunda chamada. A ação principal é uma só, "Reservar no
  lote 1", que aparece na abertura e de novo depois do lote 1.
- **Do link a "Reservar no lote 1": 2 toques. Do link à reserva enviada: 3 toques** (abrir, "Reservar no lote 1" e
  enviar), mais os campos.
- **A reserva não cobra nada.** Ela pede a reserva. A equipe da AVX responde para fechar: confirma as medidas do ponto,
  pede a entrada de 50% e emite a nota fiscal. A página diz isso antes de enviar.
- **O caminho dos dados é o do formulário do site** (DEC-230). O envio vai direto à Maria, pelo workflow 95 dela, com o
  mesmo cabeçalho de origem. Só vão os campos que o 95 já aceita.
  - O tipo de pedido é **"Outro"** (DEC-233): nada de código liga a Maria a um produto.
  - A quantidade e as câmeras vão escritas no começo da mensagem, como o resumo do simulador ("Reserva do lote 1 do
    AVX-CamLift: 10 unidades. Câmeras que mais instalo: ...").
- **A origem vai com o envio**, no campo de origem que o envio do formulário do site já monta e que o 95 já aceita: a
  página, o site de onde a pessoa veio e a campanha do link (`utm_campaign=camlift-lote1` no link que o Jean manda).
  Nenhum campo novo.
- **O que a pessoa vê depois de enviar:** o agradecimento e o que acontece agora (a equipe da AVX responde para fechar
  a reserva). Se nada der certo, ela vê o erro e tenta de novo, como no formulário do site.
- **Nada é guardado no navegador**, e nada vai à AVX antes de enviar.
- **A Política não muda** (DEC-233). A reserva coleta os mesmos dados do formulário do site, para a mesma finalidade
  (responder ao pedido), e vai ao mesmo destino (a Maria). A quantidade e as câmeras são o conteúdo da mensagem, que a
  Política já cobre.

## 5. A Maria

A Maria sabe tudo da AVX pelo conhecimento dela (`maria/conhecimento.md` e `perguntas.json`), e o AVX-CamLift entra lá
no PR do código. Assim ela responde os instaladores que vierem pela reserva:

- o que é, como funciona e a integração pela PGM;
- a câmera do lote 1 e a ficha: as medidas do fabricante, e as do ponto confirmadas pela equipe no pedido;
- as condições do lote 1 e a garantia de 90 dias, separada dos 5 anos dos projetos;
- que a câmera mantém a homologação Anatel do fabricante, porque o AVX-CamLift não tem rádio próprio;
- o uso responsável.

O que ela nunca diz: preço diferente do lote 1, prazo diferente de 30 a 45 dias, medida que não está na ficha, e
câmera compatível além das da ficha.

A Maria não fecha a reserva e não cobra a entrada. Ela passa à equipe da AVX.

Hoje o conhecimento diz que a AVX não tem tabela de preços e que o preço sai na proposta. O AVX-CamLift é a exceção:
o lote 1 tem preço público, na área do instalador. As perguntas do AVX-CamLift ficam fora do FAQ do Início
(`site: não`), porque o Início fala com quem vai morar na casa e não mostra o preço do lote.

## 6. A prévia do link e a busca

Toda página do site novo tem prévia: título, uma frase, o endereço e uma imagem da marca.

**As prévias novas:**

| Página | Título | Frase | Imagem |
| --- | --- | --- | --- |
| Área do instalador | "AVX para instaladores" | A da abertura da área | A arte da marca |
| Página do produto | "AVX-CamLift para instaladores" | A da abertura do produto | Uma arte da marca, sem foto do produto |

As duas páginas entram no Google e no sitemap. Elas levam os dados estruturados da página e, no produto, os do
produto e do lote. Os assistentes de IA leem as duas pelo robots, como os guias.

## Os toques, juntos

| Ação | Quem | Conta |
| --- | --- | --- |
| Do link ao começo da página do produto | Instalador | 1 |
| Do link a "Reservar no lote 1" | Instalador | 2 (abrir, "Reservar no lote 1") |
| Do link à reserva enviada | Instalador | 3, mais os campos |
| Do Início à área do instalador | Visitante | 2 (o menu, "Para instaladores") |
| Da área à página do produto | Instalador | 1 |
| Do Início ao produto, pela categoria AI Security | Visitante | 1 |
| Responder à reserva | A Maria, uma vez, com telefone; a equipe da AVX, pelo e-mail que a Maria manda | No e-mail ao encarregado |

## O que muda nos outros lugares (nos passos seguintes)

- **A pesquisa e a prancheta (passo 2):**
  - como fabricantes e distribuidores apresentam um produto a instaladores (a página de produto B2B, a ficha e a
    condição de lote);
  - os números de mercado, o preço do elevador importado e as medidas da Tapo C200 conferidos de novo, com a fonte e a
    data;
  - a prancheta da área e da página do produto no padrão da prancheta aprovada, em 390, 820 e 1024 px.
- **O código (passo 3)**, num PR próprio, na segunda etapa, a partir de 14/12/2026 (DEC-232):
  - o site novo inteiro, com a área e a página do produto;
  - a prévia em toda página;
  - os endereços antigos funcionando;
  - o sitemap com as duas páginas novas;
  - o conhecimento da Maria;
  - o `verificar_site.mjs`. Hoje ele lê "garantia de 90 dias" como se fosse o claim dos 5 anos e acusa. Ele passa a
    aceitar a garantia do AVX-CamLift só na página dele, e só junto da frase que separa as duas garantias.

## Questões respondidas (DEC-233, 10/12/2026)

- **Q-001.** A estrutura nasce definitiva, sem estado provisório. A área `/instaladores/` nasce com o AVX-CamLift
  como o primeiro produto, e a página dele fica em `/instaladores/camera-retratil/`.
- **Q-002.** As duas páginas entram no Google e no sitemap, e o produto aparece também na categoria AI Security. O
  preço do lote fica na área do instalador. A página é completa sem foto nem vídeo, e o vídeo e as fotos entram quando
  o Jean quiser.
- **Q-003.** O tipo de pedido é "Outro". A Maria sabe do AVX-CamLift pelo conhecimento, sem código que a ligue ao
  produto.
- **Q-004.** Confirmado: escritório, clínica e loja podem ser clientes do instalador, e os projetos da AVX continuam só
  residenciais (DEC-102).
- **Q-005.** As medidas seguem o padrão de cada tamanho de câmera. A ficha é uma tabela por câmera compatível. No lote
  1, a Tapo C200, com as medidas publicadas pelo fabricante e a fonte. O furo, o espaço acima do forro e o curso a
  equipe confirma no pedido.
- **Q-006.** Não é coleta nova: a quantidade e as câmeras vão no campo de mensagem, que a Política já cobre.
- **Q-007.** Só o instalador, por enquanto.
- **Q-008.** Confirmado: a ficha diz "a câmera mantém a homologação Anatel do fabricante".
