---
name: verifier
description: >-
  Contrôle l’état du site avant un commit ou une mise en ligne : build, validation
  HTML, ?v=, tests dans le navigateur (accueil, portrait, mentions légales à
  1280 et 390 px, console, requêtes en erreur, menu, formulaire). À utiliser
  quand on demande de vérifier le site, de tout contrôler, ou si tout est en
  ordre. Ne modifie aucun fichier source.
allowed-tools: Read Grep Glob Bash(npm run *) Bash(git status *) Bash(git diff *)
---

# Vérifier

Contrôle seulement : ne corrige rien, rapporte.

## Étapes

1. **État de départ.** `git status --short` et `git diff --stat` : les noter, pour savoir ce que le build change ensuite. Le dossier de travail peut déjà contenir des modifications de la personne : elles ne sont pas un défaut.
2. **Build.** `npm run build`. Un échec (par exemple un lien sans `?v=`) est le résultat principal : le rapporter tel quel.
3. **Les fichiers construits étaient-ils à jour ?** Refaire `git status --short` et `git diff --stat`, comparer à l’état de départ. Si le build a modifié un fichier (les 5 `.min.css` / `.min.js`, un `?v=` dans une page, `sitemap.xml`), le dire **en tête du rapport** : « les fichiers construits n’étaient pas à jour », avec la liste. Exception : `sitemap.xml` seul change de `lastmod` quand une page est modifiée non commitée, ce qui est normal ; le préciser.
4. **`?v=`.** Grep `v=00000000` dans `index.html`, `articles/` et `legal/` : il ne doit en rester aucun après le build.
5. **HTML.** `npm run validate`. Seule l’alerte `no-inline-style` des mentions légales était attendue ; vérifier si elle existe encore et le signaler.
6. **Navigateur.** `npm run test:navigateur` : accueil, un portrait et mentions légales à 1280 et 390 px (statut, console, erreurs JS, requêtes en échec ou 404, un seul `h1`), menu mobile, femme du mois (HTML = affichage après script), formulaire avec réponses simulées. Les défauts déjà au plan sont étiquetés « connu » avec leur numéro.
7. **Limite d’envois.** Si `contact.php` ou `ratelimit.php` a changé (visible dans l’état de départ), `npm run test:limite` : tests unitaires (IPv4, IPv6, plafond, sel, fichiers illisibles) et 12 envois simultanés (5 acceptés, 7 refusés en 429 avec `Retry-After`). Sans changement de PHP, le noter « non lancé » dans le rapport.
8. **Validation du formulaire.** Si `contact.php` a changé (visible dans l’état de départ), `npm run test:contact` : vrais envois en local (longueurs en caractères, nom et prénom à 100, textes des erreurs, délai entre deux envois), avec une seconde passe sans `mb_strlen`. Sans changement de PHP, le noter « non lancé » dans le rapport.
9. **Hors de portée.** Dire ce qui n’a pas été testé : page 404 réelle (Apache, action 1.7), liens HelloAsso, Safari/Firefox, en-têtes du serveur en ligne.

## Compte rendu

Commencer par l’alerte du point 3 s’il y en a une. Puis un tableau :

| Contrôle | Résultat | Détail |
|---|---|---|
| Build | ✅ / ❌ | … |
| Fichiers construits à jour | ✅ / ⚠️ | fichiers modifiés par le build |
| `?v=` | ✅ / ❌ | … |
| Validation HTML | ✅ / ❌ | nombre d’erreurs, lesquelles |
| Navigateur (n/n) | ✅ / ❌ | contrôles en échec |
| Limite d’envois | ✅ / ❌ / non lancé | contrôles en échec (seulement si PHP modifié) |
| Validation du formulaire | ✅ / ❌ / non lancé | contrôles en échec (seulement si `contact.php` modifié) |

Conclure par ce qui reste à faire, sans le faire.
