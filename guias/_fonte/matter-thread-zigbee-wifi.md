---
titulo: Matter, Thread, Zigbee, Z-Wave e Wi-Fi: o que muda para a sua casa
titulo-busca: Matter, Thread, Zigbee, Z-Wave e Wi-Fi: diferenças | AVX
descricao: A diferença entre Matter, Thread, Zigbee, Z-Wave e Wi-Fi, sem jargão: para que serve cada um, por que importa o selo da Anatel e o que perguntar.
endereco: matter-thread-zigbee-wifi
tema: tecnologia
pesquisa-alvo: diferença entre Matter, Thread, Zigbee e Wi-Fi
publicado-em: 2026-12-05
revisado-em: 2026-12-05
atualizado-em: 2026-12-23
rascunho: não
relacionados: casa-que-funciona-sem-internet, infraestrutura-eletrica-e-rede, automacao-sem-obra, como-escolher-empresa-de-automacao
perguntas:
  - pergunta: O que é Matter na casa inteligente?
    resposta: É um padrão aberto, da Connectivity Standards Alliance, para os aparelhos de marcas diferentes conversarem entre si dentro da casa. Funciona pela rede Ethernet, Wi-Fi e Thread, e um mesmo aparelho pode ser usado por vários aplicativos.
  - pergunta: Qual a diferença entre Zigbee e Wi-Fi?
    resposta: O Zigbee é uma rede em malha de baixo consumo, feita para sensores a pilha e interruptores. O Wi-Fi tem mais banda e serve para câmeras, TVs e aparelhos que gastam mais energia.
  - pergunta: O que é Thread e preciso de um roteador Thread?
    resposta: O Thread é uma rede em malha de baixo consumo, baseada em IPv6, usada pelo Matter. Ela precisa de um roteador de borda Thread na casa, que costuma vir dentro da central ou de uma caixa de som inteligente.
  - pergunta: Z-Wave funciona no Brasil?
    resposta: Existe uma faixa de frequência de Z-Wave usada no Brasil, mas cada aparelho precisa ser da versão certa para a região e ter a homologação da Anatel. Confira os dois antes de comprar.
  - pergunta: Como saber se um aparelho é homologado pela Anatel?
    resposta: Procure o selo e o número de homologação na embalagem, no manual ou no próprio aparelho. Sem a homologação, o produto de telecomunicação não pode ser vendido nem usado no Brasil.
---
:::resposta-curta
O Wi-Fi serve para o que precisa de banda (câmeras, TVs); o Zigbee e o Thread são redes em malha de baixo consumo, para sensores e interruptores; o Z-Wave é uma rede parecida, em outra faixa. O Matter não é uma rede: é a língua comum que faz aparelhos de marcas diferentes conversarem dentro da casa, sobre Wi-Fi, Thread e Ethernet.
:::

## As redes, uma por uma

:::tabela As redes da casa inteligente
| Rede | Como funciona | Para quê |
| --- | --- | --- |
| Wi-Fi | A rede da casa, com mais banda e mais consumo | Câmeras, TVs, som, eletrodomésticos |
| Thread | Malha IPv6 de baixo consumo, sobre o IEEE 802.15.4 | Sensores, fechaduras, interruptores |
| Zigbee | Malha de baixo consumo, sobre o IEEE 802.15.4 | Sensores a pilha, interruptores, lâmpadas |
| Z-Wave | Malha de baixo consumo, abaixo de 1 GHz | Sensores e módulos, conforme a região |
| Ethernet | Cabo | Central, rack, TVs e pontos fixos |
:::

O **Thread** é um "Internet Protocol version 6 (IPv6) based mesh network", sem ponto único de falha, e os aparelhos Thread "don't need proprietary gateways or translators" ([fonte: Thread Group, 2026](https://www.threadgroup.org/What-is-Thread/Thread-Benefits)). Não precisam de ponte de uma marca só, mas a rede Thread precisa de um roteador de borda, que a liga à rede da casa; ele costuma vir dentro da central ou de uma caixa de som inteligente.

O **Zigbee** usa o IEEE 802.15.4, em 2,4 GHz e abaixo de 1 GHz, com malha "self-healing"; a página da CSA já fala do Zigbee 4.0 e do Zigbee PRO 2023 ([fonte: CSA, Zigbee, 2026](https://csa-iot.org/all-solutions/zigbee/)).

## O Matter: a língua comum

O Matter 1.0 saiu em 04/10/2022 e roda "over Ethernet, Wi-Fi, and Thread", usando o Bluetooth LE para colocar o aparelho na rede ([fonte: CSA, 2022](https://csa-iot.org/newsroom/matter-arrives/)). O Matter 1.5, de 20/11/2025, acrescentou câmeras, toldos, portões e portas de garagem, ampliou as cortinas (as "closures") e trouxe as tarifas de energia ([fonte: CSA, 2025](https://csa-iot.org/newsroom/matter-1-5-introduces-cameras-closures-and-enhanced-energy-management-capabilities/)).

Duas coisas mudam para quem mora. A primeira: o Matter é local, "a local connectivity technology", e a internet só entra para o comando de fora de casa. A segunda é o "multi-admin", que "allows you to easily share devices across multiple platforms": o mesmo interruptor pode aparecer no aplicativo da central e no do assistente de voz ([fonte: CSA, Matter FAQ, 2026](https://csa-iot.org/all-solutions/matter/matter-faq/)). O Matter também recomenda o Thread para aparelhos de baixo consumo e o Wi-Fi para os de muita banda (mesma fonte).

## O selo da Anatel

Todo aparelho que transmite por rádio precisa de homologação. Ela é "ato privativo da Anatel", e vender ou usar produto de telecomunicação sem ela não é permitido; os exemplos oficiais incluem "controles remotos e roteadores" ([fonte: gov.br, Anatel](https://www.gov.br/pt-br/servicos/homologar-produtos-de-telecomunicacoes-anatel)). Isso vale para sensores, interruptores e centrais, nacionais ou importados.

O Wi-Fi em 6 GHz também muda: a partir de 01/03/2027, a Anatel limita o Wi-Fi à subfaixa de 5.925 a 6.425 MHz ([fonte: Teletime, 2026](https://teletime.com.br/13/08/2026/anatel-wi-fi-banda-inferior-6-ghz/)).

:::para-conferir Antes de comprar um aparelho
- Tem o selo e o número de homologação da Anatel?
- Fala Matter, Zigbee, Thread ou só o aplicativo do fabricante?
- Funciona sem a nuvem do fabricante, dentro da rede da casa?
- Se for Z-Wave, é a versão da região certa?
- A central que você vai usar conversa com essa rede?
:::

:::na-avx
Na AVX, a Central de Controle (o AVX-Pro-Server) conversa com os aparelhos dentro da própria casa; o AVX-Ethernet é o ponto de rede RJ45 gigabit. Na Central de Controle, processamento 100% local — a casa funciona com ou sem internet.
:::

:::perguntas
:::

:::cartao-de-guia casa-que-funciona-sem-internet
:::

:::chamada
:::

## Fontes

- [Thread Group, Thread Benefits, 2026](https://www.threadgroup.org/What-is-Thread/Thread-Benefits)
- [Connectivity Standards Alliance, Zigbee, 2026](https://csa-iot.org/all-solutions/zigbee/)
- [Connectivity Standards Alliance, Matter Arrives, 2022](https://csa-iot.org/newsroom/matter-arrives/)
- [Connectivity Standards Alliance, Matter 1.5, 2025](https://csa-iot.org/newsroom/matter-1-5-introduces-cameras-closures-and-enhanced-energy-management-capabilities/)
- [Connectivity Standards Alliance, Matter FAQ, 2026](https://csa-iot.org/all-solutions/matter/matter-faq/)
- [gov.br, Homologar produtos de telecomunicações (Anatel)](https://www.gov.br/pt-br/servicos/homologar-produtos-de-telecomunicacoes-anatel)
- [Teletime, Wi-Fi na banda inferior de 6 GHz, 2026](https://teletime.com.br/13/08/2026/anatel-wi-fi-banda-inferior-6-ghz/)
