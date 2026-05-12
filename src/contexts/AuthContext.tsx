import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';

import { auth, db } from '../services/firebase';
import {
  firebaseSignIn,
  firebaseSignUp,
  firebaseSignOut,
  getAuthErrorMessage,
} from '../services/firebase/authService';
import { AppUser } from '../types/models';

// ---------------------------------------------------------------------------
// Context Shape
// ---------------------------------------------------------------------------
interface AuthContextValue {
  user: AppUser | null;
  firebaseUser: FirebaseUser | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (data: { email: string; password: string; username: string }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// ---------------------------------------------------------------------------
// Helper: Convert Firestore doc to AppUser
// ---------------------------------------------------------------------------
async function fetchAppUser(firebaseUser: FirebaseUser): Promise<AppUser | null> {
  try {
    const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
    if (!snap.exists()) return null;

    const data = snap.data();
    return {
      uid: firebaseUser.uid,
      email: firebaseUser.email ?? '',
      username: data.username ?? '',
      name: data.name ?? '',
      bio: data.bio ?? '',
      location: data.location ?? '',
      avatar: (data.name ?? data.username ?? '??').slice(0, 2).toUpperCase(),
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
    } as AppUser;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------
export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true); // Start true — resolving auth state

  // Subscribe to Firebase auth state and user document.
  useEffect(() => {
    let unsubscribeUserDoc: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);

      // Clean up previous user doc listener if it exists
      if (unsubscribeUserDoc) {
        unsubscribeUserDoc();
        unsubscribeUserDoc = null;
      }

      if (fbUser) {
        // Set up real-time listener for the user's Firestore document
        unsubscribeUserDoc = onSnapshot(doc(db, 'users', fbUser.uid), (snap) => {
          if (snap.exists()) {
            const data = snap.data();

            // Auto-sign out banned users on next app load
            if (data.banned === true) {
              setUser(null);
              setIsLoading(false);
              firebaseSignOut();
              return;
            }

            const appUser = {
              uid: fbUser.uid,
              email: fbUser.email ?? '',
              username: data.username ?? '',
              name: data.name ?? data.username ?? '',
              bio: data.bio ?? '',
              location: data.location ?? '',
              avatar: (data.name ?? data.username ?? '??').slice(0, 2).toUpperCase(),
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
            } as AppUser;
            setUser(appUser);
          } else {
            setUser(null);
          }
          setIsLoading(false);
        });
      } else {
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeUserDoc) unsubscribeUserDoc();
    };
  }, []);

  // ---------------------------------------------------------------------------
  // Auth Actions
  // ---------------------------------------------------------------------------
  const signIn = async (email: string, password: string) => {
    const credential = await firebaseSignIn(email, password);
    // onAuthStateChanged will automatically update `user` — no manual setUser needed
  };

  const signUp = async (data: { email: string; password: string; username: string }) => {
    await firebaseSignUp(data.email, data.password, data.username);
    // onAuthStateChanged fires automatically after sign-up
  };

  const signOut = async () => {
    await firebaseSignOut();
    // onAuthStateChanged will set firebaseUser to null, which clears user state
  };

  return (
    <AuthContext.Provider value={{ user, firebaseUser, isLoading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
