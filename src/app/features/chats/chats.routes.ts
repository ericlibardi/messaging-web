import { Routes } from '@angular/router';

import { chatExistsGuard } from './guards/chat-exists-guard';

export const chatsRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./chats').then((m) => m.Chats),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./components/empty-state/empty-state').then((m) => m.EmptyState),
      },
      {
        path: ':chatId',
        canActivate: [chatExistsGuard],
        loadComponent: () =>
          import('./components/conversation/conversation').then((m) => m.Conversation),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
