/* ============================================
   PAUSE DES ANIMATIONS (WCAG 2.2.2)
   Bandeau, curseur, licornes : classe sans-animation sur <html>,
   choix gardé d'une visite à l'autre.
   ============================================ */

const CLE = 'pg-sans-animation';
export const EVENEMENT_PAUSE = 'pausechange';

export function animationsEnPause() {
    return document.documentElement.classList.contains('sans-animation');
}

function lireChoix() {
    try {
        return localStorage.getItem(CLE) === '1';
    } catch {
        return false;
    }
}

function ecrireChoix(pause) {
    try {
        if (pause) localStorage.setItem(CLE, '1');
        else localStorage.removeItem(CLE);
    } catch { /* stockage indisponible : le choix vaut pour cette page seulement */ }
}

function appliquer(bouton, pause) {
    document.documentElement.classList.toggle('sans-animation', pause);
    bouton.setAttribute('aria-pressed', String(pause));
    document.dispatchEvent(new CustomEvent(EVENEMENT_PAUSE));
}

export function initPauseAnimations() {
    const bouton = document.querySelector('.pause-anim');
    if (!bouton) return;

    appliquer(bouton, lireChoix());

    bouton.addEventListener('click', () => {
        const pause = !animationsEnPause();
        appliquer(bouton, pause);
        ecrireChoix(pause);
    });
}
