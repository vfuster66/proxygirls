const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function shouldAnimate() {
    return !prefersReducedMotion;
}

// Gérer le theme-color pour le mode sombre
function updateThemeColor() {
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        metaThemeColor.content = prefersDark ? '#1a1a2e' : '#7995ae';
    }
}

// Mettre à jour au chargement et au changement de préférence
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateThemeColor);
} else {
    updateThemeColor();
}

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateThemeColor);

function logError(message, error) {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.hostname.includes('dev')) {
        console.error(message, error);
    }
}

if ('requestIdleCallback' in window) {
    document.addEventListener('DOMContentLoaded', function () {
        try {
            initNavbarScroll();
            initBackToTop();
            initMobileMenu();
            initForm();
        } catch (error) {
            logError('Erreur lors de l\'initialisation critique:', error);
        }

        requestIdleCallback(function () {
            try {
                initScrollAnimations();
                initTypeWriter();
                initModal();
                initLicorne();
                initParallax();
                initSmoothScroll();
                initCardAnimations();
            } catch (error) {
                logError('Erreur lors de l\'initialisation non critique:', error);
            }
        }, { timeout: 2000 });
    });
} else {
    document.addEventListener('DOMContentLoaded', function () {
        try {
            initNavbarScroll();
            initBackToTop();
            initMobileMenu();
            initForm();
        } catch (error) {
            logError('Erreur lors de l\'initialisation critique:', error);
        }

        setTimeout(function () {
            try {
                initScrollAnimations();
                initTypeWriter();
                initModal();
                initLicorne();
                initParallax();
                initSmoothScroll();
                initCardAnimations();
            } catch (error) {
                logError('Erreur lors de l\'initialisation non critique:', error);
            }
        }, 100);
    });
}
function initNavbarScroll() {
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

function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTopBtn');
    if (!backToTopBtn) return;

    window.addEventListener('scroll', function () {
        if (window.pageYOffset > 100) {
            backToTopBtn.style.display = 'flex';
        } else {
            backToTopBtn.style.display = 'none';
        }
    });

    backToTopBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: shouldAnimate() ? 'smooth' : 'auto' });
    });
}

function initMobileMenu() {
    const toggle = document.querySelector('.mobile-menu-toggle');
    const menu = document.querySelector('.nav-menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', function () {
        const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', !isExpanded);
        menu.classList.toggle('active');
        document.body.style.overflow = isExpanded ? '' : 'hidden';
    });

    const menuLinks = menu.querySelectorAll('a');
    menuLinks.forEach(link => {
        link.addEventListener('click', function () {
            toggle.setAttribute('aria-expanded', 'false');
            menu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menu.classList.contains('active')) {
            toggle.setAttribute('aria-expanded', 'false');
            menu.classList.remove('active');
            document.body.style.overflow = '';
            toggle.focus();
        }
    });

    const firstFocusable = menu.querySelector('a');
    const lastFocusable = menuLinks[menuLinks.length - 1];

    menu.addEventListener('keydown', function (e) {
        if (!menu.classList.contains('active')) return;

        if (e.key === 'Tab') {
            if (e.shiftKey && document.activeElement === firstFocusable) {
                e.preventDefault();
                lastFocusable.focus();
            } else if (!e.shiftKey && document.activeElement === lastFocusable) {
                e.preventDefault();
                firstFocusable.focus();
            }
        }
    });
}

function initScrollAnimations() {
    if (!shouldAnimate()) return;

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function (entries) {
        requestAnimationFrame(() => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        });
    }, observerOptions);

    const elementsToAnimate = document.querySelectorAll(
        '.presentation-content, .femme-content, .actualites-content, .contact, .left-content, .right-content'
    );

    let index = 0;
    const batchSize = 3;

    function processBatch() {
        const end = Math.min(index + batchSize, elementsToAnimate.length);
        for (let i = index; i < end; i++) {
            elementsToAnimate[i].classList.add('fade-in');
            observer.observe(elementsToAnimate[i]);
        }
        index = end;

        if (index < elementsToAnimate.length) {
            setTimeout(processBatch, 0);
        }
    }

    processBatch();
}

function initTypeWriter() {
    if (!shouldAnimate()) return;

    const targetElement = document.querySelector('.ada-description');
    if (!targetElement) return;

    const originalText = targetElement.textContent;
    let index = 0;
    let typeWriterActive = false;

    function typeWriter() {
        if (typeWriterActive) return;
        typeWriterActive = true;
        targetElement.textContent = '';

        function type() {
            if (index < originalText.length) {
                targetElement.textContent += originalText.charAt(index);
                index++;
                setTimeout(type, 30);
            } else {
                typeWriterActive = false;
                index = 0;
            }
        }
        type();
    }

    const observer = new IntersectionObserver(
        function (entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting && !typeWriterActive) {
                    typeWriter();
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.5 }
    );

    const section = document.querySelector('.femme');
    if (section) {
        observer.observe(section);
    }
}

function initModal() {
    try {
        const modal = document.getElementById('myModal');
        const modalImg = document.getElementById('img01');
        const imgTrigger = document.querySelector('.budget-participatif');
        const closeBtn = document.querySelector('.close');

        if (!modal) return;

        function openModal() {
            modal.style.display = 'flex';
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            closeBtn?.focus();
        }

        function closeModal() {
            modal.style.display = 'none';
            modal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = 'auto';
            imgTrigger?.focus();
        }

        if (imgTrigger && modalImg) {
            imgTrigger.addEventListener('click', function (e) {
                e.preventDefault();
                modalImg.src = './assets/img/bp_flyer.webp';
                openModal();
            });
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', closeModal);
        }

        modal.addEventListener('click', function (event) {
            if (event.target === modal) {
                closeModal();
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && modal.style.display === 'flex') {
                closeModal();
            }
        });

        const focusableElements = modal.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstFocusable = focusableElements[0];
        const lastFocusable = focusableElements[focusableElements.length - 1];

        modal.addEventListener('keydown', function (e) {
            if (modal.style.display !== 'flex') return;

            if (e.key === 'Tab') {
                if (e.shiftKey && document.activeElement === firstFocusable) {
                    e.preventDefault();
                    lastFocusable.focus();
                } else if (!e.shiftKey && document.activeElement === lastFocusable) {
                    e.preventDefault();
                    firstFocusable.focus();
                }
            }
        });
    } catch (error) {
        logError('Erreur lors de l\'initialisation de la modale:', error);
    }
}

function initForm() {
    try {
        const form = document.querySelector('form');
        if (!form) return;

        const nameInput = document.getElementById('name');
        const firstnameInput = document.getElementById('firstname');
        const emailInput = document.getElementById('email');
        const messageInput = document.getElementById('message');
        const formStatus = document.querySelector('.form-status');

        function validateField(input, errorElement) {
            try {
                if (!input || !errorElement) {
                    return false;
                }

                const value = input.value.trim();
                let isValid = true;
                let errorMessage = '';

                if (input.hasAttribute('required') && !value) {
                    isValid = false;
                    errorMessage = 'Ce champ est obligatoire.';
                } else if (input.type === 'email' && value) {
                    const emailPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
                    if (!emailPattern.test(value)) {
                        isValid = false;
                        errorMessage = 'Veuillez entrer une adresse email valide.';
                    }
                }

                if (isValid) {
                    input.setAttribute('aria-invalid', 'false');
                    errorElement.textContent = '';
                    errorElement.setAttribute('aria-live', 'off');
                } else {
                    input.setAttribute('aria-invalid', 'true');
                    errorElement.textContent = errorMessage;
                    errorElement.setAttribute('aria-live', 'polite');
                }

                return isValid;
            } catch (error) {
                logError('Erreur lors de la validation du champ:', error);
                return false;
            }
        }

        [nameInput, firstnameInput, emailInput, messageInput].forEach(input => {
            if (!input) return;
            const errorElement = document.getElementById(input.id + '-error');

            input.addEventListener('blur', function () {
                validateField(input, errorElement);
            });

            input.addEventListener('input', function () {
                if (input.value.trim()) {
                    validateField(input, errorElement);
                }
            });
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            form.classList.add('submitted');

            const nameValid = validateField(nameInput, document.getElementById('name-error'));
            const firstnameValid = validateField(firstnameInput, document.getElementById('firstname-error'));
            const emailValid = validateField(emailInput, document.getElementById('email-error'));
            const messageValid = validateField(messageInput, document.getElementById('message-error'));

            if (!nameValid || !firstnameValid || !emailValid || !messageValid) {
                formStatus.textContent = 'Veuillez corriger les erreurs dans le formulaire.';
                formStatus.className = 'form-status error';
                formStatus.setAttribute('aria-live', 'assertive');
                formStatus.setAttribute('tabindex', '-1');
                formStatus.focus();
                return;
            }

            const submitBtn = form.querySelector('input[type="submit"]');
            const originalText = submitBtn.value;
            submitBtn.value = 'Envoi en cours...';
            submitBtn.disabled = true;
            formStatus.textContent = '';
            formStatus.className = 'form-status';
            formStatus.setAttribute('aria-live', 'polite');

            const formData = new FormData(form);
            fetch('contact.php', {
                method: 'POST',
                body: formData
            })
                .then(response => {
                    if (!response.ok) {
                        return response.json()
                            .then(data => {
                                throw new Error(data.error || `Erreur serveur (${response.status})`);
                            })
                            .catch(() => {
                                throw new Error(`Erreur serveur (${response.status}). Veuillez réessayer.`);
                            });
                    }
                    return response.json();
                })
                .then(data => {
                    if (data.success) {
                        showNotification(data.message || 'Message envoyé avec succès !', 'success');
                        formStatus.textContent = data.message || 'Votre message a été envoyé avec succès ! Nous vous répondrons dans les plus brefs délais.';
                        formStatus.className = 'form-status success';
                        formStatus.setAttribute('aria-live', 'polite');

                        form.reset();
                        form.classList.remove('submitted');
                        [nameInput, firstnameInput, emailInput, messageInput].forEach(input => {
                            if (input) {
                                input.setAttribute('aria-invalid', 'false');
                                const errorElement = document.getElementById(input.id + '-error');
                                if (errorElement) errorElement.textContent = '';
                            }
                        });
                    } else {
                        if (data.errors) {
                            Object.keys(data.errors).forEach(fieldName => {
                                const field = document.getElementById(fieldName);
                                const errorElement = document.getElementById(fieldName + '-error');
                                if (field && errorElement) {
                                    field.setAttribute('aria-invalid', 'true');
                                    errorElement.textContent = data.errors[fieldName];
                                    errorElement.setAttribute('aria-live', 'polite');
                                }
                            });
                            formStatus.textContent = 'Veuillez corriger les erreurs dans le formulaire.';
                            formStatus.className = 'form-status error';
                            formStatus.setAttribute('aria-live', 'assertive');
                            formStatus.setAttribute('tabindex', '-1');
                            formStatus.focus();
                        } else {
                            throw new Error(data.error || 'Erreur lors de l\'envoi');
                        }
                    }
                })
                .catch(error => {
                    logError('Erreur formulaire:', error);
                    const errorMessage = error.message || 'Une erreur est survenue lors de l\'envoi du message. Veuillez réessayer plus tard ou nous contacter directement à contact@proxygirls.fr';

                    showNotification(errorMessage, 'error');
                    formStatus.textContent = errorMessage;
                    formStatus.className = 'form-status error';
                    formStatus.setAttribute('aria-live', 'assertive');
                    formStatus.setAttribute('tabindex', '-1');
                    formStatus.focus();
                })
                .finally(() => {
                    submitBtn.value = originalText;
                    submitBtn.disabled = false;
                });
        });
    } catch (error) {
        logError('Erreur lors de l\'initialisation du formulaire:', error);
    }
}

function showNotification(message, type = 'info') {
    try {
        if (!shouldAnimate()) {
            alert(message);
            return;
        }

        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.setAttribute('role', 'alert');
        notification.setAttribute('aria-live', 'assertive');

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transition = 'opacity 0.3s ease';
            setTimeout(() => {
                if (notification && notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 3000);
    } catch (error) {
        logError('Erreur lors de l\'affichage de la notification:', error);
        alert(message);
    }
}

function initLicorne() {
    try {
        if (!shouldAnimate()) return;

        // Désactiver sur mobile pour économiser les performances
        if (window.innerWidth <= 768) return;

        const scene = document.querySelector('.scene');
        const licorne = document.querySelector('.licorne');
        if (!scene || !licorne) return;

        const sparklePool = [];
        const maxSparkles = 20;
        let activeSparkles = 0;

        function createSparkle(x, y) {
            let sparkle = sparklePool.find(s => !s.inUse);

            if (!sparkle) {
                sparkle = document.createElement('div');
                sparkle.classList.add('sparkle');
                scene.appendChild(sparkle);
                sparklePool.push(sparkle);
            }

            sparkle.inUse = true;
            activeSparkles++;
            sparkle.style.left = `${x}px`;
            sparkle.style.top = `${y}px`;
            sparkle.style.display = 'block';

            const size = Math.random() * 8 + 6;
            sparkle.style.width = `${size}px`;
            sparkle.style.height = `${size}px`;

            const colors = ['#ff00e6', '#9dc5de', '#ffd700', '#ffffff'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            sparkle.style.backgroundColor = color;
            sparkle.style.boxShadow = `0 0 ${size * 2}px ${color}, 0 0 ${size * 3}px ${color}`;

            setTimeout(() => {
                sparkle.style.display = 'none';
                sparkle.inUse = false;
                activeSparkles--;
            }, 1000);
        }

        let sparkleInterval;
        let lastFrameTime = 0;
        const frameDelay = 200;

        licorne.addEventListener('animationiteration', function () {
            if (sparkleInterval) clearInterval(sparkleInterval);

            sparkleInterval = setInterval(() => {
                const now = Date.now();
                if (now - lastFrameTime < frameDelay || activeSparkles >= maxSparkles) return;

                lastFrameTime = now;
                const rect = licorne.getBoundingClientRect();
                const sceneRect = scene.getBoundingClientRect();
                const x = rect.left - sceneRect.left + rect.width / 2;
                const y = rect.top - sceneRect.top + rect.height / 2;
                createSparkle(x, y);
            }, frameDelay);
        });
    } catch (error) {
        logError('Erreur lors de l\'initialisation de la licorne:', error);
    }
}

function initParallax() {
    try {
        if (!shouldAnimate()) return;

        const hero = document.querySelector('.hero');
        if (!hero) return;

        hero.style.willChange = 'transform, opacity';

        let ticking = false;
        let lastScrollY = 0;

        function updateParallax() {
            const scrolled = window.pageYOffset;
            const heroHeight = window.innerHeight;

            if (scrolled < heroHeight) {
                const translateY = scrolled * 0.5;
                const opacity = Math.max(0.5, 1 - (scrolled / heroHeight) * 0.5);

                hero.style.setProperty('--parallax-translate', `${translateY}px`);
                hero.style.setProperty('--parallax-opacity', opacity);
                hero.style.transform = `translateY(var(--parallax-translate, 0px))`;
                hero.style.opacity = `var(--parallax-opacity, 1)`;
            } else {
                hero.style.transform = '';
                hero.style.opacity = '';
            }
            ticking = false;
        }

        function onScroll() {
            const currentScrollY = window.pageYOffset;
            if (!ticking && Math.abs(currentScrollY - lastScrollY) > 5) {
                requestAnimationFrame(updateParallax);
                lastScrollY = currentScrollY;
                ticking = true;
            }
        }

        if (window.innerWidth > 768) {
            window.addEventListener('scroll', onScroll, { passive: true });
        } else {
            hero.style.willChange = 'auto';
        }
    } catch (error) {
        logError('Erreur lors de l\'initialisation du parallaxe:', error);
    }
}

function initSmoothScroll() {
    try {
        const links = document.querySelectorAll('a[href^="#"]');
        const navLinks = document.querySelectorAll('.nav-menu a');

        links.forEach(link => {
            link.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                if (href === '#' || href === '#main-content') return;

                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const navHeight = 80;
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
            const sections = Array.from(navLinks).map(link => {
                const href = link.getAttribute('href');
                return href && href !== '#' ? document.querySelector(href) : null;
            }).filter(Boolean);

            window.addEventListener('scroll', function () {
                const scrollPos = window.pageYOffset + 100;

                sections.forEach((section, index) => {
                    if (!section) return;

                    const sectionTop = section.offsetTop;
                    const sectionHeight = section.offsetHeight;

                    if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                        navLinks.forEach(link => link.classList.remove('active'));
                        if (navLinks[index]) {
                            navLinks[index].classList.add('active');
                        }
                    }
                });
            });
        }
    } catch (error) {
        logError('Erreur lors de l\'initialisation du smooth scroll:', error);
    }
}

function initCardAnimations() {
    try {
        if (!shouldAnimate()) return;

        const cards = document.querySelectorAll('.actualites-content');
        cards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
        });
    } catch (error) {
        logError('Erreur lors de l\'initialisation des animations de cartes:', error);
    }
}

