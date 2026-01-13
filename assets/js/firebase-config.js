/* =========================================
   FIREBASE CONFIGURATION
   Pocket Friendly - Production Config
   ========================================= */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { getStorage } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js';

// Firebase configuration
// ⚠️ REPLACE THESE VALUES with your actual Firebase project config
const firebaseConfig = {
    apiKey: "AIzaSyDWJ23ztzDpsOljP7CK-dL2oU0IgMCydyM",
    authDomain: "pocket-friendly-b9438.firebaseapp.com",
    projectId: "pocket-friendly-b9438",
    storageBucket: "pocket-friendly-b9438.appspot.com",
    messagingSenderId: "195310718428",
    appId: "1:195310718428:web:a964b7c358b165df3e5319",
    measurementId: "G-JQYKGWFV33"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Allowed email domains for student verification
export const ALLOWED_EMAIL_DOMAINS = [
    '.edu.in',
    '.ac.in',
    '.edu',
    '@iitd.ac.in',
    '@iitb.ac.in',
    '@du.ac.in',
    '@jnu.ac.in'
];

/**
 * Check if email is from an allowed university domain
 */
export function isUniversityEmail(email) {
    if (!email) return false;
    const lowerEmail = email.toLowerCase();
    return ALLOWED_EMAIL_DOMAINS.some(domain => lowerEmail.endsWith(domain));
}
