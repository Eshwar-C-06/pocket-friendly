/* =========================================
   LISTINGS SERVICE
   Firestore CRUD + Firebase Storage uploads
   ========================================= */

import {
    collection,
    doc,
    addDoc,
    getDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit,
    Timestamp
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

import {
    ref,
    uploadBytes,
    getDownloadURL
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js';

import { db, storage } from '../firebase-config.js';
import { awardListingCreated, awardListingSold } from './score.service.js';

/**
 * Create a new listing with image upload
 */
export async function createListing({
    sellerId,
    title,
    description,
    type,
    subject,
    price,
    imageFile
}) {
    if (!sellerId) throw new Error('Seller ID required');
    if (!title || !type || !subject || price === undefined) {
        throw new Error('Missing required fields');
    }

    let imageUrl = null;

    // Upload image to Firebase Storage
    if (imageFile) {
        const fileName = `${Date.now()}_${imageFile.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
        const imageRef = ref(storage, `listings/${sellerId}/${fileName}`);

        await uploadBytes(imageRef, imageFile, {
            contentType: imageFile.type
        });

        imageUrl = await getDownloadURL(imageRef);
    }

    // Create Firestore document
    const listingData = {
        sellerId,
        title: title.trim(),
        description: description?.trim() || '',
        type,
        subject,
        price: parseFloat(price),
        imageUrl,
        status: 'Available',
        views: 0,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
    };

    const docRef = await addDoc(collection(db, 'listings'), listingData);

    // Award contribution points
    await awardListingCreated(sellerId);

    return {
        id: docRef.id,
        ...listingData
    };
}

/**
 * Fetch recent available listings
 */
export async function fetchRecentListings(limitCount = 10) {
    const q = query(
        collection(db, 'listings'),
        where('status', '==', 'Available'),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    }));
}

/**
 * Fetch listings by seller ID (for profile page)
 */
export async function fetchUserListings(sellerId) {
    const q = query(
        collection(db, 'listings'),
        where('sellerId', '==', sellerId),
        orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    }));
}

/**
 * Fetch single listing by ID
 */
export async function getListingById(listingId) {
    const docRef = doc(db, 'listings', listingId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
}

/**
 * Mark listing as sold
 */
export async function markListingAsSold(listingId, sellerId) {
    const listingRef = doc(db, 'listings', listingId);

    await updateDoc(listingRef, {
        status: 'Sold',
        updatedAt: Timestamp.now()
    });

    // Award contribution points
    await awardListingSold(sellerId);

    return true;
}

/**
 * Delete a listing (by owner only)
 */
export async function deleteListing(listingId) {
    await deleteDoc(doc(db, 'listings', listingId));
    return true;
}

/**
 * Fetch listings by subject
 */
export async function fetchListingsBySubject(subject, limitCount = 20) {
    const q = query(
        collection(db, 'listings'),
        where('status', '==', 'Available'),
        where('subject', '==', subject),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    }));
}

/**
 * Increment view count for a listing
 */
export async function incrementListingViews(listingId) {
    const listingRef = doc(db, 'listings', listingId);
    await updateDoc(listingRef, {
        views: increment(1)
    });
}
