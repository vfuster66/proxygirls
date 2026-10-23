/* ============================================
   LICORNE - Se balade sur la page
   ============================================ */

import { animationsEnPause, EVENEMENT_PAUSE } from './pause-animations.js';

export function initLicorne() {
    const licorne = document.querySelector('.licorne-balade');
    if (!licorne) return;

    // Mouvement réduit : la licorne reste posée en bas à droite
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        licorne.style.transform = `translateX(${Math.max(0, window.innerWidth - licorne.offsetWidth - 16)}px)`;
        return;
    }

    let derniereX = 0;
    let sens = 1;
    let image = 0;

    function placer(temps) {
        const vw = document.documentElement.clientWidth;
        const largeur = licorne.offsetWidth;
        const hauteurPage = document.documentElement.scrollHeight - window.innerHeight;
        const progression = hauteurPage > 0 ? window.scrollY / hauteurPage : 0;

        // Elle flâne d'un bord à l'autre avec le temps, et accélère quand on défile
        const phase = temps * 0.00004 + progression * 4;
        const x = (vw - largeur) * (0.5 + 0.5 * Math.sin(phase * Math.PI * 2));
        const saut = Math.abs(Math.sin(temps * 0.006)) * 10;

        if (Math.abs(x - derniereX) > 0.2) sens = x > derniereX ? -1 : 1;
        derniereX = x;

        licorne.style.transform = `translate(${x}px, ${-saut}px) scaleX(${sens})`;
        image = requestAnimationFrame(placer);
    }

    function demarrer() {
        if (image) return;
        image = requestAnimationFrame(placer);
    }

    function arreter() {
        cancelAnimationFrame(image);
        image = 0;
    }

    // La boucle ne tourne que si l'onglet est visible et les animations ne sont pas en pause
    function synchroniser() {
        if (animationsEnPause() || document.hidden) arreter();
        else demarrer();
    }

    document.addEventListener('visibilitychange', synchroniser);
    document.addEventListener(EVENEMENT_PAUSE, synchroniser);
    synchroniser();
}
