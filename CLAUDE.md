# ProxyGirl’s

Site statique de l’association (Perpignan) : HTML, CSS et JavaScript vanilla, formulaire en PHP. Textes en français, apostrophe typographique ’. Ne pas inventer de faits sur l’association, les événements ou les biographies : s’en tenir aux pages existantes ou à ce que la personne a fourni.

Branche de travail : `refonte-charte` (`main` n’est pas touchée). `PLAN.md` liste le travail restant : ne le passer à « fait » qu’une fois le changement présent dans les fichiers, et le mettre à jour à chaque action terminée. Mise en ligne : `DEPLOIEMENT.md`.

## Deux chaînes

| Pages | HTML | CSS source → construit | JS source → construit |
|---|---|---|---|
| Accueil | `index.html` | `assets/css/home.css` → `home.min.css` (esbuild, **sans** PurgeCSS) | `assets/js/home.js` → `home.min.js` |
| Portraits et mentions légales | `articles/*.html`, `legal/` | `assets/css/style.css` → `style.min.css` (PostCSS, PurgeCSS, cssnano) | `assets/js/main.js` → `main.min.js` |

`assets/css/critical.css` → `critical.min.css` est le CSS au-dessus de la ligne de flottaison des portraits et des mentions légales. L’accueil ne le charge pas.

Ne pas éditer les `*.min.css` et `*.min.js`. Après une modification de CSS ou de JS : `npm run build`, puis committer les cinq fichiers construits avec les sources. Le HTML du dépôt pointe dessus ; il n’y a pas de build sur le serveur. `dist/` n’est pas ce qui est publié.

`npm run build` enchaîne `build.sh` et `scripts/version.js`. Ce script réécrit les `?v=` (8 caractères du SHA-256) et les `lastmod` de `sitemap.xml`. Un `<link>` ou `<script>` local vers un `.css` ou `.js` sans `?v=` fait échouer le build : écrire `?v=00000000`, le build met la bonne valeur. Toute page `.html` ajoutée dans `articles/` ou `legal/` entre seule dans le sitemap.

## Cache

`.htaccess` : le HTML n’est pas mis en cache ; CSS, JS, images et polices le sont un an. Les images et les polices n’ont pas de `?v=`. Pour en remplacer une, la renommer (`ada.webp` → `ada-2.webp`) et mettre à jour chaque référence. Sous le même nom, les visiteuses déjà venues gardent l’ancienne version.

## Commandes

Node 20 ou plus, **npm 11 ou plus** (`engines` de `package.json`). `npm install` échoue avec npm 10.

```bash
npm run build
npm run validate    # html-validate
npm run test:navigateur   # Chrome headless + serveur PHP local (Chrome installé)
npm run test:limite   # limite d’envois par adresse (ratelimit.php, contact.php) ; PHP installé
npm run test:contact  # validation de contact.php (longueurs, messages, repli sans mbstring) ; PHP installé
PHP_CLI_SERVER_WORKERS=4 php -d sendmail_path=/usr/bin/true -S localhost:8000
```

## Édition

- Accessibilité déjà en place : `lang="fr"`, lien d’évitement, `type` sur chaque bouton, nom accessible égal au texte visible, `prefers-reduced-motion` et `prefers-color-scheme`. Ne pas ajouter un `aria-label` qui répète ou contredit le texte visible.
- Une classe ajoutée seulement en JavaScript sur un portrait ou les mentions légales doit figurer dans la safelist de `postcss.config.js`, sinon PurgeCSS la retire de `style.min.css`. Le CSS d’accueil n’est pas purgé.
- `forms.js` est importé par `home.js` et par `main.js`. Une modification concerne les deux pages : relancer le build.

## Méthode de travail

- Une correction à la fois. Ce qui sort du périmètre demandé est signalé, pas corrigé.
- Toujours montrer le diff et attendre la validation avant de commiter. Jamais de commit ni de push sans accord explicite.
- Messages de commit en français, à l’impératif présent (« Corrige… », « Ajoute… »). Ajouter les fichiers par leur nom, pas `git add -A`.
- Avant tout commit touchant CSS ou JS : `npm run build`, puis `npm run validate`.

## Contenu

- Français, typographie française : apostrophe ’, espace insécable avant `;` `:` `!` `?`. Tutoiement dans les textes de l’accueil. Pas de « on » : l’association s’exprime en « nous », la visiteuse est tutoyée. Apostrophe droite uniquement dans le `name` du JSON-LD.
- Ne jamais inventer de fait, de date, de chiffre ni de partenaire. Les faits historiques des portraits sont à vérifier (PLAN 3.12).

## Sécurité et fichiers

- Ne jamais assouplir `contact.php`, `get_csrf_token.php` ni `.htaccess` pour faire passer un test.
- Ne jamais remplacer une image ou une police sous le même nom (voir Cache). Aucun mot de passe ni identifiant FTP dans le dépôt.

## Skills

Dans `.claude/skills/` (lien `.cursor/skills` pour Cursor) :

- `assets-css-js` — CSS, JS, images, polices, build
- `portrait` — page biographique et données des portraits
- `formulaire-contact` — formulaire, CSRF, test local
- `correction` (`/correction`) — prend une action du plan et déroule la méthode ; seulement sur appel
- `verifier` — build, validation, tests dans le navigateur, rapport en tableau
- `mise-en-ligne` (`/mise-en-ligne`) — checklist de `DEPLOIEMENT.md` et `curl -I` ; n’envoie jamais de fichier
- `femme-du-mois` — portrait écrit en dur dans `index.html` pour un mois donné
- `actualite` (`/actualite`) — carte, bouton et fenêtre d’une actualité ; seulement sur appel
- `redaction-proxygirls` — charte éditoriale, chargée à l’écriture de textes

## Agents

Dans `.claude/agents/`, en lecture seule : ils rendent un rapport, la session principale corrige. Usage : `README.md`, « Agents et skills ».

- `relecteur-accessibilite` — RGAA 4.1 / WCAG 2.2 AA
- `verificateur-faits` — affirmations douteuses des portraits et actualités
- `gardien-securite` — à appeler dès qu’on touche `contact.php`, `get_csrf_token.php`, `.htaccess` ou `forms.js`
- `auditeur-seo-ia` — métadonnées, JSON-LD, sitemap, robots.txt, llms.txt
