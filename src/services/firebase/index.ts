/**
 * Firebase Infrastructure
 *
 * This is the SINGLE source of truth for all Firebase service instances.
 * It ensures the Firebase app is only initialized once (singleton pattern).
 *
 * Usage throughout the app:
 *   import { auth, db, rtdb, storage } from '@/services/firebase';
 *
 * Services exported:
 *   auth     → Firebase Authentication
 *   db       → Cloud Firestore
 *   rtdb     → Realtime Database (used for chat messages)
 *   storage  → Firebase Storage (profile photos, content uploads)
 */

import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { initializeAuth, getAuth, Auth } from 'firebase/auth';
// @ts-ignore - getReactNativePersistence is missing from TypeScript types in some Firebase v11/v12 versions but exists at runtime
import { getReactNativePersistence } from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getDatabase, Database } from 'firebase/database';
import { getStorage, FirebaseStorage } from 'firebase/storage';

// ---------------------------------------------------------------------------
// 1. Environment Variable Validation
// ---------------------------------------------------------------------------
// All variables must be prefixed with EXPO_PUBLIC_ so Expo bundles them
// into the client. They are read from the .env file at the project root.

const {
  EXPO_PUBLIC_FIREBASE_API_KEY,
  EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  EXPO_PUBLIC_FIREBASE_APP_ID,
  EXPO_PUBLIC_FIREBASE_DATABASE_URL,
} = process.env;

// Validate that all required env vars are present at startup.
const requiredEnvVars: Record<string, string | undefined> = {
  EXPO_PUBLIC_FIREBASE_API_KEY,
  EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  EXPO_PUBLIC_FIREBASE_APP_ID,
  EXPO_PUBLIC_FIREBASE_DATABASE_URL,
};

const missingVars = Object.entries(requiredEnvVars)
  .filter(([, value]) => !value)
  .map(([key]) => key);

if (missingVars.length > 0) {
  throw new Error(
    `[Firebase] Missing required environment variables:\n${missingVars.join('\n')}\n\n` +
    'Please check your .env file in the project root.'
  );
}

// ---------------------------------------------------------------------------
// 2. Firebase Configuration
// ---------------------------------------------------------------------------

const firebaseConfig = {
  apiKey:            EXPO_PUBLIC_FIREBASE_API_KEY!,
  authDomain:        EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId:         EXPO_PUBLIC_FIREBASE_PROJECT_ID!,
  storageBucket:     EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET!,
  messagingSenderId: EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
  appId:             EXPO_PUBLIC_FIREBASE_APP_ID!,
  databaseURL:       EXPO_PUBLIC_FIREBASE_DATABASE_URL!,
};

// ---------------------------------------------------------------------------
// 3. Singleton App Initialization
// ---------------------------------------------------------------------------
// getApps() returns a list of already-initialized apps.
// If none exist yet, we initialize. Otherwise we reuse the existing instance.
// This prevents "Firebase App already exists" errors during hot reloads.

const app: FirebaseApp = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApp();

// ---------------------------------------------------------------------------
// 4. Typed Service Exports
// ---------------------------------------------------------------------------

/** Firebase Authentication — for sign in, sign up, sign out, and auth state */
// Use initializeAuth with AsyncStorage persistence for React Native
let _auth: Auth;
try {
  _auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage),
  });
} catch (e) {
  // If already initialized (e.g. during hot reload), reuse the auth instance
  _auth = getAuth(app);
}
export const auth: Auth = _auth;

/** Cloud Firestore — for users, sessions, notifications, connection requests */
export const db: Firestore = getFirestore(app);

/** Firebase Realtime Database — for low-latency chat message sync only */
export const rtdb: Database = getDatabase(app);

/** Firebase Storage — for profile avatars and content library file uploads */
export const storage: FirebaseStorage = getStorage(app);

/** The initialized Firebase App instance (rarely needed directly) */
export default app;
