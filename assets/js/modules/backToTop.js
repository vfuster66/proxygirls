/* ============================================
   BACK TO TOP - Bouton retour en haut
   ============================================ */

import { shouldAnimate } from './utils.js';

export function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTopBtn');
    if (!backToTopBtn) return;

    function updateVisibility() {
        backToTopBtn.style.display = window.pageYOffset > 100 ? 'flex' : 'none';
    }

    window.addEventListener('scroll', updateVisibility);
    updateVisibility();

    backToTopBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: shouldAnimate() ? 'smooth' : 'auto' });
    });
}

