# Store architecture

How state lives in this app. Read this before writing or changing a store.

> **Status.** [`ChatsStore`](../src/app/features/chats/store/chats-store.ts) exists and is the live
> example of everything below, but it implements a **subset**: chat list, search term, unread
> counts. The message cache, realtime wiring and optimistic sends in this document are the _target_
> design, not current code. Two deliberate divergences:
>
> - There is no `activeChatId` in the store. The chat list highlights the open conversation with
>   `routerLinkActive` on a real `<a>`, so the router owns that state and nothing has to track it.
>   Add `activeChatId` when realtime needs it (to suppress unread increments for the open chat).
> - `ChatsApi` is mock-backed. Its method signatures are already the real async ones.

## Why

Chat UIs navigate constantly — list → conversation → back → another conversation. If each navigation
refetches, the app is slow and the backend is hammered for data that has not changed.

A **store** is a feature-scoped singleton that holds that data in signals and hands it to any
component that asks. The network call happens once; every later read is synchronous.

## The rules

1. **One store per feature**, at `features/<feature>/store/<feature>-store.ts`. Class name
   `ChatsStore`. Decorated with `@Service()` so it is a root singleton — a store scoped to a route
   would lose its cache on navigation, which defeats the point.
2. **Signals only.** No `Subject`, no `BehaviorSubject`, no observable state. RxJS enters the app
   only through `HttpClient`, and is converted at the boundary with `firstValueFrom()`.
3. **The store owns the cache.** Components never touch `HttpClient` or an API service directly.
4. **Read-only out, methods in.** Writable signals are private with a `_` prefix; the public surface
   is `asReadonly()` and `computed()`. A component must never be able to `.set()` store state.
5. **Loading is idempotent.** `load()` is a no-op once data is present. `load({ force: true })` is
   the explicit refetch.
6. **One source of truth per entity.** A chat updated by a socket event mutates the same signal the
   HTTP load filled. Never keep a second "live" copy.
7. **Events are not state.** A WebSocket message is a discrete event, and a signal only holds the
   latest value — consecutive events can be coalesced and lost. Deliver events with plain callbacks;
   store the _result_ in signals.

## Layer 1 — the API service

Thin, stateless, one method per endpoint. No caching, no signals, no business logic. It exists so the
store never knows about URLs.

```ts
// features/chats/services/chats-api.ts
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Chat } from '../models/chat';
import { Message } from '../models/message';

@Service()
export class ChatsApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/chats`;

  list(): Promise<Chat[]> {
    return firstValueFrom(this.http.get<Chat[]>(this.baseUrl));
  }

  messages(chatId: string): Promise<Message[]> {
    return firstValueFrom(this.http.get<Message[]>(`${this.baseUrl}/${chatId}/messages`));
  }

  sendMessage(chatId: string, body: string): Promise<Message> {
    return firstValueFrom(this.http.post<Message>(`${this.baseUrl}/${chatId}/messages`, { body }));
  }
}
```

`firstValueFrom` is the only RxJS allowed past this file.

## Layer 2 — the store

```ts
// features/chats/store/chats-store.ts
import { computed, inject, Service, signal } from '@angular/core';

import { ChatsApi } from '../services/chats-api';
import { Chat } from '../models/chat';

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

@Service()
export class ChatsStore {
  private readonly api = inject(ChatsApi);

  // --- state (private, writable) -------------------------------------------
  private readonly _chats = signal<readonly Chat[]>([]);
  private readonly _status = signal<LoadStatus>('idle');
  private readonly _error = signal<string | null>(null);
  private readonly _activeChatId = signal<string | null>(null);
  private readonly _searchTerm = signal('');

  // --- public surface (read-only) ------------------------------------------
  readonly chats = this._chats.asReadonly();
  readonly status = this._status.asReadonly();
  readonly error = this._error.asReadonly();
  readonly activeChatId = this._activeChatId.asReadonly();
  readonly searchTerm = this._searchTerm.asReadonly();

  readonly isLoading = computed(() => this._status() === 'loading');

  readonly activeChat = computed(
    () => this._chats().find((chat) => chat.id === this._activeChatId()) ?? null,
  );

  readonly totalUnread = computed(() =>
    this._chats().reduce((total, chat) => total + chat.unreadMessagesCount, 0),
  );

  /** Derived view — filtering belongs here, not in the template. */
  readonly visibleChats = computed(() => {
    const term = this._searchTerm().trim().toLowerCase();
    if (!term) return this._chats();
    return this._chats().filter((chat) => chat.name.toLowerCase().includes(term));
  });

  // --- commands -------------------------------------------------------------

  /**
   * Fills the cache. Safe to call from every component that needs chats —
   * only the first call hits the network.
   */
  async load(options: { force?: boolean } = {}): Promise<void> {
    if (!options.force && this._status() !== 'idle') return;

    this._status.set('loading');
    this._error.set(null);

    try {
      this._chats.set(await this.api.list());
      this._status.set('ready');
    } catch {
      this._error.set('chats.errors.loadFailed'); // i18n key, resolved in the template
      this._status.set('error');
    }
  }

  setActiveChat(chatId: string | null): void {
    this._activeChatId.set(chatId);
    if (chatId) this.markAsRead(chatId);
  }

  setSearchTerm(term: string): void {
    this._searchTerm.set(term);
  }

  markAsRead(chatId: string): void {
    this.patchChat(chatId, { unreadMessagesCount: 0 });
  }

  // --- realtime entry points ------------------------------------------------
  // Called by the feature's realtime wiring, never by a component.

  applyIncomingMessage(chatId: string, preview: string, sentAt: string): void {
    const isActive = this._activeChatId() === chatId;
    this.patchChat(chatId, (chat) => ({
      lastMessage: preview,
      lastMessageAt: sentAt, // ISO 8601 — formatting happens in ChatTimestampPipe
      unreadMessagesCount: isActive ? 0 : chat.unreadMessagesCount + 1,
    }));
  }

  applyPresence(chatId: string, status: Chat['status']): void {
    this.patchChat(chatId, { status });
  }

  // --- internals ------------------------------------------------------------

  /** Single immutable update path. Never mutate a Chat object in place. */
  private patchChat(chatId: string, patch: Partial<Chat> | ((chat: Chat) => Partial<Chat>)): void {
    this._chats.update((chats) =>
      chats.map((chat) =>
        chat.id === chatId
          ? { ...chat, ...(typeof patch === 'function' ? patch(chat) : patch) }
          : chat,
      ),
    );
  }
}
```

Note what is **not** here: no `mutate()` (removed from Angular — use `set`/`update`), no `effect()`
driving data loading, no template-shaped strings beyond i18n keys.

### Why `update()` with a new object

Signals compare by reference. `chat.unreadMessagesCount++` inside the array mutates in place, the
signal's value is referentially identical, and nothing re-renders. Always produce new objects.

## Layer 3 — consuming it in a component

```ts
// features/chats/components/chat-list/chat-list.ts
import { Component, inject } from '@angular/core';

import { ChatsStore } from '../../store/chats-store';
import { ChatListItem } from '../chat-list-item/chat-list-item';

@Component({
  selector: 'web-chats-chat-list',
  imports: [ChatListItem],
  templateUrl: './chat-list.html',
  styleUrl: './chat-list.scss',
})
export class ChatList {
  protected readonly store = inject(ChatsStore);

  constructor() {
    // Idempotent: the second component to mount gets the cached data for free.
    void this.store.load();
  }
}
```

```html
@if (store.isLoading()) {
<web-chats-chat-list-skeleton />
} @else { @for (chat of store.visibleChats(); track chat.id) {
<web-chats-chat-list-item [details]="chat" [isActive]="chat.id === store.activeChatId()" />
} @empty {
<p class="px-6 py-4 text-sm text-text-secondary">{{ t('chats.empty') }}</p>
} }
```

The store is `protected` so the template can read it while nothing outside the component can.

Components call **commands**, never setters:

```ts
// good
this.store.setActiveChat(chatId);

// impossible by design — chats is read-only
this.store.chats.set([]);
```

## Layer 4 — realtime

The socket client lives in `core/` because it is transport, not feature logic. It exposes a
**callback** API, not signals and not observables.

`src/environments/*.ts` already carries `apiUrl`; add a matching `socketUrl` to both files when the
socket lands (`ws://localhost:3000` / `wss://api.webchat.example.com`).

```ts
// core/realtime/realtime-client.ts
import { Service } from '@angular/core';

export interface RealtimeEventMap {
  'message:new': { chatId: string; preview: string; sentAt: string };
  'presence:changed': { chatId: string; status: 'online' | 'away' | 'offline' };
}

type Handler<K extends keyof RealtimeEventMap> = (payload: RealtimeEventMap[K]) => void;

@Service()
export class RealtimeClient {
  private socket: WebSocket | null = null;
  private readonly handlers = new Map<string, Set<Handler<never>>>();

  connect(url: string): void {
    if (this.socket) return;
    this.socket = new WebSocket(url);
    this.socket.addEventListener('message', (event) => this.dispatch(event.data));
    // reconnection/backoff belongs here
  }

  /** Returns an unsubscribe function. */
  on<K extends keyof RealtimeEventMap>(type: K, handler: Handler<K>): () => void {
    const set = this.handlers.get(type) ?? new Set();
    set.add(handler as Handler<never>);
    this.handlers.set(type, set);
    return () => set.delete(handler as Handler<never>);
  }

  private dispatch(raw: string): void {
    const { type, payload } = JSON.parse(raw) as { type: string; payload: unknown };
    this.handlers.get(type)?.forEach((handler) => (handler as (p: unknown) => void)(payload));
  }
}
```

The feature wires events into its store once, at feature-container level:

```ts
// features/chats/chats.ts
import { Component, DestroyRef, inject } from '@angular/core';

import { RealtimeClient } from '../../core/realtime/realtime-client';
import { ChatsStore } from './store/chats-store';

@Component({/* … */})
export class Chats {
  private readonly realtime = inject(RealtimeClient);
  private readonly store = inject(ChatsStore);

  constructor() {
    const off = [
      this.realtime.on('message:new', ({ chatId, preview, sentAt }) =>
        this.store.applyIncomingMessage(chatId, preview, sentAt),
      ),
      this.realtime.on('presence:changed', ({ chatId, status }) =>
        this.store.applyPresence(chatId, status),
      ),
    ];

    inject(DestroyRef).onDestroy(() => off.forEach((unsubscribe) => unsubscribe()));
  }
}
```

Because the handlers call `signal.set/update`, zoneless change detection picks the update up with no
extra work. A handler that assigned to a plain field would render nothing.

### Optimistic sends

Write locally first, reconcile on the response, roll back on failure:

```ts
async sendMessage(chatId: string, body: string): Promise<void> {
  const optimistic = { id: `tmp-${crypto.randomUUID()}`, chatId, body, pending: true };
  this._messages.update((m) => [...m, optimistic]);

  try {
    const saved = await this.api.sendMessage(chatId, body);
    this._messages.update((m) => m.map((msg) => (msg.id === optimistic.id ? saved : msg)));
  } catch {
    this._messages.update((m) => m.filter((msg) => msg.id !== optimistic.id));
    this._error.set('chat.errors.sendFailed');
  }
}
```

Dedupe against the echoed `message:new` socket event by server id.

## Keyed caches

For per-chat message history, cache by id instead of reloading each time:

```ts
private readonly _messagesByChat = signal<Record<string, readonly Message[]>>({});

readonly messagesFor = (chatId: string) => computed(() => this._messagesByChat()[chatId] ?? []);

async loadMessages(chatId: string): Promise<void> {
  if (this._messagesByChat()[chatId]) return;          // cached
  const messages = await this.api.messages(chatId);
  this._messagesByChat.update((cache) => ({ ...cache, [chatId]: messages }));
}
```

Add an eviction policy only when memory actually becomes a problem.

## What about `resource()` / `httpResource()`?

Angular 22 ships `resource()` and `httpResource()`, which bind an async request to a params signal
and refetch when it changes. They are a good fit for **read-only data that should follow a
parameter** — a search that re-queries the server, a detail panel that always wants fresh data.

They are _not_ a replacement for these stores, because a resource is tied to the lifetime of its
injection context and **re-runs its loader whenever params change**, including when you navigate back
to a chat you already loaded. The whole point of the store is to survive that.

Rule of thumb: shared, cached, mutated by realtime → **store**. Component-local, param-driven,
always-fresh → `httpResource()`.

## Anti-patterns

| Don't                                    | Do                                          |
| ---------------------------------------- | ------------------------------------------- |
| `BehaviorSubject` + `asObservable()`     | `signal()` + `asReadonly()`                 |
| Exposing a `WritableSignal` publicly     | Expose `asReadonly()`, mutate via a method  |
| `HttpClient` injected into a component   | Component → store → API service             |
| `effect()` that calls `load()`           | Call `load()` explicitly from the consumer  |
| `effect()` that writes another signal    | `computed()` or `linkedSignal()`            |
| Mutating an object inside a signal array | `update()` returning new objects            |
| A second signal holding "live" data      | One signal, patched by both HTTP and socket |
| Filtering/sorting in the template        | `computed()` in the store                   |
| A store per component instance           | One `@Service()` singleton per feature      |

`effect()` is for synchronising with things outside Angular — focus, scroll position, `localStorage`,
analytics. It is not a data-flow tool.

## Testing a store

A signal store is a plain class, so no `TestBed` is needed:

```ts
import { TestBed } from '@angular/core/testing';

it('does not refetch once loaded', async () => {
  const api = { list: vi.fn().mockResolvedValue([mockChat]) };
  const store = TestBed.configureTestingModule({
    providers: [ChatsStore, { provide: ChatsApi, useValue: api }],
  }).inject(ChatsStore);

  await store.load();
  await store.load();

  expect(api.list).toHaveBeenCalledTimes(1);
  expect(store.chats()).toEqual([mockChat]);
});
```

Assert on the public signals and the number of API calls — that caching behaviour is the store's
whole contract.

## Migration checklist

Done:

- [x] `ChatsApi`, mock-backed behind the real async signatures.
- [x] `ChatsStore` with `load()` caching, search, unread counts.
- [x] `ChatList`, `Conversation` and `chatExistsGuard` read the store; no component imports
      `MOCK_CHATS` any more.
- [x] Search wired to `setSearchTerm()`, list renders `visibleChats()`. The input itself is now
      [`shared/ui/search-input`](../src/app/shared/ui/search-input/search-input.ts), shared with contacts.
- [x] Active-chat highlight via `routerLinkActive` instead of store state.
- [x] `ContactsApi` + `ContactsStore` for the contacts feature, built to this pattern from the
      start: cached `load()`, derived `visibleContacts()`, optimistic `renameContact()`, and an
      `applyPresence()` entry point waiting for the socket.

Remaining, in order:

1. `features/chats/models/message.ts` and the thread UI (message list, bubbles, composer).
2. Message cache in the store (`loadMessages`, keyed by chat id — see **Keyed caches**).
3. `RealtimeClient` in `core/realtime/`, plus `applyIncomingMessage` / `applyPresence` on the store.
   `ContactsStore.applyPresence()` already exists and is keyed by `userId`, so one `presence:changed`
   event can feed both features.
4. `activeChatId` in the store, so realtime can suppress unread increments for the open chat.
5. Optimistic `sendMessage`.
6. Swap `ChatsApi` bodies to `HttpClient`, then delete `mocks/chats.mock.ts`.
