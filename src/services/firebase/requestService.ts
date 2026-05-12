/**
 * Connection Request Service (Firestore)
 * Manages the /connectionRequests collection.
 *
 * Notification events:
 *   sendRequest        → notifies the recipient (type: 'request')
 *   updateRequestStatus accepted → notifies the original sender (type: 'request')
 *   updateRequestStatus declined → notifies the original sender (type: 'request')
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
import { createNotification } from './notificationService';

export interface ConnectionRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  fromUserName: string;
  toUserName?: string;
  fromUserAvatar: string;
  message: string;
  skill: string;        // skill offered by the sender
  wantedSkill: string;  // skill the sender wants to learn
  status: 'pending' | 'accepted' | 'declined';
  createdAt: Date;
}

// ---------------------------------------------------------------------------
// Send a new connection request + notify the recipient
// ---------------------------------------------------------------------------
export async function sendRequest(
  fromUserId: string,
  toUserId: string,
  message: string,
  skill: string,
  fromUserName: string,
  wantedSkill: string = '',
  toUserName: string = '',
): Promise<string> {
  const docRef = await addDoc(collection(db, 'connectionRequests'), {
    fromUserId,
    toUserId,
    fromUserName,
    toUserName,
    message,
    skill,
    wantedSkill,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Notify the recipient
  await createNotification(toUserId, {
    type: 'request',
    title: 'New Connection Request',
    message: `${fromUserName} wants to connect with you and learn ${wantedSkill || skill}.`,
    read: false,
    relatedId: docRef.id,
    relatedType: 'connectionRequest',
    fromUserId,
    fromUserName,
  });

  return docRef.id;
}

// ---------------------------------------------------------------------------
// Check if a connection request already exists between two users.
// Returns the status ('pending' | 'accepted' | 'declined') or null if none.
// ---------------------------------------------------------------------------
export async function checkExistingRequest(fromUserId: string, toUserId: string): Promise<string | null> {
  // Check both directions (sender or recipient)
  const q1 = query(
    collection(db, 'connectionRequests'),
    where('fromUserId', '==', fromUserId),
    where('toUserId', '==', toUserId)
  );
  const q2 = query(
    collection(db, 'connectionRequests'),
    where('fromUserId', '==', toUserId),
    where('toUserId', '==', fromUserId)
  );
  
  const [snap1, snap2] = await Promise.all([getDocs(q1), getDocs(q2)]);
  const doc = snap1.docs[0] ?? snap2.docs[0];
  if (!doc) return null;
  return doc.data().status ?? 'pending';
}

// ---------------------------------------------------------------------------
// Subscribe to incoming requests for a user (real-time)
// ---------------------------------------------------------------------------
export function subscribeToIncomingRequests(
  uid: string,
  onData: (requests: ConnectionRequest[]) => void,
): Unsubscribe {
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
          toUserName: data.toUserName ?? 'Unknown',
          fromUserAvatar: (data.fromUserName ?? 'UN').slice(0, 2).toUpperCase(),
          message: data.message ?? '',
          skill: data.skill ?? '',
          wantedSkill: data.wantedSkill ?? '',
          status: data.status,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
        };
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    onData(requests);
  });
}

// ---------------------------------------------------------------------------
// Accept or decline a connection request
// On accept → creates RTDB conversation + notifies the original sender
// On decline → notifies the original sender
// ---------------------------------------------------------------------------
export async function updateRequestStatus(
  requestId: string,
  status: 'accepted' | 'declined',
  fromUserId?: string,
  toUserId?: string,
  toUserName?: string,
): Promise<void> {
  await updateDoc(doc(db, 'connectionRequests', requestId), {
    status,
    updatedAt: serverTimestamp(),
  });

  if (status === 'accepted' && fromUserId && toUserId) {
    // Create RTDB conversation so messaging is immediately available
    const conversationId = [fromUserId, toUserId].sort().join('_');
    const convRef = rtdbRef(rtdb, `conversations/${conversationId}`);
    await set(convRef, {
      participants: { [fromUserId]: true, [toUserId]: true },
      lastMessage: null,
      unreadCount: { [fromUserId]: 0, [toUserId]: 0 },
    });

    // Notify the original sender their request was accepted
    await createNotification(fromUserId, {
      type: 'request',
      title: 'Connection Request Accepted! 🎉',
      message: `${toUserName ?? 'Someone'} accepted your connection request. You can now message each other!`,
      read: false,
      relatedId: requestId,
      relatedType: 'connectionRequest',
      fromUserId: toUserId,
      fromUserName: toUserName ?? '',
    });
  }

  if (status === 'declined' && fromUserId && toUserId) {
    // Notify the original sender their request was declined
    await createNotification(fromUserId, {
      type: 'request',
      title: 'Connection Request Declined',
      message: `${toUserName ?? 'Someone'} has declined your connection request.`,
      read: false,
      relatedId: requestId,
      relatedType: 'connectionRequest',
      fromUserId: toUserId,
      fromUserName: toUserName ?? '',
    });
  }
}

// ---------------------------------------------------------------------------
// Get accepted connections for a user
// ---------------------------------------------------------------------------
export async function getAcceptedConnections(uid: string): Promise<ConnectionRequest[]> {
  const qFrom = query(
    collection(db, 'connectionRequests'),
    where('fromUserId', '==', uid),
    where('status', '==', 'accepted')
  );
  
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
      toUserName: data.toUserName ?? 'Unknown',
      fromUserAvatar: (data.fromUserName ?? 'UN').slice(0, 2).toUpperCase(),
      message: data.message ?? '',
      skill: data.skill ?? '',
      wantedSkill: data.wantedSkill ?? '',
      status: data.status,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
    });
  };

  snapFrom.forEach(processDoc);
  snapTo.forEach(processDoc);

  return results.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}
