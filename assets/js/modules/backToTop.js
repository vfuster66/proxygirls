/* ============================================
   BACK TO TOP - Bouton retour en haut
   ============================================ */

import { shouldAnimate } from './utils.js';

export function initBackToTop() {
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

