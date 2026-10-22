#!/usr/bin/env node
/*
 * Versionne les fichiers CSS et JS dans les pages HTML et met à jour le sitemap.
 *
 * - Chaque lien CSS/JS local reçoit ?v=<8 premiers caractères du SHA-256 du fichier>.
 *   Le contenu change => la version change => les navigateurs re-téléchargent le fichier.
 * - Un lien CSS/JS sans ?v= arrête le script avec une erreur (sauf avec --init, qui l'ajoute).
 * - lastmod du sitemap : date du dernier commit de la page, ou aujourd'hui si elle a des
 *   modifications non commitées. changefreq et priority sont retirés (ignorés par Google).
 *
 * Usage : node scripts/version.js [--init]
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const INIT = process.argv.includes('--init');
const SITE = 'https://www.proxygirls.fr/';

const pages = ['index.html', '404.html']
    .concat(['articles', 'legal'].flatMap((dir) =>
        fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith('.html')).map((f) => `${dir}/${f}`)));

const hashCache = new Map();
function hashOf(file) {
    if (!hashCache.has(file)) {
        hashCache.set(file, crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 8));
    }
    return hashCache.get(file);
}

const errors = [];
// <link ... href="x.css"> et <script ... src="x.js"> locaux (les URL http(s):// et // sont ignorées)
const TAG = /<(link|script)\b[^>]*>/gi;
const ATTR = /\b(href|src)="([^"]*)"/i;

for (const page of pages) {
    const pageFile = path.join(ROOT, page);
    const html = fs.readFileSync(pageFile, 'utf8');
    const out = html.replace(TAG, (tag, name) => {
        const m = tag.match(ATTR);
        if (!m || (name.toLowerCase() === 'link' && m[1] !== 'href') || (name.toLowerCase() === 'script' && m[1] !== 'src')) return tag;
        const [url, query = ''] = m[2].split('?');
        if (!/\.(css|js)$/.test(url) || /^(https?:)?\/\//.test(url)) return tag;

        const hasVersion = /^v=[0-9a-f]{8}$/.test(query);
        if (!hasVersion && !INIT) {
            errors.push(`${page} : lien sans version → ${m[2]}`);
            return tag;
        }
        const target = url.startsWith('/') ? path.join(ROOT, url) : path.resolve(path.dirname(pageFile), url);
        if (!fs.existsSync(target)) {
            errors.push(`${page} : fichier introuvable → ${m[2]}`);
            return tag;
        }
        return tag.replace(m[0], `${m[1]}="${url}?v=${hashOf(target)}"`);
    });
    if (out !== html) fs.writeFileSync(pageFile, out);
}

if (errors.length) {
    console.error('❌ Versionnage impossible :\n  ' + errors.join('\n  '));
    console.error('Ajouter ?v=00000000 au lien (ou lancer « node scripts/version.js --init »), puis relancer.');
    process.exit(1);
}

// --- sitemap ---
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
const today = new Date().toLocaleDateString('sv-SE'); // AAAA-MM-JJ, heure locale

function lastmod(page) {
    if (git('status', '--porcelain', '--', page)) return today;
    return git('log', '-1', '--format=%cs', '--', page) || today;
}

const sitemapFile = path.join(ROOT, 'sitemap.xml');
const sitemap = fs.readFileSync(sitemapFile, 'utf8')
    .replace(/\s*<(changefreq|priority)>[^<]*<\/\1>/g, '')
    .replace(/<loc>([^<]+)<\/loc>(\s*)<lastmod>[^<]*<\/lastmod>/g, (all, loc, space) => {
        const page = loc === SITE ? 'index.html' : loc.replace(SITE, '');
        if (!pages.includes(page)) {
            errors.push(`sitemap.xml : aucune page ne correspond à ${loc}`);
            return all;
        }
        return `<loc>${loc}</loc>${space}<lastmod>${lastmod(page)}</lastmod>`;
    });

if (errors.length) {
    console.error('❌ ' + errors.join('\n  '));
    process.exit(1);
}
fs.writeFileSync(sitemapFile, sitemap);
console.log(`✅ Versions et sitemap à jour (${pages.length} pages)`);
