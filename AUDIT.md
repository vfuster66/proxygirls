# Audit du site ProxyGirl's

**Date de l'audit :** 21 octobre 2026
**Site audité :** https://www.proxygirls.fr (en ligne) et le dépôt `/Users/virginie/proxygirls`
**Auteur :** audit réalisé par Claude (lecture seule : aucun fichier du projet n'a été modifié, seul ce rapport a été créé)

> **À lire d'abord : deux versions du site coexistent.**
> - **Le site en ligne** est identique au dernier commit (`f8db574`). C'est l'ancienne version.
> - **Le dossier de travail** contient la refonte (nouveau `index.html`, `home.css`, `home.js`, section « Adhérer et soutenir ») qui n'est **ni commitée ni publiée**.
> - Les mesures « en ligne » décrivent donc l'ancien site ; les mesures « local » décrivent la refonte.
> - Le fichier de proposition `index(1).html` n'existe plus : il a été intégré dans `index.html` puis supprimé à votre demande lors de l'étape précédente. La section 9 audite donc la refonte **telle qu'intégrée**.

---

## Sommaire

1. [Cartographie du projet](#1-cartographie-du-projet)
2. [Méthode et limites des outils](#2-méthode-et-limites-des-outils)
3. [Synthèse](#3-synthèse)
4. [Tableau récapitulatif des constats](#4-tableau-récapitulatif-des-constats)
5. [Détail par axe](#5-détail-par-axe)
6. [Plan d'action](#6-plan-daction)
7. [Ce qui fonctionne bien](#7-ce-qui-fonctionne-bien)
8. [Mesures brutes](#8-mesures-brutes)
9. [Audit de la refonte (comparaison avec le site actuel)](#9-audit-de-la-refonte)

**Petit lexique (les termes reviennent dans tout le rapport)**

- **WCAG / RGAA** : règles internationales (WCAG) et française (RGAA) d'accessibilité numérique. Niveau **AA** = niveau exigé en France pour les services publics, et bonne cible pour une association.
- **Lighthouse** : outil gratuit de Google qui note une page sur la performance, l'accessibilité, les bonnes pratiques et le SEO.
- **LCP** (Largest Contentful Paint) : temps avant que le plus gros élément visible s'affiche. Bon : moins de 2,5 s.
- **CLS** (Cumulative Layout Shift) : à quel point la page « saute » pendant son chargement. Bon : moins de 0,1.
- **TBT** (Total Blocking Time) : temps pendant lequel la page ne répond pas aux clics. Bon : moins de 200 ms.
- **CSP** (Content-Security-Policy) : consigne envoyée par le serveur qui dit au navigateur quels contenus il a le droit de charger. Protège contre l'injection de code malveillant.
- **HSTS** : consigne qui oblige le navigateur à toujours utiliser HTTPS.
- **RGPD** : règlement européen sur les données personnelles. **CNIL** : l'autorité française qui le fait respecter.
- **SEO** : référencement naturel (être bien placée dans Google).
- **RGESN** : référentiel français d'écoconception des services numériques.

---

## 1. Cartographie du projet

### Type de site et hébergement

- Site **vitrine statique** (HTML/CSS/JS sans framework) + 2 petits scripts **PHP** (`contact.php`, `get_csrf_token.php`) pour le formulaire.
- Hébergé chez **o2switch** (en-tête `server: o2switch-PowerBoost-v3`), serveur **Apache** (`.htaccess`), certificat **Let's Encrypt** (TLS 1.3, expire le 6 décembre 2026).
- **Aucun fichier de déploiement automatique** (pas de GitHub Actions, netlify.toml, vercel.json). Le déploiement semble manuel (transfert de fichiers).

### Pages

| Page | Fichier |
|---|---|
| Accueil | `index.html` |
| Mentions légales | `legal/mentions-legales.html` |
| 12 portraits de femmes du numérique | `articles/*.html` |
| Plan du site / robots | `sitemap.xml`, `robots.txt` |

### Dépendances

- **Aucune bibliothèque externe** (ni Bootstrap, ni jQuery) et **aucun CDN** : tout est local. C'est un très bon point (voir §7).
- Outils de build en développement uniquement : PostCSS, PurgeCSS, cssnano, autoprefixer (`package.json`), plus `csso` et `uglify-js` à installer globalement (`build.sh`).

### Poids des ressources du dépôt

| Catégorie | Poids | Détail |
|---|---|---|
| Images (`assets/img`) | 1,5 Mo | 5 fichiers de plus de 100 Ko (voir P4) |
| **Polices** (`assets/fonts`) | **1,0 Mo** | Anaktoria .ttf 639 Ko + .woff 276 Ko ; Amsterdam .ttf 97 Ko + .woff 46 Ko ; JetBrains Mono .woff2 31 Ko |
| CSS (`assets/css`) | 240 Ko | ~7 500 lignes réparties en 40 fichiers |
| JS (`assets/js`) | 100 Ko | 9 modules |
| `dist/` (copie générée) | 2,8 Mo | **suivie par Git alors qu'elle est dans `.gitignore`** |

- **Poids de la page d'accueil en ligne :** 1 647 Ko transférés, 28 requêtes (Lighthouse). Dont **964 Ko de polices (58 %)**.
- **Refonte (local) :** 1 761 Ko, 44 requêtes (dont 16 feuilles CSS).

### Autres fichiers à la racine du dépôt

- `proxygirls.fr-20251124T130009.json` (868 Ko) : c'est un **rapport Lighthouse** du 24 novembre 2025, pas du code. Il n'est pas servi en ligne (404), mais il encombre le dépôt.
- `logs/.htaccess` : dossier protégé, bien.
- Historique Git : 28 commits ; `node_modules/` et `.vscode/` ont été commités puis retirés (ils restent dans l'historique, ce qui alourdit le dépôt).

---

## 2. Méthode et limites des outils

| Outil | Résultat |
|---|---|
| **Lighthouse** (npx, Chrome headless) | OK. Lancé sur le site en ligne (mobile et ordinateur), sur un article et sur les mentions légales, et sur la refonte en local. |
| **axe-core** (moteur d'accessibilité) | `@axe-core/cli` n'a pas pu tourner (il demande un pilote Chrome à part). J'ai chargé axe-core directement dans Chrome headless : **résultat fiable uniquement pour `index.html` (refonte)**. |
| **html-validate** (validateur HTML) | OK sur l'accueil, les mentions légales, un article et l'ancien accueil. |
| **Mesures responsive** (320/375/768/1024/1440 px) | Valables pour la refonte. **Invalides pour les articles et les mentions légales** : sur une copie du dépôt, ces pages s'affichent sans style (voir C2). Pour ces pages, je m'appuie sur Lighthouse en ligne. |
| **En-têtes HTTP, redirections, 404** | Vérifiés avec `curl` sur le site en ligne. |
| **Secrets dans Git** | Recherche par motifs sur tout l'historique : rien trouvé (voir X8). |
| **Navigateurs** | Seul **Chrome** a été testé. Firefox, Safari (iOS) et Edge n'ont pas été testés : les remarques les concernant viennent de l'analyse du code. |

**Précautions de lecture**

- Les chiffres « local » viennent d'un petit serveur de test **sans compression ni cache** : ils ne sont pas comparables en valeur absolue aux chiffres « en ligne ». Seuls les ordres de grandeur et les causes comptent.
- Les liens HelloAsso renvoient une erreur 403 à `curl` (protection anti-robots) : **je n'ai pas pu vérifier qu'ils fonctionnent**, à tester à la main.
- Lighthouse en mobile simule une connexion lente : c'est volontairement sévère.

---

## 3. Synthèse

### État général

Le site est **simple, léger en dépendances, sans suivi des visiteuses et accessible sur le fond** (score Lighthouse d'accessibilité à 100 partout, aucun script externe). Les points faibles sont surtout **la performance mobile** (polices trop lourdes), **la conformité légale** (mentions légales incomplètes), **la maintenance** (déploiement fragile, cache mal configuré) et **la protection anti-spam du formulaire**.

### Notes par axe (sur 10)

| Axe | Note | Commentaire |
|---|---|---|
| 1. Accessibilité | **8** | Très bonne base. Reste : mouvements permanents sans bouton pause, quelques détails de libellés. |
| 2. Performance | **5** | Rapide sur ordinateur (97), lent sur mobile (56) à cause de ~1 Mo de polices. |
| 3. SEO | **7** | Bases saines (balises, sitemap, canonical). Manques : liens vers les 12 portraits invisibles sans JS, page 404 cassée. |
| 4. Sécurité | **6** | Bons en-têtes et formulaire protégé par jeton. Anti-spam faible, CSP trop permissive. |
| 5. RGPD / légal | **4** | Aucun traceur (excellent), mais mentions légales incomplètes (hébergeur, direction, n° d'association). |
| 6. Qualité du code | **5,5** | Code lisible et modulaire, mais déploiement non reproductible, documentation périmée, doublons. |
| 7. Responsive | **7** | Refonte correcte de 320 à 1440 px ; articles et mentions légales non vérifiables localement. |
| 8. Charte et contenu | **7** | Message clair. Typographie française et dates à soigner. |
| 9. Écoconception | **4,5** | Page de 1,6 Mo, animations permanentes, polices surdimensionnées. |

### Les 5 problèmes les plus importants

1. **Polices : ~960 Ko chargés (58 % de la page)** et un LCP mobile de **7,8 s** en ligne. La police Anaktoria est téléchargée **deux fois** (versions .ttf de 639 Ko et .woff de 276 Ko). → P1, P2.
2. **Mentions légales non conformes** : l'hébergeur n'est pas nommé, pas de directrice de publication, pas de numéro RNA/SIREN ni d'adresse du siège. → R1, R2.
3. **Cache d'un an « immutable » sur des fichiers sans numéro de version** : après une mise à jour, les visiteuses déjà venues continueront de voir l'ancien CSS/JS. Et le CSS minifié n'est pas dans le dépôt : **un nouveau clone du projet donne un site sans style**. → P7, C2.
4. **Formulaire de contact : protection anti-spam insuffisante** (limite d'envois liée à la session, pas de captcha) : n'importe quel robot peut inonder la boîte `contact@`. → X2.
5. **Mouvements permanents sans possibilité de pause** (bandeau défilant, licorne qui se promène) : non conforme au critère WCAG 2.2.2 / RGAA 13.8, et coûteux en énergie. → A1, E2.

---

## 4. Tableau récapitulatif des constats

Gravité : **Bloquant** / **Majeur** / **Mineur** / **Suggestion**. Effort : **S** (< 1 h), **M** (demi-journée), **L** (> 1 jour).
« (refonte) » = constat sur le nouveau code non encore publié.

| ID | Axe | Constat | Fichier:ligne | Gravité | Effort | Recommandation |
|---|---|---|---|---|---|---|
| A1 | Accessibilité | Bandeau défilant et licorne baladeuse en mouvement permanent, sans bouton pause (refonte) | `assets/css/modules/home/_hero.css:332-335`, `assets/js/modules/licorne.js` | Majeur | S | Ajouter un bouton « Mettre en pause les animations » |
| A2 | Accessibilité | Le nom accessible du bouton d'envoi ne contient pas son texte visible (refonte) | `index.html:378-381` | Mineur | S | Retirer l'`aria-label` |
| A3 | Accessibilité | Toute la carte « femme du mois » est une zone `aria-live` : relue en entier à chaque changement (refonte) | `index.html:187` | Mineur | S | Annoncer seulement le nom |
| A4 | Accessibilité | Liens réseaux sociaux en nouvel onglet non signalés (refonte) | `index.html:267-269` | Mineur | S | Ajouter « (nouvelle fenêtre) » en texte masqué |
| A5 | Accessibilité | Erreurs de formulaire : `role="alert"` + `aria-live="polite"` contradictoires | `index.html:306-307` (idem 327, 345, 365) | Mineur | S | Garder un seul des deux |
| A6 | Accessibilité | Petites cibles tactiles (29-31 px de haut) : lien « En savoir plus », e-mail, « Mentions légales » | `index.html:194, 265, 392` | Suggestion | S | Viser 44 px (le minimum WCAG 24 px est respecté) |
| A7 | Accessibilité | 16 textes à moins de 14 px (petites étiquettes) sur mobile | `assets/css/modules/home/*.css` | Suggestion | S | Passer à 14-15 px minimum |
| A8 | Accessibilité | Boutons sans attribut `type` (accueil, articles, mentions légales) | `index.html:75, 217, 224, 231, 398, 418, 436` ; `legal/mentions-legales.html:26` ; `articles/*.html:84, 272` | Mineur | S | Ajouter `type="button"` |
| P1 | Performance | Police Anaktoria chargée **deux fois** (.ttf 639 Ko choisi par le CSS + .woff 276 Ko préchargé) ; ~960 Ko de polices | `assets/css/modules/base/_fonts.css:7-8` ; `index.html:57-63` | **Majeur** | S | Mettre le .woff en premier, convertir en .woff2 et alléger la police |
| P2 | Performance | LCP mobile 7,8 s et CLS 0,43 en ligne (score mobile 56) | page d'accueil en ligne | **Majeur** | M | Corriger P1, précharger l'image du hero, réserver la place du titre |
| P3 | Performance | Refonte : 16 feuilles CSS chargées en cascade (`@import`), 22 chaînes de requêtes (refonte) | `assets/css/home.css:7-9` | **Majeur** | S | Utiliser le fichier fusionné `home.min.css` (déjà prévu dans `build.sh`) |
| P4 | Performance | Images plus grandes que leur affichage : badge BP 2007×1106 px affiché à ~190 px, etc. (économie 267-356 Ko) | `assets/img/partners/badge_bp.webp`, `events/barcelone.webp`, `articles/ada.webp` | Mineur | S | Redimensionner et ajouter `srcset` |
| P5 | Performance | La photo d'Ada Lovelace (144 Ko) est téléchargée à chaque visite même si une autre femme est affichée (refonte) | `index.html:189` | Mineur | S | Ne pas mettre de `src` initial |
| P6 | Performance | `licorne.ico` (194 Ko) jamais utilisé ; icône du site = `logo.webp` 1600×1600 px | `assets/img/icons/`, `index.html:47-48` | Suggestion | S | Supprimer l'.ico, créer des icônes 32 et 180 px |
| P7 | Performance | Cache d'un an + `immutable` sur des fichiers **sans version** (`style.min.css`, `main.js`…) | `.htaccess:45-71` | **Majeur** | S | Ajouter un numéro de version ou une empreinte dans les noms |
| P8 | Performance | Articles : CLS 1,65 ; mentions légales : CLS 0,57 (la page « saute » au chargement) | `articles/*.html`, `legal/mentions-legales.html` (mesure en ligne) | **Majeur** | M | Charger le CSS sans retard, réserver la place de l'image |
| P9 | Performance | 9 fichiers JS séparés (non regroupés) | `assets/js/` | Suggestion | M | Regrouper avec esbuild |
| S1 | SEO | Faute dans la description : « dans **le** tech » | `index.html:9`, `index.html:468` | Mineur | S | « dans la tech » |
| S2 | SEO | Balises Twitter en `property=` au lieu de `name=` | `index.html:30-41`, `articles/*.html` | Mineur | S | Remplacer par `name=` |
| S3 | SEO | **Aucun lien HTML vers les 12 articles sur l'accueil** : ils n'apparaissent qu'après exécution de JavaScript | `assets/js/modules/femmes-data.js` | **Majeur** | M | Ajouter une liste de portraits en HTML |
| S4 | SEO | Page 404 cassée : le serveur répond « erreur en voulant afficher la page d'erreur » | serveur (`.htaccess` sans `ErrorDocument`) | **Majeur** | S | Créer `404.html` + `ErrorDocument` |
| S5 | SEO | Pas d'icône déclarée sur articles et mentions légales → `/favicon.ico` en erreur 404 | `articles/*.html`, `legal/mentions-legales.html` | Mineur | S | Ajouter `<link rel="icon">` |
| S6 | SEO | Données structurées à enrichir (type `NGO`, `Event` pour les actualités) ; `nonce="proxygirls"` inutile | `index.html:456-490` | Suggestion | S | Voir exemple §5.3 |
| S7 | SEO | Titre de l'accueil sans « Perpignan » | `index.html:11` | Suggestion | S | Reformuler le titre |
| S8 | SEO | Sitemap : `lastmod` figé au 23/11/2025 ; `changefreq` et `priority` ignorés par Google | `sitemap.xml` | Suggestion | S | Mettre à jour à chaque déploiement |
| X1 | Sécurité | Contrôle d'origine trop souple (`strpos` : `https://www.proxygirls.fr.evil.com` passe) | `contact.php:28-54`, `get_csrf_token.php:5-30` | Mineur | S | Comparer exactement le nom de domaine |
| X2 | Sécurité | **Anti-spam faible** : limite d'envoi stockée en session (contournable), pas de captcha | `contact.php:200-215` | **Majeur** | M | Limite par adresse IP côté serveur + captcha respectueux |
| X3 | Sécurité / qualité | Double échappement HTML des noms (`D'Arc` s'affiche `D&#039;Arc` dans le mail) | `contact.php:72-79, 254, 343` | Mineur | S | Échapper une seule fois, à l'affichage |
| X4 | Sécurité / RGPD | L'adresse IP du visiteur est ajoutée au mail sans être mentionnée dans la politique de confidentialité | `contact.php:254, 343` | Mineur | S | La mentionner ou la retirer |
| X5 | Sécurité | CSP : `'unsafe-inline'` sur les scripts annule l'essentiel de la protection ; manquent `base-uri`, `form-action`, `object-src` | `.htaccess:13`, `contact.php:8` | Mineur | S | Durcir (la refonte n'a plus de script inline) |
| X6 | Sécurité | En-tête `X-Mailer` révèle la version de PHP ; `X-XSS-Protection` obsolète | `contact.php:392`, `.htaccess:18` | Suggestion | S | Retirer |
| X7 | Sécurité | `session_start()` appelé deux fois | `get_csrf_token.php:55-57` | Suggestion | S | Supprimer le `else` |
| X8 | Sécurité | Aucun secret trouvé, mais `node_modules` et `.vscode` restent dans l'historique Git | historique Git | Suggestion | M | Purger l'historique (optionnel) |
| R1 | RGPD / légal | **Mentions légales incomplètes** : hébergeur « sur demande », pas de direction de publication, pas de RNA/SIREN, pas d'adresse du siège | `legal/mentions-legales.html:59-72` | **Majeur** | S | Compléter (modèle §5.5) |
| R2 | RGPD / légal | Pas de vraie politique de confidentialité (durée précise, base légale, droit de réclamation CNIL, cookie de session, IP) | `legal/mentions-legales.html:88-110` | **Majeur** | S | Rédiger une page dédiée |
| R3 | RGPD / légal | HelloAsso (paiement) et réseaux sociaux non mentionnés comme services tiers | `legal/mentions-legales.html` | Mineur | S | Ajouter un paragraphe |
| R4 | RGPD / légal | Droit à l'image : photos de personnes (événements, France Bleu) | `assets/img/events/` | Suggestion | S | Conserver les autorisations |
| R5 | RGPD / légal | « © 2024 » sur articles et mentions légales, « 2026 » sur le nouvel accueil | `legal/mentions-legales.html:213`, `articles/*.html:267` | Mineur | S | Harmoniser |
| C1 | Qualité du code | **Balise `</div>` en trop** dans la refonte (erreur de mon intégration) | `index.html:385` | Majeur | S | Supprimer la balise |
| C2 | Qualité du code | Fichiers minifiés exclus de Git : **un nouveau clone donne des articles et mentions légales sans style** ; build dépend d'outils installés à la main | `.gitignore:9-16`, `build.sh`, `articles/*.html` | **Majeur** | M | Documenter/automatiser le build et le déploiement |
| C3 | Qualité du code | `dist/` (55 fichiers, ancien accueil) et deux `.DS_Store` suivis par Git malgré `.gitignore` | `dist/`, `assets/.DS_Store` | Mineur | S | `git rm --cached` |
| C4 | Qualité du code | README périmé : parle d'un « toggle manuel » du mode sombre qui n'existe pas, d'un CSS critique inline absent, ne cite pas `home.css` | `README.md:38-45, 108-112` | Mineur | S | Mettre à jour |
| C5 | Qualité du code | Deux systèmes CSS en parallèle (`style.css` ~6 800 lignes et `home.css`) ; `critical.css` en doublon ; code ancien (carrousel, modale) devenu inutile sur l'accueil | `assets/css/`, `assets/js/modules/carousel.js` | Mineur | L | Fusionner à terme |
| C6 | Qualité du code | Mise à jour du contenu : actualités écrites dans le HTML, portraits dans un fichier JS | `index.html:397-446`, `femmes-data.js` | Suggestion | M | Fichiers de données (voir §5.6) |
| C7 | Qualité du code | `<dialog>` absent des Safari avant 15.4 : les boutons d'actualités ne feraient rien | `assets/js/modules/dialogs.js:7` | Mineur | S | Prévoir une solution de repli |
| V1 | Responsive | La page déborde de 7 à 29 px à droite (bandeau incliné), masqué par `overflow-x: hidden` ; à 1024 px la grande licorne dépasse du hero (refonte) | `_hero.css:321-330`, `_hero.css:259-270` | Mineur | S | Vérifier visuellement et ajuster |
| V2 | Responsive | Articles et mentions légales : affichage mobile non vérifiable localement | — | Mineur | S | Test manuel sur téléphone |
| G1 | Charte et contenu | Incohérence visuelle : l'accueil refondu et les pages articles / mentions légales n'ont plus le même habillage ; pas de licorne sur les articles | `home.css` vs `style.css` | Mineur | L | Migrer ces pages vers la nouvelle charte |
| G2 | Charte et contenu | Typographie française : 20 espaces simples avant `?` `!` `:` `;` (il faut des espaces insécables) ; apostrophes droites sur articles et mentions légales | `index.html`, `legal/`, `articles/` | Mineur | S | Espaces insécables |
| G3 | Charte et contenu | Dates sans année (« 29 oct. », « 17 juil. ») | `index.html:221, 228` | Mineur | S | Ajouter l'année |
| G4 | Charte et contenu | Étiquette « Votre message » (vouvoiement) dans une page qui tutoie (« écris-nous ») | `index.html:350` | Suggestion | S | Harmoniser |
| E1 | Écoconception | Page de 1,6-1,7 Mo, dont 58 % de polices | voir P1 | **Majeur** | S | Voir P1 |
| E2 | Écoconception | Animations permanentes : bandeau, licorne (boucle JavaScript qui tourne en continu), curseur clignotant | `_hero.css`, `licorne.js:34-40` | Mineur | M | Pause + arrêt hors écran |

---

## 5. Détail par axe

### 5.1 Accessibilité (RGAA 4.1 / WCAG 2.2 AA)

**Résultat des outils**
- Lighthouse accessibilité : **100/100** sur l'accueil en ligne, la refonte, un article et les mentions légales.
- axe-core sur la refonte : **0 violation** ; 13 contrastes « à vérifier à la main » (textes posés sur des dégradés ou images, que l'outil ne sait pas calculer). Je les ai calculés manuellement lors de l'étape précédente : tous passent AA (rapports de 4,5 à 14).
- Seule alerte Lighthouse sur le site en ligne : « élément dont le texte visible ne correspond pas au nom accessible » sur le lien du flyer (`a.budget-participatif`).

**Structure (OK)** : un seul `h1`, hiérarchie `h1 > h2 > h3` sans saut, balises `header`, `nav`, `main`, `footer`, `lang="fr"`, titre de page pertinent, lien d'évitement « Passer au contenu principal » fonctionnel. Les images décoratives (licornes) ont `alt=""` et `aria-hidden="true"`. Les images informatives ont un texte alternatif.

**A1 — Mouvement permanent sans pause (Majeur)**
Le bandeau défilant (`_hero.css:335`, `animation: defile 28s linear infinite`) et la licorne qui se promène en continu (`licorne.js`) bougent sans fin. Le critère WCAG 2.2.2 (RGAA 13.8) impose qu'un contenu qui bouge plus de 5 secondes puisse être mis en pause. Seul le réglage système « réduire les animations » est géré.
*Impact :* gêne pour les personnes avec troubles de l'attention ou vestibulaires qui n'ont pas activé ce réglage.
*Correction (exemple) :*
```html
<button class="pause-anim" type="button" aria-pressed="false">Mettre en pause les animations</button>
```
```js
document.querySelector('.pause-anim').addEventListener('click', e => {
  const pause = document.documentElement.classList.toggle('sans-animation');
  e.currentTarget.setAttribute('aria-pressed', pause);
});
```
```css
.sans-animation *, .sans-animation *::before, .sans-animation *::after { animation: none !important; }
.sans-animation .licorne-balade { display: none; }
```

**A2 — Nom accessible du bouton d'envoi (Mineur)** : le bouton affiche « Envoyer le message 🚀 » mais son `aria-label` dit « Envoyer le formulaire de contact ». Une personne qui commande au clavier vocal en disant « cliquer sur Envoyer le message » n'y arrive pas (critère WCAG 2.5.3). *Correction :* supprimer l'`aria-label` (`index.html:380`).

**A3 — Carte « femme du mois »** : `<article aria-live="polite">` fait lire à voix haute tout le bloc (nom, texte, lien, boutons) à chaque clic sur ‹ ›. *Correction :* mettre `aria-live` seulement sur un élément qui contient le nom (ex. `Portrait 3 sur 12 : Grace Hopper`).

**A4 — Liens en nouvel onglet** : les liens HelloAsso annoncent « (nouvelle fenêtre) » en texte masqué ; LinkedIn, Instagram et Facebook de la section contact ne le font pas (`index.html:267-269`). L'ancien pied de page le faisait via `aria-label`. Tous les liens ont bien `rel="noopener"`.

**A5 — Messages d'erreur** : `role="alert"` (annonce immédiate et agressive) combiné à `aria-live="polite"` (annonce douce) se contredisent. Garder `role="alert"` seul.

**Clavier et fenêtres de détail** : les `<dialog>` natifs gèrent d'eux-mêmes la touche Échap, le piège du focus et le retour du focus sur le bouton d'origine. Le menu mobile se ferme avec Échap. Le focus est visible partout (anneau de 3 px, couleur adaptée au fond). Bon.

**Formulaire** : étiquettes liées (`for`/`id`), champs obligatoires signalés (`*` + `required`), `autocomplete` correct (`family-name`, `given-name`, `email`), erreurs reliées par `aria-describedby`. Bon.

**Mouvement et mode sombre** : `prefers-reduced-motion` est respecté (bandeau, licorne, terminal). Mode sombre automatique, tous les couples testés passent AA.

**Zoom et 320 px** : aucun contenu perdu sur la refonte à 320 px. Un débordement de 7 px provient du bandeau décoratif (V1).

**Cibles tactiles** : 3 à 7 éléments de moins de 44 px (A6). Le critère WCAG 2.2 niveau AA (24 px) est respecté ; 44 px est la recommandation d'Apple et de WCAG niveau AAA.

### 5.2 Performance

**Scores Lighthouse**

| Page | Mobile | Ordinateur | LCP | CLS | TBT | Poids | Requêtes |
|---|---|---|---|---|---|---|---|
| Accueil en ligne (ancien) | **56** | 97 | 7,8 s (mobile) / 0,7 s | 0,43 / 0,10 | 0 ms | 1 647 Ko | 28 |
| Refonte (local, sans compression) | 61 | 82 | 10,4 s (mobile, simulé) / 1,9 s | 0,06 / 0,17 | 0 ms | 1 761 Ko | 44 |
| Article Ada Lovelace (en ligne) | 75 | — | 1,7 s | **1,65** | — | 879 Ko | — |
| Mentions légales (en ligne) | 78 | — | 1,0 s | **0,57** | — | 733 Ko | — |

**P1 — Polices : le plus gros problème.** Extrait de `_fonts.css` :
```css
@font-face {
  font-family: 'Anaktoria';
  src: url('/assets/fonts/Anaktoria.ttf') format('truetype'),   /* 639 Ko, choisi en premier */
    url('/assets/fonts/Anaktoria.woff') format('woff');         /* 276 Ko */
}
```
Le navigateur prend le premier format qu'il comprend : le `.ttf` de 639 Ko. Pendant ce temps `index.html` **précharge** le `.woff`. Résultat : les deux sont téléchargés (Lighthouse : 3 fichiers de polices, 964 264 octets).
*Correction :*
1. Mettre `woff2` en premier (30 % plus léger que woff), puis `woff`, et supprimer le `.ttf` du CSS.
2. **Alléger Anaktoria** : la police pèse 276 Ko en woff, car elle contient beaucoup de caractères inutiles. En ne gardant que le latin (français), elle peut descendre sous 40 Ko (outil gratuit : `pyftsubset` ou glyphhanger).
3. Précharger le même fichier que celui utilisé par le CSS.
```css
@font-face {
  font-family: 'Anaktoria';
  src: url('/assets/fonts/Anaktoria-latin.woff2') format('woff2');
  font-display: swap;
}
```
*Gain attendu :* environ **-900 Ko** par visite et un LCP mobile bien meilleur.

**P2 — LCP et CLS sur mobile** : le CLS de 0,43 vient surtout du bloc `.hero-content` (0,37) qui bouge quand la police arrive. Corriger P1, utiliser `font-display: optional` ou une police de secours de taille proche (`size-adjust`), et précharger l'image de fond du hero.

**P3 — Refonte : cascade de feuilles de style (mon intégration).** `home.css` importe 16 fichiers avec `@import` : le navigateur ne découvre chaque fichier qu'après avoir lu le précédent. Lighthouse estime un retard de ~4 s en mobile simulé, et un FCP de 5,3 s. *Correction :* publier `home.min.css` (fichier unique), que `build.sh` sait maintenant générer, et faire pointer `index.html` dessus. Le build n'a pas pu être exécuté ici (voir C2).

**P4 — Images** : `badge_bp.webp` fait 2007×1106 px pour un affichage d'environ 190 px de haut ; `barcelone.webp` 1200×900 pour ~280 px ; `ada.webp` 1000×1000 pour 300 px. Lighthouse estime 267 Ko (refonte) à 356 Ko (en ligne) économisables. Les images sont déjà au bon format (WebP), `loading="lazy"` est présent, et `width`/`height` sont renseignés sur les images de l'ancien site.

**P5 — Image initiale de la carte** : `index.html:189` charge `ada.webp` avant que le JavaScript n'affiche la vraie femme du mois : 144 Ko gaspillés à chaque visite hors mois « Ada ». *Correction :* retirer le `src` initial et l'attribuer en JS.

**P7 — Cache sans version (important).** Le serveur dit « garde ce fichier un an et ne le redemande jamais » (`Cache-Control: public, max-age=31536000, immutable`) pour tous les `.css` et `.js`. Mais les fichiers s'appellent toujours `style.min.css`, `main.js`, `home.css`… Quand vous les modifierez, **les visiteuses déjà venues garderont l'ancienne version pendant un an**.
*Correction rapide :* ajouter un numéro dans l'adresse : `<link href="assets/css/home.css?v=2026-10-21">`, à changer à chaque mise à jour. Mieux : nommer les fichiers avec une empreinte (`home.3f9a1c.css`) via le script de build.

**P8 — Articles et mentions légales** : ces pages sautent au chargement (CLS 1,65 et 0,57). La page charge le CSS avec un décalage, puis la mise en page change. À corriger en chargeant le CSS de façon normale (bloquante) et en réservant la place de l'image (`aspect-ratio`).

**Ce qui est déjà bien** : compression Brotli active, cache long sur les fichiers statiques, aucun script bloquant (TBT 0 ms), pas de bibliothèque lourde, DOM léger (298 à 334 éléments).

### 5.3 SEO

**Bases saines** : titre et description sur toutes les pages (articles : titres de 41 à 69 caractères, descriptions de 113 à 177), `canonical` partout, `robots` correct, `og:image` accessible (1200×630, code 200), redirection `http` et `proxygirls.fr` vers `https://www.proxygirls.fr` (301), données structurées `Organization` sur l'accueil, `Article` + `BreadcrumbList` sur les articles. Aucun lien interne cassé (vérifié sur les 14 pages).

**S1 — Faute** : « opportunités dans le **tech** » (`index.html:9` et `:468`) → « dans la tech ».

**S2 — Twitter Cards** : les balises utilisent `property="twitter:…"` alors que la norme demande `name="twitter:…"`. Les aperçus peuvent s'afficher grâce au repli sur Open Graph, mais autant corriger.

**S3 — Les 12 portraits sont invisibles pour les robots sur l'accueil (Majeur).** Les liens vers `articles/*.html` n'existent que dans `femmes-data.js` et n'apparaissent qu'après exécution du JavaScript. Les robots de Google savent exécuter du JS, mais un lien présent directement dans le HTML est plus sûr et aide aussi les personnes sans JS.
*Correction :* ajouter, sous la carte, une liste simple :
```html
<nav aria-label="Tous les portraits">
  <ul>
    <li><a href="articles/ada-lovelace.html">Ada Lovelace</a></li>
    <!-- … -->
  </ul>
</nav>
```

**S4 — Page 404 cassée** : sur une adresse inexistante, le serveur affiche : « *error was encountered while trying to use an ErrorDocument* ». Une `ErrorDocument` est configurée côté hébergeur mais pointe sur un fichier absent. *Correction :* créer `404.html` (avec le menu et un lien vers l'accueil) et ajouter `ErrorDocument 404 /404.html` dans `.htaccess`.

**S5 — Icône** : articles et mentions légales n'ont pas de `<link rel="icon">` : le navigateur demande `/favicon.ico`, reçoit une erreur 404 (c'est l'erreur de console signalée par Lighthouse, qui fait passer les « bonnes pratiques » de 100 à 96).

**S6 — Données structurées : exemple proposé** (à placer dans `index.html`, en remplacement du bloc actuel) :
```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "NGO",
      "@id": "https://www.proxygirls.fr/#organisation",
      "name": "ProxyGirl's",
      "url": "https://www.proxygirls.fr/",
      "logo": "https://www.proxygirls.fr/assets/img/icons/logo.webp",
      "description": "Association promouvant les métiers du numérique auprès des femmes à Perpignan.",
      "areaServed": "Perpignan, Occitanie",
      "email": "contact@proxygirls.fr",
      "sameAs": ["https://www.linkedin.com/company/proxygirl-s", "https://www.instagram.com/proxygirls66"]
    },
    {
      "@type": "Event",
      "name": "Visite des locaux de BPCE-SI à Saint-Estève",
      "startDate": "2025-10-29",
      "location": { "@type": "Place", "name": "BPCE-SI", "address": "Saint-Estève" },
      "organizer": { "@id": "https://www.proxygirls.fr/#organisation" }
    }
  ]
}
```
(**À vérifier :** l'année exacte de chaque événement, que la page n'indique pas.) Supprimer aussi `nonce="proxygirls"` : ce « nonce » est fixe, donc sans effet de sécurité.

**S7 — Titre** : « ProxyGirl's – Le numérique accessible à toutes » ne mentionne pas Perpignan. Proposition : « ProxyGirl's – Association pour les femmes dans le numérique à Perpignan » (le « Perpignan », « Occitanie » et « 42 Perpignan » sont bien présents dans le contenu et la description).

**S8 — Sitemap** : correct, mais `lastmod` date du 23 novembre 2025 et `changefreq`/`priority` ne sont plus lus par Google. À mettre à jour à chaque mise en ligne, sinon à simplifier.

**Liens externes** : Instagram (200) et Facebook (200) répondent. LinkedIn renvoie 999 (réponse standard aux robots). **HelloAsso renvoie 403 aux robots : à tester à la main.**

### 5.4 Sécurité

**En-têtes HTTP en ligne (vérifiés)** : `Content-Security-Policy`, `Strict-Transport-Security` (1 an, `preload`), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options` sont tous présents. Les fichiers sensibles sont bloqués (`.git`, `package.json`, `logs/`, `dist/` renvoient 403 ou 404). **Aucun `target="_blank"` sans `rel="noopener"`.** HTTPS en TLS 1.3. **Aucun script ni style chargé depuis un site tiers**, donc pas besoin d'intégrité SRI.

**X2 — Anti-spam (Majeur).** Défenses actuelles : champ piège (honeypot), jeton CSRF, limite de 30 secondes entre deux envois. Mais cette limite est stockée **dans la session** (`$_SESSION`, `contact.php:200-215`) : un robot qui repart d'une nouvelle session à chaque envoi la contourne. Il n'y a pas de captcha. Le serveur envoie ensuite les messages avec `mail()`.
*Impact :* risque de boîte `contact@` saturée, et d'adresse d'envoi mise sur liste noire par les fournisseurs de messagerie.
*Corrections possibles :* (1) limite par adresse IP stockée dans un petit fichier ou une base (ex. 5 envois par heure) ; (2) un captcha **respectueux de la vie privée** : *Cloudflare Turnstile* (gratuit, sans cookie de suivi) ou *ALTCHA* (auto-hébergé, aucune donnée envoyée à un tiers) ; (3) mesurer le temps de remplissage (un humain met plus de 3 s). Penser à ajuster la CSP si un service externe est ajouté.

**X1 — Contrôle d'origine** (`contact.php:28-54`) : le test `strpos($origin, 'https://www.proxygirls.fr') === 0` accepte aussi `https://www.proxygirls.fr.site-pirate.com`. Le jeton CSRF lié à la session empêche l'exploitation réelle, mais ce contrôle est à corriger :
```php
$host = parse_url($origin, PHP_URL_HOST);
$origin_valid = in_array($host, ['www.proxygirls.fr', 'proxygirls.fr'], true);
```
Les adresses `localhost` ne devraient pas être acceptées en production.

**X3 — Double échappement** : `cleanInput()` convertit les apostrophes et guillemets en codes HTML (`&#039;`) dès la lecture (`contact.php:77`), puis ils sont de nouveau échappés dans le mail HTML (`:343`) et affichés tels quels dans la version texte (`:254`). Un prénom comme « D'Arc » arrive en « D&#039;Arc ». *Correction :* nettoyer les retours à la ligne à la réception, échapper **une seule fois**, au moment d'écrire le mail HTML.

**X4 — Adresse IP** dans le corps du mail : c'est une donnée personnelle (RGPD) que la politique de confidentialité ne mentionne pas. La mentionner (finalité : lutte contre le spam, durée) ou la retirer.

**X5 — CSP** : `script-src 'self' 'unsafe-inline'` autorise n'importe quel script placé dans la page, ce qui réduit fortement l'intérêt de la CSP. **La refonte n'a plus aucun script ni style en ligne** (le seul bloc inline est le JSON-LD, qui n'est pas exécuté). On peut donc passer à :
```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; frame-ancestors 'none'
```
(les mentions légales ont 1 attribut `style` : à retirer d'abord). La CSP est définie deux fois (`.htaccess:13` et `contact.php:8`) : garder un seul endroit. `img-src https:` autorise des images venant de n'importe où : à restreindre.

**X6 / X7** : `X-Mailer: PHP/<version>` révèle la version de PHP (`contact.php:392`) ; `X-XSS-Protection` est abandonné par les navigateurs ; `get_csrf_token.php:55-57` appelle `session_start()` dans les deux branches d'un `if`.

**X8 — Secrets** : recherche de clés, mots de passe et jetons dans les 28 commits : **rien**. Seule remarque : `node_modules/` et `.vscode/` ont déjà été commités (retirés depuis, mais toujours présents dans l'historique).

**Certificat** : Let's Encrypt, expire le 6 décembre 2026 : vérifier que le renouvellement automatique est actif chez o2switch.

### 5.5 Conformité légale et RGPD

**Ce qui est très bien** : aucun traceur, aucune statistique de visite, aucune police chargée depuis Google (polices auto-hébergées), aucune intégration de réseau social (simples liens). **Aucun bandeau de consentement n'est nécessaire** tant que cela reste ainsi. Le cookie de session PHP (`PHPSESSID`, posé par `get_csrf_token.php`) est un cookie technique indispensable à la sécurité du formulaire, exempté de consentement.

**R1 — Mentions légales incomplètes (Majeur).** La loi LCEN (art. 6) impose d'indiquer l'identité de l'éditeur **et de l'hébergeur**. État actuel (`legal/mentions-legales.html`) :

| Obligation | État |
|---|---|
| Nom de l'association, forme (loi 1901) | présent |
| Adresse du siège social | **absente** (« Perpignan » seulement) |
| N° RNA ou SIREN | **absent** |
| Directeur ou directrice de la publication | **absent(e)** |
| Hébergeur (nom, adresse, téléphone) | **« disponible sur demande »** : non conforme |

*Modèle à compléter :*
> **Éditeur :** ProxyGirl's, association loi 1901, siège social : [adresse complète], n° RNA : [W…], SIREN : [… si existant].
> **Directrice de la publication :** [prénom nom], présidente.
> **Hébergeur :** o2switch, 222 Boulevard Gustave Flaubert, 63000 Clermont-Ferrand, France, tél. 04 44 44 60 40.
> *(Vérifier ces coordonnées sur le site de l'hébergeur avant publication.)*

**R2 — Politique de confidentialité.** Le titre de la page promet « Mentions légales et politique de confidentialité », mais il n'y a qu'un court paragraphe. À ajouter : qui est responsable du traitement, **finalité** (répondre aux messages), **base légale** (intérêt légitime ou consentement), **données** collectées (nom, prénom, e-mail, message, **adresse IP**), **durée de conservation** chiffrée (ex. 12 mois), destinataires (hébergeur, messagerie), **droits** (accès, rectification, effacement…) et **droit de réclamation auprès de la CNIL** (cnil.fr), cookie de session.

**R3 — Services tiers.** Ajouter une phrase : les boutons « Adhérer » et « Faire un don » renvoient vers **HelloAsso**, qui traite lui-même les données de paiement selon sa propre politique ; les liens vers LinkedIn, Instagram et Facebook mènent à des sites qui peuvent déposer leurs cookies une fois la visite commencée.

**R4 — Photos** : conserver les autorisations de droit à l'image pour les personnes reconnaissables (événements, France Bleu).

**R5** : « © 2024 » sur les mentions légales et les articles contre « 2026 » sur le nouvel accueil. Suggestion : « © 2024-2026 ».

**Si un jour vous voulez mesurer l'audience** : choisir un outil exempté de consentement et configuré selon les recommandations de la CNIL (Matomo configuré « exempté », Plausible, Umami), de préférence hébergé en Europe. Pas de Google Analytics par défaut.

### 5.6 Qualité du code et maintenabilité

**Validation HTML (html-validate)** : refonte : 10 erreurs ; ancien accueil : 9 ; articles : 3 chacun ; mentions légales : 3. Presque toutes sont bénignes (`<button>` sans `type`, `role="main"` redondant sur `<main>`). **Une est une vraie erreur : une balise `</div>` en trop dans la refonte** (`index.html:385`, introduite lors de mon intégration du formulaire ; le navigateur la tolère donc l'affichage n'est pas cassé, mais elle doit être retirée). Deux autres signalements à vérifier : `<h3 id="fdm-nom">` vide avant que le JS ne le remplisse (`:192`) ; `<input type="submit">` (le validateur préfère `<button>`).

**C2 — Le déploiement n'est pas reproductible (Majeur).**
- Les fichiers `*.min.css` et `*.min.js` sont dans le `.gitignore`, **mais les articles et les mentions légales en dépendent** (`../assets/css/style.min.css`). J'ai constaté en copiant le dépôt qu'ils s'affichent alors **sans aucune mise en forme**.
- `build.sh` exige d'installer `csso` et `uglify-js` à la main, et `npx postcss` a besoin de `node_modules/` qui n'est pas installé.
- Pas d'automatisation (GitHub Actions) ni de procédure écrite pour mettre en ligne.
- *Risque :* si l'ordinateur de la personne qui publie tombe en panne, personne ne peut reconstruire le site.
*Correction :* (1) ajouter dans le README une procédure pas à pas (« `npm install`, `npm run build`, envoyer tel dossier par FTP ») ; (2) idéalement, un petit workflow GitHub Actions qui construit et publie automatiquement à chaque modification validée.

**C3** : le dossier `dist/` (copie de l'**ancien** accueil) est suivi par Git malgré le `.gitignore` ; deux fichiers `.DS_Store` (fichiers système Mac) aussi. À retirer avec `git rm -r --cached dist assets/.DS_Store assets/img/.DS_Store`.

**C4 — README périmé** : annonce un « toggle manuel » du mode sombre (n'existe pas), un « CSS critique inliné dans le `<head>` » (n'est plus le cas), des `srcset` (absents) et ne parle pas de la nouvelle page d'accueil (`home.css`, `home.js`).

**C5 — Doublons** : l'ancien système (`style.css`, ~6 800 lignes dont `_responsive.css` 1 126 lignes, `_sections.css` 1 015 lignes, `critical.css`) et le nouveau (`home.css`, ~1 700 lignes) coexistent. Le carrousel et la modale de l'ancien accueil (`carousel.js`, `modals.js`) sont devenus inutiles pour l'accueil. À terme : migrer articles et mentions légales vers la nouvelle feuille et supprimer l'ancienne.

**C6 — Mise à jour du contenu par des bénévoles non développeuses.** Aujourd'hui, ajouter une actualité demande de modifier du HTML à trois endroits (carte, bouton, fenêtre de détail), et ajouter un portrait demande d'éditer un fichier JavaScript. Trois pistes, de la plus simple à la plus confortable :
1. **Fichiers de données JSON** (`data/actualites.json`, `data/femmes.json`) lus par un petit script : on ne touche plus qu'à du texte entre guillemets. Exemple :
   ```json
   { "titre": "Visite de BPCE-SI", "date": "2025-10-29", "resume": "…", "details": ["…"] }
   ```
2. **Markdown + générateur statique** (Eleventy ou Astro, gratuits) : une actualité = un fichier texte simple.
3. **CMS léger gratuit** (Decap CMS, Pages CMS) : interface web de saisie qui enregistre dans le dépôt, sans toucher au code.
Recommandation : commencer par l'option 1 (effort M), qui répond au besoin sans changer d'outils.

**C7 — Compatibilité** : `<dialog>` et `100dvh` ne fonctionnent pas sur les iPhone avant iOS 15.4 : les boutons « Lire l'annonce » n'ouvriraient rien (et le script lèverait une erreur). Impact limité (anciens appareils), mais un repli simple existe (`<details>` ou un polyfill de 3 Ko). Le reste du CSS/JS est compatible avec les navigateurs actuels.

**Gestion des erreurs JS** : le formulaire gère bien les échecs (messages d'erreur, repli si le jeton ne se charge pas). Aucune erreur de console sur le site en ligne, hormis le `favicon.ico` (S5).

### 5.7 Responsive et compatibilité

**Refonte, mesurée sur 320, 375, 768, 1024 et 1440 px** : mise en page fluide, aucun contenu coupé, menu mobile fonctionnel, aucune cible tactile de moins de 24 px.

- **V1 — Débordement horizontal** de 7 px (320 px) à 29 px (1440 px), causé par le bandeau décoratif incliné qui dépasse de 2 % de chaque côté. Il est **masqué** par `body { overflow-x: hidden }`, donc invisible, mais il peut provoquer un léger glissement latéral sur certains mobiles. À 1024 px, la grande licorne du hero dépasse de 7 px et est rognée par le hero. À contrôler visuellement.
- **Articles et mentions légales** : non vérifiables localement (CSS non versionné, voir C2). Lighthouse en ligne n'y signale pas de problème de lisibilité mobile, mais le CLS élevé (P8) montre que la mise en page y bouge.

**Navigateurs** : seul Chrome a été testé. Points d'attention Safari/iOS : `<dialog>` (C7), `100dvh`, bandeau incliné. Ces points sont à tester sur un vrai iPhone avant publication.

### 5.8 Charte graphique et contenu

**Message en 5 secondes (refonte)** : le titre « Le numérique, accessible à toutes. », le badge « Association · 42 Perpignan » et le texte d'accroche disent **qui** (une association), **pour qui** (les femmes qui se demandent si la tech est pour elles) et **où** (42 Perpignan). Deux boutons clairs : « Rejoindre la communauté » et « Découvrir nos actions ». C'est bon.

- **Appels à l'action** : « Rejoindre la communauté » mène au formulaire de contact, alors que « Adhérer » (HelloAsso) est plus bas. *Suggestion :* proposer « Adhérer » aussi dans le hero ou dans le menu (le menu contient déjà « Adhérer / Donner »).
- **G2 — Typographie française** : en français, `?`, `!`, `:` et `;` sont précédés d'une **espace insécable** (qui empêche le signe de passer seul à la ligne). J'ai compté 20 espaces simples sur l'accueil. *Correction :* remplacer ` ?` par `&nbsp;?` (ou espace fine insécable `&#8239;`). Apostrophes : typographiques (’) sur l'accueil, droites (') sur articles et mentions légales.
- **G3 — Fraîcheur** : « 29 oct. » et « 17 juil. » n'ont pas d'année ; une visiteuse ne sait pas si c'est récent. Le Budget participatif est daté « 2024 ».
- **G4** : le formulaire dit « Votre message » (vouvoiement) alors que la page tutoie (« écris-nous », « on te répond »).
- **G1 — Cohérence** : l'accueil est passé à la nouvelle charte (couleurs, Amsterdam pour le logo, licorne), pas les articles ni les mentions légales : l'habillage change quand on clique sur un portrait. La licorne n'apparaît que sur l'accueil.

### 5.9 Écoconception (référentiel RGESN)

- **Poids** : 1,6 à 1,7 Mo pour une page vitrine, alors qu'on vise moins de 1 Mo. 58 % viennent des polices (P1), puis ~0,5 Mo d'images (P4).
- **E2 — Animations permanentes** : le bandeau défile en continu ; la licorne redessine sa position à chaque image (`requestAnimationFrame`, `licorne.js:34-40`) tant que la page est ouverte, ce qui consomme du processeur et de la batterie. *Correction :* bouton pause (A1), arrêt quand la licorne n'est pas visible, ou animation uniquement en CSS.
- **Requêtes** : 28 en ligne ; 44 pour la refonte non fusionnée (P3), 9 scripts JS (P9).
- **Points positifs** : aucune bibliothèque, aucun service externe, WebP partout, compression Brotli, cache long, `loading="lazy"`.
- **Hébergement** : o2switch est un hébergeur français ; je n'ai pas vérifié sa politique environnementale.

---

## 6. Plan d'action

### Lot 1 — Corrections rapides à fort impact (environ 1 à 2 jours au total)

| Priorité | Action | IDs | Effort |
|---|---|---|---|
| 1 | Alléger et réordonner les polices (woff2, sous-ensemble latin, un seul fichier préchargé) | P1, P2, E1 | S |
| 2 | Compléter les mentions légales (hébergeur, direction de publication, RNA/SIREN, siège) | R1 | S |
| 3 | Mettre un numéro de version dans les liens CSS/JS | P7 | S |
| 4 | Retirer la balise `</div>` en trop et les `aria-label` contradictoires | C1, A2, A5 | S |
| 5 | Utiliser `home.min.css` (fichier fusionné) au lieu de 16 `@import` | P3 | S |
| 6 | Corriger la faute « dans le tech » et les balises Twitter | S1, S2 | S |
| 7 | Créer `404.html` et ajouter les icônes sur articles/mentions légales | S4, S5 | S |
| 8 | Ajouter un bouton de pause des animations | A1, E2 | S |
| 9 | Retirer l'`src` initial de la photo de la carte ; redimensionner 3 images | P5, P4 | S |
| 10 | Tester les liens HelloAsso à la main | §5.3 | S |

### Lot 2 — Améliorations structurelles (environ 1 semaine)

| Action | IDs | Effort |
|---|---|---|
| Anti-spam du formulaire : limite par IP + captcha respectueux (Turnstile ou ALTCHA) | X2 | M |
| Corriger le contrôle d'origine et le double échappement dans `contact.php` | X1, X3, X4 | S |
| Rédiger la politique de confidentialité (page dédiée) | R2, R3 | S |
| Durcir la CSP (retirer `'unsafe-inline'`, ajouter `base-uri`, `form-action`, `object-src`) | X5 | S |
| Rendre le déploiement reproductible : documentation dans le README et build automatique | C2, C3, C4 | M |
| Liste de liens vers les 12 portraits en HTML | S3 | M |
| Corriger les sauts de mise en page des articles et mentions légales | P8 | M |
| Typographie française (espaces insécables), années sur les dates | G2, G3 | S |
| Repli pour `<dialog>` sur anciens iPhone | C7 | S |

### Lot 3 — Évolutions à moyen terme

| Action | IDs | Effort |
|---|---|---|
| Migrer articles et mentions légales vers la nouvelle charte (licorne comprise), supprimer l'ancien CSS et le code mort | G1, C5 | L |
| Contenus dans des fichiers de données (JSON) ou un petit CMS pour les bénévoles | C6 | M à L |
| Données structurées enrichies (`NGO`, `Event`) | S6 | S |
| Passage à un générateur statique (Eleventy/Astro) avec empreintes de fichiers | P7, C2 | L |
| Mesure d'audience exemptée de consentement (si besoin) | §5.5 | M |
| Test sur Safari iOS, Firefox et Edge réels, audit manuel au lecteur d'écran (NVDA/VoiceOver) | §5.7 | M |

---

## 7. Ce qui fonctionne bien et doit être conservé

- **Aucune dépendance externe** : pas de CDN, de jQuery, de Bootstrap ni de police Google. Site léger en logique, simple à héberger et respectueux de la vie privée.
- **Zéro traceur** : pas de cookie de suivi, pas de statistique. Aucun bandeau de consentement requis.
- **Accessibilité solide** : Lighthouse 100/100 partout, lien d'évitement, structure de titres propre, `lang`, formulaire bien étiqueté, mode sombre, `prefers-reduced-motion`, fenêtres `<dialog>` natives accessibles au clavier.
- **Formulaire de contact protégé** : jeton CSRF, champ piège, validation côté serveur, longueur limitée, retours à la ligne nettoyés dans les en-têtes (contre l'injection d'en-têtes de mail).
- **En-têtes de sécurité** complets, HSTS, TLS 1.3, fichiers sensibles bloqués, tous les liens externes avec `rel="noopener"`.
- **Images WebP**, `loading="lazy"`, dimensions déclarées, textes alternatifs pertinents.
- **Compression Brotli et cache long** déjà actifs.
- **SEO de base propre** : titres et descriptions uniques sur les 14 pages, `canonical`, sitemap, `robots.txt`, aperçu Open Graph, balisage `Article` et `BreadcrumbList` sur les portraits, aucun lien interne cassé.
- **CSS organisé en modules**, variables de couleurs centralisées : la nouvelle charte a pu être appliquée sans toucher aux autres pages.
- **Contenu fort** : un message clair, des portraits de femmes inspirantes qui servent de contenu de fond pour le référencement.

---

## 8. Mesures brutes

**Lighthouse (version 12.x ; mobile = simulation 4G lente ; ordinateur = préréglage desktop)**

| Cible | Perf. | Access. | Bonnes prat. | SEO |
|---|---|---|---|---|
| Accueil en ligne, mobile | 56 | 100 | 96 | 100 |
| Accueil en ligne, ordinateur | 97 | 100 | 96 | 100 |
| Refonte locale, mobile | 61 | 100 | 100 | 100 |
| Refonte locale, ordinateur | 82 | 100 | 96 | 100 |
| Article (en ligne, mobile) | 75 | 100 | 96 | 100 |
| Mentions légales (en ligne, mobile) | 78 | 100 | 96 | 100 |

Le dépôt contient aussi un rapport Lighthouse antérieur (24 novembre 2025, ordinateur : perf. 81, accessibilité 100, bonnes pratiques 100, SEO 100 ; CLS 0,378 déjà signalé).

**Répartition du poids de la page d'accueil en ligne (mobile)** : polices 964 Ko (3 fichiers) · images 582 Ko (14) · autres 52 Ko · scripts 22 Ko (8) · CSS 15 Ko (1) · HTML 11 Ko → **1 647 Ko**, 28 requêtes.

**html-validate** : refonte 10 erreurs · ancien accueil 9 · mentions légales 3 · article 3.

**axe-core sur la refonte (1280 px)** : 0 violation, 48 règles réussies, 13 contrastes à confirmer manuellement (confirmés conformes).

**Responsive (refonte)** : débordement horizontal 7 px (320), 8 px (375), 16 px (768), 21 px (1024), 29 px (1440) ; cibles de moins de 44 px : 2, 3, 3, 4 et 7 respectivement.

---

## 9. Audit de la refonte

> Le fichier `index(1).html` n'est plus dans le dépôt (intégré à `index.html` puis supprimé à votre demande). Cette section audite le **résultat intégré** et le compare à l'ancien accueil (commit `f8db574`, identique au site en ligne).

### Comparaison

| Critère | Ancien accueil (en ligne) | Refonte (local, non publiée) |
|---|---|---|
| Accessibilité Lighthouse | 100 | 100 |
| axe-core | non mesuré | 0 violation |
| Titres | 1 `h1`, hiérarchie propre | 1 `h1`, hiérarchie propre |
| Erreurs HTML (html-validate) | 9 | 10 (dont 1 balise en trop, C1) |
| Scripts / styles en ligne | 1 bloc `<style>` + attributs | **aucun** (seul le JSON-LD) |
| Poids | 1 647 Ko, 28 requêtes | 1 761 Ko, 44 requêtes (CSS non fusionné) |
| CLS mobile | 0,43 | 0,06 |
| Ratio d'aspect de l'image de licorne | incorrect (100×100 pour une image 206×151) | corrigé |
| Mouvements permanents | licorne en boucle CSS | bandeau + licorne baladeuse (sans pause, A1) |
| Mode sombre | oui | oui (mêmes variables charte) |
| Appel à l'action | contact | contact + **adhésion et don (HelloAsso)** |
| Données de contenu | carrousel de 12 portraits | carte de 12 portraits (mêmes textes, mêmes images) |

### Points d'amélioration apportés par la refonte
- Plus aucun script ou style en ligne → la CSP peut être durcie (X5).
- Message d'accueil plus clair, appels à l'action explicites, section d'adhésion et de don.
- Contrastes validés en clair et en sombre ; `<dialog>` natifs plus accessibles que l'ancienne modale.
- CLS mobile nettement meilleur.

### Points d'attention propres à la refonte (à corriger avant publication)
- **C1** : balise `</div>` en trop (`index.html:385`).
- **P3** : 16 `@import` CSS (utiliser `home.min.css`).
- **P5** : image d'Ada Lovelace chargée pour rien (`index.html:189`).
- **A1 / E2** : bandeau et licorne sans pause.
- **A2** : nom accessible du bouton d'envoi.
- **A4** : liens sociaux sans mention « nouvelle fenêtre ».
- **S3** : portraits sans liens HTML.
- **V1** : débordement de 7 à 29 px et licorne rognée à 1024 px.
- **C7** : `<dialog>` sans solution de repli.
- **G2 / G4** : espaces insécables, « Votre message » vs tutoiement.
- Le contenu des actualités et des fenêtres de détail reste écrit en dur dans le HTML (C6).

*Fin du rapport.*
