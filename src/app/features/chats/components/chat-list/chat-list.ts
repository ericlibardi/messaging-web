import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { ChatListHeader } from '../chat-list-header/chat-list-header';
import { ChatSearch } from '../chat-search/chat-search';
import { ChatListItem } from '../chat-list-item/chat-list-item';
import { ChatsStore } from '../../store/chats-store';

@Component({
  selector: 'web-chats-chat-list',
  imports: [
    ChatListHeader,
    ChatSearch,
    ChatListItem,
    RouterLink,
    RouterLinkActive,
    TranslocoDirective,
  ],
  templateUrl: './chat-list.html',
  styleUrl: './chat-list.scss',
})
export class ChatList {
  protected readonly store = inject(ChatsStore);

  constructor() {
    // Idempotent: if `chatExistsGuard` already filled the cache, this is a no-op.
    void this.store.load();
  }
}
