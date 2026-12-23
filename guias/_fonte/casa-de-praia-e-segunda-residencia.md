---
titulo: Casa de praia e segunda residência: o que automatizar para cuidar à distância
titulo-busca: Automação para casa de praia: o que automatizar | AVX
descricao: Maresia, mofo, vazamentos, raios e quedas de energia na casa de praia que fica fechada: o que os sensores e a automação fazem e o que diz a norma.
endereco: casa-de-praia-e-segunda-residencia
tema: casa
pesquisa-alvo: automação para casa de praia
publicado-em: 2026-12-05
revisado-em: 2026-12-09
atualizado-em: 2026-12-23
rascunho: não
relacionados: casa-que-funciona-sem-internet, climatizacao-e-energia, cameras-seguranca-e-privacidade
perguntas:
  - pergunta: Como monitorar a casa de praia à distância?
    resposta: Com sensores de vazamento, de umidade, de abertura e de presença ligados a uma central na casa, que avisa no celular e permite comandar de longe. O acesso de fora depende da internet; as regras locais continuam sem ela.
  - pergunta: Maresia estraga aparelho eletrônico?
    resposta: Pode estragar. O sal no ar acelera a corrosão de partes metálicas, e o Inmetro orienta a evitar deixar lâmpadas expostas à umidade e à maresia. O teor de sal no ar cai rápido com a distância do mar.
  - pergunta: Como evitar mofo na casa de praia fechada?
    resposta: Mantendo a umidade abaixo de 60%, de preferência entre 30% e 50%, como orienta a agência ambiental dos EUA, e secando o que molhou em 24 a 48 horas. Sensores de umidade avisam e podem ligar a ventilação ou o desumidificador.
  - pergunta: Sensor de vazamento de água funciona?
    resposta: Funciona para avisar cedo: colocado no chão perto da máquina de lavar, das pias e do aquecedor, ele avisa no celular quando detecta água e pode acionar o fechamento do registro, se houver válvula motorizada.
  - pergunta: A concessionária paga aparelho queimado por queda de energia?
    resposta: Pela Resolução ANEEL nº 1.000/2021, o consumidor tem até 5 anos para pedir o ressarcimento à distribuidora; pedindo em até 90 dias, ela não pode exigir a nota fiscal. Defeito vindo da instalação interna afasta a responsabilidade dela.
---
:::resposta-curta
Na casa que passa semanas fechada, a automação serve para vigiar e agir no lugar de quem não está: sensores de vazamento, de umidade, de abertura e de presença avisam no celular, e a casa liga a ventilação, fecha o registro ou simula presença. Perto do mar, a escolha dos materiais e a proteção contra surtos pesam mais.
:::

## A maresia

A norma ISO 9223 classifica a corrosividade da atmosfera de C1 (muito baixa) a CX (extrema), e o sal no ar é um dos fatores ([fonte: BRANZ, Metal corrosion](https://www.branz.co.nz/documents/1211/FS_Metal_Corrosion_5_v2.pdf)). O sal cai rápido com a distância: um estudo em Fortaleza mostrou que o teor de íons cloreto no ar "decai em função da distância do mar", e a revisão de estudos do mesmo trabalho aponta um "decréscimo exponencial a partir dos primeiros metros" ([fonte: UFC, Campos, 2016](https://repositorio.ufc.br/ri/bitstream/riufc/23446/1/2016_dis_amrcampos.pdf)).

O Inmetro orienta: "Evite deixar as lâmpadas expostas à ação da umidade e maresia, pois pode haver corrosão de componentes metálicos" ([fonte: Inmetro, cartilha Lâmpada LED](https://www.gov.br/inmetro/pt-br/centrais-de-conteudo/publicacoes/cartilhas/lampadaled.pdf)).

## Umidade e mofo

A agência ambiental dos EUA (EPA) orienta manter a umidade "below 60 percent (ideally between 30 and 50 percent)" e secar o que molhou em 24 a 48 horas, para o mofo não crescer ([fonte: US EPA, Mold and Moisture](https://www.epa.gov/mold/brief-guide-mold-moisture-and-your-home)). Numa casa fechada, ninguém vê a umidade subir; um sensor vê.

## Vazamentos

Pelos números da EPA, os vazamentos de uma casa média passam de 9.300 galões (cerca de 35 mil litros) por ano, e "nine percent of homes have leaks that waste 50 gallons or more per day" ([fonte: US EPA WaterSense, 2026](https://www.epa.gov/watersense/fix-leak-week)). São dados dos EUA, mas mostram o tamanho do problema: na casa vazia, o vazamento corre até alguém chegar.

:::tabela O que automatizar na casa que fica fechada
| Risco | O que a automação faz |
| --- | --- |
| Vazamento | O sensor no chão avisa no celular e pode fechar o registro motorizado |
| Umidade e mofo | O sensor de umidade avisa e liga a ventilação ou o desumidificador |
| Gás | O detector avisa e aciona a sirene |
| Invasão | Sensores de abertura e presença avisam; as luzes e as cortinas simulam presença |
| Queda de energia | A central registra quando a energia caiu e voltou |
:::

## Raios, surtos e quedas de energia

Pela NBR 5410, o DPS é obrigatório quando a alimentação é aérea em região com mais de 25 dias de trovoada por ano e quando há partes da instalação do lado de fora, e é pedido também nas linhas de sinal ([fonte: UDESC, Proteção contra sobretensões](https://udesc.br/arquivos/udesc/id_cpmenu/9731/PROTE__O_CONTRA_SOBRETENS_ES_11_21_17218291520081_9731.pdf)). Muitas casas de praia se encaixam em ao menos uma.

Se um aparelho queimar por problema na rede, a Resolução ANEEL nº 1.000/2021 dá ao consumidor até 5 anos para pedir o ressarcimento à distribuidora, e, pedindo em até 90 dias, ela não pode exigir a nota fiscal de compra; defeito vindo da instalação interna afasta a responsabilidade dela ([fonte: Idec, 2023](https://idec.org.br/consultas/dicas-e-direitos/saiba-quais-so-os-seus-direitos-em-caso-de-apages-eletricos)).

:::para-conferir Antes de fechar a casa para a temporada
- Os sensores de vazamento estão perto da máquina de lavar, das pias e do aquecedor.
- O sensor de umidade está no ambiente mais fechado.
- A central avisa no celular de quem cuida da casa.
- O quadro tem DPS e DR, e a instalação foi revisada.
- As cenas de presença estão ligadas para os dias de ausência.
:::

:::na-avx
Para a casa que fica fechada, a AVX usa o AVX-Flood (vazamentos e inundações), o AVX-H&T (temperatura e umidade), o AVX-GasGLP (gás), o AVX-Door Window e o AVX-MMWave (abertura e presença), comandados pela Central de Controle. Na Central de Controle, processamento 100% local — a casa funciona com ou sem internet; sem internet, para só o acesso de fora de casa.
:::

:::perguntas
:::

:::cartao-de-guia casa-que-funciona-sem-internet
:::

:::chamada
:::

## Fontes

- [BRANZ, Metal corrosion (ISO 9223)](https://www.branz.co.nz/documents/1211/FS_Metal_Corrosion_5_v2.pdf)
- [UFC, dissertação de A. M. R. Campos sobre cloretos na atmosfera de Fortaleza, 2016](https://repositorio.ufc.br/ri/bitstream/riufc/23446/1/2016_dis_amrcampos.pdf)
- [Inmetro, cartilha Lâmpada LED](https://www.gov.br/inmetro/pt-br/centrais-de-conteudo/publicacoes/cartilhas/lampadaled.pdf)
- [US EPA, A Brief Guide to Mold, Moisture and Your Home](https://www.epa.gov/mold/brief-guide-mold-moisture-and-your-home)
- [US EPA WaterSense, Fix a Leak Week, 2026](https://www.epa.gov/watersense/fix-leak-week)
- [UDESC, Proteção contra sobretensões (DPS na NBR 5410)](https://udesc.br/arquivos/udesc/id_cpmenu/9731/PROTE__O_CONTRA_SOBRETENS_ES_11_21_17218291520081_9731.pdf)
- [Idec, direitos em caso de apagões elétricos, 2023](https://idec.org.br/consultas/dicas-e-direitos/saiba-quais-so-os-seus-direitos-em-caso-de-apages-eletricos)
