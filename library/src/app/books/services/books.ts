import {inject, Injectable, signal} from '@angular/core';
import {HttpClient, HttpErrorResponse, HttpParams} from '@angular/common/http';
import {catchError, delay, firstValueFrom, map, retry, timeout} from 'rxjs';
import {Book, CreateBook, UpdateBook} from '../interfaces/book.interface';
import {environment} from '../../../environments/environment.development';

// Interface para la respuesta del backend
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

interface RequestConfig {
  minLoadingTime?: number;
  timeout?: number;
  retryAttempts?: number;
  skipLoading?: boolean;
}

const DEFAULT_CONFIG: Required<Omit<RequestConfig, 'skipLoading'>> = {
  minLoadingTime: 300,
  timeout: 10000, // 10 segundos
  retryAttempts: 2
};

@Injectable({
  providedIn: 'root'
})
export class BookService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/books`;

  // Signals para estado reactivo
  readonly books = signal<Book[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly lastUpdated = signal<Date | null>(null);

  // Cache para libros individuales usando Signal
  private readonly bookCache = signal<Map<string, Book>>(new Map());

  /**
   * Método genérico para manejar requests HTTP con Promises
   */
  private async httpRequest<T>(
    request: ReturnType<HttpClient['get'] | HttpClient['post'] | HttpClient['put'] | HttpClient['delete']>,
    config: RequestConfig = {}
  ): Promise<T> {
    const { minLoadingTime, timeout: timeoutMs, retryAttempts, skipLoading = false } = {
      ...DEFAULT_CONFIG,
      ...config
    };

    if (!skipLoading) {
      this.setLoadingState(true);
    }
    this.error.set(null);

    const startTime = Date.now();

    try {
      return await firstValueFrom(
        request.pipe(
          timeout(timeoutMs),
          retry(retryAttempts),
          map((response: any) => {
            if (!response.success) {
              throw new Error(response.message || 'Request failed');
            }
            return response.data;
          }),
          delay(this.calculateRemainingTime(startTime, minLoadingTime)),
          catchError((error: HttpErrorResponse) => {
            throw this.handleError(error);
          })
        )
      );
    } finally {
      if (!skipLoading) {
        this.setLoadingState(false);
      }
    }
  }

  /**
   * Calcula el tiempo restante para el delay del loading
   */
  private calculateRemainingTime(startTime: number, minLoadingTime: number): number {
    const elapsed = Date.now() - startTime;
    return Math.max(0, minLoadingTime - elapsed);
  }

  /**
   * Manejo centralizado de errores
   */
  private handleError(error: HttpErrorResponse): Error {
    let errorMessage: string;

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      switch (error.status) {
        case 0:
          errorMessage = 'Error de conexión: No se pudo conectar al servidor';
          break;
        case 400:
          errorMessage = 'Error: Datos inválidos en la solicitud';
          break;
        case 401:
          errorMessage = 'Error: No autorizado';
          break;
        case 403:
          errorMessage = 'Error: Acceso denegado';
          break;
        case 404:
          errorMessage = 'Error: Recurso no encontrado';
          break;
        case 409:
          errorMessage = 'Error: El libro ya existe';
          break;
        case 422:
          errorMessage = 'Error: Validación fallida';
          break;
        case 429:
          errorMessage = 'Error: Demasiadas solicitudes';
          break;
        case 500:
          errorMessage = 'Error interno del servidor';
          break;
        case 503:
          errorMessage = 'Error: Servicio no disponible';
          break;
        default:
          errorMessage = `Error: ${error.message}`;
      }
    }

    console.error('HTTP Error:', error);
    this.error.set(errorMessage);
    return new Error(errorMessage);
  }

  /**
   * Manejo del estado de loading
   */
  private setLoadingState(loading: boolean): void {
    this.loading.set(loading);
    if (!loading) {
      this.lastUpdated.set(new Date());
    }
  }

  /**
   * Cache management
   */
  private getFromCache(id: string): Book | undefined {
    return this.bookCache().get(id);
  }

  private setToCache(id: string, book: Book): void {
    const newCache = new Map(this.bookCache());
    newCache.set(id, book);
    this.bookCache.set(newCache);
  }

  private removeFromCache(id: string): void {
    const newCache = new Map(this.bookCache());
    newCache.delete(id);
    this.bookCache.set(newCache);
  }

  // GET /books - Obtener todos los libros
  async getBooks(config: RequestConfig = {}): Promise<void> {
    try {
      const books = await this.httpRequest<Book[]>(
        this.http.get<ApiResponse<Book[]>>(this.apiUrl),
        config
      );

      this.books.set(books);
      this.clearBookCache(); // Limpiar cache al obtener nueva lista
    } catch (error) {
      // El error ya está manejado en httpRequest
      console.error('Error loading books:', error);
    }
  }

  // GET /books/:id - Obtener libro por ID
  async getBook(id: string, config: RequestConfig = {}): Promise<Book | null> {
    // Verificar cache primero
    const cachedBook = this.getFromCache(id);
    if (cachedBook) {
      return cachedBook;
    }

    try {
      const book = await this.httpRequest<Book>(
        this.http.get<ApiResponse<Book>>(`${this.apiUrl}/${id}`),
        config
      );

      this.setToCache(id, book);
      return book;
    } catch (error) {
      console.error('Error loading book:', error);
      return null;
    }
  }

  // POST /books - Crear libro
  async createBook(book: CreateBook, config: RequestConfig = {}): Promise<Book | null> {
    try {
      const newBook = await this.httpRequest<Book>(
        this.http.post<ApiResponse<Book>>(this.apiUrl, book),
        config
      );

      // Actualizar la lista de libros de forma reactiva
      this.books.update(books => [...books, newBook]);
      this.setToCache(newBook.id, newBook);

      return newBook;
    } catch (error) {
      console.error('Error creating book:', error);
      return null;
    }
  }

  // PUT /books/:id - Actualizar libro
  async updateBook(id: string, book: UpdateBook, config: RequestConfig = {}): Promise<Book | null> {
    try {
      const updatedBook = await this.httpRequest<Book>(
        this.http.put<ApiResponse<Book>>(`${this.apiUrl}/${id}`, book),
        config
      );

      // Actualizar la lista de libros y cache
      this.books.update(books =>
        books.map(b => b.id === id ? { ...b, ...updatedBook } : b)
      );
      this.setToCache(id, updatedBook);

      return updatedBook;
    } catch (error) {
      console.error('Error updating book:', error);
      return null;
    }
  }

  // DELETE /books/:id - Eliminar libro
  async deleteBook(id: string, config: RequestConfig = {}): Promise<boolean> {
    try {
      await this.httpRequest<void>(
        this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`),
        config
      );

      // Actualizar la lista de libros y cache
      this.books.update(books => books.filter(b => b.id !== id));
      this.removeFromCache(id);

      return true;
    } catch (error) {
      console.error('Error deleting book:', error);
      return false;
    }
  }

  // Búsqueda de libros (sin afectar loading state principal)
  async searchBooks(query: string, field: keyof Book = 'title'): Promise<Book[]> {
    const params = new HttpParams()
      .set('q', query)
      .set('field', field);

    try {
      return await this.httpRequest<Book[]>(
        this.http.get<ApiResponse<Book[]>>(`${this.apiUrl}/search`, { params }),
        { skipLoading: true, minLoadingTime: 200 }
      );
    } catch (error) {
      console.error('Error searching books:', error);
      return [];
    }
  }

  // Limpiar errores
  clearError(): void {
    this.error.set(null);
  }

  // Limpiar cache
  clearBookCache(): void {
    this.bookCache.set(new Map());
  }

  // Refrescar datos
  async refreshBooks(): Promise<void> {
    this.clearBookCache();
    await this.getBooks();
  }

  // Obtener estadísticas del servicio
  getServiceStats() {
    return {
      totalBooks: this.books().length,
      cacheSize: this.bookCache().size,
      lastUpdated: this.lastUpdated(),
      isLoading: this.loading()
    };
  }

  // Método para precargar datos específicos
  async preloadBooks(ids: string[]): Promise<void> {
    const promises = ids.map(id => this.getBook(id, { skipLoading: true }));
    await Promise.all(promises);
  }
}
