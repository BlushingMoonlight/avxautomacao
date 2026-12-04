# Instruções para o Claude neste repositório

<!-- bloco-saas-standards v9 — início (copiado do saas-standards; não editar à mão). ADICIONADO no topo do CLAUDE.md do repo; o conteúdo local continua abaixo. -->
Este repositório segue os padrões de `saas-standards` (fonte única da verdade).
**Em conflito entre este bloco e o conteúdo local abaixo, o bloco vence** (ex.: fluxo, PR, revisão, merge).

- **Fluxograma primeiro:** toda feature nova **ou mudança de comportamento** passa pelo fluxograma antes do design. Depois: pesquisa → protótipo em HTML → código. O fluxograma é fluxo/dados/conexões/toques, não visual.
- **Git é a única via de escrita em produção;** MCP é leitura/rascunho.
- **Tudo por PR em português, com revisor independente; nunca push na `main`.** Quem dá o merge é o **orquestrador** (sessão do `saas-standards`), com a CI verde; PR que apaga dado em produção precisa do ok do Jean antes. Esta sessão abre o PR e para; não mergeia.
- **Alinhamento perfeito:** o PR escreve a doc no estado de **depois do merge** ("saiu", "concluída", nunca "aberto" sobre si mesmo); o último PR de um trabalho fecha tudo; Issues e índice são atualizados logo depois do merge.
- **Transversal é ADR; local é DEC; ADR vence DEC.**
- **Banco:** mora no projeto de cada um no Dokploy, no Postgres do modelo "n8n with Postgres", num banco separado do banco do n8n (ADR 0012). **Sem Supabase.** Mudança de banco só por plano aprovado — não migre nem adapte por conta própria.
- **Recurso compartilhado: pare e pergunte.** Qualquer coisa que não seja só deste site (servidor, automações, banco, formulários que chamam o sistema) é transversal; confira no repositório privado do sistema antes de mexer.
<!-- bloco-saas-standards v9 — fim -->

## Específico deste site (AVX)

O que vem abaixo vale só para este repositório e segue o bloco acima.

- Site público da AVX (GitHub Pages, domínio em `CNAME`). Tudo aqui é público, inclusive este arquivo e o `README.md`: nunca coloque token, senha, dado de cliente nem detalhe interno da empresa.
- O dono (Jean) trabalha só pelo iPad. Toda entrega é um **pull request** em português, com resumo do que muda e o que conferir, e passa por um revisor independente antes do Merge. Nunca faça push direto na `main`. Esta sessão abre o PR e para: quem dá o Merge é o **orquestrador** (a sessão do `saas-standards`), com a CI verde e o revisor sem bloqueio; PR que apaga dado em produção precisa antes do ok do Jean.
- Nunca abra Issue aqui (tudo é público). Pendências vão listadas no fim da descrição do PR.
- O padrão de marca abaixo é a fonte única. Se uma página divergir, corrija a página (ou peça para mudar o padrão); os dois nunca convivem.
  - Marca: **AVX** (logo "AVX." com o ponto em Vermelho AVX). Tagline: "A casa que age." Descriptor: "Automação Residencial Bespoke". Copyright: "© 2026 AVX". Assinatura de documentos: "AVX. / A casa que age. / Engenharia Bespoke / avxautomacao.com.br".
  - "Bespoke" com maiúscula quando é conceito. "&" em nomes de produto e categoria; "e" no texto corrido.
  - Claims com redação fechada (copiar literalmente): "instalação sem obras, em média 7 dias úteis"; "5 anos de garantia com check-ups anuais inclusos"; "processamento 100% local — a casa funciona com ou sem internet". O "2.500+ dispositivos compatíveis" (e "mais de 2.500 dispositivos") saiu do site em 01/12/2026, por decisão do Jean: não volta sem nova decisão dele (o `verificar_site.mjs` confere).
  - Valorização: só "valorização estimada de até 11,3%*", com o asterisco e a fonte na mesma página ("Média apurada em imóveis automatizados pela AVX e decorados para venda no litoral de Santa Catarina"). Nunca como garantia. "~22% mais rápido" só com a ressalva de amostra limitada.
  - Marcas de referência (Rolls-Royce, Patek Philippe, Tesla, Palantir, Anduril, SpaceX/Starlink): só como inspiração de princípio de engenharia, nunca como parceria, collab ou produto conjunto, e sempre com o aviso "A AVX não possui vínculo, parceria ou endosso oficial dessas marcas."
  - Marcas citadas como compatibilidade (faixa de integrações, slides de voz e de multimídia) levam a linha "As marcas citadas pertencem aos seus donos. Compatibilidade, sem vínculo oficial."
  - Paleta (tokens): `--ink #0B0B0C`, `--ink-soft #141416`, `--panel #111113`, `--paper #F0EDE7`, `--bone #ECE8E1`, `--bone-dim #B6B2AA`, `--ash #8D8980`, `--avx #DA291C` (Vermelho AVX, acento único), `--avx-hover #C1241A`. Hairlines `rgba(236,232,225,.12)` (suave `.07`). As cores de categoria do catálogo são de interface, não de marca.
  - Tipografia: Inter servida pelo próprio site (`assets/fontes/`: arquivo variável com os pesos 300 a 700 e a licença OFL junto), nunca pelo Google Fonts, com `font-family:'Inter','Helvetica Neue',Arial,sans-serif`. Letter-spacing só na escala fechada: -.025em títulos display, .02em texto, .1em botões, .2em rótulos, .26em eyebrows. Régua vermelha: 58px × 2px.
  - Layout web: `--max 1320px`, `--navh 64px`, `--shell clamp(1.25rem, 5vw, 6.5rem)`, easing `cubic-bezier(.4, 0, 0, 1)`.
  - Categorias (o texto exibido segue esta lista): Central de Controle · Iluminação · Elétrica & Acabamentos · Climatização · Cortinas & Persianas · Multimídia · AI Security.
- Fotos de banco de imagens levam a legenda "Imagem ilustrativa". O portfólio não cita construtora. Não invente projeto, cliente, número nem certificação. Certificações da AVX: só ISO 9001 e ISO 27001. NR-10, NR-12, NBR 5410, LGPD, o método PMI, projetos compatíveis com LEED e o Padrão AVX (selo de qualidade próprio) ficam em "Normas e métodos que seguimos", nunca como certificação (o `verificar_site.mjs` confere).
- Google Analytics em modo básico: nada é carregado nem enviado antes do aceite dos cookies (o script do Google só entra pela `avxCarregarGA()`).
- Contato público: `sac@avxautomacao.com.br` e o formulário do site. Assuntos de privacidade: `privacidade@avxautomacao.com.br` (o canal da Política). **WhatsApp nunca no site** (nem link, nem número): o canal digital de entrada é o formulário.
- O formulário de contato fala com o n8n (endereço e cabeçalho conferidos pelo `scripts/verificar_site.mjs`). Mudar o formulário exige um PR no repositório do n8n também, com a ordem do Merge.
- `app.html` (demonstração do App AVX): tudo simulado na página, sem servidor, sem Google Analytics e sem nada guardado no navegador; nenhum assistente de voz nem serviço de música de terceiros. Os tokens e os cartões ficam organizados no começo do arquivo para virar o painel do cliente. Mexeu nela: `node scripts/app_telas.mjs` (nenhum texto cortado em 12 tamanhos de tela, toque e arrasto, fotos para o PR).
- `material/` (o material de vendas, DEC-177 do sistema): uma página por material (para arquitetos e para a sua casa), com `noindex` e fora do sitemap, só tokens e o padrão de marca inteiro; o material não fala de comissão nem de "reserva técnica", nem para negar; a chamada é a reunião com o Jean, só pelo formulário do site. O PDF não entra no repositório: a Action "Material de vendas" gera no artefato do PR e, no Merge, publica o site no Pages com os PDFs em `material/avx-para-arquitetos.pdf` e `material/avx-para-a-sua-casa.pdf`. Mexeu nele: `node scripts/material_pdf.mjs --capturas=pasta` (nada cortado, de 6 a 10 páginas, até 10 MB).
- Ao mudar uma página, atualize o `lastmod` dela no `sitemap.xml`. Página nova entra no sitemap.
- Ao mudar `privacidade.html` ou `termos.html`, atualize a versão e a data no topo do próprio documento (e o `lastmod`). Tudo o que o site coleta ou para quem manda dados (serviço novo, campo novo no formulário, cookie) entra na Política no mesmo PR. Ponto em aberto fica marcado com `class="confirmar"` e o `verificar_site.mjs` avisa enquanto existir.
- PR: use o modelo `.github/pull_request_template.md`.
- Antes de abrir o PR: `node scripts/verificar_site.mjs` e `node scripts/verificar_design.mjs`.
- **Sistema de design (ADR 0004; DEC-142 a DEC-144 do sistema):** `assets/design/tokens.css` é a **única** fonte de cor, tamanho de letra, espaço, raio, sombra e tempo das três superfícies (o site novo só no escuro; o App AVX nos dois modos, seguindo o celular; o painel nos dois, começando no claro). `assets/design/componentes.css` e os protótipos em `prototipo/` só usam `var(--...)`. A página `prototipo/componentes/` mostra cada componente em todos os estados. Protótipos levam `<meta name="robots" content="noindex, nofollow">`, ficam fora do sitemap e usam só dados inventados. O `verificar_design.mjs` confere o contraste par por par nos dois modos, a letra de no mínimo 12 px, os alvos de 44 px e nenhum valor fora dos tokens. Uma ação principal por tela (`.botao--principal`); o estado sempre em palavra, além da cor.
