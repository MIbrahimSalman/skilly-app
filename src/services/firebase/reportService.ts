/**
 * Report Service (Firestore)
 * Writes user reports to /reports.
 * 
 * After each report:
 *  - Sends a notification to the reported user.
 *  - Counts total reports for that user.
 *  - If count >= 5: marks user as banned in Firestore + sends a ban notification.
 *    (Firebase Auth deletion requires Admin SDK / Cloud Function — client handles
 *    the banned flag; AuthContext will sign the user out on next load.)
 */

import {
  addDoc,
  collection,
  serverTimestamp,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
} from 'firebase/firestore';
import { db } from './index';
import { createNotification } from './notificationService';

export async function submitReport(data: {
  reportedBy: string;
  reportedUserId: string;
  reportedUserName: string;
  reason: string;
  details: string;
}): Promise<string> {
  // 1. Write the report document
  const docRef = await addDoc(collection(db, 'reports'), {
    ...data,
    status: 'pending',
    createdAt: serverTimestamp(),
  });

  // 2. Notify the reported user that they have been reported
  await createNotification(data.reportedUserId, {
    type: 'request',
    title: 'You have been reported',
    message: `A user has filed a report against you for: "${data.reason}". Our team will review it within 48 hours.`,
    read: false,
    relatedId: docRef.id,
    relatedType: 'report',
    fromUserId: data.reportedBy,
    fromUserName: 'Skilly Safety Team',
  });

  // 3. Count total reports for this user
  const reportsSnap = await getDocs(
    query(collection(db, 'reports'), where('reportedUserId', '==', data.reportedUserId))
  );
  const reportCount = reportsSnap.size;

  // 4. Auto-ban if 5 or more reports
  if (reportCount >= 5) {
    await updateDoc(doc(db, 'users', data.reportedUserId), { banned: true });

    await createNotification(data.reportedUserId, {
      type: 'request',
      title: 'Account Suspended',
      message:
        'Your account has been suspended due to multiple reports from the community. You will be signed out automatically.',
      read: false,
      relatedId: data.reportedUserId,
      relatedType: 'ban',
      fromUserId: 'system',
      fromUserName: 'Skilly Safety Team',
    });
  }

  return docRef.id;
}
