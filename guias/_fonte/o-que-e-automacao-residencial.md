---
titulo: O que é automação residencial e o que ela faz no dia a dia
descricao: O que a automação residencial controla numa casa, como as partes conversam entre si, o que muda entre o comando local e a nuvem e por onde começar.
endereco: o-que-e-automacao-residencial
tema: casa
pesquisa-alvo: o que é automação residencial
publicado-em: 2026-12-05
revisado-em: 2026-12-05
rascunho: não
perguntas:
  - pergunta: O que é automação residencial?
    resposta: É ligar a iluminação, as cortinas, a climatização, o som, os sensores e a parte elétrica da casa a uma central, para que tudo seja comandado num lugar só (pelo celular, pela voz, pelo interruptor ou sozinho, por horário e presença).
  - pergunta: Qual a diferença entre casa inteligente e automação residencial?
    resposta: Na prática, os dois nomes falam da mesma coisa. Costuma-se chamar de casa inteligente o conjunto de aparelhos conectados, e de automação o projeto que faz esses aparelhos trabalharem juntos, com cenas e regras.
  - pergunta: O que dá para automatizar numa casa?
    resposta: Iluminação, cortinas e persianas, climatização, som e TV, tomadas, sensores de presença, de abertura, de vazamento, de gás e de fumaça, e o alarme. Os padrões abertos do setor cobrem a maior parte delas.
  - pergunta: Casa inteligente funciona sem internet?
    resposta: Depende de onde o comando é processado. Aparelho que depende da nuvem do fabricante para quando a internet cai; o que é comandado por uma central dentro da casa continua funcionando.
  - pergunta: Automação residencial vale a pena?
    resposta: Vale quando resolve uma rotina real da casa (acordar, sair, chegar, dormir, viajar) e quando o sistema continua funcionando sem a internet e sem depender de um único fabricante.
---
:::resposta-curta
Automação residencial é ligar a iluminação, as cortinas, a climatização, o som, os sensores e a parte elétrica da casa a uma central, para comandar tudo num lugar só e deixar a casa agir sozinha nas rotinas do dia: acordar, sair, chegar, dormir e viajar. O ponto que mais pesa na escolha é onde o comando é processado: dentro da casa ou na nuvem de um fabricante.
:::

## O que a automação controla

A automação deixou de ser um acessório e virou parte da instalação da casa. A norma brasileira de cabeamento estruturado residencial, a ABNT NBR 16264, atende a três grupos de aplicação: "tecnologias da informação e telecomunicações (ICT); tecnologias de broadcast (BCT); e automação residencial (AR)" ([fonte: Target Normas, 2014](https://www.normas.com.br/visualizar/artigo-tecnico/2181/nbr-16264-cabeamento-estruturado-residencial)).

Os padrões abertos do setor mostram o tamanho do assunto. O Matter, criado pela Connectivity Standards Alliance (CSA), nasceu em 2022 cobrindo iluminação e elétrica, climatização, cortinas e persianas, sensores de segurança, fechaduras, mídia e TVs ([fonte: CSA, 2022](https://csa-iot.org/newsroom/matter-arrives/)). A versão 1.5, de novembro de 2025, acrescentou câmeras, toldos, portões e portas de garagem ([fonte: CSA, 2025](https://csa-iot.org/newsroom/matter-1-5-introduces-cameras-closures-and-enhanced-energy-management-capabilities/)).

:::tabela O que cada parte da casa faz numa rotina
| Parte da casa | Exemplo no dia a dia |
| --- | --- |
| Iluminação | A luz do corredor acende baixa de madrugada, só quando alguém passa |
| Cortinas e persianas | As cortinas abrem devagar no horário de acordar |
| Climatização | O ar-condicionado liga antes de a família chegar e desliga quando o quarto fica vazio |
| Multimídia | Uma cena de cinema baixa a luz, fecha a cortina e liga o som |
| Sensores | Um vazamento debaixo da pia avisa no celular e pode fechar o registro |
| Elétrica | As tomadas mostram o consumo e desligam o que ficou ligado ao sair |
:::

## Como as partes conversam

Toda automação tem três peças: os aparelhos (interruptores, motores, sensores), a rede que liga esses aparelhos (fio, Wi-Fi ou redes de rádio de baixo consumo, como Zigbee e Thread) e uma central que recebe os comandos e executa as regras. A pessoa comanda pelo aplicativo, pela voz, pelo interruptor da parede ou não comanda nada: a casa age sozinha, por horário, presença ou sensor.

## Local ou nuvem: a diferença que mais importa

O Home Assistant, uma plataforma aberta de automação, separa as integrações em dois grupos: as de nuvem, que exigem "an active internet connection", e as locais, com "direct communication with device" ([fonte: Home Assistant, 2016](https://www.home-assistant.io/blog/2016/02/12/classifying-the-internet-of-things/)). Na primeira, cada comando sai da casa, vai ao servidor do fabricante e volta. Na segunda, o comando fica dentro de casa.

A internet chega a quase todas as casas, mas não para sempre nem sem falhas: era usada em 93,6% dos domicílios em 2024 ([fonte: Teletime, citando o IBGE, 2025](https://teletime.com.br/24/07/2025/internet-chega-a-93-dos-domicilios-mas-51-milhoes-de-lares-seguem-offline/)). Os padrões abertos novos nasceram locais: "Matter is a local connectivity technology", e só o comando de fora de casa pede um controlador na casa ligado à internet ([fonte: CSA, Matter FAQ, 2026](https://csa-iot.org/all-solutions/matter/matter-faq/)).

:::aviso
Antes de comprar, pergunte o que continua funcionando quando a internet cai e o que acontece se o fabricante sair do mercado. Interruptor que só responde pelo aplicativo é um risco na primeira queda de rede.
:::

## Por onde começar

:::passos
- Liste as rotinas da casa: acordar, sair, chegar, receber visitas, dormir, viajar.
- Marque o que incomoda hoje: luz esquecida acesa, sol forte numa janela, quarto quente na hora de dormir.
- Descubra em que momento a casa está: projeto, obra ou pronta (cada um pede um caminho).
- Escolha uma central que funcione dentro da casa e um sistema que não prenda você a um único aplicativo.
- Comece pelos ambientes mais usados e deixe a infraestrutura pronta para crescer.
:::

:::na-avx
A AVX liga Iluminação, Cortinas & Persianas, Climatização, Multimídia, AI Security e Elétrica & Acabamentos à Central de Controle, comandados por um único App AVX, pela voz e pelo interruptor. Na Central de Controle, processamento 100% local — a casa funciona com ou sem internet. Sem internet, param só o mordomo e o acesso de fora de casa; o interruptor da parede funciona sempre. Os assistentes de voz de terceiros dependem da internet deles.
:::

:::perguntas
:::

## Fontes

- [Target Normas, NBR 16264: cabeamento estruturado residencial, 2014](https://www.normas.com.br/visualizar/artigo-tecnico/2181/nbr-16264-cabeamento-estruturado-residencial)
- [Connectivity Standards Alliance, Matter Arrives, 2022](https://csa-iot.org/newsroom/matter-arrives/)
- [Connectivity Standards Alliance, Matter 1.5, 2025](https://csa-iot.org/newsroom/matter-1-5-introduces-cameras-closures-and-enhanced-energy-management-capabilities/)
- [Connectivity Standards Alliance, Matter FAQ, 2026](https://csa-iot.org/all-solutions/matter/matter-faq/)
- [Home Assistant, Classifying the Internet of Things, 2016](https://www.home-assistant.io/blog/2016/02/12/classifying-the-internet-of-things/)
- [Teletime, internet em 93% dos domicílios (IBGE, PNAD Contínua TIC), 2025](https://teletime.com.br/24/07/2025/internet-chega-a-93-dos-domicilios-mas-51-milhoes-de-lares-seguem-offline/)

:::chamada
:::
