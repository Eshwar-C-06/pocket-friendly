/* =========================================
   SUBJECTS SERVICE
   Firestore fetch with localStorage caching
   ========================================= */

import {
    collection,
    getDocs,
    query,
    where,
    orderBy
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

import { db } from '../firebase-config.js';

const CACHE_KEY = 'pf_subjects';
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

// In-memory cache for instant access
let memoryCache = null;

/**
 * Fetch subjects with caching strategy
 * 1. Check memory cache
 * 2. Check localStorage cache
 * 3. Fetch from Firestore if needed
 */
export async function fetchSubjects() {
    // 1. Memory cache (instant)
    if (memoryCache) {
        return memoryCache;
    }

    // 2. LocalStorage cache
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
        try {
            const { data, timestamp } = JSON.parse(cached);
            if (Date.now() - timestamp < CACHE_TTL) {
                memoryCache = data;
                return data;
            }
        } catch (e) {
            // Invalid cache, continue to fetch
        }
    }

    // 3. Fetch from Firestore
    const subjects = await fetchSubjectsFromFirestore();

    // Update caches
    memoryCache = subjects;
    localStorage.setItem(CACHE_KEY, JSON.stringify({
        data: subjects,
        timestamp: Date.now()
    }));

    return subjects;
}

/**
 * Fetch subjects directly from Firestore
 */
async function fetchSubjectsFromFirestore() {
    const q = query(
        collection(db, 'subjects'),
        where('isActive', '==', true),
        orderBy('name', 'asc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    }));
}

/**
 * Force refresh subjects cache
 */
export async function refreshSubjectsCache() {
    const subjects = await fetchSubjectsFromFirestore();
    memoryCache = subjects;
    localStorage.setItem(CACHE_KEY, JSON.stringify({
        data: subjects,
        timestamp: Date.now()
    }));
    return subjects;
}

/**
 * Get subjects grouped by category
 */
export async function getSubjectsByCategory() {
    const subjects = await fetchSubjects();
    return subjects.reduce((acc, subject) => {
        const category = subject.category || 'Other';
        if (!acc[category]) acc[category] = [];
        acc[category].push(subject);
        return acc;
    }, {});
}

/**
 * Clear subjects cache
 */
export function clearSubjectsCache() {
    memoryCache = null;
    localStorage.removeItem(CACHE_KEY);
}
