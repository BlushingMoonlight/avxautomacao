# Fluxo: o instalador e o AVX-CamLift

O instalador de câmera e alarme é um público novo no site da AVX. Até aqui, o site falava com quem vai morar na casa e
com o arquiteto. Este documento conta onde o instalador entra na árvore do site novo, o que ele lê e em que ordem, e o
caminho até reservar o lote 1 do **AVX-CamLift** (DEC-232). Não diz **como** nada aparece (regra do
[LEIA-ME.md](LEIA-ME.md)). É o passo 1 do método: depois vêm a pesquisa e a prancheta em HTML, e só então o código.

**O AVX-CamLift** é a câmera de teto retrátil da AVX. O corpo fica embutido no forro, e um mini atuador de 12 V move a
câmera. Ela desce quando a central de alarme arma, pela saída PGM. Ela sobe e fica sem energia quando a central
desarma. Recolhida, é um spot embutido no teto. O lote 1 é para a Tapo C200 e não tem rádio próprio: o comando é por
fio.

## Como o instalador chega

O Jean manda ao instalador, numa conversa particular fora do site, o link da página e o vídeo do produto, separados.
O link substitui o PDF que ia antes. O site não leva foto nem vídeo do produto por enquanto (DEC-232).

```mermaid
flowchart TD
  J[O Jean manda o link e, à parte, o vídeo<br/>numa conversa particular, fora do site] --> PV[A prévia do link<br/>título, uma frase e a arte da marca, sem foto]
  PV -- 1 toque --> P[A página do AVX-CamLift<br/>o endereço com a origem do link]
  P -- Reservar no lote 1, 1 toque --> R[A reserva, na própria página<br/>quantidade, câmeras, cidade e o contato]
  R -- Enviar, 1 toque --> M[A Maria: o workflow 95 dela<br/>grava no CRM e manda o e-mail ao encarregado]
  M --> E[A equipe da AVX fecha a reserva<br/>50% de entrada e nota fiscal]
  M -- com telefone --> MR[A Maria responde uma vez<br/>e tira dúvidas pelo conhecimento dela]
  P -. Q-002: quando a página for pública .-> G[Google e assistentes de IA]
  H[O Início do site novo<br/>a categoria AI Security] -. Q-002 .-> P
```

## 1. A árvore do site novo, antes e depois

A prancheta aprovada (`prototipo/site/`, DEC-231) tem três partes: o Início (H), o simulador (C) e o formulário de
contato (F). Os endereços que já existem continuam funcionando: `catalogo.html`, `guias/`, `material/`,
`privacidade.html` e `termos.html`.

**Antes:**

```
/                       o Início (H): a promessa, as sete categorias, como funciona, o formulário (F)
/catalogo.html          o simulador (C), que leva ao formulário
/guias/                 os guias (busca e IA)
/material/...           o material de vendas, só por link
/privacidade.html       a Política
/termos.html            os Termos
```

**Depois (a proposta):**

```
/                       igual
/instaladores/camera-retratil/   NOVO: a página do AVX-CamLift para o instalador, com a reserva do lote 1
/catalogo.html, /guias/, /material/..., /privacidade.html, /termos.html   iguais
```

- **Uma página só, na área do instalador** (`/instaladores/`). O produto é vendido ao instalador, não a quem vai morar
  na casa. A condição de lote, o preço e a conta do instalador fazem sentido só para ele. Por isso a página nasce na
  área dele, e não como mais um aparelho do simulador.
- **O endereço não leva o nome do produto.** O nome AVX-CamLift é provisório (DEC-232), e o endereço nasce definitivo.
  Com "camera-retratil", o link que o Jean já mandou continua valendo se o nome mudar.
- **`/instaladores/` sozinho** não vira página agora: com um produto só, ela seria um passo a mais. Ela entra quando
  houver um segundo produto para o instalador (Q-001).
- **A categoria certa é AI Security.** É onde o produto entra no Início quando a página for pública (Q-002). Enquanto
  for só por link, o Início não aponta para ela.
- **O simulador não muda.** Ele monta o projeto da casa com a AVX. O AVX-CamLift entra pelo instalador.

## 2. O que o instalador lê, nesta ordem

A ação principal da página é **"Reservar no lote 1"**. Ela fica disponível desde a abertura, para quem já viu o vídeo
e já decidiu. A mesma ação volta no fim, depois das condições do lote. A ordem é a de uma página de venda para um
profissional: o problema, a prova, como funciona, o encaixe no trabalho dele, as condições e a chamada.

| # | Parte | O que responde | De onde vem |
| --- | --- | --- | --- |
| 1 | **A abertura** | O que é, em uma frase: "a câmera interna que some no forro". Recolhida e sem energia quando há pessoas; desce quando a central de alarme arma. Logo depois, "Reservar no lote 1" | DEC-232 |
| 2 | **O problema** | O mercado cresce, mas a câmera interna trava na privacidade. Os números de mercado, cada um com a fonte junto (ABESE, Jornal da Band, Aalborg University, U.S. News), conferidos de novo na pesquisa | A pesquisa (passo 2) |
| 3 | **Como funciona** | Os três estados: recolhida (dentro do forro, sem energia, a aparência de um spot), descendo (a central arma, a câmera liga, inicia e só então desce) e estendida (abaixo do forro, operando pelo app dela). Desarmou: ela sobe até o fim do curso, e a energia da câmera é cortada | O produto |
| 4 | **A integração** | A central decide: a saída PGM programada para acompanhar o armado e o desarmado, ou por horário, por um botão de contato seco ou por uma automação. A PGM só dá o sinal; quem move o motor é a fonte de 12 V do AVX-CamLift. "Confira o modo de acionamento no manual de cada central." | O produto |
| 5 | **Onde vender** | Os clientes dele que recusaram câmera interna: residência, alto padrão e arquitetura, escritório e clínica, loja e showroom, e a base de alarme que ele já tem. Junto, o uso responsável: nunca em banheiro, quarto de terceiros, vestiário, área de descanso de funcionários nem imóvel anunciado no Airbnb (que proíbe câmera interna desde 30/04/2024, com a fonte) | DEC-232 |
| 6 | **O comparativo** | O que o cliente tem hoje: a câmera aparente, o modo privacidade (a lente vira, a câmera fica) e o elevador importado sob encomenda (com o preço e a fonte), contra o AVX-CamLift, que some e fica sem energia | A pesquisa (passo 2) |
| 7 | **A conta dele** | Um ponto a mais por obra: o preço do lote, a câmera que ele já compra e a mão de obra dele, com um exemplo de preço ao cliente. Diz que cada instalador define o próprio preço | DEC-232 |
| 8 | **A ficha técnica** | A câmera (Tapo C200 no lote 1), o forro (gesso, drywall ou madeira), o furo, o espaço acima do forro, o curso, o tempo de subida e de descida, a energia (tomada até a fonte de 12 V inclusa), o comando (cabo de 2 vias até a PGM ou o botão), a rede (Wi-Fi 2,4 GHz no ponto), a garantia e "sem rádio próprio: o comando é por fio" (a frase sobre a homologação da câmera é a **Q-008**) | As medidas: **Q-005** |
| 9 | **O lote 1** | R$ 890 por unidade, mínimo de 5, 50% de entrada na reserva, entrega em 30 a 45 dias, com nota fiscal. Depois, "Reservar no lote 1" de novo | DEC-232 |
| 10 | **As garantias, separadas** | O AVX-CamLift tem garantia de 90 dias, própria do produto vendido ao instalador. Os "5 anos de garantia com check-ups anuais inclusos" são dos projetos de automação da AVX, não deste produto. A página diz as duas coisas, para ninguém confundir | DEC-232 |
| 11 | **O fim** | A assinatura da AVX e os links da Política e dos Termos | Padrão de marca |

- **Uma ação principal só:** "Reservar no lote 1". Não há outra chamada (nem o simulador, nem "Iniciar Projeto").
- **Nenhum número sem fonte**, nenhuma medida inventada, e nada de "[XX]": a ficha só vai ao ar com as medidas do
  produto do Jean (Q-005).
- **Nada de "comissão" nem de "reserva técnica"**, nem para negar. "Margem" pode.
- **Quem atende é "a equipe da AVX".** O site não cita o Jean pelo nome e não tem o número dele nem link de conversa.

## 3. A reserva do lote 1

A reserva fica **na própria página**, logo depois do lote 1, e não no formulário do Início. O instalador chega por um
link, no celular, e já leu as condições: mandar ele para outra página seria um passo a mais.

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
- **"Enviar a reserva" é o envio do formulário**, e não uma segunda chamada: a ação principal é uma só, "Reservar no
  lote 1", que aparece na abertura e de novo depois do lote 1.
- **Do link a "Reservar no lote 1": 2 toques. Do link à reserva enviada: 3 toques** (abrir, "Reservar no lote 1" e enviar), mais os campos.
- **A reserva não cobra nada.** Ela pede a reserva. A equipe da AVX responde para fechar, com a entrada de 50% e a nota
  fiscal. A página diz isso antes de enviar.
- **O caminho dos dados é o do formulário do site** (DEC-230): o envio vai direto à Maria, pelo workflow 95 dela, com
  o mesmo cabeçalho de origem. Só vão os campos que o 95 já aceita. A quantidade e as câmeras vão escritas no começo da
  mensagem, como o resumo do simulador ("Reserva do lote 1 do AVX-CamLift: 10 unidades. Câmeras que mais instalo:
  ..."). O tipo de pedido é a **Q-003**.
- **A origem vai com o envio**, no campo de origem que o envio do formulário do site já monta e que o 95 já aceita: a
  página, o site de onde a pessoa veio e a campanha do link (`utm_campaign=camlift-lote1`). Nenhum campo novo. Assim a Maria e a equipe sabem que é um instalador e de qual envio ele veio.
- **O que a pessoa vê depois de enviar:** o agradecimento e o que acontece agora (a equipe da AVX responde para fechar
  a reserva). Se nada der certo, ela vê o erro e tenta de novo, como no formulário do site.
- **Nada é guardado no navegador**, e nada vai à AVX antes de enviar.
- **A Política:** a reserva coleta os mesmos dados do formulário do site, para a mesma finalidade (responder ao
  pedido), e vai ao mesmo destino (a Maria). Sai do instalador uma informação nova: a quantidade e as câmeras, escritas
  na mensagem. A Política ganha uma linha no PR do código, se o texto atual não cobrir (Q-006).

## 4. A Maria

O conhecimento da Maria (`maria/conhecimento.md` e `perguntas.json`) ganha o AVX-CamLift no PR do código, para ela
responder os instaladores que vierem pela reserva:

- o que é, como funciona e a integração pela PGM;
- a câmera do lote 1 e a ficha (com as medidas da Q-005);
- as condições do lote 1 e a garantia de 90 dias, separada dos 5 anos dos projetos;
- o uso responsável;
- o que ela nunca diz: preço diferente do lote 1, prazo diferente de 30 a 45 dias, medida que não está na ficha,
  câmera compatível além da Tapo C200, e qualquer frase sobre homologação além da que o Jean aprovar na Q-008.

A Maria não fecha a reserva e não cobra a entrada. Ela passa à equipe da AVX.

Hoje o conhecimento diz que a AVX não tem tabela de preços e que o preço sai na proposta. O AVX-CamLift é a exceção:
o lote 1 tem preço público para o instalador. As perguntas do AVX-CamLift ficam fora do FAQ do site (`site: não`),
porque o FAQ é do Início, que fala com quem vai morar na casa.

## 5. A prévia do link

O link vai numa conversa particular, então a prévia é a primeira coisa que o instalador vê. Toda página do site novo
tem prévia: título, uma frase, o endereço e uma imagem da marca.

A do AVX-CamLift fica assim:

- o título é "AVX-CamLift para instaladores";
- a frase é a da abertura;
- a imagem é uma arte da marca, sem foto do produto (DEC-232).

A página não tem nada que impeça o leitor da prévia de abrir o link.

## 6. A página entra no Google?

A proposta é que não entre agora. A página fica **só por link**: fora da busca e do sitemap, mas aberta a quem tem o
link e ao leitor da prévia. Ela vira pública por decisão do Jean, quando houver o vídeo e as fotos próprios (Q-002).
Os motivos:

- sem foto nem vídeo, a página não se sustenta sozinha para quem chega pela busca;
- o preço do lote é o do instalador: quem vai morar na casa e acha a página no Google vê o preço do lote, que é do instalador;
- o lote 1 é uma pré-venda com mínimo de 5 unidades, e não uma loja.

Enquanto for só por link, ela é a exceção à regra "página nova entra no sitemap", como o `material/`: tem a marca de
fora da busca, e o `verificar_site.mjs` passa a aceitá-la assim no passo 3. O endereço é o mesmo antes e depois. Abrir para a busca é só tirar a marca de "fora da busca", pôr no sitemap e
apontar a categoria AI Security do Início para ela.

## Os toques, juntos

| Ação | Quem | Conta |
| --- | --- | --- |
| Do link ao começo da página | Instalador | 1 |
| Do link a "Reservar no lote 1" | Instalador | 2 (abrir, "Reservar no lote 1") |
| Do link à reserva enviada | Instalador | 3, mais os campos |
| Responder à reserva | A Maria, uma vez, com telefone; a equipe da AVX, pelo e-mail que a Maria manda | No e-mail ao encarregado |

## O que muda nos outros lugares (nos passos seguintes)

- **A pesquisa e a prancheta (passo 2).** Como fabricantes e distribuidores apresentam um produto a instaladores
  (página de produto B2B, ficha, condição de lote). Os números de mercado e o preço do elevador importado, conferidos de
  novo, com a fonte e a data. A prancheta das partes novas no padrão da prancheta aprovada, em 390, 820 e 1024 px.
- **O código (passo 3)**, num PR próprio:
  - o site novo inteiro, com a página do instalador;
  - a prévia em toda página;
  - os endereços antigos funcionando;
  - o sitemap conforme a Q-002;
  - o conhecimento da Maria;
  - a Política, se precisar (Q-006);
  - o `verificar_site.mjs`. Hoje ele lê "garantia de 90 dias" como se fosse o claim dos 5 anos e acusa. Ele passa a
    aceitar a garantia do AVX-CamLift só na página dele, e só junto da frase que separa as duas garantias.

## Questões abertas para o Jean

- **Q-001.** O endereço `/instaladores/camera-retratil/`, sem o nome provisório do produto, nasce definitivo? A
  sugestão é sim, e `/instaladores/` sozinho vira página só com um segundo produto.
- **Q-002.** A página fica só por link (fora do Google e do sitemap) até haver o vídeo e as fotos próprios? A sugestão
  é sim, pelos motivos da seção 6. Quando abrir, ela entra no Início pela categoria AI Security.
- **Q-003.** O tipo de pedido da reserva. Hoje o formulário só oferece os tipos residenciais (DEC-102). A sugestão é
  um tipo novo, "Instalador: AVX-CamLift", para a Maria e a equipe separarem as reservas. Nesse caso, o workflow 95 da
  Maria precisa aceitar o valor novo: um PR no repositório da Maria, que entra antes do PR do código. A outra saída, a
  mais rápida, é o tipo "Outro", sem mexer na Maria, com a reserva escrita na mensagem.
- **Q-004.** A página cita escritório, clínica, loja e showroom como clientes do instalador. Isso não muda a DEC-102
  (os projetos da AVX continuam só residenciais), porque quem instala lá é o instalador? A sugestão é sim, e a página
  diz isso só na parte "Onde vender".
- **Q-005. As medidas, no produto pronto.** Para a ficha técnica do lote 1, com a Tapo C200, faltam:
  1. o diâmetro do furo no forro, em mm;
  2. o espaço livre acima do forro, em cm, que o corpo pede;
  3. o curso: quanto a câmera desce abaixo da linha do forro, em mm;
  4. o tempo de descida e o de subida, em segundos.

  Se alguma ainda não foi medida, diga qual. Sem esses números a ficha não vai ao ar, e nenhum número é inventado.
- **Q-006.** Escrever a quantidade e as câmeras na mensagem conta como coleta nova para a Política? A sugestão é que
  não: é o conteúdo do pedido, que a Política já cobre. A revisão do PR do código confere.
- **Q-007.** A pré-venda vai também ao arquiteto? Seria outro link, para outro público, sem o preço de instalador. A
  sugestão é não neste lote: o caminho do arquiteto continua o do material para arquitetos.
- **Q-008.** A ficha pode dizer "a câmera mantém a homologação Anatel do fabricante", como no material que veio com o
  produto? É uma frase regulatória num site público. A sugestão é dizer só "sem rádio próprio: o comando é por fio",
  que é fato do produto, e deixar a homologação da câmera de fora.
