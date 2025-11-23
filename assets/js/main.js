/* ============================================
   MAIN - Point d'entrée principal
   ============================================ */

import { logError, updateThemeColor } from './modules/utils.js';
import { initNavbarScroll, initMobileMenu, initSmoothScroll } from './modules/navigation.js';
import { initBackToTop } from './modules/backToTop.js';
import { initScrollAnimations, initTypeWriter, initCardAnimations, initLicorne, initParallax } from './modules/animations.js';
import { initModal } from './modules/modals.js';
import { initForm } from './modules/forms.js';
import { initCarousel } from './modules/carousel.js';

// Mettre à jour le theme-color au chargement
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateThemeColor);
} else {
    updateThemeColor();
}

if ('requestIdleCallback' in window) {
    document.addEventListener('DOMContentLoaded', function () {
        try {
            initNavbarScroll();
            initBackToTop();
            initMobileMenu();
            initCarousel();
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
            initCarousel();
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

