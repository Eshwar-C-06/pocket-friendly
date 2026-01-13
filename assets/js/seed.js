/* =========================================
   FIRESTORE SEED SCRIPT
   Run ONCE from browser console
   ========================================= */

import { collection, addDoc, getDocs, Timestamp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { db } from './firebase-config.js';

const SUBJECTS_TO_SEED = [
  { name: "Data Structures", category: "Computer Science", isActive: true },
  { name: "Algorithms", category: "Computer Science", isActive: true },
  { name: "Operating Systems", category: "Computer Science", isActive: true },
  { name: "Database Management", category: "Computer Science", isActive: true },
  { name: "Computer Networks", category: "Computer Science", isActive: true },
  { name: "Machine Learning", category: "Computer Science", isActive: true },
  { name: "Artificial Intelligence", category: "Computer Science", isActive: true },
  { name: "Web Development", category: "Computer Science", isActive: true },

  { name: "Calculus", category: "Mathematics", isActive: true },
  { name: "Linear Algebra", category: "Mathematics", isActive: true },
  { name: "Discrete Mathematics", category: "Mathematics", isActive: true },
  { name: "Statistics", category: "Mathematics", isActive: true },

  { name: "Physics", category: "Science", isActive: true },
  { name: "Chemistry", category: "Science", isActive: true },

  { name: "Electronics", category: "Engineering", isActive: true },
  { name: "Mechanical Engineering", category: "Engineering", isActive: true },

  { name: "Economics", category: "Humanities", isActive: true }
];

export async function seedSubjects() {
  console.log('🌱 Seeding subjects...');

  const existing = await getDocs(collection(db, 'subjects'));
  if (existing.size > 0) {
    console.log(`⚠ Subjects already exist (${existing.size}). Skipping.`);
    return;
  }

  for (const subject of SUBJECTS_TO_SEED) {
    await addDoc(collection(db, 'subjects'), {
      ...subject,
      createdAt: Timestamp.now()
    });
    console.log(`✅ Added: ${subject.name}`);
  }

  console.log('🎉 Subjects seeded successfully!');
}

// Expose to browser console
window.seedSubjects = seedSubjects;

console.log('📦 seed.js loaded. Run seedSubjects() in console.');
