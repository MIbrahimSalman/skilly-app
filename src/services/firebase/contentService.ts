/**
 * Content Service (Firestore + Firebase Storage)
 * Manages the /content collection for the Content Library feature.
 * 
 * Structure:
 *  /content/{contentId}
 *    uploadedBy    string   UID of the uploader
 *    title         string
 *    category      string
 *    fileType      string   "Video" | "PDF" | "Image"
 *    fileName      string   original filename
 *    fileSize      number   bytes
 *    downloadUrl   string   Firebase Storage public URL
 *    storagePath   string   used for deletion
 *    sharedWith    string[] UIDs of users who can access
 *    views         number
 *    deleted       boolean  soft-delete (trash)
 *    deletedAt     Timestamp|null
 *    createdAt     Timestamp
 *    updatedAt     Timestamp
 */

import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore';
import {
  ref as storageRef,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { db, storage } from './index';

export interface ContentDoc {
  id: string;
  uploadedBy: string;
  title: string;
  category: string;
  fileType: string;
  fileName: string;
  fileSize: number;
  downloadUrl: string;
  storagePath: string;
  sharedWith: string[];
  views: number;
  deleted: boolean;
  deletedAt: Date | null;
  createdAt: Date;
}

// ---------------------------------------------------------------------------
// Upload a file to Storage and create a Firestore metadata doc.
// Uses expo-file-system base64 read — the correct approach for React Native
// local file URIs that cannot be fetched via the standard network fetch API.
// onProgress(0-100) is called as upload progresses.
// ---------------------------------------------------------------------------
export async function uploadContent(
  data: {
    uploadedBy: string;
    title: string;
    category: string;
    sharedWith: string[];
    localUri: string;
    fileName: string;
    fileType: string;
  },
  onProgress?: (pct: number) => void,
): Promise<string> {
  // Read the file directly via fetch — works universally on Expo Go & bare RN
  // on both iOS and Android without any expo-file-system dependency.
  let bytes: Uint8Array;
  try {
    const response = await fetch(data.localUri);
    if (!response.ok) throw new Error(`Failed to read file: HTTP ${response.status}`);
    const buffer = await response.arrayBuffer();
    bytes = new Uint8Array(buffer);
  } catch (fetchErr: any) {
    throw new Error(`Could not read file for upload: ${fetchErr?.message ?? fetchErr}`);
  }

  const path = `content/${data.uploadedBy}/${Date.now()}_${data.fileName}`;
  const fileRef = storageRef(storage, path);

  // Use resumable upload so we can track progress
  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(fileRef, bytes);

    task.on(
      'state_changed',
      (snapshot) => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        onProgress?.(pct);
      },
      (error) => reject(error),
      async () => {
        const downloadUrl = await getDownloadURL(task.snapshot.ref);

        const docRef = await addDoc(collection(db, 'content'), {
          uploadedBy: data.uploadedBy,
          title: data.title,
          category: data.category,
          fileType: data.fileType,
          fileName: data.fileName,
          fileSize: bytes.length,
          downloadUrl,
          storagePath: path,
          sharedWith: data.sharedWith,
          views: 0,
          deleted: false,
          deletedAt: null,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        resolve(docRef.id);
      },
    );
  });
}


// ---------------------------------------------------------------------------
// Subscribe to content uploaded BY the current user (My Uploads tab)
// ---------------------------------------------------------------------------
export function subscribeToMyUploads(
  uid: string,
  onData: (items: ContentDoc[]) => void,
): Unsubscribe {
  const q = query(
    collection(db, 'content'),
    where('uploadedBy', '==', uid),
    where('deleted', '==', false),
  );

  return onSnapshot(q, (snap) => {
    const items = snap.docs
      .map((d) => firestoreToContent(d.id, d.data()))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    onData(items);
  });
}

// ---------------------------------------------------------------------------
// Subscribe to content trashed by the current user (Trash tab)
// ---------------------------------------------------------------------------
export function subscribeToTrashedContent(
  uid: string,
  onData: (items: ContentDoc[]) => void,
): Unsubscribe {
  const q = query(
    collection(db, 'content'),
    where('uploadedBy', '==', uid),
    where('deleted', '==', true),
  );

  return onSnapshot(q, (snap) => {
    const items = snap.docs
      .map((d) => firestoreToContent(d.id, d.data()))
      .sort((a, b) => (b.deletedAt?.getTime() ?? 0) - (a.deletedAt?.getTime() ?? 0));
    onData(items);
  });
}

// ---------------------------------------------------------------------------
// Subscribe to content shared WITH the current user (Available tab)
// ---------------------------------------------------------------------------
export function subscribeToAvailableContent(
  uid: string,
  onData: (items: ContentDoc[]) => void,
): Unsubscribe {
  const q = query(
    collection(db, 'content'),
    where('sharedWith', 'array-contains', uid),
    where('deleted', '==', false),
  );

  return onSnapshot(q, (snap) => {
    const items = snap.docs
      .map((d) => firestoreToContent(d.id, d.data()))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    onData(items);
  });
}

// ---------------------------------------------------------------------------
// Soft-delete (move to trash)
// ---------------------------------------------------------------------------
export async function softDeleteContent(contentId: string): Promise<void> {
  await updateDoc(doc(db, 'content', contentId), {
    deleted: true,
    deletedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

// ---------------------------------------------------------------------------
// Restore from trash
// ---------------------------------------------------------------------------
export async function restoreContent(contentId: string): Promise<void> {
  await updateDoc(doc(db, 'content', contentId), {
    deleted: false,
    deletedAt: null,
    updatedAt: serverTimestamp(),
  });
}

// ---------------------------------------------------------------------------
// Increment view count
// ---------------------------------------------------------------------------
export async function incrementViews(contentId: string, currentViews: number): Promise<void> {
  await updateDoc(doc(db, 'content', contentId), {
    views: currentViews + 1,
  });
}

// ---------------------------------------------------------------------------
// Helper: map Firestore doc to ContentDoc
// ---------------------------------------------------------------------------
function firestoreToContent(id: string, data: any): ContentDoc {
  return {
    id,
    uploadedBy: data.uploadedBy ?? '',
    title: data.title ?? '',
    category: data.category ?? '',
    fileType: data.fileType ?? 'Video',
    fileName: data.fileName ?? '',
    fileSize: data.fileSize ?? 0,
    downloadUrl: data.downloadUrl ?? '',
    storagePath: data.storagePath ?? '',
    sharedWith: data.sharedWith ?? [],
    views: data.views ?? 0,
    deleted: data.deleted ?? false,
    deletedAt: data.deletedAt?.toDate ? data.deletedAt.toDate() : null,
    createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
  };
}

// ---------------------------------------------------------------------------
// Format file size for display
// ---------------------------------------------------------------------------
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
}
