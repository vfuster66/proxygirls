# Audit SEO et visibilité IA (GEO) — ProxyGirl's

**Date :** 21 octobre 2026 · **Site :** https://www.proxygirls.fr · **Dépôt :** `/Users/virginie/proxygirls` (branche `refonte-charte`)
**Écrit pour :** les bénévoles de l'association, sans prérequis technique.
**Règle suivie :** aucun fichier du projet n'a été modifié. Seul ce rapport a été créé.

> **À lire d'abord : deux versions du site coexistent.**
> - **Le site en ligne** correspond à l'ancienne version (dernier commit). Ses fichiers `home.css`, `home.js` renvoient une erreur 404 : la refonte n'est **pas publiée**.
> - **Le dossier de travail** contient la refonte (nouvel `index.html`, section « Adhérer et soutenir », etc.), non commitée.
> - Quand un constat dit **« en ligne »**, il décrit l'ancien site. Quand il dit **« refonte »**, il décrit les fichiers locaux. Les numéros de ligne renvoient aux fichiers locaux, sauf mention « (en ligne) ».

## Petit lexique (les termes reviennent partout)

- **SEO** : référencement naturel, c'est-à-dire apparaître dans Google/Bing sans payer.
- **GEO** (Generative Engine Optimization) : faire en sorte que ChatGPT, Perplexity, Claude, Gemini, Google AI Overviews ou Copilot **connaissent et citent** l'association dans leurs réponses.
- **Robot / crawler** : programme qui visite les sites pour les lire. Google a le sien, les IA aussi.
- **robots.txt** : petit fichier à la racine du site qui dit à chaque robot ce qu'il peut visiter.
- **sitemap.xml** : la liste des pages du site, donnée aux moteurs pour qu'ils n'en oublient aucune.
- **Balise `title`** : le titre bleu cliquable dans Google. **Meta description** : le texte gris dessous.
- **Canonical** : balise qui indique l'adresse « officielle » d'une page (évite les doublons).
- **Données structurées / JSON-LD / schema.org** : étiquettes invisibles dans la page qui disent aux machines « ceci est une association, ceci est un événement ». JSON-LD est le format utilisé, schema.org le vocabulaire.
- **Core Web Vitals** : 3 mesures de Google sur le confort de la page : **LCP** (vitesse d'affichage du plus gros élément, bon < 2,5 s), **CLS** (la page « saute » pendant le chargement, bon < 0,1), **INP** (réactivité aux clics, bon < 200 ms).
- **Lighthouse** : outil gratuit de Google qui note une page.
- **NAP** : Nom, Adresse, Phone (téléphone) : les coordonnées, qui doivent être identiques partout.
- **E-E-A-T** : Expérience, Expertise, Autorité, Fiabilité : ce que Google (et les IA) cherchent pour juger si un site est digne de confiance.
- **Entité** : un « objet » que les machines savent identifier sans ambiguïté (une organisation, une personne, un lieu). Être une entité reconnue = les IA savent qui vous êtes.
- **llms.txt** : proposition récente de fichier qui présente un site aux IA. **Ce n'est pas un standard adopté** par tous les assistants (voir partie 5).

---

## 0. Ce que je n'ai pas pu vérifier (et comment le faire vous-mêmes)

| Sujet | Pourquoi je ne peux pas | Procédure |
|---|---|---|
| Positions dans Google | Dépend de la localisation et de l'historique, pas mesurable depuis ici | Google Search Console → *Performances* → onglet *Requêtes* (voir partie 6) |
| Réponses actuelles des IA | Elles varient d'un jour à l'autre et d'une personne à l'autre | Protocole de la partie 5.5 (15 questions, tableau de suivi) |
| Fiche Google Business Profile | Je n'ai pas accès à votre compte Google | Chercher « ProxyGirl's Perpignan » sur Google Maps ; sur https://business.google.com, voir si une fiche existe/est revendiquée |
| Journal officiel des associations, RNA, Wikidata | Non vérifié de manière fiable | Chercher « ProxyGirl » sur https://www.journal-officiel.gouv.fr/associations/ et sur https://www.wikidata.org |
| Cohérence des profils LinkedIn / Instagram / Facebook | Accès limité (connexion demandée) | Comparer à la main avec la checklist NAP de la partie 3 |

**Un indice, à prendre avec prudence :** une recherche web « ProxyGirl's association Perpignan femmes numérique 42 » (un seul moteur, depuis les États-Unis) n'a **rien** retourné sur l'association : des résultats sur d'autres associations (Girlz in web, ESTIMnumérique) mais pas ProxyGirl's. Ce n'est pas une preuve (un seul test), mais cela correspond au diagnostic : l'entité est très peu présente en dehors de votre propre site.

---

## 1. Synthèse

### Notes sur 10

| Axe | Note | En une phrase |
|---|---|---|
| SEO technique | **6,5 / 10** | Bases saines (https, redirections, canonical, sitemap, Lighthouse SEO = 100/100) mais pages instables au chargement (CLS 0,43 et 1,65) et refonte non publiée |
| Contenu / on-page | **3,5 / 10** | Une seule vraie page de contenu ; actualités et portraits non accessibles par une URL propre ; titres/descriptions trop longs ou génériques |
| SEO local | **2,5 / 10** | Nom et ville présents, mais aucune adresse, aucun numéro RNA, pas de fiche ni de référencement externe constatés |
| Données structurées | **5 / 10** | `Organization` correcte sur l'accueil, `Article` + `BreadcrumbList` sur les portraits ; manquent WebSite, Event, Person, FAQ, fondatrices, `sameAs` enrichi |
| Visibilité IA (GEO) | **3 / 10** | Aucun blocage des robots IA (bien) et du texte lisible sans JavaScript ; mais pas de llms.txt, entité floue (« proxy »), peu de faits citables, aucune source tierce |

### Les 5 actions prioritaires

1. **Publier la refonte** (aujourd'hui les visiteurs et les robots voient l'ancien site) et **corriger les sauts de mise en page** (CLS) sur l'accueil et les portraits. → constats T1, T2.
2. **Créer des pages dédiées** : une URL par actualité et par portrait de la femme du mois, une page « Nos actions », une page « Nous rejoindre », une **FAQ**. → C1 à C5.
3. **Écrire une définition officielle de l'association** (une phrase de référence, nom écrit toujours « ProxyGirl's », faits datés) et l'afficher en haut de l'accueil, dans les mentions légales, sur les réseaux. → G1, G2.
4. **Ajouter les données structurées complètes** (Organization enrichie, WebSite, Event, FAQPage…) et **un fichier llms.txt**. → D1 à D4, G3.
5. **Sortir du site : annuaires et liens entrants** (Journal officiel des associations, Région Occitanie, 42, BPCE-SI, Webedia, presse locale, Wikidata) et mettre en place Search Console + Bing. → L1 à L4, M1.

---

## 2. Tableau de tous les constats

Impact : Fort / Moyen / Faible. Effort : S (< 1 h), M (une demi-journée), L (plusieurs jours).

| ID | Partie | Constat | Fichier:ligne | Impact | Effort | Recommandation |
|---|---|---|---|---|---|---|
| T1 | Technique | **Refonte non publiée** : en ligne, `assets/css/home.css`, `assets/js/home.js` répondent 404 | `index.html:64`, `index.html:487` | Fort | S | Lancer `./build.sh`, vérifier `dist/`, déployer **avant** de publier le nouvel `index.html` |
| T2 | Technique | **CLS (sauts de mise en page) : 0,433 sur l'accueil, 1,654 sur un portrait** (mesure Lighthouse mobile, site en ligne). Seuil « bon » : 0,1 | `articles/ada-lovelace.html:20-26, 55-60` (CSS chargé en différé `media="print"`), `<link>` CSS dupliqués | Fort | M | Voir §4.1 : inliner le CSS critique, ne charger le CSS principal qu'une fois, fixer `width/height` des images |
| T3 | Technique | Pages d'articles : les feuilles de style `critical.min.css` et `style.min.css` sont déclarées **deux fois** (lignes 15-23 puis 56-62) | `articles/ada-lovelace.html:15-23, 56-62` (idem les 12 portraits) | Moyen | S | Supprimer le second bloc |
| T4 | Technique | `robots.txt` : la règle `Disallow: /*.map` est séparée de `User-agent` par une ligne `Sitemap` et des lignes vides ; selon les robots elle peut être ignorée. Aucun robot IA n'est mentionné | `robots.txt:1-6` | Faible | S | Réécrire (voir §5.1) |
| T5 | Technique | `sitemap.xml` : **valide, 14 URL, déclaré dans robots.txt** ✔. Mais `lastmod` figé au 2025-11-23, `changefreq/priority` ignorés par Google, URL en `.html` | `sitemap.xml:9` | Faible | S | Mettre à jour les dates à chaque publication ; ajouter les futures pages |
| T6 | Technique | Redirections : `http→https`, `sans www→www` : **OK** (301, une seule étape). Une URL inexistante renvoie le code 404 mais **la page d'erreur est cassée** (« error was encountered while trying to use an ErrorDocument ») — correction du 21/10/2026 | `.htaccess:3-8` | Faible | S | Créer une page 404 aux couleurs du site avec liens vers l'accueil/portraits |
| T7 | Technique | **Accueil, actualités** : le texte des 3 actualités est bien dans le HTML (dans des `<dialog>`), donc lisible par les robots, mais sans URL propre ni titre indexable : impossible de les citer ou les partager individuellement | `index.html:388-443` | Fort | M | Une page par actualité (§4.2, C3) |
| T8 | Technique | **Femme du mois chargée en JavaScript** : dans la refonte, seule Barbara Liskov est dans le HTML (par défaut), le reste vient de `femmes-data.js`. **En ligne**, le carrousel est **vide** dans le HTML initial (`<div class="carousel-track">` sans contenu) | `index.html:188-202`, `assets/js/modules/femme-du-mois.js:10-30` ; en ligne `index.html:645-648` | Fort | M | Les 12 portraits ont déjà leur page (`articles/`) : **les relier par une liste de liens en HTML pur** (§4.2) |
| T9 | Technique | Femme du mois « du mois » calculée avec la date du navigateur (`getMonth()`), alors que le HTML affiche en dur « octobre 2026 / Barbara Liskov » : un robot et un visiteur peuvent voir deux mois différents | `femme-du-mois.js:14-19`, `index.html:192-193` | Moyen | S | Générer le portrait du mois côté fichier (pas côté navigateur) ou retirer la mention de mois du HTML statique |
| T10 | Technique | Aucun lien vers les 12 portraits dans le HTML de l'accueil (seul « En savoir plus sur Barbara Liskov »). Les 11 autres sont **orphelines** pour un robot qui n'exécute pas JS (elles ne sont retrouvées que par le sitemap) | `index.html:195` | Fort | S | Liste « Tous les portraits » en HTML (§4.2) |
| T11 | Technique | Liens internes absolus (`/`, `/#femme`) et relatifs (`../legal/…`) mélangés ; l'`index.html` de la refonte utilise des chemins relatifs `./assets/...` | `articles/*.html:~100`, `index.html:47,52` | Faible | S | Uniformiser en chemins absolus (`/assets/...`) |
| T12 | Technique | Langue `lang="fr"` ✔, encodage `UTF-8` ✔. Pas de `hreflang` : **inutile** (site monolingue) | `index.html:2,4` | — | — | Ne rien faire |
| T13 | Technique | Favicon en `.webp` : mal supporté par certains navigateurs/moteurs ; Google préfère PNG/ICO/SVG ≥ 48 px | `index.html:47` | Faible | S | Ajouter `favicon.ico` + PNG 192 px |
| T14 | Technique | Police `JetBrainsMono.woff2` et `licorne.ico` non suivis par Git (fichiers « ?? ») : risque d'oubli au déploiement | `git status` | Moyen | S | `git add` avant déploiement |
| C1 | Contenu | **Title de l'accueil** générique : « ProxyGirl's - Le numérique accessible à toutes » (46 car.) : ni ville, ni « association », ni public | `index.html:13` | Fort | S | Voir §4.3 |
| C2 | Contenu | **Meta descriptions trop longues** : accueil 166 car., 8 portraits > 160 car. (jusqu'à 177). Google coupe vers 155-160 | `index.html:7-10`, `articles/*.html:6-10` | Moyen | S | Réécrire à 120-155 car. |
| C3 | Contenu | Un seul `h1` par page ✔, mais le h1 de l'accueil, « Le numérique, accessible à toutes. », **ne contient ni le nom, ni la ville, ni « association »** | `index.html:94-97` | Fort | S | Voir §4.3 |
| C4 | Contenu | Hiérarchie des titres : `h3 "Nos actions"` caché (`sr-only`) puis `h3` des cartes ; titres des actualités en `h3` ; contenus de `<dialog>` en `h2`/`h3` → deux `h2` supplémentaires cachés dans la page | `index.html:145`, `index.html:392,412,430` | Moyen | S | Les dialogues disparaissent si chaque actualité a sa page |
| C5 | Contenu | **Quasi aucune page de contenu propre à l'association** : pas de « Nos actions », « Nous rejoindre », « Partenaires », « FAQ », « Presse », « Actualités » | — | Fort | L | Arborescence cible §4.4 |
| C6 | Contenu | Les portraits parlent de femmes célèbres (utile, mais sur ce sujet Wikipédia, Britannica, etc. dominent). Valeur propre à ProxyGirl's faible : pas d'angle local, pas de lien avec les actions | `articles/*.html:121-180` | Moyen | M | Ajouter un bloc « Pourquoi elle nous inspire » + un lien vers « Rejoindre ProxyGirl's » ; viser les requêtes « femme informaticienne célèbre » *en complément*, pas en priorité |
| C7 | Contenu | Alt des images : **bons** sur les portraits et événements. Mais l'image « Groupe de femmes en formation » (`ImageExemple.webp`) est un nom de fichier générique **et** probablement une image d'exemple, à vérifier | `index.html:176` | Faible | S | Renommer : `atelier-numerique-proxygirls-perpignan.webp` ; vérifier qu'elle représente vraiment l'association |
| C8 | Contenu | Noms de fichiers d'images peu descriptifs (`barcelone1.webp`, `bp.webp`, `Slice_1.webp`) | `assets/img/**` | Faible | S | `visite-barcelone-proxygirls-2025.webp` (date réelle à confirmer) |
| C9 | Contenu | Maillage interne pauvre : portraits → accueil seulement ; pas de « portrait précédent/suivant » ni de lien portrait → portrait | `articles/*.html:~170` | Moyen | S | Ajouter « Découvrez aussi : … » (3 liens) |
| C10 | Contenu | Ancres de liens vagues : « En savoir plus », « Lire le récit », « Lire l'annonce » | `index.html:195,218,225,232` | Faible | S | « Lire le récit de la visite chez BPCE-SI » |
| C11 | Contenu | Pied de page des portraits : « © ProxyGirl's - 2024 » ; l'accueil dit 2026 → incohérence, donne un air d'abandon | `articles/ada-lovelace.html:~270` | Faible | S | Mettre l'année courante |
| L1 | Local | **Aucune adresse postale, aucun n° RNA/SIREN, aucun téléphone** sur le site. L'adresse JSON-LD ne contient que « Perpignan, Occitanie » | `index.html:461-466` | Fort | S | Compléter après accord de l'association (§6) |
| L2 | Local | Mentions légales **incomplètes** : pas de nom du directeur de la publication, pas d'hébergeur nommé (« disponible sur demande », alors que la loi LCEN impose de le nommer : o2switch d'après les en-têtes), pas de RNA, pas d'adresse du siège | `legal/mentions-legales.html:60-75` | Fort | S | Compléter (§4.5) — cela sert aussi la confiance (E-E-A-T) |
| L3 | Local | Aucune fiche Google Business Profile vérifiable ici | — | Moyen | M | Voir §3.2 |
| L4 | Local | Pas de présence constatée dans les annuaires officiels/associatifs (non vérifiable ici, indice : aucune réponse de recherche) | — | Fort | M | Liste §3.3 |
| L5 | Local | Variantes du nom : « ProxyGirl's » (site), « ProxyGirl’s » (apostrophe typographique dans la refonte), `proxygirl-s` (LinkedIn/HelloAsso), `proxygirls66` (Instagram), `proxygirls.fr` (domaine) | `index.html:71` vs `:451` | Moyen | S | Fixer une forme officielle (§5.3) |
| L6 | Local | Page Facebook identifiée par un numéro (`profile.php?id=61551244190491`) : pas d'URL lisible, souvent un profil et non une Page | `index.html:270` | Faible | S | Vérifier que c'est bien une *Page* ; demander un nom d'utilisateur |
| D1 | Données struct. | `Organization` présente sur l'accueil ✔ mais : type trop générique (mieux : `NGO`), **pas de fondatrices**, pas de `areaServed`, `sameAs` sans Wikidata/HelloAsso, `foundingDate` « 2024 » à confirmer, `contactPoint.areaServed` « FR » | `index.html:447-485` | Moyen | S | JSON-LD §4.6-A |
| D2 | Données struct. | `WebSite` absent | `index.html` | Faible | S | §4.6-B |
| D3 | Données struct. | Portraits : `Article` correct mais `author` = Organization, `datePublished` identique pour les 12 (« 2024-01-01 », probablement inventée), pas de `about: Person` | `articles/ada-lovelace.html:281-308` | Moyen | M | §4.6-E (dates réelles à demander) |
| D4 | Données struct. | `BreadcrumbList` sur les portraits : OK mais saute le niveau « Femmes inspirantes » qui n'existe pas | `articles/ada-lovelace.html:310-330` | Faible | S | À ajuster avec la nouvelle arborescence |
| D5 | Données struct. | `Event` (BPCE-SI, Webedia, Barcelone) et `FAQPage` : absents | — | Moyen | M | §4.6-C, D |
| D6 | Données struct. | `<script type="application/ld+json" nonce="proxygirls">` : le `nonce` fixe n'a aucun effet de sécurité (la CSP du `.htaccess` ne l'utilise pas) — sans conséquence SEO | `index.html:447` | Faible | S | Retirer l'attribut |
| G1 | GEO | **Robots IA : aucun bloqué** ✔ (`User-agent: *` / `Allow: /`). Tous peuvent donc lire le site, y compris ceux qui entraînent les modèles | `robots.txt:1-2` | Moyen | S | Politique explicite §5.1 |
| G2 | GEO | **Aucun `llms.txt`** (404 en ligne) | racine | Moyen | S | §5.2 |
| G3 | GEO | **Entité floue** : « proxy » évoque les serveurs ; aucune phrase de définition complète en haut de page (qui, où, depuis quand) ; le mot « association » n'est que dans un badge | `index.html:93-98` | Fort | S | Phrase de référence §5.3 |
| G4 | GEO | Peu de **faits citables** : pas de date de création, pas de chiffres (membres, événements), pas de noms des fondatrices, actions décrites en une phrase | `index.html:137-166` | Fort | M | §5.4 + liste de questions à l'association |
| G5 | GEO | Aucune FAQ | — | Fort | M | 12 questions rédigées §5.4 |
| G6 | GEO | Pas de signaux E-E-A-T : pas de page « Équipe/Fondatrices », pas de mentions presse (alors que **France Bleu** apparaît en photo), dates de mise à jour absentes sur l'accueil | `index.html:174` | Fort | M | §5.4 |
| G7 | GEO | Aucune source tierce constatée (Wikidata, annuaires, presse) | — | Fort | L | §3.3, §5.3 |
| M1 | Mesure | Aucun outil de mesure d'audience ni Search Console/Bing vérifiables dans le code (aucune balise de vérification) | `index.html` (head) | Moyen | S | §6 |
| M2 | Mesure | Formulaire : `contact.php` répond 405 à un GET (normal) ; les sources de trafic ne sont pas mesurées | `contact.php` | Faible | S | §6 |

---

## 3. SEO local (partie 3)

### 3.1 Cohérence NAP (nom, adresse, téléphone)

État constaté dans le code :

| Élément | Site | Observation |
|---|---|---|
| Nom | « ProxyGirl's » (partout), « ProxyGirl’s » (refonte, apostrophe courbe) | À unifier |
| Adresse | « Perpignan, Occitanie, France » | Pas de rue ni de code postal. Normal pour une association sans local, mais le siège social légal est connu de l'association (déclaré en préfecture) |
| Téléphone | Aucun | Facultatif ; l'e-mail suffit si cohérent partout |
| E-mail | `contact@proxygirls.fr` (site, JSON-LD, mentions) ✔ | Cohérent |
| Réseaux | LinkedIn `proxygirl-s`, Instagram `proxygirls66`, Facebook `id=6155…` | À comparer à la main |

**Checklist à faire vous-mêmes** (chaque profil doit afficher *exactement* : nom « ProxyGirl's », « Association loi 1901, Perpignan (Pyrénées-Orientales, Occitanie) », même e-mail, lien vers https://www.proxygirls.fr, même phrase de présentation §5.3) :
- [ ] LinkedIn — [ ] Instagram — [ ] Facebook — [ ] HelloAsso — [ ] Journal officiel des associations — [ ] fiche 42 / partenaires.

### 3.2 Google Business Profile (fiche Google Maps)

- **Pertinence :** Google réserve les fiches aux entités qui reçoivent du public à une adresse, ou qui se déplacent chez les clients (zone de service). Une association **sans local ouvert au public** ne peut en principe pas obtenir de fiche avec adresse affichée. Si un lieu fixe accueille les rencontres (par ex. dans l'école), il faut l'accord du lieu et respecter les règles de Google.
- **Recommandation :** **ne pas forcer** la création d'une fiche si l'association n'a pas de permanence. À la place : soigner les profils LinkedIn/HelloAsso/Facebook, Wikidata, annuaires (3.3). Si l'association tient des permanences régulières à une adresse précise, créer une fiche catégorie « Association ou organisation » en indiquant les horaires réels.
- **Vérifier** : chercher votre nom sur Google Maps ; si une fiche « suggérée par des utilisateurs » existe, la revendiquer.

### 3.3 Où faire référencer l'association

| Priorité | Annuaire / site | Intérêt |
|---|---|---|
| 1 | **Journal officiel des associations (JOAFE)** — fiche officielle avec n° RNA | Source d'autorité n° 1 ; les IA et moteurs s'y fient |
| 1 | **HelloAsso** (déjà utilisé pour les adhésions) : compléter la page publique de l'association avec description, logo, site | Lien sortant fiable |
| 1 | **LinkedIn / Instagram / Facebook** : même description, lien vers le site | `sameAs` de la partie 4 |
| 2 | **Région Occitanie** : page du Budget participatif 2024 (lauréats) — demander que le nom soit lié au site | Source institutionnelle |
| 2 | **Ville de Perpignan / annuaire des associations**, éventuellement Perpignan Méditerranée Métropole | Local |
| 2 | **42 Perpignan** (site/réseaux de l'école) : page « associations étudiantes » ou actualité | Lien thématique très pertinent |
| 2 | **BPCE-SI, Webedia** : article ou mention du partenariat avec lien (ils ont accueilli/organisé vos rencontres) | Preuve et lien |
| 3 | **Réseaux femmes et numérique** (à contacter pour inscription ou partenariat : Femmes@Numérique, Social Builder, Women in Tech, Girlz in web…) | Leurs critères d'inscription sont à vérifier sur leurs sites |
| 3 | **Presse locale : L'Indépendant, France Bleu Roussillon** (vous êtes déjà passées sur France Bleu : photo sur le site) | Retrouver le lien de l'émission/article et l'ajouter à la page « Presse » |
| 3 | **Wikidata** : créer un élément « ProxyGirl's » (une fois 2-3 sources indépendantes disponibles : JO, presse, Région) | Reconnu par Google et les IA comme base de faits |
| 3 | Annuaires associatifs (ex. « Net1901 », « Annuaire des associations » régionaux), annuaire des écoles du numérique locales | Citations NAP |

### 3.4 Stratégie de liens entrants (backlinks) réaliste

Un lien entrant est un lien d'un autre site vers le vôtre. Pour une association, viser **peu, mais qualifiés** :
1. **Partenaires déjà acquis** : 42 Perpignan, Région Occitanie, BPCE-SI, Webedia → demander un lien dans leur article/page projet (faire un petit message type avec le texte de référence §5.3 et l'URL à lier).
2. **Presse** : proposer un communiqué clair (chiffres réels + date d'événement + contact) à L'Indépendant, France Bleu Roussillon, médias étudiants ; renvoyer vers la page de l'événement.
3. **Écoles et lycées** locaux : proposer une intervention + une mention sur leur page orientation.
4. **Annuaires** de la table ci-dessus.
5. **Ne pas** acheter de liens ni inscrire le site dans des annuaires généralistes douteux (risque de pénalité).

Objectif raisonnable à 3 mois : **8 à 12 liens** de sites reconnus (institutions, partenaires, presse).

---

## 4. Détail SEO technique, contenu et données structurées

### 4.1 Performance et Core Web Vitals (mesure Lighthouse mobile, site en ligne, 21/10/2026)

| Page | Perf. | SEO | LCP | CLS | TBT* |
|---|---|---|---|---|---|
| Accueil | 81 | **100** | 1,2 s ✔ | **0,433 ✘** | 0 ms ✔ |
| Portrait (Ada Lovelace) | 75 | **100** | 1,7 s ✔ | **1,654 ✘** | 0 ms ✔ |

\*TBT (Total Blocking Time) est le « cousin laboratoire » de l'INP (le vrai INP ne se mesure qu'avec de vrais visiteurs : voir Search Console → *Signaux Web essentiels*).

**Lecture :** la vitesse est bonne, mais la page **bouge pendant le chargement** (CLS très au-dessus du seuil de 0,1). Cause principale sur les portraits : le CSS principal est chargé de façon différée (`media="print"` puis bascule), donc la mise en page est reconstruite une fois chargé, et il est déclaré deux fois.

**Correctif pour `articles/*.html`** (remplacer les lignes 15-23 **et** 56-62 par un seul bloc, dans `<head>`) :

```html
<link rel="stylesheet" href="/assets/css/critical.min.css" />
<link rel="stylesheet" href="/assets/css/style.min.css" />
```

Puis, pour les autres sources de décalage : donner `width` et `height` à **toutes** les images (les portraits les ont déjà), et réserver la place de l'image du héros dans le CSS (`aspect-ratio`). À re-mesurer après correction avec :
`npx lighthouse https://www.proxygirls.fr/articles/ada-lovelace.html --only-categories=performance --form-factor=mobile`.

### 4.2 Contenus cachés dans des fenêtres modales ou chargés en JavaScript

**Constat (vérifié dans le HTML brut du site en ligne et de la refonte) :**

| Contenu | Visible dans le HTML initial ? | Problème |
|---|---|---|
| Actualités (3) | **Oui**, dans des `<dialog>` ou `div.modal` | Lisibles, mais **sans URL propre** : impossible à citer, partager, indexer individuellement ; les robots donnent moins de poids à un texte caché derrière un bouton |
| Femme du mois (refonte) | **Une seule** (Barbara Liskov) | Les 11 autres sont injectées par JavaScript |
| Femme du mois (en ligne) | **Non** (conteneur vide) | Invisible pour tout robot n'exécutant pas JS (la plupart des robots IA) |
| 12 pages portraits | Oui, en HTML | ✔ Mais peu reliées depuis l'accueil (T10) |

**Recommandations (par ordre d'efficacité) :**

1. **Une page par actualité** : `/actualites/visite-bpce-si-saint-esteve/`, `/actualites/meetup-women-at-webedia/`, `/actualites/budget-participatif-region-occitanie/`, et une page liste `/actualites/`. Sur l'accueil, la carte devient un simple lien `<a href>` vers cette page.
2. **Une page par portrait** : elles existent (`/articles/…`). Les regrouper sous `/femmes-inspirantes/` avec une page liste (HTML pur, 12 liens + 1 phrase chacune).
3. **Sur l'accueil, ajouter dans le HTML** (sans JavaScript) :

```html
<p class="liste-portraits">Tous les portraits :
  <a href="/articles/ada-lovelace.html">Ada Lovelace</a> ·
  <a href="/articles/grace-hopper.html">Grace Hopper</a> ·
  <a href="/articles/katherine-johnson.html">Katherine Johnson</a> ·
  <!-- … les 12 -->
</p>
```

4. **Garder les redirections** si les URL changent : `.htaccess` → `RedirectPermanent /articles/ada-lovelace.html https://www.proxygirls.fr/femmes-inspirantes/ada-lovelace/` (à faire seulement si vous renommez ; sinon laissez `/articles/`).

### 4.3 Balises title et meta description — proposées

Règles : title ≤ 60 caractères, description 120-155 caractères, nom + ville + mot « association » + public.

**Accueil** (`index.html:13` et `:7-10`) :
```html
<title>ProxyGirl's – Association femmes et numérique à Perpignan</title>
<meta name="description" content="ProxyGirl's, association de Perpignan qui fait découvrir les métiers du numérique aux femmes : rencontres, visites d'entreprises, soutien aux étudiantes." />
```
(≈ 58 et 150 caractères.) Mettre à jour aussi `og:title`, `og:description`, `twitter:*`.

**H1 de l'accueil** (`index.html:94-97`) — garder le slogan mais ajouter le nom et la ville, par exemple :
```html
<h1>
  <span class="ligne">ProxyGirl's, l'association qui rend</span>
  <span class="surligne">le numérique accessible aux femmes à Perpignan.</span>
</h1>
```

**Mentions légales** : title « Mentions légales – ProxyGirl's, association de Perpignan » ; description 62 car. actuellement : l'étendre à 110-150 car.

**Portraits** — modèle `Prénom Nom : [apport en 5 mots] | ProxyGirl's` ; exemple :

| Page | Title proposé | Meta description proposée (à valider) |
|---|---|---|
| Ada Lovelace | Ada Lovelace, première programmeuse de l'histoire | Ada Lovelace a écrit en 1843 le premier algorithme destiné à une machine. Son portrait, par l'association ProxyGirl's de Perpignan. |
| Barbara Liskov | Barbara Liskov, prix Turing et programmation objet | Barbara Liskov, prix Turing, a introduit le principe de substitution qui porte son nom. Un portrait inspirant proposé par ProxyGirl's. |
| (les 10 autres) | même modèle | 120-155 car., une information factuelle + « ProxyGirl's » |

(Chaque fait à confirmer par l'association avant publication.)

### 4.4 Mots-clés cibles (25 requêtes)

| # | Requête | Intention | Public |
|---|---|---|---|
| 1 | association femmes numérique Perpignan | Information | Tous |
| 2 | association femmes tech Perpignan | Information | Tous |
| 3 | ProxyGirl's Perpignan | Marque | Tous |
| 4 | ProxyGirls association 42 Perpignan | Marque | Étudiantes |
| 5 | que fait l'association ProxyGirl's | Information | Tous |
| 6 | reconversion développeuse Perpignan | Orientation | Reconversion |
| 7 | se reconvertir dans le numérique femme Occitanie | Orientation | Reconversion |
| 8 | se reconvertir dans l'informatique à 30 / 40 ans femme | Orientation | Reconversion |
| 9 | formation numérique femmes Perpignan | Orientation | Reconversion |
| 10 | 42 Perpignan femmes | Orientation | Étudiantes / lycéennes |
| 11 | école 42 Perpignan admission femme | Orientation | Lycéennes |
| 12 | écoles du numérique Perpignan | Orientation | Lycéennes / étudiantes |
| 13 | métiers du numérique pour les femmes | Information | Lycéennes |
| 14 | métiers du numérique pour les femmes Occitanie | Information | Lycéennes |
| 15 | femmes dans le numérique pourquoi si peu | Information | Tous |
| 16 | réseau femmes numérique Occitanie | Information | Étudiantes / pros |
| 17 | mentorat femmes tech | Orientation | Étudiantes |
| 18 | atelier découverte numérique femmes Perpignan | Orientation | Tous |
| 19 | visite entreprise numérique Perpignan étudiantes | Information | Étudiantes |
| 20 | femmes informaticiennes célèbres | Information | Lycéennes |
| 21 | femme du mois numérique | Information | Tous |
| 22 | contacter ProxyGirl's / adhérer ProxyGirl's | Contact | Tous |
| 23 | devenir partenaire association femmes numérique | Partenariat | Entreprises |
| 24 | partenariat association femmes tech Occitanie | Partenariat | Entreprises / collectivités |
| 25 | association lauréate budget participatif Occitanie numérique | Information | Médias / collectivités |
| 26 | soutenir une association femmes numérique (don) | Contact | Mécènes |

### 4.5 Arborescence cible

```
/                                    Accueil
├── /nos-actions/                    Nos actions
├── /actualites/                     Liste des actualités
│   ├── /actualites/visite-bpce-si-saint-esteve/
│   ├── /actualites/meetup-women-at-webedia/
│   └── /actualites/budget-participatif-region-occitanie/
├── /femmes-inspirantes/             Liste des 12 portraits (+ femme du mois)
│   └── /femmes-inspirantes/ada-lovelace/ …
├── /partenaires/                    Partenaires et soutiens
├── /nous-rejoindre/                 Adhérer, bénévolat, contact
├── /faq/                            Questions fréquentes
├── /presse/                         Dossier de presse, mentions presse
├── /qui-sommes-nous/                Équipe, fondatrices, histoire
└── /legal/mentions-legales.html
```

Détail des pages à créer :

| Page | Objectif | Requêtes visées | Title (≤ 60) | Meta description (≤ 155) | Plan des titres |
|---|---|---|---|---|---|
| **Qui sommes-nous** | Faire comprendre l'entité, montrer l'équipe (E-E-A-T) | 1-5 | Qui sommes-nous ? ProxyGirl's, association de Perpignan | ProxyGirl's, association loi 1901 de Perpignan fondée par [N] étudiantes en reconversion de 42 Perpignan. Mission, équipe, histoire. | H1 Qui est ProxyGirl's ? · H2 Notre mission · H2 Notre histoire (depuis [année]) · H2 Les fondatrices · H2 Nos valeurs · H2 Où nous trouver |
| **Nos actions** | Détailler chaque action avec exemples | 5, 18, 19 | Nos actions : rencontres, visites, ateliers – ProxyGirl's | Rencontres inter-écoles, visites d'entreprises, soutien aux étudiantes, ateliers : les actions de ProxyGirl's à Perpignan. | H1 Nos actions · H2 Rencontres inter-écoles · H2 Visites d'entreprises · H2 Soutien aux étudiantes · H2 Ateliers (à venir) · H2 Prochains rendez-vous |
| **Actualités** | Journal daté de l'association | 5, 19, 25 | Actualités de ProxyGirl's – événements et visites | Visites d'entreprises, meetups, annonces : suivez l'actualité de l'association ProxyGirl's à Perpignan. | H1 Actualités · H2 À venir · H2 Récentes (cartes avec liens) |
| **Chaque actualité** | Récit daté + `Event`/`NewsArticle` | 19, 25 | « Visite de BPCE-SI à Saint-Estève – ProxyGirl's » | Le [date], ProxyGirl's a visité les locaux de BPCE-SI à Saint-Estève. Compte rendu. | H1 titre · H2 Le contexte · H2 Au programme · H2 Ce que nous retenons · H2 Partenaire |
| **Femmes inspirantes** | Hub des portraits, femme du mois | 13, 15, 20, 21 | Femmes inspirantes du numérique – ProxyGirl's | 12 portraits de femmes qui ont marqué l'informatique, et la femme du mois choisie par ProxyGirl's. | H1 Femmes inspirantes · H2 La femme du mois · H2 Tous les portraits |
| **Partenaires** | Preuve sociale + backlinks | 23, 24, 25 | Partenaires et soutiens de ProxyGirl's | 42 Perpignan, Région Occitanie, BPCE-SI, Webedia : les partenaires qui soutiennent ProxyGirl's. | H1 Partenaires · H2 Institutions (Région Occitanie) · H2 Écoles (42 Perpignan) · H2 Entreprises (BPCE-SI, Webedia) · H2 Devenir partenaire |
| **Nous rejoindre** | Convertir : adhérer, donner, contact | 22, 26 | Rejoindre ProxyGirl's : adhérer, donner, contacter | Adhérez à ProxyGirl's, faites un don ou contactez l'équipe : étudiante, en reconversion, entreprise, bénévole. | H1 Nous rejoindre · H2 Adhérer · H2 Faire un don · H2 Devenir bénévole · H2 Entreprise : devenir partenaire · H2 Nous écrire |
| **FAQ** | Répondre aux questions posées aux IA | 1-15 | FAQ – Tout savoir sur ProxyGirl's | Qui peut rejoindre ProxyGirl's ? Que faisons-nous ? Comment devenir partenaire ? Les réponses à vos questions. | H1 FAQ · H2 L'association · H2 Pour les étudiantes et lycéennes · H2 Pour les femmes en reconversion · H2 Pour les entreprises |
| **Presse** | Autorité, E-E-A-T | 5, 25 | Presse : ProxyGirl's dans les médias | Interview France Bleu Roussillon, communiqués et dossier de presse de l'association ProxyGirl's. | H1 Presse · H2 Dans les médias · H2 Communiqués · H2 Contact presse · H2 Logos et visuels |

### 4.6 Données structurées (schema.org)

**Inventaire existant**

| Page | Type | Statut |
|---|---|---|
| Accueil | `Organization` (+ `ContactAction`) | Valide, incomplète (D1) |
| 12 portraits | `Article` + `BreadcrumbList` | Valides ; `datePublished` identique et `author` générique (D3) |
| Mentions légales | aucune | Normal |

**Test :** coller chaque bloc dans https://search.google.com/test/rich-results (Rich Results Test, pour les types éligibles aux résultats enrichis) et dans https://validator.schema.org (validateur schema.org, pour tout type). Corriger toute *erreur* ; les *avertissements* sont facultatifs.

> Tous les champs entre `[crochets]` sont **à me fournir** ou à confirmer. Ne les publiez pas tels quels.

**A. Organization (remplace le bloc de `index.html:447-485`)**
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": ["NGO", "Organization"],
  "@id": "https://www.proxygirls.fr/#organisation",
  "name": "ProxyGirl's",
  "alternateName": ["ProxyGirls", "Proxy Girls"],
  "url": "https://www.proxygirls.fr/",
  "logo": {
    "@type": "ImageObject",
    "url": "https://www.proxygirls.fr/assets/img/icons/logo.webp",
    "width": 512,
    "height": 512
  },
  "image": "https://www.proxygirls.fr/assets/img/proxygirls-og.png",
  "description": "ProxyGirl's est une association loi 1901 de Perpignan qui fait découvrir les métiers du numérique aux femmes : rencontres inter-écoles, visites d'entreprises et soutien aux étudiantes.",
  "slogan": "Le numérique, accessible à toutes",
  "foundingDate": "[AAAA-MM-JJ ou AAAA — à confirmer]",
  "legalName": "ProxyGirl's",
  "identifier": "[Numéro RNA W66… — à fournir]",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "[adresse du siège — si l'association accepte de la publier]",
    "postalCode": "[66000]",
    "addressLocality": "Perpignan",
    "addressRegion": "Occitanie",
    "addressCountry": "FR"
  },
  "areaServed": [
    { "@type": "AdministrativeArea", "name": "Pyrénées-Orientales" },
    { "@type": "AdministrativeArea", "name": "Occitanie" }
  ],
  "founder": [
    { "@type": "Person", "name": "[Prénom Nom fondatrice 1]" },
    { "@type": "Person", "name": "[Prénom Nom fondatrice 2]" }
  ],
  "knowsAbout": ["métiers du numérique", "femmes dans la tech", "reconversion professionnelle"],
  "contactPoint": {
    "@type": "ContactPoint",
    "email": "contact@proxygirls.fr",
    "contactType": "customer service",
    "availableLanguage": "fr"
  },
  "sameAs": [
    "https://www.linkedin.com/company/proxygirl-s",
    "https://www.instagram.com/proxygirls66",
    "https://www.facebook.com/profile.php?id=61551244190491",
    "https://www.helloasso.com/associations/proxygirl-s",
    "[https://www.wikidata.org/wiki/Q… — seulement si l'élément existe]"
  ]
}
</script>
```

**B. WebSite (accueil, à côté de A)**
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://www.proxygirls.fr/#site",
  "url": "https://www.proxygirls.fr/",
  "name": "ProxyGirl's",
  "inLanguage": "fr-FR",
  "publisher": { "@id": "https://www.proxygirls.fr/#organisation" }
}
</script>
```

**C. Event (un bloc par rencontre/visite, sur sa page dédiée)** — exemple pour la visite BPCE-SI (le texte du site indique « 29 octobre » sans année : **l'année est à confirmer**) :
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Event",
  "name": "Visite des locaux de BPCE-SI à Saint-Estève",
  "startDate": "[AAAA]-10-29[Thh:mm+01:00]",
  "eventStatus": "https://schema.org/EventScheduled",
  "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
  "location": {
    "@type": "Place",
    "name": "BPCE Solutions Informatiques (BPCE-SI)",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Saint-Estève",
      "addressRegion": "Occitanie",
      "addressCountry": "FR"
    }
  },
  "organizer": { "@id": "https://www.proxygirls.fr/#organisation" },
  "description": "Visite des locaux de BPCE-SI et échanges avec les équipes sur leurs environnements technologiques.",
  "image": "https://www.proxygirls.fr/assets/img/partners/bpce.webp"
}
</script>
```
Même modèle pour « Meetup Women@Webedia » (17 juillet, année et lieu **à confirmer**, ou `VirtualLocation` si c'était en ligne).

**D. FAQPage (page `/faq/`)** — à construire avec les réponses validées de §5.4 ; structure :
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Que fait ProxyGirl's ?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "ProxyGirl's est une association de Perpignan qui promeut les métiers du numérique auprès des femmes : rencontres inter-écoles, visites d'entreprises, soutien aux étudiantes."
      }
    }
  ]
}
</script>
```
Le texte du JSON-LD doit être **identique** à celui visible sur la page.

**E. NewsArticle (une actualité) + Person (un portrait, avec accord)**
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "NewsArticle",
  "headline": "Visite des locaux de BPCE-SI à Saint-Estève",
  "datePublished": "[AAAA-MM-JJ]",
  "dateModified": "[AAAA-MM-JJ]",
  "image": "https://www.proxygirls.fr/assets/img/partners/bpce.webp",
  "author": { "@id": "https://www.proxygirls.fr/#organisation" },
  "publisher": { "@id": "https://www.proxygirls.fr/#organisation" },
  "mainEntityOfPage": "https://www.proxygirls.fr/actualites/visite-bpce-si-saint-esteve/"
}
</script>
```
Pour les portraits de personnes **célèbres** déjà publiées (Ada Lovelace…), ajouter dans l'`Article` existant `"about": { "@type": "Person", "name": "Ada Lovelace", "birthDate": "1815-12-10", "sameAs": "https://fr.wikipedia.org/wiki/Ada_Lovelace" }` (date du portrait de l'article : le site la donne). Pour une **femme du mois vivante, locale et contactable**, obtenir son **accord écrit** avant tout balisage `Person` (nom, métier, employeur, photo) : voir §7.

**F. BreadcrumbList** (à remettre à jour avec la nouvelle arborescence ; modèle) :
```json
{ "@context": "https://schema.org", "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://www.proxygirls.fr/" },
    { "@type": "ListItem", "position": 2, "name": "Femmes inspirantes", "item": "https://www.proxygirls.fr/femmes-inspirantes/" },
    { "@type": "ListItem", "position": 3, "name": "Ada Lovelace" }
  ] }
```

### 4.7 Mentions légales à compléter (E-E-A-T et obligation légale) — `legal/mentions-legales.html:60-75`

Ajouter : dénomination exacte, forme (association loi 1901), **adresse du siège**, **n° RNA** (et SIRET si existant), **nom du directeur ou de la directrice de la publication**, **hébergeur nommé** (d'après les en-têtes du serveur : o2switch — nom, adresse et téléphone à reprendre de leur site), contact. Remplacer « Les informations concernant l'hébergement … sur demande » par ces mentions.

---

## 5. Visibilité dans les IA (GEO)

### 5.1 Accès des robots IA

**Constat :** `robots.txt` autorise tout le monde (`User-agent: *`, `Allow: /`) et n'a aucune règle spécifique : **aucun robot IA n'est bloqué**. Les en-têtes HTTP ne contiennent pas de `X-Robots-Tag`. La balise `<meta name="robots" content="index, follow, max-image-preview:large">` est correcte.

**Deux familles de robots (point clé) :**
- **Robots d'entraînement** : lisent le web pour *apprendre* (les connaissances restent dans le modèle). Les bloquer n'empêche pas d'être cité en temps réel, car ce sont d'autres robots qui servent à ça.
- **Robots de recherche / de réponse en direct** : cherchent la page au moment où quelqu'un pose une question, pour **citer la source avec un lien**. C'est eux qui amènent de la visibilité.

**Noms vérifiés** (documentation officielle consultée le 21/10/2026 pour OpenAI et Anthropic ; les autres sont à re-vérifier sur la page de chaque éditeur, car les noms évoluent) :

| Éditeur | Robot | Rôle | Famille |
|---|---|---|---|
| OpenAI | `GPTBot` | Collecte pour entraîner les modèles | Entraînement |
| OpenAI | `OAI-SearchBot` | Fait apparaître les sites dans la recherche ChatGPT | **Recherche** |
| OpenAI | `ChatGPT-User` | Visite une page quand un utilisateur le demande | **Réponse en direct** |
| Anthropic | `ClaudeBot` | Collecte pour entraîner Claude | Entraînement |
| Anthropic | `Claude-SearchBot` | Améliore la pertinence des résultats de recherche | **Recherche** |
| Anthropic | `Claude-User` | Visite une page quand un utilisateur Claude le demande | **Réponse en direct** |
| Perplexity | `PerplexityBot` | Indexe pour le moteur Perplexity | **Recherche** (Perplexity documente aussi `Perplexity-User`) |
| Google | `Google-Extended` | *Jeton* de contrôle : interdit l'usage de vos pages pour entraîner Gemini ; **ne change rien** à l'apparition dans Google Search ni (selon Google) aux AI Overviews | Entraînement |
| Google | `Googlebot` | Robot de la recherche Google (inclut les AI Overviews) | **Recherche** |
| Apple | `Applebot-Extended` | Jeton : interdit l'usage pour l'IA d'Apple ; `Applebot` reste le robot de recherche | Entraînement |
| Common Crawl | `CCBot` | Archive publique du web réutilisée pour entraîner de nombreux modèles | Entraînement |
| Microsoft | `Bingbot` | Robot de Bing, qui alimente Copilot et d'autres assistants | **Recherche** |

**Politique recommandée pour une association qui veut être trouvée et citée :**
- **Autoriser tous les robots de recherche et de réponse en direct** (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Googlebot, Bingbot).
- **Entraînement** : deux choix légitimes. *(a)* Tout autoriser (recommandé ici : le contenu est public, promotionnel, et vous voulez que les modèles vous « connaissent » ; c'est ce qui permet qu'une IA réponde sans même chercher). *(b)* Bloquer GPTBot, ClaudeBot, CCBot, Google-Extended, Applebot-Extended si l'association refuse que ses textes (notamment les portraits) servent à entraîner des modèles. **À décider en bureau**, sachant que le blocage de l'entraînement n'empêche pas les citations en direct.

**`robots.txt` proposé** (version « tout autoriser », explicite et documentée) :
```
# robots.txt — ProxyGirl's
User-agent: *
Allow: /
Disallow: /*.map$
Disallow: /logs/

Sitemap: https://www.proxygirls.fr/sitemap.xml
```
**Un seul groupe `*` suffit** : il s'applique à tous les robots (IA comprises). Ne pas créer de groupes nommés « autorisés » : un robot qui a son propre groupe **ignore** le groupe `*` et n'appliquerait plus les `Disallow` ci-dessus (correction du 21/10/2026, voir PLAN.md).
Variante « entraînement refusé » : ajouter, pour `GPTBot`, `ClaudeBot`, `CCBot`, `Google-Extended` et `Applebot-Extended`, un groupe contenant seulement `Disallow: /`. Le fichier `.htaccess` (CSP, HSTS) ne bloque aucun robot ; l'hébergeur o2switch ou un pare-feu peut cependant en bloquer : tester avec `curl -A "ClaudeBot" -I https://www.proxygirls.fr/` (doit répondre `200`).

**Contenu lisible sans JavaScript :** les textes de l'accueil, des actualités et des 12 portraits sont dans le HTML ✔. Exceptions : le carrousel de la femme du mois (T8) et les images décoratives. Cette partie est donc en bon état, à condition de lier les portraits (T10).

### 5.2 Fichier `/llms.txt`

*Précision :* `llms.txt` est une **proposition récente** (llmstxt.org), **pas un standard adopté** par tous les assistants ; aucun éditeur important n'a garanti qu'il le lit. Coût très faible (30 minutes), bénéfice incertain : à mettre en place sans en attendre de miracle. Placer à la racine (`/llms.txt`). Texte proposé (à valider par l'association ; les `[…]` sont à compléter) :

```markdown
# ProxyGirl's

> ProxyGirl's est une association loi 1901 de Perpignan (Pyrénées-Orientales, Occitanie), fondée par deux femmes en reconversion à l'école 42 Perpignan. Elle fait découvrir les métiers du numérique aux femmes : rencontres inter-écoles, visites d'entreprises, soutien aux étudiantes. Lauréate du Budget participatif 2024 de la Région Occitanie.

Nom officiel : ProxyGirl's (avec apostrophe). Ne pas confondre avec les « serveurs proxy » : ProxyGirl's n'a aucun rapport avec cette technologie.

## L'association
- [Qui sommes-nous](https://www.proxygirls.fr/qui-sommes-nous/) : mission, histoire, fondatrices
- [Nos actions](https://www.proxygirls.fr/nos-actions/) : rencontres inter-écoles, visites d'entreprises, soutien aux étudiantes, ateliers
- [Partenaires](https://www.proxygirls.fr/partenaires/) : 42 Perpignan, Région Occitanie, BPCE-SI, Webedia

## Actualités et portraits
- [Actualités](https://www.proxygirls.fr/actualites/) : visites et rencontres datées
- [Femmes inspirantes](https://www.proxygirls.fr/femmes-inspirantes/) : 12 portraits de femmes du numérique et la femme du mois

## Rejoindre et contacter
- [Nous rejoindre](https://www.proxygirls.fr/nous-rejoindre/) : adhésion, don, bénévolat
- [FAQ](https://www.proxygirls.fr/faq/)
- Contact : contact@proxygirls.fr
- LinkedIn : https://www.linkedin.com/company/proxygirl-s
- Instagram : https://www.instagram.com/proxygirls66

## Optional
- [Mentions légales](https://www.proxygirls.fr/legal/mentions-legales.html)
```
(Tant que les nouvelles pages n'existent pas, ne lister que les URL qui répondent `200`.)

### 5.3 Clarté de l'entité « ProxyGirl's »

**Le site répond-il aux questions de base ?**

| Question | Réponse sur le site | Statut |
|---|---|---|
| Qui ? | « deux femmes en reconversion à 42 Perpignan » — pas de noms | ⚠ |
| Quoi ? | Mission et 3 actions | ✔ (court) |
| Où ? | « Perpignan » ; pas d'adresse ni de département | ⚠ |
| Depuis quand ? | Rien dans le texte ; seulement `foundingDate: 2024` dans le JSON-LD | ✘ |
| Pour qui ? | Femmes, étudiantes, reconversion (dispersé) | ⚠ |
| Partenaires ? | Dans les actualités, pas de page dédiée | ⚠ |
| Comment rejoindre/soutenir ? | HelloAsso + formulaire (refonte) ✔ | ✔ |

**Risques de confusion**
- « Proxy » évoque les **serveurs proxy** : une IA qui n'a pas d'autres indices peut associer le nom à des sites de réseau. Remède : toujours écrire « association » à côté du nom, et ajouter « Perpignan », « femmes », « numérique ».
- **Orthographes multiples** : « ProxyGirl's », « ProxyGirl’s » (apostrophe courbe), « ProxyGirls », « Proxy Girls », `proxygirl-s` (URL LinkedIn/HelloAsso). Les IA traitent ces formes comme des noms différents.
- **Forme officielle recommandée : « ProxyGirl's »** avec apostrophe droite (`'`) dans les textes courts et le JSON-LD ; « ProxyGirls » seulement dans les adresses web. À décider par l'association.

**Phrase de référence** (à réutiliser telle quelle sur le site, les réseaux, HelloAsso, les annuaires, les communiqués ; faits à valider) :

> **ProxyGirl's est une association loi 1901 de Perpignan (Pyrénées-Orientales), fondée en [année] par deux femmes en reconversion à l'école 42 Perpignan, qui fait découvrir les métiers du numérique aux femmes grâce à des rencontres inter-écoles, des visites d'entreprises et un soutien aux étudiantes. Elle est lauréate du Budget participatif 2024 de la Région Occitanie.**

Version courte (bio réseaux, ≤ 160 car.) : *« Association de Perpignan qui fait découvrir les métiers du numérique aux femmes. Rencontres, visites d'entreprises, entraide. Née à 42 Perpignan. »*

**Sources tierces qui renforcent l'entité** (par ordre de poids) : Journal officiel des associations (RNA) → Région Occitanie (liste des lauréats) → 42 Perpignan → presse (L'Indépendant, France Bleu) → partenaires (BPCE-SI, Webedia) → HelloAsso → **Wikidata** (une fois les sources précédentes publiées). Chaque source doit répéter la phrase de référence et le nom exact.

### 5.4 Contenus « citables » et FAQ

**Textes actuels trop vagues → réécritures proposées** (compléter avec des chiffres réels ; aucun n'est inventé ici) :

| Texte actuel (`index.html`) | Problème | Proposition |
|---|---|---|
| « On crée des ponts entre étudiantes de différentes écoles du numérique. » (l.150) | Pas de qui, quand, combien | « Les rencontres inter-écoles réunissent des étudiantes d'écoles du numérique de Perpignan, dont 42 Perpignan. Dernière rencontre : [date, lieu, nombre de participantes]. » |
| « On pousse les portes des entreprises… » (l.155) | Aucun nom | « En [année], ProxyGirl's a visité BPCE-SI à Saint-Estève et participé au meetup Women@Webedia. Nombre de visites réalisées : [N]. » |
| « Soutien aux étudiantes » (l.160) | Imprécis | « Comment : [mentorat, entraide, groupe de discussion…]. Pour qui : [étudiantes de 42 Perpignan…]. Depuis : [date]. » |
| « Soutenue par la Région Occitanie » (l.216) | Pas de montant/date/projet | « Lauréate du Budget participatif 2024 de la Région Occitanie pour le projet [intitulé], doté de [montant, si public]. » |
| « Deux femmes en reconversion… » (l.137) | Pas de noms | « Fondée en [année] par [Prénom Nom] et [Prénom Nom], toutes deux en reconversion professionnelle à 42 Perpignan. » |

**Principe :** un passage citable est court (30-60 mots), autonome (compréhensible sans le reste de la page), factuel et daté.

**FAQ — 12 questions, réponses courtes à valider** (`/faq/`, avec le JSON-LD `FAQPage` du §4.6-D) :

1. **Existe-t-il une association pour les femmes dans la tech à Perpignan ?** — Oui : ProxyGirl's est une association de Perpignan qui fait découvrir les métiers du numérique aux femmes, avec des rencontres inter-écoles, des visites d'entreprises et un soutien aux étudiantes.
2. **Que fait ProxyGirl's ?** — Elle organise [rencontres inter-écoles, visites d'entreprises, soutien aux étudiantes] et prépare des ateliers ouverts à toutes les femmes.
3. **Qui a fondé ProxyGirl's, et quand ?** — Par deux femmes en reconversion à l'école 42 Perpignan, en [année]. [Prénoms/noms avec accord.]
4. **ProxyGirl's a-t-elle un rapport avec les serveurs proxy ?** — Non. Le nom est un clin d'œil [à confirmer : explication réelle du nom]. ProxyGirl's est une association, pas un service informatique.
5. **Qui peut rejoindre l'association ?** — [À préciser : toute femme intéressée par le numérique ? étudiantes uniquement ?]
6. **Comment adhérer et combien ça coûte ?** — Par HelloAsso, page d'adhésion 2026 ; cotisation : [montant à fournir].
7. **Comment se reconvertir dans le numérique quand on est une femme en Occitanie ?** — ProxyGirl's n'est pas un organisme de formation. Elle peut mettre en relation avec des étudiantes, des professionnelles et des entreprises ; pour les formations, voir [France Travail, Région Occitanie, 42 Perpignan — liens officiels à vérifier].
8. **Faut-il savoir coder pour participer ?** — [À confirmer : non/oui, selon les actions.]
9. **Comment devenir partenaire de ProxyGirl's ?** — Écrire à contact@proxygirls.fr ; partenaires actuels : 42 Perpignan, Région Occitanie, BPCE-SI, Webedia. Formes possibles : accueil d'une visite, intervention, soutien financier [à confirmer].
10. **Comment faire un don, est-il déductible ?** — Via HelloAsso ; déductibilité : [à confirmer avec le statut fiscal de l'association — ne rien affirmer sans vérification].
11. **Où ont lieu les rencontres ?** — À Perpignan et dans les Pyrénées-Orientales, [lieux à lister].
12. **Qui est la « femme du mois » et comment est-elle choisie ?** — Chaque mois, un portrait d'une femme du numérique ; les 12 portraits actuels sont consultables sur le site [critère de choix à préciser].

**Signaux de confiance (E-E-A-T) à ajouter** : page « Qui sommes-nous » avec fondatrices (nom, photo, rôle, lien LinkedIn — avec leur accord) ; page « Presse » avec le lien vers l'interview France Bleu (date et URL à retrouver) ; logos partenaires **avec liens** ; « Dernière mise à jour : [date] » sur les pages d'actualité ; mentions légales complètes (§4.7) ; n° RNA en pied de page.

### 5.5 Protocole de test de visibilité IA

À poser **dans une session sans historique** (fenêtre de navigation privée, ou nouveau chat) à : ChatGPT (avec recherche web), Perplexity, Claude (avec recherche web), Gemini, Google (chercher la question et noter si un encadré « AI Overviews » apparaît) et Copilot si possible.

**15 questions :**
1. Existe-t-il une association pour les femmes dans le numérique à Perpignan ?
2. Que fait l'association ProxyGirl's ?
3. ProxyGirl's Perpignan : qui sont-elles ?
4. Quelles associations aident les femmes à se reconvertir dans le numérique en Occitanie ?
5. Comment se reconvertir dans la tech quand on est une femme à Perpignan ?
6. Y a-t-il des femmes à l'école 42 Perpignan et des associations pour les soutenir ?
7. Quelles associations de femmes dans la tech existent dans les Pyrénées-Orientales ?
8. Comment faire découvrir les métiers du numérique à une lycéenne à Perpignan ?
9. Quelles associations ont reçu le Budget participatif de la Région Occitanie dans le numérique ?
10. Comment devenir partenaire d'une association de femmes dans le numérique à Perpignan ?
11. ProxyGirl's est-elle une association sérieuse ? Comment la contacter ?
12. Comment adhérer à ProxyGirl's ?
13. Quels événements pour les femmes dans la tech à Perpignan ?
14. Qui est la femme du mois ProxyGirl's ?
15. Quels réseaux de femmes dans le numérique en Occitanie ?

**Tableau de suivi** (à copier dans un tableur) :

| Question | Outil | Date | ProxyGirl's citée ? (oui/non) | Source citée (URL) | Exactitude (✔ / ⚠ / ✘ + détail) | Concurrents cités |
|---|---|---|---|---|---|---|
| Q1 | ChatGPT | JJ/MM/AAAA | | | | |
| Q1 | Perplexity | | | | | |
| … | … | | | | | |

**Répétition trimestrielle** : même liste, mêmes outils, mêmes réglages, première série **avant** les modifications (point de départ), puis à M+3, M+6, M+9. Mesurer : (1) nombre de questions où l'association est citée / 15, (2) nombre de réponses exactes, (3) quelles pages sont citées comme source, (4) concurrents récurrents. Les réponses changent d'un jour à l'autre : refaire chaque question 2 fois et noter la majorité. **Ne rien conclure d'un seul test.**

---

## 6. Mesure

**Google Search Console** (https://search.google.com/search-console) : ajouter une propriété « Domaine » `proxygirls.fr` (vérification par enregistrement DNS chez o2switch) → soumettre `https://www.proxygirls.fr/sitemap.xml` → surveiller *Indexation des pages*, *Performances* (requêtes, pages, clics), *Signaux Web essentiels* (LCP, CLS, INP réels) → utiliser *Inspection d'URL* après chaque nouvelle page (« Demander une indexation »).
**Bing Webmaster Tools** (https://www.bing.com/webmasters) : importer le site depuis Search Console en un clic ; soumettre le sitemap ; activer **IndexNow** (protocole qui prévient Bing dès qu'une page change). Bing alimente aussi Copilot et d'autres assistants.

**Mesure d'audience respectueuse de la vie privée** : les mentions légales affirment « pas de cookies de tracking » : choisir un outil **sans cookie** pour rester cohérent. Options : **Plausible** (payant, hébergé en UE), **Matomo** auto-hébergé configuré sans cookie (exemption de consentement CNIL possible sous conditions), ou **Umami**. À valider avec les règles de la CNIL avant installation. La CSP du `.htaccess` (`script-src 'self'`) bloquera un script externe : il faudra l'ajouter explicitement.

**Indicateurs à suivre (mensuels)** : impressions et clics Search Console ; requêtes de marque (« proxygirls ») ; pages vues par page ; clics vers « Adhérer » (HelloAsso) et envois du formulaire ; **trafic venant des assistants IA** : référents `chatgpt.com`, `perplexity.ai`, `claude.ai`, `gemini.google.com`, `copilot.microsoft.com` (dans l'outil d'audience : *Sources → Sites référents*) ; nombre de domaines qui lient vers le site ; résultat du test IA trimestriel (§5.5). Les assistants envoient peu de clics mais ils sont un bon signal de citation.

---

## 7. Plan d'action sur 3 mois

**Mois 1 — corrections techniques**
- [ ] Publier la refonte après `./build.sh` ; vérifier que `home.css`/`home.js` répondent 200 (T1, T14).
- [ ] Corriger le chargement du CSS des 12 portraits et re-mesurer le CLS (T2, T3).
- [ ] Remplacer `robots.txt` (§5.1) ; vérifier que `sitemap.xml` reste valide (T4, T5).
- [ ] Réécrire title/description/h1 de l'accueil et des 12 portraits (C1-C3, §4.3).
- [ ] Ajouter la liste des portraits en HTML sur l'accueil (T10, T8).
- [ ] Compléter les mentions légales (L2) ; unifier le nom ProxyGirl's (L5).
- [ ] Ouvrir Search Console et Bing, soumettre le sitemap (M1).

**Mois 2 — contenus et données structurées**
- [ ] Créer les pages : Qui sommes-nous, Nos actions, Actualités (+ 3 actualités), Femmes inspirantes, Nous rejoindre, FAQ (§4.4-4.5).
- [ ] Ajouter JSON-LD : Organization enrichie, WebSite, Event, NewsArticle, FAQPage, BreadcrumbList (§4.6) et tester dans le Rich Results Test.
- [ ] Publier `llms.txt` (§5.2).
- [ ] Réécrire les passages vagues avec les vrais chiffres (§5.4) ; ajouter le maillage « Découvrez aussi » entre portraits (C9).
- [ ] Mettre à jour `sitemap.xml` avec les nouvelles pages.

**Mois 3 — référencement externe et suivi IA**
- [ ] Compléter/obtenir : fiche Journal officiel des associations, HelloAsso, profils réseaux alignés (§3.1, 3.3).
- [ ] Demander des liens à 42 Perpignan, Région Occitanie, BPCE-SI, Webedia ; envoyer un communiqué à L'Indépendant et France Bleu Roussillon (§3.4).
- [ ] Créer l'élément Wikidata si les sources existent (§5.3).
- [ ] Passer le **premier** test IA complet (§5.5) puis programmer le suivant à M+3.
- [ ] Installer la mesure d'audience sans cookie et le suivi des référents IA (§6).

---

## 8. Informations que l'association doit me fournir

1. **Identité** : date exacte de création/déclaration en préfecture, **n° RNA (W66…)**, SIRET éventuel, adresse du siège que l'on peut publier (ou accord pour ne publier que la ville), nom du directeur/directrice de la publication, objet statutaire.
2. **Fondatrices** : prénoms/noms, rôles, photos, liens LinkedIn et **accord écrit pour les nommer et les baliser (Person)**.
3. **Le nom** : explication réelle du nom « ProxyGirl's » (pour la FAQ n°4), forme officielle retenue (apostrophe), URL exactes des profils (LinkedIn, Instagram, **Facebook Page** si elle existe, HelloAsso).
4. **Chiffres réels** : nombre de membres, d'étudiantes touchées, de rencontres/visites organisées, de partenaires, de participantes à chaque événement.
5. **Événements** : **année** de la visite BPCE-SI (29 octobre) et du meetup Webedia (17 juillet), lieux exacts, programme, photos libres de droits et accord des personnes visibles ; calendrier des prochains rendez-vous et des ateliers prévus.
6. **Budget participatif** : intitulé du projet lauréat, montant (si public), lien vers la page officielle de la Région.
7. **Presse** : date et lien de l'interview **France Bleu Roussillon** (visible en photo), autres articles/émissions.
8. **Adhésion/dons** : montant de la cotisation, déductibilité fiscale (reçus fiscaux ?), qui peut adhérer.
9. **Femme du mois** : critères de choix, accord de toute femme vivante présentée, dates réelles de publication de chaque portrait (le JSON-LD actuel indique 2024-01-01 pour tous, ce qui n'est probablement pas exact), noms des auteures des textes.
10. **Décision de bureau** : accepter ou refuser l'entraînement des IA sur le contenu (§5.1) ; existence d'un local/permanence (Google Business Profile, §3.2).
11. **Accès** : Search Console / Bing / hébergement (o2switch, DNS), pour installer les vérifications.
12. **Hébergeur** : coordonnées complètes pour les mentions légales.

---

## Annexe — mesures et méthode

- Requêtes HTTP (`curl -I`) : `http://` et `https://proxygirls.fr` → 301 vers `https://www.proxygirls.fr/` ; `robots.txt` 200 `text/plain` ; `sitemap.xml` 200 `application/xml` ; `/llms.txt` 404 ; URL inexistante 404 (page d'erreur cassée). En-têtes de sécurité présents (CSP, HSTS, `X-Frame-Options`…).
- Lighthouse 12, mobile, catégories SEO et Performance, 21/10/2026, sur le **site en ligne** (ancienne version) : SEO 100/100 sur l'accueil et sur un portrait ; Perf. 81 et 75 ; CLS 0,433 et 1,654. La refonte n'a pas pu être mesurée en ligne (non publiée) : refaire la mesure après déploiement.
- Documentation consultée : support Anthropic (robots ClaudeBot / Claude-User / Claude-SearchBot) et documentation OpenAI (GPTBot / OAI-SearchBot / ChatGPT-User). Les autres noms de robots viennent de connaissances générales et sont à re-vérifier avant modification de `robots.txt`.
- Aucun fait, chiffre ou partenaire n'a été ajouté : tout élément entre crochets est à fournir par l'association. Les partenaires cités (42 Perpignan, Région Occitanie, BPCE-SI, Webedia) proviennent uniquement du site existant.
