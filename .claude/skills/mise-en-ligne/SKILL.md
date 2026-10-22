---
name: mise-en-ligne
description: >-
  Déroule la procédure de DEPLOIEMENT.md étape par étape sous forme de checklist,
  puis contrôle le site en ligne avec curl -I. À lancer avec /mise-en-ligne.
  Ne transfère jamais de fichier : l’envoi par FTP reste fait à la main.
disable-model-invocation: true
allowed-tools: Read Grep Bash(git status *) Bash(npm run build) Bash(npm run validate) Bash(curl -sI https://www.proxygirls.fr/*)
---

# Mise en ligne

Source unique : `DEPLOIEMENT.md`. Le relire à chaque fois et suivre sa version, pas celle de mémoire. Présenter la checklist, cocher au fur et à mesure, et s’arrêter à chaque étape qui demande une action humaine.

## Règles absolues

- Ne lancer **aucun** transfert : ni `ftp`, `sftp`, `scp`, `rsync`, ni client FTP. L’envoi est fait à la main par la personne qui publie.
- Ne demander ni ne noter aucun identifiant, mot de passe ou adresse de serveur FTP.
- Ne pas commiter ni pousser ici : si quelque chose doit l’être, le dire et s’arrêter.

## Checklist

1. **Préparer** : branche à publier connue, `npm run build`, `npm run validate`, puis `git status` : il doit être propre. Sinon, ne pas continuer : lister ce qui est modifié.
2. **Liste d’envoi** : reprendre le tableau « Envoyer / Ne pas envoyer » de `DEPLOIEMENT.md`. Rappeler l’ordre : `assets/` d’abord, les pages HTML ensuite. Rappeler que `.htaccess` est un fichier caché et que `logs/` ne s’envoie pas. Relever les images et polices renommées ou nouvelles, qui doivent partir avec les pages.
3. **Envoi** : **à faire à la main.** Attendre que la personne confirme que c’est fait.
4. **Contrôles en ligne** avec `curl -sI` sur `https://www.proxygirls.fr/…` seulement :
   - page d’accueil et un portrait : `200` et `Cache-Control: no-cache` ;
   - chaque CSS et JS du HTML local avec son `?v=` (les lire avec Grep dans `index.html`, `articles/` et `legal/`) : `200` et `public, max-age=31536000, immutable` ;
   - `/logs/` : `403` ; `/robots.txt` et `/sitemap.xml` : `200`.
   Aucun `404`. Si `Cache-Control` manque ou diffère, appliquer le conseil de `DEPLOIEMENT.md` (prévenir l’hébergeur).
5. **À la main, par la personne** : les 2 liens HelloAsso dans un navigateur ; un message de test par le formulaire et sa réception ; l’accueil et un portrait sur téléphone.
6. **Retour arrière** : rappeler la section 4 de `DEPLOIEMENT.md` si un contrôle échoue.

## Compte rendu

Tableau : étape, résultat (✅ / ❌ / ⏳ à faire par la personne), détail. Ne rien déclarer « en ligne » sans les contrôles de l’étape 4.
