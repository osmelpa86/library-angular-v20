import {Component, inject, signal, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {Book} from '../../interfaces/book.interface';
import {BookService} from '../../services/books';

@Component({
  selector: 'app-book-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="p-6">
      <!-- Header -->
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-4xl font-bold text-green-400 mb-2">Detalles del Libro</h1>
          <p class="text-gray-400">Información completa del libro seleccionado</p>
        </div>
        <button
          (click)="goBack()"
          class="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
          </svg>
          Volver
        </button>
      </div>

      <!-- Loading State -->
      @if (loading()) {
        <div class="flex justify-center items-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-green-400"></div>
        </div>
      }

      <!-- Error State -->
      @if (error()) {
        <div class="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-6">
          {{ error() }}
        </div>
      }

      <!-- Book Details -->
      @if (book() && !loading()) {
        <div class="bg-gray-800 rounded-2xl border border-gray-700 p-8 max-w-4xl mx-auto">
          <!-- Header -->
          <div class="text-center mb-8">
            <h2 class="text-3xl font-bold text-white mb-3">{{ book()!.title }}</h2>
            <span class="bg-green-900 text-green-300 px-4 py-2 rounded-full text-sm font-medium">
              {{ book()!.category }}
            </span>
          </div>

          <!-- Details Grid -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <div class="space-y-6">
              <div class="bg-gray-900 rounded-xl p-6 border border-gray-700">
                <h3 class="text-green-400 font-semibold mb-4 text-lg">Información Básica</h3>
                <div class="space-y-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-400 mb-1">Autor</label>
                    <p class="text-white text-xl font-semibold">{{ book()!.author }}</p>
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-400 mb-1">Editorial</label>
                    <p class="text-white text-lg">{{ book()!.publisher }}</p>
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-400 mb-1">Año de Publicación</label>
                    <p class="text-white text-lg">{{ book()!.yearPublication }}</p>
                  </div>
                </div>
              </div>
            </div>

            <div class="space-y-6">
              <div class="bg-gray-900 rounded-xl p-6 border border-gray-700">
                <h3 class="text-green-400 font-semibold mb-4 text-lg">Información Adicional</h3>
                <div class="space-y-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-400 mb-1">Ubicación</label>
                    <p class="text-white text-xl font-semibold">{{ book()!.location }}</p>
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-400 mb-1">ID del Libro</label>
                    <p class="text-gray-400 text-sm font-mono bg-gray-800 px-3 py-2 rounded">{{ book()!.id }}</p>
                  </div>

                  @if (book()!.createdAt) {
                    <div>
                      <label class="block text-sm font-medium text-gray-400 mb-1">Fecha de Registro</label>
                      <p class="text-gray-400">{{ book()!.createdAt | date:'fullDate' }}</p>
                    </div>
                  }
                </div>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex gap-4 pt-6 border-t border-gray-700">
            <button
              (click)="goBack()"
              class="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200"
            >
              Volver a la Lista
            </button>
            <a
              [routerLink]="['/books', book()!.id, 'edit']"
              class="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 text-center"
            >
              Editar Libro
            </a>
          </div>
        </div>
      }
    </div>
  `
})
export class BookDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private bookService = inject(BookService);

  book = signal<Book | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      await this.loadBook(id);
    } else {
      this.error.set('ID del libro no especificado');
      this.loading.set(false);
    }
  }

  private async loadBook(id: string) {
    this.loading.set(true);
    this.error.set(null);

    const book = await this.bookService.getBook(id);

    if (book) {
      this.book.set(book);
    } else {
      this.error.set('No se pudo cargar la información del libro');
    }

    this.loading.set(false);
  }

  async goBack() {
    await this.router.navigate(['/books']);
  }
}
