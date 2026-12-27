import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
  convertToParamMap,
  provideRouter,
} from '@angular/router';

import { chatExistsGuard } from './chat-exists-guard';
import { ChatsApi } from '../services/chats-api';
import { Chat } from '../models/chat';

const chat: Chat = {
  id: '1',
  name: 'Alice Johnson',
  photoUrl: null,
  lastMessage: 'hi',
  lastMessageAt: new Date().toISOString(),
  unreadMessagesCount: 0,
  status: 'online',
};

describe('chatExistsGuard', () => {
  let api: { list: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    api = { list: vi.fn(() => Promise.resolve([chat])) };

    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ChatsApi, useValue: api }],
    });
  });

  const runGuard = (chatId?: string) =>
    TestBed.runInInjectionContext(() =>
      chatExistsGuard(
        {
          paramMap: convertToParamMap(chatId ? { chatId } : {}),
        } as unknown as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );

  it('allows navigation to a chat that exists', async () => {
    await expect(runGuard('1')).resolves.toBe(true);
  });

  it('redirects to the chat list for an unknown id', async () => {
    await expect(runGuard('does-not-exist')).resolves.toBeInstanceOf(UrlTree);
  });

  it('redirects when the param is missing', async () => {
    await expect(runGuard()).resolves.toBeInstanceOf(UrlTree);
  });

  it('loads the store when the cache is cold', async () => {
    await runGuard('1');

    expect(api.list).toHaveBeenCalledTimes(1);
  });
});
