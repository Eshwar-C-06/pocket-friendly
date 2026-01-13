/* =========================================
   UTILITIES (UTILS.JS)
   ========================================= */

/**
 * Validates if an email belongs to a .edu.in or .ac.in domain
 * @param {string} email 
 * @returns {boolean}
 */
export const validateStudentEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isEmail = emailRegex.test(email);
    const isAcademic = email.endsWith('.edu.in') ||
        email.endsWith('.ac.in') ||
        email.endsWith('.edu') ||
        email.includes('university');
    return isEmail && isAcademic;
};

/**
 * Formats currency in INR
 * @param {number} amount 
 * @returns {string}
 */
export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(amount);
};

/**
 * Scroll to top smoothly
 */
export const scrollToTop = () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
};

/**
 * Add navbar scroll effect
 */
export const initNavbarScroll = () => {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
};
