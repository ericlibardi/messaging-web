import { Component, input } from '@angular/core';
import { TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';

import { Chat } from '../../models/chat';
import { PresenceDot } from '../../../../shared/ui/presence-dot/presence-dot';

@Component({
  selector: 'web-chats-conversation-header',
  imports: [PresenceDot, TranslocoDirective, TranslocoPipe],
  templateUrl: './conversation-header.html',
  styleUrl: './conversation-header.scss',
})
export class ConversationHeader {
  readonly details = input.required<Chat | null>();
}
