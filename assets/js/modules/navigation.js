/* ============================================
   NAVIGATION - Gestion de la navigation
   ============================================ */

import { shouldAnimate, logError } from './utils.js';

export function initNavbarScroll() {
    const nav = document.querySelector('nav');
    if (!nav) return;

    let lastScroll = window.pageYOffset;
    let revealTimeout;
    let isScrolling = false;
    let scrollTimeout;

    const showNav = () => {
        // Utiliser requestAnimationFrame pour une transition plus fluide
        requestAnimationFrame(() => {
            nav.classList.remove('hidden');
        });
    };

    const hideNav = () => {
        nav.classList.add('hidden');
    };

    // Toujours visible au chargement
    showNav();

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        const delta = currentScroll - lastScroll;

        // Marquer qu'on est en train de scroller
        isScrolling = true;
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            isScrolling = false;
        }, 150);

        if (currentScroll < 50) {
            showNav();
            clearTimeout(revealTimeout);
            lastScroll = currentScroll;
            return;
        }

        if (delta > 5) {
            hideNav();
            clearTimeout(revealTimeout);
        } else if (delta < -5) {
            showNav();
            clearTimeout(revealTimeout);
        }

        // Réapparition progressive après arrêt du scroll
        clearTimeout(revealTimeout);
        revealTimeout = setTimeout(() => {
            if (!isScrolling && window.pageYOffset >= 50) {
                // Petit délai supplémentaire pour une réapparition plus douce
                setTimeout(() => {
                    showNav();
                }, 100);
            }
        }, 300);

        lastScroll = currentScroll;
    }, { passive: true });
}

export function initMobileMenu() {
    const toggle = document.querySelector('.mobile-menu-toggle');
    const menu = document.querySelector('.nav-menu');
    if (!toggle || !menu) return;

    const menuLinks = menu.querySelectorAll('a');
    const firstFocusable = menu.querySelector('a');
    const lastFocusable = menuLinks[menuLinks.length - 1];

    // Fonction pour fermer le menu et restaurer le scroll
    function closeMenu() {
        toggle.setAttribute('aria-expanded', 'false');
        menu.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Fonction pour ouvrir le menu et bloquer le scroll
    function openMenu() {
        toggle.setAttribute('aria-expanded', 'true');
        menu.classList.add('active');
        document.body.style.overflow = 'hidden';
        // Focus sur le premier élément du menu
        if (firstFocusable) {
            firstFocusable.focus();
        }
    }

    toggle.addEventListener('click', function () {
        const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
        if (isExpanded) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    menuLinks.forEach(link => {
        link.addEventListener('click', function () {
            closeMenu();
            toggle.focus(); // Retourner le focus au bouton toggle
        });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menu.classList.contains('active')) {
            closeMenu();
            toggle.focus();
        }
    });

    // Bloquer le focus dans le menu quand il est ouvert
    menu.addEventListener('keydown', function (e) {
        if (!menu.classList.contains('active')) return;

        if (e.key === 'Tab') {
            // Si on tab depuis le dernier élément, revenir au premier
            if (!e.shiftKey && document.activeElement === lastFocusable) {
                e.preventDefault();
                firstFocusable.focus();
            }
            // Si on shift+tab depuis le premier élément, revenir au dernier
            else if (e.shiftKey && document.activeElement === firstFocusable) {
                e.preventDefault();
                lastFocusable.focus();
            }
            // Si le focus sort du menu (vers un élément en dehors), le ramener
            else if (e.key === 'Tab' && !menu.contains(document.activeElement)) {
                e.preventDefault();
                if (e.shiftKey) {
                    lastFocusable.focus();
                } else {
                    firstFocusable.focus();
                }
            }
        }
    });

    // Gérer le redimensionnement de la fenêtre : fermer le menu et restaurer le scroll
    let resizeTimeout;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            if (menu.classList.contains('active')) {
                // Vérifier si on est toujours en mode mobile
                // Si la largeur de l'écran devient trop grande, fermer le menu
                const isMobile = window.innerWidth < 768; // Ajuster selon votre breakpoint
                if (!isMobile) {
                    closeMenu();
                }
            }
        }, 100);
    });
}

export function initSmoothScroll() {
    try {
        const links = document.querySelectorAll('a[href^="#"]');
        const navLinks = document.querySelectorAll('.nav-menu a');

        links.forEach(link => {
            link.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                if (href === '#' || href === '#main-content') return;

                // Ne pas intercepter les liens vers les modales (gérés par initModal)
                if (href.startsWith('#modal') || href.startsWith('#myModal')) {
                    return;
                }

                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const navHeight = 100;
                    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: shouldAnimate() ? 'smooth' : 'auto'
                    });

                    const menu = document.querySelector('.nav-menu');
                    const toggle = document.querySelector('.mobile-menu-toggle');
                    if (menu && menu.classList.contains('active')) {
                        menu.classList.remove('active');
                        toggle?.setAttribute('aria-expanded', 'false');
                        document.body.style.overflow = '';
                    }
                }
            });
        });

        if (navLinks.length > 0) {
            // Seuls les liens d'ancre de la page courante (« #… ») sont suivis ;
            // les liens vers une autre page (« /#presentation ») sont laissés au navigateur.
            const tracked = Array.from(navLinks)
                .map(link => {
                    const href = link.getAttribute('href');
                    const section = href && href.startsWith('#') && href !== '#' ? document.querySelector(href) : null;
                    return section ? { link, section } : null;
                })
                .filter(Boolean);

            window.addEventListener('scroll', function () {
                const scrollPos = window.pageYOffset + 100;

                tracked.forEach(item => {
                    const sectionTop = item.section.offsetTop;
                    const sectionHeight = item.section.offsetHeight;

                    if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                        navLinks.forEach(l => {
                            l.classList.remove('active');
                            l.removeAttribute('aria-current');
                        });
                        item.link.classList.add('active');
                        item.link.setAttribute('aria-current', 'page');
                    }
                });
            });
        }
    } catch (error) {
        logError('Erreur lors de l\'initialisation du smooth scroll:', error);
    }
}

