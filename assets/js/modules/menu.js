/* ============================================
   MENU - Navigation mobile
   ============================================ */

export function initMenu() {
    const menuBtn = document.querySelector('.menu-btn');
    const nav = document.getElementById('nav');
    if (!menuBtn || !nav) return;

    function fermerMenu() {
        nav.classList.remove('ouvert');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.textContent = 'Menu';
    }

    menuBtn.addEventListener('click', () => {
        const ouvert = nav.classList.toggle('ouvert');
        menuBtn.setAttribute('aria-expanded', String(ouvert));
        menuBtn.textContent = ouvert ? 'Fermer' : 'Menu';
    });

    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', fermerMenu));

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && nav.classList.contains('ouvert')) {
            fermerMenu();
            menuBtn.focus();
        }
    });
}
