import { TestBed } from '@angular/core/testing';

import { ChatsStore } from './chats-store';
import { ChatsApi } from '../services/chats-api';
import { Chat } from '../models/chat';

const chat = (id: string, name: string, unread = 0): Chat => ({
  id,
  name,
  photoUrl: null,
  lastMessage: 'hi',
  lastMessageAt: new Date().toISOString(),
  unreadMessagesCount: unread,
  status: 'online',
});

describe('ChatsStore', () => {
  const chats = [
    chat('1', 'Alice Johnson', 2),
    chat('2', 'John Smith', 1),
    chat('3', 'Emma Wilson'),
  ];

  const createStore = (list: () => Promise<Chat[]> = () => Promise.resolve(chats)) => {
    const api = { list: vi.fn(list) };

    TestBed.configureTestingModule({
      providers: [ChatsStore, { provide: ChatsApi, useValue: api }],
    });

    return { store: TestBed.inject(ChatsStore), api };
  };

  describe('load', () => {
    it('fills the cache from the api', async () => {
      const { store } = createStore();
      await store.load();

      expect(store.chats()).toEqual(chats);
      expect(store.status()).toBe('ready');
    });

    // This is the whole point of the store — guard it.
    it('does not refetch once loaded', async () => {
      const { store, api } = createStore();
      await store.load();
      await store.load();
      await store.load();

      expect(api.list).toHaveBeenCalledTimes(1);
    });

    it('refetches when forced', async () => {
      const { store, api } = createStore();
      await store.load();
      await store.load({ force: true });

      expect(api.list).toHaveBeenCalledTimes(2);
    });

    it('records failure without throwing', async () => {
      const { store } = createStore(() => Promise.reject(new Error('offline')));
      await store.load();

      expect(store.hasFailed()).toBe(true);
      expect(store.isLoading()).toBe(false);
      expect(store.chats()).toEqual([]);
    });

    it('can recover from a failure with a forced reload', async () => {
      let shouldFail = true;
      const { store } = createStore(() =>
        shouldFail ? Promise.reject(new Error('offline')) : Promise.resolve(chats),
      );

      await store.load();
      shouldFail = false;
      await store.load({ force: true });

      expect(store.hasFailed()).toBe(false);
      expect(store.chats()).toEqual(chats);
    });
  });

  describe('search', () => {
    it('returns every chat when the term is blank', async () => {
      const { store } = createStore();
      await store.load();
      store.setSearchTerm('   ');

      expect(store.visibleChats()).toEqual(chats);
    });

    it('filters by name, case-insensitively', async () => {
      const { store } = createStore();
      await store.load();
      store.setSearchTerm('JOHN');

      expect(store.visibleChats().map((c) => c.id)).toEqual(['1', '2']);
    });
  });

  describe('derived state', () => {
    it('sums unread counts', async () => {
      const { store } = createStore();
      await store.load();

      expect(store.totalUnread()).toBe(3);
    });

    it('clears unread for one chat without touching the others', async () => {
      const { store } = createStore();
      await store.load();
      store.markAsRead('1');

      expect(store.findById('1')?.unreadMessagesCount).toBe(0);
      expect(store.findById('2')?.unreadMessagesCount).toBe(1);
      expect(store.totalUnread()).toBe(1);
    });

    it('does not mutate the objects it was given', async () => {
      const { store } = createStore();
      await store.load();
      store.markAsRead('1');

      expect(chats[0].unreadMessagesCount).toBe(2);
    });

    it('returns null for an unknown id', async () => {
      const { store } = createStore();
      await store.load();

      expect(store.findById('nope')).toBeNull();
    });
  });
});
