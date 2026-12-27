import { TestBed } from '@angular/core/testing';

import { Contact } from '../models/contact';
import { ContactsApi } from '../services/contacts-api';
import { ContactsStore } from './contacts-store';

const contact = (overrides: Partial<Contact> = {}): Contact => ({
  id: 'c1',
  userId: 'u1',
  email: 'alice.johnson@example.com',
  phone: '+34 600 111 222',
  photoUrl: null,
  firstName: 'Alice',
  lastName: 'Johnson',
  customFirstName: null,
  customLastName: null,
  addedAt: new Date().toISOString(),
  ...overrides,
});

const createStore = (api: Partial<ContactsApi>): ContactsStore =>
  TestBed.configureTestingModule({
    providers: [ContactsStore, { provide: ContactsApi, useValue: api }],
  }).inject(ContactsStore);

describe('ContactsStore', () => {
  it('does not refetch once loaded', async () => {
    const list = vi.fn().mockResolvedValue([contact()]);
    const store = createStore({ list });

    await store.load();
    await store.load();

    expect(list).toHaveBeenCalledTimes(1);
    expect(store.contacts()).toHaveLength(1);
  });

  it('refetches when forced', async () => {
    const list = vi.fn().mockResolvedValue([contact()]);
    const store = createStore({ list });

    await store.load();
    await store.load({ force: true });

    expect(list).toHaveBeenCalledTimes(2);
  });

  it('reports a failed load without throwing', async () => {
    const store = createStore({ list: vi.fn().mockRejectedValue(new Error('offline')) });

    await store.load();

    expect(store.hasFailed()).toBe(true);
    expect(store.error()).toBe('contacts.errors.loadFailed');
  });

  it('sorts by family name, then given name', async () => {
    const store = createStore({
      list: vi
        .fn()
        .mockResolvedValue([
          contact({ id: 'c1', firstName: 'Zoe', lastName: 'Wilson' }),
          contact({ id: 'c2', firstName: 'Alice', lastName: 'Johnson' }),
          contact({ id: 'c3', firstName: 'Adam', lastName: 'Wilson' }),
        ]),
    });

    await store.load();

    expect(store.visibleContacts().map((c) => c.id)).toEqual(['c2', 'c3', 'c1']);
  });

  it('finds a renamed contact by their real name, email and phone', async () => {
    const store = createStore({
      list: vi.fn().mockResolvedValue([contact({ customFirstName: 'Ali', customLastName: null })]),
    });
    await store.load();

    for (const term of ['Ali', 'Johnson', 'alice.johnson@example.com', '600111']) {
      store.setSearchTerm(term);
      expect(store.visibleContacts(), `searching for "${term}"`).toHaveLength(1);
    }

    store.setSearchTerm('nobody');
    expect(store.visibleContacts()).toHaveLength(0);
  });

  it('keeps the custom name and the account name apart on rename', async () => {
    const renamed = contact({ customFirstName: 'Ali', customLastName: null });
    const store = createStore({
      list: vi.fn().mockResolvedValue([contact()]),
      rename: vi.fn().mockResolvedValue(renamed),
    });
    await store.load();

    await store.renameContact('c1', { customFirstName: 'Ali', customLastName: null });

    const [updated] = store.contacts();
    expect(updated.customFirstName).toBe('Ali');
    expect(updated.firstName).toBe('Alice');
  });

  it('puts the old name back when a rename fails', async () => {
    const store = createStore({
      list: vi.fn().mockResolvedValue([contact()]),
      rename: vi.fn().mockRejectedValue(new Error('offline')),
    });
    await store.load();

    const ok = await store.renameContact('c1', { customFirstName: 'Ali', customLastName: null });

    expect(ok).toBe(false);
    expect(store.contacts()[0].customFirstName).toBeNull();
    expect(store.error()).toBe('contacts.errors.renameFailed');
  });

  it('removes a contact without refetching the list', async () => {
    const list = vi.fn().mockResolvedValue([contact(), contact({ id: 'c2', userId: 'u2' })]);
    const store = createStore({ list, remove: vi.fn().mockResolvedValue(undefined) });
    await store.load();

    const ok = await store.removeContact('c1');

    expect(ok).toBe(true);
    expect(store.contacts().map((c) => c.id)).toEqual(['c2']);
    expect(list).toHaveBeenCalledTimes(1);
  });

  it('restores a contact in its original position when the delete fails', async () => {
    const store = createStore({
      list: vi
        .fn()
        .mockResolvedValue([
          contact({ id: 'c1' }),
          contact({ id: 'c2', userId: 'u2' }),
          contact({ id: 'c3', userId: 'u3' }),
        ]),
      remove: vi.fn().mockRejectedValue(new Error('offline')),
    });
    await store.load();

    const ok = await store.removeContact('c2');

    expect(ok).toBe(false);
    expect(store.contacts().map((c) => c.id)).toEqual(['c1', 'c2', 'c3']);
    expect(store.error()).toBe('contacts.errors.removeFailed');
  });

  it('appends an added contact without refetching the list', async () => {
    const list = vi.fn().mockResolvedValue([contact()]);
    const store = createStore({
      list,
      add: vi.fn().mockResolvedValue(contact({ id: 'c2', userId: 'u2', lastName: 'Smith' })),
    });
    await store.load();

    const ok = await store.addContact('u2');

    expect(ok).toBe(true);
    expect(store.contacts()).toHaveLength(2);
    expect(list).toHaveBeenCalledTimes(1);
  });
});
