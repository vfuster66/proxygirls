# ProxyGirl's

Site web de l'association ProxyGirl's - Promouvoir les métiers du numérique auprès des femmes à Perpignan.

## 📋 À propos

ProxyGirl's est une association fondée par deux femmes en reconversion professionnelle à l'école 42 Perpignan. Conscientes du manque de représentation féminine dans le secteur du numérique, nous avons décidé de nous mobiliser pour changer cette réalité.

### Notre Mission

- Promouvoir les métiers du numérique auprès des femmes
- Soutenir les étudiantes dans leur parcours
- Créer un réseau de partage et d'entraide
- Organiser des rencontres inter-écoles et des visites d'entreprises

## 🚀 Installation

### Prérequis

- Node.js (v14 ou supérieur)
- npm ou yarn
- Bash (pour le script de build)

### Installation des dépendances

```bash
npm install
```

## 🛠️ Développement

### Structure du projet

```
proxygirls/
├── assets/
│   ├── css/
│   │   ├── modules/          # Modules CSS modulaires
│   │   ├── critical.css      # CSS critique (inline dans le <head>)
│   │   └── style.css         # CSS principal
│   ├── js/
│   │   ├── modules/          # Modules JavaScript
│   │   └── main.js           # Point d'entrée JavaScript
│   ├── fonts/                # Polices personnalisées
│   └── img/                  # Images optimisées (WebP)
├── articles/                 # Articles sur les femmes du numérique
├── legal/                    # Pages légales
├── DEPLOIEMENT.md            # Procédure de mise en ligne
├── build.sh                  # Script de build
├── postcss.config.js         # Configuration PostCSS
└── package.json              # Dépendances et scripts
```

### Scripts disponibles

```bash
# Build complet (minification, bundling, purge CSS)
npm run build

# Ou directement
./build.sh
```

Le script de build effectue :

- ✅ Bundling, purge (PurgeCSS) et minification du CSS des portraits et des mentions légales (`style.min.css`)
- ✅ Bundling et minification du CSS de l'accueil, en un seul fichier (`home.min.css`)
- ✅ Minification du CSS critique (`critical.min.css`)
- ✅ Bundling et minification du JavaScript avec esbuild (`home.min.js` pour l'accueil, `main.min.js` pour les autres pages)
- ✅ Versionnage (`scripts/version.js`) : ajoute à chaque lien CSS/JS des pages HTML un `?v=` égal à l'empreinte du fichier (8 caractères), et met à jour les `lastmod` du `sitemap.xml`. Le script s'arrête avec une erreur si un lien CSS/JS n'a pas de `?v=` (pour un nouveau lien, écrire `?v=00000000`, le build mettra la bonne valeur)

Les 5 fichiers construits (`assets/css/style.min.css`, `home.min.css`, `critical.min.css` et `assets/js/home.min.js`, `main.min.js`) **sont versionnés** : les pages HTML pointent dessus et le site est déployé tel quel.

> **Règle : toujours lancer `npm run build` avant de commiter une modification de CSS ou de JavaScript.** Sinon les fichiers construits ne correspondent plus aux sources et le site en ligne n'affiche pas la modification.

**Cache du navigateur** (`.htaccess`) : le HTML n'est jamais mis en cache (`no-cache`), donc une visiteuse reçoit toujours les derniers `?v=`. Les CSS, JS, images et polices sont gardés un an (`immutable`) : leur adresse doit donc changer quand leur contenu change. Pour les CSS et JS, c'est le `?v=` qui s'en charge.

> **Règle : ne jamais remplacer une image ou une police sous le même nom : la renommer** (par exemple `ada.webp` → `ada-2.webp`) et mettre à jour les pages qui l'utilisent. Les images et polices n'ont pas de `?v=` : sous le même nom, les visiteuses déjà venues garderaient l'ancienne pendant un an.

> **Exception : `favicon.ico`.** Les navigateurs le demandent à la racine (`/favicon.ico`), il ne peut donc pas être renommé. Il n'est pas dans la règle `immutable` d'`.htaccess` (qui ne vise pas `.ico`) : c'est la seule image qu'on peut remplacer sous le même nom, mais les navigateurs gardent l'ancienne favicon un certain temps (heuristique de cache, parfois plusieurs jours) avant de la redemander. `favicon-32.png`, `icon-192.png` et `apple-touch-icon.png` suivent la règle générale : les renommer pour les changer.

## 🧪 Tester le site en local

Le formulaire de contact a besoin de PHP. Depuis la racine du dépôt :

```bash
PHP_CLI_SERVER_WORKERS=4 php -d sendmail_path=/usr/bin/true -S localhost:8000
```

Puis ouvrir http://localhost:8000.

- `PHP_CLI_SERVER_WORKERS=4` : le serveur PHP intégré traite sinon une seule connexion à la fois et peut se bloquer quand le navigateur en ouvre plusieurs.
- `sendmail_path=/usr/bin/true` : aucun vrai mail n'est envoyé (sans cela, l'envoi échoue en local avec une erreur 500, faute de serveur de messagerie).

**Deux précautions pour tester l'envoi du formulaire :**

1. **Écrire un message d'au moins 10 caractères** : en dessous, le formulaire affiche l'erreur « Le message doit contenir au moins 10 caractères. » (le serveur refuse aussi le message avec une erreur 400).
2. **Attendre 30 secondes entre deux envois réussis** : le serveur refuse un second envoi trop rapproché (erreur 429).

**Tester la limite d'envois par adresse** (5 messages par heure, voir `ratelimit.php`) : à relancer après toute modification de `contact.php` ou `ratelimit.php`. Les tests utilisent un dossier temporaire et un serveur PHP à part (port 8766) : ils n'écrivent rien dans `logs/`.

```bash
npm run test:limite
```

**Tester la validation du formulaire côté serveur** (longueurs en caractères, nom et prénom limités à 100, messages d’erreur) : à relancer après toute modification de `contact.php`. De vrais envois vers un serveur PHP local à part (port 8767, dossier temporaire, rien n’est écrit dans `logs/`), avec une seconde passe où `mb_strlen` est désactivée pour tester le repli sans l’extension `mbstring`.

```bash
npm run test:contact
```

**Valider le HTML** (accueil, mentions légales et portraits, avec [html-validate](https://html-validate.org), configuré dans `.htmlvalidate.json`) :

```bash
npm install   # une seule fois (npm 11 ou plus récent, voir ci-dessous)
npm run validate
```

Aucune alerte n'est attendue.

**Tests dans le navigateur** (Chrome headless, serveur PHP local démarré puis arrêté par la commande) :

```bash
npm run test:navigateur
```

Il faut Google Chrome installé (ou `CHROME_PATH=/chemin/vers/chrome` pour un autre exécutable) et PHP. Le port 8765 est utilisé (`PORT=… npm run test:navigateur` pour en changer). Les tests ouvrent l'accueil, un portrait et les mentions légales à 1280 et 390 px (statut 200, erreurs de console et de JavaScript, requêtes en échec ou 404, un seul `h1`), ouvrent et ferment le menu mobile, comparent la femme du mois écrite dans le HTML à celle affichée par le script, et essaient le formulaire avec des réponses du serveur simulées (succès, erreur 400, erreur 500, coupure réseau) : aucun message réel n'est envoyé. La commande se termine par le nombre de contrôles réussis et un code d'erreur s'il y en a d'échoués. La page 404 est testée en local via `/404.html` ; le serveur PHP intégré ne lit pas `.htaccess`, donc le vrai déclenchement sur une adresse inexistante se contrôle en ligne avec `curl -I` (action 1.7 du `PLAN.md`).

L'outil est `playwright-core`, en version exacte dans `package.json` (aucun navigateur n'est téléchargé : Chrome installé est utilisé).

> **npm 11 minimum.** Avec npm 10 (fourni avec Node 20), `npm install` échoue sur une erreur `Cannot read properties of null (reading 'edgesOut')` : c'est un défaut d'npm 10 dans la résolution des dépendances optionnelles de html-validate, corrigé dans npm 11. Pour mettre npm à jour : `npm install -g npm@11`. Le fichier `package-lock.json` est versionné pour que tout le monde installe exactement les mêmes versions.

## 🤖 Agents et skills

Le dossier `.claude/` contient la méthode de travail pour [Claude Code](https://claude.com/claude-code) : des **skills** (marche à suivre qui se charge dans la conversation) et des **agents** (relecteurs en lecture seule qui rendent un rapport). Les règles générales sont dans `CLAUDE.md`, que Claude Code relit à chaque session.

**Skills** (`.claude/skills/<nom>/SKILL.md`). Ceux marqués « sur appel » ne se lancent que si on tape la commande.

| Skill | Rôle | Comment l'appeler |
|---|---|---|
| `correction` | Prend l'action suivante du `PLAN.md` (ou celle qu'on nomme) : analyse, diff, attente de validation, build, validate, commit, push, mise à jour du plan | `/correction` ou `/correction 1.7` (sur appel) |
| `verifier` | Build, validation HTML, `?v=`, tests dans le navigateur ; rapport en tableau ; signale si les fichiers construits n'étaient pas à jour | `/verifier` ou « vérifie le site » |
| `mise-en-ligne` | Checklist de `DEPLOIEMENT.md` et contrôles `curl -I` après publication ; n'envoie jamais de fichier | `/mise-en-ligne` (sur appel) |
| `femme-du-mois` | Met à jour le portrait écrit en dur dans `index.html` pour un mois et vérifie qu'il est identique à l'affichage après script | `/femme-du-mois 11 2026` ou « passe à novembre » |
| `actualite` | Ajoute une actualité (carte, bouton, fenêtre) après avoir demandé date, lieu, partenaire et texte validés | `/actualite` (sur appel) |
| `redaction-proxygirls` | Charte éditoriale : typographie, ton, longueurs des `title` et descriptions | Automatique à l'écriture de textes de `index.html`, `articles/`, `legal/` |
| `assets-css-js`, `portrait`, `formulaire-contact` | CSS/JS/build, pages de portraits, formulaire de contact | Automatiques selon le sujet |

**Agents** (`.claude/agents/<nom>.md`). Ils ne modifient rien et ne commitent pas : la session principale applique les corrections.

| Agent | Rôle | Comment l'appeler |
|---|---|---|
| `relecteur-accessibilite` | RGAA 4.1 / WCAG 2.2 AA sur un diff ou une page. Lit seulement avec `git diff`, `git log`, `git show` | « Fais relire l'accessibilité du dernier commit par relecteur-accessibilite » |
| `verificateur-faits` | Signale les affirmations douteuses ou non sourcées des portraits et actualités | « Fais vérifier les faits du portrait de Hedy Lamarr par verificateur-faits » |
| `gardien-securite` | Contrôle tout changement de `contact.php`, `get_csrf_token.php`, `.htaccess`, `forms.js` et refuse les assouplissements. Même limite de commandes que ci-dessus | À appeler dès qu'un de ces fichiers change |
| `auditeur-seo-ia` | `title`, descriptions, Open Graph, JSON-LD, sitemap, `robots.txt`, `llms.txt` selon `AUDIT-SEO-IA.md` | « Fais auditer le SEO de l'accueil par auditeur-seo-ia » |

La commande `/agents` de Claude Code liste les agents disponibles. Sans identifiant, mot de passe ni accès FTP : aucun de ces fichiers n'en contient, et il ne faut jamais en ajouter.

## 🎨 Technologies utilisées

### Frontend

- **HTML5** sémantique et accessible
- **CSS3** modulaire avec variables CSS
- **JavaScript** vanilla (ES6+)
- **WebP** pour les images optimisées

### Outils de build

- **PostCSS** - Traitement CSS
- **PurgeCSS** - Suppression du CSS inutilisé
- **CSSnano** - Minification CSS
- **Autoprefixer** - Préfixes navigateurs
- **UglifyJS** - Minification JavaScript

### Optimisations

- ⚡ CSS critique inliné dans le `<head>`
- 🗜️ Minification de tous les assets
- 🧹 PurgeCSS pour réduire la taille du CSS
- 🖼️ Images en format WebP avec `srcset` et `sizes`
- 📦 Lazy loading des images
- 🎯 Optimisation des polices avec `font-display: swap`

## ♿ Accessibilité

Le site respecte les standards d'accessibilité :

- ✅ Attributs ARIA appropriés
- ✅ Navigation au clavier
- ✅ Contraste de couleurs conforme WCAG
- ✅ Support du mode sombre
- ✅ Support de `prefers-reduced-motion`

## 📱 Responsive Design

Le site est entièrement responsive avec des breakpoints adaptatifs :

- Mobile : < 580px
- Tablet : 580px - 1024px
- Desktop : > 1024px

## 🌙 Mode sombre

Le site supporte le mode sombre automatique via `prefers-color-scheme` et un toggle manuel.

## 📄 Pages

- **Accueil** (`index.html`) - Page principale avec présentation de l'association
- **Articles** (`articles/*.html`) - Biographies de femmes du numérique
- **Mentions légales** (`legal/mentions-legales.html`)
- **Contact** - Formulaire de contact avec protection CSRF

## 🔧 Configuration

### PostCSS

La configuration PostCSS (`postcss.config.js`) inclut :

- Résolution des imports CSS
- Autoprefixer pour la compatibilité navigateurs
- PurgeCSS avec safelist pour les classes dynamiques
- CSSnano pour la minification

### PurgeCSS Safelist

Les classes suivantes sont préservées par PurgeCSS :

- Classes dynamiques : `active`, `hidden`, `submitted`, `reduced-motion`
- Préfixes : `nav-`, `hero-`, `modal`, `carousel-`, `femme-`, etc.

## 🚢 Déploiement

Le site est publié tel qu’il est dans le dépôt : il n’y a pas de dossier `dist/` ni de build sur le serveur. Les fichiers construits (`*.min.css`, `*.min.js`) sont commités avec les sources.

La procédure complète (préparation, fichiers à envoyer, contrôles, retour en arrière) est dans [DEPLOIEMENT.md](DEPLOIEMENT.md).

## 📊 Performance

Le site est optimisé pour de bonnes performances :

- ⚡ First Contentful Paint (FCP) optimisé
- 🎯 Largest Contentful Paint (LCP) optimisé
- 📉 Cumulative Layout Shift (CLS) minimisé
- 🗜️ Taille des assets réduite

## 🤝 Contribution

Les contributions sont les bienvenues ! Pour contribuer :

1. Fork le projet
2. Créez une branche pour votre fonctionnalité (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📝 Licence

Ce projet est la propriété de l'association ProxyGirl's.

## 📧 Contact

Pour toute question ou suggestion, utilisez le formulaire de contact sur le site ou contactez l'association directement.

---

**ProxyGirl's** - Le numérique accessible à toutes 💜
