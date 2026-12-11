# Plano: o site novo vira código

A ordem dos PRs que levam a prancheta aprovada (`prototipo/site/`, DEC-231) ao código do site, pela DEC-234. É para o
Jean saber o que vem e o que depende dele, e para as sessões do Claude e o revisor seguirem. Não traz código.

## O que a prancheta aprovada tem

Três partes, e só elas:

- **o Início (H):** a promessa, as três frases da marca, a linha AVX por categoria, as marcas compatíveis, o portfólio,
  como funciona e a chamada final;
- **o simulador (C):** montar os ambientes, somar os aparelhos, ver o resumo, baixar o PDF ou pedir a proposta;
- **o formulário de contato (F):** o pedido, que vai direto à Maria (DEC-222, DEC-230).

Os endereços que existem continuam valendo: `/`, `catalogo.html`, `guias/`, `material/`, `privacidade.html` e
`termos.html`. Nenhum muda.

## As regras de todos os PRs

- Cada PR cabe em até 1 hora, no máximo 3 itens, e termina aberto, com os três verificadores verdes
  (`verificar_site.mjs`, `verificar_design.mjs` e `maria_conhecimento.mjs`).
- O visual vem só dos tokens (`assets/design/`) e do padrão de marca do `CLAUDE.md`; o PR que muda tela mostra a árvore
  e os toques.
- O AVX-CamLift aparece só como mais um produto da linha, na categoria AI Security, sem página própria, sem preço e sem
  apresentação especial (DEC-234).
- Página que a prancheta não tem passa antes por um fluxo em `docs/fluxo/` e uma prancheta, com o ok do Jean.

## Os PRs

| PR | O que entra | O que precisa do Jean |
| --- | --- | --- |
| 1 | A DEC-234, a saída da área do instalador (prancheta, fluxo, pesquisa e capturas), o bloco v15 no `CLAUDE.md`, este plano e o AVX-CamLift no conhecimento da Maria, fora do FAQ do site | Responder as questões do fim |
| 2 | A base e o Início (H): o topo, o menu, o rodapé e o Início inteiro em `index.html`, com o AVX-CamLift na linha da categoria AI Security | Olhar as capturas (390, 820 e 1024 px) no PR |
| 3 | O simulador (C) em `catalogo.html`, no mesmo endereço, com o resumo e o PDF do projeto | Olhar as capturas no PR |
| 4 | O formulário (F) no visual novo, com os mesmos campos e o mesmo destino na Maria; a reserva do CamLift usa o tipo "Outro". Se um campo mudar, vira par com um PR no repositório da Maria, com a ordem do Merge | Mandar um pedido de teste pelo formulário depois do Merge |
| 5 | Os PDFs do material (para arquitetos, para a sua casa e a ficha técnica) no visual novo, gerados pela Action "Material de vendas" | Aprovar os PDFs do artefato do PR antes do Merge |
| 6 | Os guias, a Política e os Termos no topo e no rodapé novos, sem mudar o texto jurídico | Nada |
| 7 | O SEO e o GEO no padrão do site do RXSync (DEC-203): o `sitemap.xml` com o `lastmod` de cada página, o `robots.txt` com os robôs de busca e de IA, a prévia do link em toda página e os dados estruturados (a empresa, o site, o serviço e as perguntas frequentes). O RXSync não tem `llms.txt` nem IndexNow, e por isso eles não entram | Pedir a nova leitura do sitemap no Search Console |

As páginas de categoria, de produto e "sobre" não estão na prancheta aprovada. Se o Jean as quiser, cada uma vira
primeiro um fluxo e uma prancheta, e só então código, num PR depois do 7.

## Questões abertas para o Jean

- **Q-1. O CamLift na linha:** basta o nome na linha de AI Security ("AVX-MMWave · AVX-CamLift"), sem frase nem link?
  Sugestão: só o nome, como os outros produtos da linha.
- **Q-2. A quem o CamLift é vendido:** a DEC-232 falava do instalador de câmera e alarme. Sem a área, o lote continua
  só para o instalador, ou qualquer pessoa pode reservar pelo formulário? Sugestão: o lote, com mínimo de 5, segue para
  quem instala; a Maria passa os outros casos à equipe.
- **Q-3. O preço do lote:** sem a área, o preço não aparece em nenhuma página, e a Maria não escreve preço (o
  conhecimento da AVX não tem valores). Quem pergunta o preço é passado à equipe. Sugestão: manter assim.
- **Q-4. Páginas além da prancheta:** quer páginas de categoria, de produto ou "sobre"? Sugestão: não por agora; o
  Início já traz a linha, o portfólio e como funciona.
