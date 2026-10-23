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
| `contact.php`, `ratelimit.php`, `get_csrf_token.php` | `package.json`, `package-lock.json` |
| `logs/.htaccess` (le seul fichier de `logs/`) | `tests/`, le reste de `logs/` |
| `.htaccess`, `robots.txt`, `sitemap.xml` | `*.md` (README, PLAN, AUDIT…), `CLAUDE.md` |

Notes :

- Les pages n’utilisent que les 5 fichiers construits (`style.min.css`, `home.min.css`,
  `critical.min.css`, `home.min.js`, `main.min.js`). Les sources (`assets/css/modules/`,
  `assets/js/modules/`, `style.css`, `main.js`…) ne servent à rien en ligne : ne pas les envoyer
  (cela évite aussi de les retrouver dans le nettoyage de l’étape 4).
- `.htaccess` est un fichier caché : vérifier que le client FTP affiche et envoie les fichiers cachés.
- Le dossier `logs/` contient des fichiers locaux (journaux) qu’il ne faut pas envoyer, **sauf
  `logs/.htaccess`**, qui refuse tout accès web au dossier (`Require all denied`). Le serveur y crée
  lui-même `ratelimit.json` (limite d’envois par adresse, 5 par heure) et `.ratelimit_salt` (sel secret
  des empreintes d’adresses) au premier message. Si `logs/.htaccess` manque, le sel serait lisible depuis
  le web.
- **Avant de publier 2.1a : vérifier que `REMOTE_ADDR` est bien l’adresse de la visiteuse.** Si le
  serveur voit l’adresse d’un proxy ou d’un répartiteur de charge, toutes les visiteuses partageraient
  le même quota de 5 messages par heure. Contrôle :
  1. Créer en local un fichier PHP **au nom aléatoire** (par exemple `ip-k7q2m9x4.php`) contenant
     uniquement `<?php echo $_SERVER['REMOTE_ADDR'];`.
  2. L’envoyer à la racine du site, puis l’ouvrir **depuis un téléphone en 4G** (wifi coupé, pour ne pas
     passer par la même box que l’ordinateur).
  3. Comparer l’adresse affichée à celle d’un site « quelle est mon IP » ouvert sur le même téléphone
     (en IPv6, comparer les 4 premiers groupes, qui forment le /64).
  4. **Supprimer immédiatement le fichier du serveur**, puis vérifier avec `curl -sI` qu’il répond `404`.
  Si l’adresse affichée est celle d’un proxy (différente de celle du téléphone), **ne pas publier 2.1a**
  et le signaler : il faudrait lire l’adresse dans un en-tête de l’hébergeur, ce qui ne se fait qu’après
  avoir confirmé lequel est fiable.
- **Ordre d’envoi pour la limite d’envois (2.1a)** : d’abord `logs/.htaccess` (créer le dossier `logs/`
  sur le serveur si besoin), vérifier qu’il refuse l’accès, **ensuite** `ratelimit.php`, puis
  `contact.php`. Ne jamais envoyer `contact.php` avant `logs/.htaccess` et `ratelimit.php`.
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
- **Page 404 (1.7)** : `curl -sI https://www.proxygirls.fr/page-inexistante | grep -i '^HTTP'` doit renvoyer `404`.
  Ouvrir ensuite cette adresse dans le navigateur : la page affichée doit être la nôtre (« Oups, cette page
  s’est perdue en chemin. », avec la licorne), jamais le message d’Apache « error was encountered while trying
  to use an ErrorDocument ». Sinon, vérifier que `404.html` est bien sur le serveur, à la racine.
- **En-têtes sur les erreurs (2.22)** : `curl -sI https://www.proxygirls.fr/page-inexistante | grep -i -E '^(HTTP|content-security-policy|strict-transport-security)'` doit afficher `404`, `Content-Security-Policy` et `Strict-Transport-Security`.
  Doublons sur `contact.php` : `curl -sI https://www.proxygirls.fr/contact.php` doit répondre `405` (requête non POST), et chaque en-tête de sécurité doit y figurer **une seule fois** :
  `curl -sI https://www.proxygirls.fr/contact.php | grep -i -E '^(content-security-policy|referrer-policy|permissions-policy|x-content-type-options|x-frame-options|strict-transport-security)' | cut -d: -f1 | tr 'A-Z' 'a-z' | sort | uniq -c`
  doit afficher `1` devant chacun des six noms. Si un doublon apparaît en ligne, le noter et le traiter avec 2.5 (CSP définie à un seul endroit).
  Aucun doublon sur le formulaire : `curl -sI https://www.proxygirls.fr/get_csrf_token.php | grep -i -E '^(content-security-policy|x-frame-options|x-content-type-options|strict-transport-security)' | sort | uniq -d` ne doit rien afficher.
- `https://www.proxygirls.fr/logs/` répond `403`, ainsi que les fichiers précis :
  `curl -sI https://www.proxygirls.fr/logs/ratelimit.json https://www.proxygirls.fr/logs/.ratelimit_salt https://www.proxygirls.fr/logs/contact_errors.log | grep -i '^HTTP'`
  doit afficher trois `403` (à faire **avant** d’envoyer `contact.php`, puis de nouveau après le message de test).
- **Limite d’envois (2.1a), à contrôler après un message de test** envoyé depuis le site : avec le client
  FTP, vérifier que `logs/ratelimit.json` **a été créé** (et `logs/.ratelimit_salt` avec lui), et que
  les trois adresses ci-dessus répondent toujours `403`. Si le fichier n’apparaît pas, la limite est
  inactive sans que le formulaire le montre (le formulaire continue d’envoyer) : chercher « [RATELIMIT] »
  dans le journal d’erreurs PHP de l’hébergeur (droits d’écriture sur `logs/`).
- **Longueur du message en caractères (2.10)** : `contact.php` compte les caractères avec `mb_strlen`, ou
  avec un repli si l’extension `mbstring` manque chez l’hébergeur. Contrôle en ligne : un message de
  10 lettres accentuées (« éééééééééé ») doit être accepté, un message de 5 lettres accentuées refusé
  (« Le message doit contenir au moins 10 caractères. »).
- **Fichiers internes inaccessibles** : ces adresses doivent répondre `403` (la règle du `.htaccess`
  répond `403` même si le fichier n’existe pas sur le serveur, ce qui prouve qu’elle est active) :
  ```bash
  for u in PLAN.md AUDIT.md README.md CLAUDE.md package.json package-lock.json tests/ scripts/version.js .claude/settings.json node_modules/ .git/config; do
    printf '%s ' "$u"; curl -s -o /dev/null -w '%{http_code}\n' "https://www.proxygirls.fr/$u"
  done
  ```
  Et ces pages doivent toujours répondre `200` : `/`, `/articles/ada-lovelace.html`,
  `/legal/mentions-legales.html`, `/get_csrf_token.php` (avec `-H 'Origin: https://www.proxygirls.fr'`).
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
