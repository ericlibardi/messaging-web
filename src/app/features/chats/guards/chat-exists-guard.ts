import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { ChatsStore } from '../store/chats-store';

/**
 * Keeps `/chats/:chatId` from rendering a conversation that does not exist.
 *
 * Validating here rather than inside `Conversation` means the component can treat
 * its `chatId` input as a chat that is known to exist, and never needs to navigate
 * as a side effect of rendering.
 */
export const chatExistsGuard: CanActivateFn = async (route) => {
  // `inject()` needs a synchronous injection context, so both must be resolved
  // before the first `await`.
  const store = inject(ChatsStore);
  const router = inject(Router);

  // Idempotent — a no-op when the list is already cached.
  await store.load();

  const chatId = route.paramMap.get('chatId');
  const chat = chatId ? store.findById(chatId) : null;

  return chat ? true : router.createUrlTree(['/chats']);
};
