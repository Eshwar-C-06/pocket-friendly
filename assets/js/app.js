/* =========================================
   APP ENTRY POINT (APP.JS)
   Firebase-integrated main logic
   ========================================= */

import { onAuthChange, getCurrentUserCached, logoutUser } from './services/auth.service.js';
import { initNavbarScroll, scrollToTop } from './utils.js';

class App {
    constructor() {
        this.init();
    }

    init() {
        console.log("Pocket Friendly App Initialized (Firebase Mode)");
        this.setupNavigation();
        this.updateAuthUI();
        initNavbarScroll();
        this.setupFooter();

        // Listen for auth state changes
        onAuthChange((user) => {
            this.updateAuthUI(user);
        });
    }

    setupNavigation() {
        const currentPath = window.location.pathname;
        const navLinks = document.querySelectorAll('.nav-link');

        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (currentPath.includes(href) || (href === 'index.html' && currentPath === '/')) {
                link.classList.add('active');
            }
        });
    }

    updateAuthUI(user = null) {
        const authBtn = document.getElementById('auth-btn');
        if (!authBtn) return;

        const cachedUser = user || getCurrentUserCached();

        if (cachedUser) {
            authBtn.textContent = cachedUser.name?.split(' ')[0] || 'Profile';
            authBtn.href = 'profile.html';
        } else {
            authBtn.textContent = 'Student Login';
            authBtn.href = 'login.html';
        }
    }

    setupFooter() {
        const backToTop = document.querySelector('.back-to-top');
        if (backToTop) {
            backToTop.addEventListener('click', scrollToTop);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
