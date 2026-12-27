import { Service } from '@angular/core';

import { Chat } from '../models/chat';
import { MOCK_CHATS } from '../mocks/chats.mock';

/**
 * Backend access for the chats feature. Thin and stateless by design — no
 * caching, no signals, no business logic. Caching belongs to `ChatsStore`.
 *
 * TODO(backend): replace the mock bodies with `HttpClient` calls against
 * `environment.apiUrl`. Because every method is already async, swapping the
 * implementation touches this file only — see `docs/stores.md`.
 */
@Service()
export class ChatsApi {
  list(): Promise<Chat[]> {
    return Promise.resolve(MOCK_CHATS);
  }
}
