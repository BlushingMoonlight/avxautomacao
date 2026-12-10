# Fluxo: o site da AVX

Esta pasta descreve **o que** o site da AVX faz e **como** cada pessoa o usa, sem nenhum visual. É o passo 1 do método
do `saas-standards`: primeiro o fluxo, depois a pesquisa de design e o protótipo em HTML (`prototipo/`), e só então o
código (ADR 0004). É para o Jean aprovar e para as sessões do Claude e o revisor seguirem.

Desde a DEC-229, este é o único repositório da AVX, e o fluxograma mora aqui. O repositório é público: nada de custo,
margem, fornecedor, dado de cliente nem detalhe interno. Os arquivos `.md` ficam fora da publicação do site (a Action
"Material de vendas" copia o site sem eles): estes documentos não viram página.

## A regra desta pasta

Aqui se escreve só o que a pessoa vê, o que ela faz, em que ordem e com quantos toques, e de onde cada dado vem e para
onde vai. Aqui **não** entram:

- cor, fonte, tamanho, espaçamento ou ícone;
- nome de componente visual;
- posição na tela além da ordem em que as coisas aparecem.

O jeito de mostrar vem depois, na pesquisa de design e na prancheta em HTML. O que não se sabe vai para as questões do
fim de cada documento, nunca para o texto como se estivesse decidido.

## Os documentos

| Documento | O que responde |
| --- | --- |
| [instalador.md](instalador.md) | O instalador de câmera e alarme, um público novo no site: a área do instalador, a página do AVX-CamLift, o que ele lê em que ordem e o caminho até a reserva do lote 1 (DEC-232 e DEC-233) |

O caminho de quem vai morar na casa e do arquiteto (o simulador, o pedido de proposta e o formulário, que vai direto à
Maria) é o da prancheta aprovada em `prototipo/site/` (DEC-231), resumido na seção 1 do [instalador.md](instalador.md).
