---
name: actualite
description: >-
  Ajoute une actualité à l’accueil de ProxyGirl’s : carte, bouton « lire » et
  fenêtre de détail (dialog). À lancer avec /actualite. Commence par demander
  date, lieu, partenaire et texte validés par le bureau, et n’écrit rien tant
  qu’il en manque un.
disable-model-invocation: true
allowed-tools: Read Edit Grep Glob AskUserQuestion
---

# Actualité

Une actualité s’écrit à trois endroits de `index.html` (PLAN 3.4 : pas encore de fichier de données). Rien n’est inventé : tout vient de ce que la personne fournit.

## 1. Informations à obtenir d’abord

Demander, une seule fois, tout ce qui manque :

- **Date complète avec l’année** (le site n’indique pas encore l’année des événements existants : ne pas deviner) ;
- **lieu** ;
- **partenaire** et son nom exact, son logo (fichier WebP) et l’**accord** du partenaire pour l’afficher ;
- **texte validé par le bureau** : titre, résumé de la carte (une ou deux phrases), texte de la fenêtre de détail ;
- **photos** éventuelles et **autorisation de droit à l’image** (PLAN 2.8).

S’il manque une de ces informations, **s’arrêter** : dire laquelle et ne rien écrire.

## 2. Les trois endroits (carte, bouton, fenêtre)

Prendre pour modèle l’actualité « BPCE-SI » ou « Webedia » (pas « Région », qui est la carte en une).

1. **Carte** dans `<div class="actus">`, section `#actualites` : `<article class="actu">` avec `.logo-p` (image + `alt` descriptif), `<span class="tag">` (type · date), `<h3>`, `<p>` de résumé, et le bouton `<button type="button" class="btn btn-ciel plus" data-ouvre="dlg-<id>">` (son nom accessible reste égal à son texte visible ; préférer « Lire le récit de… » à « Lire le récit »).
2. **Fenêtre** `<dialog id="dlg-<id>" aria-labelledby="dlg-<id>-t">` en bas de page, après les autres : bouton `.fermer`, `<span class="tag">`, `<h2 id="dlg-<id>-t">`, paragraphes. `dialogs.js` relie `data-ouvre` à l’identifiant : l’identifiant du bouton et celui du `dialog` doivent être identiques.

## 3. Règles de rédaction

- Tutoiement sur l’accueil, apostrophe ’, espaces insécables avant `; : ! ?` (charger `redaction-proxygirls`).
- Image : nouveau nom de fichier, WebP, `width` et `height` (pas de remplacement sous le même nom).
- Ne pas changer l’ordre ni le contenu des autres cartes.

## 4. Suite

Ne pas lancer de build ici si seul le HTML change. Montrer le diff et attendre la validation. Pas de commit sans accord. Demander à `verificateur-faits` de relire le texte avant la mise en ligne.
