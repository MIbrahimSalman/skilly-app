import { AppUser, Session, Notification, Message, Conversation, ConnectionRequest } from '../../types/models';

export const mockUser: AppUser = {
  uid: 'user-1',
  username: 'alexm',
  email: 'alex@example.com',
  name: 'Alex Martinez',
  avatar: 'AM',
  bio: 'Passionate learner and teacher. Love exploring new skills and helping others grow. Always looking for meaningful exchanges!',
  location: 'Los Angeles, CA',
  memberSince: 'January 2025',
  rating: 4.8,
  totalExchanges: 18,
  offeredSkills: [
    { id: 'skill-1', title: 'Web Development', category: 'Programming', proficiency: 'Advanced', description: 'Full-stack web development with React, Node.js, and databases' },
    { id: 'skill-2', title: 'Photography', category: 'Creative', proficiency: 'Intermediate', description: 'Portrait and landscape photography, photo editing' },
    { id: 'skill-3', title: 'Spanish Language', category: 'Language', proficiency: 'Advanced', description: 'Native speaker, can teach conversational and business Spanish' },
  ],
  wantedSkills: [
    { title: 'Piano', category: 'Music' },
    { title: 'Cooking', category: 'Culinary' },
    { title: 'Data Science', category: 'Programming' },
  ],
  availability: {
    Monday: ['9:00 AM - 12:00 PM', '2:00 PM - 5:00 PM'],
    Wednesday: ['9:00 AM - 12:00 PM'],
    Friday: ['2:00 PM - 6:00 PM'],
    Saturday: ['10:00 AM - 4:00 PM'],
  },
  createdAt: new Date(),
};

export const mockSessions: Session[] = [
  {
    id: 'session-1',
    participants: ['user-1', 'user-2'],
    skill: 'Web Development',
    date: new Date(),
    meetLink: 'https://meet.google.com/abc-defg-hij',
    type: 'trial',
    status: 'confirmed',
    title: 'Web Dev Mentoring',
    teacher: 'Sarah Chen',
    timeString: '2:00 PM - 3:00 PM',
    dateString: 'May 2, 2026',
    avatar: 'SC',
  },
  {
    id: 'session-2',
    participants: ['user-1', 'user-3'],
    skill: 'Photography',
    date: new Date(),
    meetLink: 'https://meet.google.com/xyz-uvwx-yz',
    type: 'full',
    status: 'confirmed',
    title: 'Portrait Photography Basics',
    teacher: 'Mike Johnson',
    timeString: '10:00 AM - 11:30 AM',
    dateString: 'May 4, 2026',
    avatar: 'MJ',
  }
];

export const mockNotifications: Notification[] = [
  {
    id: 'notif-1',
    userId: 'user-1',
    type: 'request',
    user: 'David Chen',
    avatar: 'DC',
    message: 'Wants to connect',
    skill: 'Photography',
    time: '2 hours ago',
    read: false,
  },
  {
    id: 'notif-2',
    userId: 'user-1',
    type: 'reminder',
    title: 'Python Programming Session',
    teacher: 'Sarah Chen',
    avatar: 'SC',
    time: 'Meeting in 1 hour',
    details: 'May 2, 2026 at 2:00 PM',
    read: false,
  },
  {
    id: 'notif-3',
    userId: 'user-1',
    type: 'content',
    teacher: 'Emma Rodriguez',
    avatar: 'ER',
    contentTitle: 'React Hooks Tutorial - Part 3',
    contentType: 'Video',
    uploadedTime: '30 minutes ago',
    read: false,
  }
];

export const mockConversations = [
  {
    id: 'conv-1',
    user: { id: 'user-2', name: 'Sarah Chen', avatar: 'SC', online: true, skill: 'Web Development' },
    lastMessage: 'Great! See you at 2 PM tomorrow',
    time: '10:40 AM',
    unread: 2,
  },
  {
    id: 'conv-2',
    user: { id: 'user-3', name: 'Mike Johnson', avatar: 'MJ', online: false, skill: 'Photography' },
    lastMessage: 'I uploaded the practice files for our next session.',
    time: 'Yesterday',
    unread: 0,
  },
  {
    id: 'conv-3',
    user: { id: 'user-4', name: 'Emma Davis', avatar: 'ED', online: true, skill: 'Piano' },
    lastMessage: 'Let me know when you are free to chat!',
    time: 'Tuesday',
    unread: 0,
  },
];

export const mockChatMessages = [
  { id: 'msg-1', sender: 'them', text: "Hi! I'm excited to learn web development from you", timestamp: '10:30 AM' },
  { id: 'msg-2', sender: 'me', text: "Great to hear! I'm looking forward to teaching you. When would you like to start?", timestamp: '10:32 AM' },
  { id: 'msg-3', sender: 'them', text: "How about this Thursday at 2 PM?", timestamp: '10:35 AM' },
  { id: 'msg-4', sender: 'me', text: "Perfect! I'll send you a Google Meet link", timestamp: '10:36 AM' },
  { id: 'msg-5', sender: 'them', text: "Great! See you at 2 PM tomorrow", timestamp: '10:40 AM' },
];

export const mockFeed = [
  {
    id: 'post-1',
    user: 'Sarah Chen',
    avatar: 'SC',
    skill: 'Web Development',
    level: 'Advanced',
    time: '2h ago',
    title: 'Looking to learn Piano in exchange for React/Node.js mentoring',
    description: "I've been a full-stack developer for 5 years and I'm looking to finally learn how to play the piano. I can teach you everything from basic HTML/CSS to advanced React concepts and backend architecture.",
    tags: ['React', 'Node.js', 'Piano', 'Beginner'],
    likes: 24,
    comments: 5,
  },
  {
    id: 'post-2',
    user: 'Mike Johnson',
    avatar: 'MJ',
    skill: 'Photography',
    level: 'Professional',
    time: '4h ago',
    title: 'Offering professional photography lessons for Spanish practice',
    description: "I'm a professional photographer with a studio downtown. I'd love to exchange photography basics or advanced lighting techniques for conversational Spanish practice.",
    tags: ['Photography', 'Lighting', 'Spanish', 'Language'],
    likes: 18,
    comments: 3,
  },
];
