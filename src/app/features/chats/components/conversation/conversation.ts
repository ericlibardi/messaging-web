import { Component } from '@angular/core';
import { ConversationHeader } from '../conversation-header/conversation-header';

@Component({
  selector: 'web-chats-conversation',
  imports: [ConversationHeader],
  templateUrl: './conversation.html',
  styleUrl: './conversation.scss',
})
export class Conversation {}
