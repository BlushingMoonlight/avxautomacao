# AVX — site

O site público da AVX (avxautomacao.com.br): automação residencial Bespoke. Este repositório é o código do site, em
HTML, CSS e JavaScript simples, sem etapa de build para as páginas principais. Tudo aqui é público, de propósito.

## Como o site é publicado

O site é servido pelo **GitHub Pages** a partir da branch `main`, no domínio definido no arquivo `CNAME`. Tudo o que
entra na `main` vai ao ar em 1 ou 2 minutos. O material de vendas em PDF é gerado por uma Action própria
("Material de vendas") e publicado junto, no mesmo momento.

## O que tem aqui

| Caminho | O que é |
|---|---|
| `index.html` | página inicial, com o formulário de contato |
| `catalogo.html` | simulador de projeto (catálogo de dispositivos) |
| `guias/` | guias de apoio, montados a partir de textos-fonte |
| `material/` | o material de vendas, fora do sitemap e dos buscadores |
| `privacidade.html` e `termos.html` | Política de Privacidade e Termos de Uso, com versão e data no topo |
| `assets/` | estilos, imagens, a fonte Inter (com a licença) e os tokens de design em `assets/design/` |
| `prototipo/` | protótipos de design em HTML, fora do sitemap e dos buscadores |
| `maria/` | o que a assistente virtual pode dizer pela AVX; as perguntas frequentes do site saem daqui |
| `api/v1/avx.json` | a API pública da AVX, só leitura: as respostas oficiais, geradas de `maria/`; o contrato está em `docs/api/` |
| `docs/` | o fluxo do site, o contrato da API e o plano das mudanças de página |
| `DECISOES.md` | resumo das decisões que as páginas e os scripts citam |
| `<chave>.txt` na raiz | a chave pública do IndexNow, o aviso de página mudada aos buscadores (`scripts/indexnow.mjs`) |
| `scripts/` | os verificadores e os geradores (veja abaixo) |

## Como rodar os verificadores

Precisa só do Node.js. Na raiz do repositório:

```
node scripts/verificar_site.mjs
node scripts/verificar_design.mjs
node scripts/maria_conhecimento.mjs
node scripts/api_montar.mjs --conferir
node scripts/fronteira.mjs
```

- `verificar_site.mjs`: links, imagens, metadados, sitemap e o padrão de marca.
- `verificar_design.mjs`: o uso dos tokens, contraste, tamanho mínimo de letra e alvos de toque.
- `maria_conhecimento.mjs`: confere o conhecimento e as perguntas da pasta `maria/`.

- `api_montar.mjs`: gera o `api/v1/avx.json`; com `--conferir`, só confere que ele bate com `maria/` e com o contrato.
- `fronteira.mjs`: confere o contrato da API e que nada de outro negócio entra aqui.

Os cinco rodam também em todo pull request, na Action "Conferir pull request".

## Como contribuir

Mudanças entram só por **pull request**, em português, usando o modelo em `.github/pull_request_template.md`. Não há
push direto na `main`. Antes de abrir, rode os cinco verificadores acima; o pull request só segue com a conferência
verde e depois de uma revisão independente. Para desfazer uma mudança, abra um pull request de reversão.

Não abra Issue neste repositório e não coloque nele nenhum dado de cliente, senha, token ou detalhe interno.

## Onde ficam as regras

- `CLAUDE.md`: o padrão de marca, as regras de conteúdo e o fluxo de trabalho.
- `.github/pull_request_template.md`: o modelo do pull request.
- `DECISOES.md`: as decisões que valem para o site.

## Segurança

Achou uma falha? Veja o [SECURITY.md](SECURITY.md).
