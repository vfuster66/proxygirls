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
                    const emailPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
                    if (!emailPattern.test(value)) {
                        isValid = false;
                        errorMessage = 'Veuillez entrer une adresse email valide.';
                    }
                }

                if (isValid) {
                    input.setAttribute('aria-invalid', 'false');
                    errorElement.textContent = '';
                    errorElement.setAttribute('aria-live', 'off');
                } else {
                    input.setAttribute('aria-invalid', 'true');
                    errorElement.textContent = errorMessage;
                    errorElement.setAttribute('aria-live', 'polite');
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
                if (input.value.trim()) {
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
                formStatus.textContent = 'Veuillez corriger les erreurs dans le formulaire.';
                formStatus.className = 'form-status error';
                formStatus.setAttribute('aria-live', 'assertive');
                formStatus.setAttribute('tabindex', '-1');
                formStatus.focus();
                return;
            }

            const submitBtn = form.querySelector('input[type="submit"]');
            const originalText = submitBtn.value;

            // Créer ou récupérer le spinner
            let spinner = submitBtn.parentElement.querySelector('.submit-spinner');
            if (!spinner) {
                spinner = document.createElement('span');
                spinner.className = 'submit-spinner';
                spinner.setAttribute('aria-hidden', 'true');
                submitBtn.parentElement.insertBefore(spinner, submitBtn);
            }
            spinner.classList.remove('hidden');

            submitBtn.value = 'Envoi en cours...';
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
                    if (!response.ok) {
                        return response.json()
                            .then(data => {
                                throw new Error(data.error || `Erreur serveur (${response.status})`);
                            })
                            .catch(() => {
                                throw new Error(`Erreur serveur (${response.status}). Veuillez réessayer.`);
                            });
                    }
                    return response.json();
                })
                .then(data => {
                    if (data.success) {
                        // Masquer le spinner avant d'afficher le succès
                        const spinner = submitBtn.parentElement.querySelector('.submit-spinner');
                        if (spinner) {
                            spinner.classList.add('hidden');
                        }

                        showNotification(data.message || 'Message envoyé avec succès !', 'success');
                        formStatus.textContent = data.message || 'Votre message a été envoyé avec succès ! Nous vous répondrons dans les plus brefs délais.';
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

                        submitBtn.value = originalText;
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
                                    errorElement.setAttribute('aria-live', 'polite');
                                }
                            });
                            formStatus.textContent = 'Veuillez corriger les erreurs dans le formulaire.';
                            formStatus.className = 'form-status error';
                            formStatus.setAttribute('aria-live', 'assertive');
                            formStatus.setAttribute('tabindex', '-1');
                            formStatus.focus();

                            submitBtn.value = originalText;
                            submitBtn.disabled = false;
                        } else {
                            throw new Error(data.error || 'Erreur lors de l\'envoi');
                        }
                    }
                })
                .catch(error => {
                    logError('Erreur formulaire:', error);
                    const errorMessage = error.message || 'Une erreur est survenue lors de l\'envoi du message. Veuillez réessayer plus tard ou nous contacter directement à contact@proxygirls.fr';

                    showNotification(errorMessage, 'error');
                    formStatus.textContent = errorMessage;
                    formStatus.className = 'form-status error';
                    formStatus.setAttribute('aria-live', 'assertive');
                    formStatus.setAttribute('tabindex', '-1');
                    formStatus.focus();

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
                        submitBtn.value = originalText;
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

