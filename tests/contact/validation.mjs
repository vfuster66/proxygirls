// Validation côté serveur de contact.php : npm run test:contact
// Vrais envois (POST) vers un serveur PHP local, dossier de stockage jetable (rien n'est écrit dans logs/).
// Deux passes : avec l'extension mbstring, puis avec mb_strlen désactivée (repli sur preg_match_all).
// Chaque cas utilise sa propre session, pour ne pas subir le délai de 30 secondes entre deux envois ;
// les envois acceptés restent sous la limite de 5 par heure et par adresse.
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = process.env.PORT_CONTACT || '8767';
const BASE = `http://localhost:${PORT}`;

const MSG_MIN = 'Le message doit contenir au moins 10 caractères.';
const MSG_MAX = 'Le message est trop long (maximum 5000 caractères).';
const MSG_SESSION = 'Ta session a expiré. Recharge la page et réessaie.';
const MSG_DONNEES = 'Les données envoyées ne sont pas valides.';
const MSG_ATTENTE = 'Attends quelques instants avant de renvoyer un message.';
const MSG_SUCCES = 'Ton message a été envoyé avec succès ! Nous te répondrons dans les plus brefs délais.';

let echecs = 0;
function verifier(nom, ok, detail = '') {
    console.log(`${ok ? '✅' : '❌'} ${nom}${!ok && detail ? ` — ${detail}` : ''}`);
    if (!ok) echecs++;
}

async function envoyer(champs, { jeton = true, cookie: cookieFourni } = {}) {
    const entetes = { Origin: BASE };
    const rep = await fetch(`${BASE}/get_csrf_token.php`, { headers: cookieFourni ? { ...entetes, Cookie: cookieFourni } : entetes });
    const cookie = cookieFourni || (rep.headers.get('set-cookie') || '').split(';')[0];
    const { csrf_token } = await rep.json();
    const valeurs = {
        name: 'Test', firstname: 'Visiteuse', email: 'test@example.org',
        message: 'Message de test de la validation.',
        ...champs,
        ...(jeton ? { csrf_token } : {}),
    };
    // Une valeur null retire le champ : permet d'envoyer « name[] » à la place de « name »
    const corps = new URLSearchParams(Object.entries(valeurs).filter(([, v]) => v !== null));
    const r = await fetch(`${BASE}/contact.php`, { method: 'POST', headers: { ...entetes, Cookie: cookie }, body: corps });
    const texte = await r.text();
    let json;
    try { json = JSON.parse(texte); } catch { json = { brut: texte.slice(0, 120) }; }
    return { statut: r.status, corps: json, cookie };
}

async function passe(nom, argsPhp, complete) {
    console.log(`\n${nom}`);
    const dossier = mkdtempSync(join(tmpdir(), 'proxygirls-contact-'));
    const serveur = spawn('php', ['-d', 'sendmail_path=/usr/bin/true', ...argsPhp, '-S', `localhost:${PORT}`], {
        env: { ...process.env, PROXYGIRLS_LOGS_DIR: dossier },
        stdio: 'ignore',
        detached: true,
    });
    try {
        for (let i = 0; ; i++) {
            try { if ((await fetch(`${BASE}/`)).ok) break; } catch { /* pas prêt */ }
            if (i > 50) throw new Error('Le serveur PHP ne répond pas');
            await new Promise(r => setTimeout(r, 100));
        }

        // Message : le minimum et le maximum se comptent en caractères, pas en octets
        let r = await envoyer({ message: 'ééééé' });
        verifier('message de 5 caractères accentués (10 octets) : refusé', r.statut === 400 && r.corps.errors?.message === MSG_MIN, JSON.stringify(r.corps));

        r = await envoyer({ message: 'é'.repeat(3000) });
        verifier('message de 3000 caractères accentués (6000 octets) : accepté, texte de succès', r.statut === 200 && r.corps.message === MSG_SUCCES, JSON.stringify(r.corps));

        r = await envoyer({ message: 'a'.repeat(5001) });
        verifier('message de 5001 caractères : refusé', r.statut === 400 && r.corps.errors?.message === MSG_MAX, JSON.stringify(r.corps));

        // Nom et prénom : 100 caractères au maximum, comptés sur la valeur saisie
        r = await envoyer({ name: 'é'.repeat(101) });
        verifier('nom de 101 caractères : refusé', r.statut === 400 && r.corps.errors?.name === 'Le nom est trop long (maximum 100 caractères).', JSON.stringify(r.corps));

        r = await envoyer({ firstname: 'é'.repeat(101) });
        verifier('prénom de 101 caractères : refusé', r.statut === 400 && r.corps.errors?.firstname === 'Le prénom est trop long (maximum 100 caractères).', JSON.stringify(r.corps));

        r = await envoyer({ name: '\''.repeat(100) });
        verifier('nom de 100 apostrophes : accepté (compté avant échappement HTML)', r.statut === 200, JSON.stringify(r.corps));

        // E-mail
        r = await envoyer({ email: 'pas-une-adresse' });
        verifier('e-mail invalide : message commun avec le navigateur', r.statut === 400 && r.corps.errors?.email === 'L’adresse e-mail n’est pas valide.', JSON.stringify(r.corps));

        if (complete) {
            // Sauts de ligne : le navigateur envoie \r\n (2 caractères) mais en compte 1
            r = await envoyer({ message: Array(2500).fill('a').join('\r\n') });
            verifier('message de 2500 lignes (4999 caractères comptés comme le navigateur) : accepté', r.statut === 200, JSON.stringify(r.corps));

            r = await envoyer({ message: Array(2501).fill('a').join('\r\n') });
            verifier('message de 2501 lignes (5001 caractères) : refusé', r.statut === 400 && r.corps.errors?.message === MSG_MAX, JSON.stringify(r.corps));

            r = await envoyer({ name: 'é'.repeat(100), firstname: 'é'.repeat(100) });
            verifier('nom et prénom de 100 caractères : acceptés', r.statut === 200, JSON.stringify(r.corps));

            r = await envoyer({ email: '' });
            verifier('e-mail vide : « L’adresse e-mail est obligatoire. »', r.statut === 400 && r.corps.errors?.email === 'L’adresse e-mail est obligatoire.', JSON.stringify(r.corps));

            // Un champ envoyé sous forme de tableau : 400 en JSON, jamais de page d'erreur PHP ni de chemin de fichier
            for (const champ of ['name', 'firstname', 'email', 'message', 'website']) {
                r = await envoyer({ [champ]: null, [`${champ}[]`]: 'x' });
                verifier(`${champ}[] : 400 « Les données envoyées ne sont pas valides. » en JSON`,
                    r.statut === 400 && r.corps.success === false && r.corps.error === MSG_DONNEES && !r.corps.brut, JSON.stringify(r.corps));
            }
            r = await envoyer({ csrf_token: null, 'csrf_token[]': 'x' }, { jeton: false });
            verifier('csrf_token[] : 403 « Ta session a expiré… » en JSON', r.statut === 403 && r.corps.error === MSG_SESSION, JSON.stringify(r.corps));

            // Messages en tutoiement
            r = await envoyer({}, { jeton: false });
            verifier('sans jeton : 403 « Ta session a expiré… »', r.statut === 403 && r.corps.error === MSG_SESSION, JSON.stringify(r.corps));
        }
    } finally {
        try { process.kill(-serveur.pid); } catch { /* déjà arrêté */ }
        rmSync(dossier, { recursive: true, force: true });
    }
}

// Second envoi dans la même session : 429 après 30 secondes d'attente (un seul succès, session à part)
async function delaiEntreEnvois() {
    console.log('\nDélai entre deux envois');
    const dossier = mkdtempSync(join(tmpdir(), 'proxygirls-contact-'));
    const serveur = spawn('php', ['-d', 'sendmail_path=/usr/bin/true', '-S', `localhost:${PORT}`], {
        env: { ...process.env, PROXYGIRLS_LOGS_DIR: dossier },
        stdio: 'ignore',
        detached: true,
    });
    try {
        for (let i = 0; ; i++) {
            try { if ((await fetch(`${BASE}/`)).ok) break; } catch { /* pas prêt */ }
            if (i > 50) throw new Error('Le serveur PHP ne répond pas');
            await new Promise(r => setTimeout(r, 100));
        }
        const premier = await envoyer({});
        const second = await envoyer({}, { cookie: premier.cookie });
        verifier('second envoi immédiat : 429 « Attends quelques instants… »',
            premier.statut === 200 && second.statut === 429 && second.corps.error === MSG_ATTENTE, JSON.stringify(second.corps));
    } finally {
        try { process.kill(-serveur.pid); } catch { /* déjà arrêté */ }
        rmSync(dossier, { recursive: true, force: true });
    }
}

try {
    // La seconde passe n'a de sens que si mb_strlen est vraiment indisponible
    const sonde = spawnSync('php', ['-d', 'disable_functions=mb_strlen', '-r', 'exit(function_exists("mb_strlen") ? 1 : 0);']);
    verifier('repli : -d disable_functions=mb_strlen rend mb_strlen indisponible', sonde.status === 0);
    await passe('Avec mbstring', [], true);
    await passe('Sans mb_strlen (repli preg_match_all)', ['-d', 'disable_functions=mb_strlen'], false);
    await delaiEntreEnvois();
} catch (e) {
    verifier('exécution des tests', false, e.message);
}
console.log(echecs ? `\n${echecs} contrôle(s) en échec` : '\nTous les contrôles sont réussis');
process.exit(echecs ? 1 : 0);
