# Agregador de Links

Página de links pessoais com visual em vidro (**glassmorphism**), foto de perfil com efeito flip 3D e alternância de tema com wallpapers próprios — feita com HTML, CSS e JavaScript puro.

![Agregador de Links](screenshots/desktop.jpg)

**Demo online:** [isacsantos01111-glitch.github.io/agregador-de-links](https://isacsantos01111-glitch.github.io/agregador-de-links/)  
**Portfólio:** [isacsantos01111-glitch.github.io/portifolio-principal](https://isacsantos01111-glitch.github.io/portifolio-principal/)

## Recursos

- Cartão central com `backdrop-filter`, transparência e bordas suaves.
- Foto de perfil que gira no hover para revelar a logo.
- Tema claro/escuro salvo em `localStorage`, cada um com seu wallpaper.
- Ícones do Font Awesome hospedados localmente (sem CDN).
- Links para GitHub, LinkedIn, portfólio, e-mail e WhatsApp.
- Layout responsivo e foco visível.

## Estrutura

```
index.html                   página e links
css/style.css                estilos, temas e animações
js/script.js                 troca de tema e persistência
assets/                      foto de perfil, logo e wallpapers
assets/vendor/fontawesome/   ícones locais (CSS + webfonts)
screenshots/                 captura para documentação
```

## Como abrir localmente

Abra `index.html` no navegador. Tudo funciona offline, sem build e sem dependências externas em tempo de execução.

## Créditos

Ícones do Font Awesome Free (CC BY 4.0 / SIL OFL 1.1 / MIT). Os wallpapers e a foto de perfil são arquivos locais do projeto.
