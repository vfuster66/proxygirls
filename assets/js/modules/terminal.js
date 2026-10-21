/* ============================================
   TERMINAL - Animation de la zone d'ouverture
   ============================================ */

const lignes = [
    { t: '$ whoami', c: 't-cmd' },
    { t: '> une femme qui a toute sa place dans la tech', c: '' },
    { t: '$ ./proxygirls --rejoindre', c: 't-cmd' },
    { t: '✔ entraide        chargée', c: 't-ok' },
    { t: '✔ confiance       chargée', c: 't-ok' },
    { t: '✔ réseau          chargé', c: 't-ok' },
    { t: '> Bienvenue dans la communauté ✨', c: 't-rose' }
];

function ligneHTML(l, txt) {
    return `<span class="${l.c}">${txt}</span>\n`;
}

export function initTerminal() {
    const term = document.getElementById('term');
    if (!term) return;

    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduit) {
        term.innerHTML = lignes.map(l => ligneHTML(l, l.t)).join('') + '<span class="curseur"></span>';
        return;
    }

    let html = '';
    let li = 0;
    let ci = 0;
    (function taper() {
        if (li >= lignes.length) {
            term.innerHTML = html + '<span class="curseur"></span>';
            return;
        }
        const l = lignes[li];
        const estCmd = l.t.startsWith('$');
        if (estCmd) {
            ci++;
            term.innerHTML = html + ligneHTML(l, l.t.slice(0, ci)).trimEnd() + '<span class="curseur"></span>';
            if (ci < l.t.length) {
                setTimeout(taper, 45 + Math.random() * 50);
                return;
            }
        }
        html += ligneHTML(l, l.t);
        li++;
        ci = 0;
        term.innerHTML = html + '<span class="curseur"></span>';
        setTimeout(taper, estCmd ? 380 : 220);
    })();
}
