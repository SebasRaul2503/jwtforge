import { Routes } from '@angular/router';

export const APP_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/inspector/inspector-page').then((m) => m.InspectorPage),
    title: 'JWT Inspector · JWTForge',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
