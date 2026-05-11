/**
 * Search Service (Firestore)
 * Queries the /users collection for skill discovery.
 * Note: Firestore cannot do full-text search, so we filter by category/proficiency
 * and do client-side text matching on the skill title.
 */

import {
  collection,
  query,
  where,
  getDocs,
  limit,
} from 'firebase/firestore';
import { db } from './index';
import { firestoreDocToAppUser } from './userService';
import { AppUser } from '../../types/models';

export interface SearchResult {
  uid: string;
  name: string;
  avatar: string;
  avatarUrl: string | null;
  location: string;
  rating: number;
  totalExchanges: number;
  skill: string;
  category: string;
  proficiency: string;
  description: string;
}

export interface SearchFilters {
  query?: string;
  category?: string;   // e.g. "Programming" — empty string means all
  proficiency?: string; // e.g. "Advanced" — empty string means all
}

// ---------------------------------------------------------------------------
// Search users by skill category and proficiency level
// Returns a flat list where each user may appear once per matched skill
// ---------------------------------------------------------------------------
export async function searchUsers(filters: SearchFilters): Promise<SearchResult[]> {
  const usersRef = collection(db, 'users');

  // Fetch active users — no orderBy to avoid composite index requirement.
  // We sort by rating client-side after filtering.
  const q = query(usersRef, where('isActive', '==', true), limit(100));

  const snapshot = await getDocs(q);
  const results: SearchResult[] = [];

  snapshot.forEach((doc) => {
    const data = doc.data();
    const offeredSkills: any[] = data.offeredSkills ?? [];

    offeredSkills.forEach((skill) => {
      const matchesCategory =
        !filters.category || skill.category === filters.category;
      const matchesProficiency =
        !filters.proficiency || skill.proficiency === filters.proficiency;
      const matchesQuery =
        !filters.query ||
        skill.title.toLowerCase().includes(filters.query.toLowerCase()) ||
        (data.name ?? '').toLowerCase().includes(filters.query.toLowerCase());

      if (matchesCategory && matchesProficiency && matchesQuery) {
        const name = data.name ?? data.username ?? '';
        results.push({
          uid: doc.id,
          name,
          avatar: name.slice(0, 2).toUpperCase(),
          avatarUrl: data.avatarUrl ?? null,
          location: data.location ?? '',
          rating: data.rating ?? 0,
          totalExchanges: data.totalExchanges ?? 0,
          skill: skill.title,
          category: skill.category,
          proficiency: skill.proficiency,
          description: skill.description ?? '',
        });
      }
    });
  });

  // Sort highest-rated users first (client-side, no index needed)
  return results.sort((a, b) => b.rating - a.rating);
}

// ---------------------------------------------------------------------------
// Get a single user for MatchDetail screen
// ---------------------------------------------------------------------------
export async function getUserForMatch(uid: string): Promise<AppUser | null> {
  const { getUser } = await import('./userService');
  return getUser(uid);
}
