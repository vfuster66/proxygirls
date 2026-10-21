/* ============================================
   DIALOGS - Fenêtres de détail des actualités
   ============================================ */

export function initDialogs() {
    document.querySelectorAll('[data-ouvre]').forEach(btn =>
        btn.addEventListener('click', () => {
            const dlg = document.getElementById(btn.dataset.ouvre);
            if (dlg) dlg.showModal();
        })
    );

    document.querySelectorAll('dialog').forEach(d => {
        const fermer = d.querySelector('.fermer');
        if (fermer) fermer.addEventListener('click', () => d.close());
        d.addEventListener('click', e => {
            if (e.target === d) d.close();
        });
    });
}
