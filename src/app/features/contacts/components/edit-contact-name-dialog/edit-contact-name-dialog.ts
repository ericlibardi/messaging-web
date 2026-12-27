import { Component, computed, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormField, form, maxLength, required } from '@angular/forms/signals';
import { TranslocoDirective } from '@jsverse/transloco';

import {
  Contact,
  ContactNameOverride,
  accountNameOf,
  isRenamed,
  resolvedName,
} from '../../models/contact';

const MAX_NAME_LENGTH = 60;

/**
 * Relabels a contact for this user only.
 *
 * The dialog returns a `ContactNameOverride` and never touches the store: the
 * container decides what to do with the result, so this component stays a
 * plain form.
 */
@Component({
  selector: 'web-chats-edit-contact-name-dialog',
  imports: [MatDialogModule, MatFormFieldModule, MatInputModule, FormField, TranslocoDirective],
  templateUrl: './edit-contact-name-dialog.html',
  styleUrl: './edit-contact-name-dialog.scss',
})
export class EditContactNameDialog {
  private readonly dialogRef =
    inject<MatDialogRef<EditContactNameDialog, ContactNameOverride>>(MatDialogRef);

  protected readonly contact = inject<Contact>(MAT_DIALOG_DATA);

  protected readonly accountName = accountNameOf(this.contact);
  protected readonly canReset = isRenamed(this.contact);

  /**
   * Prefilled with the *resolved* name, so the user edits what they can see
   * rather than an empty box when no override exists yet.
   */
  private readonly model = signal(resolvedName(this.contact));

  protected readonly nameForm = form(this.model, (path) => {
    required(path.firstName, { message: 'required' });
    maxLength(path.firstName, MAX_NAME_LENGTH, { message: 'tooLong' });
    // Family name is optional: plenty of people are known by one name.
    maxLength(path.lastName, MAX_NAME_LENGTH, { message: 'tooLong' });
  });

  protected readonly canSave = computed(() => this.nameForm().valid());

  protected save(): void {
    if (!this.nameForm().valid()) return;

    const { firstName, lastName } = this.model();

    this.dialogRef.close({
      customFirstName: this.normalise(firstName, this.contact.firstName),
      customLastName: this.normalise(lastName, this.contact.lastName),
    });
  }

  /** Clears the override so the account's own name takes over again. */
  protected resetToOriginal(): void {
    this.dialogRef.close({ customFirstName: null, customLastName: null });
  }

  /**
   * A value equal to the account's own name is stored as `null`, not as a
   * redundant copy. That is what keeps "reset" meaningful and lets a later
   * server-side profile change still reach contacts the user never relabelled.
   */
  private normalise(value: string, original: string): string | null {
    const trimmed = value.trim();
    return trimmed === '' || trimmed === original.trim() ? null : trimmed;
  }
}
