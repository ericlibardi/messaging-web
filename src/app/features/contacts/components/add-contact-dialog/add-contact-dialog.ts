import { Component, computed, inject, signal } from '@angular/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormField, form, required, validate } from '@angular/forms/signals';
import { TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';

import { DirectoryUser, directoryUserName } from '../../models/directory-user';
import { ContactsStore } from '../../store/contacts-store';

type SearchState = 'idle' | 'searching' | 'done';

const LOOKS_LIKE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Digits, optionally with a leading +, spaces, dashes or parentheses. */
const LOOKS_LIKE_PHONE = /^\+?[\d\s\-()]{6,}$/;

/**
 * Finds people by email or phone and adds them to the contact list.
 *
 * Search runs on submit rather than on every keystroke: an email or a phone
 * number only means anything once it is complete, and firing per character
 * would query the directory with fragments of somebody's address. It also
 * keeps RxJS debouncing out of a zoneless component.
 *
 * The query and its results are local signals, not store state — they are
 * ephemeral and die with the dialog.
 */
@Component({
  selector: 'web-chats-add-contact-dialog',
  imports: [
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    FormField,
    TranslocoDirective,
    TranslocoPipe,
  ],
  templateUrl: './add-contact-dialog.html',
  styleUrl: './add-contact-dialog.scss',
})
export class AddContactDialog {
  private readonly store = inject(ContactsStore);

  private readonly model = signal({ query: '' });

  protected readonly searchForm = form(this.model, (path) => {
    required(path.query, { message: 'queryRequired' });
    validate(path.query, ({ value }) => {
      const query = value().trim();
      if (query === '') return undefined;

      const looksValid = LOOKS_LIKE_EMAIL.test(query) || LOOKS_LIKE_PHONE.test(query);
      return looksValid ? undefined : { kind: 'contact-query', message: 'queryInvalid' };
    });
  });

  protected readonly state = signal<SearchState>('idle');
  protected readonly results = signal<readonly DirectoryUser[]>([]);

  /** The user currently being added, so only that row shows a pending label. */
  protected readonly pendingUserId = signal<string | null>(null);

  /**
   * Ids added during this dialog session. `DirectoryUser.isContact` was true at
   * search time and goes stale the moment something is added, so the two are
   * checked together.
   */
  protected readonly addedUserIds = signal<ReadonlySet<string>>(new Set());

  protected readonly isSearching = computed(() => this.state() === 'searching');
  protected readonly hasSearched = computed(() => this.state() === 'done');
  protected readonly error = this.store.error;

  /** Exposed for the template; a plain function, so no logic lives in the HTML. */
  protected readonly displayName = directoryUserName;

  protected async search(): Promise<void> {
    if (!this.searchForm().valid()) return;

    this.store.clearError();
    this.state.set('searching');
    this.results.set(await this.store.searchDirectory(this.model().query));
    this.state.set('done');
  }

  protected async add(user: DirectoryUser): Promise<void> {
    this.pendingUserId.set(user.id);

    const added = await this.store.addContact(user.id);
    if (added) {
      this.addedUserIds.update((ids) => new Set(ids).add(user.id));
    }

    this.pendingUserId.set(null);
  }

  protected isAdded(user: DirectoryUser): boolean {
    return user.isContact || this.addedUserIds().has(user.id);
  }
}
