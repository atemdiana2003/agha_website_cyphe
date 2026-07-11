/**
 * AGHA Corporate Website - Form Validation
 * Handles form validation, error display, and submission
 */

class FormManager {
    constructor() {
        this.forms = document.querySelectorAll('.form');
        this.init();
    }
    
    init() {
        if (this.forms.length === 0) return;
        
        this.forms.forEach(form => {
            this.initFormValidation(form);
            this.initFloatingLabels(form);
        });
    }
    
    /**
     * Form Validation
     */
    initFormValidation(form) {
        const inputs = form.querySelectorAll('.form__input, .form__textarea');
        
        inputs.forEach(input => {
            // Validate on blur
            input.addEventListener('blur', () => {
                this.validateField(input);
            });
            
            // Clear error on input
            input.addEventListener('input', () => {
                this.clearError(input);
            });
        });
        
        // Validate on submit
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.validateForm(form);
        });
    }
    
    validateField(input) {
        const value = input.value.trim();
        const required = input.hasAttribute('required');
        const type = input.getAttribute('type');
        const minLength = input.getAttribute('minlength');
        const maxLength = input.getAttribute('maxlength');
        const pattern = input.getAttribute('pattern');
        
        let isValid = true;
        let errorMessage = '';
        
        // Required validation
        if (required && !value) {
            isValid = false;
            errorMessage = 'This field is required';
        }
        
        // Email validation
        if (type === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                isValid = false;
                errorMessage = 'Please enter a valid email address';
            }
        }
        
        // Min length validation
        if (minLength && value.length < parseInt(minLength)) {
            isValid = false;
            errorMessage = `Minimum ${minLength} characters required`;
        }
        
        // Max length validation
        if (maxLength && value.length > parseInt(maxLength)) {
            isValid = false;
            errorMessage = `Maximum ${maxLength} characters allowed`;
        }
        
        // Pattern validation
        if (pattern && value) {
            const regex = new RegExp(pattern);
            if (!regex.test(value)) {
                isValid = false;
                errorMessage = 'Please enter a valid value';
            }
        }
        
        if (!isValid) {
            this.showError(input, errorMessage);
        }
        
        return isValid;
    }
    
    validateForm(form) {
        const inputs = form.querySelectorAll('.form__input, .form__textarea');
        let isFormValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isFormValid = false;
            }
        });
        
        if (isFormValid) {
            this.submitForm(form);
        }
    }
    
    showError(input, message) {
        const formGroup = input.closest('.form__group');
        const errorElement = formGroup.querySelector('.form__error');
        
        formGroup.classList.add('form__group--error');
        
        if (errorElement) {
            errorElement.textContent = message;
        }
    }
    
    clearError(input) {
        const formGroup = input.closest('.form__group');
        formGroup.classList.remove('form__group--error');
    }
    
    /**
     * Form Submission
     */
    async submitForm(form) {
        const submitButton = form.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;

        submitButton.disabled = true;
        submitButton.textContent = 'Sending...';
        submitButton.classList.add('btn--loading');

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        let endpoint = form.dataset.endpoint;
        let method = 'POST';

        if (!endpoint) {
            if (form.id === 'contact-form') {
                endpoint = '/api/contact';
            } else if (form.id === 'newsletter-form') {
                endpoint = '/api/newsletter';
            } else {
                const emailInput = form.querySelector('input[type="email"]');
                if (emailInput && form.querySelectorAll('input, textarea').length === 1) {
                    endpoint = '/api/newsletter';
                    data.email = emailInput.value.trim();
                }
            }
        }

        try {
            if (!endpoint) {
                throw new Error('Form endpoint not configured');
            }

            const response = await fetch(endpoint, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Submission failed');
            }

            submitButton.textContent = 'Sent!';
            submitButton.classList.remove('btn--loading');
            this.showSuccessMessage(form, result.message);
            form.reset();
        } catch (error) {
            submitButton.textContent = 'Try Again';
            submitButton.classList.remove('btn--loading');
            this.showErrorMessage(form, error.message || 'Something went wrong. Please try again.');
        } finally {
            setTimeout(() => {
                submitButton.disabled = false;
                submitButton.textContent = originalText;
            }, 3000);
        }
    }

    showErrorMessage(form, message) {
        const errorMessage = document.createElement('div');
        errorMessage.className = 'form__success';
        errorMessage.style.cssText = `
            background: #EF4444;
            color: white;
            padding: 1rem;
            border-radius: 8px;
            margin-top: 1rem;
            text-align: center;
            animation: slideUp 0.3s ease;
        `;
        errorMessage.textContent = message;
        form.appendChild(errorMessage);
        setTimeout(() => errorMessage.remove(), 5000);
    }
    
    showSuccessMessage(form, message) {
        const successMessage = document.createElement('div');
        successMessage.className = 'form__success';
        successMessage.style.cssText = `
            background: #10B981;
            color: white;
            padding: 1rem;
            border-radius: 8px;
            margin-top: 1rem;
            text-align: center;
            animation: slideUp 0.3s ease;
        `;
        successMessage.textContent = message || 'Thank you! Your message has been sent successfully.';
        
        form.appendChild(successMessage);
        
        setTimeout(() => {
            successMessage.remove();
        }, 5000);
    }
    
    /**
     * Floating Labels
     */
    initFloatingLabels(form) {
        const inputs = form.querySelectorAll('.form__input, .form__textarea');
        
        inputs.forEach(input => {
            const label = input.previousElementSibling;
            
            if (label && label.classList.contains('form__label')) {
                // Check initial state
                if (input.value) {
                    label.classList.add('form__label--float');
                }
                
                // Add/remove on focus/blur/input
                input.addEventListener('focus', () => {
                    label.classList.add('form__label--float');
                });
                
                input.addEventListener('blur', () => {
                    if (!input.value) {
                        label.classList.remove('form__label--float');
                    }
                });
                
                input.addEventListener('input', () => {
                    if (input.value) {
                        label.classList.add('form__label--float');
                    }
                });
            }
        });
    }
}

// Initialize form manager when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new FormManager();
    });
} else {
    new FormManager();
}
