# Decisões citadas neste repositório

O resumo das decisões da AVX (DEC-NNN) que as páginas, os scripts e o conhecimento da Maria citam. É para quem mantém
o site: as sessões do Claude e o revisor. Desde a DEC-229, este repositório é o único da AVX, e este arquivo é o lugar
das decisões; decisão nova entra aqui, no topo da sua faixa, no mesmo PR que a aplica.

Cada linha diz o que vale hoje. O que saiu com a DEC-221 (o produto, o servidor e o banco) não está aqui.

## O negócio e a venda

| DEC | O que vale |
| --- | --- |
| DEC-005 | Quem compra: quem vai morar na casa, a incorporadora e o arquiteto, os três igualmente. |
| DEC-007 | Os jeitos de comandar a casa: o interruptor e o keypad (AVX-Touchpad) sempre funcionam; as assistentes de voz de mercado comandam cenas. |
| DEC-011 | Projeto e instalação pagos uma vez; "5 anos de garantia com check-ups anuais inclusos" cobrem os aparelhos, a mão de obra e um check-up por ano. A parte da cobrança mensal foi substituída pela DEC-224. |
| DEC-015 | "Processamento 100% local — a casa funciona com ou sem internet": a casa funciona inteira sem internet. |
| DEC-017 | Se a central da casa falhar, a AVX reinstala a casa como foi entregue, a partir do projeto da casa. |
| DEC-021 | O "2.500+ dispositivos compatíveis" saiu do site e não volta sem nova decisão. |
| DEC-025 | Na incorporadora e no arquiteto, quem vai morar na casa é o titular; o arquiteto fica como quem indicou. |
| DEC-099 | Há visita técnica antes da proposta: na casa pronta, uma visita sem custo; na casa em obra, o estudo pela planta. |
| DEC-100 | A proposta vai em PDF, com validade de 15 dias; o aceite é o contrato assinado pela assinatura eletrônica do gov.br. |
| DEC-102 | O formulário do site é só residencial. |
| DEC-103 | Na incorporadora, uma proposta por empreendimento; cada unidade é uma casa. |
| DEC-190 | Onde a AVX atende: vale o que o site diz. |
| DEC-193 | Cada nome AVX (AVX-Touchpad, AVX-Socket, AVX-H&T, AVX-MMWave, AVX-IP, AVX-Curtain, AVX-Pro-Server) é uma família de produto, não um modelo; o modelo e as medidas se definem no projeto de cada casa. |
| DEC-221 | A AVX fica só com o site. O produto que existia além dele (o aplicativo, o painel técnico, o servidor e o banco) saiu e não volta ao site. Ficam a Central de Controle, o AVX-Pro-Server, AI Security e a garantia. |
| DEC-224 | Não há cobrança mensal da AVX; a garantia continua. Substitui a DEC-032 (a antiga cobrança mensal). |
| DEC-228 | Quem pergunta de cobrança mensal: a AVX não cobra, e o acesso de fora de casa usa um serviço opcional, pago direto a quem o oferece. |

## O site, o design e os guias

| DEC | O que vale |
| --- | --- |
| DEC-238 | O acabamento visual do site (decidido pelo dono em 13/12/2026, o plano enxuto): só os acabamentos que resolvem um defeito ou algo medido, com os mesmos textos, as mesmas seções e o mesmo SEO, GEO, Google Analytics e Google Ads, e sem resto de código (o que o acabamento substituir sai no mesmo passo). Fica: os 10 defeitos achados (o "Neste guia" mostra que abre pela seta, só nele, e o caminho dos guias no celular é só "‹ Guias"); a foto do topo em versões por tamanho de tela; o texto longo em peso 400; o formulário numa coluna, com Estado e Cidade "(opcional)"; o segundo botão da seção do formulário como link; o "Excluir ambiente" no fim do grupo; a chamada dos guias antes das Fontes; o tipo do pedido pelo link de cada PDF, a origem do pedido que se perdia e o pedido com 0 aparelhos recusado; e o conferidor de SEO e velocidade na CI. Saiu: título sem palavra sozinha, o "−" e o "+" do simulador maiores (só se algum ficar abaixo de 44 px, e aí é defeito) e a seta no lugar do "+" das perguntas. Em três etapas, um PR cada. A etapa 0 (concluída): o conferidor de SEO (`scripts/seo.mjs`, a referência gravada da `main` antes de qualquer mudança em `scripts/seo_referencia.json`, rodando dentro do `verificar_site.mjs`) guarda, por página do sitemap, dos guias e do material, o título, a descrição, o canônico, o robots, o Open Graph, os dados estruturados, os títulos h1 a h3, as chamadas do Analytics e do Ads, o aceite dos cookies antes do Google, as imagens (tamanho e texto alternativo) e o peso, e recusa o PR que mudar um deles sem regravar de propósito (`node scripts/seo.mjs --gravar`, dito no PR) ou a página que crescer mais de 5% ou 10 KB; a Action "SEO e velocidade" mede o LCP e o CLS do Início, do simulador, dos guias, da Política e dos Termos antes e depois e recusa o que piorar além da margem e passar do "bom" da web.dev (2,5 s no LCP, 0,1 no CLS) ou o CLS que subir mais de 0,05, com as capturas de 390, 820 e 1024 px no artefato. Nos tokens, o `--peso-leitura` (400) é o peso do texto longo dos guias e dos documentos legais (era 300); a Política e os Termos usam só os tokens pela folha `assets/documento.css`, que o `verificar_design.mjs` confere (sem letra abaixo de 12 px nem tamanho, peso ou letter-spacing fora dos tokens), e o ponto vermelho do "Legal." saiu pela folha, sem mudar o documento (a versão e a data deles não mudam). A etapa 1 (concluída), as páginas e o material: o foco nunca fica atrás do aviso de cookies nem da barra do fim do simulador (só a rolagem muda; o aviso, o texto e o consentimento ficam iguais); o "Marcar a reunião" do material com 44 px também a 390 px; o passo 4 do "Como funciona", as "Normas e métodos" do rodapé e o "FG Sky Tower" do portfólio alinhados pelo topo; o logo do rodapé na cor do topo; a foto do topo em versões por tamanho de tela servidas pelo próprio site (`assets/fotos/topo-*.webp`, de 21 a 95 KB, no lugar dos 352 KB do banco de imagens), com o mesmo endereço de reserva, o mesmo tamanho e a mesma prioridade de carga, e o texto alternativo dizendo o que ela mostra (um quarto), a única mudança de SEO, gravada de propósito; o formulário numa coluna, com o Estado e a Cidade lado a lado e "(opcional)"; o "Montar meu projeto" da seção do formulário como link, com o mesmo texto e no mesmo lugar; os PDFs gerados de novo. O conferidor passa a guardar as versões de cada imagem (srcset) e a contar no peso só a mais pesada, que é a que o navegador baixa no máximo. |
| DEC-237 | O logo da AVX para o Google (o "logo" dos dados estruturados da página inicial) é o `assets/logo-avx-quadrado.png`: 512 × 512 px, o "AVX." do topo do site, com as letras em `--bone` e o ponto em `--avx`, sobre o `--ink`, com margem. Sai do `scripts/logo_quadrado.mjs`, que lê as cores dos tokens e usa a Inter do site; mudou o logo ou os tokens, rode o script de novo. A imagem de prévia (`og-avx.png`) continua a do compartilhamento. |
| DEC-142 | O visual segue o padrão de marca do `CLAUDE.md`, sem copiar a moda de um sistema de celular. |
| DEC-143 | O site é só no escuro da marca. |
| DEC-144 | Quando o aparelho pede menos movimento, saem as animações. |
| DEC-203 | O site é escrito para ser lido e citado pela busca e pelos assistentes de IA (GEO), no mesmo padrão do site do RXSync: guias, perguntas frequentes e dados estruturados. |
| DEC-231 | O site novo (a prancheta aprovada em `prototipo/site/`) vira código num PR próprio do site, sem o produto que saiu. A data (a partir de 14/12/2026) foi substituída pela DEC-234: começou em 11/12/2026. |
| DEC-232 | O AVX-CamLift, o mecanismo retrátil de teto da AVX para câmera (o nome é provisório), embutido no forro e comandado por fio pela central de alarme. A garantia é de 90 dias, própria do produto; os "5 anos de garantia com check-ups anuais inclusos" são dos projetos da AVX, e as duas nunca se misturam. Lote 1: o preço do lote é definido pela equipe; mínimo de 5, 50% de entrada, entrega em 30 a 45 dias, com nota fiscal. As medidas são as do produto pronto, nunca inventadas. O site não leva foto nem vídeo do produto. Os projetos da AVX seguem só residenciais (DEC-102). Uso responsável: nunca banheiro, quarto de terceiros, vestiário, nem área de descanso de funcionários. A área `/instaladores/`, a página própria do produto e o código a partir de 14/12/2026 foram substituídos pela DEC-234; o item do imóvel de hóspede e a câmera no lote, pela DEC-235; a câmera compatível, pela DEC-236. |
| DEC-233 | As respostas do dono ao fluxo do instalador (10/12/2026), no que continua valendo: a reserva vai à Maria com o tipo "Outro", e ela sabe do produto pelo conhecimento; as medidas da câmera são as publicadas pelo fabricante, e o furo, o espaço acima do forro e o curso a equipe confirma no pedido; a câmera mantém a homologação Anatel do fabricante; a Política não muda. A área `/instaladores/`, a página `/instaladores/camera-retratil/`, as duas no sitemap e o preço do lote só na área foram substituídos pela DEC-234; as medidas da câmera "publicadas pelo fabricante" deram lugar às do mecanismo, "definidas no projeto" (DEC-235), e estas às das domos internas comuns (DEC-236); o curso, que a equipe confirmava no pedido, passou a 130 mm (DEC-236). |
| DEC-234 | As decisões do dono de 11/12/2026. O site novo (a prancheta aprovada, DEC-231) vira código já, numa série de PRs de até 1 hora, pelo plano de `docs/plano-site-novo.md`. Não há área do instalador nem página do AVX-CamLift: ele entra no site só como mais um produto da linha, na categoria AI Security, sem página própria nem apresentação especial, e o preço do lote não aparece no site, na Maria nem neste repositório (o site não tem tabela de preços). Saíram a prancheta, o fluxo, a pesquisa e as capturas da área. Todo o material de vendas é PDF: a equipe manda os PDFs à parte, e o único link que ele manda é o da página inicial. O CamLift é para quem quiser comprar, com o foco no instalador (não é só para quem instala). A reserva vai à Maria pelo formulário normal; ela sabe do produto só pelo conhecimento (`maria/conhecimento.md`), sem código nenhum dele na Maria, para sair sem resto no dia em que a venda acabar. Substitui a DEC-232 e a DEC-233 no que tratam da área e da página, e a data da DEC-231. |

## O material de vendas

| DEC | O que vale |
| --- | --- |
| DEC-236 | As medidas do CamLift vêm do tamanho padrão das domos internas comuns (pelas fichas técnicas oficiais dos fabricantes, 12/12/2026). O CamLift aceita domos internas de até 111 mm de diâmetro, 110 mm de altura e 530 g; o espaço livre por dentro do compartimento é de 130 mm de diâmetro por 125 mm de altura; o furo no forro, de 135 a 140 mm; a carga de projeto do mecanismo, até 1 kg (câmera, cabo e base); o curso, 130 mm (a domo mais alta tem 110 mm, mais a folga para ela ficar inteira abaixo do forro). Continua só o mecanismo: a câmera é a do instalador e não vem junto. Substitui a DEC-235 na câmera compatível do lote e nas medidas "definidas no projeto", e a DEC-233 no curso confirmado no pedido. |
| DEC-235 | As decisões do dono de 11/12/2026 sobre o material do AVX-CamLift. O lote leva só o mecanismo retrátil, sem câmera: o instalador usa a câmera dele. O nome do produto não muda. As medidas ficam "definidas no projeto" até a peça ser medida. Sai todo uso em aluguel por temporada ou imóvel de hóspede: as plataformas de hospedagem proíbem câmera em ambiente interno, e, no Brasil, câmera escondida onde a pessoa tem expectativa razoável de privacidade é ilegal. O material leva a linha de uso responsável: só em imóvel próprio ou com autorização, nunca onde outras pessoas esperam privacidade, e sempre seguindo a lei. Substitui a DEC-232 no item do imóvel de hóspede da lista de uso responsável e a DEC-233 nas medidas "publicadas pelo fabricante". A câmera compatível do lote e as medidas "definidas no projeto" foram substituídas pela DEC-236. |
| DEC-177 | O material de vendas: uma página por material, em HTML que vira PDF, com `noindex` e fora do sitemap. Desde a DEC-234, todo o material chega em PDF, mandado à parte, e não por link. |
| DEC-179 | O material não fala de comissão nem de reserva técnica, nem para negar. |
| DEC-180 | A ficha técnica é o terceiro material: o que cada família pede da obra. |
| DEC-226 | O material refeito: a reunião é com a equipe da AVX, a grade fixa, a letra para o celular, uma foto por página e a ficha numa matriz. Para fora, quem atende é "a equipe da AVX". |

## A Maria e o formulário

| DEC | O que vale |
| --- | --- |
| DEC-189 | Reclamação de cliente e contato de imprensa vão direto à equipe da AVX. |
| DEC-191 | Nesses casos, a Maria não responde ao mérito, não promete prazo e não comenta o caso (a R-018). |
| DEC-192 | O que a Maria pode dizer pela AVX mora em `maria/conhecimento.md`, com as perguntas em `maria/perguntas.json`; as respostas com "site: sim" ou "site: só" viram as perguntas frequentes do site. |
| DEC-222 | Tudo o que chega pelo site da AVX vai à Maria. |
| DEC-229 | A AVX fica só com este repositório: o do sistema é apagado no fim do encerramento, e saem as chaves, os segredos e os serviços que só serviam ao produto. Ficam o domínio, o e-mail (`sac@` e `privacidade@`), o Search Console, o Analytics e a Maria. |
| DEC-230 | O formulário do site vai direto à Maria, com o cabeçalho de origem do site. |
