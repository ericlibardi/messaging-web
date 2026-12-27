import { Routes } from '@angular/router';

export const contactsRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./contacts').then((m) => m.Contacts),
  },
  // TODO(product): `/contacts/requests` lands here once adding becomes a
  // request/accept flow — see the TODO on `ContactsApi.add`.
  {
    path: '**',
    redirectTo: '',
  },
];
