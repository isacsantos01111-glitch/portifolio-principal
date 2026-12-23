document.addEventListener('DOMContentLoaded', () => {
    const botaoTema = document.getElementById('trocaTema');
    const body = document.body;
    const icone = botaoTema ? botaoTema.querySelector('i') : null;

    // Wallpaper 1 padrão para o Modo Escuro, Wallpaper 2 para o Modo Claro
    const wallpaperDark = 'url("assets/wallpaper1.jpg")';
    const wallpaperLight = 'url("assets/wallpaper2.jpg")';

    function lerTema() {
        try {
            return localStorage.getItem('theme');
        } catch (err) {
            return null;
        }
    }

    function salvarTema(tema) {
        try {
            localStorage.setItem('theme', tema);
        } catch (err) {
            // Armazenamento indisponível (ex.: modo privado): o tema só não fica salvo.
        }
    }

    function aplicarTema(claro) {
        body.classList.toggle('dark-mode', !claro);
        body.style.backgroundImage = claro ? wallpaperLight : wallpaperDark;
        if (icone) icone.className = claro ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
        if (botaoTema) {
            botaoTema.setAttribute('aria-label', claro ? 'Mudar para o tema escuro' : 'Mudar para o tema claro');
            botaoTema.setAttribute('title', claro ? 'Mudar para o tema escuro' : 'Mudar para o tema claro');
        }
    }

    // 1. Verifica se o usuário deixou salvo o tema "light" na última visita
    aplicarTema(lerTema() === 'light');

    // 2. Evento de clique para alternar entre os temas e imagens de fundo
    if (botaoTema) {
        botaoTema.addEventListener('click', () => {
            const claro = body.classList.contains('dark-mode');
            aplicarTema(claro);
            salvarTema(claro ? 'light' : 'dark');
        });
    }
});
