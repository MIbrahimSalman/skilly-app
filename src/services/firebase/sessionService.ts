/**
 * Session Service (Firestore)
 * Manages the /sessions collection.
 *
 * Notification events:
 *   proposeSession     → notifies the other participant (type: 'session_reminder')
 *   updateSessionStatus confirmed  → notifies the proposer (type: 'session_reminder')
 *   updateSessionStatus declined   → notifies the proposer (type: 'session_reminder')
 *   updateSessionStatus completed  → notifies both participants (type: 'rating')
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
  getDoc,
} from 'firebase/firestore';
import { db } from './index';
import { createNotification } from './notificationService';

export interface SessionDoc {
  id: string;
  proposedBy: string;
  proposedByName?: string;
  participants: [string, string];
  skill: string;
  date: Date;
  meetLink: string;
  type: 'trial' | 'full';
  status: 'pending' | 'confirmed' | 'declined' | 'completed';
  otherUserId: string;
  otherUserName?: string;
  createdAt: Date;
}

// ---------------------------------------------------------------------------
// Propose a new session + notify the other participant
// ---------------------------------------------------------------------------
export async function proposeSession(data: {
  proposedBy: string;
  proposedByName?: string;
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

  // Notify the other participant
  const otherUserId = data.participants.find((p) => p !== data.proposedBy) ?? '';
  if (otherUserId) {
    const dateStr = data.date.toLocaleDateString('en-US', { 
      weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' 
    });
    await createNotification(otherUserId, {
      type: 'session_reminder',
      title: 'Session Proposed 📅',
      message: `${data.proposedByName ?? 'Someone'} wants to schedule a ${data.type} session for "${data.skill}" on ${dateStr}.`,
      read: false,
      relatedId: docRef.id,
      relatedType: 'session',
      fromUserId: data.proposedBy,
      fromUserName: data.proposedByName ?? '',
    });
  }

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
        proposedByName: data.proposedByName ?? '',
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

    sessions.sort((a, b) => a.date.getTime() - b.date.getTime());
    onData(sessions);
  });
}

// ---------------------------------------------------------------------------
// Update session status + fire the appropriate notification
// ---------------------------------------------------------------------------
export async function updateSessionStatus(
  sessionId: string,
  status: 'confirmed' | 'declined' | 'completed',
  actingUserName?: string,
): Promise<void> {
  await updateDoc(doc(db, 'sessions', sessionId), {
    status,
    updatedAt: serverTimestamp(),
  });

  // Fetch session to get participants
  const sessionSnap = await getDoc(doc(db, 'sessions', sessionId));
  if (!sessionSnap.exists()) return;

  const session = sessionSnap.data();
  const proposedBy: string = session.proposedBy ?? '';
  const participants: string[] = session.participants ?? [];
  const skill: string = session.skill ?? 'the session';
  const dateStr = session.date?.toDate
    ? session.date.toDate().toLocaleDateString('en-US', { 
        weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' 
      })
    : '';

  if (status === 'confirmed') {
    // Notify the proposer that their session was accepted
    await createNotification(proposedBy, {
      type: 'session_reminder',
      title: 'Session Confirmed! ✅',
      message: `${actingUserName ?? 'Your partner'} confirmed the session for "${skill}" on ${dateStr}. Check your sessions tab!`,
      read: false,
      relatedId: sessionId,
      relatedType: 'session',
      fromUserId: participants.find((p) => p !== proposedBy) ?? null,
      fromUserName: actingUserName ?? '',
    });
  }

  if (status === 'declined') {
    // Notify the proposer that their session was declined
    await createNotification(proposedBy, {
      type: 'session_reminder',
      title: 'Session Declined',
      message: `${actingUserName ?? 'Your partner'} declined the session for "${skill}" on ${dateStr}.`,
      read: false,
      relatedId: sessionId,
      relatedType: 'session',
      fromUserId: participants.find((p) => p !== proposedBy) ?? null,
      fromUserName: actingUserName ?? '',
    });
  }

  if (status === 'completed') {
    // Notify ALL participants to leave a rating
    for (const participantId of participants) {
      const otherId = participants.find((p) => p !== participantId) ?? '';
      await createNotification(participantId, {
        type: 'rating',
        title: 'Session Complete — Leave a Rating ⭐',
        message: `Your session for "${skill}" has been marked complete. Don't forget to rate your partner!`,
        read: false,
        relatedId: sessionId,
        relatedType: 'session',
        fromUserId: otherId,
        fromUserName: actingUserName ?? '',
      });
    }
  }
}
