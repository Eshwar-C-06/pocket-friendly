/* =========================================
   AUTHENTICATION PAGE LOGIC
   Firebase Real Authentication
   ========================================= */

import { signupUser, loginUser } from './services/auth.service.js';
import { isUniversityEmail } from './firebase-config.js';

class Auth {
    constructor() {
        this.form = document.getElementById('login-form');
        this.emailInput = document.getElementById('email');
        this.nameInput = document.getElementById('name');
        this.passwordInput = document.getElementById('password');
        this.gradeInput = document.getElementById('grade');
        this.universityInput = document.getElementById('university');
        this.errorDisplay = document.getElementById('form-error');
        this.isSignup = true; // Toggle between signup and login modes

        if (this.form) {
            this.init();
        }
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));

        // Setup Avatar Selection
        const avatars = document.querySelectorAll('.avatar-option');
        avatars.forEach(av => {
            av.addEventListener('click', () => {
                avatars.forEach(a => a.classList.remove('selected'));
                av.classList.add('selected');
                this.selectedAvatar = av.querySelector('img')?.src || av.dataset.src;
            });
        });

        // Default avatar
        if (avatars.length > 0) {
            avatars[0].click();
        }

        // Mode toggle if present
        const modeToggle = document.getElementById('mode-toggle');
        if (modeToggle) {
            modeToggle.addEventListener('click', () => this.toggleMode());
        }
    }

    async handleSubmit(e) {
        e.preventDefault();

        const email = this.emailInput.value.trim();
        const password = this.passwordInput?.value || '';

        // Validate email domain
        if (!isUniversityEmail(email)) {
            this.showError("Please use a valid university email (.edu.in, .ac.in)");
            return;
        }

        // Validate password
        if (password.length < 6) {
            this.showError("Password must be at least 6 characters");
            return;
        }

        // Show loading state
        const submitBtn = this.form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        submitBtn.disabled = true;

        try {
            if (this.isSignup) {
                await this.handleSignup(email, password);
            } else {
                await this.handleLogin(email, password);
            }
        } catch (error) {
            this.showError(this.getErrorMessage(error));
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    async handleSignup(email, password) {
        const name = this.nameInput.value.trim();
        const grade = this.gradeInput?.value || '';
        const university = this.universityInput?.value || '';

        // Validate name
        if (this.hasProfanity(name)) {
            throw new Error("Please use a respectful name.");
        }

        await signupUser({
            name,
            email,
            password,
            university,
            grade,
            avatar: this.selectedAvatar
        });

        // Success animation
        this.showSuccess('Account created! Redirecting...');

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }

    async handleLogin(email, password) {
        await loginUser(email, password);

        this.showSuccess('Login successful! Redirecting...');

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }

    showError(msg) {
        if (this.errorDisplay) {
            this.errorDisplay.textContent = msg;
            this.errorDisplay.style.display = 'block';
            this.errorDisplay.style.color = 'var(--color-accent-3)';

            gsap.from(this.errorDisplay, {
                x: -10,
                duration: 0.1,
                yoyo: true,
                repeat: 3
            });
        }
    }

    showSuccess(msg) {
        if (this.errorDisplay) {
            this.errorDisplay.textContent = msg;
            this.errorDisplay.style.display = 'block';
            this.errorDisplay.style.color = '#10b981';
        }
    }

    hasProfanity(text) {
        const badWords = ['admin', 'root', 'badword', 'idiot', 'stupid'];
        return badWords.some(word => text.toLowerCase().includes(word));
    }

    getErrorMessage(error) {
        const code = error.code || '';
        const messages = {
            'auth/email-already-in-use': 'This email is already registered',
            'auth/invalid-email': 'Invalid email address',
            'auth/weak-password': 'Password is too weak',
            'auth/user-not-found': 'No account found with this email',
            'auth/wrong-password': 'Incorrect password',
            'auth/too-many-requests': 'Too many attempts. Try again later.'
        };
        return messages[code] || error.message || 'An error occurred';
    }

    toggleMode() {
        this.isSignup = !this.isSignup;
        // Update UI based on mode
        const title = document.querySelector('.auth-header h1');
        const submitBtn = this.form.querySelector('button[type="submit"]');

        if (this.isSignup) {
            title.textContent = 'Join Our Community';
            submitBtn.innerHTML = '<i class="fas fa-check-circle"></i> Verify & Enter';
        } else {
            title.textContent = 'Welcome Back';
            submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
        }
    }
}

// Init Auth
new Auth();
