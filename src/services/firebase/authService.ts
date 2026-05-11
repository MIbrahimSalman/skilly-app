/**
 * Firebase Auth Service
 *
 * Thin wrapper around Firebase Authentication SDK.
 * All business logic stays in AuthContext; this file only handles raw Firebase calls.
 *
 * Usage:
 *   import { firebaseSignIn, firebaseSignUp, ... } from '@/services/firebase/authService';
 */

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut as firebaseAuthSignOut,
  updateProfile,
  UserCredential,
  User,
} from 'firebase/auth';

import {
  doc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';

import { auth, db } from './index';

// ---------------------------------------------------------------------------
// Sign In
// ---------------------------------------------------------------------------
export async function firebaseSignIn(email: string, password: string): Promise<UserCredential> {
  return signInWithEmailAndPassword(auth, email, password);
}

// ---------------------------------------------------------------------------
// Sign Up
// Creates a Firebase Auth user and writes the initial Firestore user document.
// ---------------------------------------------------------------------------
export async function firebaseSignUp(
  email: string,
  password: string,
  username: string,
): Promise<UserCredential> {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const { user } = credential;

  // Set the Firebase Auth display name
  await updateProfile(user, { displayName: username });

  // Create the Firestore user document at /users/{uid}
  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    email: user.email,
    username,
    name: username,           // User can update this in EditProfile
    bio: '',
    location: '',
    avatarUrl: null,
    offeredSkills: [],
    wantedSkills: [],
    availability: {},
    rating: 0,
    totalExchanges: 0,
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return credential;
}

// ---------------------------------------------------------------------------
// Sign Out
// ---------------------------------------------------------------------------
export async function firebaseSignOut(): Promise<void> {
  return firebaseAuthSignOut(auth);
}

// ---------------------------------------------------------------------------
// Forgot Password
// Sends a password reset email via Firebase Authentication.
// ---------------------------------------------------------------------------
export async function firebaseSendPasswordReset(email: string): Promise<void> {
  return sendPasswordResetEmail(auth, email);
}

// ---------------------------------------------------------------------------
// Map Firebase Auth error codes to user-friendly messages
// ---------------------------------------------------------------------------
export function getAuthErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please try again.';
    case 'auth/email-already-in-use':
      return 'This email is already registered. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 8 characters with uppercase and a number.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Account temporarily locked. Try again later or reset your password.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    default:
      return 'An unexpected error occurred. Please try again.';
  }
}
