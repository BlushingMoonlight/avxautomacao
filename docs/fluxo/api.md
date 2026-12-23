# Fluxo: o que a AVX diz de si para fora

Para o Jean e para quem mexe no conhecimento ou na API. A AVX não tem servidor nem banco: ela publica fatos e não recebe
nada por API (DEC-256). O formulário e a conversa do site são portas da Maria.

```mermaid
flowchart LR
  C[maria/conhecimento.md<br/>muda só por PR] -->|no PR, api_montar.mjs| J[api/v1/avx.json]
  C -->|no PR, --faq| F[as perguntas do Início]
  C -->|no Merge, a Action Publicar na Maria| M[a Maria guarda o texto com a versão]
  J -->|no Merge, vai ao ar com o site| S[avxautomacao.com.br/api/v1/avx.json]
  S -.->|ela lê e compara a versão| M
```

| Passo | O que entra | O que sai | Toques do Jean |
| --- | --- | --- | --- |
| Mudar um fato | o PR com o conhecimento | o JSON e as perguntas do Início, no mesmo PR | nenhum além do ok |
| Publicar | o Merge | o texto na Maria e o arquivo no site | nenhum |
| Conferir a versão | o `versao` do JSON | igual ao SHA-256 do que a Maria guardou: em dia; diferente: a publicação não chegou | nenhum |

- **O que vai no JSON:** as respostas que a Maria recebe, menos a que só existe na conversa (a R-012), as frases de redação fechada e a versão. O formato é o do
  contrato, em [`../api/avx.v1.json`](../api/avx.v1.json).
- **O que não vai:** a R-012 e qualquer texto sobre comissão ou reserva técnica, que a AVX não publica (DEC-179; o
  `api_montar.mjs` barra); a origem das respostas, os limites do que ela diz, os modelos de mensagem e qualquer dado de pessoa.
- **O que é fato e o que é conduta:** o fato mora aqui; quantas perguntas fazer, quando oferecer a reunião e o tom são do
  manual da Maria. O `scripts/fronteira.mjs` acusa roteiro no conhecimento.
- **Mudança que quebra:** dentro da v1 só se acrescenta. Tirar ou renomear um campo pede um `v2`, com os dois no ar até
  quem lê trocar.
