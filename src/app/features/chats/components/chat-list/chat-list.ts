import { Component } from '@angular/core';
import { ChatListHeader } from '../chat-list-header/chat-list-header';
import { ChatSearch } from '../chat-search/chat-search';

@Component({
  selector: 'web-chats-chat-list',
  imports: [ChatListHeader, ChatSearch],
  templateUrl: './chat-list.html',
  styleUrl: './chat-list.scss',
})
export class ChatList {}
