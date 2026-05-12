/**
 * Rating Service (Firestore)
 * Manages /ratings collection with atomic user rating updates.
 */

import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  doc,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './index';
import { createNotification } from './notificationService';

export interface RatingDoc {
  id: string;
  sessionId: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  rating: number;
  comment: string;
  skill: string;
  createdAt: Date;
}

// ---------------------------------------------------------------------------
// Submit a rating — writes to /ratings and atomically updates user's avg rating
// ---------------------------------------------------------------------------
export async function submitRating(data: {
  sessionId: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  rating: number;
  comment: string;
  skill: string;
}): Promise<void> {
  // First write the rating document
  await addDoc(collection(db, 'ratings'), {
    ...data,
    createdAt: serverTimestamp(),
  });

  // Atomically update the user's average rating using a transaction
  const userRef = doc(db, 'users', data.toUserId);
  await runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(userRef);
    if (!userSnap.exists()) return;

    const currentRating: number = userSnap.data().rating ?? 0;
    const totalExchanges: number = userSnap.data().totalExchanges ?? 0;

    const count = totalExchanges > 0 ? totalExchanges : 1;
    const newAvg = ((currentRating * count) + data.rating) / (count + 1);

    transaction.update(userRef, {
      rating: Math.round(newAvg * 10) / 10,
      totalExchanges: totalExchanges + 1,
    });
  });

  // Notify the rated user
  const stars = '⭐'.repeat(data.rating);
  await createNotification(data.toUserId, {
    type: 'rating',
    title: `You received a ${data.rating}-star rating! ${stars}`,
    message: `Someone rated your skill in "${data.skill}". Check your ratings to see your feedback.`,
    read: false,
    relatedId: data.sessionId,
    relatedType: 'rating',
    fromUserId: data.fromUserId,
    fromUserName: '', // intentionally blank for anonymity
  });
}

// ---------------------------------------------------------------------------
// Get all ratings for a specific user (received ratings)
// ---------------------------------------------------------------------------
export async function getRatingsForUser(uid: string): Promise<RatingDoc[]> {
  // No orderBy to avoid composite index requirement — sort client-side.
  const q = query(
    collection(db, 'ratings'),
    where('toUserId', '==', uid),
  );

  const snapshot = await getDocs(q);
  return snapshot.docs
    .map((d) => {
      const data = d.data();
      return {
        id: d.id,
        sessionId: data.sessionId ?? '',
        fromUserId: data.fromUserId ?? '',
        fromUserName: data.fromUserName ?? 'Unknown',
        toUserId: data.toUserId ?? '',
        rating: data.rating ?? 0,
        comment: data.comment ?? '',
        skill: data.skill ?? '',
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
      };
    })
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

// ---------------------------------------------------------------------------
// Get all ratings given by a specific user
// ---------------------------------------------------------------------------
export async function getGivenRatingsForUser(uid: string): Promise<RatingDoc[]> {
  const q = query(
    collection(db, 'ratings'),
    where('fromUserId', '==', uid),
  );

  const snapshot = await getDocs(q);
  return snapshot.docs
    .map((d) => {
      const data = d.data();
      return {
        id: d.id,
        sessionId: data.sessionId ?? '',
        fromUserId: data.fromUserId ?? '',
        fromUserName: data.fromUserName ?? 'Unknown',
        toUserId: data.toUserId ?? '',
        toUserName: data.toUserName ?? 'Unknown',
        rating: data.rating ?? 0,
        comment: data.comment ?? '',
        skill: data.skill ?? '',
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
      } as any;
    })
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}
