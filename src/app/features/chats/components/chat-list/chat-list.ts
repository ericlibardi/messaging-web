import { Component, signal } from '@angular/core';
import { ChatListHeader } from '../chat-list-header/chat-list-header';
import { ChatSearch } from '../chat-search/chat-search';
import { ChatListItem } from '../chat-list-item/chat-list-item';
import { MOCK_CHATS } from '../../mocks/chats.mock';
import { Chat } from '../../models/chat';

@Component({
  selector: 'web-chats-chat-list',
  imports: [ChatListHeader, ChatSearch, ChatListItem],
  templateUrl: './chat-list.html',
  styleUrl: './chat-list.scss',
})
export class ChatList {
  readonly chats: Chat[] = MOCK_CHATS;

  readonly chatActive = signal<Chat | null>(MOCK_CHATS[0]);

}
