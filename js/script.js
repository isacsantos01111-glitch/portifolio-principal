document.addEventListener('DOMContentLoaded', () => {
    const html = document.documentElement;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // === 1. TEMA CLARO / ESCURO ===
    // O ícone mostra para qual tema você vai mudar: sol (ir para o claro) ou lua (ir para o escuro).
    const themeToggle = document.getElementById('trocaTema');
    const themeIcon = themeToggle ? themeToggle.querySelector('i') : null;
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    function applyTheme(isLight) {
        html.classList.toggle('light-theme', isLight);
        if (themeMeta) themeMeta.setAttribute('content', isLight ? '#f5f6fa' : '#070709');

        if (themeToggle) {
            themeToggle.classList.toggle('active', isLight);
            themeToggle.setAttribute('aria-pressed', String(isLight));
            themeToggle.setAttribute('title', isLight ? 'Mudar para o tema escuro' : 'Mudar para o tema claro');
        }
        if (themeIcon) {
            themeIcon.className = isLight ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
        }
        try {
            localStorage.setItem('theme', isLight ? 'light' : 'dark');
        } catch (err) {
            // Se o navegador bloquear o armazenamento, o tema só não fica salvo.
        }
    }

    let savedTheme = null;
    try {
        savedTheme = localStorage.getItem('theme');
    } catch (err) {
        savedTheme = null;
    }

    applyTheme(savedTheme === 'light');

    if (themeToggle) {
        themeToggle.addEventListener('click', (event) => {
            event.preventDefault();
            applyTheme(!html.classList.contains('light-theme'));
        });
    }

    // === 2. MENU MOBILE ===
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    function setMenuState(isOpen) {
        if (!navMenu || !menuToggle) return;
        navMenu.classList.toggle('open', isOpen);
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
        const icon = menuToggle.querySelector('i');
        if (icon) {
            icon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
        }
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

        // Se a janela ficar grande, o menu aberto do celular se fecha sozinho.
        window.addEventListener('resize', () => {
            if (window.innerWidth > 920) setMenuState(false);
        });
    }

    // === 3. BARRA DE PROGRESSO, CABEÇALHO, LINK ATIVO E VOLTAR AO TOPO ===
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
        if (backToTop) backToTop.classList.toggle('visible', scrollTop > 380);

        let currentSectionId = '';
        sections.forEach((section) => {
            const top = section.offsetTop - 130;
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

    // requestAnimationFrame evita recalcular a página mais vezes do que o necessário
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

    // === 4. ANIMAÇÃO "APARECER AO ROLAR" ===
    const revealElements = document.querySelectorAll('.reveal');

    if (!prefersReducedMotion && 'IntersectionObserver' in window && revealElements.length > 0) {
        html.classList.add('anim-ready');

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('is-visible');
                    // Depois que a animação termina, tira o atraso para o hover responder na hora.
                    setTimeout(() => entry.target.classList.add('is-settled'), 1200);
                    obs.unobserve(entry.target);
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
        );

        revealElements.forEach((el) => observer.observe(el));
    } else {
        revealElements.forEach((el) => el.classList.add('is-visible', 'is-settled'));
    }

    // === 5. EFEITO DE DIGITAÇÃO NO HERO ===
    const typedHeadline = document.getElementById('typedHeadline');
    const phrases = [
        'Desenvolvimento Front-End • HTML5, CSS3 & JavaScript',
        'Jovem Aprendiz em TI • Rotinas Digitais',
        'Trilha em Python • Futuro Engenheiro de Cibersegurança'
    ];

    if (typedHeadline && !prefersReducedMotion) {
        let phraseIndex = 0;
        let charIndex = phrases[0].length;
        let isDeleting = false;

        function typeLoop() {
            const currentPhrase = phrases[phraseIndex];

            charIndex += isDeleting ? -1 : 1;
            typedHeadline.textContent = currentPhrase.slice(0, charIndex);

            let delay = isDeleting ? 35 : 65;

            if (!isDeleting && charIndex === currentPhrase.length) {
                delay = 2200;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                delay = 350;
            }

            setTimeout(typeLoop, delay);
        }

        setTimeout(typeLoop, 2200);
    }

    // === 6. FILTRO DE PROJETOS ===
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
                card.style.display = shouldShow ? '' : 'none';
            });
        });
    });

    // === 7. MODAL DE DETALHES DOS PROJETOS ===
    const projectsData = {
        proj1: {
            category: 'Front-End • Web',
            title: 'Portfólio Pessoal Responsivo',
            description:
                'Site desenvolvido para apresentar minha trajetória, habilidades e projetos com navegação fluida, alternância de tema e visualização em diferentes telas.',
            bullets: [
                'Estrutura semântica em HTML5 e layout adaptável com CSS3',
                'Filtro interativo de projetos e modal dinâmico de detalhes',
                'Acesso rápido a telefone, e-mail, WhatsApp e formulário de contato'
            ],
            tech: ['HTML5', 'CSS3', 'JavaScript']
        },
        proj2: {
            category: 'Front-End • Interatividade',
            title: 'Interfaces & Lógica no Navegador',
            description:
                'Práticas de desenvolvimento web focadas em lógica de programação, interação com o usuário e organização de componentes visuais.',
            bullets: [
                'Manipulação de elementos da página (DOM) e eventos',
                'Foco em clareza visual, responsividade e boas práticas',
                'Base prática para evolução em aplicações web mais completas'
            ],
            tech: ['JavaScript', 'DOM', 'Front-End']
        },
        proj3: {
            category: 'Próximo Ano • Automação',
            title: 'Automação de Rotinas com Python',
            description:
                'Trilha planejada para o próximo ano focada em escrever scripts em Python para automatizar tarefas repetitivas e organizar informações.',
            bullets: [
                'Aprofundamento em lógica, estruturas de dados e scripts',
                'Automação de rotinas administrativas e técnicas',
                'Ferramenta essencial para apoio a análises e segurança'
            ],
            tech: ['Python', 'Automação', 'Scripts']
        },
        proj4: {
            category: 'Cibersegurança • Estudos',
            title: 'Laboratório de Cibersegurança',
            description:
                'Espaço voltado aos estudos de segurança da informação, entendimento de vulnerabilidades web e proteção de sistemas.',
            bullets: [
                'Boas práticas de segurança em aplicações web (AppSec)',
                'Fundamentos de redes, sistemas e defesa digital',
                'Objetivo de longo prazo em Engenharia de Cibersegurança'
            ],
            tech: ['AppSec', 'Segurança Web', 'Redes']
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
    const modalContactBtn = document.getElementById('modalContactBtn');
    const openModalButtons = document.querySelectorAll('[data-open-modal]');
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

        modalOverlay.classList.add('open');
        modalOverlay.setAttribute('aria-hidden', 'false');
        // Trava a rolagem da página enquanto a janela está aberta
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
        // Devolve o foco para o botão que abriu a janela
        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
            lastFocusedElement.focus({ preventScroll: true });
        }
    }

    openModalButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            openModal(btn.getAttribute('data-open-modal'), btn);
        });
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);

    if (modalOverlay) {
        modalOverlay.addEventListener('click', (event) => {
            if (event.target === modalOverlay) closeModal();
        });
    }

    if (modalContactBtn) modalContactBtn.addEventListener('click', closeModal);

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeModal();
            setMenuState(false);
            return;
        }

        // Com a janela aberta, o Tab fica "preso" dentro dela (acessibilidade para teclado)
        if (event.key === 'Tab' && isModalOpen() && modalBox) {
            const focusable = modalBox.querySelectorAll('button, a[href]');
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

    // === 8. COPIAR CONTATOS ===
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

            showCopyMessage(copied ? `Copiado: ${value}` : 'Não foi possível copiar automaticamente.');
        });
    });

    // === 9. FORMULÁRIO DE CONTATO ===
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

            if (formFeedback) {
                formFeedback.textContent =
                    'Seu aplicativo de e-mail foi aberto. Se preferir, fale direto pelo WhatsApp (11) 98394-0955.';
            }

            contactForm.reset();
        });

        contactForm.addEventListener('reset', () => {
            if (formFeedback) formFeedback.textContent = '';
        });
    }
});
