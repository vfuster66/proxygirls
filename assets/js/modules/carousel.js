
import { shouldAnimate, logError } from './utils.js';
import { femmes } from './femmes-data.js';

export function initCarousel() {
    try {
        const carouselTrack = document.querySelector('.carousel-track');
        const carouselIndicators = document.querySelector('.carousel-indicators');
        if (!carouselTrack || !carouselIndicators) return;


        // Déterminer quelle femme doit être affichée en premier selon le mois (0-11 pour janvier-décembre)
        const currentMonth = new Date().getMonth();
        const startIndex = currentMonth % femmes.length;

        // Réorganiser le tableau pour commencer par la femme du mois
        const reorderedFemmes = [
            ...femmes.slice(startIndex),
            ...femmes.slice(0, startIndex)
        ];

        let currentIndex = 0;

        function createSlides() {
            carouselTrack.innerHTML = '';
            reorderedFemmes.forEach((femme, index) => {
                const slide = document.createElement('div');
                slide.className = 'carousel-slide';
                slide.id = `carousel-slide-${index}`;
                slide.setAttribute('data-index', index);
                slide.setAttribute('role', 'tabpanel');
                slide.setAttribute('aria-hidden', index !== 0 ? 'true' : 'false');
                slide.setAttribute('aria-labelledby', `carousel-indicator-${index}`);
                slide.innerHTML = `
                    <div class="femme-content">
                        <div class="left-content">
                            <h2>${femme.name}</h2>
                            <p class="femme-description">${femme.description}</p>
                            <a href="${femme.link}">
                                En savoir plus sur ${femme.name}
                                <span aria-hidden="true">→</span>
                            </a>
                        </div>
                        <div class="right-content">
                            <div class="femme-img">
                                <img
                                    src="${femme.image}"
                                    alt="${femme.alt}"
                                    loading="${index === 0 ? 'eager' : 'lazy'}"
                                    decoding="async"
                                    width="600"
                                    height="600"
                                />
                            </div>
                        </div>
                    </div>
                `;
                carouselTrack.appendChild(slide);
            });
        }

        function createIndicators() {
            carouselIndicators.innerHTML = '';
            reorderedFemmes.forEach((femme, index) => {
                const indicator = document.createElement('button');
                indicator.className = 'carousel-indicator';
                indicator.id = `carousel-indicator-${index}`;
                indicator.setAttribute('type', 'button');
                indicator.setAttribute('role', 'tab');
                indicator.setAttribute('aria-label', `Afficher ${femme.name}`);
                indicator.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
                indicator.setAttribute('tabindex', index === 0 ? '0' : '-1');
                indicator.setAttribute('aria-controls', `carousel-slide-${index}`);
                indicator.addEventListener('click', () => goToSlide(index));
                carouselIndicators.appendChild(indicator);
            });
        }

        function goToSlide(index) {
            const slides = carouselTrack.querySelectorAll('.carousel-slide');
            const indicators = carouselIndicators.querySelectorAll('.carousel-indicator');

            if (index < 0 || index >= slides.length) return;

            slides.forEach((slide, i) => {
                const isActive = i === index;
                slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
                slide.classList.toggle('active', isActive);
            });

            indicators.forEach((indicator, i) => {
                const isSelected = i === index;
                indicator.setAttribute('aria-selected', isSelected ? 'true' : 'false');
                indicator.setAttribute('tabindex', isSelected ? '0' : '-1');
                const femmeName = reorderedFemmes[i].name;
                indicator.setAttribute('aria-label', `Afficher ${femmeName} - Slide ${i + 1} sur ${reorderedFemmes.length}`);
            });

            const currentSlide = slides[index];
            const currentFemme = reorderedFemmes[index];
            carouselTrack.setAttribute('aria-label', `Carrousel des femmes du mois - ${currentFemme.name} - Slide ${index + 1} sur ${reorderedFemmes.length}`);

            const liveRegion = document.getElementById('carousel-announcement');
            if (liveRegion) {
                liveRegion.textContent = `Slide ${index + 1} sur ${reorderedFemmes.length} : ${currentFemme.name}`;
            }

            currentIndex = index;
        }

        function nextSlide() {
            const nextIndex = (currentIndex + 1) % reorderedFemmes.length;
            goToSlide(nextIndex);
        }

        function prevSlide() {
            const prevIndex = (currentIndex - 1 + reorderedFemmes.length) % reorderedFemmes.length;
            goToSlide(prevIndex);
        }

        // Initialisation des slides et indicateurs AVANT d'attacher les événements
        createSlides();
        createIndicators();

        // Créer une région aria-live dédiée pour annoncer les changements de slide
        const carouselContainer = document.querySelector('.carousel-container');
        let liveRegion = document.createElement('div');
        liveRegion.className = 'sr-only';
        liveRegion.setAttribute('role', 'status');
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.id = 'carousel-announcement';
        if (carouselContainer) {
            carouselContainer.insertBefore(liveRegion, carouselContainer.firstChild);
        } else {
            carouselTrack.parentElement.insertBefore(liveRegion, carouselTrack);
        }

        carouselTrack.setAttribute('aria-live', 'polite');
        carouselTrack.setAttribute('aria-atomic', 'true');

        goToSlide(0);

        const prevBtn = document.querySelector('.carousel-btn-prev');
        const nextBtn = document.querySelector('.carousel-btn-next');

        if (prevBtn) {
            prevBtn.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                prevSlide();
                // Retirer le focus et forcer la réinitialisation des styles
                const btn = e.target.closest('.carousel-btn') || e.target;
                setTimeout(() => {
                    btn.blur();
                    // Forcer la réinitialisation en retirant temporairement les classes
                    btn.style.transform = '';
                    btn.style.backgroundPosition = '';
                }, 150);
            });
        } else {
            logError('Bouton précédent non trouvé');
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                nextSlide();
                // Retirer le focus et forcer la réinitialisation des styles
                const btn = e.target.closest('.carousel-btn') || e.target;
                setTimeout(() => {
                    btn.blur();
                    // Forcer la réinitialisation en retirant temporairement les styles inline
                    btn.style.transform = '';
                    btn.style.backgroundPosition = '';
                }, 150);
            });
        } else {
            logError('Bouton suivant non trouvé');
        }

        carouselTrack.setAttribute('tabindex', '0');
        carouselTrack.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                prevSlide();
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                nextSlide();
            }
        });

        // Auto-play optionnel (peut être désactivé si prefers-reduced-motion)
        let autoPlayInterval = null;

        function startAutoplay() {
            if (autoPlayInterval) return; // Déjà démarré
            if (!shouldAnimate()) return;

            autoPlayInterval = setInterval(() => {
                // Vérifier si le carousel est visible dans le viewport
                const carouselContainer = document.querySelector('.carousel-container');
                if (carouselContainer) {
                    const rect = carouselContainer.getBoundingClientRect();
                    const isVisible = rect.top < window.innerHeight && rect.bottom > 0;

                    // Vérifier aussi si la page est visible (Page Visibility API)
                    const isPageVisible = !document.hidden;

                    if (isVisible && isPageVisible) {
                        nextSlide();
                    }
                } else {
                    nextSlide();
                }
            }, 12000); // Change toutes les 12 secondes
        }

        function stopAutoplay() {
            if (autoPlayInterval) {
                clearInterval(autoPlayInterval);
                autoPlayInterval = null;
            }
        }

        if (shouldAnimate()) {
            startAutoplay();

            // Pause au survol
            const carouselContainer = document.querySelector('.carousel-container');
            if (carouselContainer) {
                carouselContainer.addEventListener('mouseenter', stopAutoplay);
                carouselContainer.addEventListener('mouseleave', startAutoplay);
            }

            // Arrêter l'autoplay quand la page est cachée (Page Visibility API)
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) {
                    stopAutoplay();
                } else {
                    // Vérifier si le carousel est visible avant de redémarrer
                    const carouselContainer = document.querySelector('.carousel-container');
                    if (carouselContainer) {
                        const rect = carouselContainer.getBoundingClientRect();
                        const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
                        if (isVisible) {
                            startAutoplay();
                        }
                    }
                }
            });
        }
    } catch (error) {
        logError('Erreur lors de l\'initialisation du carrousel:', error);
    }
}

