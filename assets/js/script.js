// Vérification de prefers-reduced-motion
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Fonction utilitaire pour les animations conditionnelles
function shouldAnimate() {
    return !prefersReducedMotion;
}

// Initialisation unique au chargement
document.addEventListener('DOMContentLoaded', function () {
    initNavbarScroll();
    initBackToTop();
    initMobileMenu();
    initScrollAnimations();
    initTypeWriter();
    initModal();
    initForm();
    initLicorne();
    initParallax();
    initSmoothScroll();
    initCardAnimations();
});

// Gestion du scroll de la navbar
function initNavbarScroll() {
    const nav = document.querySelector('nav');
    if (!nav) return;

    let lastScroll = 0;

    window.addEventListener('scroll', function () {
        const currentScroll = window.pageYOffset;

        if (currentScroll > 50) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }

        lastScroll = currentScroll;
    });
}

// Bouton retour en haut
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

// Menu mobile burger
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

    // Fermer le menu au clic sur un lien
    const menuLinks = menu.querySelectorAll('a');
    menuLinks.forEach(link => {
        link.addEventListener('click', function () {
            toggle.setAttribute('aria-expanded', 'false');
            menu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Fermer avec Échap
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menu.classList.contains('active')) {
            toggle.setAttribute('aria-expanded', 'false');
            menu.classList.remove('active');
            document.body.style.overflow = '';
            toggle.focus();
        }
    });

    // Focus trap dans le menu mobile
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

// Animations au scroll
function initScrollAnimations() {
    if (!shouldAnimate()) return;

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const elementsToAnimate = document.querySelectorAll(
        '.presentation-content, .femme-content, .actualites-content, .contact, .left-content, .right-content'
    );
    elementsToAnimate.forEach(el => {
        el.classList.add('fade-in');
        observer.observe(el);
    });
}

// Typewriter amélioré (ne remplace pas le texte initial)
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

// Modal améliorée avec navigation clavier
function initModal() {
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
            modalImg.src = './assets/img/bp_flyer.png';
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

    // Fermeture avec Échap
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal.style.display === 'flex') {
            closeModal();
        }
    });

    // Focus trap dans la modale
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
}

// Formulaire avec validation accessible
function initForm() {
    const form = document.querySelector('form');
    if (!form) return;

    const nameInput = document.getElementById('name');
    const firstnameInput = document.getElementById('firstname');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');
    const formStatus = document.querySelector('.form-status');

    // Validation en temps réel
    function validateField(input, errorElement) {
        const value = input.value.trim();
        let isValid = true;
        let errorMessage = '';

        if (input.hasAttribute('required') && !value) {
            isValid = false;
            errorMessage = 'Ce champ est obligatoire.';
        } else if (input.type === 'email' && value) {
            const emailPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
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
    }

    // Validation au blur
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

    // Soumission du formulaire
    form.addEventListener('submit', function (e) {
        e.preventDefault();

        // Ajouter la classe "submitted" pour activer la validation visuelle
        form.classList.add('submitted');

        const nameValid = validateField(nameInput, document.getElementById('name-error'));
        const firstnameValid = validateField(firstnameInput, document.getElementById('firstname-error'));
        const emailValid = validateField(emailInput, document.getElementById('email-error'));
        const messageValid = validateField(messageInput, document.getElementById('message-error'));

        if (!nameValid || !firstnameValid || !emailValid || !messageValid) {
            formStatus.textContent = 'Veuillez corriger les erreurs dans le formulaire.';
            formStatus.className = 'form-status error';
            formStatus.setAttribute('aria-live', 'assertive');
            formStatus.focus();
            return;
        }

        // Animation de soumission
        const submitBtn = form.querySelector('input[type="submit"]');
        const originalText = submitBtn.value;
        submitBtn.value = 'Envoi en cours...';
        submitBtn.disabled = true;
        formStatus.textContent = '';
        formStatus.className = 'form-status';

        // Simulation d'envoi (à remplacer par votre logique d'envoi)
        // Exemple avec fetch :
        /*
        fetch('URL_DU_SERVEUR', {
          method: 'POST',
          body: new FormData(form)
        })
        .then(response => response.json())
        .then(data => {
          if (data.success) {
            showNotification('Votre message a été envoyé avec succès !', 'success');
            form.reset();
            formStatus.textContent = 'Message envoyé avec succès !';
            formStatus.className = 'form-status success';
          } else {
            throw new Error('Erreur serveur');
          }
        })
        .catch(error => {
          showNotification('Une erreur est survenue. Merci de réessayer.', 'error');
          formStatus.textContent = 'Une erreur est survenue. Merci de réessayer.';
          formStatus.className = 'form-status error';
        })
        .finally(() => {
          submitBtn.value = originalText;
          submitBtn.disabled = false;
        });
        */

        // Pour l'instant, simulation
        setTimeout(() => {
            showNotification('Votre message a été envoyé avec succès !', 'success');
            form.reset();
            formStatus.textContent = 'Message envoyé avec succès !';
            formStatus.className = 'form-status success';
            formStatus.setAttribute('aria-live', 'polite');
            submitBtn.value = originalText;
            submitBtn.disabled = false;

            // Réinitialiser les états d'erreur
            [nameInput, firstnameInput, emailInput, messageInput].forEach(input => {
                if (input) {
                    input.setAttribute('aria-invalid', 'false');
                    const errorElement = document.getElementById(input.id + '-error');
                    if (errorElement) errorElement.textContent = '';
                }
            });
        }, 1500);
    });
}

// Fonction pour afficher des notifications
function showNotification(message, type = 'info') {
    if (!shouldAnimate()) {
        // Sans animation, utiliser alert pour l'accessibilité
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
    notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 25px;
    background: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#2196F3'};
    color: white;
    border-radius: 10px;
    box-shadow: 0 5px 20px rgba(0,0,0,0.3);
    z-index: 3000;
    font-family: 'Anaktoria', sans-serif;
    font-size: 1rem;
    max-width: 300px;
  `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Animation de la licorne (seulement si animation activée)
function initLicorne() {
    if (!shouldAnimate()) return;

    const scene = document.querySelector('.scene');
    const licorne = document.querySelector('.licorne');
    if (!scene || !licorne) return;

    function createSparkle(x, y) {
        const sparkle = document.createElement('div');
        sparkle.classList.add('sparkle');
        sparkle.style.left = `${x}px`;
        sparkle.style.top = `${y}px`;

        const size = Math.random() * 8 + 6;
        sparkle.style.width = `${size}px`;
        sparkle.style.height = `${size}px`;

        const colors = ['#ff00e6', '#9dc5de', '#ffd700', '#ffffff'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        sparkle.style.backgroundColor = color;
        sparkle.style.boxShadow = `0 0 ${size * 2}px ${color}, 0 0 ${size * 3}px ${color}`;

        scene.appendChild(sparkle);

        setTimeout(() => {
            sparkle.remove();
        }, 1000);
    }

    let sparkleInterval;

    licorne.addEventListener('animationiteration', function () {
        if (sparkleInterval) clearInterval(sparkleInterval);

        sparkleInterval = setInterval(() => {
            const rect = licorne.getBoundingClientRect();
            const sceneRect = scene.getBoundingClientRect();
            const x = rect.left - sceneRect.left + rect.width / 2;
            const y = rect.top - sceneRect.top + rect.height / 2;
            createSparkle(x, y);
        }, 200);
    });
}

// Effet parallaxe (seulement si animation activée)
function initParallax() {
    if (!shouldAnimate()) return;

    const header = document.querySelector('header');
    if (!header) return;

    window.addEventListener('scroll', function () {
        const scrolled = window.pageYOffset;
        if (scrolled < window.innerHeight) {
            header.style.transform = `translateY(${scrolled * 0.5}px)`;
            header.style.opacity = 1 - (scrolled / window.innerHeight) * 0.5;
        }
    });
}

// Smooth scroll pour les liens d'ancrage
function initSmoothScroll() {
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

                // Fermer le menu mobile si ouvert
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

    // Mise à jour de l'état actif des liens au scroll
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
}

// Animation des cartes actualités
function initCardAnimations() {
    if (!shouldAnimate()) return;

    const cards = document.querySelectorAll('.actualites-content');
    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
    });
}

// Ajout d'animations CSS pour les notifications
const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
`;
document.head.appendChild(style);
