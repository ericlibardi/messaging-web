import { Component } from '@angular/core';
import { ChatList } from './components/chat-list/chat-list';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-chats',
  imports: [ChatList, RouterOutlet],
  templateUrl: './chats.html',
  styleUrl: './chats.scss',
  host: {
    class: 'h-full grid grid-cols-[340px_1fr]',
  },
})
export class Chats {}
