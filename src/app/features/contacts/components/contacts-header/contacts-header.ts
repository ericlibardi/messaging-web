import { Component, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'web-chats-contacts-header',
  imports: [TranslocoDirective],
  templateUrl: './contacts-header.html',
  styleUrl: './contacts-header.scss',
})
export class ContactsHeader {
  readonly addContact = output<void>();
}
