import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { MOCK_CHATS } from '../mocks/chats.mock';

/**
 * Keeps `/chats/:chatId` from rendering a conversation that does not exist.
 *
 * Validating here rather than inside `Conversation` means the component can treat
 * its `chatId` input as a chat that is known to exist, and never needs to navigate
 * as a side effect of rendering.
 *
 * TODO: read from `ChatsStore` instead of the mock once the store lands — see
 * `docs/stores.md`.
 */
export const chatExistsGuard: CanActivateFn = (route) => {
  const chatId = route.paramMap.get('chatId');
  const exists = MOCK_CHATS.some((chat) => chat.id === chatId);

  return exists ? true : inject(Router).createUrlTree(['/chats']);
};
