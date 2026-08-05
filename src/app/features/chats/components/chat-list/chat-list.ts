import { Component } from '@angular/core';
import { ChatListHeader } from '../chat-list-header/chat-list-header';

@Component({
  selector: 'web-chats-chat-list',
  imports: [ChatListHeader],
  templateUrl: './chat-list.html',
  styleUrl: './chat-list.scss',
})
export class ChatList {}
