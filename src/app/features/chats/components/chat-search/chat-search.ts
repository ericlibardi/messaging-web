import { Component, inject } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { TranslocoDirective } from '@jsverse/transloco';

import { ChatsStore } from '../../store/chats-store';

@Component({
  selector: 'web-chats-chat-search',
  imports: [MatInputModule, MatFormFieldModule, TranslocoDirective],
  templateUrl: './chat-search.html',
  styleUrl: './chat-search.scss',
})
export class ChatSearch {
  protected readonly store = inject(ChatsStore);

  protected onSearch(event: Event): void {
    this.store.setSearchTerm((event.target as HTMLInputElement).value);
  }
}
