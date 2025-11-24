
import { shouldAnimate, logError } from './utils.js';

export function initCarousel() {
    try {
        const carouselTrack = document.querySelector('.carousel-track');
        const carouselIndicators = document.querySelector('.carousel-indicators');
        if (!carouselTrack || !carouselIndicators) return;

        const femmes = [
            {
                name: 'Ada Lovelace',
                description: 'Ada Lovelace est une pionnière de la science informatique. Elle est principalement connue pour avoir réalisé le premier véritable programme informatique, lors de son travail sur un ancêtre de l\'ordinateur : la machine analytique de Charles Babbage.',
                image: './assets/img/articles/ada.webp',
                link: 'articles/ada-lovelace.html',
                alt: 'Portrait d\'Ada Lovelace, pionnière de l\'informatique'
            },
            {
                name: 'Grace Hopper',
                description: 'Pionnière du langage machine vers langage naturel. Elle a inventé le premier compilateur et contribué au langage COBOL, rendant la programmation accessible à un plus grand nombre de personnes.',
                image: './assets/img/articles/grace.webp',
                link: 'articles/grace-hopper.html',
                alt: 'Portrait de Grace Hopper, pionnière de la programmation'
            },
            {
                name: 'Katherine Johnson',
                description: 'Mathématicienne de la NASA. Ses calculs manuels ont rendu possibles les premiers vols spatiaux habités, y compris Apollo 11. Elle a surmonté les barrières du racisme et du sexisme pour devenir une figure emblématique.',
                image: './assets/img/articles/katherine.webp',
                link: 'articles/katherine-johnson.html',
                alt: 'Portrait de Katherine Johnson, mathématicienne de la NASA'
            },
            {
                name: 'Margaret Hamilton',
                description: 'Cheffe de l\'équipe logiciel d\'Apollo. Elle a inventé le concept de "software engineering" et conçu le programme embarqué du module lunaire, essentiel au succès de la mission Apollo 11.',
                image: './assets/img/articles/margaret.webp',
                link: 'articles/margaret-hamilton.html',
                alt: 'Portrait de Margaret Hamilton, pionnière du software engineering'
            },
            {
                name: 'Hedy Lamarr',
                description: 'Inventrice du saut de fréquence, technologie à l\'origine du Wi-Fi, du Bluetooth et du GPS. Actrice hollywoodienne et inventrice de génie, elle a révolutionné les télécommunications modernes.',
                image: './assets/img/articles/hedy.webp',
                link: 'articles/hedy-lamarr.html',
                alt: 'Portrait d\'Hedy Lamarr, inventrice du saut de fréquence'
            },
            {
                name: 'Joan Clarke',
                description: 'Crypto-analyste à Bletchley Park et collaboratrice d\'Alan Turing. Elle a contribué au décryptage d\'Enigma pendant la Seconde Guerre mondiale, raccourcissant la guerre de plusieurs années.',
                image: './assets/img/articles/joan.webp',
                link: 'articles/joan-clarke.html',
                alt: 'Portrait de Joan Clarke, crypto-analyste de Bletchley Park'
            },
            {
                name: 'Mary Kenneth Keller',
                description: 'Première femme docteure en informatique aux États-Unis. Elle a participé au développement du langage BASIC pour démocratiser la programmation et rendre l\'informatique accessible à tous.',
                image: './assets/img/articles/mary.webp',
                link: 'articles/mary-kenneth-keller.html',
                alt: 'Portrait de Mary Kenneth Keller, première docteure en informatique'
            },
            {
                name: 'Frances Allen',
                description: 'Pionnière des optimisations de compilateurs. Première femme à recevoir le prestigieux prix Turing pour ses contributions fondamentales à l\'optimisation de compilateurs et à l\'ingénierie logicielle.',
                image: './assets/img/articles/frances.webp',
                link: 'articles/frances-allen.html',
                alt: 'Portrait de Frances Allen, première femme prix Turing'
            },
            {
                name: 'Radia Perlman',
                description: 'Surnommée la "mère de l\'Internet". Elle a inventé le protocole STP (Spanning Tree Protocol), essentiel au fonctionnement des réseaux modernes et utilisé dans pratiquement tous les réseaux Ethernet du monde.',
                image: './assets/img/articles/radia.webp',
                link: 'articles/radia-perlman.html',
                alt: 'Portrait de Radia Perlman, mère de l\'Internet'
            },
            {
                name: 'Barbara Liskov',
                description: 'Pionnière de la programmation orientée objet. Elle a introduit le Liskov Substitution Principle, fondement de l\'ingénierie logicielle moderne, et est lauréate du prix Turing.',
                image: './assets/img/articles/barbara.webp',
                link: 'articles/barbara-liskov.html',
                alt: 'Portrait de Barbara Liskov, pionnière de la programmation orientée objet'
            },
            {
                name: 'Shafi Goldwasser',
                description: 'Référence mondiale en cryptographie et en théorie de la complexité. Prix Turing pour ses travaux sur les preuves à divulgation nulle de connaissance (zero-knowledge proofs), fondamentales pour la sécurité moderne.',
                image: './assets/img/articles/shafi.webp',
                link: 'articles/shafi-goldwasser.html',
                alt: 'Portrait de Shafi Goldwasser, cryptographe et prix Turing'
            },
            {
                name: 'Fei-Fei Li',
                description: 'Pionnière de l\'intelligence artificielle moderne et de la vision par ordinateur. Créatrice d\'ImageNet, base de données qui a révolutionné le deep learning et marqué le début de l\'ère moderne de l\'IA.',
                image: './assets/img/articles/fei.webp',
                link: 'articles/fei-fei-li.html',
                alt: 'Portrait de Fei-Fei Li, pionnière de l\'intelligence artificielle'
            }
        ];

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

