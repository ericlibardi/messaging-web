import { Component, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';

import { AddContactDialog } from './components/add-contact-dialog/add-contact-dialog';
import { Contact, ContactNameOverride } from './models/contact';
import { ContactList } from './components/contact-list/contact-list';
import { ContactsEmptyState } from './components/contacts-empty-state/contacts-empty-state';
import { ContactsHeader } from './components/contacts-header/contacts-header';
import { ContactsStore } from './store/contacts-store';
import { DeleteContactDialog } from './components/delete-contact-dialog/delete-contact-dialog';
import { EditContactNameDialog } from './components/edit-contact-name-dialog/edit-contact-name-dialog';
import { SearchInput } from '../../shared/ui/search-input/search-input';

/**
 * The contacts page.
 *
 * It owns the two dialogs and the store, so everything below it stays
 * presentational: the list renders what it is handed, and the rename dialog
 * returns a value instead of writing to the store itself.
 */
@Component({
  selector: 'web-chats-contacts',
  imports: [
    ContactsHeader,
    ContactList,
    ContactsEmptyState,
    SearchInput,
    TranslocoDirective,
    TranslocoPipe,
  ],
  templateUrl: './contacts.html',
  styleUrl: './contacts.scss',
  host: {
    class: 'h-full overflow-y-auto bg-surface',
  },
})
export class Contacts {
  private readonly dialog = inject(MatDialog);

  protected readonly store = inject(ContactsStore);

  constructor() {
    // Idempotent: a second visit to the page reads the cache instead of refetching.
    void this.store.load();
  }

  protected openAddContact(): void {
    this.store.clearError();
    this.dialog.open(AddContactDialog, { autoFocus: 'first-tabbable' });
  }

  protected async confirmDelete(contact: Contact): Promise<void> {
    const dialogRef = this.dialog.open<DeleteContactDialog, Contact, boolean>(DeleteContactDialog, {
      data: contact,
      autoFocus: 'first-tabbable',
    });

    const confirmed = await firstValueFrom(dialogRef.afterClosed());
    if (confirmed) await this.store.removeContact(contact.id);
  }

  protected async openEditName(contact: Contact): Promise<void> {
    const dialogRef = this.dialog.open<EditContactNameDialog, Contact, ContactNameOverride>(
      EditContactNameDialog,
      { data: contact, autoFocus: 'first-tabbable' },
    );

    // `afterClosed()` is an observable; converted here so observables stop at
    // the boundary, exactly as `firstValueFrom` does for HTTP in docs/stores.md.
    const name = await firstValueFrom(dialogRef.afterClosed());
    if (name) await this.store.renameContact(contact.id, name);
  }
}
