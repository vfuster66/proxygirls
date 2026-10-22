---
name: portrait
description: >-
  Ajoute ou modifie un portrait du site ProxyGirl’s : page articles/*.html,
  carrousel femmes-data.js, image WebP, métadonnées, JSON-LD et sitemap.
  À utiliser dès qu’on parle d’un article, d’une biographie ou d’un portrait.
  Pour changer seulement le portrait affiché par défaut sur l’accueil pour un
  mois donné, utiliser le skill femme-du-mois.
---

# Portrait

Modèle de page : `articles/barbara-liskov.html`. Ne pas copier `articles/ada-lovelace.html` : son `<head>` lie deux fois `critical.min.css` et `style.min.css`.

## Page

- `articles/<prenom-nom>.html`, `lang="fr"`.
- `<title>` court, finissant par `| ProxyGirl’s`. Même texte dans `og:title` et `twitter:title`.
- Meta description identique dans `description`, `og:description` et `twitter:description`.
- Twitter en `name="twitter:…"`, pas en `property`.
- URL canonique, Open Graph et image : `https://www.proxygirls.fr/articles/….html` et `https://www.proxygirls.fr/assets/img/articles/….webp`.
- CSS : `../assets/css/critical.min.css?v=00000000`, puis `style.min.css?v=00000000` en `media="print"` + `onload`, et le même lien dans `<noscript>`.
- Bas de page : les deux blocs JSON-LD (Article et BreadcrumbList) déjà présents sur le modèle, avec le nom et les URL de la personne, puis `<script type="module" src="../assets/js/main.min.js?v=00000000">`.
- Image dans l’article : `../assets/img/articles/….webp`, avec `width`, `height` et le même `alt` que dans les données.
- Apostrophe typographique ’. Ne pas inventer de dates ni de faits absents de la source fournie.

## Femme du mois

Pour changer le portrait écrit dans `index.html` sans toucher aux données : skill `femme-du-mois`.

`assets/js/modules/femmes-data.js` : tableau `femmes`, une entrée `{ name, description, image, link, alt }`.

L’image y est en chemin d’accueil : `./assets/img/articles/….webp` (pas `../`). Le lien est `articles/<prenom-nom>.html`.

L’ordre du tableau est le calendrier. L’accueil affiche `femmes[mois % femmes.length]` (`assets/js/modules/femme-du-mois.js`). Il y a 12 portraits, index 0 = janvier (Ada Lovelace). Insérer, retirer ou déplacer une entrée change le portrait de chaque mois. Garder 12 entrées dans cet ordre, sauf demande explicite de changer la rotation — dans ce cas, indiquer quel nom tombe sur quel mois.

## Image et build

Nouvelle image = nouveau nom de fichier (le cache dure un an). WebP.

Puis :

```bash
npm run build
npm run validate
```

`scripts/version.js` corrige les `?v=` et ajoute la page au `sitemap.xml` parce qu’elle est dans `articles/`.
