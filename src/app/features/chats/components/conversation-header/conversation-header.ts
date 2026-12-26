import { Component, input } from '@angular/core';
import { Chat } from '../../models/chat';

@Component({
  selector: 'web-chats-conversation-header',
  imports: [],
  templateUrl: './conversation-header.html',
  styleUrl: './conversation-header.scss',
})
export class ConversationHeader {
  readonly details = input.required<Chat | null>();
}
