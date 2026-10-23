/* ============================================
   FORMS - Gestion des formulaires
   ============================================ */

import { shouldAnimate, logError } from './utils.js';

export function showNotification(message, type = 'info') {
    try {
        if (!shouldAnimate()) {
            alert(message);
            return;
        }

        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.setAttribute('role', 'alert');
        notification.setAttribute('aria-live', 'assertive');

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transition = 'opacity 0.3s ease';
            setTimeout(() => {
                if (notification && notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 3000);
    } catch (error) {
        logError('Erreur lors de l\'affichage de la notification:', error);
        alert(message);
    }
}

// Adresse e-mail : vérification volontairement permissive (texte, @, un point dans le domaine,
// aucune espace). C'est le serveur (contact.php) qui décide : le navigateur ne doit jamais
// refuser une adresse que le serveur accepterait, et les refus du serveur s'affichent sous le champ.
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

function isValidEmail(value) {
    return EMAIL_PATTERN.test(value);
}

// Libellé de chaque champ dans les messages de longueur (mêmes textes que contact.php)
const LIBELLES = { name: 'Le nom', firstname: 'Le prénom', message: 'Le message' };

// Longueur en caractères, comme côté serveur (un émoji compte pour 1)
function longueur(value) {
    return [...value].length;
}

const MESSAGE_FORMULAIRE_INVALIDE = 'Certains champs sont à corriger : regarde les messages sous chaque champ.';
const MESSAGE_ENVOYE = 'Ton message a été envoyé avec succès ! Nous te répondrons dans les plus brefs délais.';
const MESSAGE_ERREUR_ENVOI = 'Une erreur est survenue lors de l’envoi du message. Réessaie plus tard ou écris-nous directement à contact@proxygirls.fr.';

export function initForm() {
    try {
        const form = document.querySelector('form');
        if (!form) return;

        const nameInput = document.getElementById('name');
        const firstnameInput = document.getElementById('firstname');
        const emailInput = document.getElementById('email');
        const messageInput = document.getElementById('message');
        const formStatus = document.querySelector('.form-status');

        function validateField(input, errorElement) {
            try {
                if (!input || !errorElement) {
                    return false;
                }

                const value = input.value.trim();
                let isValid = true;
                let errorMessage = '';

                if (input.hasAttribute('required') && !value) {
                    isValid = false;
                    errorMessage = 'Ce champ est obligatoire.';
                } else if (input.type === 'email' && value) {
                    if (!isValidEmail(value)) {
                        isValid = false;
                        errorMessage = 'L’adresse e-mail n’est pas valide.';
                    }
                } else if (input.minLength > 0 && longueur(value) < input.minLength) {
                    // Mêmes règles et mêmes messages que contact.php
                    isValid = false;
                    errorMessage = `${LIBELLES[input.id] || 'Ce champ'} doit contenir au moins ${input.minLength} caractères.`;
                } else if (input.maxLength > 0 && longueur(value) > input.maxLength) {
                    isValid = false;
                    errorMessage = `${LIBELLES[input.id] || 'Ce champ'} est trop long (maximum ${input.maxLength} caractères).`;
                }

                if (isValid) {
                    input.setAttribute('aria-invalid', 'false');
                    errorElement.textContent = '';
                } else {
                    input.setAttribute('aria-invalid', 'true');
                    if (errorElement.textContent !== errorMessage) {
                        errorElement.textContent = errorMessage;
                    }
                }

                return isValid;
            } catch (error) {
                logError('Erreur lors de la validation du champ:', error);
                return false;
            }
        }

        [nameInput, firstnameInput, emailInput, messageInput].forEach(input => {
            if (!input) return;
            const errorElement = document.getElementById(input.id + '-error');

            input.addEventListener('blur', function () {
                validateField(input, errorElement);
            });

            input.addEventListener('input', function () {
                // Pas d'erreur pendant la frappe : on ne re-vérifie que si le champ est déjà signalé
                if (input.getAttribute('aria-invalid') === 'true') {
                    validateField(input, errorElement);
                }
            });
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            form.classList.add('submitted');

            const nameValid = validateField(nameInput, document.getElementById('name-error'));
            const firstnameValid = validateField(firstnameInput, document.getElementById('firstname-error'));
            const emailValid = validateField(emailInput, document.getElementById('email-error'));
            const messageValid = validateField(messageInput, document.getElementById('message-error'));

            if (!nameValid || !firstnameValid || !emailValid || !messageValid) {
                formStatus.textContent = MESSAGE_FORMULAIRE_INVALIDE;
                formStatus.className = 'form-status error';
                formStatus.setAttribute('aria-live', 'assertive');
                formStatus.setAttribute('tabindex', '-1');
                formStatus.focus();
                return;
            }

            const submitBtn = form.querySelector('button[type="submit"]');
            const originalHTML = submitBtn.innerHTML;

            // Créer ou récupérer le spinner
            let spinner = submitBtn.parentElement.querySelector('.submit-spinner');
            if (!spinner) {
                spinner = document.createElement('span');
                spinner.className = 'submit-spinner';
                spinner.setAttribute('aria-hidden', 'true');
                submitBtn.parentElement.insertBefore(spinner, submitBtn);
            }
            spinner.classList.remove('hidden');

            submitBtn.textContent = 'Envoi en cours...';
            submitBtn.disabled = true;
            formStatus.textContent = '';
            formStatus.className = 'form-status';
            formStatus.setAttribute('aria-live', 'polite');
            formStatus.setAttribute('tabindex', '-1');

            // Récupérer le token CSRF
            const formData = new FormData(form);

            // Récupérer le token CSRF depuis l'endpoint puis envoyer le formulaire
            fetch('get_csrf_token.php')
                .then(response => response.json())
                .then(csrfData => {
                    if (csrfData.csrf_token) {
                        formData.append('csrf_token', csrfData.csrf_token);
                    }
                    return fetch('contact.php', {
                        method: 'POST',
                        body: formData
                    });
                })
                .catch(error => {
                    // Si erreur lors de la récupération du token CSRF, envoyer quand même
                    logError('Erreur récupération token CSRF, envoi sans token:', error);
                    return fetch('contact.php', {
                        method: 'POST',
                        body: formData
                    });
                })
                .then(response => {
                    // Un 400 contient les erreurs champ par champ : traité plus bas comme une réponse normale
                    if (!response.ok && response.status !== 400) {
                        return response.json()
                            .catch(() => ({}))
                            .then(data => {
                                throw new Error(data.error || `Une erreur est survenue (code ${response.status}). Réessaie dans quelques instants.`);
                            });
                    }
                    return response.json().catch(() => {
                        throw new Error('Réponse inattendue du serveur. Réessaie dans quelques instants ou écris-nous à contact@proxygirls.fr.');
                    });
                })
                .then(data => {
                    if (data.success) {
                        // Masquer le spinner avant d'afficher le succès
                        const spinner = submitBtn.parentElement.querySelector('.submit-spinner');
                        if (spinner) {
                            spinner.classList.add('hidden');
                        }

                        showNotification(data.message || MESSAGE_ENVOYE, 'success');
                        formStatus.textContent = data.message || MESSAGE_ENVOYE;
                        formStatus.className = 'form-status success';
                        formStatus.setAttribute('aria-live', 'polite');
                        formStatus.setAttribute('tabindex', '-1');

                        form.reset();
                        form.classList.remove('submitted');
                        [nameInput, firstnameInput, emailInput, messageInput].forEach(input => {
                            if (input) {
                                input.setAttribute('aria-invalid', 'false');
                                const errorElement = document.getElementById(input.id + '-error');
                                if (errorElement) errorElement.textContent = '';
                            }
                        });

                        submitBtn.innerHTML = originalHTML;
                        submitBtn.disabled = false;
                    } else {
                        // Masquer le spinner avant d'afficher les erreurs
                        const spinner = submitBtn.parentElement.querySelector('.submit-spinner');
                        if (spinner) {
                            spinner.classList.add('hidden');
                        }

                        if (data.errors) {
                            Object.keys(data.errors).forEach(fieldName => {
                                const field = document.getElementById(fieldName);
                                const errorElement = document.getElementById(fieldName + '-error');
                                if (field && errorElement) {
                                    field.setAttribute('aria-invalid', 'true');
                                    errorElement.textContent = data.errors[fieldName];
                                }
                            });
                            formStatus.textContent = MESSAGE_FORMULAIRE_INVALIDE;
                            formStatus.className = 'form-status error';
                            formStatus.setAttribute('aria-live', 'assertive');
                            formStatus.setAttribute('tabindex', '-1');
                            formStatus.focus();

                            submitBtn.innerHTML = originalHTML;
                            submitBtn.disabled = false;
                        } else {
                            throw new Error(data.error || 'Erreur lors de l\'envoi');
                        }
                    }
                })
                .catch(error => {
                    logError('Erreur formulaire:', error);
                    // « Failed to fetch », « Load failed », « NetworkError… » : coupure réseau
                    const errorMessage = error instanceof TypeError
                        ? 'Impossible d’envoyer le message : vérifie ta connexion internet, puis réessaie. Ton texte est conservé.'
                        : error.message || MESSAGE_ERREUR_ENVOI;

                    showNotification(errorMessage, 'error');
                    formStatus.textContent = errorMessage;
                    formStatus.className = 'form-status error';
                    formStatus.setAttribute('aria-live', 'assertive');
                    formStatus.setAttribute('tabindex', '-1');
                    formStatus.focus();

                    // Erreur générale (réseau, serveur) : le bouton redevient utilisable, la saisie est conservée
                    submitBtn.innerHTML = originalHTML;
                    submitBtn.disabled = false;

                    // Masquer le spinner seulement après avoir affiché le message d'erreur
                    const spinner = submitBtn.parentElement.querySelector('.submit-spinner');
                    if (spinner) {
                        // Petit délai pour s'assurer que le message est visible
                        setTimeout(() => {
                            spinner.classList.add('hidden');
                        }, 100);
                    }
                })
                .finally(() => {
                    // Le spinner et le bouton sont déjà gérés dans les blocs success/error/catch
                    // Cette fonction finally sert uniquement de fallback de sécurité
                    const spinner = submitBtn.parentElement.querySelector('.submit-spinner');
                    const hasError = formStatus.classList.contains('error');
                    const hasSuccess = formStatus.classList.contains('success');

                    // Fallback : si ni erreur ni succès n'ont été gérés, restaurer l'état
                    if (!hasError && !hasSuccess) {
                        submitBtn.innerHTML = originalHTML;
                        submitBtn.disabled = false;
                        if (spinner) {
                            spinner.classList.add('hidden');
                        }
                    }
                });
        });
    } catch (error) {
        logError('Erreur lors de l\'initialisation du formulaire:', error);
    }
}

