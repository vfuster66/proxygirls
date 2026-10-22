# Mettre le site en ligne

Le site est publié **tel qu’il est dans le dépôt**, sans étape de build sur le serveur.
Le build se fait sur l’ordinateur ; ses résultats (les 5 fichiers `.min.css` / `.min.js` et les
`?v=` des pages) sont commités avec le reste. Le dossier `dist/` n’existe plus et n’est pas utilisé.

## 0. Avant la toute première publication de la refonte (une seule fois)

1. **Sauvegarde** : télécharger une copie complète du site actuellement en ligne (tous les fichiers,
   fichiers cachés compris) et la ranger hors du dépôt. C’est le seul moyen de revenir à l’ancien
   site si la refonte pose problème.
2. **Comparer le `.htaccess`** : télécharger celui du serveur et le comparer à celui du dépôt
   (`diff .htaccess-serveur .htaccess`). Toute ligne ajoutée par l’hébergeur (version de PHP, par
   exemple `AddHandler` ou `SetEnv`) doit être **signalée, puis reportée dans le `.htaccess` du dépôt
   et commitée avant l’envoi**. Sinon l’envoi écraserait ces lignes et pourrait changer la version de
   PHP ou casser le site.
3. **Publier uniquement depuis `main`** : fusionner `refonte-charte` dans `main` par une pull request
   (jamais d’envoi depuis une branche), puis faire le build depuis `main` (étape 1).

## 1. Préparer (sur l’ordinateur)

```bash
git switch main && git pull          # on publie toujours depuis main
npm ci                               # Node 20+ et npm 11+ (voir README)
npm run build                        # reconstruit CSS/JS, met à jour les ?v= et le sitemap
npm run validate                     # contrôle du HTML
git status                           # doit être propre : sinon le build a changé quelque chose, à commiter
```

Si `git status` n’est pas propre après le build, **ne pas publier avant d’avoir commité** : le serveur
recevrait des fichiers différents de ceux du dépôt.

## 2. Ce qu’il faut envoyer sur le serveur

| Envoyer | Ne pas envoyer |
|---|---|
| `index.html`, `articles/`, `legal/` | `node_modules/`, `.git/`, `dist/` |
| `assets/` : les 5 fichiers construits, images, polices | `scripts/`, `build.sh`, `postcss.config.js` |
| `contact.php`, `get_csrf_token.php` | `package.json`, `package-lock.json` |
| `.htaccess`, `robots.txt`, `sitemap.xml` | `*.md` (README, PLAN, AUDIT…), `CLAUDE.md` |

Notes :

- Les pages n’utilisent que les 5 fichiers construits (`style.min.css`, `home.min.css`,
  `critical.min.css`, `home.min.js`, `main.min.js`). Les sources (`assets/css/modules/`,
  `assets/js/modules/`, `style.css`, `main.js`…) ne servent à rien en ligne : ne pas les envoyer
  (cela évite aussi de les retrouver dans le nettoyage de l’étape 4).
- `.htaccess` est un fichier caché : vérifier que le client FTP affiche et envoie les fichiers cachés.
- Le dossier `logs/` est créé par `contact.php` au premier envoi en erreur ; ne pas l’envoyer
  (il contient des journaux locaux). `.htaccess` en interdit l’accès (403).
- **Ordre d’envoi** : d’abord `assets/` (nouveaux CSS/JS/images), ensuite les pages HTML. Ainsi, une
  visiteuse qui reçoit la nouvelle page trouve déjà les nouveaux fichiers qu’elle réclame.
- **Ne jamais remplacer une image ou une police sous le même nom** : le serveur les fait garder un
  an. Les renommer. (Les CSS et JS n’ont pas ce problème : leur `?v=` change à chaque modification.)

- **Première publication : ne rien supprimer sur le serveur.** Les anciens fichiers (`style.min.css`
  remplacé sous le même nom, `main.js` et ses modules dans `assets/js/modules/`…) restent en place :
  des pages ou des navigateurs encore en cache peuvent les réclamer. Voir « Nettoyage différé » plus bas.
- **Identifiants FTP** : jamais dans le dépôt (ni dans un fichier, ni dans un message de commit), et
  pas dans un document partagé. Utiliser **SFTP** si l’offre d’hébergement le permet (FTP simple envoie
  le mot de passe en clair).

**Qui publie, et par quel moyen : [À COMPLÉTER]** (décision D11 du PLAN : FTP manuel documenté, puis
automatisation éventuelle.)

## 3. Contrôler en ligne

Remplacer `?v=…` par les valeurs réellement présentes dans la page (les lire avec la première commande).

```bash
# 1. Quelles versions la page demande-t-elle ?
curl -s https://www.proxygirls.fr/ | grep -o '[a-z.]*min\.\(css\|js\)?v=[0-9a-f]*'

# 2. Page HTML : doit répondre 200 et « Cache-Control: no-cache »
curl -sI https://www.proxygirls.fr/ | grep -i -E '^(HTTP|cache-control|content-type)'
curl -sI https://www.proxygirls.fr/articles/ada-lovelace.html | grep -i -E '^(HTTP|cache-control)'

# 3. CSS versionné : doit répondre 200 et « Cache-Control: public, max-age=31536000, immutable »
curl -sI 'https://www.proxygirls.fr/assets/css/home.min.css?v=XXXXXXXX' | grep -i -E '^(HTTP|cache-control|content-type)'
curl -sI 'https://www.proxygirls.fr/assets/js/home.min.js?v=XXXXXXXX'   | grep -i -E '^(HTTP|cache-control|content-type)'
```

Résultat attendu :

| Adresse | Statut | `Cache-Control` |
|---|---|---|
| page HTML | `200` | `no-cache` |
| CSS ou JS avec `?v=` | `200` | `public, max-age=31536000, immutable` |

Autres contrôles :

- Tous les `?v=` relevés à l’étape 1 répondent `200` (jamais `404`) : sinon un fichier manque sur le serveur.
- `https://www.proxygirls.fr/logs/` répond `403`.
- Les 2 liens HelloAsso se testent **à la main** dans un navigateur (ils répondent 403 aux robots).
- Envoyer un message par le formulaire de contact et vérifier qu’il arrive.
- Le contrôle d’origine refuse un `Host` local : `curl -I -H 'Host: localhost' https://www.proxygirls.fr/get_csrf_token.php` doit répondre `403`.
- `X-XSS-Protection` n’apparaît plus : `curl -sI https://www.proxygirls.fr/ https://www.proxygirls.fr/get_csrf_token.php | grep -i x-xss` ne doit rien afficher.
- `X-Mailer` n’apparaît plus : c’est un en-tête du mail, pas de la réponse HTTP, donc `curl -I` ne le montre pas. Dans le message de test reçu, afficher les en-têtes complets (« Afficher l’original » dans Gmail) et vérifier qu’il n’y figure pas.

Si `Cache-Control` est absent ou différent : l’hébergeur n’applique pas `.htaccess` (module `mod_headers`
inactif ou `AllowOverride` désactivé). Le signaler à l’hébergeur avant d’aller plus loin : sans cela,
les visiteuses déjà venues risquent de garder d’anciennes pages.

## 4. Nettoyage différé (quelques semaines après la première publication)

Une fois la refonte stable en ligne (aucune page ne réclame plus d’ancien fichier, visiteuses ayant eu
le temps de renouveler leur cache), prévoir un nettoyage du serveur. À faire **après** avoir de
nouveau téléchargé une sauvegarde. Fichiers de l’ancien site que les nouvelles pages n’utilisent plus
(à confirmer en comparant avec la liste réelle du serveur) :

| Fichier ou dossier | Remplacé par |
|---|---|
| `assets/js/main.js` | `assets/js/main.min.js` |
| `assets/js/modules/` (anciens modules JS) | regroupés dans `home.min.js` et `main.min.js` |
| `assets/css/style.css`, `assets/css/critical.css` (versions non minifiées) | `style.min.css`, `critical.min.css` |
| `assets/css/modules/` (sources CSS) | regroupés dans les `.min.css` |

`style.min.css` **ne se supprime pas** : il est toujours utilisé (avec un `?v=`). Ne rien supprimer
d’autre que ce qui figure dans cette liste sans l’avoir vérifié sur le serveur.

## 5. Revenir en arrière

Remettre en ligne le commit précédent (`git switch --detach <commit>`, puis reprendre l’étape 2).
Les anciens fichiers CSS/JS redonnent leurs anciens `?v=` : aucun cache à vider.
