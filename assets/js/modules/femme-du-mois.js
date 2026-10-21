/* ============================================
   FEMME DU MOIS - Carte de portraits
   ============================================ */

import { femmes } from './femmes-data.js';

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

export function initFemmeDuMois() {
    const img = document.getElementById('fdm-img');
    if (!img) return;

    // La femme du mois ouvre le carrousel, les autres suivent
    const maintenant = new Date();
    const debut = maintenant.getMonth() % femmes.length;
    const portraits = [...femmes.slice(debut), ...femmes.slice(0, debut)];

    let i = 0;

    function afficher() {
        const f = portraits[i];
        document.getElementById('fdm-mois').textContent =
            i === 0 ? `Femme du mois · ${MOIS[maintenant.getMonth()]} ${maintenant.getFullYear()}` : 'À découvrir';
        document.getElementById('fdm-nom').textContent = f.name;
        document.getElementById('fdm-texte').textContent = f.description;
        const lien = document.getElementById('fdm-lien');
        lien.href = f.link;
        lien.firstChild.textContent = `En savoir plus sur ${f.name} `;
        img.src = f.image;
        img.alt = f.alt;
        document.getElementById('fdm-compteur').textContent = `${i + 1}/${portraits.length}`;
    }

    document.getElementById('fdm-prec').addEventListener('click', () => {
        i = (i - 1 + portraits.length) % portraits.length;
        afficher();
    });
    document.getElementById('fdm-suiv').addEventListener('click', () => {
        i = (i + 1) % portraits.length;
        afficher();
    });

    afficher();
}
