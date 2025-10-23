import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen bg-gray-900 flex flex-col">
      <!-- Navigation Bar -->
      <nav class="bg-gray-800 border-b border-green-400 shadow-lg">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16">
            <div class="flex items-center">
              <a
                routerLink="/books"
                class="flex-shrink-0 flex items-center cursor-pointer"
              >
                <svg class="h-8 w-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
                </svg>
                <span class="ml-2 text-xl font-bold text-white">Biblioteca Digital</span>
              </a>
            </div>

            <div class="flex items-center space-x-4">
              <a
                routerLink="/books"
                routerLinkActive="text-green-300 border-b-2 border-green-400"
                [routerLinkActiveOptions]="{ exact: true }"
                class="text-green-400 hover:text-green-300 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
              >
                Lista de Libros
              </a>
              <a
                routerLink="/books/new"
                routerLinkActive="text-green-300 border-b-2 border-green-400"
                class="text-green-400 hover:text-green-300 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
              >
                Nuevo Libro
              </a>
            </div>
          </div>
        </div>
      </nav>

      <!-- Main Content - Se expande para usar el espacio disponible -->
      <main class="flex-grow">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <router-outlet />
        </div>
      </main>

      <!-- Footer - Siempre al final -->
      <footer class="bg-gray-800 border-t border-gray-700 mt-auto">
        <div class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center">
            <p class="text-gray-400 text-sm">
              © 2024 Biblioteca Digital. Todos los derechos reservados.
            </p>
            <div class="flex space-x-4">
              <span class="text-green-400 text-sm font-medium">
                Angular 20.3 + Signals + Tailwind CSS
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  `
})
export class App {
}
