import { Component } from '@angular/core';
import { ChatList } from './components/chat-list/chat-list';

@Component({
  selector: 'app-chats',
  imports: [ChatList],
  templateUrl: './chats.html',
  styleUrl: './chats.scss',
  host: {
    class: 'h-full grid grid-cols-[340px_1fr]',
  },
})
export class Chats {}
