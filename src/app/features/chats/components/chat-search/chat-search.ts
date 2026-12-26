import { Component } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'web-chats-chat-search',
  imports: [MatInputModule, MatFormFieldModule],
  templateUrl: './chat-search.html',
  styleUrl: './chat-search.scss',
})
export class ChatSearch {}
