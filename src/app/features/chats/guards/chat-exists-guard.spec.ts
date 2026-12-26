import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
  convertToParamMap,
  provideRouter,
} from '@angular/router';

import { chatExistsGuard } from './chat-exists-guard';
import { MOCK_CHATS } from '../mocks/chats.mock';

describe('chatExistsGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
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

  it('allows navigation to a chat that exists', () => {
    expect(runGuard(MOCK_CHATS[0].id)).toBe(true);
  });

  it('redirects to the chat list for an unknown id', () => {
    expect(runGuard('does-not-exist')).toBeInstanceOf(UrlTree);
  });

  it('redirects when the param is missing', () => {
    expect(runGuard()).toBeInstanceOf(UrlTree);
  });
});
