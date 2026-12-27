import { PresenceStatus } from '../../../shared/models/presence-status';

export interface Chat {
  id: string;
  name: string;
  photoUrl: string | null;
  lastMessage: string;
  /**
   * ISO 8601 timestamp of the last message.
   *
   * Always store the raw instant — never a pre-formatted label. Timezone and
   * locale are facts about the viewer, not the server, and a cached "Yesterday"
   * is wrong by morning. Render it with `ChatTimestampPipe`.
   */
  lastMessageAt: string;
  unreadMessagesCount: number;
  /** Shared with contacts — see `shared/models/presence-status.ts`. */
  status: PresenceStatus;
}
