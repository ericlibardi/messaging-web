import { Component, computed, inject, input } from '@angular/core';

import { ConversationHeader } from '../conversation-header/conversation-header';
import { ChatsStore } from '../../store/chats-store';

@Component({
  selector: 'web-chats-conversation',
  imports: [ConversationHeader],
  templateUrl: './conversation.html',
  styleUrl: './conversation.scss',
})
export class Conversation {
  private readonly store = inject(ChatsStore);

  /**
   * Bound from the `:chatId` route param by `withComponentInputBinding()`.
   * `chatExistsGuard` has already loaded the store and rejected unknown ids.
   */
  readonly chatId = input.required<string>();

  readonly details = computed(() => this.store.findById(this.chatId()));
}
