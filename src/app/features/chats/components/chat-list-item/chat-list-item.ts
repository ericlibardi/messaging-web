import { Component, input } from '@angular/core';
import { Chat } from '../../models/chat';

@Component({
  selector: 'web-chats-chat-list-item',
  imports: [],
  templateUrl: './chat-list-item.html',
  styleUrl: './chat-list-item.scss',
})
export class ChatListItem {
  readonly details = input.required<Chat>();

  readonly isActive = input<boolean>(false);

}
