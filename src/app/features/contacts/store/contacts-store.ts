import { Service, computed, inject, signal } from '@angular/core';

import { Contact, ContactNameOverride, displayNameOf, resolvedName } from '../models/contact';
import { DirectoryUser } from '../models/directory-user';
import { ContactsApi } from '../services/contacts-api';

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

/** Digits only, so a contact's "+34 600 111 222" matches a search for "600111". */
const digits = (value: string): string => value.replace(/\D/g, '');

/**
 * Local cache for the contacts feature. See `docs/stores.md` for the full pattern.
 *
 * Everything the page renders is derived here, so the template stays free of
 * filtering and sorting.
 */
@Service()
export class ContactsStore {
  private readonly api = inject(ContactsApi);

  // --- state (private, writable) ---------------------------------------------
  private readonly _contacts = signal<readonly Contact[]>([]);
  private readonly _status = signal<LoadStatus>('idle');
  private readonly _searchTerm = signal('');
  /** i18n key, resolved in the template — never a user-facing string. */
  private readonly _error = signal<string | null>(null);

  // --- public surface (read-only) --------------------------------------------
  readonly contacts = this._contacts.asReadonly();
  readonly status = this._status.asReadonly();
  readonly searchTerm = this._searchTerm.asReadonly();
  readonly error = this._error.asReadonly();

  readonly isLoading = computed(() => this._status() === 'loading');
  readonly hasFailed = computed(() => this._status() === 'error');

  /** True only once a successful load came back empty — not while loading. */
  readonly hasNoContacts = computed(
    () => this._status() === 'ready' && this._contacts().length === 0,
  );

  /**
   * The list the template renders: filtered, then sorted by family name.
   *
   * Matching covers the display name, the account name, email and phone. A user
   * who relabelled "Alice Johnson" as "Ali" should still find her by typing her
   * address or her number.
   */
  readonly visibleContacts = computed(() => {
    const term = this._searchTerm().trim().toLowerCase();
    const termDigits = digits(term);

    const matches = !term
      ? this._contacts()
      : this._contacts().filter((contact) => {
          const haystack = [
            displayNameOf(contact),
            contact.firstName,
            contact.lastName,
            contact.email,
          ]
            .join(' ')
            .toLowerCase();

          const byPhone =
            termDigits.length > 0 &&
            contact.phone !== null &&
            digits(contact.phone).includes(termDigits);

          return haystack.includes(term) || byPhone;
        });

    return [...matches].sort((a, b) => {
      const left = resolvedName(a);
      const right = resolvedName(b);

      return (
        left.lastName.localeCompare(right.lastName, undefined, { sensitivity: 'base' }) ||
        left.firstName.localeCompare(right.firstName, undefined, { sensitivity: 'base' })
      );
    });
  });

  // --- commands ---------------------------------------------------------------

  /**
   * Fills the cache. Safe to call from every component that needs contacts —
   * only the first call hits the API. Pass `{ force: true }` to refetch.
   */
  async load(options: { force?: boolean } = {}): Promise<void> {
    if (!options.force && this._status() !== 'idle') return;

    this._status.set('loading');
    this._error.set(null);

    try {
      this._contacts.set(await this.api.list());
      this._status.set('ready');
    } catch {
      this._error.set('contacts.errors.loadFailed');
      this._status.set('error');
    }
  }

  setSearchTerm(term: string): void {
    this._searchTerm.set(term);
  }

  clearError(): void {
    this._error.set(null);
  }

  findById(contactId: string): Contact | null {
    return this._contacts().find((contact) => contact.id === contactId) ?? null;
  }

  /**
   * Looks accounts up by email or phone.
   *
   * A pass-through, not cached state: the dialog's query and results are
   * ephemeral and die with the dialog. It lives here only because components
   * are never allowed to reach for the API service themselves. Once the
   * endpoint is real this is the one place `httpResource()` would fit — see the
   * note at the end of `docs/stores.md`.
   */
  async searchDirectory(query: string): Promise<readonly DirectoryUser[]> {
    try {
      return await this.api.search(query);
    } catch {
      this._error.set('contacts.errors.searchFailed');
      return [];
    }
  }

  /** Adds an account to the list. Resolves to `false` when the call failed. */
  async addContact(userId: string): Promise<boolean> {
    this._error.set(null);

    try {
      const added = await this.api.add(userId);

      this._contacts.update((contacts) =>
        contacts.some((contact) => contact.id === added.id) ? contacts : [...contacts, added],
      );

      return true;
    } catch {
      this._error.set('contacts.errors.addFailed');
      return false;
    }
  }

  /**
   * Relabels a contact, optimistically: the list updates immediately, the
   * server response reconciles it, and a failure puts the old name back.
   */
  async renameContact(contactId: string, name: ContactNameOverride): Promise<boolean> {
    const previous = this.findById(contactId);
    if (!previous) return false;

    this._error.set(null);
    this.replaceContact({ ...previous, ...name });

    try {
      this.replaceContact(await this.api.rename(contactId, name));
      return true;
    } catch {
      this.replaceContact(previous);
      this._error.set('contacts.errors.renameFailed');
      return false;
    }
  }

  /**
   * Removes a contact, optimistically: the row disappears at once and comes
   * back in its original position if the call fails.
   */
  async removeContact(contactId: string): Promise<boolean> {
    const index = this._contacts().findIndex((contact) => contact.id === contactId);
    if (index === -1) return false;

    const removed = this._contacts()[index];

    this._error.set(null);
    this._contacts.update((contacts) => contacts.filter((contact) => contact.id !== contactId));

    try {
      await this.api.remove(contactId);
      return true;
    } catch {
      this._contacts.update((contacts) => [
        ...contacts.slice(0, index),
        removed,
        ...contacts.slice(index),
      ]);
      this._error.set('contacts.errors.removeFailed');
      return false;
    }
  }

  // --- internals ----------------------------------------------------------------

  /** New objects, never in-place mutation: signals compare by reference. */
  private replaceContact(updated: Contact): void {
    this._contacts.update((contacts) =>
      contacts.map((contact) => (contact.id === updated.id ? updated : contact)),
    );
  }
}
