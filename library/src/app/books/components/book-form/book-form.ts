import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Book, CreateBook, UpdateBook } from '../../interfaces/book.interface';
import {BookService} from '../../services/books';

@Component({
  selector: 'app-book-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6">
      <!-- Header -->
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-4xl font-bold text-green-400 mb-2">
            {{ isEditMode() ? 'Editar Libro' : 'Nuevo Libro' }}
          </h1>
          <p class="text-gray-400">
            {{ isEditMode() ? 'Modifica la información del libro existente' : 'Agrega un nuevo libro a la biblioteca' }}
          </p>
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

      <!-- Form -->
      <div class="bg-gray-800 rounded-2xl border border-gray-700 p-8 max-w-2xl mx-auto">
        <form (ngSubmit)="onSubmit()" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Title -->
            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-300 mb-2">Título *</label>
              <input
                type="text"
                [(ngModel)]="formData().title"
                name="title"
                required
                class="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-green-400 focus:outline-none focus:ring-2 focus:ring-green-400/20 transition-colors duration-200"
                placeholder="Ingresa el título del libro"
              >
            </div>

            <!-- Author -->
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Autor *</label>
              <input
                type="text"
                [(ngModel)]="formData().author"
                name="author"
                required
                class="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-green-400 focus:outline-none focus:ring-2 focus:ring-green-400/20 transition-colors duration-200"
                placeholder="Nombre del autor"
              >
            </div>

            <!-- Year -->
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Año de Publicación *</label>
              <input
                type="text"
                [(ngModel)]="formData().yearPublication"
                name="yearPublication"
                required
                class="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-green-400 focus:outline-none focus:ring-2 focus:ring-green-400/20 transition-colors duration-200"
                placeholder="Ej: 2024"
              >
            </div>

            <!-- Publisher -->
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Editorial *</label>
              <input
                type="text"
                [(ngModel)]="formData().publisher"
                name="publisher"
                required
                class="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-green-400 focus:outline-none focus:ring-2 focus:ring-green-400/20 transition-colors duration-200"
                placeholder="Nombre de la editorial"
              >
            </div>

            <!-- Category -->
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Categoría *</label>
              <input
                type="text"
                [(ngModel)]="formData().category"
                name="category"
                required
                class="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-green-400 focus:outline-none focus:ring-2 focus:ring-green-400/20 transition-colors duration-200"
                placeholder="Ej: Ciencia Ficción"
              >
            </div>

            <!-- Location -->
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Ubicación *</label>
              <input
                type="text"
                [(ngModel)]="formData().location"
                name="location"
                required
                class="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-green-400 focus:outline-none focus:ring-2 focus:ring-green-400/20 transition-colors duration-200"
                placeholder="Ej: Estante A-1"
              >
            </div>
          </div>

          <!-- Actions -->
          <div class="flex gap-4 pt-6 border-t border-gray-700">
            <button
              type="button"
              (click)="goBack()"
              class="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              [disabled]="!isFormValid() || bookService.loading()"
              class="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200"
            >
              @if (bookService.loading()) {
                <div class="flex items-center justify-center gap-2">
                  <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Procesando...
                </div>
              } @else {
                {{ isEditMode() ? 'Actualizar' : 'Crear' }} Libro
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class BookForm implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  bookService = inject(BookService);

  isEditMode = signal(false);
  bookId = signal<string | null>(null);
  formData = signal<CreateBook>({
    title: '',
    author: '',
    yearPublication: '',
    publisher: '',
    category: '',
    location: ''
  });

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    const mode = this.route.snapshot.data['mode'];

    this.isEditMode.set(mode === 'edit');
    this.bookId.set(id);

    if (this.isEditMode() && id) {
      await this.loadBook(id);
    }
  }

  ngOnDestroy() {
    this.bookService.clearError();
  }

  private async loadBook(id: string) {
    const book = await this.bookService.getBook(id);
    if (book) {
      this.formData.set({
        title: book.title,
        author: book.author,
        yearPublication: book.yearPublication,
        publisher: book.publisher,
        category: book.category,
        location: book.location
      });
    }
  }

  isFormValid(): boolean {
    const data = this.formData();
    return !!data.title && !!data.author && !!data.yearPublication &&
      !!data.publisher && !!data.category && !!data.location;
  }

  async onSubmit() {
    if (!this.isFormValid()) return;

    let success = false;

    if (this.isEditMode() && this.bookId()) {
      const result = await this.bookService.updateBook(this.bookId()!, this.formData());
      success = !!result;
    } else {
      const result = await this.bookService.createBook(this.formData());
      success = !!result;
    }

    if (success) {
      this.router.navigate(['/books']);
    }
  }

  goBack() {
    this.router.navigate(['/books']);
  }
}
