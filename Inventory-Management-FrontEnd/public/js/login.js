/**
 * StockFlow - Login Page Script
 */

document.addEventListener('DOMContentLoaded', () => {
    // Check if already authenticated
    if (auth.isAuthenticated()) {
        window.location.href = '/';
        return;
    }

    const loginForm = document.getElementById('login-form');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const rememberMeCheckbox = document.getElementById('remember-me');
    const togglePasswordBtn = document.getElementById('toggle-password');
    const quickLoginButtons = document.querySelectorAll('.quick-login');

    // Focus username field on load
    usernameInput.focus();

    // Password visibility toggle
    togglePasswordBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const type = passwordInput.type === 'password' ? 'text' : 'password';
        passwordInput.type = type;
        
        const icon = togglePasswordBtn.querySelector('i');
        icon.className = type === 'password' ? 'ti ti-eye' : 'ti ti-eye-off';
    });

    // Real-time validation
    usernameInput.addEventListener('input', () => {
        validateField(usernameInput);
    });

    passwordInput.addEventListener('input', () => {
        validateField(passwordInput);
    });

    // Quick login buttons
    quickLoginButtons.forEach(button => {
        button.addEventListener('click', () => {
            const username = button.getAttribute('data-username');
            const password = button.getAttribute('data-password');
            
            usernameInput.value = username;
            passwordInput.value = password;
            
            // Trigger validation
            validateField(usernameInput);
            validateField(passwordInput);
            
            // Submit form after a brief delay for visual feedback
            setTimeout(() => {
                loginForm.dispatchEvent(new Event('submit'));
            }, 300);
        });
    });

    // Form submission
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Validate all fields
        const isUsernameValid = validateField(usernameInput);
        const isPasswordValid = validateField(passwordInput);

        if (!isUsernameValid || !isPasswordValid) {
            // Shake the form to indicate error
            const card = document.querySelector('.login-card');
            card.classList.add('shake');
            setTimeout(() => card.classList.remove('shake'), 500);
            return;
        }

        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        const rememberMe = rememberMeCheckbox.checked;
        const submitBtn = e.target.querySelector('button[type="submit"]');

        try {
            // Disable form
            submitBtn.disabled = true;
            submitBtn.classList.add('loading');
            
            const originalHTML = submitBtn.innerHTML;
            submitBtn.innerHTML = '<span class="btn-text">Signing in...</span>';

            // Attempt login
            await auth.login(username, password, rememberMe);

            // Show success message
            submitBtn.innerHTML = '<span class="btn-text">Success! Redirecting...</span>';

            // Redirect after brief delay
            setTimeout(() => {
                window.location.href = '/';
            }, 800);

        } catch (error) {
            // Reset button
            submitBtn.disabled = false;
            submitBtn.classList.remove('loading');
            submitBtn.innerHTML = '<span class="btn-text">Sign In</span><i class="ti ti-arrow-right btn-icon"></i>';

            // Show error
            showError(error.message || 'Login failed. Please try again.');

            // Shake the card
            const card = document.querySelector('.login-card');
            card.classList.add('shake');
            setTimeout(() => card.classList.remove('shake'), 500);

            // Clear password
            passwordInput.value = '';
            passwordInput.focus();
        }
    });

    // Enter key to submit
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            loginForm.dispatchEvent(new Event('submit'));
        }
    });
});

/**
 * Validate form field
 */
function validateField(field) {
    const value = field.value.trim();
    const minLength = parseInt(field.getAttribute('minlength')) || 3;

    if (value.length === 0) {
        field.classList.add('error');
        return false;
    }

    if (value.length < minLength) {
        field.classList.add('error');
        return false;
    }

    field.classList.remove('error');
    return true;
}

/**
 * Show error message
 */
function showError(message) {
    // Create temporary error message
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ef4444;
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        z-index: 9999;
        animation: slideIn 0.3s ease;
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 0.95rem;
    `;
    errorDiv.innerHTML = `
        <i class="ti ti-alert-circle" style="font-size: 1.3rem;"></i>
        <span>${message}</span>
    `;

    document.body.appendChild(errorDiv);

    // Auto-remove after 4 seconds
    setTimeout(() => {
        errorDiv.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => errorDiv.remove(), 300);
    }, 4000);
}
