import { Component, computed, input } from '@angular/core';

import { ConversationHeader } from '../conversation-header/conversation-header';
import { MOCK_CHATS } from '../../mocks/chats.mock';

@Component({
  selector: 'web-chats-conversation',
  imports: [ConversationHeader],
  templateUrl: './conversation.html',
  styleUrl: './conversation.scss',
})
export class Conversation {
  /**
   * Bound from the `:chatId` route param by `withComponentInputBinding()`.
   * `chatExistsGuard` has already rejected ids with no matching chat.
   */
  readonly chatId = input.required<string>();

  readonly details = computed(() => MOCK_CHATS.find((chat) => chat.id === this.chatId()) ?? null);
}
