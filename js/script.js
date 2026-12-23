document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const html = document.documentElement;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ======================================================================
    // 1. TEMA CLARO / ESCURO
    // ======================================================================
    const themeToggle = document.getElementById('trocaTema');
    const themeIcon = themeToggle ? themeToggle.querySelector('i') : null;
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    function applyTheme(isLight) {
        html.classList.toggle('light-theme', isLight);
        if (themeMeta) themeMeta.setAttribute('content', isLight ? '#faf7f0' : '#080706');

        if (themeToggle) {
            themeToggle.classList.toggle('active', isLight);
            themeToggle.setAttribute('aria-pressed', String(isLight));
            themeToggle.setAttribute('aria-label', isLight ? 'Mudar para o tema escuro' : 'Mudar para o tema claro');
            themeToggle.setAttribute('title', isLight ? 'Mudar para o tema escuro' : 'Mudar para o tema claro');
        }
        if (themeIcon) {
            themeIcon.className = isLight ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
        }
        try {
            localStorage.setItem('theme', isLight ? 'light' : 'dark');
        } catch (err) {
            // Navegador bloqueou o armazenamento: o tema só não fica salvo.
        }
    }

    let savedTheme = null;
    try {
        savedTheme = localStorage.getItem('theme');
    } catch (err) {
        savedTheme = null;
    }
    applyTheme(savedTheme === 'light' || html.classList.contains('light-theme'));

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            applyTheme(!html.classList.contains('light-theme'));
        });
    }

    // ======================================================================
    // 2. MENU MOBILE
    // ======================================================================
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    function setMenuState(isOpen) {
        if (!navMenu || !menuToggle) return;
        navMenu.classList.toggle('open', isOpen);
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
        const icon = menuToggle.querySelector('i');
        if (icon) icon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    }

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            setMenuState(!navMenu.classList.contains('open'));
        });

        navLinks.forEach((link) => {
            link.addEventListener('click', () => setMenuState(false));
        });

        document.addEventListener('click', (event) => {
            if (
                navMenu.classList.contains('open') &&
                !navMenu.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                setMenuState(false);
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 1080) setMenuState(false);
        });
    }

    // ======================================================================
    // 3. BARRA DE PROGRESSO, CABEÇALHO, LINK ATIVO E VOLTAR AO TOPO
    // ======================================================================
    const header = document.getElementById('header');
    const scrollProgress = document.getElementById('scrollProgress');
    const backToTop = document.getElementById('backToTop');
    const sections = document.querySelectorAll('main section[id]');

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    function updateScrollUI() {
        const scrollTop = window.scrollY || window.pageYOffset;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(Math.max((scrollTop / docHeight) * 100, 0), 100) : 0;

        if (scrollProgress) scrollProgress.style.width = `${progress}%`;
        if (header) header.classList.toggle('scrolled', scrollTop > 24);
        if (backToTop) backToTop.classList.toggle('visible', scrollTop > 420);

        let currentSectionId = '';
        sections.forEach((section) => {
            const top = section.offsetTop - 150;
            if (scrollTop >= top && scrollTop < top + section.offsetHeight) {
                currentSectionId = section.id;
            }
        });

        navLinks.forEach((link) => {
            const isCurrent = link.getAttribute('href') === `#${currentSectionId}`;
            link.classList.toggle('active', isCurrent);
            if (isCurrent) {
                link.setAttribute('aria-current', 'true');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    let scrollTicking = false;
    window.addEventListener('scroll', () => {
        if (scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(() => {
            updateScrollUI();
            scrollTicking = false;
        });
    }, { passive: true });
    updateScrollUI();

    // ======================================================================
    // 4. REVEAL AO ROLAR
    // ======================================================================
    const revealElements = document.querySelectorAll('.reveal');

    if (!prefersReducedMotion && 'IntersectionObserver' in window && revealElements.length > 0) {
        html.classList.add('anim-ready');

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('is-visible');
                    setTimeout(() => entry.target.classList.add('is-settled'), 1400);
                    obs.unobserve(entry.target);
                });
            },
            { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
        );

        revealElements.forEach((el) => observer.observe(el));
    } else {
        revealElements.forEach((el) => el.classList.add('is-visible', 'is-settled'));
    }

    // ======================================================================
    // 5. EFEITO DE DIGITAÇÃO NO HERO
    // ======================================================================
    const typedHeadline = document.getElementById('typedHeadline');
    const phrases = [
        'Front-end • HTML5, CSS3 & JavaScript',
        'Jovem Aprendiz em TI • Itapevi/SP',
        'Python em 2027 • Cibersegurança como meta'
    ];

    if (typedHeadline && !prefersReducedMotion) {
        let phraseIndex = 0;
        let charIndex = phrases[0].length;
        let isDeleting = false;

        function typeLoop() {
            const phrase = phrases[phraseIndex];
            typedHeadline.textContent = phrase.slice(0, charIndex);

            let delay = 55;

            if (!isDeleting) {
                if (charIndex < phrase.length) {
                    charIndex += 1;
                } else {
                    delay = 2400;
                    isDeleting = true;
                }
            } else {
                if (charIndex > 0) {
                    charIndex -= 1;
                    delay = 28;
                } else {
                    isDeleting = false;
                    phraseIndex = (phraseIndex + 1) % phrases.length;
                    charIndex = 0;
                    delay = 350;
                }
            }

            setTimeout(typeLoop, delay);
        }

        setTimeout(typeLoop, 2400);
    }

    // ======================================================================
    // 6. FILTRO DE PROJETOS
    // ======================================================================
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('#projectsGrid .card');

    filterButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const filter = button.getAttribute('data-filter');

            filterButtons.forEach((btn) => {
                const isActive = btn === button;
                btn.classList.toggle('active', isActive);
                btn.setAttribute('aria-pressed', String(isActive));
            });

            projectCards.forEach((card) => {
                const shouldShow = filter === 'all' || card.getAttribute('data-category') === filter;
                card.hidden = !shouldShow;
            });
        });
    });

    // ======================================================================
    // 7. MODAL DE DETALHES DOS PROJETOS
    // ======================================================================
    const projectsData = {
        kicks: {
            category: 'Front-End • E-commerce',
            title: 'KICKS LAB — Catálogo de Tênis',
            description:
                'Vitrine de tênis com 8 modelos em 4 categorias, construída com HTML, CSS e JavaScript puro. Os produtos vêm de um arquivo JSON e o carrinho e os favoritos ficam salvos no navegador.',
            bullets: [
                'Busca por nome, cor, marca, categoria ou descrição e filtros por categoria',
                'Ordenação por preço ou nome, favoritos e carrinho lateral com subtotal',
                'Página de detalhes com seleção de tamanho, modelos relacionados e simulação de pedido'
            ],
            tech: ['HTML5', 'CSS3', 'JavaScript', 'JSON', 'localStorage'],
            url: 'projetos/kicks-lab/index.html',
            repo: 'https://github.com/isacsantos01111-glitch/kicks-lab',
            linkLabel: 'Abrir KICKS LAB'
        },
        catalogoTech: {
            category: 'Front-End • Catálogo',
            title: 'Catálogo Tech',
            description:
                'Catálogo de tecnologia com 24 produtos em 4 categorias. Além de buscar, filtrar, ordenar e paginar, o visitante pode favoritar itens e montar uma sacola com cálculo de frete grátis.',
            bullets: [
                'Busca que ignora acentos, filtros por categoria e ordenação por preço, nome ou avaliação',
                'Modal de detalhes com especificações, avaliações, parcelamento e seletor de quantidade',
                'Favoritos e sacola salvos em localStorage, com subtotal, frete e checkout simulado'
            ],
            tech: ['HTML5', 'CSS3', 'JavaScript', 'localStorage'],
            url: 'projetos/catalogo-tech/index.html',
            repo: 'https://github.com/isacsantos01111-glitch/catalogo-tech',
            linkLabel: 'Abrir Catálogo Tech'
        },
        listaTarefas: {
            category: 'Front-End • Produtividade',
            title: 'Lista de Tarefas',
            description:
                'Aplicação de tarefas com progresso visual e persistência local. Foi feita para praticar manipulação de DOM, eventos e armazenamento no navegador.',
            bullets: [
                'Adicionar, concluir, apagar e limpar tarefas com animação de entrada',
                'Filtros de todas, pendentes e concluídas + barra de progresso',
                'Dados salvos em localStorage: a lista continua ao recarregar a página'
            ],
            tech: ['HTML5', 'CSS3', 'JavaScript', 'localStorage'],
            url: 'projetos/lista-de-tarefas/index.html',
            repo: 'https://github.com/isacsantos01111-glitch/lista-de-tarefas',
            linkLabel: 'Abrir Lista de Tarefas'
        },
        calculadora: {
            category: 'JavaScript • Lógica',
            title: 'Calculadora',
            description:
                'Calculadora completa em JavaScript puro, com operações encadeadas, suporte ao teclado e formatação em português — sem usar eval.',
            bullets: [
                'Operações básicas, porcentagem, inversão de sinal, backspace e teclado',
                'Formatação de milhar com vírgula decimal e limite de dígitos',
                'Tratamento de divisão por zero e estados de erro'
            ],
            tech: ['HTML5', 'CSS3', 'JavaScript'],
            url: 'projetos/calculadora/index.html',
            repo: 'https://github.com/isacsantos01111-glitch/calculadora',
            linkLabel: 'Abrir Calculadora'
        },
        buracoNegro: {
            category: 'JavaScript • Canvas',
            title: 'Buraco Negro TON 618',
            description:
                'Simulação visual do quasar TON 618 em Canvas 2D, com disco de acreção em rotação, anel de fótons e campo de estrelas desenhados quadro a quadro.',
            bullets: [
                'Disco de acreção com centenas de partículas, nuvens de brilho e efeito Doppler',
                'Arraste para inclinar e girar a câmera; pause com Espaço e alterne a tela cheia com F',
                'Céu pré-renderizado, suporte a toque e prefers-reduced-motion (inicia pausado)'
            ],
            tech: ['Canvas API', 'JavaScript', 'Animação'],
            url: 'projetos/buraco-negro/index.html',
            repo: 'https://github.com/isacsantos01111-glitch/buraco-negro-ton-618',
            linkLabel: 'Abrir Buraco Negro'
        },
        agregador: {
            category: 'Front-End • Página de links',
            title: 'Agregador de Links',
            description:
                'Página de links pessoais com visual em vidro (glassmorphism), foto de perfil com efeito flip 3D e alternância de tema com wallpapers próprios.',
            bullets: [
                'Cartão central com blur, transparência e foto que gira no hover',
                'Tema claro/escuro salvo em localStorage, cada um com seu wallpaper',
                'Links rápidos para portfólio, GitHub, LinkedIn, e-mail e WhatsApp'
            ],
            tech: ['HTML5', 'CSS3', 'JavaScript', 'localStorage'],
            url: 'projetos/agregador-de-links/index.html',
            repo: 'https://github.com/isacsantos01111-glitch/agregador-de-links',
            linkLabel: 'Abrir Agregador de Links'
        },
        techdesk: {
            category: 'Front-End • Dashboard',
            title: 'TechDesk — Central de Chamados de TI',
            description:
                'Central de chamados de TI em HTML, CSS e JavaScript puro, com 14 chamados fictícios, cálculo de SLA em tempo real, gráficos SVG e base de conhecimento — tudo salvo no navegador.',
            bullets: [
                'Visão geral com indicadores, gráfico de volume dos últimos 7 dias e donut por categoria',
                'Fila de chamados com busca sem acento, filtros, drawer de detalhes, comentários e alteração de status',
                'Modal de novo chamado com validação, artigos rápidos, painel de atenção e temas claro e escuro'
            ],
            tech: ['HTML5', 'CSS3', 'JavaScript', 'SVG', 'localStorage'],
            url: 'projetos/techdesk/index.html',
            repo: 'https://github.com/isacsantos01111-glitch/techdesk',
            linkLabel: 'Abrir TechDesk'
        },
        finora: {
            category: 'Front-End • Finanças pessoais',
            title: 'Finora — Painel Financeiro Pessoal',
            description:
                'Painel financeiro pessoal em HTML, CSS e JavaScript puro, com demonstração de 6 meses, transações, metas e orçamento mensal salvos no navegador e temas claro e escuro.',
            bullets: [
                'Saldo, entradas, saídas, taxa de poupança, gráfico de evolução em SVG e donut de despesas por categoria',
                'Transações com busca, filtros, paginação, exclusão e modal de nova transação com validação',
                'Metas com progresso, orçamento por categoria, navegação entre meses e alternância de tema persistida'
            ],
            tech: ['HTML5', 'CSS3', 'JavaScript', 'SVG', 'localStorage'],
            url: 'projetos/finora/index.html',
            repo: 'https://github.com/isacsantos01111-glitch/finora',
            linkLabel: 'Abrir Finora'
        },
        portfolio: {
            category: 'Front-End • Site pessoal',
            title: 'Este Portfólio',
            description:
                'Site single-page feito à mão com HTML, CSS e JavaScript puro, reunindo trajetória, competências, projetos e contato em um só lugar.',
            bullets: [
                'Tema escuro/dourado por padrão e tema claro persistido em localStorage',
                'Filtro de projetos, modal de detalhes com armadilha de foco e link ativo por seção',
                'Animações suaves com IntersectionObserver e suporte a prefers-reduced-motion'
            ],
            tech: ['HTML5', 'CSS3', 'JavaScript', 'Acessibilidade'],
            url: null,
            repo: 'https://github.com/isacsantos01111-glitch/portifolio-principal',
            linkLabel: 'Você está aqui'
        },
        python: {
            category: 'Em breve • 2027',
            title: 'Automações em Python',
            description:
                'Próxima etapa da trilha: usar Python para automatizar tarefas repetitivas e organizar arquivos, criando base para projetos maiores.',
            bullets: [
                'Lógica avançada e estruturas de dados em Python',
                'Scripts para automatizar rotinas e manipular arquivos',
                'Base para automações e análises no futuro'
            ],
            tech: ['Python', 'Automação', 'Scripts'],
            url: null
        },
        cyber: {
            category: 'Meta • Cibersegurança',
            title: 'Laboratório de Cibersegurança',
            description:
                'Caderno de estudos voltado à segurança da informação: entender vulnerabilidades para construir aplicações mais seguras.',
            bullets: [
                'Fundamentos de redes e segurança de aplicações web (AppSec)',
                'Estudo de vulnerabilidades comuns e boas práticas de defesa',
                'Objetivo de longo prazo: atuar como engenheiro de cibersegurança'
            ],
            tech: ['AppSec', 'Redes', 'Segurança Web'],
            url: null
        }
    };

    const modalOverlay = document.getElementById('projectModal');
    const modalBox = modalOverlay ? modalOverlay.querySelector('.modal-box') : null;
    const modalClose = document.getElementById('modalClose');
    const modalCategory = document.getElementById('modalCategory');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');
    const modalBullets = document.getElementById('modalBullets');
    const modalTech = document.getElementById('modalTech');
    const modalLink = document.getElementById('modalLink');
    const modalLinkLabel = document.getElementById('modalLinkLabel');
    const modalRepo = document.getElementById('modalRepo');
    const openModalButtons = document.querySelectorAll('[data-open-modal]');
    const closeModalButtons = document.querySelectorAll('[data-close-modal]');
    let lastFocusedElement = null;

    function isModalOpen() {
        return modalOverlay && modalOverlay.classList.contains('open');
    }

    function openModal(projectKey, opener) {
        const data = projectsData[projectKey];
        if (!data || !modalOverlay) return;

        lastFocusedElement = opener || document.activeElement;

        if (modalCategory) modalCategory.textContent = data.category;
        if (modalTitle) modalTitle.textContent = data.title;
        if (modalDescription) modalDescription.textContent = data.description;

        if (modalBullets) {
            modalBullets.innerHTML = '';
            data.bullets.forEach((item) => {
                const li = document.createElement('li');
                li.textContent = item;
                modalBullets.appendChild(li);
            });
        }

        if (modalTech) {
            modalTech.innerHTML = '';
            data.tech.forEach((tag) => {
                const span = document.createElement('span');
                span.textContent = tag;
                modalTech.appendChild(span);
            });
        }

        if (modalLink) {
            if (data.url) {
                modalLink.href = data.url;
                modalLink.hidden = false;
                if (modalLinkLabel) modalLinkLabel.textContent = data.linkLabel || 'Abrir projeto';
            } else {
                modalLink.hidden = true;
                modalLink.removeAttribute('href');
            }
        }

        if (modalRepo) {
            if (data.repo) {
                modalRepo.href = data.repo;
                modalRepo.hidden = false;
            } else {
                modalRepo.hidden = true;
                modalRepo.removeAttribute('href');
            }
        }

        modalOverlay.classList.add('open');
        modalOverlay.setAttribute('aria-hidden', 'false');
        html.classList.add('modal-lock');
        document.body.classList.add('modal-lock');
        if (modalClose) modalClose.focus();
    }

    function closeModal() {
        if (!isModalOpen()) return;
        modalOverlay.classList.remove('open');
        modalOverlay.setAttribute('aria-hidden', 'true');
        html.classList.remove('modal-lock');
        document.body.classList.remove('modal-lock');
        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
            lastFocusedElement.focus({ preventScroll: true });
        }
    }

    openModalButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            openModal(btn.getAttribute('data-open-modal'), btn);
        });
    });

    closeModalButtons.forEach((btn) => {
        btn.addEventListener('click', closeModal);
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);

    if (modalOverlay) {
        modalOverlay.addEventListener('click', (event) => {
            if (event.target === modalOverlay) closeModal();
        });
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeModal();
            setMenuState(false);
            return;
        }

        // Com o modal aberto, o Tab fica preso dentro dele.
        if (event.key === 'Tab' && isModalOpen() && modalBox) {
            const focusable = Array.from(
                modalBox.querySelectorAll('button, a[href]')
            ).filter((el) => !el.hidden && el.offsetParent !== null);

            if (focusable.length === 0) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    // ======================================================================
    // 8. COPIAR CONTATOS
    // ======================================================================
    const copyButtons = document.querySelectorAll('.copy-btn');
    const copyFeedback = document.getElementById('copyFeedback');
    let copyTimeout = null;

    function showCopyMessage(msg) {
        if (!copyFeedback) return;
        copyFeedback.textContent = msg;
        clearTimeout(copyTimeout);
        copyTimeout = setTimeout(() => {
            copyFeedback.textContent = '';
        }, 2600);
    }

    function legacyCopy(text) {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        let ok = false;
        try {
            ok = document.execCommand('copy');
        } catch (err) {
            ok = false;
        }
        document.body.removeChild(temp);
        return ok;
    }

    copyButtons.forEach((btn) => {
        btn.addEventListener('click', async () => {
            const value = btn.getAttribute('data-copy');
            if (!value) return;

            let copied = false;
            if (navigator.clipboard && window.isSecureContext) {
                try {
                    await navigator.clipboard.writeText(value);
                    copied = true;
                } catch (err) {
                    copied = false;
                }
            }
            if (!copied) copied = legacyCopy(value);

            showCopyMessage(copied ? `Copiado: ${value}` : `Não foi possível copiar automaticamente. Selecione e copie: ${value}`);
        });
    });

    // ======================================================================
    // 9. FORMULÁRIO DE CONTATO (abre o e-mail com a mensagem pronta)
    // ======================================================================
    const contactForm = document.getElementById('contactForm');
    const formFeedback = document.getElementById('formFeedback');

    if (contactForm) {
        contactForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const nome = document.getElementById('nome')?.value.trim() || '';
            const telefone = document.getElementById('telefone')?.value.trim() || '';
            const email = document.getElementById('email')?.value.trim() || '';
            const mensagem = document.getElementById('mensagem')?.value.trim() || '';

            if (!nome || !email || !mensagem) {
                if (formFeedback) {
                    formFeedback.textContent = 'Preencha nome, e-mail e mensagem antes de enviar.';
                }
                return;
            }

            const subject = encodeURIComponent(`Contato pelo Portfólio — ${nome}`);
            const bodyLines = [
                `Nome: ${nome}`,
                `E-mail: ${email}`,
                telefone ? `Telefone: ${telefone}` : null,
                '',
                'Mensagem:',
                mensagem
            ].filter((line) => line !== null);

            const mailtoUrl = `mailto:isacsantos01111@gmail.com?subject=${subject}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
            window.location.href = mailtoUrl;
            contactForm.reset();

            if (formFeedback) {
                formFeedback.textContent =
                    'Seu aplicativo de e-mail foi aberto. Se preferir, fale direto pelo WhatsApp: (11) 98394-0955.';
            }
        });
    }

    // ======================================================================
    // 10. ANO DO RODAPÉ
    // ======================================================================
    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
});
