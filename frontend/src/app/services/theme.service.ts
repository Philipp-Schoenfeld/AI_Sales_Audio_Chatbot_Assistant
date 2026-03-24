import { Injectable, signal, effect } from '@angular/core';

export type Theme = 'fantasy' | 'night';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly STORAGE_KEY = 'theme';
  private readonly DEFAULT_THEME: Theme = 'night';

  public theme = signal<Theme>(this.DEFAULT_THEME);

  constructor() {
    this.initialize();

    effect(() => {
      const currentTheme = this.theme();
      document.documentElement.setAttribute('data-theme', currentTheme);
      localStorage.setItem(this.STORAGE_KEY, currentTheme);
    });
  }

  private initialize() {
    const savedTheme = localStorage.getItem(this.STORAGE_KEY) as Theme | null;
    if (savedTheme && (savedTheme === 'fantasy' || savedTheme === 'night')) {
      this.theme.set(savedTheme);
    } else if (
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      this.theme.set('night');
    } else {
      this.theme.set(this.DEFAULT_THEME);
    }
  }

  toggleTheme() {
    this.theme.update((current) =>
      current === 'fantasy' ? 'night' : 'fantasy'
    );
  }

  isDarkTheme(): boolean {
    return this.theme() === 'night';
  }
}
