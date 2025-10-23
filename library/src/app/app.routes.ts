import {Routes} from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'books',
    pathMatch: 'full'
  },
  {
    path: 'books',
    loadComponent: () => import('./books/books').then(c => c.Books),
    children: [
      {
        path: '',
        loadComponent: () => import('./books/components/book-list/book-list').then(c => c.BookList)
      },
      {
        path: 'new',
        loadComponent: () => import('./books/components/book-form/book-form').then(c => c.BookForm),
        data: {mode: 'create'}
      },
      {
        path: ':id',
        loadComponent: () => import('./books/components/book-details/book-details').then(c => c.BookDetails)
      },
      {
        path: ':id/edit',
        loadComponent: () => import('./books/components/book-form/book-form').then(c => c.BookForm),
        data: {mode: 'edit'}
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'books'
  }
];
