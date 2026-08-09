import { Routes } from '@angular/router';

export const chatsRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./chats').then((m) => m.Chats),
    children: [
      {
        path: '',
        loadComponent: () => import('./components/empty-state/empty-state').then((m) => m.EmptyState),
      },
      {
        path: ':chatId',
        loadComponent: () => import('./components/conversation/conversation').then((m) => m.Conversation),
      },
    ]
  },
  {
    path: '**',
    redirectTo: '',
  },
];
