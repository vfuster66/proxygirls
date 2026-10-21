/* ============================================
   LICORNE - Se balade sur la page
   ============================================ */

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
    let enCours = false;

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
        requestAnimationFrame(placer);
    }

    function demarrer() {
        if (enCours) return;
        enCours = true;
        requestAnimationFrame(placer);
    }

    demarrer();
}
