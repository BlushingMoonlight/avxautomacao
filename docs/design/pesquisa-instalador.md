# Pesquisa: como apresentar um produto ao instalador

Este documento é a pesquisa do passo 2 do método para a área do instalador e para a página do AVX-CamLift (DEC-232 e
DEC-233). O fluxo está em [`docs/fluxo/instalador.md`](../fluxo/instalador.md), e a prancheta, em
`prototipo/instaladores/`. É para o Jean aprovar a prancheta e para a sessão que escreve o código.

Os sites foram acessados em 10/12/2026. Alguns sites de fabricantes recusaram a leitura automática. Por isso há 4
exemplos lidos direto e 2 conhecidos só pelo resumo da busca. Não achamos a área de revenda da Somfy Pro nem a da JFL.

## 1. Como fabricantes e distribuidores fazem

| Quem | O que a página faz | Fonte |
| --- | --- | --- |
| **Ajax Systems**, "For partners" | Uma chamada só ("Become a partner"), no alto e de novo no fim. A porta explica o programa (apoio, academia, suporte, pré-venda para obras grandes) e não lista produtos: cada produto tem a sua página. A condição por volume (mínimo por trimestre) fica em outra página | [ajax.systems/en/for-partners](https://ajax.systems/en/for-partners) |
| **Axis**, inscrição de parceiro | Um formulário longo de qualificação: o que a empresa faz, o porte, os segmentos e onde compra hoje. Quem não se encaixa vai para outro programa | [axis.com](https://axis.com/partners/channel-partner-program/become-an-axis-channel-partner) |
| **Intelbras**, programa de canais (só pelo resumo da busca) | Cadastro, e depois níveis pelo volume de compra do trimestre, com selo, marketing e treinamento | [intelbras.com/pt-br/parceiros](https://www.intelbras.com/pt-br/parceiros) |
| **Intelbras**, loja de instalação (para o cliente final) | "Como funciona" em 4 passos numerados e perguntas frequentes | [loja.intelbras.com.br/installation](https://loja.intelbras.com.br/installation) |
| **Hikvision**, programa de parceiros (só pelo resumo da busca) | Níveis, contrato e adesão por convite | [hikvision.com](https://www.hikvision.com/content/dam/hikvision/pt-br/VAP-6.0-2024.pdf) |
| **Ubiquiti**, câmeras | Por produto: o nome, uma frase, as especificações principais em linha e o preço. No rodapé, "Partner" e "Find a Distributor" | [store.ui.com](https://store.ui.com/us/en/category/cameras-dome-turret) |

**O que os guias de experiência dizem:**

- **Nielsen Norman Group, "B2B Specs"** ([nngroup.com](https://www.nngroup.com/articles/b2b-specs/)): a ficha em HTML,
  não só em PDF. As medidas, os requisitos e as tolerâncias ficam em blocos com subtítulo, e cada linha tem o rótulo ao
  lado do valor.
- **Baymard, a ficha técnica** ([baymard.com](https://baymard.com/blog/product-spec-sheet-ux-design)): no celular, uma
  coluna, com o rótulo ao lado do valor e as especificações principais primeiro. Todo número leva a unidade. Os nomes e
  a ordem são os mesmos entre os produtos.
- **Baymard, B2B de eletrônicos** ([baymard.com](https://baymard.com/blog/b2b-electronic-components-machinery-launch)):
  a quantidade mínima fica junto do preço, e o prazo aparece logo no começo. No teste, um participante digitou uma
  quantidade sem ver a condição.

## 2. O que a prancheta aplica

| Padrão | Onde está na prancheta | Base |
| --- | --- | --- |
| A porta do profissional explica e leva ao produto; o produto tem a página dele | A área do instalador (I) lista o produto e leva à página (P) | Ajax |
| Uma chamada só, no alto e de novo no fim | "Reservar no lote 1" na abertura, de novo no lote; "Enviar a reserva" é o envio | Ajax |
| A quantidade mínima e o prazo junto do preço, logo no começo | A abertura e a área já dizem "R$ 890, mínimo de 5, 30 a 45 dias"; o lote repete | Baymard |
| A ficha em HTML, em blocos, com o rótulo ao lado do valor e a unidade em todo número | Dois blocos: o que vale para todas as câmeras, e uma tabela por câmera | NN/g, Baymard |
| A mesma ordem e os mesmos nomes entre os produtos | Cada câmera compatível entra como outra tabela igual à da Tapo C200 | Baymard |
| "Como funciona" em passos numerados | A compra em 3 passos, na área | Intelbras |
| O formulário curto, só com o que o lote precisa | A quantidade, as câmeras que ele mais instala e o contato; nada de faturamento nem de porte da empresa | Axis (o contrário: o modelo longo) |
| O erro da quantidade no próprio campo | "O lote 1 pede no mínimo 5 unidades" | Baymard |

**O que a prancheta não aplica:**

- **A prova de terceiros (depoimentos):** a Ajax usa, mas a AVX não inventa cliente.
- **Os níveis de parceiro:** com um produto e um lote, não há níveis.

## 3. Os números, conferidos de novo (10/12/2026)

| Número | Como fica na página | Situação | Fonte |
| --- | --- | --- | --- |
| A segurança eletrônica no Brasil em 2025 | "Cerca de R$ 16 bilhões, alta de 16%", segundo a ABESE | Achado só em fonte secundária. O "16,2%" e o "+18,8% em 2026" do material antigo **saíram**, porque não achamos a fonte primária | [InvestNews, 16/06/2026](https://investnews.com.br/negocios/cameras-nas-calcadas-mercado-crescente/amp/) |
| A venda de câmeras e fechaduras | "+40% em lojas especializadas, em um ano", como reportagem, e não como dado de mercado | Confirmado o título | [Jornal da Band, 11/01/2026](https://www.band.com.br/noticias/jornal-da-band/ultimas/venda-de-cameras-de-seguranca-e-fechaduras-cresce-40-no-brasil-202601111608) |
| Câmera interna nos EUA | "36% usam câmera interna; 62%, externa", pesquisa com 1.200 adultos, out. 2025 | Confirmado | [SecurityInfoWatch](https://www.securityinfowatch.com/residential-technologies/smart-home/article/55323461/more-cameras-fewer-fears-as-survey-reveals-the-new-face-of-home-security) |
| A barreira da privacidade | "Câmeras em casa preocupam mais, em privacidade, do que os outros sensores" | Confirmado no resumo do estudo | [Aalborg University, DIS 2024](https://vbn.aau.dk/en/publications/manual-hybrid-and-automatic-privacy-covers-for-smart-home-cameras/) |
| O elevador importado | "US$ 1.444 (DCL-R2) e US$ 2.890 (DCL-R3, câmeras maiores), sob encomenda, 6 a 8 semanas" | Confirmado. São dois tamanhos, e não uma faixa de preço do mesmo modelo | [Sound Approach](https://soundapproach.com/future-automation-dcl-r-motorized-dome-camera-lift.html) |
| O Airbnb | "Proíbe câmera interna desde 30/04/2024" | Confirmado na fonte oficial | [Central de Ajuda do Airbnb](https://www.airbnb.com/help/article/3061) |
| A Tapo C200 | "86,6 × 85 × 117,7 mm, 190 g, de 0 °C a 40 °C" | Confirmado na página do fabricante no Brasil. A folha da versão 2 europeia traz 85,4 × 86,8 × 117,7 mm, porque as medidas variam por versão. Vale a do Brasil, e a equipe confirma no pedido | [tapo.com/br](https://www.tapo.com/br/product/tapo-c200-security-camera/specs) |
| A PGM da Intelbras ANM 24 Net | "13 Vdc / 50 mA" | Confirmado no manual oficial, rev. 04/26 | [Manual da ANM 24 Net](https://backend.intelbras.com/sites/default/files/2026-11/Manual_ANM_24_Net_04-26_site_0.pdf) |

Os preços de referência da câmera aparente (de R$ 180 a R$ 330) e o exemplo da conta do instalador (R$ 1.490 ao
cliente) vêm do material que veio com o produto (preços de varejo de câmeras Wi-Fi comuns, pesquisados em dez. 2026). A página cita essa origem. A conta é um exemplo, e a página diz que cada instalador define o próprio
preço.
