/**
 * Notification Service (Firestore)
 * Manages /notifications/{uid}/items sub-collection.
 * Uses onSnapshot for real-time delivery.
 */

import {
  collection,
  addDoc,
  query,
  onSnapshot,
  updateDoc,
  doc,
  writeBatch,
  getDocs,
  serverTimestamp,
  Unsubscribe,
  where,
} from 'firebase/firestore';
import { db } from './index';

export interface NotificationDoc {
  id: string;
  type: 'request' | 'session_reminder' | 'content' | 'rating' | 'system';
  title: string;
  message: string;
  read: boolean;
  relatedId: string;
  relatedType: string;
  fromUserId: string | null;
  fromUserName?: string;
  createdAt: Date;
}

// ---------------------------------------------------------------------------
// Subscribe to a user's notifications in real-time
// ---------------------------------------------------------------------------
export function subscribeToNotifications(
  uid: string,
  onData: (notifications: NotificationDoc[]) => void,
): Unsubscribe {
  // No orderBy — avoids index requirements on the sub-collection.
  // Sort client-side by createdAt descending after mapping.
  const q = query(
    collection(db, 'notifications', uid, 'items'),
  );

  return onSnapshot(q, (snapshot) => {
    const notifications: NotificationDoc[] = snapshot.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          type: data.type,
          title: data.title ?? '',
          message: data.message ?? '',
          read: data.read ?? false,
          relatedId: data.relatedId ?? '',
          relatedType: data.relatedType ?? '',
          fromUserId: data.fromUserId ?? null,
          fromUserName: data.fromUserName ?? '',
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
        };
      })
      // Sort newest-first client-side
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    onData(notifications);
  });
}

// ---------------------------------------------------------------------------
// Create a notification for a target user
// Called by service functions when key events happen (e.g. connection request sent)
// ---------------------------------------------------------------------------
export async function createNotification(
  targetUid: string,
  notification: Omit<NotificationDoc, 'id' | 'createdAt'>,
): Promise<void> {
  await addDoc(collection(db, 'notifications', targetUid, 'items'), {
    ...notification,
    read: false,
    createdAt: serverTimestamp(),
  });
}

// ---------------------------------------------------------------------------
// Mark a single notification as read
// ---------------------------------------------------------------------------
export async function markNotificationRead(uid: string, notifId: string): Promise<void> {
  await updateDoc(doc(db, 'notifications', uid, 'items', notifId), { read: true });
}

// ---------------------------------------------------------------------------
// Mark all notifications as read (batch update)
// ---------------------------------------------------------------------------
export async function markAllNotificationsRead(uid: string): Promise<void> {
  const q = query(
    collection(db, 'notifications', uid, 'items'),
    where('read', '==', false),
  );
  const snapshot = await getDocs(q);

  if (snapshot.empty) return;

  const batch = writeBatch(db);
  snapshot.docs.forEach((d) => {
    batch.update(d.ref, { read: true });
  });
  await batch.commit();
}
