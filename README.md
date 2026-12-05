# AVX — site

O site público da AVX (avxautomacao.com.br), publicado pelo GitHub Pages a partir da `main`.

## Páginas

| Arquivo | O que é |
|---|---|
| `index.html` | página inicial, com o formulário de contato |
| `catalogo.html` | simulador de projeto (catálogo de dispositivos) |
| `app.html` | demonstração do App AVX (casa simulada; não chama servidor nem guarda nada) |
| `material/` | o material de vendas (para arquitetos, para a sua casa e a ficha técnica), com `noindex` e fora do sitemap; o PDF sai na Action "Material de vendas" |
| `privacidade.html` e `termos.html` | Política de Privacidade e Termos de Uso (com versão e data no topo) |
| `assets/` | estilo dos documentos legais (`documento.css`), favicon, imagens de compartilhamento, prévia do app e a fonte Inter (`assets/fontes/`, com a licença) |
| `assets/design/` | Os tokens e os componentes de design (a única fonte de cor, letra, espaço e tempo) |
| `prototipo/` | Os protótipos de design em HTML, com noindex e fora do sitemap (a página de componentes) |
| `scripts/` | `verificar_site.mjs` e `verificar_design.mjs` (rodam em todo PR), `app_telas.mjs` (fotos e conferência da demonstração, roda no computador e na Action "Telas do App AVX", só no PR que mexe na tela) e `material_pdf.mjs` (o PDF do material, na Action) |

## No dia a dia

1. O Claude abre um **pull request** com as mudanças e a explicação.
2. O GitHub confere links, imagens e o padrão de marca (✓ verde no pull request).
3. Um revisor independente confere e o orquestrador (a sessão do `saas-standards`) dá o **Merge**, com a CI verde.
4. Em 1 ou 2 minutos o site está atualizado.

Para desfazer: no pull request, botão **Revert**, e o orquestrador dá o Merge do pull request de reversão.

## Segurança

Achou uma falha? Ver [SECURITY.md](SECURITY.md).
