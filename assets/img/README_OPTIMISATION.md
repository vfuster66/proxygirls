# Images Optimisées

## ✅ Images Optimisées Disponibles

Les images ont été optimisées avec succès et sont disponibles dans le dossier `optimized/` :

- ✅ `francebleu1.webp` : 2.9M → **84K** (-97% 🎉)
- ✅ `francebleu2.webp` : 2.9M → **87K** (-97% 🎉)
- ✅ `barcelone1.webp` : 2.0M → **204K** (-89% 🎉)
- ✅ `barcelone2.webp` : 1.6M → **173K** (-89% 🎉)
- ✅ `barcelone.webp` : 212K → **129K** (-39%)

**Total économisé : ~9.5MB !**

## 🚀 Pour Activer les Images Optimisées

Remplacez les images originales par les versions optimisées :

```bash
# Depuis le dossier assets/img/
cp optimized/francebleu1.webp francebleu1.webp
cp optimized/francebleu2.webp francebleu2.webp
cp optimized/barcelone1.webp barcelone1.webp
cp optimized/barcelone2.webp barcelone2.webp
cp optimized/barcelone.webp barcelone.webp
```

Ou faites une sauvegarde et remplacez directement :

```bash
# Sauvegarder les originaux
mkdir -p originals
mv francebleu1.webp francebleu2.webp barcelone1.webp barcelone2.webp barcelone.webp originals/

# Activer les optimisées
mv optimized/*.webp .
```

## 📈 Impact Attendu

Après remplacement des images :

- **LCP** : Passage de 31.0s à <2.5s (objectif)
- **Performance Score** : Passage de 53/100 à 90+/100
- **Taille totale** : Réduction de ~9.5MB

## ✨ Vérification

Après remplacement, relancez un audit Lighthouse pour vérifier l'amélioration du score de performance.
