import { Routes } from '@angular/router';

export const APP_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/inspector/inspector-page').then((m) => m.InspectorPage),
    title: 'JWT Inspector · JWTForge',
  },
  {
    path: 'generator',
    loadComponent: () => import('./features/generator/generator-page').then((m) => m.GeneratorPage),
    title: 'JWT Generator · JWTForge',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
