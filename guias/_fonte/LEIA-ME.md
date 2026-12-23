# Fontes dos guias

As fontes dos guias do site da AVX (DEC-203, no `DECISOES.md` da raiz), no mesmo formato dos guias do site do RXSync.
Para as sessões do Claude e o revisor. Esta pasta começa com "_" e fica fora da publicação (a Action "Material de vendas"
copia o site sem ela): nada daqui vira página, nem este arquivo. As páginas são montadas por
`node scripts/guias_montar.mjs` e conferidas pelo `node scripts/verificar_site.mjs` e pelo `node scripts/guias_telas.mjs`.

## Um guia = um arquivo

`<endereço>.md`, com o cabeçalho entre as linhas `---` e depois o texto.

```
---
titulo: Título, com a pergunta que a pessoa faz ao Google ou ao assistente de IA
titulo-busca: (opcional) o título que o Google mostra, com a busca no começo, "| AVX" no fim e até 60 letras
                                    (o titulo continua no alto da página e na prévia do link; DEC-261)
descricao: Uma frase para o Google e para a prévia do link, com até uns 155 caracteres
endereco: o-endereco-do-guia        (vira /guias/o-endereco-do-guia/; depois de publicado, nunca muda)
tema: casa | arquitetos | tecnologia
pesquisa-alvo: o que a pessoa pergunta
publicado-em: AAAA-MM-DD
revisado-em: AAAA-MM-DD             (troque a cada revisão; com mais de 6 meses, o verificar avisa)
atualizado-em: AAAA-MM-DD           (opcional: a página mudou sem o texto ser revisado; vale só para o sitemap)
rascunho: sim | não                 (sim: página com noindex, fora do sitemap, da página Guias e dos relacionados)
relacionados: outro-guia, mais-um   (viram os cartões de "Leia também")
perguntas:
  - pergunta: Pergunta frequente?
    resposta: Resposta curta (a mesma aparece na página e nos dados estruturados)
chamada-titulo: (opcional) o título da chamada
chamada-texto: (opcional) o texto da chamada
---
```

## O texto

- `## Título de seção` (entra no índice) e `### Subtítulo`; parágrafos separados por uma linha em branco; listas com `- `.
- `**negrito**` e `[texto](/endereço-do-site)` ou `[texto](https://…)`.
- **Todo número precisa da fonte no mesmo trecho:** `(fonte: Nome, ano)`. Citações, números com fonte e fontes de
  referência aumentam a chance de um assistente de IA citar a página; a mesma palavra-chave repetida piora (o estudo
  do GEO, na pesquisa de design da AVX).
- O padrão de marca do `CLAUDE.md` deste repositório vale inteiro: os claims só com a redação fechada ("instalação sem
  obras, em média 7 dias úteis"; "5 anos de garantia com check-ups anuais inclusos"; "processamento 100% local — a casa
  funciona com ou sem internet"), a valorização só com o asterisco e a fonte, certificação só ISO 9001 e ISO 27001,
  marca de terceiro só como compatibilidade (com a linha "As marcas citadas pertencem aos seus donos. Compatibilidade,
  sem vínculo oficial.") e nada de número, cliente, projeto ou certificação inventados. Nada de WhatsApp nem telefone.
- No fim, a seção `## Fontes`, com o link de cada fonte usada no texto (cada item com `[Nome, ano](https://…)`), e a
  `:::chamada` logo antes dela (DEC-238; o montador confere).

## As 10 peças

Cada peça abre com `:::nome` e fecha com `:::`, sozinhos na linha.

| Peça | Como usar |
|---|---|
| `:::resposta-curta` | a resposta em 2 ou 3 frases, logo no começo |
| `:::na-avx` | como a AVX faz isso |
| `:::passos` | uma linha `- ` por passo |
| `:::tabela Legenda` | tabela com `\|`; a fonte dos números pode ir na legenda |
| `:::aviso` | o cuidado que a pessoa precisa ter |
| `:::para-conferir Legenda` | a lista para conferir (no projeto, na obra, na proposta), uma linha `- ` por item |
| `:::imagem` | linhas `src:` (arquivo do site), `alt:`, `legenda:`, `largura:` e `altura:`; foto de banco de imagens com a legenda "Imagem ilustrativa" |
| `:::perguntas` | vazia: usa as perguntas do cabeçalho |
| `:::chamada` | vazia: o "Marcar a reunião", que leva ao formulário do site |
| `:::cartao-de-guia endereço` | o cartão de outro guia publicado |

O topo, o rodapé e o HTML de cada peça ficam no `molde.html`. O topo e o rodapé são os mesmos do Início, com o estilo
no `assets/site.css`; o das peças fica no `assets/guias.css` (só tokens).

## Rascunho e publicação

Um PR por guia, sempre com `rascunho: sim`: a página existe, com noindex, e fica fora do sitemap, da página Guias, dos
"Leia também" e do menu. O último PR do trabalho troca todos para `rascunho: não` de uma vez: aí nascem a página
`/guias/`, o link "Guias" no rodapé e as entradas no `sitemap.xml`, com a data de revisão de cada guia.
