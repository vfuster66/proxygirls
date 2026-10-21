#!/bin/bash
# Script de build pour minifier et bundler les assets
# Usage: ./build.sh

set -e

echo "🚀 Démarrage du build..."

# Créer les dossiers de sortie
mkdir -p dist/assets/css
mkdir -p dist/assets/js/modules
mkdir -p dist/assets/img

# Installer les dépendances si nécessaire
if ! command -v uglifyjs &> /dev/null; then
    echo "⚠️  uglify-js n'est pas installé. Installation..."
    npm install -g uglify-js
fi

if ! command -v csso &> /dev/null; then
    echo "⚠️  csso n'est pas installé. Installation..."
    npm install -g csso-cli
fi

# Fonction récursive pour résoudre les imports CSS
resolve_css_imports() {
    local file="$1"
    local base_dir="$2"
    
    # Éviter les boucles infinies (variable globale)
    if echo "$CSS_PROCESSED" | grep -q "^$file$"; then
        return
    fi
    CSS_PROCESSED="$CSS_PROCESSED"$'\n'"$file"
    
    if [ ! -f "$file" ]; then
        return
    fi
    
    local file_dir=$(dirname "$file")
    
    while IFS= read -r line || [ -n "$line" ]; do
        # Vérifier si la ligne contient @import
        if echo "$line" | grep -qE "@import[[:space:]]+['\"]"; then
            # Extraire le chemin du fichier importé
            import_path=$(echo "$line" | sed -E "s/.*@import[[:space:]]*['\"](.*)['\"].*/\1/")
            # Résoudre le chemin relatif
            if [[ "$import_path" != /* ]]; then
                import_path="$file_dir/$import_path"
            fi
            # Normaliser le chemin (résoudre les .. et .)
            import_path=$(cd "$(dirname "$import_path")" 2>/dev/null && pwd)/$(basename "$import_path")
            # Résoudre récursivement
            resolve_css_imports "$import_path" "$(dirname "$import_path")"
        else
            # Écrire les lignes non-import
            echo "$line"
        fi
    done < "$file"
}

# Bundler et minifier le CSS principal avec PurgeCSS
echo "📦 Bundling, purge et minification du CSS..."
if command -v npx &> /dev/null; then
    npx postcss assets/css/style.css --config postcss.config.js --output dist/assets/css/style.min.css
else
    echo "⚠️  PostCSS non trouvé, utilisation de csso sans purge..."
    TEMP_CSS=$(mktemp)
    CSS_PROCESSED=""
    cd assets/css
    resolve_css_imports "style.css" "$(pwd)" > "$TEMP_CSS"
    cd ../..
    csso "$TEMP_CSS" --output dist/assets/css/style.min.css
    rm "$TEMP_CSS"
fi

# Bundler et minifier le CSS de la page d'accueil (home.css)
echo "📦 Bundling et minification du CSS de la page d'accueil..."
TEMP_HOME_CSS=$(mktemp)
CSS_PROCESSED=""
(cd assets/css && resolve_css_imports "$(pwd)/home.css" "$(pwd)") > "$TEMP_HOME_CSS"
csso "$TEMP_HOME_CSS" --output dist/assets/css/home.min.css
rm "$TEMP_HOME_CSS"

# Minifier le CSS critique
echo "📦 Minification du CSS critique..."
csso assets/css/critical.css --output dist/assets/css/critical.min.css

# Bundler et minifier le JS principal
echo "📦 Bundling et minification du JS..."
# Note: Pour un vrai bundling avec imports, utiliser esbuild ou webpack
# Ici, on minifie simplement les fichiers
uglifyjs assets/js/main.js -o dist/assets/js/main.min.js -c -m

# Minifier les modules JS
echo "📦 Minification des modules JS..."
if [ -d "assets/js/modules" ]; then
    for file in assets/js/modules/*.js; do
        if [ -f "$file" ]; then
            filename=$(basename "$file")
            uglifyjs "$file" -o "dist/assets/js/modules/${filename%.js}.min.js" -c -m
        fi
    done
fi

# Copier les fichiers minifiés dans assets/ pour le développement
echo "📋 Copie des fichiers minifiés dans assets/ pour le développement..."
cp dist/assets/css/*.min.css assets/css/ 2>/dev/null || true
cp dist/assets/js/*.min.js assets/js/ 2>/dev/null || true
cp dist/assets/js/modules/*.min.js assets/js/modules/ 2>/dev/null || true

# Copier les autres assets
echo "📋 Copie des autres assets..."
cp -r assets/img dist/assets/ 2>/dev/null || true
cp -r assets/fonts dist/assets/ 2>/dev/null || true

# Copier les fichiers HTML (à mettre à jour manuellement avec les chemins minifiés)
echo "📄 Copie des fichiers HTML..."
cp -r *.html dist/ 2>/dev/null || true
cp -r articles dist/ 2>/dev/null || true
cp -r legal dist/ 2>/dev/null || true

echo "✅ Build terminé !"
echo "📝 Les fichiers minifiés ont été copiés dans assets/ pour le développement"
echo "📝 Note: Les références dans les HTML pointent déjà vers les fichiers .min.js et .min.css"

