import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { TranslocoDirective } from '@jsverse/transloco';

import { Contact, displayNameOf } from '../../models/contact';

/**
 * Confirms removing a contact.
 *
 * Deleting is not undoable here — there is no trash and no undo window — so it
 * asks first. The dialog returns `true` or nothing; the container decides what
 * to do with that, the same way the rename dialog returns a value rather than
 * writing to the store itself.
 */
@Component({
  selector: 'web-chats-delete-contact-dialog',
  imports: [MatDialogModule, TranslocoDirective],
  templateUrl: './delete-contact-dialog.html',
  styleUrl: './delete-contact-dialog.scss',
})
export class DeleteContactDialog {
  private readonly contact = inject<Contact>(MAT_DIALOG_DATA);

  /** The name the user knows them by, not necessarily the account's own name. */
  protected readonly name = displayNameOf(this.contact);
}
