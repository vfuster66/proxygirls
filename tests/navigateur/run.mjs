// Tests dans le navigateur headless : npm run test:navigateur
// Démarre le serveur PHP local, ouvre les pages dans Chrome, puis arrête le serveur.
// Chrome doit être installé (variable CHROME_PATH pour indiquer un autre exécutable).
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

const PORT = process.env.PORT || '8765';
const BASE = `http://localhost:${PORT}`;
const PAGES = [
    { nom: 'accueil', chemin: '/' },
    ...[
        'ada-lovelace', 'barbara-liskov', 'fei-fei-li', 'frances-allen', 'grace-hopper', 'hedy-lamarr',
        'joan-clarke', 'katherine-johnson', 'margaret-hamilton', 'mary-kenneth-keller', 'radia-perlman', 'shafi-goldwasser',
    ].map(slug => ({ nom: `portrait ${slug}`, chemin: `/articles/${slug}.html` })),
    { nom: 'mentions légales', chemin: '/legal/mentions-legales.html' },
    { nom: 'page 404', chemin: '/404.html' },
];
const TAILLES = [
    { nom: '1280 px', width: 1280, height: 800 },
    { nom: '390 px', width: 390, height: 844 },
];
// Défauts déjà notés au PLAN.md : signalés « connus », ils ne font pas échouer les tests.
const CONNUS = [];

const resultats = [];
function noter(nom, ok, detail = '') {
    resultats.push({ nom, ok, detail });
    console.log(`${ok ? '✅' : '❌'} ${nom}${detail ? ` — ${detail}` : ''}`);
}

function demarrerServeur() {
    const serveur = spawn('php', ['-d', 'sendmail_path=/usr/bin/true', '-S', `localhost:${PORT}`], {
        env: { ...process.env, PHP_CLI_SERVER_WORKERS: '4' },
        stdio: 'ignore',
        detached: true, // groupe de processus à part : PHP_CLI_SERVER_WORKERS crée des processus enfants à arrêter aussi
    });
    serveur.on('error', e => { console.error(`PHP introuvable : ${e.message}`); process.exit(2); });
    return serveur;
}

async function attendreServeur() {
    for (let i = 0; i < 50; i++) {
        try {
            const r = await fetch(`${BASE}/`);
            if (r.ok) return;
        } catch { /* pas encore prêt */ }
        await new Promise(r => setTimeout(r, 100));
    }
    throw new Error(`Le serveur PHP ne répond pas sur ${BASE}`);
}

// La page 404 est testée comme une page ordinaire (/404.html, statut 200). Le code 404 renvoyé pour une
// adresse inexistante n'est pas testé : le serveur PHP intégré répond autrement qu'Apache et ignore .htaccess
// (PLAN 1.7) ; à contrôler en ligne avec curl -sI (DEPLOIEMENT.md).
// Ouvre une page en relevant erreurs de console, erreurs JavaScript et requêtes en échec
async function ouvrir(context, chemin) {
    const page = await context.newPage();
    const problemes = [];
    const connus = [];
    const signaler = (texte, url = '') => {
        const connu = CONNUS.find(c => c.motif.test(url));
        (connu ? connus : problemes).push(connu ? `${texte} (connu, PLAN ${connu.plan})` : texte);
    };
    page.on('console', m => {
        if (m.type() !== 'error') return;
        // Le message « Failed to load resource » est déjà couvert par l'écouteur de réponses
        if (/Failed to load resource/.test(m.text())) return;
        signaler(`console : ${m.text()}`);
    });
    page.on('pageerror', e => signaler(`erreur JS : ${e.message}`));
    page.on('requestfailed', r => signaler(`requête en échec : ${r.url()}`, r.url()));
    page.on('response', r => {
        if (r.status() >= 400) signaler(`HTTP ${r.status()} : ${r.url()}`, r.url());
    });
    const reponse = await page.goto(BASE + chemin, { waitUntil: 'load' });
    return { page, reponse, problemes, connus };
}

async function testerPages(browser) {
    for (const t of TAILLES) {
        const context = await browser.newContext({ viewport: { width: t.width, height: t.height } });
        for (const p of PAGES) {
            const { page, reponse, problemes, connus } = await ouvrir(context, p.chemin);
            await page.waitForTimeout(300);
            const titre = await page.title();
            const h1 = await page.locator('h1').count();
            const erreurs = [...problemes];
            if (reponse.status() !== 200) erreurs.push(`statut ${reponse.status()}`);
            if (!titre) erreurs.push('title vide');
            if (h1 !== 1) erreurs.push(`${h1} h1 au lieu de 1`);
            // Chaque image doit être réellement chargée (les images en chargement différé sont amenées à l’écran)
            const imagesCassees = await page.evaluate(async () => {
                const images = [...document.images];
                for (const img of images) {
                    img.scrollIntoView({ block: 'center' });
                    if (!img.complete) await new Promise(r => { img.onload = img.onerror = r; setTimeout(r, 3000); });
                }
                return images.filter(img => !(img.complete && img.naturalWidth > 0)).map(img => img.getAttribute('src'));
            });
            if (imagesCassees.length) erreurs.push(`image non chargée : ${imagesCassees.join(', ')}`);
            const detail = erreurs.length ? erreurs.join(' ; ') : connus.join(' ; ');
            noter(`${p.nom} à ${t.nom}`, erreurs.length === 0, detail);
            await page.close();
        }
        await context.close();
    }
}

// Les icônes déclarées par <link rel="icon"> et <link rel="apple-touch-icon"> doivent répondre 200
async function testerIcones(browser) {
    const context = await browser.newContext();
    const cibles = [
        { nom: 'accueil', chemin: '/' },
        { nom: 'portrait', chemin: '/articles/ada-lovelace.html' },
        { nom: 'mentions légales', chemin: '/legal/mentions-legales.html' },
        { nom: 'page 404', chemin: '/404.html' },
    ];
    for (const c of cibles) {
        const page = await context.newPage();
        await page.goto(BASE + c.chemin);
        const hrefs = await page.evaluate(() =>
            [...document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]')].map(l => l.href));
        const echecs = [];
        for (const href of hrefs) {
            const r = await context.request.get(href);
            if (r.status() !== 200) echecs.push(`${r.status()} ${href}`);
        }
        if (!hrefs.some(h => h.endsWith('/favicon.ico')) || !hrefs.some(h => h.endsWith('apple-touch-icon.png'))) {
            echecs.push('favicon.ico ou apple-touch-icon.png non déclaré');
        }
        noter(`icônes déclarées (${c.nom}) : 200`, echecs.length === 0,
            echecs.length ? echecs.join(' ; ') : `${hrefs.length} icônes`);
        await page.close();
    }
    await context.close();
}

async function testerMenuMobile(browser, nomPage, chemin) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const { page } = await ouvrir(context, chemin);
    const bouton = page.locator('.menu-btn');
    await bouton.click();
    const ouvert = (await bouton.getAttribute('aria-expanded')) === 'true'
        && await page.locator('#nav.ouvert').count() === 1;
    await page.keyboard.press('Escape');
    const ferme = (await bouton.getAttribute('aria-expanded')) === 'false'
        && await page.locator('#nav.ouvert').count() === 0;
    const focus = await page.evaluate(() => document.activeElement?.classList.contains('menu-btn'));
    noter(`menu mobile (${nomPage}) : ouvre, ferme avec Échap, rend le focus au bouton`, ouvert && ferme && focus,
        `ouvert=${ouvert} fermé=${ferme} focus=${focus}`);
    await context.close();
}

// Le portrait écrit dans le HTML doit être celui que le script affiche pour le même mois
async function testerFemmeDuMois(browser) {
    const lire = page => page.evaluate(() => ({
        mois: document.getElementById('fdm-mois').textContent.trim(),
        nom: document.getElementById('fdm-nom').textContent.trim(),
        texte: document.getElementById('fdm-texte').textContent.trim(),
        href: document.getElementById('fdm-lien').getAttribute('href'),
        lien: document.getElementById('fdm-lien').textContent.replace(/\s+/g, ' ').trim(),
        src: document.getElementById('fdm-img').getAttribute('src'),
        alt: document.getElementById('fdm-img').getAttribute('alt'),
        compteur: document.getElementById('fdm-compteur').textContent.trim(),
    }));

    const sansScript = await browser.newContext({ javaScriptEnabled: false });
    const pageHtml = await sansScript.newPage();
    await pageHtml.goto(BASE + '/');
    const html = await lire(pageHtml);
    await sansScript.close();

    const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    const m = html.mois.match(/· (\S+) (\d{4})$/);
    if (!m || !MOIS.includes(m[1])) {
        noter('femme du mois : HTML = affichage après script', false, `mois illisible : « ${html.mois} »`);
        return;
    }
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date(Number(m[2]), MOIS.indexOf(m[1]), 15, 12));
    await page.goto(BASE + '/');
    await page.waitForTimeout(300);
    const script = await lire(page);
    const differences = Object.keys(html).filter(k => html[k] !== script[k]);
    noter('femme du mois : HTML = affichage après script', differences.length === 0,
        differences.length ? `champs différents : ${differences.join(', ')}` : `${m[1]} ${m[2]}`);
    await context.close();
}

// Le HTML brut de l’accueil (avant tout JavaScript) doit contenir les 12 liens vers les portraits, tous en 200
async function testerListePortraits() {
    const html = await (await fetch(`${BASE}/`)).text();
    const nav = html.match(/<nav[^>]*aria-labelledby="titre-portraits"[^>]*>([\s\S]*?)<\/nav>/);
    const titre = /<h3[^>]*id="titre-portraits"[^>]*>Tous les portraits<\/h3>/.test(html);
    const liens = nav ? [...nav[1].matchAll(/<a href="([^"]+)"/g)].map(m => m[1]) : [];
    const echecs = [];
    for (const href of liens) {
        const r = await fetch(new URL(href, `${BASE}/`));
        if (r.status !== 200) echecs.push(`${r.status} ${href}`);
    }
    const unique = new Set(liens).size;
    noter('accueil, HTML brut : 12 liens vers les portraits, chacun en 200',
        titre && liens.length === 12 && unique === 12 && echecs.length === 0,
        `titre=${titre} liens=${liens.length} distincts=${unique}${echecs.length ? ` ; ${echecs.join(' ; ')}` : ''}`);
}

// Bouton « Pause animations » (PLAN 1.16) : arrête bandeau, curseur et licorne baladeuse, choix gardé au rechargement
// Texte complet à 1280 px, icône seule à 390 px : le bouton doit fonctionner dans les deux affichages
async function testerPauseAnimations(browser, t) {
    const noterT = (nom, ok, detail) => noter(`${nom} à ${t.nom}`, ok, detail);
    const context = await browser.newContext({ viewport: { width: t.width, height: t.height } });
    const { page } = await ouvrir(context, '/');
    await page.waitForTimeout(500);
    const bouton = page.locator('.pause-anim');

    // Nom accessible constant, zone tactile d'au moins 44 × 44 px, en-tête sur une seule ligne
    const nom = await page.getByRole('button', { name: 'Pause animations', exact: true }).count();
    const boite = await bouton.boundingBox();
    const texteVisible = await page.locator('.pause-texte').evaluate(e => e.getBoundingClientRect().width > 1);
    const enteteHaut = await page.evaluate(() => Math.round(document.querySelector('.entete').getBoundingClientRect().height));
    noterT('pause : bouton nommé « Pause animations », 44 × 44 px minimum, en-tête sur une ligne',
        nom === 1 && boite.width >= 44 && boite.height >= 44 && enteteHaut < 100 && texteVisible === (t.width > 1180),
        `nom=${nom} taille=${Math.round(boite.width)}×${Math.round(boite.height)} texteVisible=${texteVisible} en-tête=${enteteHaut} px`);
    const etat = () => page.evaluate(() => ({
        bandeau: getComputedStyle(document.querySelector('.bandeau .piste')).animationName,
        curseur: getComputedStyle(document.querySelector('.curseur')).animationName,
        pressed: document.querySelector('.pause-anim').getAttribute('aria-pressed'),
        transform: document.querySelector('.licorne-balade').style.transform,
    }));
    const bouge = async () => {
        const a = (await etat()).transform;
        await page.waitForTimeout(300);
        return a !== (await etat()).transform;
    };

    const avant = await etat();
    noterT('pause : avant le clic, bandeau, curseur et licorne bougent',
        avant.bandeau === 'defile' && avant.curseur === 'clignote' && avant.pressed === 'false' && await bouge(),
        `bandeau=${avant.bandeau} curseur=${avant.curseur} aria-pressed=${avant.pressed}`);

    await bouton.click();
    const apres = await etat();
    noterT('pause : le clic arrête bandeau, curseur et licorne baladeuse',
        apres.bandeau === 'none' && apres.curseur === 'none' && apres.pressed === 'true' && !(await bouge()),
        `bandeau=${apres.bandeau} curseur=${apres.curseur} aria-pressed=${apres.pressed}`);

    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(500);
    const recharge = await etat();
    noterT('pause : le choix est conservé après rechargement',
        recharge.bandeau === 'none' && recharge.curseur === 'none' && recharge.pressed === 'true' && !(await bouge()),
        `bandeau=${recharge.bandeau} aria-pressed=${recharge.pressed}`);

    await bouton.click();
    const reprise = await etat();
    noterT('pause : un second clic relance les animations',
        reprise.bandeau === 'defile' && reprise.pressed === 'false' && await bouge());

    // Onglet caché : la boucle de la licorne s'arrête (visibilitychange)
    await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
        document.dispatchEvent(new Event('visibilitychange'));
    });
    noterT('pause : onglet caché, la licorne s’arrête', !(await bouge()));
    await context.close();
}

// Page 404 : licorne immobile et pas de bouton de pause ; accueil : la licorne du hero flotte toujours
async function testerLicorne404(browser) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const lire = async chemin => {
        const { page } = await ouvrir(context, chemin);
        await page.waitForTimeout(300);
        const r = await page.evaluate(() => ({
            animation: getComputedStyle(document.querySelector('.licorne-grande')).animationName,
            boutons: document.querySelectorAll('.pause-anim').length,
        }));
        await page.close();
        return r;
    };
    const p404 = await lire('/404.html');
    const accueil = await lire('/');
    noter('404 : licorne immobile, sans bouton de pause ; accueil : licorne qui flotte, avec bouton',
        p404.animation === 'none' && p404.boutons === 0 && accueil.animation === 'flotte' && accueil.boutons === 1,
        `404=${p404.animation}/${p404.boutons} accueil=${accueil.animation}/${accueil.boutons}`);
    await context.close();
}

// La licorne passe derrière le contenu et ne bloque jamais un clic sur un lien de la liste des portraits
async function testerLicorneSurLiens(browser) {
    for (const t of TAILLES) {
        const ctx = await browser.newContext({ viewport: { width: t.width, height: t.height } });
        const { page: p } = await ouvrir(ctx, '/');
        const lien = p.locator('nav[aria-labelledby="titre-portraits"] a').first();
        await lien.scrollIntoViewIfNeeded();
        const haut = await lien.evaluate(a => {
            const r = a.getBoundingClientRect();
            return Math.round(r.top + r.height / 2 - 40);
        });
        const gauche = await lien.evaluate(a => Math.round(a.getBoundingClientRect().left));
        await p.addStyleTag({ content: `.licorne-balade{transform:translate(${gauche}px,0)!important;bottom:auto!important;top:${haut}px!important}` });
        const sur = await lien.evaluate(a => {
            const r = a.getBoundingClientRect();
            const l = document.querySelector('.licorne-balade').getBoundingClientRect();
            const recouvre = r.left < l.right && r.right > l.left && r.top < l.bottom && r.bottom > l.top;
            const pointe = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return {
                recouvre,
                lienAuDessus: pointe === a,
                pointerEvents: getComputedStyle(document.querySelector('.licorne-balade')).pointerEvents,
            };
        });
        await Promise.all([p.waitForURL(/\/articles\/ada-lovelace\.html/, { timeout: 5000 }).catch(() => {}), lien.click()]);
        noter(`licorne : au-dessus d’un lien de la liste des portraits, le clic fonctionne à ${t.nom}`,
            sur.recouvre && sur.lienAuDessus && sur.pointerEvents === 'none' && /ada-lovelace/.test(p.url()),
            `recouvre=${sur.recouvre} lienAuDessus=${sur.lienAuDessus} pointer-events=${sur.pointerEvents} url=${p.url()}`);
        await ctx.close();
    }
}

async function testerFormulaire(browser) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const { page } = await ouvrir(context, '/');
    let appels = 0;
    let reponseContact = { status: 200, body: { success: true, message: 'Message envoyé (simulé).' } };
    await page.route('**/get_csrf_token.php', r => r.fulfill({ json: { csrf_token: 'jeton-de-test' } }));
    await page.route('**/contact.php', r => {
        appels++;
        if (reponseContact === 'coupure') return r.abort('failed');
        return r.fulfill({ status: reponseContact.status, json: reponseContact.body });
    });
    const remplir = async () => {
        await page.fill('#name', 'Dupont');
        await page.fill('#firstname', 'Marie');
        await page.fill('#email', 'marie+asso@example.fr');
        await page.fill('#message', 'Bonjour, ceci est un message de test.');
    };
    const envoyer = () => page.locator('form button[type="submit"]').click();
    const bouton = page.locator('form button[type="submit"]');
    const statut = page.locator('.form-status');

    // 1. Champs vides : refus dans le navigateur, aucun appel au serveur
    await envoyer();
    await page.waitForTimeout(200);
    noter('formulaire : champs vides refusés sans appel serveur',
        appels === 0 && await statut.evaluate(e => e.classList.contains('error')), `appels=${appels}`);

    // 1 bis. Textes en tutoiement, « e-mail », limites de nom et de prénom à 100 caractères
    const resume = (await statut.textContent()).replace(/ /g, ' ');
    noter('formulaire : message de synthèse en tutoiement',
        resume === 'Certains champs sont à corriger : regarde les messages sous chaque champ.', resume);
    const libelles = await page.evaluate(() => ({
        message: document.querySelector('label[for="message"]').textContent.trim(),
        email: document.querySelector('label[for="email"]').textContent.trim(),
        maxNom: document.getElementById('name').maxLength,
        maxPrenom: document.getElementById('firstname').maxLength,
    }));
    noter('formulaire : libellés « Ton message » et « E-mail », maxlength 100 sur le nom et le prénom',
        libelles.message.startsWith('Ton message') && libelles.email.startsWith('E-mail') && libelles.maxNom === 100 && libelles.maxPrenom === 100,
        JSON.stringify(libelles));
    // Valeurs posées par le script : maxlength empêche de saisir ou coller plus de 100 unités, pas de les affecter
    await page.evaluate(() => {
        const poser = (id, valeur) => {
            const champ = document.getElementById(id);
            champ.value = valeur;
            champ.dispatchEvent(new Event('blur'));
        };
        poser('name', 'é'.repeat(101));
        poser('firstname', '😀'.repeat(100));
        poser('email', 'pas-une-adresse');
    });
    const erreursChamps = await page.evaluate(() => ({
        nom: document.getElementById('name-error').textContent,
        prenom: document.getElementById('firstname-error').textContent,
        email: document.getElementById('email-error').textContent,
    }));
    noter('formulaire : nom de 101 caractères refusé, prénom de 100 émojis accepté, e-mail invalide signalé',
        erreursChamps.nom === 'Le nom est trop long (maximum 100 caractères).' && erreursChamps.prenom === ''
        && erreursChamps.email === 'L’adresse e-mail n’est pas valide.', JSON.stringify(erreursChamps));
    await page.fill('#name', '');
    await page.fill('#firstname', '');
    await page.fill('#email', '');

    // 2. Succès simulé : message affiché, champs vidés, bouton utilisable
    await remplir();
    await envoyer();
    await page.waitForSelector('.form-status.success');
    noter('formulaire : succès simulé (200)',
        (await page.inputValue('#name')) === '' && await bouton.isEnabled(), 'champs vidés, bouton actif');

    // 3. Refus 400 : l'erreur s'affiche sous le champ
    reponseContact = { status: 400, body: { success: false, errors: { message: 'Le message doit contenir au moins 10 caractères.' } } };
    await remplir();
    await envoyer();
    await page.waitForSelector('#message-error:not(:empty)');
    noter('formulaire : erreur 400 sous le champ',
        (await page.textContent('#message-error')).includes('au moins 10') && await bouton.isEnabled());

    // 4. Erreur 500 : bouton réactivé, saisie conservée
    reponseContact = { status: 500, body: { success: false, error: 'Erreur serveur simulée.' } };
    await envoyer();
    await page.waitForSelector('.form-status.error');
    noter('formulaire : erreur 500, bouton réactivé et saisie conservée',
        await bouton.isEnabled() && (await page.inputValue('#name')) === 'Dupont');

    // 5. Coupure réseau : même exigence
    reponseContact = 'coupure';
    await envoyer();
    await page.waitForFunction(() => /connexion/.test(document.querySelector('.form-status').textContent));
    noter('formulaire : coupure réseau, bouton réactivé et saisie conservée',
        await bouton.isEnabled() && (await page.inputValue('#message')).startsWith('Bonjour'));
    await context.close();
}

const serveur = demarrerServeur();
let browser;
try {
    await attendreServeur();
    browser = await chromium.launch(process.env.CHROME_PATH
        ? { executablePath: process.env.CHROME_PATH }
        : { channel: 'chrome' });
    await testerPages(browser);
    await testerIcones(browser);
    await testerMenuMobile(browser, 'accueil', '/');
    await testerMenuMobile(browser, 'page 404', '/404.html');
    await testerFemmeDuMois(browser);
    await testerListePortraits();
    for (const t of TAILLES) await testerPauseAnimations(browser, t);
    await testerLicorneSurLiens(browser);
    await testerLicorne404(browser);
    await testerFormulaire(browser);
} catch (e) {
    noter('exécution des tests', false, e.message);
} finally {
    if (browser) await browser.close();
    try { process.kill(-serveur.pid); } catch { /* déjà arrêté */ }
}

const echecs = resultats.filter(r => !r.ok);
console.log(`\n${resultats.length - echecs.length}/${resultats.length} contrôles réussis`);
process.exit(echecs.length ? 1 : 0);
