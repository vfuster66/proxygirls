---
name: femme-du-mois
description: >-
  Met à jour le portrait de la femme du mois écrit en dur dans index.html pour
  un mois donné (nom, texte, lien, image, alt, libellé du mois), à partir de
  femmes-data.js, et vérifie qu’il est identique à l’affichage après script.
  À utiliser pour « changer la femme du mois » ou « passer à novembre ». Pour
  ajouter ou modifier un portrait lui-même, utiliser le skill portrait.
argument-hint: "<mois 1-12> [année]"
allowed-tools: Read Edit Grep Bash(npm run femme-du-mois *) Bash(npm run build) Bash(npm run validate) Bash(npm run test:navigateur)
---

# Femme du mois

Ce skill ne change que le portrait **affiché par défaut** dans `index.html`. Créer ou modifier une page de portrait, une image ou une entrée de `femmes-data.js` : skill `portrait`. Et si l’on touche à un portrait ici, ne pas toucher à ses données sans passer par `portrait`.

## Pourquoi

`femme-du-mois.js` choisit le portrait d’après le mois de la visiteuse : `femmes[mois % 12]`, janvier = 0. Le HTML est celui que voient les robots et les visiteuses sans JavaScript : il doit donner le même portrait que le script pour le mois de publication (PLAN 1.15).

## Étapes

1. Mois et année : `$ARGUMENTS`, sinon les demander.
2. `npm run femme-du-mois -- <mois> <année>` : affiche le portrait attendu et compare chaque champ à `index.html`. Code 1 = écarts.
3. Dans `index.html`, bloc `<section id="femme">`, remplacer **uniquement** ces éléments par les valeurs « attendu » du script :
   - `#fdm-mois` : `Femme du mois · <mois> <année>` ;
   - `#fdm-nom`, `#fdm-texte` ;
   - `#fdm-lien` : `href` et texte `En savoir plus sur <nom>` (garder la flèche `<span aria-hidden="true">→</span>`) ;
   - `#fdm-img` : `src` et `alt` ;
   - `#fdm-compteur` reste `1/12`.
   Ne rien écrire qui ne vienne pas de `femmes-data.js` : pas de texte réécrit.
4. Relancer la commande de l’étape 2 : tous les champs doivent être `OK`.
5. `npm run build` puis `npm run validate`.
6. `npm run test:navigateur` : le contrôle « femme du mois : HTML = affichage après script » doit passer. Il fixe la date au mois écrit dans le HTML et compare tous les champs avec ce que le script affiche.
7. Montrer le diff. Pas de commit sans accord.

## Attention

- Les descriptions de `femmes-data.js` ont des points en attente de confirmation par le bureau (PLAN 3.12 : Hedy Lamarr, Grace Hopper). Ne pas les « corriger » ici.
- Si la personne veut un portrait qui ne correspond pas au mois de la rotation, le dire : le script remplacera ce portrait par celui du mois dès le chargement. Option (b) du PLAN 1.15 à décider avec le bureau.
