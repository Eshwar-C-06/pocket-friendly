/* =========================================
   CONTRIBUTION SCORE SERVICE
   Gamification logic for user engagement
   ========================================= */

import {
    doc,
    updateDoc,
    increment,
    getDoc
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

import { db } from '../firebase-config.js';

// Score constants
export const SCORE_ACTIONS = {
    NEW_LISTING: 10,
    LISTING_SOLD: 5,
    EMAIL_VERIFIED: 25,
    REPORTED_VIOLATION: -20
};

// Badge tiers
export const BADGE_TIERS = [
    { min: 0, max: 50, name: 'Newcomer', emoji: '🌱' },
    { min: 51, max: 200, name: 'Contributor', emoji: '⭐' },
    { min: 201, max: 500, name: 'Trusted', emoji: '🏆' },
    { min: 501, max: Infinity, name: 'Legend', emoji: '👑' }
];

/**
 * Add contribution points to user
 */
export async function addContributionPoints(userId, points, reason = '') {
    if (!userId) throw new Error('User ID required');

    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
        contributionScore: increment(points)
    });

    console.log(`[Score] User ${userId}: ${points > 0 ? '+' : ''}${points} (${reason})`);

    // Update local cache
    updateLocalUserScore(points);

    return points;
}

/**
 * Award points for creating a new listing
 */
export async function awardListingCreated(userId) {
    return addContributionPoints(userId, SCORE_ACTIONS.NEW_LISTING, 'New listing created');
}

/**
 * Award points when listing is marked as sold
 */
export async function awardListingSold(userId) {
    return addContributionPoints(userId, SCORE_ACTIONS.LISTING_SOLD, 'Listing sold');
}

/**
 * Award points for email verification
 */
export async function awardEmailVerified(userId) {
    return addContributionPoints(userId, SCORE_ACTIONS.EMAIL_VERIFIED, 'Email verified');
}

/**
 * Deduct points for violation (admin action)
 */
export async function penalizeViolation(userId) {
    return addContributionPoints(userId, SCORE_ACTIONS.REPORTED_VIOLATION, 'Reported violation');
}

/**
 * Get user's current badge based on score
 */
export function getBadgeForScore(score) {
    return BADGE_TIERS.find(tier => score >= tier.min && score <= tier.max) || BADGE_TIERS[0];
}

/**
 * Get user's contribution score from Firestore
 */
export async function getUserScore(userId) {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
        return userDoc.data().contributionScore || 0;
    }
    return 0;
}

/**
 * Update local cached user score
 */
function updateLocalUserScore(pointsDelta) {
    const cached = localStorage.getItem('pf_user');
    if (cached) {
        try {
            const user = JSON.parse(cached);
            user.contributionScore = (user.contributionScore || 0) + pointsDelta;
            localStorage.setItem('pf_user', JSON.stringify(user));
        } catch (e) {
            // Ignore cache update errors
        }
    }
}
