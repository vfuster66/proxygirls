
import { logError } from './utils.js';

export function initModal() {
    try {
        const modalTriggers = document.querySelectorAll('[data-modal]');
        const modalBP = document.getElementById('myModal');
        const modalBPTrigger = document.querySelector('.budget-participatif');
        const modalBPCE = document.getElementById('modalBPCE');
        const modalBPCETrigger = document.querySelector('.visite-bpce');
        const modalWebedia = document.getElementById('modalWebedia');
        const modalWebediaTrigger = document.querySelector('.meetup-webedia');
        modalTriggers.forEach(trigger => {
            const modalId = trigger.getAttribute('data-modal');
            const modal = document.getElementById(modalId);
            if (modal) {
                setupModal(modal, trigger);
            }
        });

        function setupModal(modal, trigger) {
            if (!modal) return;

            const closeBtn = modal.querySelector('.close');
            if (!closeBtn) return;

            const modalTitle = modal.querySelector('h3[id*="title"], h2[id*="title"]') ||
                modal.querySelector('h3, h2') ||
                modal.querySelector('.modal-content h3, .modal-content h2');

            modal._lastTrigger = trigger;

            function openModal(openingTrigger) {
                modal.style.display = 'flex';
                modal.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';

                if (openingTrigger) {
                    modal._lastTrigger = openingTrigger;
                } else {
                    const triggerFromHash = document.querySelector(`[data-modal="${modal.id}"]`);
                    if (triggerFromHash) {
                        modal._lastTrigger = triggerFromHash;
                    }
                }

                const announcement = document.createElement('div');
                announcement.className = 'sr-only';
                announcement.setAttribute('role', 'alert');
                announcement.setAttribute('aria-live', 'assertive');
                announcement.setAttribute('aria-atomic', 'true');
                const titleText = modalTitle ? modalTitle.textContent : 'Modale';
                announcement.textContent = `Modale ouverte : ${titleText}`;
                modal.appendChild(announcement);

                setTimeout(() => {
                    if (announcement.parentNode) {
                        announcement.remove();
                    }
                }, 1000);

                if (modalTitle) {
                    modalTitle.setAttribute('tabindex', '-1');
                    modalTitle.focus();
                } else {
                    closeBtn.focus();
                }
            }

            function closeModal() {
                modal.style.display = 'none';
                modal.setAttribute('aria-hidden', 'true');
                modal.removeAttribute('role');
                document.body.style.overflow = 'auto';

                if (window.location.hash === '#' + modal.id) {
                    history.pushState('', document.title, window.location.pathname + window.location.search);
                }

                const triggerToFocus = modal._lastTrigger || trigger;
                if (triggerToFocus && document.contains(triggerToFocus)) {
                    setTimeout(() => {
                        triggerToFocus.focus();
                    }, 0);
                } else if (trigger && document.contains(trigger)) {
                    setTimeout(() => {
                        trigger.focus();
                    }, 0);
                }
            }

            modal._openModal = openModal;

            if (trigger) {
                trigger.addEventListener('click', function (e) {
                    if (trigger.tagName === 'A') {
                        e.preventDefault();
                    }
                    openModal(trigger); // Passer le déclencheur pour mémorisation
                });
            }

            closeBtn.addEventListener('click', closeModal);

            modal.addEventListener('click', function (event) {
                if (event.target === modal) {
                    closeModal();
                }
            });

            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape' && modal.style.display === 'flex') {
                    closeModal();
                }
            });

            const focusableElements = modal.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            const firstFocusable = focusableElements[0];
            const lastFocusable = focusableElements[focusableElements.length - 1];

            modal.addEventListener('keydown', function (e) {
                if (modal.style.display !== 'flex') return;

                if (e.key === 'Tab') {
                    if (e.shiftKey && document.activeElement === firstFocusable) {
                        e.preventDefault();
                        lastFocusable.focus();
                    } else if (!e.shiftKey && document.activeElement === lastFocusable) {
                        e.preventDefault();
                        firstFocusable.focus();
                    }
                }
            });
        }

        setupModal(modalBP, modalBPTrigger);
        setupModal(modalBPCE, modalBPCETrigger);
        setupModal(modalWebedia, modalWebediaTrigger);

        function openModalFromHash() {
            const hash = window.location.hash;
            if (hash) {
                const modal = document.querySelector(hash);
                if (modal && modal.classList.contains('modal') && modal.style.display !== 'flex') {
                    const trigger = document.querySelector(`[data-modal="${hash.substring(1)}"]`);
                    if (modal._openModal) {
                        modal._openModal(trigger);
                    }
                }
            }
        }

        openModalFromHash();

        window.addEventListener('hashchange', function () {
            document.querySelectorAll('.modal').forEach(modal => {
                if (modal.style.display === 'flex') {
                    const closeBtn = modal.querySelector('.close');
                    if (closeBtn) {
                        closeBtn.click();
                    } else {
                        modal.style.display = 'none';
                        modal.setAttribute('aria-hidden', 'true');
                        modal.removeAttribute('role');
                        document.body.style.overflow = 'auto';
                        const trigger = modal._lastTrigger || document.querySelector(`[data-modal="${modal.id}"]`);
                        if (trigger && document.contains(trigger)) {
                            setTimeout(() => trigger.focus(), 0);
                        }
                    }
                }
            });

            openModalFromHash();
        });
    } catch (error) {
        logError('Erreur lors de l\'initialisation de la modale:', error);
    }
}

