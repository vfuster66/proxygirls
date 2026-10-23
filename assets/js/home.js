/* ============================================
   HOME - Point d'entrée de la page d'accueil
   (main.js reste utilisé par les articles et les mentions légales)
   ============================================ */

import { logError, updateThemeColor } from './modules/utils.js';
import { initMenu } from './modules/menu.js';
import { initTerminal } from './modules/terminal.js';
import { initDialogs } from './modules/dialogs.js';
import { initFemmeDuMois } from './modules/femme-du-mois.js';
import { initForm } from './modules/forms.js';
import { initLicorne } from './modules/licorne.js';
import { initPauseAnimations } from './modules/pause-animations.js';

function init() {
    try {
        updateThemeColor();
        initMenu();
        initTerminal();
        initDialogs();
        initFemmeDuMois();
        initForm();
        initLicorne();
        initPauseAnimations();
    } catch (error) {
        logError('Erreur lors de l\'initialisation de la page d\'accueil:', error);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
