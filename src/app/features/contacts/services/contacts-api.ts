import { Service } from '@angular/core';

import { Contact, ContactNameOverride } from '../models/contact';
import { DirectoryUser } from '../models/directory-user';
import { MOCK_CONTACTS } from '../mocks/contacts.mock';
import { MOCK_DIRECTORY } from '../mocks/directory.mock';

/** Shortest query the people search will act on — below this, everything matches. */
const MIN_QUERY_LENGTH = 3;

/** Digits only, so "+34 600 111 222" matches a query typed as "600111222". */
const digits = (value: string): string => value.replace(/\D/g, '');

/**
 * Backend access for the contacts feature. Thin and stateless by design — no
 * caching, no signals, no business logic. Caching belongs to `ContactsStore`.
 *
 * TODO(backend): replace the mock bodies with `HttpClient` calls against
 * `environment.apiUrl`:
 *   list    GET    /contacts
 *   search  GET    /users/search?q=
 *   add     POST   /contacts           { userId }
 *   rename  PATCH  /contacts/:id       { customFirstName, customLastName }
 *   remove  DELETE /contacts/:id
 * Every method is already async, so swapping the implementation touches this
 * file only — see `docs/stores.md`.
 */
@Service()
export class ContactsApi {
  /**
   * Stand-in for the server's table, not a cache: `add` and `rename` have to be
   * visible to a later `list()` or the UI lies about what was saved. It
   * disappears with the mock bodies.
   */
  private rows: Contact[] = MOCK_CONTACTS.map((contact) => ({ ...contact }));

  list(): Promise<Contact[]> {
    return Promise.resolve(this.rows.map((contact) => ({ ...contact })));
  }

  /**
   * Finds accounts by email or phone number.
   *
   * Name is deliberately not searchable: this is how you reach somebody you are
   * not connected to yet, and letting anyone enumerate the directory by name
   * would make every user discoverable by guesswork.
   */
  search(query: string): Promise<DirectoryUser[]> {
    const term = query.trim().toLowerCase();
    if (term.length < MIN_QUERY_LENGTH) return Promise.resolve([]);

    const termDigits = digits(term);
    const added = new Set(this.rows.map((contact) => contact.userId));

    const matches = MOCK_DIRECTORY.filter((user) => {
      const byEmail = user.email.toLowerCase().includes(term);
      const byPhone =
        termDigits.length >= MIN_QUERY_LENGTH &&
        user.phone !== null &&
        digits(user.phone).includes(termDigits);

      return byEmail || byPhone;
    });

    return Promise.resolve(matches.map((user) => ({ ...user, isContact: added.has(user.id) })));
  }

  /**
   * TODO(product): adding is immediate — the other person never consents. The
   * agreed next iteration is a request/accept flow: this call creates a pending
   * `ContactRequest`, the contact renders as "Pending" until accepted, and
   * incoming requests arrive over the WebSocket. That needs a `requestStatus`
   * field on `Contact`, a pending section in the list, and an incoming-requests
   * view — see the backlog in `CLAUDE.md`.
   */
  add(userId: string): Promise<Contact> {
    const user = MOCK_DIRECTORY.find((candidate) => candidate.id === userId);
    if (!user) return Promise.reject(new Error(`Unknown user ${userId}`));

    const existing = this.rows.find((contact) => contact.userId === userId);
    if (existing) return Promise.resolve({ ...existing });

    const contact: Contact = {
      id: crypto.randomUUID(),
      userId: user.id,
      email: user.email,
      phone: user.phone,
      photoUrl: user.photoUrl,
      firstName: user.firstName,
      lastName: user.lastName,
      customFirstName: null,
      customLastName: null,
      addedAt: new Date().toISOString(),
    };

    this.rows = [...this.rows, contact];

    return Promise.resolve({ ...contact });
  }

  rename(contactId: string, name: ContactNameOverride): Promise<Contact> {
    const existing = this.rows.find((contact) => contact.id === contactId);
    if (!existing) return Promise.reject(new Error(`Unknown contact ${contactId}`));

    const updated: Contact = { ...existing, ...name };
    this.rows = this.rows.map((contact) => (contact.id === contactId ? updated : contact));

    return Promise.resolve({ ...updated });
  }

  remove(contactId: string): Promise<void> {
    const exists = this.rows.some((contact) => contact.id === contactId);
    if (!exists) return Promise.reject(new Error(`Unknown contact ${contactId}`));

    this.rows = this.rows.filter((contact) => contact.id !== contactId);

    return Promise.resolve();
  }

  // TODO(product): blocking a contact. Agreed as a follow-up, and distinct from
  // removing one: a blocked account must not be able to reach the user again,
  // so it needs server-side state rather than a row deletion.
}
