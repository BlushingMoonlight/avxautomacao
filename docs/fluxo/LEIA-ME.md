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

Os fluxos das mudanças de 17/12/2026 (DEC-239), aprovados pelo Jean em 17/12/2026, com todas as sugestões aceitas:

- [`inicio.md`](inicio.md): o Início com menos texto, o objeto 3D que se forma na rolagem, um aparelho em 3D por
  categoria e a casa viva (um apartamento inventado em 3D, comandado pelo app AVX num celular, com o mordomo; DEC-257);
- [`simulador.md`](simulador.md): o 3D ao lado de cada aparelho do simulador e a Maria conversando dentro do site.

O fluxo do que a AVX diz de si para fora, sem servidor (DEC-256), é o [`api.md`](api.md).

Fora deles, o caminho de quem vai morar na casa e do arquiteto (o Início, o simulador e o formulário, que vai
direto à Maria) é o da prancheta aprovada em `prototipo/site/` (DEC-231). A área do instalador e a página do AVX-Suporte Retrátil
saíram com a DEC-234: o produto entra só na categoria AI Security, como mais um da linha. O código já saiu inteiro (o resumo em
[plano-site-novo.md](../plano-site-novo.md)). Uma página que a prancheta não tem passa por um fluxo aqui antes da
prancheta e do código.

## O acabamento visual (DEC-238)

O acabamento não muda o fluxo: as mesmas páginas, as mesmas seções na mesma ordem, os mesmos textos e os mesmos toques.
O que o método contou, a 390 e a 1024 px, e que continua valendo: uma ação principal em cada página; a chamada do Início
antes da primeira rolagem; a ordem de página de venda (promessa, prova, como funciona, perguntas e chamada final, sem
preço); o formulário com 7 campos, 3 obrigatórios; 5 toques do Início, de um guia ou de um PDF até o pedido enviado (8 a
9 pelo simulador, que é opcional).

As três etapas estão concluídas. A 0 não mexe no que a pessoa faz: o conferidor de SEO e velocidade guarda o que o
Google, o Analytics e o Ads leem em cada página (o Analytics continua só depois do aceite dos cookies) e recusa o que
mudar sem querer; a Política e os Termos mudam só de acabamento, sem mudar o texto. A 1 deixa o caminho igual e
ajusta como ele se lê:

- na seção do formulário, o "Montar meu projeto" é um link, com o mesmo texto e no mesmo lugar, e o "Enviar pedido"
  é a única ação principal dela;
- o formulário é uma coluna, na ordem: nome, e-mail, telefone (opcional), tipo de projeto, estado e cidade (opcionais,
  lado a lado), mensagem; continuam 7 campos, 3 obrigatórios;
- com o aviso de cookies aberto ou a barra do fim do simulador na tela, o campo com foco rola para cima deles; o aviso
  e a escolha dos cookies não mudam.

A 2 fecha o acabamento, com os mesmos toques:

- no guia, a chamada ("Pedir proposta") vem antes das Fontes, com o mesmo texto; no celular, o "Neste guia" mostra que
  abre, e o caminho é só "‹ Guias", que volta à lista;
- no simulador, o "Excluir" do ambiente atual fica no fim do grupo dos ambientes, depois do "Criar ambiente", com a mesma
  confirmação; o pedido sem aparelhos não sai, e a pessoa lê o porquê;
- vindo do link de um PDF, o formulário já chega com o tipo do pedido escolhido ("Parceria
  Arquiteto / Designer" pelo dos arquitetos); a pessoa pode trocar, e o resumo do simulador passa por cima;
- a origem que vai à Maria é a do começo da visita (a página onde a pessoa entrou, o site que a trouxe e a campanha),
  guardada só na aba do navegador pelo Início e pelo simulador, sem cookie e sem envio ao Google, e some ao fechar a
  aba; vindo de um guia, a página é a do guia. Os campos que a Maria recebe não mudam; a Política diz isso desde a
  versão 2026-12-v10.
