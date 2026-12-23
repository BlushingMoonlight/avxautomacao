---
titulo: A infraestrutura elétrica e de rede que a automação residencial pede
titulo-busca: Infraestrutura elétrica para automação residencial | AVX
descricao: O que a NBR 5410 pede de DR e DPS, quem pode mexer na instalação pela NR-10 e o cabeamento (Cat6 ou Cat6A) e o Wi-Fi que a automação pede.
endereco: infraestrutura-eletrica-e-rede
tema: arquitetos
pesquisa-alvo: infraestrutura elétrica e de rede para automação residencial
publicado-em: 2026-12-05
revisado-em: 2026-12-05
atualizado-em: 2026-12-23
rascunho: não
relacionados: automacao-no-projeto-de-arquitetura, matter-thread-zigbee-wifi, casa-que-funciona-sem-internet
perguntas:
  - pergunta: DR é obrigatório em casa?
    resposta: Pela NBR 5410 de 2004, o DR de até 30 mA é obrigatório nos circuitos de locais com chuveiro ou banheira, nas tomadas externas e, nas casas, nos pontos de cozinhas, copas, lavanderias, áreas de serviço e garagens.
  - pergunta: Para que serve o DPS e quando ele é obrigatório?
    resposta: O DPS protege a instalação contra surtos, como os de raios. A NBR 5410 o torna obrigatório quando a alimentação é aérea em região com mais de 25 dias de trovoada por ano e quando há partes da instalação do lado de fora, e pede DPS também nas linhas de sinal.
  - pergunta: Qual norma vale para o cabeamento de rede de uma casa?
    resposta: A ABNT NBR 16264, de cabeamento estruturado residencial, que atende às telecomunicações, à TV e à automação residencial. A NBR 14565 é para edifícios comerciais.
  - pergunta: Cabo Cat6 ou Cat6A para casa?
    resposta: O Cat6 leva 10 Gbit/s só até 55 metros; o Cat6A chega aos 100 metros. Para os trechos longos até o rack, o Cat6A deixa a casa pronta para mais velocidade.
  - pergunta: Roteador em 2,4 GHz ou 5 GHz para casa inteligente?
    resposta: Os dois. O 2,4 GHz tem mais alcance e atravessa melhor as paredes, e é a faixa de muitos aparelhos de automação; o 5 GHz é mais rápido e fica para celulares, TVs e computadores.
---
:::resposta-curta
A automação pede uma instalação elétrica dentro da NBR 5410 (com DR e DPS onde a norma manda), neutro e espaço nas caixas, um quadro com folga, e uma rede cabeada pela NBR 16264 até um rack ventilado, com Wi-Fi em 2,4 GHz e 5 GHz cobrindo a casa. Quando uma empresa faz o serviço, a NR-10 exige que quem mexe na instalação seja qualificado, capacitado ou habilitado, e autorizado.
:::

## A NBR 5410: a edição de 2004 vale até sair a nova

A NBR 5410, de instalações elétricas de baixa tensão, está em revisão. A primeira consulta nacional foi de novembro de 2023 a fevereiro de 2024, uma segunda consulta foi considerada inevitável e, em setembro de 2025, a publicação estava prevista para o fim de 2026; está em discussão exigir o DR em todos os circuitos das casas ([fonte: O Setor Elétrico, 2025](https://www.osetoreletrico.com.br/?p=165324)). Até a nova sair, vale a edição de 2004.

### DR: proteção contra choque

O item 5.1.3.2.2 da NBR 5410:2004 torna obrigatório o DR de até 30 mA ([fonte: UDESC, Choque elétrico, 2024](https://udesc.br/arquivos/udesc/id_cpmenu/9731/choque_eletrico_8_24_17230551344501_9731.pdf)):

:::para-conferir Onde o DR é obrigatório (NBR 5410:2004)
- Circuitos de locais com chuveiro ou banheira.
- Tomadas em áreas externas.
- Tomadas internas que possam alimentar equipamentos do lado de fora.
- Nas casas, os pontos de cozinhas, copas, lavanderias, áreas de serviço e garagens.
:::

### DPS: proteção contra surtos

Pelo item 5.4.2.1.1, o DPS é obrigatório quando a alimentação é total ou parcialmente aérea em região com mais de 25 dias de trovoada por ano, e quando há partes da instalação do lado de fora; o item 5.4.2.2 pede DPS também nas linhas de sinal, como telefone, dados e vídeo ([fonte: UDESC, Proteção contra sobretensões](https://udesc.br/arquivos/udesc/id_cpmenu/9731/PROTE__O_CONTRA_SOBRETENS_ES_11_21_17218291520081_9731.pdf)). Numa casa automatizada, a central e os módulos ficam ligados o tempo todo: o DPS ajuda a proteger esse investimento.

O risco é real. O Anuário da Abracopel, com o ano-base 2025, contou 1.304 incêndios de origem elétrica e, nas residências, 195 choques com 150 mortes ([fonte: Canal Solar, 2026](https://canalsolar.com.br/acidentes-origem-eletrica-superam-2-mil-casos-brasil/)).

## A NR-10: quem pode mexer na instalação

A NR-10 vale para projeto, construção, montagem, operação e manutenção de instalações elétricas (item 10.1.2) e define quem pode trabalhar nelas ([fonte: Ministério do Trabalho e Emprego, NR-10](https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/arquivos/normas-regulamentadoras/nr-10-atualizada-2019-1.pdf)):

:::tabela Quem pode mexer, pela NR-10 (itens 10.8.1 a 10.8.4)
| Quem | O que a norma pede |
| --- | --- |
| Qualificado | Curso específico na área elétrica reconhecido pelo Sistema Oficial de Ensino |
| Legalmente habilitado | O qualificado com registro no conselho de classe |
| Capacitado | Treinado e trabalhando sob a responsabilidade de um profissional habilitado |
| Autorizado | Qualquer um dos três, com anuência formal da empresa |
:::

Uma redação nova da NR-10 foi aprovada pela Portaria MTE nº 737, publicada em 01/06/2026, e entra em vigor um ano depois da publicação ([fonte: Normas Legais, 2026](https://www.normaslegais.com.br/legislacao/portaria-mte-737-2026.htm)).

## A rede: a norma da casa e os cabos

O cabeamento estruturado de uma casa segue a ABNT NBR 16264, que atende a "tecnologias da informação e telecomunicações (ICT); tecnologias de broadcast (BCT); e automação residencial (AR)"; a NBR 14565 é a dos edifícios comerciais ([fonte: Target Normas, 2014](https://www.normas.com.br/visualizar/artigo-tecnico/2181/nbr-16264-cabeamento-estruturado-residencial)).

Na escolha do cabo, o Cat6 leva 10 Gbit/s só até 55 metros, o Cat6A chega aos 100 metros e o Cat5e não suporta 10 Gbit/s ([fonte: Apple, porta 10 Gigabit Ethernet](https://support.apple.com/en-asia/guide/mac-help/mchlcef4be50/10.13)).

## O Wi-Fi: duas faixas, papéis diferentes

O 2,4 GHz tem "the longest range and wall-penetration capability of the available bands", com velocidade típica de até 100 Mbit/s; o 5 GHz chega a 1 Gbit/s ([fonte: Intel](https://www.intel.com/content/www/us/en/products/docs/wireless/2-4-vs-5ghz.html)). Os interruptores inteligentes de Wi-Fi costumam usar o 2,4 GHz, como o do exemplo do guia de automação sem obra, e o Zigbee e o Thread também trabalham nessa faixa. No Brasil, o Wi-Fi em 6 GHz fica limitado à subfaixa de 5.925 a 6.425 MHz a partir de 01/03/2027 ([fonte: Teletime, 2026](https://teletime.com.br/13/08/2026/anatel-wi-fi-banda-inferior-6-ghz/)).

:::aviso
Interruptor inteligente para a caixa 4x2 costuma pedir fase e neutro na caixa. Deixe o neutro previsto em todas as caixas de interruptor que podem receber automação: depois do acabamento, passar um fio novo dá mais trabalho.
:::

:::na-avx
A AVX segue a NBR 5410 e a NR-10, entre as normas e os métodos que ela segue, e a instalação é feita por parceiros credenciados pela AVX. No catálogo, o AVX-Pro-4 é o módulo de 4 canais para trilho DIN, no quadro, e o AVX-Ethernet é o ponto de rede RJ45 gigabit no acabamento da parede.
:::

:::perguntas
:::

:::cartao-de-guia automacao-no-projeto-de-arquitetura
:::

:::chamada
:::

## Fontes

- [O Setor Elétrico, revisão da NBR 5410, 2025](https://www.osetoreletrico.com.br/?p=165324)
- [UDESC, Choque elétrico (DR na NBR 5410), 2024](https://udesc.br/arquivos/udesc/id_cpmenu/9731/choque_eletrico_8_24_17230551344501_9731.pdf)
- [UDESC, Proteção contra sobretensões (DPS na NBR 5410)](https://udesc.br/arquivos/udesc/id_cpmenu/9731/PROTE__O_CONTRA_SOBRETENS_ES_11_21_17218291520081_9731.pdf)
- [Canal Solar, Anuário da Abracopel, 2026](https://canalsolar.com.br/acidentes-origem-eletrica-superam-2-mil-casos-brasil/)
- [Ministério do Trabalho e Emprego, NR-10, texto vigente](https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/arquivos/normas-regulamentadoras/nr-10-atualizada-2019-1.pdf)
- [Normas Legais, Portaria MTE 737/2026](https://www.normaslegais.com.br/legislacao/portaria-mte-737-2026.htm)
- [Target Normas, NBR 16264: cabeamento estruturado residencial, 2014](https://www.normas.com.br/visualizar/artigo-tecnico/2181/nbr-16264-cabeamento-estruturado-residencial)
- [Apple, sobre a porta 10 Gigabit Ethernet](https://support.apple.com/en-asia/guide/mac-help/mchlcef4be50/10.13)
- [Intel, 2,4 GHz, 5 GHz e 6 GHz](https://www.intel.com/content/www/us/en/products/docs/wireless/2-4-vs-5ghz.html)
- [Teletime, Wi-Fi na banda inferior de 6 GHz, 2026](https://teletime.com.br/13/08/2026/anatel-wi-fi-banda-inferior-6-ghz/)
