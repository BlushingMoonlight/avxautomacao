---
titulo: Assistentes de voz na casa inteligente: o que eles ouvem, guardam e controlam
titulo-busca: Assistente de voz na casa inteligente e privacidade | AVX
descricao: O que os assistentes de voz da Amazon, do Google e da Apple guardam do que você fala, como apagar as gravações e o que muda sem internet.
endereco: assistentes-de-voz-na-casa
tema: tecnologia
pesquisa-alvo: assistente de voz na casa inteligente e privacidade
publicado-em: 2026-12-05
revisado-em: 2026-12-09
atualizado-em: 2026-12-23
rascunho: não
relacionados: casa-que-funciona-sem-internet, cameras-seguranca-e-privacidade, matter-thread-zigbee-wifi
perguntas:
  - pergunta: O assistente de voz fica ouvindo tudo o que eu falo?
    resposta: Os fabricantes dizem que o aparelho fica em espera, ouvindo só a palavra de ativação, e que nada é enviado antes dela. Depois da palavra, o pedido vai para a nuvem do fabricante.
  - pergunta: Como apagar as gravações do assistente de voz?
    resposta: Pelo aplicativo do próprio assistente, na área de privacidade: dá para ver, apagar e, em alguns, escolher não guardar as gravações. Confira o ajuste depois de cada atualização grande.
  - pergunta: A Siri grava o que eu falo?
    resposta: Desde agosto de 2019, a Apple diz que não guarda as gravações de áudio da Siri por padrão. Enviar o áudio para melhorar o serviço é uma opção que a pessoa liga nos ajustes.
  - pergunta: O assistente de voz funciona com Matter?
    resposta: Os três grandes ecossistemas aceitam aparelhos Matter, cada um com a sua central (uma caixa de som, uma tela ou um aparelho de TV). Pelo multi-admin, o mesmo aparelho pode aparecer no assistente e no aplicativo da automação.
  - pergunta: O comando de voz funciona sem internet?
    resposta: Na maior parte dos pedidos, não: a Alexa, por exemplo, manda todos os pedidos à nuvem desde 2025. Numa casa com central local, o interruptor, o aplicativo na rede da casa e as automações continuam sem internet.
---
:::resposta-curta
Os assistentes de voz da Amazon, do Google e da Apple ficam em espera ouvindo a palavra de ativação e, depois dela, mandam o pedido para a nuvem do fabricante. Cada um tem um ajuste para não guardar ou apagar as gravações. Na automação, eles entram como mais um jeito de comandar a casa, pelo Matter, e param quando a internet cai.
:::

## O que cada assistente diz que faz com a sua voz

:::tabela O que os fabricantes dizem sobre a voz
| Assistente | Antes da palavra de ativação | Depois | Gravações |
| --- | --- | --- | --- |
| Google | Em espera, sem enviar nada aos servidores | O pedido vai ao Google | Não guarda áudio por padrão; guardar é opção |
| Amazon | Nada é guardado nem enviado | O pedido vai à nuvem, que confere a palavra de novo | Desde 28/03/2025, todo pedido vai à nuvem |
| Apple | Em espera | Parte é tratada no aparelho, parte vai à Apple | Não guarda áudio por padrão desde 2019; enviar é opção |
:::

O Google diz que o assistente fica em espera até ouvir a ativação e que, em espera, não manda o que você fala aos servidores dele ([fonte: Google, privacidade do Assistente](https://support.google.com/assistant/answer/11091714?hl=en)). A Amazon diz que nenhum áudio é guardado nem enviado antes da palavra de ativação ([fonte: Amazon, Alexa e privacidade](https://www.amazon.com/gp/help/customer/display.html?nodeId=GVP69FUJ48X9DK8V)), mas desde 28/03/2025 acabou a opção que processava a voz no próprio Echo, por causa dos recursos de IA generativa ([fonte: TechCrunch, 2025](https://techcrunch.com/2025/03/15/amazons-echo-will-send-all-voice-recordings-to-the-cloud-starting-march-28)). A Apple anunciou em 2019 que "would no longer retain audio recordings of Siri interactions" por padrão ([fonte: Apple Newsroom, 2019](https://www.apple.com/newsroom/2019/08/improving-siris-privacy-protections/)).

## Como os assistentes se ligam à automação

Os três aceitam aparelhos Matter, cada um com a sua central:

- **Apple Home:** pede uma central da casa para os acessórios Matter; para os Thread, uma central com Thread, como o Apple TV 4K ou o HomePod mini ([fonte: Apple, Matter](https://support.apple.com/102135)).
- **Google Home:** pede uma central compatível com Matter na rede, que seja também roteador de borda Thread se houver aparelhos Thread ([fonte: Google, Matter](https://support.google.com/googlehome/answer/12391458)).
- **Alexa:** o Echo é o administrador Matter que liga os aparelhos localmente, por Wi-Fi ou Thread ([fonte: Amazon Developer, Matter](https://developer.amazon.com/en-US/docs/alexa/smarthome/matter-support.html)).

Pelo "multi-admin" do Matter, o mesmo aparelho pode ser usado por mais de uma plataforma ao mesmo tempo ([fonte: CSA, Matter FAQ, 2026](https://csa-iot.org/all-solutions/matter/matter-faq/)): a automação da casa comanda as cenas, e o assistente vira mais um jeito de pedir.

## A voz é dado pessoal

Pela LGPD, dado biométrico vinculado a uma pessoa é dado sensível (art. 5º, II) ([fonte: Lei nº 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)). A voz vira biometria quando é usada para reconhecer quem fala. Por isso vale saber quem guarda o áudio, por quanto tempo e como apagar.

:::passos
- Abra o aplicativo do assistente e procure a área de privacidade.
- Veja o histórico de voz e apague o que não quer guardar.
- Desligue o envio de gravações para melhorar o serviço, se ele estiver ligado.
- Escolha a exclusão automática do histórico, onde houver.
- Repita a conferência depois de cada atualização grande do assistente.
:::

:::na-avx
Na AVX, a casa responde pela voz, pelo app no celular e por um toque no interruptor. Os assistentes de voz entram como compatibilidade, sem vínculo oficial com as marcas. Na Central de Controle, processamento 100% local — a casa funciona com ou sem internet. Os assistentes de voz de terceiros dependem da internet deles; o interruptor da parede, não.
:::

As marcas citadas pertencem aos seus donos. Compatibilidade, sem vínculo oficial.

:::perguntas
:::

:::cartao-de-guia matter-thread-zigbee-wifi
:::

:::chamada
:::

## Fontes

- [Google, How Google Assistant is designed for your privacy](https://support.google.com/assistant/answer/11091714?hl=en)
- [Amazon, Alexa, Echo Devices and Your Privacy](https://www.amazon.com/gp/help/customer/display.html?nodeId=GVP69FUJ48X9DK8V)
- [TechCrunch, Echo e as gravações de voz na nuvem, 2025](https://techcrunch.com/2025/03/15/amazons-echo-will-send-all-voice-recordings-to-the-cloud-starting-march-28)
- [Apple Newsroom, Improving Siri's privacy protections, 2019](https://www.apple.com/newsroom/2019/08/improving-siris-privacy-protections/)
- [Apple, Pair and manage your Matter accessories](https://support.apple.com/102135)
- [Google, Prepare your smart home for Matter](https://support.google.com/googlehome/answer/12391458)
- [Amazon Developer, Understand Smart Home Matter Support](https://developer.amazon.com/en-US/docs/alexa/smarthome/matter-support.html)
- [Connectivity Standards Alliance, Matter FAQ, 2026](https://csa-iot.org/all-solutions/matter/matter-faq/)
- [Lei nº 13.709/2018 (LGPD), Planalto](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)
