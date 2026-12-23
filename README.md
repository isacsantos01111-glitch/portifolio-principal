# Isac Santos (Isac de Jesus Santos) — Portfólio

Portfólio pessoal single-page feito à mão com **HTML5, CSS3 e JavaScript puro**, sem frameworks e sem etapa de build. Reúne trajetória, competências, projetos reais, processo de trabalho, FAQ e contato — com tema escuro/dourado por padrão e tema claro persistido no navegador.

![Portfólio de Isac Santos](screenshots/portfolio.jpg)

**Site publicado:** [isacsantos01111-glitch.github.io/portifolio-principal](https://isacsantos01111-glitch.github.io/portifolio-principal/)

## Projetos publicados

Cada projeto também vive em um repositório próprio, com README, screenshots e demonstração no GitHub Pages:

| Projeto | Demonstração | Repositório |
| --- | --- | --- |
| KICKS LAB — Catálogo de Tênis | [Abrir demo](https://isacsantos01111-glitch.github.io/kicks-lab/) | [kicks-lab](https://github.com/isacsantos01111-glitch/kicks-lab) |
| Catálogo Tech | [Abrir demo](https://isacsantos01111-glitch.github.io/catalogo-tech/) | [catalogo-tech](https://github.com/isacsantos01111-glitch/catalogo-tech) |
| Lista de Tarefas | [Abrir demo](https://isacsantos01111-glitch.github.io/lista-de-tarefas/) | [lista-de-tarefas](https://github.com/isacsantos01111-glitch/lista-de-tarefas) |
| Calculadora | [Abrir demo](https://isacsantos01111-glitch.github.io/calculadora/) | [calculadora](https://github.com/isacsantos01111-glitch/calculadora) |
| Buraco Negro TON 618 | [Abrir demo](https://isacsantos01111-glitch.github.io/buraco-negro-ton-618/) | [buraco-negro-ton-618](https://github.com/isacsantos01111-glitch/buraco-negro-ton-618) |
| Agregador de Links | [Abrir demo](https://isacsantos01111-glitch.github.io/agregador-de-links/) | [agregador-de-links](https://github.com/isacsantos01111-glitch/agregador-de-links) |
| TechDesk — Central de Chamados de TI | [Abrir demo](https://isacsantos01111-glitch.github.io/techdesk/) | [techdesk](https://github.com/isacsantos01111-glitch/techdesk) |
| Finora — Painel Financeiro Pessoal | [Abrir demo](https://isacsantos01111-glitch.github.io/finora/) | [finora](https://github.com/isacsantos01111-glitch/finora) |

Os mesmos projetos também estão em `projetos/` e abrem direto pelo portfólio, inclusive offline.

## Recursos do site

- Tema escuro/dourado por padrão e tema claro salvo em `localStorage` (sem piscada no carregamento).
- Menu mobile, rolagem suave, link ativo por seção, botão de voltar ao topo e animações com `IntersectionObserver`.
- Filtro de projetos, modal de detalhes com armadilha de foco, fechamento por `Esc` e links para demo e GitHub.
- Seção de contato com copiar e-mail/telefone, formulário que abre o app de e-mail e links sociais.
- Currículo separado (`curriculo.html`) otimizado para imprimir ou salvar em PDF em A4.
- Fontes, ícones do Font Awesome e imagens hospedados localmente; suporte a `prefers-reduced-motion`.
- Acessibilidade: HTML semântico, `aria-*`, foco visível, textos alternativos e navegação por teclado.

## Estrutura

```
index.html             página principal (single-page)
curriculo.html         currículo para impressão/PDF
css/style.css          tema escuro (:root), tema claro (html.light-theme) e layout
js/script.js           tema, menu, filtro, modal, links dos projetos, contato e formulário
assets/                fotos, capturas dos projetos, fontes locais e Font Awesome
projetos/              8 demos estáticas (cada uma com README e screenshots/)
screenshots/           captura usada neste README
LEIA-ME.txt            guia rápido de edição e publicação
```

## Como abrir localmente

Baixe o repositório e abra `index.html` no navegador. O site funciona via `file://`, sem servidor e sem instalar dependências.

## Como publicar

O site é estático e já está pronto para GitHub Pages: publique a branch `main` na raiz (`/`). Cada pasta em `projetos/` também pode ser publicada como repositório próprio — todas estão independentes, com fontes e ícones locais, e incluem `.nojekyll`.

## Contato

- GitHub: [github.com/isacsantos01111-glitch](https://github.com/isacsantos01111-glitch)
- LinkedIn: [linkedin.com/in/isacsantos01111](https://linkedin.com/in/isacsantos01111)
- E-mail: [isacsantos01111@gmail.com](mailto:isacsantos01111@gmail.com)
