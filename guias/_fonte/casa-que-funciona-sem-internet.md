---
titulo: Casa inteligente funciona se a internet cair? O que muda com o processamento local
descricao: O que acontece com a automação quando a internet ou a nuvem do fabricante cai, o que é processamento local e como escolher um sistema que continua funcionando.
endereco: casa-que-funciona-sem-internet
tema: tecnologia
pesquisa-alvo: casa inteligente funciona sem internet
publicado-em: 2026-12-05
revisado-em: 2026-12-05
rascunho: não
relacionados: matter-thread-zigbee-wifi, assistentes-de-voz-na-casa, cameras-seguranca-e-privacidade
perguntas:
  - pergunta: Casa inteligente funciona se a internet cair?
    resposta: Depende de onde o comando é processado. Aparelhos que dependem da nuvem do fabricante param; os que são comandados por uma central dentro da casa continuam funcionando, inclusive as cenas e os sensores.
  - pergunta: O que é processamento local na automação?
    resposta: É quando a central que executa os comandos e as regras fica dentro da casa e fala direto com os aparelhos, sem passar por um servidor na internet.
  - pergunta: O que acontece com o assistente de voz sem internet?
    resposta: A Alexa, por exemplo, manda os pedidos para a nuvem desde 2025. Sem internet, o comando por voz desses assistentes para; o interruptor, o aplicativo na rede da casa e as automações locais continuam.
  - pergunta: Se a empresa fechar, minha automação para de funcionar?
    resposta: Se o sistema depende da nuvem da empresa, pode parar, como aconteceu com a Insteon em 2022. Com processamento local e padrões abertos, a casa continua funcionando.
  - pergunta: Matter funciona sem internet?
    resposta: Sim. O Matter é uma tecnologia de conexão local, pela rede Wi-Fi ou Thread da casa. O controle local continua; a internet entra para o comando de fora de casa e para os recursos de nuvem.
---
:::resposta-curta
Uma casa inteligente só continua funcionando sem internet quando o comando é processado dentro dela, por uma central local. Quando cada pedido vai à nuvem do fabricante, uma queda da internet, do servidor dele ou o fim da empresa deixam a casa sem resposta. Já aconteceu, mais de uma vez, com marcas grandes.
:::

## Quando a nuvem cai, a casa cai junto

Em 07/12/2021, uma falha na região US-EAST-1 da Amazon Web Services (AWS) começou às 7h30 (horário do Pacífico), e alguns serviços só voltaram por volta das 18h40 ([fonte: AWS, 2021](https://aws.amazon.com/message/12721/)). Ficaram fora, entre outros, o aplicativo das câmeras e do alarme Ring, a Alexa e o serviço dos robôs aspiradores da iRobot ([fonte: Android Central, 2021](https://androidcentral.com/ring-and-parts-aws-are-down-right-now)).

Em outubro de 2025, uma condição de corrida no DNS do DynamoDB, na mesma região, derrubou de novo uma parte da internet ([fonte: AWS, 2025](https://aws.amazon.com/message/101925)). Às 13h15 (horário do leste dos EUA) do dia 20, ainda não dava para pedir à Alexa "to turn off lights in your home" ([fonte: Engadget, 2025](https://www.engadget.com/big-tech/aws-fell-on-its-face-knocking-many-apps-websites-and-games-offline-142935040.html)).

Quando a empresa some, o problema é permanente. Em abril de 2022, a Insteon desligou os servidores sem avisar os clientes, e os aparelhos que dependiam da nuvem dela pararam ([fonte: The Register, 2022](https://www.theregister.com/2022/04/19/insteon_cloud_shutdown/)).

## Local e nuvem: como saber a diferença

:::tabela Comando na nuvem e comando local
| Pergunta | Na nuvem do fabricante | Numa central local |
| --- | --- | --- |
| Por onde o comando passa | Sai da casa, vai ao servidor e volta | Fica na rede da casa |
| Sem internet | O aplicativo e as rotinas param | As cenas, os sensores e o interruptor continuam |
| Se a empresa fechar | Os aparelhos podem parar | A central continua comandando |
| De fora de casa | Funciona com internet | Funciona com internet, por um acesso seguro |
:::

Uma plataforma aberta como o Home Assistant separa as integrações de nuvem, que exigem "an active internet connection", das locais, com "direct communication with device" ([fonte: Home Assistant, 2016](https://www.home-assistant.io/blog/2016/02/12/classifying-the-internet-of-things/)).

## Os padrões abertos são locais

O Matter foi feito para funcionar dentro da casa: "Matter is a local connectivity technology" ([fonte: CSA, Matter FAQ, 2026](https://csa-iot.org/all-solutions/matter/matter-faq/)). A integração Matter do Home Assistant controla os aparelhos "on your local Wi-Fi or Thread network", e "There is no requirement to have an IPv6-enabled internet connection" ([fonte: Home Assistant, Matter](https://www.home-assistant.io/integrations/matter/)). O Thread, a rede de baixo consumo que o Matter usa, não tem ponto único de falha e se refaz sozinho ([fonte: Thread Group, 2026](https://www.threadgroup.org/What-is-Thread/Thread-Benefits)).

A voz é a exceção. Desde 28/03/2025, a Amazon deixou de oferecer a opção que processava a voz no próprio Echo, e os pedidos à Alexa passaram a ir para a nuvem ([fonte: TechCrunch, 2025](https://techcrunch.com/2025/03/15/amazons-echo-will-send-all-voice-recordings-to-the-cloud-starting-march-28)).

:::para-conferir Antes de escolher o sistema
- Onde fica a central que executa as regras: dentro da casa ou na internet?
- O interruptor da parede funciona mesmo se a central ou a rede falhar?
- Quais funções param sem internet, por escrito?
- Os aparelhos seguem um padrão aberto ou só falam com um aplicativo?
- O que acontece com a casa se o fornecedor sair do mercado?
:::

:::na-avx
Na Central de Controle, processamento 100% local — a casa funciona com ou sem internet. Sem internet, param o mordomo e o acesso de fora de casa, e os assistentes de voz de terceiros, que dependem da internet deles; o interruptor da parede funciona sempre. Os dados da casa ficam na própria casa, na Central de Controle.
:::

As marcas citadas pertencem aos seus donos. Compatibilidade, sem vínculo oficial.

:::perguntas
:::

:::cartao-de-guia o-que-e-automacao-residencial
:::

## Fontes

- [AWS, Summary of the AWS Service Event in US-EAST-1, 2021](https://aws.amazon.com/message/12721/)
- [Android Central, Ring e partes da AWS fora do ar, 2021](https://androidcentral.com/ring-and-parts-aws-are-down-right-now)
- [AWS, post-event summary, 2025](https://aws.amazon.com/message/101925)
- [Engadget, a queda da AWS, 2025](https://www.engadget.com/big-tech/aws-fell-on-its-face-knocking-many-apps-websites-and-games-offline-142935040.html)
- [The Register, o desligamento da nuvem da Insteon, 2022](https://www.theregister.com/2022/04/19/insteon_cloud_shutdown/)
- [Home Assistant, Classifying the Internet of Things, 2016](https://www.home-assistant.io/blog/2016/02/12/classifying-the-internet-of-things/)
- [Home Assistant, integração Matter](https://www.home-assistant.io/integrations/matter/)
- [Connectivity Standards Alliance, Matter FAQ, 2026](https://csa-iot.org/all-solutions/matter/matter-faq/)
- [Thread Group, Thread Benefits, 2026](https://www.threadgroup.org/What-is-Thread/Thread-Benefits)
- [TechCrunch, Echo e as gravações de voz na nuvem, 2025](https://techcrunch.com/2025/03/15/amazons-echo-will-send-all-voice-recordings-to-the-cloud-starting-march-28)

:::chamada
:::
