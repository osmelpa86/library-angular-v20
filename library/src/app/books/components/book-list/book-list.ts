import { Component, inject, signal, OnInit, OnDestroy, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { BookService } from '../../services/books';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="p-6">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold text-green-400 mb-2">Gestión de Libros</h1>
        <p class="text-gray-400">Administra tu biblioteca de manera eficiente</p>
      </div>

      <!-- Controls -->
      <div class="flex justify-between items-center mb-6">
        <button
          [routerLink]="['/books/new']"
          class="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center gap-2"
          [disabled]="bookService.loading()"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
          </svg>
          Nuevo Libro
        </button>

        <div class="flex items-center gap-4">
          <div class="relative">
            <input
              type="text"
              placeholder="Buscar libros..."
              class="bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-green-400 focus:outline-none focus:ring-2 focus:ring-green-400/20 w-64 transition-colors duration-200"
              [value]="searchTerm()"
              (input)="searchTerm.set($any($event.target).value)"
              [disabled]="bookService.loading()"
            >
            <svg class="w-5 h-5 text-gray-400 absolute right-3 top-2.5" fill="none" stroke="currentColor"
                 viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
          </div>

          <button
            (click)="refreshBooks()"
            class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
            [class.opacity-50]="bookService.loading()"
            [disabled]="bookService.loading()"
          >
            <!-- MEJORADO: Texto cambia según estado -->
            @if (bookService.loading()) {
              <svg class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
              </svg>
              Actualizando...
            } @else {
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
              </svg>
              Actualizar
            }
          </button>
        </div>
      </div>

      <!-- Error State -->
      @if (bookService.error() && !bookService.loading()) {
        <div
          class="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-6 flex justify-between items-center">
          <span>{{ bookService.error() }}</span>
          <button
            (click)="bookService.clearError()"
            class="text-red-300 hover:text-white"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
      }

      <!-- Loading State para CARGA INICIAL (sin libros) -->
      @if (bookService.loading() && bookService.books().length === 0) {
        <div class="bg-gray-800 border border-gray-700 rounded-xl p-8 mb-6">
          <div class="flex flex-col items-center justify-center space-y-4">
            <div class="animate-spin rounded-full h-16 w-16 border-4 border-green-400 border-t-transparent"></div>
            <div class="text-center">
              <h3 class="text-xl font-semibold text-green-400 mb-2">Cargando Biblioteca</h3>
              <p class="text-gray-400">Obteniendo los últimos libros...</p>
            </div>
          </div>
        </div>
      }

      <!-- Loading State para REFRESCO (con libros existentes) -->
      @if (bookService.loading() && bookService.books().length > 0) {
        <div class="bg-gray-800 border border-gray-700 rounded-xl p-6 mb-6">
          <div class="flex items-center justify-center space-x-4">
            <div class="animate-spin rounded-full h-8 w-8 border-2 border-green-400 border-t-transparent"></div>
            <div class="text-center">
              <p class="text-green-400 font-medium">Actualizando lista de libros...</p>
            </div>
          </div>
        </div>
      }

      <!-- Books Grid - SOLO mostrar cuando NO está loading -->
      @if (!bookService.loading() && hasBooks()) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          @for (book of filteredBooks(); track book.id) {
            <div
              class="bg-gray-800 rounded-xl border border-gray-700 hover:border-green-400 transition-all duration-300 hover:shadow-2xl hover:shadow-green-500/20 p-6">
              <div class="flex justify-between items-start mb-4">
                <h3 class="text-xl font-bold text-white truncate">{{ book.title }}</h3>
                <span class="bg-green-900 text-green-300 text-xs px-2 py-1 rounded-full">{{ book.category }}</span>
              </div>

              <div class="space-y-2 mb-4">
                <p class="text-gray-400 flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                  </svg>
                  {{ book.author }}
                </p>
                <p class="text-gray-400 flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                  </svg>
                  {{ book.yearPublication }}
                </p>
                <p class="text-gray-400 flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                  </svg>
                  {{ book.publisher }}
                </p>
                <p class="text-gray-400 flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                  </svg>
                  {{ book.location }}
                </p>
              </div>

              <div class="flex gap-2 pt-4 border-t border-gray-700">
                <a
                  [routerLink]="['/books', book.id]"
                  class="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 text-center block"
                >
                  Ver
                </a>
                <a
                  [routerLink]="['/books', book.id, 'edit']"
                  class="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 text-center block"
                >
                  Editar
                </a>
                <button
                  (click)="deleteBook(book.id)"
                  class="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200"
                  [disabled]="bookService.loading()"
                >
                  Eliminar
                </button>
              </div>
            </div>
          }
        </div>
      }

      <!-- Empty State - SOLO mostrar cuando NO está loading -->
      @if (!bookService.loading() && bookService.books().length === 0) {
        <div class="text-center py-12">
          <div class="text-gray-500 mb-4">
            <svg class="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1"
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-400 mb-2">No hay libros registrados</h3>
          <p class="text-gray-500 mb-4">Comienza agregando el primer libro a tu biblioteca</p>
          <a
            [routerLink]="['/books/new']"
            class="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 inline-block"
          >
            Agregar Primer Libro
          </a>
        </div>
      }
    </div>
  `
})
export class BookList implements OnInit, OnDestroy {
  bookService = inject(BookService);
  router = inject(Router);
  searchTerm = signal('');

  async ngOnInit() {
    await this.bookService.getBooks();
  }

  ngOnDestroy() {
    this.bookService.clearError();
  }

  hasBooks = computed(() => this.bookService.books().length > 0);

  filteredBooks = computed(() => {
    const term = this.searchTerm().toLowerCase();
    const books = this.bookService.books();
    if (!term) return books;

    return books.filter(b =>
      b.title.toLowerCase().includes(term) ||
      b.author.toLowerCase().includes(term) ||
      b.category.toLowerCase().includes(term) ||
      b.publisher.toLowerCase().includes(term)
    );
  });

  async refreshBooks() {
    await this.bookService.getBooks();
  }

  async deleteBook(id: string) {
    if (confirm('¿Estás seguro de que quieres eliminar este libro?')) {
      const success = await this.bookService.deleteBook(id);
      if (success) {
        await this.bookService.getBooks();
      }
    }
  }
}
