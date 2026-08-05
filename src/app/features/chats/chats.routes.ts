import { Routes } from '@angular/router';

export const chatsRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./chats').then((m) => m.Chats),
    children: [
      {
        path: ':chatId',
        loadChildren: () => import('./components/chat-list/chat-list').then((m) => m.ChatList),
      },
    ]
  },
  {
    path: '**',
    redirectTo: '',
  },
];
