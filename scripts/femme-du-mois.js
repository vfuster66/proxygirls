// Affiche le portrait que le site montre pour un mois et le compare au bloc écrit dans index.html.
// Usage : npm run femme-du-mois -- <mois 1-12> [année]   (sans argument : le mois en cours)
// Code de sortie 1 si index.html diffère de femmes-data.js. Ne modifie aucun fichier.
const fs = require('fs');
const path = require('path');

const racine = path.join(__dirname, '..');
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

async function main() {
    const maintenant = new Date();
    const mois = process.argv[2] ? Number(process.argv[2]) : maintenant.getMonth() + 1;
    const annee = process.argv[3] ? Number(process.argv[3]) : maintenant.getFullYear();
    if (!Number.isInteger(mois) || mois < 1 || mois > 12 || !Number.isInteger(annee)) {
        console.error('Usage : npm run femme-du-mois -- <mois 1-12> [année]');
        process.exit(2);
    }

    // femmes-data.js est un module ES alors que ce script est en CommonJS : import par URL « data: »
    const source = fs.readFileSync(path.join(racine, 'assets/js/modules/femmes-data.js'), 'utf8');
    const { femmes } = await import('data:text/javascript,' + encodeURIComponent(source));
    // Même règle que assets/js/modules/femme-du-mois.js : femmes[mois % nombre], mois à partir de 0
    const f = femmes[(mois - 1) % femmes.length];
    const attendu = {
        'fdm-mois': `Femme du mois · ${MOIS[mois - 1]} ${annee}`,
        'fdm-nom': f.name,
        'fdm-texte': f.description,
        'fdm-lien (texte)': `En savoir plus sur ${f.name}`,
        'fdm-lien (href)': f.link,
        'fdm-img (src)': f.image,
        'fdm-img (alt)': f.alt,
        'fdm-compteur': `1/${femmes.length}`,
    };

    const html = fs.readFileSync(path.join(racine, 'index.html'), 'utf8');
    const contenu = id => {
        const m = html.match(new RegExp(`<(\\w+)[^>]*id="${id}"[^>]*>([\\s\\S]*?)</\\1>`));
        return m ? m[2].replace(/<[^>]*>/g, '').replace(/→/, '').replace(/\s+/g, ' ').trim() : null;
    };
    const attribut = (id, nom) => {
        const m = html.match(new RegExp(`<[^>]*id="${id}"[^>]*>`));
        const a = m && m[0].match(new RegExp(`${nom}="([^"]*)"`));
        return a ? a[1] : null;
    };
    const present = {
        'fdm-mois': contenu('fdm-mois'),
        'fdm-nom': contenu('fdm-nom'),
        'fdm-texte': contenu('fdm-texte'),
        'fdm-lien (texte)': contenu('fdm-lien'),
        'fdm-lien (href)': attribut('fdm-lien', 'href'),
        'fdm-img (src)': attribut('fdm-img', 'src'),
        'fdm-img (alt)': attribut('fdm-img', 'alt'),
        'fdm-compteur': contenu('fdm-compteur'),
    };

    console.log(`Portrait attendu pour ${MOIS[mois - 1]} ${annee} : ${f.name}\n`);
    let ecarts = 0;
    for (const [champ, valeur] of Object.entries(attendu)) {
        const ok = present[champ] === valeur;
        if (!ok) ecarts++;
        console.log(`${ok ? 'OK       ' : 'DIFFÉRENT'}  ${champ}`);
        if (!ok) {
            console.log(`   index.html : ${present[champ]}`);
            console.log(`   attendu    : ${valeur}`);
        }
    }
    console.log(ecarts ? `\n${ecarts} champ(s) à corriger dans index.html.` : '\nindex.html correspond à femmes-data.js.');
    process.exit(ecarts ? 1 : 0);
}

main();
