/**
 * Session Service (Firestore)
 * Manages the /sessions collection.
 */

import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  updateDoc,
  doc,
  serverTimestamp,
  Unsubscribe,
  Timestamp,
} from 'firebase/firestore';
import { db } from './index';

export interface SessionDoc {
  id: string;
  proposedBy: string;
  participants: [string, string];
  skill: string;
  date: Date;
  meetLink: string;
  type: 'trial' | 'full';
  status: 'pending' | 'confirmed' | 'declined' | 'completed';
  otherUserId: string;    // convenience field: the participant who is NOT the current user
  otherUserName?: string;
  createdAt: Date;
}

// ---------------------------------------------------------------------------
// Propose a new session
// ---------------------------------------------------------------------------
export async function proposeSession(data: {
  proposedBy: string;
  participants: [string, string];
  skill: string;
  date: Date;
  meetLink: string;
  type: 'trial' | 'full';
}): Promise<string> {
  const docRef = await addDoc(collection(db, 'sessions'), {
    ...data,
    date: Timestamp.fromDate(data.date),
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

// ---------------------------------------------------------------------------
// Subscribe to all sessions involving a user (real-time)
// ---------------------------------------------------------------------------
export function subscribeToSessions(
  uid: string,
  onData: (sessions: SessionDoc[]) => void,
): Unsubscribe {
  const q = query(
    collection(db, 'sessions'),
    where('participants', 'array-contains', uid),
  );

  return onSnapshot(q, (snapshot) => {
    const sessions: SessionDoc[] = snapshot.docs.map((d) => {
      const data = d.data();
      const otherUserId = (data.participants as string[]).find((p) => p !== uid) ?? '';
      return {
        id: d.id,
        proposedBy: data.proposedBy,
        participants: data.participants,
        skill: data.skill ?? '',
        date: data.date?.toDate ? data.date.toDate() : new Date(),
        meetLink: data.meetLink ?? '',
        type: data.type ?? 'trial',
        status: data.status ?? 'pending',
        otherUserId,
        otherUserName: data.otherUserName ?? '',
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
      };
    });

    // Sort: soonest sessions first
    sessions.sort((a, b) => a.date.getTime() - b.date.getTime());
    onData(sessions);
  });
}

// ---------------------------------------------------------------------------
// Update session status (accept, decline, complete)
// ---------------------------------------------------------------------------
export async function updateSessionStatus(
  sessionId: string,
  status: 'confirmed' | 'declined' | 'completed',
): Promise<void> {
  await updateDoc(doc(db, 'sessions', sessionId), {
    status,
    updatedAt: serverTimestamp(),
  });
}
