/**
 * Message Service (Firebase Realtime Database)
 * Handles all chat conversation and message operations.
 * 
 * Conversation ID convention: [uid1, uid2].sort().join('_')
 * This guarantees the same room ID regardless of who opens the chat first.
 */

import {
  ref,
  push,
  onChildAdded,
  onValue,
  update,
  off,
  Unsubscribe,
  serverTimestamp,
  get,
  DataSnapshot,
} from 'firebase/database';
import { rtdb } from './index';

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  read: boolean;
}

export interface ConversationMeta {
  id: string;
  otherUserId: string;
  lastMessageText: string;
  lastMessageTimestamp: number;
  unreadCount: number;
}

// ---------------------------------------------------------------------------
// Build a deterministic conversation ID from two user IDs
// ---------------------------------------------------------------------------
export function buildConversationId(uid1: string, uid2: string): string {
  return [uid1, uid2].sort().join('_');
}

// ---------------------------------------------------------------------------
// Send a message — writes to RTDB and updates conversation metadata
// ---------------------------------------------------------------------------
export async function sendMessage(
  conversationId: string,
  senderId: string,
  recipientId: string,
  text: string,
): Promise<void> {
  const msgRef = ref(rtdb, `conversations/${conversationId}/messages`);
  const newMsg = {
    senderId,
    text,
    timestamp: Date.now(),
    read: false,
  };

  const pushed = await push(msgRef, newMsg);

  // Update conversation metadata
  const convRef = ref(rtdb, `conversations/${conversationId}`);
  await update(convRef, {
    'lastMessage/text': text,
    'lastMessage/senderId': senderId,
    'lastMessage/timestamp': Date.now(),
    [`unreadCount/${recipientId}`]: (await getUnreadCount(conversationId, recipientId)) + 1,
  });
}

// ---------------------------------------------------------------------------
// Subscribe to new messages in a conversation (real-time via onChildAdded)
// Returns an unsubscribe function
// ---------------------------------------------------------------------------
export function subscribeToMessages(
  conversationId: string,
  onMessage: (msg: ChatMessage) => void,
): () => void {
  const msgRef = ref(rtdb, `conversations/${conversationId}/messages`);
  const handler = onChildAdded(msgRef, (snapshot: DataSnapshot) => {
    const data = snapshot.val();
    if (data) {
      onMessage({
        id: snapshot.key ?? Date.now().toString(),
        senderId: data.senderId,
        text: data.text,
        timestamp: data.timestamp,
        read: data.read ?? false,
      });
    }
  });

  // Return cleanup function
  return () => off(msgRef, 'child_added', handler);
}

// ---------------------------------------------------------------------------
// Subscribe to all conversations for a user (for MessagesScreen list)
// ---------------------------------------------------------------------------
export function subscribeToConversations(
  uid: string,
  onData: (conversations: ConversationMeta[]) => void,
): () => void {
  const convsRef = ref(rtdb, 'conversations');

  const handler = onValue(convsRef, (snapshot) => {
    const all = snapshot.val() ?? {};
    const result: ConversationMeta[] = [];

    Object.entries(all).forEach(([id, conv]: [string, any]) => {
      const participants: Record<string, boolean> = conv.participants ?? {};
      if (!participants[uid]) return;

      const otherUserId = Object.keys(participants).find((k) => k !== uid) ?? '';
      result.push({
        id,
        otherUserId,
        lastMessageText: conv.lastMessage?.text ?? '',
        lastMessageTimestamp: conv.lastMessage?.timestamp ?? 0,
        unreadCount: conv.unreadCount?.[uid] ?? 0,
      });
    });

    // Sort by most recent message
    result.sort((a, b) => b.lastMessageTimestamp - a.lastMessageTimestamp);
    onData(result);
  });

  return () => off(convsRef, 'value', handler);
}

// ---------------------------------------------------------------------------
// Mark all messages in a conversation as read for a specific user
// ---------------------------------------------------------------------------
export async function markConversationRead(
  conversationId: string,
  uid: string,
): Promise<void> {
  const convRef = ref(rtdb, `conversations/${conversationId}`);
  await update(convRef, { [`unreadCount/${uid}`]: 0 });
}

// ---------------------------------------------------------------------------
// Helper: get current unread count for a user in a conversation
// ---------------------------------------------------------------------------
async function getUnreadCount(conversationId: string, uid: string): Promise<number> {
  const snap = await get(ref(rtdb, `conversations/${conversationId}/unreadCount/${uid}`));
  return snap.val() ?? 0;
}
