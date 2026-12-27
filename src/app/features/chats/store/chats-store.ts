import { Service, computed, inject, signal } from '@angular/core';

import { Chat } from '../models/chat';
import { ChatsApi } from '../services/chats-api';

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

/**
 * Local cache for the chats feature. See `docs/stores.md` for the full pattern.
 *
 * Every component that needs chats calls `load()`; only the first call reaches
 * the API. Navigating between conversations never refetches.
 */
@Service()
export class ChatsStore {
  private readonly api = inject(ChatsApi);

  // --- state (private, writable) ---------------------------------------------
  private readonly _chats = signal<readonly Chat[]>([]);
  private readonly _status = signal<LoadStatus>('idle');
  private readonly _searchTerm = signal('');

  // --- public surface (read-only) --------------------------------------------
  readonly chats = this._chats.asReadonly();
  readonly status = this._status.asReadonly();
  readonly searchTerm = this._searchTerm.asReadonly();

  readonly isLoading = computed(() => this._status() === 'loading');
  readonly hasFailed = computed(() => this._status() === 'error');

  readonly totalUnread = computed(() =>
    this._chats().reduce((total, chat) => total + chat.unreadMessagesCount, 0),
  );

  /** The list the template renders. Filtering lives here, not in the template. */
  readonly visibleChats = computed(() => {
    const term = this._searchTerm().trim().toLowerCase();
    if (!term) return this._chats();

    return this._chats().filter((chat) => chat.name.toLowerCase().includes(term));
  });

  // --- commands ---------------------------------------------------------------

  /**
   * Fills the cache. Safe to call from every component that needs chats — only
   * the first call hits the API. Pass `{ force: true }` to refetch deliberately.
   */
  async load(options: { force?: boolean } = {}): Promise<void> {
    if (!options.force && this._status() !== 'idle') return;

    this._status.set('loading');

    try {
      this._chats.set(await this.api.list());
      this._status.set('ready');
    } catch {
      this._status.set('error');
    }
  }

  setSearchTerm(term: string): void {
    this._searchTerm.set(term);
  }

  findById(chatId: string): Chat | null {
    return this._chats().find((chat) => chat.id === chatId) ?? null;
  }

  markAsRead(chatId: string): void {
    // New objects, not in-place mutation: signals compare by reference, so
    // `chat.unreadMessagesCount = 0` would change nothing on screen.
    this._chats.update((chats) =>
      chats.map((chat) => (chat.id === chatId ? { ...chat, unreadMessagesCount: 0 } : chat)),
    );
  }
}
