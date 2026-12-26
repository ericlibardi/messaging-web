export type ChatStatus = 'online' | 'away' | 'offline';

export interface Chat {
  id: string;
  name: string;
  photoUrl: string | null;
  lastMessage: string;
  lastMessageDate: string;
  unreadMessagesCount: number;
  status: ChatStatus;
}
