---
name: correction
description: >-
  Applique une action du PLAN.md de bout en bout : analyse, modification,
  diff, attente de validation, build, validate, commit, push, mise à jour du
  plan. À lancer avec /correction (action suivante) ou /correction 1.7
  (action nommée).
argument-hint: "[identifiant de l’action, ex. 1.7]"
disable-model-invocation: true
allowed-tools: Read Edit Grep Glob Bash(git status *) Bash(git diff *) Bash(npm run *)
---

# Correction

Une action à la fois. Argument : `$ARGUMENTS`. S’il est vide, prendre dans `PLAN.md` la première action non faite (⬜ ou 🟡) de priorité la plus haute, dans l’ordre conseillé du plan. Annoncer laquelle avant de commencer. Une action ❓ est bloquée : dire ce qui manque et s’arrêter.

## Méthode

1. **Analyse.** Lire l’action dans `PLAN.md` et, dans `AUDIT.md` ou `AUDIT-SEO-IA.md`, les constats cités à la colonne « Origine ». Lire les fichiers concernés. Charger le skill adapté : `assets-css-js`, `portrait`, `formulaire-contact` ou `redaction-proxygirls`. Dire en quelques lignes ce qui sera changé, et ce qui ne le sera pas.
2. **Modification.** Faire uniquement ce que l’action demande. Ce qui sort du périmètre est signalé à la fin, jamais corrigé.
3. **Diff.** `git diff` des fichiers touchés, présenté tel quel. **S’arrêter et attendre la validation.** Aucune suite sans un « oui » explicite.
4. **Contrôles.** `npm run build` si CSS ou JS sont concernés, puis `npm run validate` ; `npm run test:navigateur` si le comportement change. Un échec est montré avec sa sortie, pas contourné. Si le build modifie des fichiers construits, ils font partie du diff : le montrer.
5. **Commit.** Demander l’accord avant de commiter. Message en français, à l’impératif présent, qui nomme ce qui change (« Corrige… », « Ajoute… »). Ajouter seulement les fichiers de l’action, par leur nom. Ne jamais `git add -A`. Avant de commiter, lancer `git diff --staged` et confirmer que tous les fichiers prévus y figurent, avec les changements attendus ; s’il en manque un ou si un changement diffère, s’arrêter et le dire. Le `git add` et le `git commit` sont deux commandes séparées, jamais enchaînées.
6. **Push.** Demander un second accord avant `git push`. Jamais de push sur `main`, jamais de `--force`.
7. **Plan.** Passer l’action à ✅ dans `PLAN.md` seulement quand le changement est dans les fichiers, et ajouter ce qui a été fait (comme les actions 1.22 à 1.25). Cette modification de `PLAN.md` entre dans le commit de l’action ou dans un commit suivant, au choix de la personne.

## Règles

- Étape d’analyse obligatoire : présenter le constat, les fichiers concernés et le changement prévu, puis attendre l’accord avant toute modification.
- Avant d’appliquer, noter dans `PLAN.md`, sur la ligne de l’action, le changement validé (liste courte), pour qu’une nouvelle session puisse le retrouver après un `/clear`.
- Modifier les fichiers avec l’outil d’édition (`Edit`), jamais avec `sed`, `awk`, `perl -i` ou une redirection.
- Ne jamais enchaîner une modification et un commit dans une même commande.
- Pas de commit ni de push sans accord explicite, même si l’action semble triviale.
- Ne jamais assouplir `contact.php` ni `.htaccess` pour faire passer un test.
- Ne jamais remplacer une image ou une police sous le même nom.
- Ne rien inventer : fait, date, chiffre, partenaire. Un manque se demande au bureau, et l’action reste ❓.
- Pour `contact.php`, `get_csrf_token.php`, `.htaccess` ou `forms.js`, faire relire par l’agent `gardien-securite` avant le diff final.
