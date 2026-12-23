# KICKS LAB — Catálogo de Tênis

Vitrine de tênis feita com **HTML5, CSS3 e JavaScript puro**, com 8 modelos em 4 categorias (Corrida, Urbano, Casual e Outdoor), carrinho, favoritos e página de detalhes. Os dados ficam em JSON local com fallback em JavaScript para funcionar também via `file://`.

![KICKS LAB](screenshots/desktop.jpg)

**Demo online:** [isacsantos01111-glitch.github.io/kicks-lab](https://isacsantos01111-glitch.github.io/kicks-lab/)  
**Portfólio:** [isacsantos01111-glitch.github.io/portifolio-principal](https://isacsantos01111-glitch.github.io/portifolio-principal/)

## Recursos

- Vitrine responsiva com 8 modelos e 4 categorias.
- Busca por nome, marca, cor, categoria, selo ou descrição e filtro por categoria.
- Ordenação por preço ou nome, favoritos e carrinho lateral com subtotal.
- Página de detalhes (`detalhes.html?id=...`) com ficha técnica, parcelamento, seleção de tamanho e modelos relacionados.
- Carrinho, favoritos e pedido simulado salvos no `localStorage`.
- Fotos otimizadas localmente e fallback automático quando o `fetch` é bloqueado em `file://`.
- Layout responsivo, foco visível e textos alternativos nas imagens.

## Estrutura

```
index.html            catálogo principal
detalhes.html         página de detalhes do produto
css/style.css         estilos
js/script.js          vitrine, filtros, favoritos e carrinho
js/detalhes.js        lógica da página de detalhes
data/produtos.json    dados dos produtos
data/produtos.js      cópia de segurança dos dados para file://
assets/               fotos dos tênis
screenshots/          capturas para documentação
```

## Como abrir localmente

Baixe o repositório e abra `index.html` no navegador. Não há build nem dependências externas.

## Créditos

Fotos de tênis obtidas no [Unsplash](https://unsplash.com) e otimizadas para o projeto. Os nomes de modelos e preços são fictícios e servem apenas para demonstração.
