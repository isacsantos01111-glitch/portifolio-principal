# Catálogo Tech

Loja de tecnologia fictícia com **24 produtos** em **4 categorias** (Áudio, Periféricos, Casa e Acessórios), feita com HTML, CSS e JavaScript puro — sem build, sem dependências externas e funcionando direto no navegador.

![Catálogo Tech](screenshots/desktop.jpg)

**Demo online:** [isacsantos01111-glitch.github.io/catalogo-tech](https://isacsantos01111-glitch.github.io/catalogo-tech/)  
**Portfólio:** [isacsantos01111-glitch.github.io/portifolio-principal](https://isacsantos01111-glitch.github.io/portifolio-principal/)

## Funcionalidades

- **Busca instantânea** por nome, categoria ou descrição, ignorando acentos e usando prefixo de palavra (buscar "fone" não traz "microfone").
- **Filtros por categoria** com contagem de itens e filtro especial de **Favoritos**.
- **Ordenação** por avaliação, menor preço, maior preço ou nome (A–Z).
- **Paginação** com 8 produtos por página e rolagem suave até o catálogo.
- **Modal de detalhes** com descrição, especificações, avaliações, preço, preço anterior, parcelamento e seletor de quantidade.
- **Favoritos** e **sacola** persistidos em `localStorage` (com fallback silencioso se o armazenamento estiver bloqueado).
- **Sacola lateral** com quantidade por item, remoção, subtotal, frete (grátis acima de R$ 199), barra de progresso do frete grátis e checkout simulado.
- **Layout responsivo** (desktop, tablet e celular), foco visível, `aria-live`, navegação por teclado e respeito a `prefers-reduced-motion`.

## Estrutura

```
index.html           estrutura e biblioteca de ícones SVG
css/style.css        estilos e responsividade
js/produtos.js       catálogo local (24 produtos)
js/script.js         filtros, busca, ordenação, favoritos, sacola e modal
assets/fonts/        fontes locais (Plus Jakarta Sans, Instrument Serif e JetBrains Mono)
screenshots/         capturas para documentação
```

## Como abrir localmente

Abra `index.html` no navegador. O projeto é 100% estático e funciona via `file://` ou GitHub Pages.

## Créditos

Fontes Plus Jakarta Sans, Instrument Serif e JetBrains Mono sob licença SIL Open Font License. Produtos, marcas e preços são fictícios.
