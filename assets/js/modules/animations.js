/* ============================================
   ANIMATIONS - Gestion des animations
   ============================================ */

import { shouldAnimate, logError } from './utils.js';

export function initScrollAnimations() {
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
        '.presentation-main, .presentation-header, .femme-content, .actualites-content, .contact, .left-content, .right-content'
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

export function initTypeWriter() {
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

export function initCardAnimations() {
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

export function initLicorne() {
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
        let sparkleInterval = null;
        let isPaused = false;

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

        function startSparkles() {
            if (sparkleInterval || isPaused) return;

            let lastFrameTime = 0;
            const frameDelay = 200;

            sparkleInterval = setInterval(() => {
                // Vérifier si l'onglet est caché ou si l'élément est hors viewport
                if (document.hidden || isPaused) return;

                const rect = licorne.getBoundingClientRect();
                const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
                if (!isVisible) return;

                const now = Date.now();
                if (now - lastFrameTime < frameDelay || activeSparkles >= maxSparkles) return;

                lastFrameTime = now;
                const sceneRect = scene.getBoundingClientRect();
                const x = rect.left - sceneRect.left + rect.width / 2;
                const y = rect.top - sceneRect.top + rect.height / 2;
                createSparkle(x, y);
            }, frameDelay);
        }

        function stopSparkles() {
            if (sparkleInterval) {
                clearInterval(sparkleInterval);
                sparkleInterval = null;
            }
        }

        licorne.addEventListener('animationiteration', function () {
            stopSparkles();
            if (!document.hidden && !isPaused) {
                startSparkles();
            }
        });

        // Pauser quand l'onglet est caché ou l'élément hors viewport
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                isPaused = true;
                stopSparkles();
            } else {
                isPaused = false;
                const rect = licorne.getBoundingClientRect();
                const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
                if (isVisible) {
                    startSparkles();
                }
            }
        });

        // Observer pour pauser quand hors viewport
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) {
                    isPaused = true;
                    stopSparkles();
                } else if (!document.hidden) {
                    isPaused = false;
                    startSparkles();
                }
            });
        }, { threshold: 0 });

        observer.observe(scene);
    } catch (error) {
        logError('Erreur lors de l\'initialisation de la licorne:', error);
    }
}

export function initParallax() {
    try {
        if (!shouldAnimate()) return;

        const hero = document.querySelector('.hero');
        if (!hero) return;

        hero.style.willChange = 'transform, opacity';

        let ticking = false;
        let lastScrollY = 0;
        let isPaused = false;

        function updateParallax() {
            // Ne pas mettre à jour si l'onglet est caché
            if (document.hidden || isPaused) {
                ticking = false;
                return;
            }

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
            // Ne pas traiter le scroll si l'onglet est caché
            if (document.hidden || isPaused) return;

            const currentScrollY = window.pageYOffset;
            if (!ticking && Math.abs(currentScrollY - lastScrollY) > 5) {
                requestAnimationFrame(updateParallax);
                lastScrollY = currentScrollY;
                ticking = true;
            }
        }

        // Observer pour pauser quand hors viewport
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) {
                    isPaused = true;
                    hero.style.willChange = 'auto';
                } else {
                    isPaused = false;
                    hero.style.willChange = 'transform, opacity';
                }
            });
        }, { threshold: 0, rootMargin: '50px' });

        observer.observe(hero);

        // Pauser quand l'onglet est caché
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                isPaused = true;
            } else {
                isPaused = false;
            }
        });

        if (window.innerWidth > 768) {
            window.addEventListener('scroll', onScroll, { passive: true });
        } else {
            hero.style.willChange = 'auto';
        }
    } catch (error) {
        logError('Erreur lors de l\'initialisation du parallaxe:', error);
    }
}

