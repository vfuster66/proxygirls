---
name: redaction-proxygirls
description: >-
  Charte éditoriale de ProxyGirl’s : typographie française, ton, longueurs des
  title et des descriptions, apostrophes. À charger dès qu’on écrit ou modifie
  un texte visible ou une balise de métadonnées dans index.html, articles/ ou
  legal/ (titres, paragraphes, boutons, meta, Open Graph, JSON-LD).
paths: "index.html, articles/**, legal/**"
allowed-tools: Read Grep
---

# Rédaction ProxyGirl’s

## Faits

- Ne jamais inventer un fait, une date, un chiffre ou un partenaire. S’en tenir aux pages existantes ou à ce que la personne ou le bureau a fourni. Un manque se demande.
- Une affirmation historique d’un portrait doit être vérifiable : en cas de doute, la formuler avec prudence (« l’un des premiers… ») et la signaler pour relecture (agent `verificateur-faits`).
- Une date sans année est à éviter pour tout nouveau texte.

## Typographie

- Français. Apostrophe typographique **’** dans les textes visibles et les métadonnées (`ProxyGirl’s`).
- Exception : l’apostrophe **droite** `'` uniquement dans le `name` du JSON-LD (`"name": "ProxyGirl's"`), pour que le nom reste identique partout où les machines le lisent.
- Espace insécable avant `;` `:` `!` `?` (`&nbsp;` ou U+00A0), espace fine insécable acceptée. Guillemets « … » avec espaces insécables.
- Nom de l’association : `ProxyGirl’s`, jamais « Proxygirls » ni « ProxyGirls » dans un texte (« proxygirls » reste valable dans les adresses web).
- « dans la tech » (et non « dans le tech »).

## Ton

- Accueil : tutoiement (« écris-nous », « nous te répondrons »), décision D14 du plan. Le formulaire doit suivre : pas de « Votre message ».
- Pas de « on » : l’association s’exprime en « nous », la visiteuse est tutoyée.
- Autres pages : reprendre le ton de la page existante la plus proche (un portrait pour un portrait). En cas de doute, demander.
- Textes inclusifs comme sur le site (« toutes les femmes », « les étudiantes »).

## Métadonnées

| Élément | Règle |
|---|---|
| `<title>` | 60 caractères au maximum, nom de la page puis `ProxyGirl’s` |
| Meta description | 120 à 155 caractères, une phrase utile, sans faute |
| `og:title`, `twitter:title` | même texte que `<title>` |
| `og:description`, `twitter:description`, description du JSON-LD `Article` | même texte que la meta description |
| Twitter | `name="twitter:…"`, pas `property` |

Compter les caractères avant d’écrire, et indiquer le compte. Un seul `h1` par page.

## Accessibilité du texte

- Lien explicite hors contexte (« Lire le récit de la visite chez BPCE-SI » plutôt que « Lire le récit »).
- Nom accessible = texte visible : pas d’`aria-label` qui le répète ou le contredit.
- Lien qui s’ouvre dans un nouvel onglet : le dire dans le texte masqué (« nouvelle fenêtre »).
