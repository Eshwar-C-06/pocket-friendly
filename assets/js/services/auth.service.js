/* =========================================
   AUTHENTICATION SERVICE
   Firebase Auth operations
   ========================================= */

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    sendEmailVerification
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';

import {
    doc,
    setDoc,
    getDoc,
    Timestamp
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

import { auth, db, isUniversityEmail } from '../firebase-config.js';

/**
 * Sign up a new user with university email
 */
export async function signupUser({ name, email, password, university, grade, avatar }) {
    // Validate university email
    if (!isUniversityEmail(email)) {
        throw new Error('Please use a valid university email (.edu.in, .ac.in)');
    }

    // Create Firebase Auth user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Send email verification
    await sendEmailVerification(user);

    // Create user document in Firestore
    const userData = {
        name,
        email,
        university,
        grade,
        avatar: avatar || `https://api.dicebear.com/7.x/notionists/svg?seed=${name}`,
        verified: false,
        contributionScore: 0,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
    };

    await setDoc(doc(db, 'users', user.uid), userData);

    return {
        uid: user.uid,
        ...userData
    };
}

/**
 * Sign in existing user
 */
export async function loginUser(email, password) {
    // Validate university email
    if (!isUniversityEmail(email)) {
        throw new Error('Please use a valid university email');
    }

    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Fetch user data from Firestore
    const userDoc = await getDoc(doc(db, 'users', user.uid));

    if (!userDoc.exists()) {
        throw new Error('User profile not found');
    }

    const userData = userDoc.data();

    // Store token for session
    const token = await user.getIdToken();
    localStorage.setItem('pf_token', token);
    localStorage.setItem('pf_user', JSON.stringify({
        uid: user.uid,
        ...userData
    }));

    return {
        uid: user.uid,
        ...userData
    };
}

/**
 * Sign out current user
 */
export async function logoutUser() {
    await signOut(auth);
    localStorage.removeItem('pf_token');
    localStorage.removeItem('pf_user');
}

/**
 * Get current user from localStorage (cached)
 */
export function getCurrentUserCached() {
    const cached = localStorage.getItem('pf_user');
    return cached ? JSON.parse(cached) : null;
}

/**
 * Get current Firebase Auth user
 */
export function getCurrentAuthUser() {
    return auth.currentUser;
}

/**
 * Listen to auth state changes
 */
export function onAuthChange(callback) {
    return onAuthStateChanged(auth, async (user) => {
        if (user) {
            // Refresh user data from Firestore
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            if (userDoc.exists()) {
                const userData = { uid: user.uid, ...userDoc.data() };
                localStorage.setItem('pf_user', JSON.stringify(userData));
                callback(userData);
            }
        } else {
            localStorage.removeItem('pf_user');
            callback(null);
        }
    });
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated() {
    return auth.currentUser !== null;
}
