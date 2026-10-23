# Plan d'action unique — ProxyGirl's

**Date :** 21 octobre 2026 · **Sources fusionnées :** [AUDIT.md](AUDIT.md) (technique, accessibilité, sécurité, RGPD…) et [AUDIT-SEO-IA.md](AUDIT-SEO-IA.md) (SEO, SEO local, données structurées, visibilité IA).
**Règle suivie :** aucun fichier de code n'a été modifié pour écrire ce plan. Seule exception, un correctif de texte dans AUDIT-SEO-IA.md (voir « Corrections apportées aux audits »).
**Écrit pour :** les bénévoles de l'association. Les termes techniques sont expliqués dans le lexique de chaque audit.

## Comment lire ce plan

**Identifiants.** Les deux audits utilisent des identifiants qui se **chevauchent** avec des sens différents (par exemple C1 = « balise `</div>` en trop » dans AUDIT.md, mais « title de l'accueil » dans AUDIT-SEO-IA.md). Chaque identifiant d'origine est donc préfixé :
- **A·** = AUDIT.md (ex. `A·R1`) ;
- **B·** = AUDIT-SEO-IA.md (ex. `B·L2`).

Chaque action du plan a **un identifiant unique** (`1.1`, `2.3`…) et cite les identifiants d'origine. Quand les deux audits décrivent le même problème, ils sont regroupés sous un seul numéro (colonne « Origine », signe `=`).

**Statuts**
- ✅ **Fait** : présent dans la branche `refonte-charte`. Les commits `ed4cf88` (refonte, audits, plan, formulaire) et `b864585` (suppression d'un ancien rapport Lighthouse) sont sur GitHub ; les corrections faites depuis sont dans le dossier de travail tant qu'elles ne sont pas commitées. **Rien n'est encore publié** : le site en ligne est toujours l'ancienne version, et `main` n'a pas été modifiée.
- 🟡 **Partiel** : commencé, reste à finir.
- ⬜ **À faire.**
- ❓ **Bloqué** : il manque une information ou une décision du bureau (voir la liste finale).

Effort : **S** (< 1 h), **M** (demi-journée), **L** (plusieurs jours). Priorité : **P1** à faire en premier, **P2** ensuite, **P3** quand possible.

### Ce qui est déjà fait sur la branche (vérifié dans les fichiers le 21/10/2026)

| Action | Origine | Preuve |
|---|---|---|
| Balise `</div>` en trop supprimée | A·C1 | `index.html` : 48 `<div>` ouvertes, 48 fermées |
| `aria-label` du bouton d'envoi retiré (nom accessible = texte visible) | A·A2 | plus d'`aria-label="Envoyer…"` dans `index.html` |
| Messages d'erreur du formulaire : `role="alert"` seul, plus de `aria-live` contradictoire | A·A5 | `forms.js` (diff : les `setAttribute('aria-live', …)` sont supprimés) |
| Tous les `<button>` ont un `type` ; `role="main"` redondant retiré | A·A8 | `index.html`, 12 articles, `mentions-legales.html` |
| Bouton d'envoi passé de `<input type="submit">` à `<button>` (script adapté) | A·§5.6 | `forms.js` (diff) |
| Liens HelloAsso annoncent « nouvelle fenêtre » | A·A4 (partiel) | `index.html:249,254` ; **réseaux sociaux : encore à faire** (voir 1.17) |
| Données des 12 portraits sorties du carrousel vers un fichier de données | A·C6 (partiel) | `assets/js/modules/femmes-data.js` (voir 3.4) |
| Génération de `home.min.css`, `home.min.js` et `main.min.js` (esbuild) ; pages HTML pointées dessus ; fichiers construits versionnés | A·P3, A·P9 | `build.sh`, `.gitignore`, `index.html` (voir 1.6) |
| Police JetBrains Mono (31 Ko, `woff2`) ajoutée pour le terminal | — | `_fonts.css`, `assets/fonts/JetBrainsMono.woff2` |
| Ancien rapport Lighthouse `proxygirls.fr-20251124T130009.json` supprimé du suivi | A·§1 | `git status` : `D` |
| Erreurs du serveur (400, 403, 429) affichées sous le champ ou en clair ; message de 10 à 5000 caractères vérifié dans le navigateur comme sur le serveur ; e-mail vérifié de façon permissive (le serveur décide) | Test local | `forms.js`, `index.html` (`minlength`, `maxlength`) ; 24 contrôles automatisés réussis |
| Métadonnées : faute « dans le tech » corrigée, `name="twitter:…"` sur les 13 pages, titles et descriptions de l'accueil, des mentions légales et des 12 portraits raccourcis ou réécrits | A·S1, A·S2, B·C1, B·C2 | `index.html`, `legal/mentions-legales.html`, `articles/*.html` (`<head>`) |

### Corrections apportées aux audits (à connaître)

1. **`robots.txt` proposé par AUDIT-SEO-IA.md : erreur corrigée.** Voir la section « robots.txt corrigé » plus bas.
2. **Page 404 : AUDIT-SEO-IA.md avait tort (B·T6 « OK »), AUDIT.md avait raison (A·S4).** Re-testé aujourd'hui : une adresse inexistante renvoie bien le code 404 mais avec le message « *Additionally, a 404 Not Found error was encountered while trying to use an ErrorDocument* » : la page d'erreur configurée est introuvable. Voir 1.7.
3. **Notes de performance différentes entre les deux audits** : AUDIT.md mesure 56/100 mobile et un LCP de 7,8 s sur l'accueil en ligne ; mon passage dans AUDIT-SEO-IA.md donne 81/100 et 1,2 s (autres réglages de simulation réseau). **Le CLS (0,43 accueil, 1,65 article) est identique dans les deux mesures.** Retenir les chiffres les plus sévères d'AUDIT.md comme référence et re-mesurer après publication (action 1.21).
4. **Exemple de JSON-LD d'AUDIT.md (A·S6)** : il contient `"startDate": "2025-10-29"`. **L'année n'est écrite nulle part sur le site** : elle est à confirmer avant tout usage (voir 3.5).
5. **Portrait affiché par défaut** : AUDIT.md (A·P5) parlait d'Ada Lovelace ; le HTML contient désormais Barbara Liskov, « octobre 2026 ». Le problème est donc devenu : le HTML statique est figé sur octobre alors que le script choisit le portrait d'après le mois du visiteur (action 1.15).

---

## `robots.txt` corrigé

**Pourquoi l'ancienne proposition était fausse.** Un robot qui trouve **son propre groupe** (par exemple `User-agent: ClaudeBot`) applique **uniquement** ce groupe et **ignore** le groupe `*`. Dans la version proposée, les robots IA nommés avaient un groupe réduit à `Allow: /` : ils n'auraient donc pas respecté `Disallow: /*.map$` ni `Disallow: /logs/`. Comme nous autorisons tous les robots de la même façon, **un seul groupe `*` suffit** : il s'applique à tous, y compris OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, GPTBot, ClaudeBot, Bingbot, Googlebot, CCBot…

```
# robots.txt — ProxyGirl's
User-agent: *
Allow: /
Disallow: /*.map$
Disallow: /logs/

Sitemap: https://www.proxygirls.fr/sitemap.xml
```

Notes :
- Le fichier actuel avait déjà la règle `Disallow: /*.map` séparée du `User-agent` par la ligne `Sitemap` : à ranger **sous** `User-agent` comme ci-dessus (B·T4).
- `/logs/` est déjà interdit par le serveur (réponse 403 via `.htaccess`) ; la ligne `Disallow` est facultative.
- **Si le bureau décide un jour de refuser l'entraînement des IA** (décision D1 en fin de document), il faudra ajouter des groupes nommés (`GPTBot`, `ClaudeBot`, `CCBot`, `Google-Extended`, `Applebot-Extended`) contenant `Disallow: /`. Ces groupes remplacent `*` pour ces robots-là, ce qui est bien l'effet voulu (tout bloquer). Ne **jamais** créer de groupe nommé « autorisé » sans y répéter les `Disallow` du groupe `*`.
- Tester après mise en ligne : `curl https://www.proxygirls.fr/robots.txt`, puis l'outil robots.txt de Google Search Console.

---

# Lot 1 — Corrections techniques rapides

Objectif : publier une version propre, rapide et lisible par les robots. Durée estimée : 2 à 4 jours de travail réparties sur le mois 1.

| ID | Action | Origine | Statut | Effort | Prio. |
|---|---|---|---|---|---|
| **1.1** | **Publier la refonte proprement** : commiter la branche, lancer `./build.sh`, déployer **tous** les fichiers nouveaux (`home.css`/`home.min.css`, `home.js`, modules, polices) puis seulement le nouvel `index.html`. Vérifier que ces fichiers répondent 200 en ligne (aujourd'hui `home.css` et `home.js` : 404). Documenter la procédure dans le README (qui publie, par quel moyen, avec quelles commandes), car un nouveau clone du dépôt donne des pages sans style (fichiers `*.min.css` ignorés par Git). **Fait** : procédure écrite dans `DEPLOIEMENT.md` ; les 5 fichiers construits sont versionnés. **Reste** : la publication elle-même (le site en ligne est toujours l'ancienne version). | B·T1 = A·C2 | 🟡 | M | **P1** |
| **1.2** | **Ménage du dépôt** : `git add` des fichiers non suivis (`JetBrainsMono.woff2`, `licorne.ico`…), retirer `dist/` (**fait** : dossier supprimé du suivi, README renvoyant vers `DEPLOIEMENT.md`) et les `.DS_Store` du suivi Git, mettre à jour le README (mode sombre « manuel » inexistant, `home.css` non cité…). **Fait** : `JetBrainsMono.woff2` et `licorne.ico` sont suivis par Git. **Reste** (vérifié le 22/10/2026) : 2 fichiers `.DS_Store` encore suivis (`assets/.DS_Store`, `assets/img/.DS_Store`) ; le README (ligne 192) parle encore d'un « toggle manuel » du mode sombre et ne cite pas `home.css`. | B·T14, A·C3, A·C4 | 🟡 | S | P2 |
| **1.3** | **Polices** : l'Anaktoria est téléchargée deux fois (.ttf 639 Ko choisi par le CSS + .woff 276 Ko préchargé) = ~960 Ko, 58 % de la page. Mettre `woff2` en premier, retirer le `.ttf` du CSS, alléger la police (sous-ensemble latin), précharger **le même fichier** que celui du CSS. Réduit le LCP et le CLS de l'accueil. **Fait en partie (1.30, option A)** : le `.woff` (276 Ko au lieu de 639 Ko) est désormais celui que le CSS utilise, le `.ttf` n’est plus qu’un recours ; il reste la conversion en `woff2` et l’allègement, qui dépendent de la licence. | A·P1 = A·E1, A·P2 | ⬜ | S | **P1** |
| **1.4** | **Sauts de mise en page (CLS) des 12 portraits et des mentions légales** : CLS 1,65 (portrait) et 0,57 (mentions légales) contre un seuil « bon » de 0,1. Cause supposée : CSS chargé en différé (`media="print"` + `onload`) **et déclaré deux fois** (lignes 15-23 puis 56-62 de chaque portrait). Un seul bloc `<link rel="stylesheet">` normal ; réserver la place des images (`aspect-ratio`). **Fait le 22/10/2026** : bloc dupliqué retiré (`ada-lovelace.html` seulement) et `style.min.css` chargé normalement sur les 12 portraits (rendu identique, 0 pixel de différence à 1280 et 390 px). **Mais la mesure locale n’a pas bougé** (CLS portraits : 0,20 à 0,24 à 1280 px, 0,55 à 0,61 à 390 px, avant comme après) : la cause principale est ailleurs. **Cause trouvée** (mentions légales et portraits) : `.presentation` a `content-visibility: auto` (`modules/layout/_sections.css:11`) sans `contain-intrinsic-size` ; à la première image la section ne compte que 260 px, puis atteint 3 232 px, et le `<footer>` saute (0,185 à 1280 px ; 0,55 à 390 px). **Changements validés et appliqués le 22/10/2026 (non commités)** : (1) `width`/`height` 600×600 remplacés par les dimensions réelles de chaque WebP dans les 12 portraits ; (2) `content-visibility: auto` retiré de `.presentation` (`_sections.css`) puis `npm run build` ; (3) image de Fei-Fei Li corrigée (`assets/img/articles/fei.webp`) ; (4) `npm run test:navigateur` ouvre les 12 portraits et les mentions légales et vérifie `naturalWidth > 0` sur chaque image (vérifié : l’ancien chemin cassé fait échouer le test). **CLS mesuré en local, médiane de 3 passes, avant → après** (1280 / 390 px) : Ada Lovelace 0,210 → 0,025 / 0,577 → 0,060 ; Barbara Liskov 0,195 → 0,010 / 0,526 → 0,003 ; Katherine Johnson 0,236 → 0,051 / 0,540 → 0,018 ; mentions légales 0,190 → 0,005 / 0,552 → 0,029 ; Katherine Johnson réseau ralenti (400 ms, 50 Ko/s) 0,246 → 0,061 / 0,540 → 0,018 ; accueil inchangé (0,126 / 0) : il n’utilise pas `.presentation`. Captures avant / après (Ada Lovelace, Hedy Lamarr, mentions légales, 1280 et 390 px) : aucune différence visible (écart maximal de 1/255 sur un dégradé). **Reste** : Ada Lovelace à 390 px (0,060) et les portraits à 0,05 à 1280 px, non analysés ; CLS de l’accueil à 0,126 à 1280 px (0,43 en ligne), cause non cherchée ; `content-visibility: auto` encore présent sur `.femme`, `.actualites`, `.hero` et une autre section de `_sections.css` ; portraits en ellipse (1.28). | A·P8 = B·T2 = B·T3 (+ A·P2 pour l'accueil) | ✅ | M | **P1** |
| **1.5** | **Cache sans version** : le serveur disait « garde ce fichier un an » mais les fichiers gardaient le même nom : les visiteuses déjà venues gardaient l'ancien CSS/JS. **Fait** : chaque lien CSS/JS des 14 pages porte `?v=` + empreinte du contenu du fichier (8 caractères, propre à chaque fichier), mise à jour par `scripts/version.js`, lancé automatiquement par `npm run build` ; le script s'arrête avec une erreur si un lien CSS/JS n'a pas de version. `.htaccess` : `Cache-Control: no-cache` pour le HTML ; un an et `immutable` conservés pour CSS, JS, images et polices (règles testées sur un Apache local : HTML `no-cache`, assets `max-age=31536000, immutable`). Règle ajoutée au README : ne jamais remplacer une image ou une police sous le même nom, la renommer. **Reste** : contrôle en ligne avec `curl -I` après la mise en ligne (à écrire dans `DEPLOIEMENT.md`, étape 4). | A·P7 | ✅ | S | **P1** |
| **1.6** | **CSS de l'accueil en un seul fichier, et JavaScript regroupé** : `index.html` chargeait `home.css` (16 `@import` en cascade, retard ~4 s en mobile simulé) et 9 fichiers JS séparés. **Fait** : `build.sh` utilise esbuild (version épinglée) pour produire `home.min.css` (accueil, sans `@import`), `home.min.js` (accueil) et `main.min.js` (portraits et mentions légales), en plus de `style.min.css` (purgé) et `critical.min.css`. Les 13 pages pointent sur ces fichiers. Ces 5 fichiers construits sont maintenant versionnés (exceptions dans `.gitignore`) et la règle « `npm run build` avant chaque commit CSS/JS » est dans le README. Comparaison avant/après (commit `2540da2`) à 1280 et 390 px : accueil identique au pixel près ; portraits et mentions légales identiques (écarts ≤ 1/255 = bruit de rendu), aucune classe utilisée par le JS supprimée par la purge. | A·P3 ; A·P9 | ✅ | S | **P1** |
| **1.7** | **Page 404 qui fonctionne** : créer `404.html` (menu + lien vers l'accueil et les portraits) et ajouter `ErrorDocument 404 /404.html` dans `.htaccess`. **Fait le 22/10/2026** : `404.html` à la racine au style de l’accueil (`home.min.css`, licorne, en-tête et pied de page de l’accueil, `home.min.js` pour le menu mobile ; chemins absolus ; `noindex`, pas dans le sitemap) ; h1 « Oups, cette page s’est perdue en chemin. » ; liens vers l’accueil, `/#femme` et `/#contact` ; `ErrorDocument 404 /404.html` dans `.htaccess` (relu par `gardien-securite`) ; `404.html` ajouté à `pages` de `scripts/version.js` ; `/404.html` ajouté à `npm run test:navigateur` (1280 et 390 px, images, console, menu mobile) ; contrôle `curl -sI …/page-inexistante` ajouté à `DEPLOIEMENT.md`. **Reste** : le déclenchement réel de la 404 par Apache se contrôle en ligne (le serveur PHP local ne lit pas `.htaccess`). | A·S4 = B·T6 | ✅ | S | P2 |
| **1.8** | **Icônes du site** : `<link rel="icon">` manquant sur les 12 portraits et les mentions légales (`/favicon.ico` en erreur 404) ; favicon actuelle en `.webp` 1600×1600 ; `licorne.ico` (194 Ko) inutilisé. Créer `favicon.ico` + PNG 32/180/192 px et les déclarer partout. **Fait le 23/10/2026** : source = `licorne.ico` (une seule taille, 256×188, plus nette que `licorne.webp` 206×151) ; `favicon.ico` (16/32/48) à la racine, `favicon-32.png` et `icon-192.png` : licorne sur carré arrondi `--primary` (`#7995ae`), extérieur transparent ; `apple-touch-icon.png` (180 px) : carré plein `--primary` sans arrondi, marge de 10 % ; fichiers dans `assets/img/icons/` ; 4 `<link>` sur les 15 pages ; `licorne.ico` retiré (`git rm`) ; `.htaccess` inchangé ; README : `favicon.ico` seule image remplaçable sous le même nom ; `npm run test:navigateur` vérifie que les icônes répondent 200 (accueil, portrait, mentions légales, 404) et la tolérance « connu » de `/favicon.ico` est retirée. | A·S5 = B·T13 (+ A·P6) | ✅ | S | P2 |
| **1.9** | **Title, meta description et h1** : title de l'accueil sans « Perpignan » ni « association » ; descriptions trop longues (accueil 166 car., 8 portraits > 160) ; **faute « dans le tech »** (2 occurrences dans `index.html`, meta et JSON-LD) ; h1 sans nom ni ville ; `og:*`/`twitter:*` à aligner. Textes proposés : AUDIT-SEO-IA.md §4.3. Aussi : title du portrait de Mary Kenneth Keller (69 car., trop long) et description des mentions légales (62 car.). **Fait** (hors h1, laissé tel quel : le slogan reste) : titles et descriptions de l'accueil et des mentions légales réécrits ; descriptions des 7 portraits de plus de 155 caractères ramenées à 133-153 ; descriptions de Grace Hopper, Hedy Lamarr, Katherine Johnson, Joan Clarke, Barbara Liskov et Frances Allen remplacées par les textes validés par le bureau (125-152) ; titles de Joan Clarke, Shafi Goldwasser et Mary Kenneth Keller raccourcis (≤ 60) ; `og:*` et `twitter:*` alignés sur le title et la description, et description du JSON-LD `Article` alignée sur la meta description. Validateur HTML ajouté (`npm run validate`, `.htmlvalidate.json`). | B·C1 = A·S7 ; B·C2 ; B·C3 ; A·S1 | ✅ | S | **P1** |
| **1.10** | **Balises Twitter** : `property="twitter:…"` à remplacer par `name="twitter:…"` (5 balises dans `index.html`, 5 par portrait). | A·S2 | ✅ | S | P3 |
| **1.11** | **`robots.txt`** : remplacer par la version corrigée ci-dessus (un seul groupe `*`). C'est aussi la politique « tous les robots IA autorisés ». | B·T4 = B·G1 | ⬜ | S | P2 |
| **1.12** | **`sitemap.xml`** : `lastmod` figé au 23/11/2025 ; `changefreq`/`priority` (ignorés par Google). **Fait** : `scripts/version.js` (lancé par `npm run build`) met `lastmod` à jour pour chaque page (date du dernier commit de la page, ou du jour si elle a des modifications non commitées) et retire `changefreq`/`priority`. Les nouvelles pages du lot 3 : voir 3.11. | A·S8 = B·T5 | ✅ | S | P3 |
| **1.13** | **Mentions légales complètes** : adresse du siège, n° RNA/SIREN, nom de la direction de la publication, **hébergeur nommé** (au lieu de « sur demande », exigé par la LCEN). Le modèle est dans AUDIT.md §5.5 (coordonnées de l'hébergeur à vérifier sur son site). | A·R1 = B·L2 (+ B·L1 pour l'adresse) | ❓ | S | **P1** |
| **1.14** | **Liste des 12 portraits en HTML sur l'accueil** : seul « Barbara Liskov » est lié dans le HTML ; les 11 autres liens n'existent qu'après exécution de JavaScript. Ajouter une `<nav aria-label="Tous les portraits">` avec 12 liens (code : AUDIT-SEO-IA.md §4.2). **Fait le 23/10/2026** : sous le carrousel de `#femme`, `<h3 id="titre-portraits">Tous les portraits</h3>` puis `<nav aria-labelledby="titre-portraits">` avec une liste de 12 liens (hiérarchie h2 → h3 conservée), style dans `_femme.css` ; `npm run test:navigateur` vérifie dans le HTML brut, sans JavaScript, les 12 liens distincts et leur réponse 200. | A·S3 = B·T10 (= B·T8) | ✅ | S | **P1** |
| **1.15** | **Portrait du mois cohérent** : le HTML est figé sur « octobre 2026 / Barbara Liskov » alors que le script choisit d'après le mois de la visiteuse ; un robot voit toujours octobre. De plus la photo initiale est chargée même quand un autre portrait s'affiche. Deux options : (a) retirer « octobre 2026 » du HTML statique et ne mettre aucun `src` initial, (b) choisir le portrait du mois à la publication (pas dans le navigateur). Inclure A·A3 : limiter `aria-live` au nom du portrait, pas à toute la carte. | A·P5 = B·T9 (+ A·A3) | ⬜ | S | P2 |
| **1.16** | **Bouton « mettre en pause les animations »** (bandeau défilant et licorne baladeuse en mouvement permanent ; critère WCAG 2.2.2) et arrêt de la boucle JavaScript de la licorne hors écran. **Constat du 23/10/2026** (test dans le navigateur) : la licorne baladeuse passe devant le contenu au défilement, par exemple devant le titre « Tous les portraits » de `#femme` ; à traiter avec ce point. **Changement validé le 23/10/2026** : (1) bouton « Pause animations » (`aria-pressed`, texte fixe, `title`) dans l’en-tête, juste après le logo (donc après le lien d’évitement et le logo au clavier), visible sans défiler, masqué si `prefers-reduced-motion` ; au-dessus de 1180 px texte complet, en dessous icône seule (texte en masquage visuel, zone d’au moins 44 × 44 px) ; en-tête sur une seule ligne (83 px) de 390 à 1280 px, menu replié toujours à 880 px ; page 404 : pas de bouton, licorne du hero immobile (`.hero-404`) ; (2) classe `sans-animation` sur `<html>` : arrête le bandeau, le curseur et la licorne du hero ; choix gardé dans `localStorage` (`try/catch`) ; (3) `licorne.js` : boucle arrêtée en pause et quand l’onglet est caché (`visibilitychange`) ; (4) licorne baladeuse passée derrière le contenu (`z-index`), `pointer-events: none` conservé ; (5) tests navigateur : pause (bandeau, licorne, curseur), choix conservé au rechargement, clic sur un lien des portraits non bloqué ; captures avant/après à 1280 et 390 px. | A·A1 = A·E2 | ✅ | S | P2 |
| **1.17** | **Accessibilité, petits points restants** : liens LinkedIn/Instagram/Facebook en nouvel onglet à signaler « (nouvelle fenêtre) » (A·A4) ; cibles tactiles < 44 px (A·A6, suggestion) ; textes < 14 px (A·A7, suggestion) ; débordement horizontal de 7 à 29 px et licorne rognée à 1024 px (A·V1). **Fait** : erreur de console « `'/#presentation' is not a valid selector` » sur les 12 portraits et les mentions légales ; `navigation.js` ne suit plus que les liens commençant par `#` (suivi de la section active du menu), les liens `/#…` sont traités par le navigateur. | A·A4, A·A6, A·A7, A·V1 | ⬜ | S | P3 |
| **1.18** | **Images** : redimensionner les 3 plus grosses (badge Budget participatif 2007×1106 affiché à ~190 px, `barcelone.webp`, `ada.webp`), ajouter `srcset` ; **renommer** les fichiers génériques (`ImageExemple.webp`, `bp.webp`, `Slice_1.webp`, `barcelone1.webp`) — après vérification que `ImageExemple.webp` montre bien l'association. | A·P4 ; B·C7 ; B·C8 | ❓ | S | P3 |
| **1.19** | **Typographie et dates** : espaces insécables avant `? ! : ;` (20 occurrences) ; apostrophe unique (courbe `’` sur l'accueil, droite `'` ailleurs) selon la décision D2 ; « © 2024 » sur les 12 portraits et les mentions légales contre « 2026 » sur l'accueil ; **ajouter l'année aux dates** « 29 oct. », « 17 juil. » ; « Votre message » (vouvoiement) dans une page qui tutoie. | A·G2 (+ B·L5 pour l'apostrophe) ; A·R5 = B·C11 ; A·G3 ; A·G4 | ❓ | S | P3 |
| **1.20** | **Liens internes** : uniformiser en chemins absolus (`/assets/…`, `/legal/…`) ; l'accueil de la refonte utilise `./assets/…`. | B·T11 | ⬜ | S | P3 |
| **1.21** | **Vérifications avant et après publication** : tester **à la main** les 2 liens HelloAsso (réponse 403 aux robots, non vérifiables automatiquement) ; tester sur un vrai iPhone (Safari), Firefox et Edge ; re-mesurer Lighthouse (accueil et un portrait) et comparer au CLS 0,43 / 1,65 actuel. | A·§5.3, A·§5.7 | ⬜ | M | **P1** |
| **1.22** | **Erreurs du formulaire de contact** : un refus 400 du serveur s'affichait « Erreur serveur (400) » sans dire pourquoi. Corrigé dans `forms.js` : les erreurs du serveur s'affichent sous le champ concerné ; les messages 403 et 429 du serveur sont affichés tels quels. Règles du message (10 à 5000 caractères) ajoutées au navigateur : `minlength`/`maxlength` sur le champ + même validation et même texte que `contact.php`, annoncé en `role="alert"`. Vérification de l'e-mail dans le navigateur volontairement permissive (texte, `@`, un point dans le domaine, aucune espace) : sur 62 adresses comparées au serveur, aucune adresse acceptée par le serveur n'est refusée par le navigateur (l'ancienne règle refusait par exemple `marie+asso@…`) ; le serveur décide et ses refus s'affichent sous le champ. Plus d'erreur pendant la frappe : le champ n'est re-vérifié que s'il est déjà signalé. | Test local du formulaire (hors audits) | ✅ | S | P2 |
| **1.23** | **Conflit de dépendances npm** : `npm install` échouait (`Cannot read properties of null (reading 'edgesOut')`). **Cause trouvée** : défaut d'npm 10 (fourni avec Node 20) dans la résolution des dépendances « peer » optionnelles de `html-validate` ; reproduit avec ce seul paquet, corrigé dans npm 11 (testé : 11.21.1 ; 10.8.2 et 10.9.9 échouent). **Fait** : npm mis à jour (`npm install -g npm@11`), `engines.npm >= 11` ajouté, `package-lock.json` retiré du `.gitignore` et commité, `--legacy-peer-deps` retiré du README (qui explique la règle). `npm ci` vérifié sur une copie neuve. | Mise en place de `npm run validate` | ✅ | S | P3 |
| **1.24** | **Bouton d'envoi bloqué après une erreur** : après une erreur générale (réponse 500, coupure réseau), le bouton restait désactivé sur « Envoi en cours… » et la visiteuse ne pouvait pas réessayer. Corrigé dans `forms.js` : le bouton est réactivé avec son texte d'origine, la saisie est conservée. Testé avec une réponse 500 simulée puis une coupure réseau simulée : bouton utilisable, champs remplis. | Test local du formulaire (hors audits) | ✅ | S | P2 |
| **1.25** | **« Retour en haut » visible dès l'ouverture d'un portrait** : `display:none` était écrasé par `display:flex` dans la même règle de `_buttons.css`. Corrigé : le bouton est masqué au chargement et n'apparaît qu'après 100 px de défilement (`backToTop.js` vérifie aussi l'état au chargement). Testé à 1280 et 390 px. | Test local (hors audits) | ✅ | S | P3 |
| **1.26** | **Métadonnées de l'accueil** (points de l'auditeur SEO/IA) : (1) **`ContactAction`** : le bloc JSON-LD de `index.html` déclare un `potentialAction` de type `ContactAction` vers `/#contact` ; à revoir (ce type et ce `target` sont-ils valides et utiles pour `Organization` ?) ; (2) **`foundingDate`** : « 2024 » est écrit dans le JSON-LD alors que la date n'est confirmée par aucune page ni par le bureau (information 1 de la liste finale) : à retirer tant qu'elle n'est pas confirmée ; (3) **description du JSON-LD** (« Rejoignez notre communauté… ») à aligner sur la meta description de la page et sur le tutoiement du site ; (4) **`og:locale`** `fr_FR` absent de `index.html`. | Relecture `auditeur-seo-ia` (hors audits) | ⬜ | S | P2 |
| **1.27** | **Aligner au tutoiement tous les messages du formulaire** : l’accueil tutoie, mais le formulaire vouvoie encore (« Veuillez… », « Votre message », « Nous vous répondrons… ») dans `forms.js`, `contact.php`, `get_csrf_token.php` et le libellé du champ message (`index.html`). Le message de la limite 2.1a est déjà au tutoiement. Les messages de `forms.js` et de `contact.php` doivent rester identiques. | Relevé pendant 2.1a | ⬜ | S | P2 |
| **1.28** | **Portraits affichés en ellipse : les rendre ronds** (`aspect-ratio: 1/1`, `object-fit: cover`, cadrage à ajuster portrait par portrait), avec captures avant / après. Aujourd’hui `.article-image img` a `border-radius: 50%` et `height: auto` : les fichiers n’étant pas carrés (310 × 163 pour Barbara Liskov, 183 × 276 pour Hedy Lamarr…), le portrait s’affiche en ellipse. À faire avec 1.4 (réserve aussi la place de l’image). | Relevé pendant 1.4 | ⬜ | M | P2 |
| **1.29** | **Photos des portraits : provenance, droits, crédits, taille** — voir « Fortement recommandé » ci-dessus : vérifier la provenance et les droits des 12 photos, ajouter les crédits obligatoires (auteur, licence), remplacer les images trop petites. Inventaire (dimensions, provenance trouvée) : tableau ci-dessous. | Relevé pendant 1.4 | ⬜ | M | **P1** |
| **1.30** | **CLS de l’accueil à 0,126 à 1280 px** (0,43 en ligne) : identifier l’élément qui saute (`PerformanceObserver` sur `layout-shift`, avec attribution) et corriger. **Cause confirmée** (1280 px, réseau ralenti 400 ms / 50 Ko/s) : saut de 0,1256 sur `.scene` / `.surligne` à 30 662 ms, 19 ms après la fin du chargement de `Anaktoria.ttf` (30 643 ms) ; en local le CLS est de 0 (la police arrive avant le premier rendu). Le `@font-face` met le `.ttf` (639 Ko) avant le `.woff` (276 Ko), alors que `index.html` précharge le `.woff` : le `.woff` est téléchargé pour rien et la police tarde. **Changement validé (option A)** : dans `_fonts.css`, `Anaktoria.woff` en premier, `.ttf` en dernier recours ; fichiers de police inchangés ; vérifier une seule requête pour Anaktoria et aucun avertissement de préchargement inutilisé. L’option A seule ne suffit pas : CLS toujours 0,130 (1280 px) et 0,093 (390 px) en réseau lent. **Changement validé (option B)**, accueil seulement : dans `home/_tokens.css`, une police de secours `Anaktoria Secours` (`local('Georgia')` avec `size-adjust: 83,1 %`, `ascent-override: 112,1 %`, `descent-override: 41,2 %`, `line-gap-override: 0 %`, calculés à partir des métriques d’Anaktoria et de Georgia) placée entre `Anaktoria` et `Georgia` dans `--body`, avec un commentaire qui explique comment recalculer les valeurs. Les portraits et les mentions légales ne sont pas touchés. **Fait** (22/10/2026) : réseau ralenti 400 ms / 50 Ko/s, médiane de 3 passes, CLS de l’accueil **0,130 → 0,0006 à 1280 px** et **0,093 → 0,0016 à 390 px** ; captures avant / après de l’accueil (1280 et 390 px, police chargée) identiques au pixel ; `style.min.css` inchangé, captures des portraits Ada Lovelace et Hedy Lamarr identiques ; `npm run build`, `npm run validate` et `npm run test:navigateur` (35/35) passent. **Limite** : la police de secours ne sert que si Georgia est installée ; sans effet sous Android et Linux, où le saut peut rester. Si Anaktoria change (woff2, sous-ensemble), recalculer les valeurs (méthode en commentaire dans `home/_tokens.css`). | Relevé pendant 1.4 | ✅ | M | **P1** |
| **1.31** | **`content-visibility: auto` restant** sur `.femme`, `.actualites`, `.hero` et une autre section de `_sections.css` : vérifier si ces classes sont encore utilisées, et supprimer la règle ou le code mort. | Relevé pendant 1.4 | ⬜ | S | P3 |

**Inventaire des 12 photos de portraits (1.29)** — relevé le 22/10/2026. Aucun fichier n’a de métadonnées (ni EXIF, ni XMP, ni commentaire) ; aucune page, ni `femmes-data.js`, ni le README ne cite d’auteur, de licence ni de source ; toutes les images ont été ajoutées dans le même commit `966327e` (23/11/2025, « restructuration, ajout plusieurs articles »). **Provenance : inconnue pour les 12.**

| Portrait | Fichier | Dimensions | Poids | Provenance trouvée |
|---|---|---|---|---|
| Ada Lovelace | `assets/img/articles/ada.webp` | 1000 × 1000 | 148 Ko | aucune |
| Barbara Liskov | `assets/img/articles/barbara.webp` | 310 × 163 | 8 Ko | aucune |
| Fei-Fei Li | `assets/img/articles/fei.webp` | 215 × 234 | 7 Ko | aucune ; la page `fei-fei-li.html` appelait `assets/img/fei-fei.webp`, qui n’existe pas : chemin corrigé (voir 1.4) |
| Frances Allen | `assets/img/articles/frances.webp` | 300 × 168 | 9 Ko | aucune |
| Grace Hopper | `assets/img/articles/grace.webp` | 712 × 414 | 69 Ko | aucune |
| Hedy Lamarr | `assets/img/articles/hedy.webp` | 183 × 276 | 7 Ko | aucune |
| Joan Clarke | `assets/img/articles/joan.webp` | 195 × 259 | 8 Ko | aucune |
| Katherine Johnson | `assets/img/articles/katherine.webp` | 640 × 717 | 75 Ko | aucune |
| Margaret Hamilton | `assets/img/articles/margaret.webp` | 225 × 225 | 19 Ko | aucune |
| Mary Kenneth Keller | `assets/img/articles/mary.webp` | 296 × 170 | 13 Ko | aucune |
| Radia Perlman | `assets/img/articles/radia.webp` | 275 × 183 | 5 Ko | aucune |
| Shafi Goldwasser | `assets/img/articles/shafi.webp` | 249 × 203 | 12 Ko | aucune |

Images affichées jusqu’à 600 px de large : 9 sur 12 font moins de 400 px de large (seules Ada Lovelace, Grace Hopper et Katherine Johnson dépassent 600 px). Pour en remplacer une, la renommer (`barbara-2.webp`) et mettre à jour chaque référence (cache d’un an, voir `CLAUDE.md`).

---

# Lot 2 — Sécurité et formulaire

Objectif : protéger la boîte `contact@`, mettre le formulaire en conformité RGPD, durcir les en-têtes. Durée estimée : 3 à 5 jours (mois 1-2).

**Ordre en tête du lot : 2.2 (origine), 2.13 (frontière MIME), puis 2.1a (limite par IP).** Ces trois corrections touchent seulement `contact.php` et `get_csrf_token.php` : elles **peuvent être publiées indépendamment de la refonte** (envoi des deux fichiers PHP, sans toucher au reste du site).

| ID | Action | Origine | Statut | Effort | Prio. |
|---|---|---|---|---|---|
| **2.2** | **Contrôle d'origine du formulaire** : `strpos($origin, $allowed) === 0` accepte `https://www.proxygirls.fr.site-pirate.com`, et `localhost` est accepté en production. Comparer exactement le nom de domaine (`parse_url`). À corriger dans **les deux** scripts : `contact.php:28-54` et `get_csrf_token.php:5-32`. | A·X1 | ✅ | S | P2 |
| **2.13** | **Frontière MIME prévisible (`md5(time())`) dans `contact.php`** (ligne 377) : la générer avec `random_bytes` et vérifier qu'elle n'apparaît pas dans le contenu du message. | Relecture de sécurité de `contact.php` (hors audits) | ✅ | S | P2 |
| **2.1a** | **Limite d’envois par adresse IP, côté serveur** : 5 envois par heure et par adresse (IPv4 complète, IPv6 sur le préfixe /64), nouveau fichier `ratelimit.php` appelé par `contact.php`. Seule l’**empreinte** de l’adresse (HMAC-SHA256 avec un sel secret) est conservée, **1 heure**, dans `logs/ratelimit.json` (plafond de 10 000 empreintes, les plus anciennes supprimées avec une ligne dans `error_log`). Si le fichier est inutilisable, le formulaire continue d’envoyer. Le sel, s’il est vide ou plus court que prévu, est régénéré (une ligne dans `error_log`). Refus : 429, « Trop de messages ont été envoyés depuis ta connexion. Tu pourras réessayer dans N minutes, ou nous écrire directement à contact@proxygirls.fr. » (N = `Retry-After` arrondi à la minute supérieure), en-tête `Retry-After`. `logs/.htaccess` refuse tout le dossier. *Fait dans les fichiers (non commité) ; tests : `npm run test:limite` (unitaires, IPv6, plafond, sel, 12 envois simultanés sur 4 processus). **À contrôler en ligne** après envoi : voir `DEPLOIEMENT.md`. **À vérifier par la personne qui publie** : que `REMOTE_ADDR` est bien l’adresse de la visiteuse chez o2switch (étape 2 de la vérification du proxy) ; sinon toutes les visiteuses partageraient le même quota.* | A·X2 | ✅ | M | **P1** |
| **2.1b** | **Captcha respectueux** (ALTCHA auto-hébergé ou Cloudflare Turnstile) en complément de 2.1a. Décision D3 : **préférence de la responsable pour ALTCHA** (pas de service tiers, pas de traceur). Si Turnstile est finalement choisi, adapter la CSP (2.5). | A·X2 | ❓ | M | P2 |
| **2.3** | **Double échappement** des noms dans le mail (« D'Arc » arrive en `D&#039;Arc`) : échapper une seule fois, au moment d'écrire le mail HTML. | A·X3 | ⬜ | S | P3 |
| **2.4** | **Politique de confidentialité en vraie page** : responsable du traitement, finalité, base légale, données (nom, prénom, e-mail, message, **adresse IP**), durée de conservation chiffrée, destinataires, droits, **droit de réclamation auprès de la CNIL**, cookie de session technique ; mentionner HelloAsso (paiement) et les réseaux sociaux comme services tiers. L’adresse IP a été retirée du mail (2.16, `contact.php`). Mentionner aussi la limite 2.1a : empreinte **pseudonymisée** de l’adresse (donnée personnelle au sens du RGPD, le sel étant stocké à côté), dans `logs/ratelimit.json`, uniquement pour limiter les envois ; elle compte pour 1 heure et est **supprimée au plus tard au prochain envoi qui suit** (pas de purge sans envoi). Données des journaux (2.16) : **empreinte courte** de l’adresse (12 caractères, pseudonymisée, même sel que 2.1a) dans `error_log` (CSRF bloqué) et dans `logs/contact_errors.log` ; **e-mail de la visiteuse** dans `logs/contact_errors.log` en cas d’échec d’envoi, pour la recontacter. Durée de conservation retenue : **30 jours**, à confirmer par le bureau ; la suppression automatique est l’action 2.19 (tant qu’elle n’est pas faite, le fichier n’est pas purgé : ne pas annoncer 30 jours avant). | A·R2 = A·X4 ; A·R3 | ❓ | S | **P1** |
| **2.5** | **CSP durcie** : retirer `'unsafe-inline'`, ajouter `base-uri`, `form-action`, `object-src 'none'`, restreindre `img-src https:` ; la définir **à un seul endroit** (`.htaccess:13` et `contact.php:8` la dupliquent). **À faire après 1.4** : les portraits utilisent encore un `onload` inline sur le CSS, et les mentions légales avaient un attribut `style` (**retiré** : classe `mentions-legales-retour`, prérequis fait). Les `onload` inline des portraits restent à retirer (1.4) ; ils casseraient. Prévoir aussi l'outil d'audience éventuel (4.2). | A·X5 | ⬜ | S | P2 |
| **2.6** | **Petits durcissements** : retirer l'en-tête `X-Mailer` (version de PHP exposée, `contact.php:392`) et `X-XSS-Protection` (abandonné) ; supprimer le double `session_start()` (`get_csrf_token.php:55-57`). *Fait : `X-Mailer` retiré (avec l’en-tête global `Content-Transfer-Encoding`), `X-XSS-Protection` retiré de `contact.php` et `.htaccess`, double `session_start()` supprimé de `get_csrf_token.php`. Contrôle en ligne ajouté à `DEPLOIEMENT.md`.* | A·X6, A·X7 | ✅ | S | P3 |
| **2.7** | **Certificat HTTPS** (Let's Encrypt) : expire le **6 décembre 2026**. Simple vérification, **vers le 15 novembre 2026** : ouvrir le site dans un navigateur et contrôler que la date d'expiration du certificat a changé (renouvellement automatique actif chez o2switch). Rien à corriger dans le dépôt. | A·§5.4 | ⬜ | S | **P1** |
| **2.8** | **Droit à l'image** : conserver les autorisations des personnes reconnaissables sur les photos d'événements et de l'interview France Bleu. | A·R4 | ❓ | S | P2 |
| **2.9** | **Historique Git** : `node_modules/` et `.vscode/` restent dans l'historique (aucun secret trouvé). Purge facultative (décision D10). | A·X8 | ❓ | M | P3 |
| **2.10** | **Longueur du message en caractères** : `contact.php` compte des **octets** (`strlen`, `contact.php:142` et `:147`) alors que le navigateur compte des caractères ; un message accentué est compté plus long que ce que voit la visiteuse (limite de 5000 atteinte plus tôt, minimum de 10 atteint plus tôt). Utiliser `mb_strlen($message, 'UTF-8')` pour le minimum (10) et le maximum (5000). | Test local du formulaire | ⬜ | S | P2 |
| **2.11** | **Limiter la longueur du nom et du prénom à 100 caractères** : aucune limite aujourd'hui ni côté serveur ni côté navigateur. Ajouter `maxlength="100"` sur les champs `#name` et `#firstname`, la même vérification dans `forms.js` et, dans `contact.php`, un contrôle `mb_strlen(...) > 100` avec un message d'erreur par champ (« Le nom est trop long (maximum 100 caractères). »). À faire avec 2.10 et 2.3 (mêmes lignes de `contact.php`). | Test local du formulaire | ⬜ | S | P2 |
| **2.12** | **Corriger les vulnérabilités des outils de développement** : `npm audit` signale 6 vulnérabilités (3 modérées, 3 hautes : `braces`, `postcss-selector-parser`…), toutes dans des outils de build ; `npm audit --omit=dev` n'en trouve aucune et le site publié n'embarque aucune dépendance npm. Essayer `npm audit fix` **sans** `--force`, et tester `./build.sh` (ou `npm run build`) et `npm run validate` après chaque mise à jour ; ne pas accepter de mise à jour majeure sans test. | `npm audit` (étape 1.23) | ⬜ | S | P3 |
| **2.14** | **Regrouper le contrôle d’origine dans un fichier commun** inclus par `contact.php` et `get_csrf_token.php` : le même bloc est aujourd’hui copié dans les deux scripts (action 2.2). | Suite de 2.2 | ⬜ | S | P3 |
| **2.15** | **Visiteuse sans `Origin` ni `Referer`** : limite existante. Une visiteuse dont le navigateur n’envoie ni Origin ni Referer (certaines extensions de confidentialité) est refusée et ne peut pas obtenir de jeton. Étudier si le jeton CSRF et le cookie de session suffisent dans ce cas, sans affaiblir la protection. | Suite de 2.2 | ⬜ | S | P3 |
| **2.17** | **Écriture non atomique de `ratelimit.json`** (limite 2.1a). Risque accepté : si le processus s’interrompt entre la troncature et l’écriture, les quotas sont remis à zéro pendant une heure au plus. **Ne pas corriger par fichier temporaire et renommage** : le renommage remplacerait le fichier verrouillé et casserait le verrou (`flock`), d’où des envois simultanés non comptés. | Relevé pendant 2.1a | ⬜ | S | P3 |
| **2.18** | **Second compteur par préfixe IPv6 /56** (limite 2.1a). Le compteur actuel porte sur le /64 : une personne qui reçoit un /56 ou un /48 de son fournisseur peut changer de /64 et contourner la limite. | Relevé pendant 2.1a | ⬜ | S | P3 |
| **2.16** | **Retirer l’adresse IP en clair du mail envoyé à l’association** (`contact.php` : lignes « IP » des versions texte et HTML, et journaux d’erreur). La limite 2.1a n’a pas besoin de l’adresse dans le mail ; la retirer évite d’avoir à la justifier dans la politique de confidentialité. *Fait dans les fichiers (non commité) : lignes « IP » retirées des deux parties du mail ; dans `error_log` (CSRF bloqué) et dans `logs/contact_errors.log` (échec d’envoi), l’adresse est remplacée par une **empreinte courte** (12 premiers caractères du HMAC salé de la limite 2.1a, préfixe /64 en IPv6) calculée par `ratelimit_empreinte_courte()` ; si le sel est indisponible, la ligne indique « empreinte indisponible » sans bloquer l’envoi. L’e-mail de la visiteuse reste dans le journal d’échec d’envoi, pour pouvoir la recontacter si son message est perdu. Aucune adresse en clair nulle part (le MD5 sans sel de l’adresse, qui restait dans la session, est supprimé ; le contrôle de 30 secondes par session est conservé). Voir 2.4 et 2.19.* | Suite de 2.1a ; A·R3 | ✅ | S | **P1** |
| **2.19** | **Supprimer automatiquement les entrées de `logs/contact_errors.log` de plus de 30 jours** (durée à confirmer par le bureau dans 2.4). Aujourd’hui le fichier n’est jamais purgé. | Suite de 2.16 | ⬜ | S | P2 |
| **2.20** | **Le journal d’échec d’envoi doit utiliser le même dossier que la limite d’envoi** (`$ratelimit_dir`) : il écrit aujourd’hui toujours dans `__DIR__/logs/contact_errors.log` (`contact.php`), ce qui n’a d’effet qu’en test avec `PROXYGIRLS_LOGS_DIR`. | Relevé pendant 2.16 | ⬜ | S | P3 |
| **2.21** | **Lire le sel avec un verrou partagé, et ne prendre un verrou exclusif que pour le créer** (`ratelimit_sel()`, `ratelimit.php`) : chaque refus CSRF prend aujourd’hui un verrou exclusif, même pour une simple lecture. | Relevé pendant 2.16 | ⬜ | S | P3 |
| **2.22** | **En-têtes de sécurité sur les réponses d’erreur** : avec `Header set`, `.htaccess` n’envoie CSP, HSTS, etc. que sur les réponses réussies ; une 404, 403 ou 500 part sans eux. **Fait le 22/10/2026** : les six en-têtes (`Content-Security-Policy`, `Referrer-Policy`, `Permissions-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security`) passent en `Header always set`. Essai sur un Apache local avec PHP-FPM (`proxy_fcgi`) : avec `Header set`, une 404 n’a aucun en-tête et `contact.php` envoie le CSP et `X-Frame-Options` **deux fois** (celui de PHP puis celui d’Apache) ; avec `Header always set`, une 404 les reçoit et il n’y a plus de doublon (la valeur d’Apache remplace celle de PHP). Doublons possibles : `contact.php` (les six, HSTS seulement en HTTPS) et `get_csrf_token.php` (`X-Content-Type-Options`, `X-Frame-Options`) ; à confirmer en ligne, la gestion de PHP chez l’hébergeur pouvant différer (contrôle ajouté à `DEPLOIEMENT.md`). Les valeurs de `.htaccess` et de `contact.php` sont identiques. | – | ✅ | S | P2 |
| **2.23** | **Cache-Control des pages d’erreur** : la page 404 ne reçoit pas `no-cache` (`Header set` ne s’applique qu’aux réponses réussies) ; vérifier en ligne et corriger si besoin. | Relevé pendant 2.22 | ⬜ | S | P3 |

---

# Lot 3 — Nouvelles pages, contenu et données structurées

Objectif : donner à l'association de vraies pages citables par Google et par les IA. Durée estimée : 2 à 3 semaines (mois 2). **Créer ces pages directement sur la nouvelle charte** (voir 3.9).

| ID | Action | Origine | Statut | Effort | Prio. |
|---|---|---|---|---|---|
| **3.1** | **Arborescence cible** : Qui sommes-nous, Nos actions, Actualités, Femmes inspirantes, Partenaires, Nous rejoindre, FAQ, Presse. Pour chaque page : objectif, requêtes visées, title, meta description et plan des titres sont déjà rédigés dans AUDIT-SEO-IA.md §4.4-4.5 (liste de 26 requêtes cibles incluse). Aujourd'hui l'accueil est la seule page de contenu de l'association. | B·C5 | ⬜ | L | **P1** |
| **3.2** | **Une page par actualité** (BPCE-SI, Meetup Women@Webedia, Budget participatif) : aujourd'hui leur texte est dans des fenêtres `<dialog>` : lisible par les robots mais sans adresse propre, donc impossible à citer ou partager. La carte de l'accueil devient un simple lien. Cela supprime aussi les `h2/h3` cachés des fenêtres et le problème de compatibilité des anciens iPhone avec `<dialog>`. Mettre à jour le fil d'Ariane. | B·T7 = B·C4 = A·C7 (+ B·D4) | ⬜ | M | **P1** |
| **3.3** | **Page Femmes inspirantes** : hub des 12 portraits + femme du mois, avec liens en HTML pur ; maillage « Découvrez aussi » entre portraits ; bloc « pourquoi elle nous inspire » lié à l'association ; ancres de liens descriptives (« Lire le récit de la visite chez BPCE-SI » au lieu de « Lire le récit »). | B·C6 ; B·C9 ; B·C10 | ⬜ | M | P2 |
| **3.4** | **Mise à jour du contenu sans toucher au code** : fichiers de données (JSON) pour actualités et portraits, ou petit CMS. Les portraits sont déjà dans `femmes-data.js` ; reste à faire les actualités (carte + bouton + fenêtre = 3 endroits à éditer aujourd'hui). Décision D9. | A·C6 | 🟡 | M-L | P2 |
| **3.5** | **Données structurées, accueil** : remplacer le bloc `Organization` par la version enrichie `NGO` (fondatrices, `areaServed`, `sameAs` + HelloAsso/Wikidata, RNA, adresse) ; supprimer le `nonce="proxygirls"` inutile ; ajouter `WebSite`. Code prêt à coller : AUDIT-SEO-IA.md §4.6 A-B. **Ne pas publier l'exemple `Event` d'AUDIT.md tel quel** (année 2025 non vérifiée). | A·S6 = B·D1 = B·D6 ; B·D2 (+ B·L1) | ❓ | S | P2 |
| **3.6** | **Données structurées, pages dédiées** : `Event` (visite BPCE-SI, meetup Webedia, Barcelone), `NewsArticle` par actualité, `FAQPage`, `BreadcrumbList` à jour ; portraits : vraies dates `datePublished` (toutes à « 2024-01-01 » aujourd'hui) et `about: Person`. `Person` pour une femme **vivante** seulement avec son accord écrit. Tester dans le Rich Results Test et validator.schema.org. | B·D3 ; B·D4 ; B·D5 | ❓ | M | P2 |
| **3.7** | **Entité claire pour les IA** : adopter une forme officielle unique du nom et la **phrase de référence** (AUDIT-SEO-IA.md §5.3) en haut de l'accueil, dans les mentions légales, les réseaux et les annuaires ; lever l'ambiguïté avec les « serveurs proxy ». | B·G3 + B·L5 | ❓ | S | **P1** |
| **3.8** | **Contenus citables et E-E-A-T** : réécrire les phrases vagues avec les vrais chiffres (rencontres, visites, membres) ; page **FAQ** de 12 questions (rédigées dans AUDIT-SEO-IA.md §5.4, à valider) ; présentation des fondatrices ; page Presse (interview France Bleu) ; « dernière mise à jour » datée sur les actualités ; n° RNA en pied de page. | B·G4 ; B·G5 ; B·G6 | ❓ | M-L | **P1** |
| **3.9** | **Migrer les portraits et les mentions légales vers la nouvelle charte**, puis supprimer l'ancien CSS (`style.css` ~6 800 lignes, `critical.css`) et le code mort (`carousel.js`, `modals.js`). Les portraits n'ont ni le même habillage ni la licorne que l'accueil. Les nouvelles pages (3.1-3.3) doivent partir de ce modèle, pas de l'ancien. | A·G1 = A·C5 | ⬜ | L | P2 |
| **3.10** | **`llms.txt`** à la racine (modèle : AUDIT-SEO-IA.md §5.2), **une fois les pages du 3.1 en ligne** (ne lister que des URL qui répondent 200). Rappel : proposition récente, **pas un standard adopté** par les assistants. | B·G2 | ⬜ | S | P3 |
| **3.11** | **Mise à jour du sitemap** avec toutes les nouvelles pages et les vraies dates (suite de 1.12). | A·S8 / B·T5 | ⬜ | S | P2 |
| **3.12** | **Relecture factuelle des 12 portraits par le bureau**, avant publication de la nouvelle charte. Points à vérifier : (1) **GPS chez Hedy Lamarr** : retiré de l'introduction et du paragraphe « L'héritage technologique » (reformulé en « technique dont s'inspirent le Bluetooth et certaines normes Wi-Fi »), **à confirmer par le bureau** ; même correction dans la liste des portraits de l'accueil (`femmes-data.js`) ; (2) **rôle de Mary Kenneth Keller dans BASIC** : « a participé au développement » est-il exact et sourcé ? ; (3) **« premier compilateur » de Grace Hopper** : remplacé par « l'un des premiers compilateurs » dans l'introduction, le titre de section et le texte, **à confirmer par le bureau** ; même correction dans `femmes-data.js` (introduction « Pionnière de la programmation, elle a conçu l'un des premiers compilateurs… »), vérifiée dans le carrousel de l'accueil ; (4) **date d'ImageNet chez Fei-Fei Li** : projet lancé avant 2009, présenté en 2009 ; l'article et la description disent « créé en 2009 » ; (5) **dates du brevet de Hedy Lamarr** : les textes disent « en 1942 » (`articles/hedy-lamarr.html`, meta description et JSON-LD compris) ; le brevet a été **obtenu en 1942** mais la **demande a été déposée en 1941** : distinguer les deux dates et ne pas écrire « a inventé en 1942 » sans précision ; (6) **Grace Hopper : COBOL et histoire du « bug »** : « contribué au langage COBOL » / « participé au développement » (`articles/grace-hopper.html`, `femmes-data.js`) doit être sourcé et nuancé (son rôle exact dans COBOL) ; l'anecdote du « bug » (la mite trouvée dans un ordinateur) est à vérifier : le mot « bug » existait déjà en informatique/ingénierie, l'anecdote ne dit pas qu'elle l'a inventé ; (7) **superlatifs** (« première », « plus grande », « pionnière », « l'un des premiers »…) : les relever dans les 12 portraits, dans `femmes-data.js` et dans les meta descriptions, et les garder seulement s'ils sont sourcés. Profiter de la relecture pour vérifier les autres dates et chiffres des portraits. | Relecture des descriptions (1.9) | ⬜ | S | P2 |

---

# Lot 4 — Référencement externe et suivi IA

Objectif : être cité par d'autres sites, mesurer les progrès. Durée estimée : continue, mois 3 puis tous les trimestres.

| ID | Action | Origine | Statut | Effort | Prio. |
|---|---|---|---|---|---|
| **4.1** | **Google Search Console + Bing Webmaster Tools** : propriété « Domaine » `proxygirls.fr` (vérification DNS chez o2switch), envoi du sitemap, import dans Bing, IndexNow. À faire **dès le mois 1** pour avoir un état initial. | B·M1 | ❓ | S | **P1** |
| **4.2** | **Mesure d'audience sans cookie** (Plausible, Matomo configuré sans cookie ou Umami — décision D4) : indicateurs et suivi des référents `chatgpt.com`, `perplexity.ai`, `claude.ai`, `gemini.google.com`, `copilot.microsoft.com`. Mettre à jour la CSP (2.5) et les mentions légales. Le formulaire n'est pas mesuré non plus (B·M2). | B·M1, B·M2 ; A·§5.5 | ❓ | M | P3 |
| **4.3** | **Fiche officielle et annuaires** : Journal officiel des associations (n° RNA), page publique HelloAsso complétée, profils LinkedIn/Instagram/Facebook alignés (même nom, même phrase de présentation, lien vers le site ; vérifier que Facebook est bien une *Page* et non un profil), Ville de Perpignan, Région Occitanie, 42 Perpignan, annuaires associatifs. Liste complète : AUDIT-SEO-IA.md §3.3. | B·L4 = B·G7 ; B·L5 ; B·L6 | ❓ | M | P2 |
| **4.4** | **Liens entrants réalistes** (objectif : 8 à 12 liens qualifiés en 3 mois) : demander un lien à 42 Perpignan, Région Occitanie, BPCE-SI, Webedia ; communiqué à L'Indépendant et France Bleu Roussillon ; écoles et lycées ; réseaux femmes et numérique. Pas d'achat de liens. | B·§3.4 | ❓ | M | P2 |
| **4.5** | **Google Business Profile** : à ne créer **que** si l'association a une permanence à une adresse précise (décision D7) ; sinon, concentrer l'effort sur 4.3. | B·L3 | ❓ | S | P3 |
| **4.6** | **Wikidata** : créer l'élément « ProxyGirl's » quand 2 ou 3 sources indépendantes existent (Journal officiel, Région, presse). | B·§5.3 | ⬜ | S | P3 |
| **4.7** | **Test de visibilité IA trimestriel** : 15 questions × ChatGPT, Perplexity, Claude, Gemini, Google AI Overviews, tableau de suivi (AUDIT-SEO-IA.md §5.5). **Premier passage avant les modifications du lot 3** pour avoir un point de départ, puis à M+3, M+6, M+9. | B·§5.5 | ⬜ | S | P2 |

---

## Avant la première publication

Trois catégories. Le détail des gestes de mise en ligne est dans `DEPLOIEMENT.md` (section 0 pour la toute première fois).

**Bloquant** : ne pas publier sans cela.
- Validation de la refonte par le bureau (voir aussi 3.12 pour la relecture des portraits).
- Fusion de `refonte-charte` dans `main` par pull request : on ne publie jamais depuis une branche.
- Sauvegarde complète du site en ligne, puis comparaison du `.htaccess` du serveur avec celui du dépôt.
- Décider **qui publie et par quel moyen** (1.1, D11) et avoir les accès (information 22 de la liste finale).
- Vérifications à la main de **1.21** (liens HelloAsso, iPhone/Safari, Firefox, Edge).
- Femme du mois à jour **le jour de la publication** (skill `femme-du-mois`, 1.15, D12).

**Fortement recommandé** : à faire avant ou avec la première publication.
- **1.13** (mentions légales complètes) : **à lancer tout de suite auprès du bureau**, car la réponse dépend de personnes extérieures au dépôt.
- **2.2** (contrôle d'origine), **2.13** (frontière MIME) et **2.1a** (limite par IP) : corrections de sécurité, publiables indépendamment de la refonte (2.1a : suivre l’ordre d’envoi de `DEPLOIEMENT.md`).
- **1.4** (sauts de mise en page des portraits), **1.7** (page 404), **1.8** (icônes), **1.14** (liste des 12 portraits en HTML).
- **Vérifier la provenance et les droits des 12 photos de portraits** (1.29), ajouter les crédits obligatoires (auteur, licence), remplacer les images trop petites (310 × 163 pour Barbara Liskov, etc.).
- **Vérifier que les licences des polices autorisent leur usage sur le site d'une association** (Anaktoria et Amsterdam Three). Aucun fichier de licence n'est dans le dépôt ; état au 22/10/2026 :
  - **Amsterdam (Lettersiro) : usage à régulariser.** Police distribuée gratuitement pour un **usage personnel uniquement** (source : page FontSpace de la police) ; une licence commerciale est vendue sur lettersiro.com. Les métadonnées du fichier disent seulement « © Lettersiro 2017. All Rights Reserved ». Le site d'une association n'est pas un usage personnel : **décision D15** pour le bureau. Les licences “usage personnel” couvrent en général aussi la création d’images (logo compris) : transformer le logo en image ne suffit donc probablement pas. À vérifier dans les conditions de Lettersiro.
  - **Anaktoria (George Douros) : à confirmer.** Le fichier contient « Fonts in this site are free for any use » (adresse `users.teilar.gr/~g1951d/`). À confirmer sur la page de l'auteur, dont on **gardera une copie datée** (capture ou PDF, rangée avec les documents de l'association, hors du dépôt).
  - **Où Amsterdam est utilisée** (pour estimer l'effort d'un remplacement) : (a) le logo « ProxyGirl's » de l'accueil, classe `.logo` (`modules/home/_header.css`, variable `--display`, réservée au logo) ; (b) le logo de la barre de navigation des portraits et des mentions légales, classe `.nav-logo` (`modules/layout/_navigation.css` et `critical.css`) ; (c) **tous les titres `h1`** des portraits et des mentions légales (`modules/layout/_hero.css` et `critical.css`, variable `--font-display`) ; (d) la déclaration `@font-face` (`modules/base/_fonts.css`) et le préchargement dans `index.html` (ligne 52). Remplacer la police revient donc à changer une déclaration `@font-face`, deux variables et un préchargement, puis à re-vérifier visuellement les 14 pages (largeur des logos, retours à la ligne des `h1`) : effort estimé : S à M, plus `npm run build` et un contrôle avant/après.
- **1.3** (polices), seulement une fois la vérification de licence ci-dessus faite, car elle convertit et allège les fichiers.

**Après publication** : tout le reste du plan (reste du lot 1, de 2.1b et 2.3 à 2.12, lots 3 et 4), dans l'ordre ci-dessous.

---

## Ordre conseillé et dépendances

1. **Lot 1** d'abord, dans cet ordre : 1.5 (version des fichiers) → 1.3, 1.4, 1.6 → 1.1 (publication) → 1.21 (vérifications). 1.9, 1.11, 1.13, 1.14 peuvent partir avec la même publication.
2. **4.1 et le premier test de 4.7** dès le mois 1 (ils ne dépendent de rien).
3. **2.7 (certificat)** : vérification vers le 15 novembre 2026 (expiration le 6 décembre 2026).
4. **2.5 (CSP)** seulement après 1.4 (suppression des `onload` inline) ; **3.9** avant ou pendant 3.1-3.3.
5. **3.10 (`llms.txt`)** et **3.11 (sitemap)** en dernier du lot 3.

---

# Informations à demander au bureau (liste unique)

**Identité et mentions légales** (1.13, 2.4, 3.5)
1. Date exacte de création / déclaration en préfecture.
2. Numéro RNA (W66…) et, s'il existe, SIREN/SIRET.
3. Adresse du siège social, et si l'association accepte de la publier ou de ne publier que « Perpignan ».
4. Nom et fonction de la personne directrice de la publication.
5. Objet statutaire.
6. Coordonnées de l'hébergeur (o2switch d'après les en-têtes du serveur : à confirmer par le bureau et à reprendre du site de l'hébergeur).

**Personnes** (3.5, 3.8)
7. Prénoms, noms, rôles, photos et liens LinkedIn des deux fondatrices, avec leur **accord écrit** pour être nommées et balisées.
8. Accord de toute femme vivante qui serait présentée comme « femme du mois » (balisage `Person`, photo).

**Le nom et la présentation** (1.19, 3.7)
9. Explication réelle du nom « ProxyGirl's » (pour la FAQ et pour lever la confusion avec les serveurs proxy).
10. URL exactes de LinkedIn, Instagram, HelloAsso et **de la Page Facebook** (si elle existe).

**Chiffres réels** (3.8, 4.4) — aucun chiffre n'a été inventé dans les audits
11. Nombre de membres, d'étudiantes touchées, de rencontres et de visites organisées, de participantes par événement, de partenaires.

**Événements** (1.19, 3.2, 3.6)
12. **Année** de la visite BPCE-SI (29 octobre) et du meetup Webedia (17 juillet) ; année et date du déplacement à Barcelone ; lieux exacts et programmes.
13. Calendrier des prochains rendez-vous et des ateliers annoncés « en cours de dev… ».
14. Photos libres de droits et autorisations de droit à l'image des personnes visibles ; l'image `ImageExemple.webp` (« Groupe de femmes en formation ») est-elle une vraie photo de l'association ? (1.18, 2.8)

**Financement et partenaires** (3.8, 4.4)
15. Budget participatif : intitulé du projet lauréat, montant (si public), lien officiel de la Région.
16. Accord des partenaires (42 Perpignan, Région Occitanie, BPCE-SI, Webedia) pour afficher leur logo et le nom du partenariat, et personne à contacter chez chacun pour demander un lien.

**Presse** (3.8, 4.4)
17. Date et lien de l'interview **France Bleu Roussillon** (photos sur le site), ainsi que de toute autre mention presse.

**Adhésion et dons** (3.8, 2.4)
18. Montant de la cotisation, qui peut adhérer (toute femme ? étudiantes seulement ?), reçus fiscaux et déductibilité des dons (ne rien affirmer sans confirmation).
19. Confirmation, après test à la main, que les liens HelloAsso fonctionnent (1.21).

**Portraits** (3.6)
20. Critères de choix de la femme du mois, noms des auteures des textes, **dates réelles de publication** des 12 portraits (tous à « 2024-01-01 » dans le balisage, probablement inexact).

**Formulaire et RGPD** (2.1b, 2.4)
21. Durée de conservation des messages reçus (12 mois ?) et base légale choisie ; qui lit la boîte `contact@`.

**Accès techniques** (1.1, 2.7, 4.1)
22. Accès à l'hébergement o2switch (FTP et DNS) et confirmation du renouvellement automatique du certificat ; accès administrateur aux comptes LinkedIn, Instagram, Facebook et HelloAsso ; qui publie le site aujourd'hui et comment.

**Local** (4.5)
23. L'association a-t-elle une permanence ou un lieu de rencontre régulier à une adresse précise ?

---

# Décisions que le bureau doit prendre

| # | Décision | Options | Recommandation | Concerne |
|---|---|---|---|---|
| **D1** | Autoriser ou refuser l'**entraînement** des IA sur le contenu du site | Tout autoriser / bloquer GPTBot, ClaudeBot, CCBot, Google-Extended, Applebot-Extended | Tout autoriser (contenu public et promotionnel). Bloquer l'entraînement n'empêche pas les citations en direct. | 1.11 |
| **D2** | **Forme officielle du nom** | « ProxyGirl's » avec apostrophe droite ou courbe ; « ProxyGirls » pour les adresses web | « ProxyGirl's » partout dans les textes, une seule apostrophe | 1.19, 3.7, 4.3 |
| **D3** | **Anti-spam du formulaire** | Limite par IP seule / Cloudflare Turnstile (service tiers) / ALTCHA (auto-hébergé) | ALTCHA ou Turnstile + limite par IP. **Préférence de la responsable : ALTCHA.** La limite par IP est faite (2.1a), reste le captcha (2.1b) | 2.1 |
| **D4** | **Mesure d'audience** | Aucune / Plausible / Matomo sans cookie / Umami | Un outil sans cookie, pour rester cohérent avec « pas de traceur » | 4.2 |
| **D5** | Publier l'**adresse du siège** ? | Adresse complète / ville seulement | À décider selon la confidentialité des locaux ; les mentions légales exigent l'adresse du siège | 1.13, 3.5 |
| **D6** | Publier les **noms des fondatrices** ? | Oui avec accord / non | Oui : c'est un fort signal de confiance | 3.5, 3.8 |
| **D7** | **Fiche Google Business Profile** | Créer / ne pas créer | Seulement si permanence à une adresse précise | 4.5 |
| **D8** | **URL des portraits** | Garder `/articles/…` / passer à `/femmes-inspirantes/…` (avec redirections 301) | Garder `/articles/` tant que rien ne l'impose | 3.1-3.3 |
| **D9** | **Mise à jour du contenu** par les bénévoles | Fichiers JSON / générateur de site statique / petit CMS | JSON d'abord (effort moyen) | 3.4 |
| **D10** | **Purger l'historique Git** (`node_modules`, `.vscode`) | Oui / non | Non, sauf contrainte de poids du dépôt | 2.9 |
| **D11** | **Déploiement** | Manuel par FTP documenté / automatique (GitHub Actions) | Documenter d'abord, automatiser ensuite | 1.1 |
| **D12** | **Femme du mois** | Rotation automatique selon le mois / portrait choisi à la main à chaque publication | Choix à la publication (cohérent pour les robots) | 1.15 |
| **D13** | **Wikidata** | Créer l'élément quand les sources existent / ne pas créer | Créer au mois 3 | 4.6 |
| **D14** | **Tutoiement ou vouvoiement** sur le site | Tu partout / vous partout | Tu partout (ton de la page) | 1.19 |
| **D15** | **Police Amsterdam (Lettersiro)** : usage non personnel interdit en l'état | Acheter une licence web (lettersiro.com) / demander à l'auteur une autorisation écrite gratuite pour un usage associatif / remplacer par une police manuscrite sous licence libre (SIL Open Font License), auto-hébergée | À décider selon le budget et le délai : l'autorisation écrite gratuite si elle est obtenue, sinon le remplacement. Dans tous les cas, garder la licence ou l'autorisation par écrit. | Polices (avant 1.3) |

---

*Les audits d'origine restent inchangés, sauf la proposition de `robots.txt` et la ligne « page 404 » d'AUDIT-SEO-IA.md, corrigées pour ne pas laisser d'erreur dans le dépôt.*
