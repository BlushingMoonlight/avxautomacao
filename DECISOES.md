# Decisões citadas neste repositório

O resumo público das decisões da AVX (DEC-NNN) que valem hoje e que as páginas, os scripts e o conhecimento da Maria
citam. Desde a DEC-229, este repositório é o único da AVX, e este arquivo é o lugar das decisões: decisão nova entra
aqui, no topo da sua faixa, no mesmo PR que a aplica.

Cada linha diz só o que vale hoje, uma vez. Decisão que saiu não fica aqui; da que mudou em parte, fica só a parte que
continua, e a linha aponta para a que vale no resto.

## O negócio e a venda

| DEC | O que vale |
| --- | --- |
| DEC-005 | Quem compra: quem vai morar na casa, a incorporadora e o arquiteto, os três igualmente. |
| DEC-007 | Os jeitos de comandar a casa: o interruptor e o keypad (AVX-Touchpad) sempre funcionam; as assistentes de voz de mercado comandam cenas. |
| DEC-011 | Projeto e instalação pagos uma vez; os "5 anos de garantia com check-ups anuais inclusos" cobrem os aparelhos, a mão de obra e um check-up por ano. |
| DEC-015 | "Processamento 100% local — a casa funciona com ou sem internet": a casa funciona inteira sem internet. |
| DEC-017 | Se a central da casa falhar, a AVX reinstala a casa como foi entregue, a partir do projeto da casa. |
| DEC-021 | O "2.500+ dispositivos compatíveis" saiu do site e não volta sem nova decisão. |
| DEC-025 | Na incorporadora e no arquiteto, quem vai morar na casa é o titular; o arquiteto fica como quem indicou. |
| DEC-099 | Há visita técnica antes da proposta: na casa pronta, uma visita sem custo; na casa em obra, o estudo pela planta. |
| DEC-100 | A proposta vai em PDF, com validade de 15 dias; o aceite é o contrato assinado pela assinatura eletrônica do gov.br. |
| DEC-102 | O formulário do site e os projetos da AVX são só residenciais. |
| DEC-103 | Na incorporadora, uma proposta por empreendimento; cada unidade é uma casa. |
| DEC-190 | Onde a AVX atende: vale o que o site diz. |
| DEC-193 | Cada nome AVX (AVX-Touchpad, AVX-Socket, AVX-H&T, AVX-MMWave, AVX-IP, AVX-Curtain, AVX-Pro-Server) é uma família de produto, não um modelo; o modelo e as medidas se definem no projeto de cada casa. |
| DEC-221 | A AVX fica só com o site. O painel técnico e a cobrança mensal saíram e não voltam. Ficam a Central de Controle, o AVX-Pro-Server, AI Security e a garantia. Alterada em parte pela DEC-239: o aplicativo e o assistente da casa voltam ao site só como demonstração. |
| DEC-224 | A AVX não tem cobrança mensal; a garantia continua. |
| DEC-228 | A quem pergunta de cobrança mensal: a AVX não cobra, e o acesso de fora de casa usa um serviço opcional, pago direto a quem o oferece. |

## O site, o design e os guias

| DEC | O que vale |
| --- | --- |
| DEC-243 | Uma conversa só e o volume da música no mordomo (18/12/2026). O mordomo da demonstração e a conversa do site são a mesma conversa, como o fluxo já dizia: o mesmo identificador, guardado só na aba (sessionStorage), numa chave só; quem começa abre a conversa e o outro segue nela, e os dois contam como uma conversa só no limite por pessoa. Cada lado grava só o que é seu, e o fim da conversa que o atalho já viu também faz o mordomo responder pelo intérprete local. Na música, o número que volta da Maria é o volume (a música fica tocando nele; o 0 para), e o intérprete local entende o volume. O `scripts/mordomo_telas.mjs` testa a conversa única, nos dois sentidos, e o volume. Muda a DEC-242 só nesses pontos. |
| DEC-242 | O mordomo da demonstração "A casa viva" liga ao workflow 98 da Maria, no modo mordomo (17/12/2026), desligado até o endereço da conversa do site ser preenchido. O endereço, a origem e a versão da Política moram num lugar só, o `assets/chat/chat.js`, que os publica congelados para o mordomo (`assets/app/mordomo.js`). Sem o endereço, com "desligado", no limite da conversa ou do dia, com erro, demora (15 s) ou sem rede, responde o intérprete local, sem aviso de quebra; com "desligado" ou no limite, o mordomo não chama mais a Maria naquela aba. O retrato da casa vai só com as chaves e as faixas que o 98 aceita (a cena "boa-noite" vai como "boa_noite"); das ações que voltam, só as da lista fechada (luz, cortina, clima, música e cena, em cômodos e cenas da demonstração) seguem, e o app confere de novo antes de mudar a casa. A fala entra só como texto, a mensagem tem até 500 letras, a conversa fica só na aba (sessionStorage) e nada vai ao Google Analytics. O `verificar_site.mjs` confere, e o `scripts/mordomo_telas.mjs` testa o endereço vazio, um servidor falso no lugar do 98, o "desligado", o erro e a falta de rede. |
| DEC-241 | A regra de segurança (CSP, por `<meta>`) em toda página publicada (17/12/2026), só com o necessário e sem `'unsafe-eval'` nem `'unsafe-inline'`: o `'self'` e o hash de cada script escrito na página (o sha256 do texto exato entre `<script>` e `</script>`, sem os de dados `application/ld+json`; o `<style>` dos protótipos também por hash, e os `on...=` dos protótipos por hash com `'unsafe-hashes'`; mudou uma letra do script, o hash muda e a página precisa ser regravada), o Google Analytics só onde ele existe (só o `www.googletagmanager.com` no script, e só carrega depois do aceite), o jsPDF só no simulador (o endereço exato, carregado com o `integrity` SRI sha512 do arquivo 2.5.1 e o `crossOrigin` anonymous), o IBGE só onde o formulário busca as cidades, o banco de imagens só onde a página usa e o n8n da Maria só onde o formulário, a conversa ou o mordomo chamam. A regra sai do `scripts/csp.mjs`, nunca à mão: mudou um script escrito numa página, `node scripts/csp.mjs --gravar` no mesmo PR (o `verificar_site.mjs` confere). Os guias seguem a regra do molde, a mais fechada. |
| DEC-240 | O AVX-CamLift ganha 3D no site, como os outros aparelhos (17/12/2026): no simulador, a imagem ao lado dele vira 3D ao toque, e o botão "Abrir a câmera" abre a tampa e baixa a câmera. O 3D é desenho em escala pelas medidas da DEC-236, nunca foto do produto (DEC-232), e a câmera do desenho é a domo do instalador, que não vem no lote (DEC-235). Ele fica fora do projeto do simulador (sem quantidade nem preço), sem página própria e sem área do instalador; no Início, continua só com o nome na linha de AI Security, que tem um aparelho em 3D por categoria (o AVX-MMWave). Muda a DEC-234 e a DEC-239 só nesse ponto. |
| DEC-239 | As decisões de 17/12/2026 (o fluxo em `docs/fluxo/inicio.md` e `docs/fluxo/simulador.md`). O app AVX e o mordomo voltam ao site como a demonstração do app que o cliente AVX usa, sem mensalidade (DEC-224) e sem citar a plataforma por trás dele. O Início ganha uma seção com o app funcionando numa unidade tipo do Millennium Palace (FG, Balneário Camboriú), que pode citar o prédio e a FG (autorizado), pela planta de divulgação pública. A Maria conversa dentro do site, no simulador e por um atalho em qualquer página, como "Maria, assistente da AVX": ajuda a montar o projeto, pede o contato o quanto antes e nunca nega ser IA quando perguntada a sério; a conversa fica só na aba do navegador e tem limite por pessoa. O WhatsApp continua fora do site: o contato fica com a Maria, e a equipe chama depois. Os aparelhos ganham 3D (no Início, um por categoria; no simulador, ao lado de cada um). A demonstração é a seção "A casa viva" do Início, com o código em `assets/app/`: o `verificar_site.mjs` aceita "App AVX" e "mordomo" só dentro dela, barra nela a mensalidade e a plataforma por trás do app, e continua barrando os dois nomes nas outras páginas (os documentos de `docs/` e este arquivo, que não viram página, ficam de fora da conferência). Os seis cenários são sorteados a cada visita, sem gravar nada, e o mordomo responde pelo intérprete local até o workflow 98 da Maria ligar (a ligação desligada saiu na DEC-242). O 3D dos aparelhos saiu: o three.js fica no próprio site (versão fixa, licença MIT junto, sem CDN), com um contexto WebGL por página e os modelos feitos em código; antes do 3D, uma imagem fixa do mesmo modelo no mesmo lugar; o AVX-CamLift tem 3D desde a DEC-240. No princípio do Início, a Central de Controle se monta com a rolagem (as peças se juntam até a seção, voltar desfaz, e cada frase da marca acende quando a peça dela encaixa); com menos movimento, fica montada direto. O Jean aprovou os dois fluxos e aceitou todas as sugestões em 17/12/2026. |
| DEC-238 | O acabamento visual do site (13/12/2026, concluído): só o que resolve um defeito ou algo medido, com os mesmos textos, as mesmas seções e o mesmo SEO, GEO, Google Analytics e Google Ads, e sem resto de código. O que fica valendo: o conferidor de SEO (`scripts/seo.mjs`, dentro do `verificar_site.mjs`) guarda, por página, o que o Google, o Analytics e o Ads leem e o peso dela (`scripts/seo_referencia.json`, nunca à mão), e recusa a mudança que não foi regravada de propósito (`node scripts/seo.mjs --gravar`, dito no PR) ou a página que crescer mais de 5% ou 10 KB; a Action "SEO e velocidade" mede o LCP e o CLS antes e depois e recusa o que passar do "bom" da web.dev (2,5 s e 0,1) ou piorar além da margem. O texto longo dos guias e dos documentos legais usa o `--peso-leitura` (400); a Política e os Termos usam só os tokens, pela `assets/documento.css`. Nos guias, a chamada vem antes das Fontes (o montador confere). O formulário fica numa coluna, com o Estado e a Cidade "(opcional)"; o simulador não manda pedido com 0 aparelhos; o link de cada PDF escolhe o tipo do pedido pela campanha; a origem do pedido é a página em que a pessoa entrou, guardada só na aba, sem cookie e sem envio ao Google (Política 2026-12-v10). |
| DEC-237 | O logo da AVX para o Google (o "logo" dos dados estruturados do Início, dos guias e da página Guias) é o `assets/logo-avx-quadrado.png`: 512 × 512 px, o "AVX." do topo do site, com as letras em `--bone` e o ponto em `--avx`, sobre o `--ink`, com margem. Sai do `scripts/logo_quadrado.mjs`, que lê as cores dos tokens e usa a Inter do site; mudou o logo ou os tokens, rode o script de novo. A imagem de prévia do compartilhamento continua a `og-avx.png`. |
| DEC-142 | O visual segue o padrão de marca do `CLAUDE.md`, sem copiar a moda de um sistema de celular. |
| DEC-143 | O site é só no escuro da marca. |
| DEC-144 | Quando o aparelho pede menos movimento, saem as animações. |
| DEC-203 | O site é escrito para ser lido e citado pela busca e pelos assistentes de IA (GEO): guias, perguntas frequentes e dados estruturados. |
| DEC-231 | O site novo segue a prancheta aprovada em `prototipo/site/`, sem o produto que saiu (o quando e o como: DEC-234). |
| DEC-234 | As decisões de 11/12/2026. O site novo vira código pelo plano de `docs/plano-site-novo.md`, em PRs de até 1 hora. O AVX-CamLift entra no site só como mais um produto da linha, na categoria AI Security, sem página própria, sem área do instalador e sem apresentação especial; o preço do lote não aparece no site, na Maria nem neste repositório. Todo o material de vendas é PDF, mandado à parte pela equipe; o único link mandado é o da página inicial. O CamLift é para quem quiser comprar, com o foco no instalador. A reserva vai à Maria pelo formulário normal, e ela sabe do produto só pelo conhecimento (`maria/conhecimento.md`), sem código dele na Maria. Alterada em parte pela DEC-240: o AVX-CamLift tem 3D no simulador. |
| DEC-232 | O AVX-CamLift: o mecanismo retrátil de teto da AVX para câmera (o nome é provisório), embutido no forro e comandado por fio pela central de alarme. A garantia é de 90 dias, própria do produto; os "5 anos de garantia com check-ups anuais inclusos" são dos projetos da AVX, e as duas nunca se misturam. Lote 1: preço definido pela equipe; mínimo de 5, 50% de entrada, entrega em 30 a 45 dias, com nota fiscal. O site não leva foto nem vídeo do produto. Uso responsável: nunca banheiro, quarto de terceiros, vestiário nem área de descanso de funcionários (o imóvel de hóspede: DEC-235). |
| DEC-233 | A reserva do CamLift vai à Maria com o tipo "Outro"; a câmera mantém a homologação Anatel do fabricante; a Política não muda por causa do produto. |

## O material de vendas

| DEC | O que vale |
| --- | --- |
| DEC-236 | As medidas do CamLift, pelo tamanho padrão das domos internas comuns: aceita domos de até 111 mm de diâmetro, 110 mm de altura e 530 g; o espaço livre do compartimento é de 130 mm de diâmetro por 125 mm de altura; o furo no forro, de 135 a 140 mm; a carga de projeto, até 1 kg (câmera, cabo e base); o curso, 130 mm. |
| DEC-235 | O lote do CamLift leva só o mecanismo retrátil, sem câmera: o instalador usa a dele. O nome do produto não muda. Nenhum uso em aluguel por temporada nem em imóvel de hóspede. O material leva a linha de uso responsável: só em imóvel próprio ou com autorização, nunca onde outras pessoas esperam privacidade, e sempre seguindo a lei. |
| DEC-177 | O material de vendas: uma página por material, em HTML que vira PDF, com `noindex` e fora do sitemap; chega a quem lê em PDF, mandado à parte (DEC-234). |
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
| DEC-229 | Este é o único repositório da AVX. Ficam o domínio, o e-mail (`sac@` e `privacidade@`), o Search Console, o Analytics e a Maria. |
| DEC-230 | O formulário do site vai direto à Maria, com o cabeçalho de origem do site. |
