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
            defaultExtractor: content => content.match(/[\w-/:]+(?<!:)/g) || [],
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
        }),
        require('cssnano')({
            preset: 'default',
        }),
    ],
}
