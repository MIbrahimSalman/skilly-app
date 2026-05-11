/**
 * Connection Request Service (Firestore)
 * Manages the /connectionRequests collection.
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
  getDocs,
} from 'firebase/firestore';
import { db, rtdb } from './index';
import { ref as rtdbRef, set } from 'firebase/database';

export interface ConnectionRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  fromUserName: string;
  fromUserAvatar: string;
  message: string;
  skill: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: Date;
}

// ---------------------------------------------------------------------------
// Send a new connection request
// ---------------------------------------------------------------------------
export async function sendRequest(
  fromUserId: string,
  toUserId: string,
  message: string,
  skill: string,
  fromUserName: string,
): Promise<string> {
  const docRef = await addDoc(collection(db, 'connectionRequests'), {
    fromUserId,
    toUserId,
    fromUserName,
    message,
    skill,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

// ---------------------------------------------------------------------------
// Check if a connection request already exists between two users
// ---------------------------------------------------------------------------
export async function checkExistingRequest(fromUserId: string, toUserId: string): Promise<boolean> {
  const q = query(
    collection(db, 'connectionRequests'),
    where('fromUserId', '==', fromUserId),
    where('toUserId', '==', toUserId)
  );
  
  const snapshot = await getDocs(q);
  return !snapshot.empty;
}

// ---------------------------------------------------------------------------
// Subscribe to incoming requests for a user (real-time)
// Returns an unsubscribe function — call it in useEffect cleanup
// ---------------------------------------------------------------------------
export function subscribeToIncomingRequests(
  uid: string,
  onData: (requests: ConnectionRequest[]) => void,
): Unsubscribe {
  // Only filter by toUserId + status — no orderBy avoids a composite index requirement.
  // We sort client-side by createdAt descending after mapping.
  const q = query(
    collection(db, 'connectionRequests'),
    where('toUserId', '==', uid),
    where('status', '==', 'pending'),
  );

  return onSnapshot(q, (snapshot) => {
    const requests: ConnectionRequest[] = snapshot.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          fromUserId: data.fromUserId,
          toUserId: data.toUserId,
          fromUserName: data.fromUserName ?? 'Unknown',
          fromUserAvatar: (data.fromUserName ?? 'UN').slice(0, 2).toUpperCase(),
          message: data.message ?? '',
          skill: data.skill ?? '',
          status: data.status,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
        };
      })
      // Sort newest-first client-side (no composite index needed)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    onData(requests);
  });
}

// ---------------------------------------------------------------------------
// Accept or decline a connection request
// On accept, also creates a conversation node in Realtime Database
// ---------------------------------------------------------------------------
export async function updateRequestStatus(
  requestId: string,
  status: 'accepted' | 'declined',
  fromUserId?: string,
  toUserId?: string,
): Promise<void> {
  await updateDoc(doc(db, 'connectionRequests', requestId), {
    status,
    updatedAt: serverTimestamp(),
  });

  // On accept, create the RTDB conversation entry so messaging is ready
  if (status === 'accepted' && fromUserId && toUserId) {
    const conversationId = [fromUserId, toUserId].sort().join('_');
    const convRef = rtdbRef(rtdb, `conversations/${conversationId}`);
    await set(convRef, {
      participants: { [fromUserId]: true, [toUserId]: true },
      lastMessage: null,
      unreadCount: { [fromUserId]: 0, [toUserId]: 0 },
    });
  }
}

// ---------------------------------------------------------------------------
// Get accepted connections for a user
// ---------------------------------------------------------------------------
export async function getAcceptedConnections(uid: string): Promise<ConnectionRequest[]> {
  // Fetch where the user sent the request and it was accepted
  const qFrom = query(
    collection(db, 'connectionRequests'),
    where('fromUserId', '==', uid),
    where('status', '==', 'accepted')
  );
  
  // Fetch where the user received the request and it was accepted
  const qTo = query(
    collection(db, 'connectionRequests'),
    where('toUserId', '==', uid),
    where('status', '==', 'accepted')
  );

  const [snapFrom, snapTo] = await Promise.all([getDocs(qFrom), getDocs(qTo)]);
  
  const results: ConnectionRequest[] = [];
  
  const processDoc = (d: any) => {
    const data = d.data();
    results.push({
      id: d.id,
      fromUserId: data.fromUserId,
      toUserId: data.toUserId,
      fromUserName: data.fromUserName ?? 'Unknown',
      fromUserAvatar: (data.fromUserName ?? 'UN').slice(0, 2).toUpperCase(),
      message: data.message ?? '',
      skill: data.skill ?? '',
      status: data.status,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
    });
  };

  snapFrom.forEach(processDoc);
  snapTo.forEach(processDoc);

  return results.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}
