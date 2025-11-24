module.exports = {
    plugins: [
        require('postcss-import'),
        require('autoprefixer'),
        require('@fullhuman/postcss-purgecss')({
            content: [
                './index.html',
                './articles/**/*.html',
                './legal/**/*.html',
                './assets/js/main.js',
                './assets/js/modules/*.js'
            ],
            defaultExtractor: content => {
                // Extraire les classes CSS standard
                const standardMatches = content.match(/[\w-/:]+(?<!:)/g) || [];
                // Extraire les classes dans les template literals JavaScript
                const templateMatches = content.match(/class[Name]*\s*[:=]\s*['"`]([^'"`]+)['"`]/g) || [];
                const templateClasses = templateMatches.flatMap(match => {
                    const classes = match.match(/['"`]([^'"`]+)['"`]/);
                    return classes ? classes[1].split(/\s+/) : [];
                });
                // Extraire les classes dans classList.add/remove/toggle
                const classListMatches = content.match(/classList\.(add|remove|toggle)\(['"`]([^'"`]+)['"`]\)/g) || [];
                const classListClasses = classListMatches.map(match => {
                    const m = match.match(/['"`]([^'"`]+)['"`]/);
                    return m ? m[1] : null;
                }).filter(Boolean);
                return [...new Set([...standardMatches, ...templateClasses, ...classListClasses])];
            },
            safelist: {
                standard: [
                    'active',
                    'hidden',
                    'submitted',
                    'reduced-motion',
                    'notification',
                    'error',
                    'success',
                    'loading',
                    'visible',
                    'fade-in',
                    'sparkle',
                    'sr-only',
                    'submit-spinner',
                ],
                deep: [
                    /^nav-/,
                    /^hero-/,
                    /^modal/,
                    /^carousel-/,
                    /^femme-/,
                    /^actualites-/,
                    /^contact-/,
                    /^presentation-/,
                    /^photo-/,
                    /^btn/,
                    /^tag-/,
                    /^form-/,
                ],
            },
            // Réduire la taille en supprimant les commentaires et espaces inutiles
            fontFace: false,
            keyframes: false,
        }),
        require('cssnano')({
            preset: 'default',
        }),
    ],
}
