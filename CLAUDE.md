# ProxyGirl’s

Site statique de l’association (Perpignan) : HTML, CSS et JavaScript vanilla, formulaire en PHP. Textes en français, apostrophe typographique ’. Ne pas inventer de faits sur l’association, les événements ou les biographies : s’en tenir aux pages existantes ou à ce que la personne a fourni.

`PLAN.md` liste le travail restant. Ne le passer à « fait » qu’une fois le changement présent dans les fichiers.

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
npm run validate    # html-validate ; l’alerte no-inline-style des mentions légales est attendue
PHP_CLI_SERVER_WORKERS=4 php -d sendmail_path=/usr/bin/true -S localhost:8000
```

## Édition

- Accessibilité déjà en place : `lang="fr"`, lien d’évitement, `type` sur chaque bouton, nom accessible égal au texte visible, `prefers-reduced-motion` et `prefers-color-scheme`. Ne pas ajouter un `aria-label` qui répète ou contredit le texte visible.
- Une classe ajoutée seulement en JavaScript sur un portrait ou les mentions légales doit figurer dans la safelist de `postcss.config.js`, sinon PurgeCSS la retire de `style.min.css`. Le CSS d’accueil n’est pas purgé.
- `forms.js` est importé par `home.js` et par `main.js`. Une modification concerne les deux pages : relancer le build.

## Skills

Dans `.claude/skills/` (lien `.cursor/skills` pour Cursor) :

- `assets-css-js` — CSS, JS, images, polices, build
- `portrait` — page biographique et femme du mois
- `formulaire-contact` — formulaire, CSRF, test local
