/* ============================================
   UTILS - Fonctions utilitaires
   ============================================ */

// Écouter les changements de prefers-reduced-motion dynamiquement
let prefersReducedMotionMediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let prefersReducedMotion = prefersReducedMotionMediaQuery.matches;

export function shouldAnimate() {
    return !prefersReducedMotion;
}

// Mettre à jour la préférence si elle change en cours de session
prefersReducedMotionMediaQuery.addEventListener('change', function (e) {
    prefersReducedMotion = e.matches;
    // Réinitialiser les animations si nécessaire
    if (prefersReducedMotion) {
        document.body.classList.add('reduced-motion');
    } else {
        document.body.classList.remove('reduced-motion');
    }
});

// Gérer le theme-color pour le mode sombre
export function updateThemeColor() {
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

export function logError(message, error) {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.hostname.includes('dev')) {
        console.error(message, error);
    }
}

