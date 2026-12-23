# Finora — Clareza para o seu dinheiro

Painel financeiro pessoal em **HTML, CSS e JavaScript puro**, com visual editorial quente (creme, verde-floresta, lima e coral) e **temas claro e escuro**. Todos os dados são uma demonstração local salva no navegador.

| Tema claro | Tema escuro |
| --- | --- |
| ![Finora no tema claro](screenshots/light.jpg) | ![Finora no tema escuro](screenshots/dark.jpg) |

**Demo online:** [isacsantos01111-glitch.github.io/finora](https://isacsantos01111-glitch.github.io/finora/)  
**Portfólio:** [isacsantos01111-glitch.github.io/portifolio-principal](https://isacsantos01111-glitch.github.io/portifolio-principal/)

## Funcionalidades

- **Visão geral** com saldo total, entradas, saídas, saldo do mês, taxa de poupança e comparação entre meses.
- **Gráfico de evolução** em SVG dos últimos 6 meses, com ponto selecionável e resumo acessível.
- **Donut de despesas por categoria** com legenda, valores e insight do maior gasto.
- **Transações** com busca sem acento, filtros (todas, entradas, saídas), paginação e exclusão.
- **Nova transação** em modal com validação de descrição, valor, data e categoria.
- **Metas** com barras de progresso e botão para guardar mais R$ 100.
- **Orçamento mensal** por categoria com estados de atenção e limite excedido.
- **Navegação entre meses** na demonstração de 6 meses, com dados salvos em `localStorage` (`finora.demo.v1`).
- **Tema claro/escuro** com botão no cabeçalho, persistência em `localStorage` (`finora.theme`) e preferência inicial do sistema.
- Layout responsivo, navegação mobile, foco visível, `aria-live`, `prefers-reduced-motion` e fontes locais (Plus Jakarta Sans, Instrument Serif e JetBrains Mono).

![Finora — página completa no tema claro](screenshots/full.jpg)

## Estrutura

```
index.html           estrutura, SVG sprite, modal e script de tema inicial
css/style.css        tokens dos temas claro/escuro, componentes e responsividade
js/script.js         estado, gráficos SVG, filtros, formulário, metas e orçamento
assets/fonts/        fontes locais em woff2
screenshots/         capturas dos temas claro e escuro
```

## Como abrir localmente

Abra `index.html` no navegador. O projeto é estático, funciona via `file://` ou GitHub Pages e não precisa de build. Use o botão de lua/sol no cabeçalho para alternar o tema; o botão "Restaurar demonstração" no rodapé apaga as alterações locais.

## Créditos

Fontes Plus Jakarta Sans, Instrument Serif e JetBrains Mono sob licença SIL Open Font License. Dados financeiros fictícios, gerados apenas para demonstração.
