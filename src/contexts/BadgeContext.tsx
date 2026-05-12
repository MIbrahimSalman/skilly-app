/**
 * BadgeContext
 *
 * Provides live, real-time badge counts for:
 *   - unreadNotificationCount  →  Alerts tab badge
 *   - unreadMessageCount       →  Messages tab badge
 *
 * Subscribes to Firestore notifications and RTDB conversations as soon as
 * a user is authenticated, and tears down listeners on sign-out.
 */

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { subscribeToNotifications } from '../services/firebase/notificationService';
import { subscribeToConversations } from '../services/firebase/messageService';
import { useAuth } from './AuthContext';

interface BadgeContextValue {
  unreadNotificationCount: number;
  unreadMessageCount: number;
}

const BadgeContext = createContext<BadgeContextValue>({
  unreadNotificationCount: 0,
  unreadMessageCount: 0,
});

export function BadgeProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);

  useEffect(() => {
    if (!user?.uid) {
      // Clear badges when signed out
      setUnreadNotificationCount(0);
      setUnreadMessageCount(0);
      return;
    }

    // Subscribe to Firestore notifications
    const unsubNotifs = subscribeToNotifications(user.uid, (notifications) => {
      const unread = notifications.filter((n) => !n.read).length;
      setUnreadNotificationCount(unread);
    });

    // Subscribe to RTDB conversations for unread message sum
    const unsubMessages = subscribeToConversations(user.uid, (conversations) => {
      const total = conversations.reduce((sum, c) => sum + (c.unreadCount ?? 0), 0);
      setUnreadMessageCount(total);
    });

    return () => {
      unsubNotifs();
      unsubMessages();
    };
  }, [user?.uid]);

  return (
    <BadgeContext.Provider value={{ unreadNotificationCount, unreadMessageCount }}>
      {children}
    </BadgeContext.Provider>
  );
}

export function useBadges() {
  return useContext(BadgeContext);
}
