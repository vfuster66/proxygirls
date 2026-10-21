---
name: formulaire-contact
description: >-
  Modifie le formulaire de contact de ProxyGirl’s (index.html, forms.js,
  contact.php, get_csrf_token.php) en gardant les contrôles du navigateur
  et du serveur alignés. À utiliser dès qu’on touche au formulaire, à l’envoi,
  au jeton CSRF, aux messages d’erreur 400, 403 ou 429, ou au test PHP local.
---

# Formulaire de contact

Fichiers : le formulaire dans `index.html`, `assets/js/modules/forms.js`, `contact.php`, `get_csrf_token.php`.

`forms.js` est importé par `assets/js/home.js` et par `assets/js/main.js`. Après une modification : `npm run build`, pour régénérer `home.min.js` et `main.min.js`.

## Contrôles à garder des deux côtés

- Message : au moins 10 caractères, au plus 5000. Attributs `minlength` et `maxlength` sur le champ, même seuil dans `contact.php`. Texte d’erreur : « Le message doit contenir au moins 10 caractères. »
- Jeton CSRF lu via `get_csrf_token.php`, comparé avec `hash_equals` dans `contact.php`. Ne pas le rendre facultatif.
- Origines autorisées : `https://www.proxygirls.fr`, `https://proxygirls.fr`, `http://localhost`, `http://127.0.0.1`. Un autre hôte reçoit 403.
- Un envoi réussi bloque le suivant pendant 30 secondes (IP et session). Réponse 429 : « Veuillez attendre quelques instants avant de renvoyer un message. »
- Méthode autre que POST : 405. Champs invalides : 400, avec `errors` par champ. Le navigateur affiche ces messages ; ne pas les avaler.

Le destinataire est `contact@proxygirls.fr`. Ne pas ajouter d’autre adresse, ni de journal de messages, ni de secret dans le dépôt.

## Essai en local

Depuis la racine, avec le serveur déjà lancé ou :

```bash
PHP_CLI_SERVER_WORKERS=4 php -d sendmail_path=/usr/bin/true -S localhost:8000
```

`sendmail_path=/usr/bin/true` évite un 500 : il n’y a pas de serveur de messagerie en local, et aucun mail n’est envoyé. Pour un envoi accepté, écrire au moins 10 caractères et attendre 30 secondes entre deux succès. Ouvrir http://localhost:8000.
