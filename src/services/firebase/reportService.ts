/**
 * Report Service (Firestore)
 * Writes user reports to /reports — user can write, admin reads only.
 */

import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from './index';

export async function submitReport(data: {
  reportedBy: string;
  reportedUserId: string;
  reportedUserName: string;
  reason: string;
  details: string;
}): Promise<string> {
  const docRef = await addDoc(collection(db, 'reports'), {
    ...data,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}
