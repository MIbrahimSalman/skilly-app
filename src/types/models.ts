export interface Skill {
  id: string;
  title: string;
  category: string;
  proficiency?: string;
  description?: string;
}

export interface SkillRef {
  title: string;
  category: string;
}

export interface AppUser {
  uid: string;
  username: string;
  email: string;
  name: string;
  bio?: string;
  location?: string;
  avatar?: string;
  avatarUrl?: string;
  offeredSkills: Skill[];
  wantedSkills: SkillRef[];
  availability: Record<string, string[]>;
  rating: number;
  totalExchanges: number;
  createdAt: Date;
  memberSince?: string;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: Date;
  timestampString?: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  participants: string[];
  lastMessage?: Message;
  unreadCount?: number;
}

export interface Session {
  id: string;
  participants: [string, string];
  skill: string;
  date: Date;
  meetLink: string;
  type: 'trial' | 'full';
  status: 'pending' | 'confirmed' | 'declined';
  title?: string;
  teacher?: string;
  timeString?: string;
  dateString?: string;
  avatar?: string;
}

export interface ConnectionRequest {
  id: string;
  userId: string;
  targetId: string;
  status: 'pending' | 'accepted' | 'declined';
  message: string;
  skill: string;
  createdAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'request' | 'reminder' | 'content';
  title?: string;
  message?: string;
  avatar?: string;
  time?: string;
  read: boolean;
  relatedId?: string; // Request ID, Session ID, or Content ID
  // specific fields for requests/reminders
  user?: string;
  skill?: string;
  teacher?: string;
  details?: string;
  contentTitle?: string;
  contentType?: string;
  uploadedTime?: string;
}

export interface Rating {
  id: string;
  sessionId: string;
  fromUserId: string;
  toUserId: string;
  rating: number;
  comment: string;
  createdAt: Date;
  skill?: string;
}

export interface Content {
  id: string;
  teacherId: string;
  studentId: string;
  title: string;
  type: 'Video' | 'PDF' | 'Link';
  url: string;
  uploadedAt: Date;
}
