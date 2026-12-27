import { Component, input } from '@angular/core';

import { Chat } from '../../models/chat';
import { ChatTimestampPipe } from '../../pipes/chat-timestamp-pipe';

@Component({
  selector: 'web-chats-chat-list-item',
  imports: [ChatTimestampPipe],
  templateUrl: './chat-list-item.html',
  styleUrl: './chat-list-item.scss',
})
export class ChatListItem {
  readonly details = input.required<Chat>();

  // `isActive` is gone on purpose: the wrapping anchor in `chat-list.html` uses
  // `routerLinkActive`, so the router owns the highlight and no component or
  // store has to track which chat is open.
}
