---
name: assets-css-js
description: >-
  Met à jour le CSS et le JavaScript de ProxyGirl’s, puis lance le build.
  À utiliser dès qu’on modifie assets/css, assets/js, une classe ajoutée en
  JavaScript, une police, une image servie longtemps, ou les fichiers minifiés.
---

# CSS et JavaScript

Deux chaînes indépendantes. Une règle ajoutée dans la mauvaise n’apparaît pas sur la page.

| Page | Entrée CSS | Entrée JS | Build |
|---|---|---|---|
| Accueil | `assets/css/home.css` (importe `modules/home/`) | `assets/js/home.js` | esbuild → `home.min.css`, `home.min.js`. Pas de PurgeCSS. |
| Portraits, mentions légales | `assets/css/style.css` | `assets/js/main.js` | PostCSS → `style.min.css`. esbuild → `main.min.js`. |
| Au-dessus de la ligne de flottaison des portraits | `assets/css/critical.css` | — | esbuild → `critical.min.css`. Le garder court. |

`home.js` et `main.js` n’ont pas les mêmes modules (`terminal.js`, `femme-du-mois.js`, `dialogs.js` d’un côté ; `navigation.js`, `carousel.js`, `animations.js` de l’autre). `forms.js` et `utils.js` sont partagés. Vérifier les deux pages avant de déplacer un module.

## Après chaque changement de source

1. Ne pas éditer les `*.min.css` ni `*.min.js`.
2. Lancer `npm run build` (npm 11 ou plus). Il réécrit les `?v=` des pages HTML et les `lastmod` de `sitemap.xml`.
3. Un nouveau lien CSS ou JS local s’écrit `href="….css?v=00000000"` ou `src="….js?v=00000000"`. Sans `?v=`, le build s’arrête.
4. Commiter les cinq fichiers construits avec les sources : `style.min.css`, `home.min.css`, `critical.min.css`, `home.min.js`, `main.min.js`.

## PurgeCSS

Seul `style.min.css` est purgé, d’après `index.html`, `articles/`, `legal/` et `assets/js/main.js` + `assets/js/modules/*.js` (`postcss.config.js`). Le contenu de `home.js` n’est pas lu : une classe utilisée seulement sur l’accueil et déclarée dans `style.css` peut disparaître, et l’inverse aussi.

Une classe posée uniquement par `classList` ou un template literal, et absente du HTML, doit être ajoutée à `safelist.standard` ou `safelist.deep`.

## Images et polices

Le `.htaccess` les garde un an, sans `?v=`. Remplacer un fichier en le renommant (`photo.webp` → `photo-2.webp`) et en mettant à jour chaque `src`, `url()` et préchargement. Précharger le même fichier que celui déclaré dans le CSS.
