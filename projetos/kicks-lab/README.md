# KICKS LAB — Catálogo de Tênis

Projeto front-end desenvolvido com **HTML5**, **CSS3** e **JavaScript puro (ES6+)**, com dados de produtos em JSON local (`data/produtos.json`) e cópia de segurança em `data/produtos.js` para funcionar mesmo quando aberto direto pelo arquivo (`file://`).

## Recursos

- Vitrine responsiva com **8 modelos** e **4 categorias** (Corrida, Urbano, Casual e Outdoor).
- Busca por nome, marca, cor, categoria, selo ou descrição e filtro por categoria.
- Ordenação por preço ou nome, favoritos e carrinho lateral com subtotal.
- Página de detalhes (`detalhes.html?id=...`) com ficha técnica em tópicos, parcelamento, seleção de tamanho e modelos relacionados.
- Carrinho, favoritos e pedido simulado salvos no `localStorage`.
- Fotos em alta resolução (900 × 675) recortadas no padrão 4:3 e otimizadas localmente.
- Fallback automático de dados quando o `fetch` é bloqueado em `file://`.

## Estrutura

```
index.html            catálogo principal
detalhes.html         página de detalhes do produto
css/style.css         estilos
js/script.js          lógica do catálogo e do carrinho
js/detalhes.js        lógica da página de detalhes
data/produtos.json    dados dos produtos
data/produtos.js      mesma base em JS (fallback para file://)
assets/               fotos dos calçados (arquivos .jpg)
```

## Como rodar

Abra `index.html` no navegador. Para servir localmente:

```bash
npx serve .
```

## Créditos das imagens

Fotos de tênis obtidas no [Unsplash](https://unsplash.com) e otimizadas para o projeto. Os nomes de modelos e preços são fictícios e servem apenas para fins de demonstração.
