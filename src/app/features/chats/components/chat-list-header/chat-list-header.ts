import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'web-chats-chat-list-header',
  imports: [TranslocoPipe],
  templateUrl: './chat-list-header.html',
  styleUrl: './chat-list-header.scss',
})
export class ChatListHeader {}
