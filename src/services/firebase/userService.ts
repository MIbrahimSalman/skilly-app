/**
 * User Service (Firestore)
 * Handles all read/write operations for user profiles at /users/{uid}
 */

import {
  doc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from './index';
import { AppUser } from '../../types/models';

// ---------------------------------------------------------------------------
// Get a single user profile by UID
// ---------------------------------------------------------------------------
export async function getUser(uid: string): Promise<AppUser | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return firestoreDocToAppUser(uid, snap.data());
}

// ---------------------------------------------------------------------------
// Update a user's profile fields (partial update)
// ---------------------------------------------------------------------------
export async function updateUser(uid: string, data: Partial<AppUser>): Promise<void> {
  const { uid: _uid, createdAt, ...safeData } = data as any;
  await updateDoc(doc(db, 'users', uid), {
    ...safeData,
    updatedAt: serverTimestamp(),
  });
}

// ---------------------------------------------------------------------------
// Upload a profile avatar to Firebase Storage and save URL to Firestore
// Returns the public download URL
// ---------------------------------------------------------------------------
export async function uploadAvatar(uid: string, localUri: string): Promise<string> {
  const response = await fetch(localUri);
  const blob = await response.blob();

  const storageRef = ref(storage, `avatars/${uid}/profile.jpg`);
  await uploadBytes(storageRef, blob);
  const downloadUrl = await getDownloadURL(storageRef);

  await updateDoc(doc(db, 'users', uid), {
    avatarUrl: downloadUrl,
    updatedAt: serverTimestamp(),
  });

  return downloadUrl;
}

// ---------------------------------------------------------------------------
// Helper: Convert raw Firestore data to AppUser model
// ---------------------------------------------------------------------------
export function firestoreDocToAppUser(uid: string, data: any): AppUser {
  const name = data.name ?? data.username ?? '';
  return {
    uid,
    email: data.email ?? '',
    username: data.username ?? '',
    name,
    bio: data.bio ?? '',
    location: data.location ?? '',
    avatar: name.slice(0, 2).toUpperCase() || '??',
    avatarUrl: data.avatarUrl ?? null,
    offeredSkills: data.offeredSkills ?? [],
    wantedSkills: data.wantedSkills ?? [],
    availability: data.availability ?? {},
    rating: data.rating ?? 0,
    totalExchanges: data.totalExchanges ?? 0,
    memberSince: data.createdAt?.toDate
      ? data.createdAt.toDate().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      : '2025',
    createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
  };
}
