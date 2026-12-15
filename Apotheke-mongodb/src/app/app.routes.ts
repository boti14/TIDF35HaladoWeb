import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./core/core').then((m) => m.Core),
    children: [
      {
        path: '',
        loadComponent: () => import('./moduls/main-page/main-page').then((m) => m.MainPage),
      },
      {
        path: 'lista',
        loadComponent: () => import('./moduls/item-list/item-list').then((m) => m.ItemList),
      },
    ],
  },
];
