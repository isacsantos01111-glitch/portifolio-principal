# Buraco Negro TON 618

Simulação visual do quasar **TON 618** em **Canvas 2D**, com disco de acreção em rotação, anel de fótons, horizonte de eventos e campo de estrelas desenhados quadro a quadro — sem bibliotecas externas.

![Buraco Negro TON 618](screenshots/desktop.jpg)

**Demo online:** [isacsantos01111-glitch.github.io/buraco-negro-ton-618](https://isacsantos01111-glitch.github.io/buraco-negro-ton-618/)  
**Portfólio:** [isacsantos01111-glitch.github.io/portifolio-principal](https://isacsantos01111-glitch.github.io/portifolio-principal/)

## Recursos

- Disco de acreção com centenas de partículas, nuvens de brilho e efeito Doppler (lado que se aproxima mais quente e brilhante).
- Anel de fótons, sombra do horizonte de eventos e lente gravitacional simulada no Canvas.
- Campo de estrelas pré-renderizado para manter a animação leve.
- Arraste com mouse ou toque para inclinar e girar a câmera.
- **Espaço** pausa/continua e **F** alterna a tela cheia; também há botões na tela para toque.
- Inicia pausado quando o sistema pede menos movimento (`prefers-reduced-motion`).
- Layout responsivo com fontes locais (Bricolage Grotesque, Instrument Serif e JetBrains Mono).

## Estrutura

```
index.html           Canvas, estilos, controles e simulação
assets/fonts/        fontes locais em woff2
screenshots/         captura para documentação
```

## Como abrir localmente

Abra `index.html` no navegador. O projeto funciona offline, sem build e sem dependências externas.

## Créditos

Fontes Bricolage Grotesque, Instrument Serif e JetBrains Mono sob licença SIL Open Font License.
