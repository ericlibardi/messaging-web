import { Chat } from '../models/chat';

/**
 * Timestamps are generated relative to "now" so the chat list always exercises
 * every tier of `ChatTimestampPipe` (time / yesterday / weekday / date) no
 * matter when the app is run. Fixed dates would silently collapse into the
 * "older" tier as the file aged.
 */
const hoursAgo = (hours: number): string =>
  new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

const daysAgo = (days: number): string => hoursAgo(days * 24);

export const MOCK_CHATS: Chat[] = [
  {
    id: '1',
    name: 'Alice Johnson',
    photoUrl: 'https://i.pravatar.cc/150?img=5',
    lastMessage: "That's great to hear!",
    lastMessageAt: hoursAgo(2),
    unreadMessagesCount: 2,
    status: 'online',
  },
  {
    id: '2',
    name: 'John Smith',
    photoUrl: 'https://i.pravatar.cc/150?img=12',
    lastMessage: 'See you tomorrow.',
    lastMessageAt: hoursAgo(5),
    unreadMessagesCount: 1,
    status: 'online',
  },
  {
    id: '3',
    name: 'Emma Wilson',
    photoUrl: 'https://i.pravatar.cc/150?img=9',
    lastMessage: 'Can you send me the file?',
    lastMessageAt: daysAgo(1),
    unreadMessagesCount: 0,
    status: 'away',
  },
  {
    id: '4',
    name: 'Olivia Brown',
    photoUrl: null,
    lastMessage: 'Thank you!',
    lastMessageAt: daysAgo(1),
    unreadMessagesCount: 0,
    status: 'offline',
  },
  {
    id: '5',
    name: 'James Taylor',
    photoUrl: 'https://i.pravatar.cc/150?img=13',
    lastMessage: "Let's catch up soon.",
    lastMessageAt: daysAgo(3),
    unreadMessagesCount: 0,
    status: 'offline',
  },
  {
    id: '6',
    name: 'Sophia Martinez',
    photoUrl: null,
    lastMessage: 'Okay, no worries.',
    lastMessageAt: daysAgo(12),
    unreadMessagesCount: 0,
    status: 'offline',
  },
];
