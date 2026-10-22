// Envois simultanés vers contact.php : npm run test:limite
// Serveur PHP local à 4 processus (concurrence réelle), dossier de stockage jetable.
// 12 visiteuses (une session chacune) postent en même temps depuis la même adresse :
// exactement 5 envois doivent passer, les 7 autres recevoir un 429.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = process.env.PORT_LIMITE || '8766';
const BASE = `http://localhost:${PORT}`;
const dossier = mkdtempSync(join(tmpdir(), 'proxygirls-limite-'));
const serveur = spawn('php', ['-d', 'sendmail_path=/usr/bin/true', '-S', `localhost:${PORT}`], {
    env: { ...process.env, PHP_CLI_SERVER_WORKERS: '4', PROXYGIRLS_LOGS_DIR: dossier },
    stdio: 'ignore',
    detached: true,
});

function arreter() {
    try { process.kill(-serveur.pid); } catch { /* déjà arrêté */ }
    rmSync(dossier, { recursive: true, force: true });
}

async function attendre() {
    for (let i = 0; i < 50; i++) {
        try { if ((await fetch(`${BASE}/`)).ok) return; } catch { /* pas prêt */ }
        await new Promise(r => setTimeout(r, 100));
    }
    throw new Error('Le serveur PHP ne répond pas');
}

async function envoyer(i) {
    const entetes = { Origin: BASE };
    const rep = await fetch(`${BASE}/get_csrf_token.php`, { headers: entetes });
    const cookie = (rep.headers.get('set-cookie') || '').split(';')[0];
    const { csrf_token } = await rep.json();
    const corps = new URLSearchParams({
        csrf_token, name: 'Test', firstname: `Visiteuse${i}`, email: `test${i}@example.org`,
        message: 'Message de test de la limite par adresse.',
    });
    const r = await fetch(`${BASE}/contact.php`, { method: 'POST', headers: { ...entetes, Cookie: cookie }, body: corps });
    return { statut: r.status, corps: await r.json(), retry: r.headers.get('retry-after') };
}

let code = 1;
try {
    await attendre();
    const reponses = await Promise.all(Array.from({ length: 12 }, (_, i) => envoyer(i)));
    const ok = reponses.filter(r => r.statut === 200).length;
    const refus = reponses.filter(r => r.statut === 429);
    const fichier = JSON.parse(readFileSync(join(dossier, 'ratelimit.json'), 'utf8'));
    const empreintes = Object.keys(fichier);
    const verifs = [
        ['exactement 5 envois acceptés', ok === 5],
        ['les 7 autres reçoivent un 429', refus.length === 7],
        ['message de refus en tutoiement', refus.every(r => /ta connexion/.test(r.corps.error))],
        ['message de refus : délai en minutes = Retry-After arrondi au-dessus', refus.every(r => {
            const m = r.corps.error.match(/réessayer dans (\d+) (minutes?),/);
            const minutes = Math.ceil(Number(r.retry) / 60);
            return m && Number(m[1]) === minutes && m[2] === (minutes > 1 ? 'minutes' : 'minute');
        })],
        ['message de refus : adresse de contact', refus.every(r => /contact@proxygirls\.fr\.$/.test(r.corps.error))],
        ['en-tête Retry-After renseigné', refus.every(r => Number(r.retry) > 0 && Number(r.retry) <= 3600)],
        ['une seule empreinte, 5 envois enregistrés', empreintes.length === 1 && fichier[empreintes[0]].length === 5],
        ['aucune adresse en clair dans ratelimit.json', !/127\.0\.0\.1|::1/.test(JSON.stringify(fichier))],
    ];
    for (const [nom, bon] of verifs) console.log(`${bon ? '✅' : '❌'} ${nom}`);
    console.log(`(${ok} acceptés, ${refus.length} refusés sur ${reponses.length})`);
    code = verifs.every(([, bon]) => bon) ? 0 : 1;
} catch (e) {
    console.error(e.message);
} finally {
    arreter();
}
process.exit(code);
