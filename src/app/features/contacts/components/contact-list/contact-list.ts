import { Component, input, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { Contact } from '../../models/contact';
import { ContactListItem } from '../contact-list-item/contact-list-item';

/**
 * Purely presentational: it renders whatever list it is handed. Loading,
 * filtering and error state are decided by the container from `ContactsStore`.
 */
@Component({
  selector: 'web-chats-contact-list',
  imports: [ContactListItem, TranslocoDirective],
  templateUrl: './contact-list.html',
  styleUrl: './contact-list.scss',
})
export class ContactList {
  readonly contacts = input.required<readonly Contact[]>();

  readonly editName = output<Contact>();

  readonly deleteContact = output<Contact>();
}
