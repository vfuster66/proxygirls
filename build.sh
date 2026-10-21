#!/bin/bash
# Script de build pour minifier et bundler les assets
# Usage: ./build.sh

set -e

echo "🚀 Démarrage du build..."

# Fonctionne aussi bien depuis un clone neuf : tout passe par npm (npm install)
ESBUILD="npx --no-install esbuild"
# Navigateurs visés par les bundles JS et CSS.
# Safari 14.1 est le minimum : Safari 14.0 n'est de toute façon pas pleinement pris en charge
# (les <dialog> exigent iOS 15.4, action C7) et esbuild le classe parmi les navigateurs sans
# déstructuration fiable.
TARGET="--target=chrome90,firefox90,safari14.1,edge90"

# CSS principal (portraits et mentions légales) : bundle, purge et minification
echo "📦 Bundling, purge et minification du CSS..."
npx postcss assets/css/style.css --config postcss.config.js --output assets/css/style.min.css

# CSS de la page d'accueil : un seul fichier, sans @import
echo "📦 Bundling et minification du CSS de la page d'accueil..."
$ESBUILD assets/css/home.css --bundle --minify $TARGET --external:/assets/* \
    --legal-comments=none --outfile=assets/css/home.min.css --log-level=warning

# CSS critique
echo "📦 Minification du CSS critique..."
$ESBUILD assets/css/critical.css --minify $TARGET --legal-comments=none \
    --outfile=assets/css/critical.min.css --log-level=warning

# JavaScript : un seul fichier module ES par type de page, sans fichier .map
echo "📦 Bundling et minification du JS (accueil et autres pages)..."
$ESBUILD assets/js/home.js --bundle --minify --format=esm $TARGET --legal-comments=none \
    --outfile=assets/js/home.min.js --log-level=warning
$ESBUILD assets/js/main.js --bundle --minify --format=esm $TARGET --legal-comments=none \
    --outfile=assets/js/main.min.js --log-level=warning

echo "✅ Compilation terminée"
echo "📝 Fichiers générés dans assets/ : style.min.css, home.min.css, critical.min.css, home.min.js, main.min.js"
