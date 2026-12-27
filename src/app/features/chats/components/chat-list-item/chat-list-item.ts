import { Component, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { Chat } from '../../models/chat';
import { ChatTimestampPipe } from '../../pipes/chat-timestamp-pipe';
import { PresenceDot } from '../../../../shared/ui/presence-dot/presence-dot';

@Component({
  selector: 'web-chats-chat-list-item',
  imports: [ChatTimestampPipe, PresenceDot, TranslocoDirective],
  templateUrl: './chat-list-item.html',
  styleUrl: './chat-list-item.scss',
})
export class ChatListItem {
  readonly details = input.required<Chat>();

  // `isActive` is gone on purpose: the wrapping anchor in `chat-list.html` uses
  // `routerLinkActive`, so the router owns the highlight and no component or
  // store has to track which chat is open.
}
