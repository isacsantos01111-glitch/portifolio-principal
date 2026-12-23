# Catálogo Tech

Loja de tecnologia fictícia com **24 produtos** em **4 categorias** (Áudio, Periféricos, Casa e Acessórios), feita com HTML, CSS e JavaScript puro — sem build, sem dependências e funcionando direto no navegador.

## Funcionalidades

- **Busca instantânea** por nome, categoria ou descrição, ignorando acentos e usando prefixo de palavra (buscar "fone" não traz "microfone").
- **Filtros por categoria** com contagem de itens e filtro especial de **Favoritos**.
- **Ordenação** por avaliação, menor preço, maior preço ou nome (A–Z).
- **Paginação** com 8 produtos por página e rolagem suave até o catálogo.
- **Modal de detalhes** com descrição, especificações, avaliações, preço, preço anterior, parcelamento e seletor de quantidade.
- **Favoritos** e **sacola** persistidos em `localStorage` (com fallback silencioso se o armazenamento estiver bloqueado).
- **Sacola lateral** com quantidade por item, remoção, subtotal, frete (grátis acima de R$ 199), barra de progresso do frete grátis e checkout simulado.
- **Layout responsivo** (desktop, tablet e celular), foco visível, navegação por teclado, fechamento com `Esc`, armadilha de foco nos diálogos, atalho `/` para buscar e suporte a `prefers-reduced-motion`.
- **Ícones SVG próprios** (24 ilustrações de produtos + ícones de interface) e fontes locais do portfólio (Plus Jakarta Sans, Instrument Serif e JetBrains Mono).

## Estrutura

```
catalogo-tech/
├── index.html        # marcação, biblioteca de ícones SVG e diálogos
├── css/style.css     # tema claro azul/verde-água, responsivo
├── js/produtos.js    # base de 24 produtos (window.CATALOGO_TECH)
├── js/script.js      # busca, filtros, paginação, favoritos, sacola e modal
└── README.md
```

Para adicionar ou editar produtos, altere `js/produtos.js` — o restante da interface (contadores, filtros, modal, sacola e parcelamento) é atualizado automaticamente.

## Observações

- As fontes são carregadas de `../../assets/fonts/` (pasta do portfólio). Se a pasta `catalogo-tech` for aberta isoladamente, o navegador usa as fontes do sistema sem quebrar o layout.
- O checkout é apenas uma demonstração: nenhum pagamento é processado.
- As ilustrações dos produtos foram desenhadas em SVG para este projeto.
